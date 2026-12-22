#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PKG_ROOT = path.resolve(__dirname, "..");
const SKILLS_SRC = path.join(PKG_ROOT, "skills");
const PKG_JSON = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, "package.json"), "utf8"));

const AGENTS = {
  universal: {
    label: "Universal (.agents/skills — Antigravity, Codex, OpenCode, etc.)",
    projectDir: path.join(".agents", "skills"),
    globalDir: path.join(os.homedir(), ".agents", "skills"),
  },
  claude: {
    label: "Claude Code (.claude/skills)",
    projectDir: path.join(".claude", "skills"),
    globalDir: path.join(os.homedir(), ".claude", "skills"),
  },
  cursor: {
    label: "Cursor (.cursor/skills)",
    projectDir: path.join(".cursor", "skills"),
    globalDir: path.join(os.homedir(), ".cursor", "skills"),
  },
  copilot: {
    label: "GitHub Copilot (.github/skills)",
    projectDir: path.join(".github", "skills"),
    globalDir: path.join(os.homedir(), ".copilot", "skills"),
  },
  windsurf: {
    label: "Windsurf (.windsurf/skills)",
    projectDir: path.join(".windsurf", "skills"),
    globalDir: path.join(os.homedir(), ".codeium", "windsurf", "skills"),
  },
};

const isColor = process.stdout.isTTY && !process.env.NO_COLOR;
const c = {
  bold: (s) => (isColor ? `\x1b[1m${s}\x1b[0m` : s),
  dim: (s) => (isColor ? `\x1b[2m${s}\x1b[0m` : s),
  green: (s) => (isColor ? `\x1b[32m${s}\x1b[0m` : s),
  cyan: (s) => (isColor ? `\x1b[36m${s}\x1b[0m` : s),
  yellow: (s) => (isColor ? `\x1b[33m${s}\x1b[0m` : s),
  red: (s) => (isColor ? `\x1b[31m${s}\x1b[0m` : s),
};

function discoverSkills() {
  if (!fs.existsSync(SKILLS_SRC)) return [];
  const entries = fs.readdirSync(SKILLS_SRC, { withFileTypes: true });
  const skills = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const skillDir = path.join(SKILLS_SRC, entry.name);
    const skillMd = path.join(skillDir, "SKILL.md");
    if (!fs.existsSync(skillMd)) continue;
    const content = fs.readFileSync(skillMd, "utf8");
    const desc = extractDescription(content);
    skills.push({ name: entry.name, dir: skillDir, description: desc });
  }
  return skills.sort((a, b) => a.name.localeCompare(b.name));
}

function extractDescription(markdown) {
  const fmMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return "";
  const fm = fmMatch[1];
  const block = fm.match(/^description:\s*[>|][+-]?\s*\r?\n((?:[ \t]+.*\r?\n?)+)/m);
  if (block) {
    return block[1]
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .join(" ");
  }
  const single = fm.match(/^description:\s*["']?([^\r\n"']+)["']?\s*$/m);
  if (single) return single[1].trim();
  return "";
}

function parseArgs(argv) {
  const opts = {
    command: "add",
    skills: [],
    agents: [],
    global: false,
    all: false,
    force: false,
    yes: false,
    targetDir: null,
    cwd: process.cwd(),
    help: false,
    version: false,
  };

  const positionals = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      opts.help = true;
    } else if (arg === "-v" || arg === "--version") {
      opts.version = true;
    } else if (arg === "-g" || arg === "--global") {
      opts.global = true;
    } else if (arg === "-a" || arg === "--all") {
      opts.all = true;
    } else if (arg === "-f" || arg === "--force") {
      opts.force = true;
    } else if (arg === "-y" || arg === "--yes") {
      opts.yes = true;
    } else if (arg === "--skill" || arg === "-s") {
      const next = argv[++i];
      if (!next) throw new Error(`${arg} requires a skill name`);
      opts.skills.push(...next.split(",").map((s) => s.trim()).filter(Boolean));
    } else if (arg.startsWith("--skill=")) {
      opts.skills.push(...arg.slice("--skill=".length).split(",").map((s) => s.trim()).filter(Boolean));
    } else if (arg === "--agent") {
      const next = argv[++i];
      if (!next) throw new Error("--agent requires a value (universal, claude, cursor, copilot, windsurf, all)");
      opts.agents.push(...next.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean));
    } else if (arg.startsWith("--agent=")) {
      opts.agents.push(...arg.slice("--agent=".length).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean));
    } else if (arg === "--dir" || arg === "-d") {
      const next = argv[++i];
      if (!next) throw new Error(`${arg} requires a directory path`);
      opts.targetDir = path.resolve(next);
    } else if (arg.startsWith("--dir=")) {
      opts.targetDir = path.resolve(arg.slice("--dir=".length));
    } else if (arg === "--cwd") {
      const next = argv[++i];
      if (!next) throw new Error("--cwd requires a directory path");
      opts.cwd = path.resolve(next);
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      positionals.push(arg);
    }
  }

  if (positionals.length > 0) {
    const first = positionals[0].toLowerCase();
    if (["add", "install", "list", "ls", "remove", "rm", "help"].includes(first)) {
      opts.command = first === "install" ? "add" : first === "ls" ? "list" : first === "rm" ? "remove" : first;
      opts.skills.push(...positionals.slice(1));
    } else {
      opts.command = "add";
      opts.skills.push(...positionals);
    }
  }

  return opts;
}

