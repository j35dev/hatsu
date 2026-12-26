#!/usr/bin/env node
// Publishes PR screenshots to a dedicated branch and prints URLs that render in
// a GitHub PR body. GitHub has no public API for image attachments, so the
// images live in the repo itself, on a branch that shares no history with the code.
//
// Uses git plumbing with a throwaway index: the working tree, the current
// branch and anything staged are left alone.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

const USAGE = `Usage: node publish-screenshots.mjs --name <folder> [options] <image>...

  --name <folder>    Folder for this PR's images, usually the branch name
  --remote <name>    Remote to push to (default: origin)
  --branch <name>    Branch that stores the images (default: pr-assets)
  --repo <o/r>       GitHub owner/repo, when it can't be read from the remote URL
  --create-branch    Allow creating the branch if the remote doesn't have it yet
  --dry-run          Show what would be pushed, and where, without pushing

Prints JSON: { branch, commit, images: [{ file, url }] }`;

const MAX_BYTES = 10 * 1024 * 1024;
const EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp"]);

function fail(message, code = 1) {
  console.error(`publish-screenshots: ${message}`);
  process.exit(code);
}

function git(args, env = {}) {
  return execFileSync("git", args, {
    encoding: "utf8",
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function repoFromUrl(url) {
  // https://host/owner/repo.git, git@host:owner/repo.git, ssh://git@host/owner/repo
  const match =
    url.match(/^(?:https?|ssh):\/\/(?:[^@/]+@)?([^/:]+)(?::\d+)?\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/) ||
    url.match(/^(?:[^@/]+@)?([^/:\\]{2,}):([^/\\]+)\/([^/\\]+?)(?:\.git)?\/?$/);
  return match && { host: match[1], slug: `${match[2]}/${match[3]}` };
}

function readOptions() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: {
        name: { type: "string" },
        remote: { type: "string", default: "origin" },
        branch: { type: "string", default: "pr-assets" },
        repo: { type: "string" },
        "create-branch": { type: "boolean", default: false },
        "dry-run": { type: "boolean", default: false },
        help: { type: "boolean", short: "h", default: false },
      },
    });
  } catch (error) {
    fail(`${error.message}\n\n${USAGE}`);
  }
  if (parsed.values.help) {
    console.log(USAGE);
    process.exit(0);
  }
  if (!parsed.values.name || parsed.positionals.length === 0) fail(`missing --name or images\n\n${USAGE}`);
  return { ...parsed.values, files: parsed.positionals };
}

function checkImages(files) {
  const seen = new Set();
  return files.map((file) => {
    const base = path.basename(file).replace(/[^\w.-]+/g, "-");
    if (!EXTENSIONS.has(path.extname(base).toLowerCase())) fail(`not a supported image: ${file}`);
    if (!fs.existsSync(file)) fail(`no such file: ${file}`);
    const { size } = fs.statSync(file);
    if (size === 0) fail(`empty file: ${file}`);
    if (size > MAX_BYTES) fail(`over 10 MB: ${file}`);
    if (seen.has(base.toLowerCase())) fail(`two images would both be stored as ${base}; rename one`);
    seen.add(base.toLowerCase());
    return { file, base };
  });
}

function remoteTip(remote, branch) {
  const line = git(["ls-remote", remote, `refs/heads/${branch}`]);
  if (!line) return null;
  const sha = line.split(/\s+/)[0];
  git(["fetch", "--quiet", "--no-tags", remote, sha]);
  return sha;
}

function buildCommit(images, folder, parent) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ten-index-"));
  const env = { GIT_INDEX_FILE: path.join(tmp, "index") };
  try {
    git(["read-tree", parent ?? "--empty"], env);
    for (const image of images) {
      const blob = git(["hash-object", "-w", "--no-filters", "--", path.resolve(image.file)]);
      git(["update-index", "--add", "--cacheinfo", `100644,${blob},${folder}/${image.base}`], env);
    }
    const tree = git(["write-tree"], env);
    const parentArgs = parent ? ["-p", parent] : [];
    return git(["commit-tree", tree, ...parentArgs, "-m", `docs: screenshots for ${folder} [skip ci]`]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function main() {
  const options = readOptions();
  const { remote, branch } = options;
  const images = checkImages(options.files);
  const folder = options.name
    .split("/")
    .map((part) => part.replace(/[^\w.-]+/g, "-").replace(/^\.+/, ""))
    .filter(Boolean)
    .join("/");
  if (!folder) fail(`--name has no usable characters: ${options.name}`);

  // Work from the repo root so a relative remote path resolves the way git expects.
  const root = git(["rev-parse", "--show-toplevel"]);
  for (const image of images) image.file = path.resolve(image.file);
  process.chdir(root);

  const parsed = repoFromUrl(git(["remote", "get-url", remote]));
  const slug = options.repo ?? parsed?.slug;
  if (!slug || !/^[\w.-]+\/[\w.-]+$/.test(slug)) {
    fail(`can't read owner/repo from remote "${remote}"; pass --repo owner/repo`);
  }
  const host = options.repo ? process.env.GH_HOST || "github.com" : parsed.host;

  // A second attempt covers someone else pushing to the branch in between.
  for (let attempt = 1; ; attempt++) {
    const parent = remoteTip(remote, branch);
    if (!parent && !options["create-branch"] && !options["dry-run"]) {
      fail(`${remote} has no "${branch}" branch yet; rerun with --create-branch once the user agrees to add it`, 2);
    }
    if (options["dry-run"]) {
      const paths = images.map((image) => `${folder}/${image.base}`);
      console.log(JSON.stringify({ dryRun: true, repo: `${host}/${slug}`, branch, branchExists: Boolean(parent), paths }, null, 2));
      return;
    }
    const commit = buildCommit(images, folder, parent);
    try {
      git(["push", "--quiet", remote, `${commit}:refs/heads/${branch}`]);
    } catch (error) {
      if (attempt === 1 && /rejected|fetch first|non-fast-forward/.test(String(error.stderr))) continue;
      throw error;
    }
    // Pinned to the commit, so later pushes never change what an old PR shows.
    const url = (base) =>
      `https://${host}/${slug}/blob/${commit}/${`${folder}/${base}`.split("/").map(encodeURIComponent).join("/")}?raw=true`;
    console.log(JSON.stringify({ branch, commit, images: images.map(({ file, base }) => ({ file, url: url(base) })) }, null, 2));
    return;
  }
}

try {
  main();
} catch (error) {
  fail(String(error.stderr || error.message).trim());
}