function printHelp() {
  console.log(`
${c.bold("Hatsu (発)")} ${c.dim(`v${PKG_JSON.version}`)} — Custom-forged AI coding agent skills

${c.bold("USAGE")}
  npx github:j35dev/hatsu [command] [skills...] [options]
  npx hatsu [command] [skills...] [options]

${c.bold("COMMANDS")}
  add [skills...]     Install skills into your agent skills directory (default)
  list                List all available Hatsu skills
  remove [skills...]  Uninstall Hatsu skills from the target directory

${c.bold("OPTIONS")}
  -s, --skill <name>  Skill(s) to install/remove (repeatable or comma-separated)
  -a, --all           Select all available skills
  --agent <name>      Target agent: universal, claude, cursor, copilot, windsurf, all
  -g, --global        Install globally into your home directory instead of current repo
  -d, --dir <path>    Install into a custom skills directory path
  -f, --force         Overwrite existing skill directories without skipping
  -y, --yes           Non-interactive mode (defaults to --all and detected/universal agent)
  -v, --version       Print version
  -h, --help          Show this help

${c.bold("EXAMPLES")}
  npx github:j35dev/hatsu                         ${c.dim("# interactive setup or install all")}
  npx github:j35dev/hatsu add ren zetsu ten       ${c.dim("# install specific skills")}
  npx github:j35dev/hatsu --all --agent claude    ${c.dim("# install all for Claude Code")}
  npx github:j35dev/hatsu --all --agent all -g    ${c.dim("# install globally for every agent")}
  npx github:j35dev/hatsu list                    ${c.dim("# list bundled skills")}
  npx github:j35dev/hatsu remove zetsu            ${c.dim("# uninstall a skill")}
`);
}

function detectProjectAgents(cwd) {
  const detected = [];
  if (fs.existsSync(path.join(cwd, ".claude"))) detected.push("claude");
  if (fs.existsSync(path.join(cwd, ".cursor"))) detected.push("cursor");
  if (fs.existsSync(path.join(cwd, ".github"))) detected.push("copilot");
  if (fs.existsSync(path.join(cwd, ".windsurf"))) detected.push("windsurf");
  if (fs.existsSync(path.join(cwd, ".agents"))) detected.push("universal");
  return detected;
}

function resolveTargetDirs(opts) {
  if (opts.targetDir) {
    return [{ agent: "custom", dir: opts.targetDir }];
  }

  let agentKeys = opts.agents;
  if (agentKeys.includes("all")) {
    agentKeys = Object.keys(AGENTS);
  } else if (agentKeys.length === 0) {
    if (opts.global) {
      agentKeys = ["universal"];
    } else {
      const detected = detectProjectAgents(opts.cwd);
      agentKeys = detected.length > 0 ? detected : ["universal"];
    }
  }

  const invalid = agentKeys.filter((k) => !AGENTS[k]);
  if (invalid.length > 0) {
    throw new Error(
      `Unknown agent(s): ${invalid.join(", ")}. Supported: ${Object.keys(AGENTS).join(", ")}, all`
    );
  }

  const uniqueKeys = [...new Set(agentKeys)];
  return uniqueKeys.map((key) => ({
    agent: key,
    dir: opts.global ? AGENTS[key].globalDir : path.resolve(opts.cwd, AGENTS[key].projectDir),
  }));
}

async function promptInteractive(allSkills, opts) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log(`\n${c.bold("Hatsu (発)")} — Available skills:\n`);
    allSkills.forEach((s, i) => {
      const shortDesc = s.description.length > 74 ? `${s.description.slice(0, 71)}...` : s.description;
      console.log(`  ${c.cyan(`${i + 1}.`)} ${c.bold(s.name.padEnd(8))} ${c.dim(shortDesc)}`);
    });

    if (opts.skills.length === 0 && !opts.all) {
      const answer = await rl.question(
        `\nSelect skills to install (numbers/names comma-separated, or Enter for ${c.bold("all")}): `
      );
      const trimmed = answer.trim();
      if (!trimmed || trimmed.toLowerCase() === "all") {
        opts.all = true;
      } else {
        const parts = trimmed.split(/[,\s]+/).filter(Boolean);
        for (const p of parts) {
          const idx = Number(p);
          if (Number.isInteger(idx) && idx >= 1 && idx <= allSkills.length) {
            opts.skills.push(allSkills[idx - 1].name);
          } else {
            opts.skills.push(p.toLowerCase());
          }
        }
      }
    }

    if (opts.agents.length === 0 && !opts.targetDir) {
      const agentKeys = Object.keys(AGENTS);
      console.log(`\n${c.bold("Target coding agent:")}`);
      agentKeys.forEach((key, i) => {
        console.log(`  ${c.cyan(`${i + 1}.`)} ${AGENTS[key].label}`);
      });
      console.log(`  ${c.cyan(`${agentKeys.length + 1}.`)} All of the above`);

      const defaultDetected = opts.global ? ["universal"] : detectProjectAgents(opts.cwd);
      const defaultHint = defaultDetected.length > 0 ? defaultDetected.join(", ") : "universal";
      const answer = await rl.question(`\nChoose target (Enter for ${c.bold(defaultHint)}): `);
      const trimmed = answer.trim().toLowerCase();
      if (trimmed) {
        const parts = trimmed.split(/[,\s]+/).filter(Boolean);
        for (const p of parts) {
          const idx = Number(p);
          if (idx === agentKeys.length + 1 || p === "all") {
            opts.agents.push("all");
          } else if (Number.isInteger(idx) && idx >= 1 && idx <= agentKeys.length) {
            opts.agents.push(agentKeys[idx - 1]);
          } else {
            opts.agents.push(p);
          }
        }
      }
    }
  } finally {
    rl.close();
  }
}

function copySkill(srcDir, destDir, force) {
  const exists = fs.existsSync(destDir);
  if (exists && !force) {
    return "skipped";
  }
  if (exists) {
    fs.rmSync(destDir, { recursive: true, force: true });
  }
  fs.mkdirSync(path.dirname(destDir), { recursive: true });
  fs.cpSync(srcDir, destDir, { recursive: true });
  return exists ? "updated" : "installed";
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.version) {
    console.log(PKG_JSON.version);
    return;
  }

  if (opts.help || opts.command === "help") {
    printHelp();
    return;
  }

  const allSkills = discoverSkills();
  if (allSkills.length === 0) {
    throw new Error(`No skills found in ${SKILLS_SRC}`);
  }

  if (opts.command === "list") {
    console.log(`\n${c.bold("Hatsu (発) Skills")} ${c.dim(`(${allSkills.length} available)`)}\n`);
    for (const s of allSkills) {
      console.log(`  ${c.cyan(s.name.padEnd(8))} ${s.description}`);
    }
    console.log("");
    return;
  }

  const interactive =
    process.stdin.isTTY &&
    !opts.yes &&
    opts.command === "add" &&
    !opts.all &&
    opts.skills.length === 0;

  if (interactive) {
    await promptInteractive(allSkills, opts);
  }

  let selectedNames = opts.all || (opts.yes && opts.skills.length === 0)
    ? allSkills.map((s) => s.name)
    : [...new Set(opts.skills.map((s) => s.toLowerCase()))];

  if (selectedNames.length === 0) {
    if (opts.command === "add") {
      selectedNames = allSkills.map((s) => s.name);
    } else {
      throw new Error("Specify at least one skill to remove (or pass --all).");
    }
  }

  const skillMap = new Map(allSkills.map((s) => [s.name, s]));
  const unknown = selectedNames.filter((n) => !skillMap.has(n));
  if (unknown.length > 0) {
    throw new Error(
      `Unknown skill(s): ${unknown.join(", ")}. Available: ${allSkills.map((s) => s.name).join(", ")}`
    );
  }

  const targets = resolveTargetDirs(opts);

  if (opts.command === "remove") {
    console.log("");
    for (const target of targets) {
      console.log(`${c.bold("Target:")} ${c.dim(target.dir)}`);
      for (const name of selectedNames) {
        const dest = path.join(target.dir, name);
        if (fs.existsSync(dest)) {
          fs.rmSync(dest, { recursive: true, force: true });
          console.log(`  ${c.green("✓")} removed ${c.bold(name)}`);
        } else {
          console.log(`  ${c.dim("-")} ${name} (not installed)`);
        }
      }
    }
    console.log("");
    return;
  }

  // Install ("add")
  console.log("");
  let installedCount = 0;
  let skippedCount = 0;

  for (const target of targets) {
    console.log(`${c.bold("Target:")} ${c.dim(target.dir)}`);
    for (const name of selectedNames) {
      const skill = skillMap.get(name);
      const dest = path.join(target.dir, name);
      const status = copySkill(skill.dir, dest, opts.force);
      if (status === "installed") {
        installedCount++;
        console.log(`  ${c.green("✓")} installed ${c.bold(name)}`);
      } else if (status === "updated") {
        installedCount++;
        console.log(`  ${c.green("✓")} updated   ${c.bold(name)}`);
      } else {
        skippedCount++;
        console.log(`  ${c.yellow("•")} skipped   ${c.bold(name)} ${c.dim("(already exists — use --force to overwrite)")}`);
      }
    }
  }

  console.log(
    `\n${c.green("Done.")} ${installedCount} installed/updated${skippedCount ? `, ${skippedCount} skipped` : ""}.\n`
  );
}

main().catch((err) => {
  console.error(`\n${c.red("Error:")} ${err.message}\n`);
  process.exit(1);
});
