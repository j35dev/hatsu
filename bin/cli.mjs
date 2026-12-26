#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PKG_ROOT = path.resolve(__dirname, "..");
const SKILLS_SRC = path.join(PKG_ROOT, "skills");
const PKG_JSON = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, "package.json"), "utf8"));

const SKILL_META = {
  ren: { kanji: "練", stage: "SPEC", tagline: "Refine vague prompts into senior engineering specs" },
  en: { kanji: "円", stage: "EXPLORE", tagline: "Trace features end-to-end with file:line maps" },
  zetsu: { kanji: "絶", stage: "TOKENS", tagline: "Cut token burn with repo map & auto provider rules" },
  ko: { kanji: "硬", stage: "DEBUG", tagline: "Root-cause debugging — zero band-aid fixes" },
  shu: { kanji: "周", stage: "REFACTOR", tagline: "Safe cleanup & de-slop preserving exact behavior" },
  in: { kanji: "隠", stage: "SECURITY", tagline: "Audit diffs & repos for exploits & leaked secrets" },
  ten: { kanji: "纏", stage: "PR", tagline: "Reviewer-first PRs with real Before/After screenshots" },
};

const SKILL_ORDER = ["ren", "en", "zetsu", "ko", "shu", "in", "ten"];

const AGENTS = {
  universal: {
    name: "Universal",
    hint: "Antigravity · Codex · OpenCode",
    projectDir: path.join(".agents", "skills"),
    globalDir: path.join(os.homedir(), ".agents", "skills"),
  },
  claude: {
    name: "Claude Code",
    hint: ".claude/skills",
    projectDir: path.join(".claude", "skills"),
    globalDir: path.join(os.homedir(), ".claude", "skills"),
  },
  cursor: {
    name: "Cursor",
    hint: ".cursor/skills",
    projectDir: path.join(".cursor", "skills"),
    globalDir: path.join(os.homedir(), ".cursor", "skills"),
  },
  copilot: {
    name: "GitHub Copilot",
    hint: ".github/skills",
    projectDir: path.join(".github", "skills"),
    globalDir: path.join(os.homedir(), ".copilot", "skills"),
  },
  windsurf: {
    name: "Windsurf",
    hint: ".windsurf/skills",
    projectDir: path.join(".windsurf", "skills"),
    globalDir: path.join(os.homedir(), ".codeium", "windsurf", "skills"),
  },
};

// Japanese ink & vermilion palette (256-color safe with graceful no-color fallback)
const isColor = process.stdout.isTTY && !process.env.NO_COLOR;
const ansi = (code) => (s) => (isColor ? `\x1b[${code}m${s}\x1b[0m` : s);
const c = {
  bold: ansi("1"),
  dim: ansi("2"),
  vermilion: ansi("38;5;167"), // Shu-iro (Japanese vermilion seal red)
  sealBg: ansi("48;5;160;38;5;255;1"), // Hanko stamp
  gold: ansi("38;5;179"), // Kincha (muted gold)
  jade: ansi("38;5;108"), // Matcha / jade green
  mist: ansi("38;5;245"), // Sumi mist gray
  ink: ansi("38;5;252"), // Soft paper white
  slate: ansi("38;5;240"), // Hairline border
  indigo: ansi("38;5;110"), // Ai-iro (Japanese indigo)
  red: ansi("38;5;203"),
};

const stripAnsi = (str) => str.replace(/\x1b\[[0-9;]*m/g, "");

// Count terminal display columns accurately (CJK Kanji = 2 cols, ASCII/symbols = 1 col)
function displayWidth(str) {
  const clean = stripAnsi(str);
  let width = 0;
  for (const ch of clean) {
    const code = ch.codePointAt(0);
    if (
      (code >= 0x1100 && code <= 0x115f) ||
      (code >= 0x2e80 && code <= 0xa4cf) ||
      (code >= 0xac00 && code <= 0xd7a3) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xfe10 && code <= 0xfe6f) ||
      (code >= 0xff00 && code <= 0xff60)
    ) {
      width += 2;
    } else {
      width += 1;
    }
  }
  return width;
}

function termWidth() {
  return Math.max(60, Math.min(process.stdout.columns || 80, 92));
}

function truncate(str, maxLen) {
  if (maxLen <= 3) return str.slice(0, Math.max(0, maxLen));
  return str.length > maxLen ? `${str.slice(0, maxLen - 1)}…` : str;
}

function isProtectedSystemDir(dir) {
  const normalized = path.resolve(dir).toLowerCase();
  if (process.platform === "win32") {
    const winDir = (process.env.WINDIR || "C:\\Windows").toLowerCase();
    const progFiles = (process.env.ProgramFiles || "C:\\Program Files").toLowerCase();
    const progFilesX86 = (process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)").toLowerCase();
    return (
      normalized === winDir ||
      normalized.startsWith(`${winDir}\\`) ||
      normalized === progFiles ||
      normalized.startsWith(`${progFiles}\\`) ||
      normalized === progFilesX86 ||
      normalized.startsWith(`${progFilesX86}\\`)
    );
  }
  return ["/", "/usr", "/etc", "/bin", "/sbin", "/System"].some(
    (p) => normalized === p.toLowerCase() || normalized.startsWith(`${p.toLowerCase()}/`)
  );
}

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
    const description = extractDescription(content);
    const meta = SKILL_META[entry.name] || {
      kanji: "技",
      stage: "SKILL",
      tagline: description || "Custom Hatsu skill",
    };
    skills.push({
      name: entry.name,
      dir: skillDir,
      description,
      kanji: meta.kanji,
      stage: meta.stage,
      tagline: meta.tagline,
    });
  }
  return skills.sort((a, b) => {
    const ia = SKILL_ORDER.indexOf(a.name);
    const ib = SKILL_ORDER.indexOf(b.name);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.name.localeCompare(b.name);
  });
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
    globalExplicit: false,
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
      opts.globalExplicit = true;
    } else if (arg === "-l" || arg === "--local") {
      opts.global = false;
      opts.globalExplicit = true;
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

function renderBanner() {
  const w = Math.min(termWidth() - 2, 70);
  const top = c.slate(`╭${"─".repeat(w)}╮`);
  const bot = c.slate(`╰${"─".repeat(w)}╯`);
  const padLine = (content) => {
    const visibleLen = displayWidth(content);
    const pad = Math.max(0, w - visibleLen);
    return `${c.slate("│")}${content}${" ".repeat(pad)}${c.slate("│")}`;
  };

  const title = `  ${c.sealBg(" 発 ")}  ${c.bold(c.ink("H A T S U"))}  ${c.vermilion("·")}  ${c.gold("Nen-Forged AI Coding Skills")}  ${c.mist(`v${PKG_JSON.version}`)}`;
  const sub = `  ${c.mist("練 ren · 円 en · 絶 zetsu · 硬 ko · 周 shu · 隠 in · 纏 ten")}`;

  console.log("");
  console.log(top);
  console.log(padLine(title));
  console.log(padLine(sub));
  console.log(bot);
}

function printHelp() {
  renderBanner();
  console.log(`
${c.gold("USAGE")}
  npx hatsu-skills [command] [skills...] [options]
  hatsu [command] [skills...] [options]             ${c.mist("(after npm i -g hatsu-skills)")}

${c.gold("COMMANDS")}
  add [skills...]     Install skills into your agent skills directory (default)
  list                List all available Hatsu skills
  remove [skills...]  Uninstall Hatsu skills from the target directory

${c.gold("OPTIONS")}
  -s, --skill <name>  Skill(s) to install/remove (repeatable or comma-separated)
  -a, --all           Select all available skills
  --agent <name>      Target agent: universal, claude, cursor, copilot, windsurf, all
  -g, --global        Install globally into your home directory (~/)
  -l, --local         Install into the current project directory (./)
  -d, --dir <path>    Install into a custom skills directory path
  -f, --force         Overwrite existing skill directories without skipping
  -y, --yes           Non-interactive mode (defaults to --all)
  -v, --version       Print version
  -h, --help          Show this help

${c.gold("EXAMPLES")}
  npx hatsu-skills                                ${c.mist("# interactive Japanese scroll picker")}
  npx hatsu-skills add ren zetsu ten -g           ${c.mist("# install globally for every project")}
  npx hatsu-skills --all --agent claude           ${c.mist("# install all for Claude Code")}
  npx hatsu-skills list                           ${c.mist("# view all techniques")}
  npx hatsu-skills remove zetsu -g                ${c.mist("# uninstall a technique")}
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
    return [{ agent: "custom", label: "Custom", dir: opts.targetDir }];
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
    label: AGENTS[key].name,
    dir: opts.global ? AGENTS[key].globalDir : path.resolve(opts.cwd, AGENTS[key].projectDir),
  }));
}

// Interactive TUI primitives (zero-dependency raw-mode menus)
function runSelectMenu({ title, kanji, subtitle, items, multi = false, initialSelected = [] }) {
  return new Promise((resolve, reject) => {
    const selected = new Set(initialSelected);
    let cursor = 0;
    let renderedLines = 0;

    const render = (finalized = false) => {
      if (renderedLines > 0) {
        process.stdout.write(`\x1b[${renderedLines}A\x1b[0J`);
      }

      const lines = [];
      const w = termWidth();

      if (finalized) {
        const chosenLabels = multi
          ? items.filter((_, i) => selected.has(i)).map((it) => it.shortLabel || it.label)
          : [items[cursor].shortLabel || items[cursor].label];
        lines.push(
          `  ${c.jade("✦")} ${c.vermilion(kanji)} ${c.bold(c.ink(title))}  ${c.slate("─")}  ${c.gold(chosenLabels.join(", "))}`
        );
      } else {
        lines.push("");
        lines.push(`  ${c.vermilion("◈")} ${c.vermilion(kanji)} ${c.bold(c.ink(title))}`);
        if (subtitle) lines.push(`    ${c.mist(subtitle)}`);
        lines.push(`  ${c.slate("─".repeat(Math.min(w - 4, 68)))}`);

        items.forEach((item, idx) => {
          const isCursor = idx === cursor;
          const isChecked = selected.has(idx);
          const pointer = isCursor ? c.vermilion("❯") : " ";
          const check = multi
            ? isChecked
              ? c.jade("●")
              : c.slate("○")
            : isCursor
              ? c.vermilion("◆")
              : c.slate("◇");

          const badge = item.badge ? `${c.gold(item.badge)} ` : "";
          const labelText = isCursor ? c.bold(c.ink(item.label)) : c.ink(item.label);
          const prefix = `  ${pointer} ${check} ${badge}${labelText}`;
          const used = displayWidth(prefix);
          const remaining = Math.max(12, w - used - 4);
          const detail = item.detail ? `  ${c.mist(truncate(item.detail, remaining))}` : "";
          lines.push(`${prefix}${detail}`);
        });

        const controls = multi
          ? "↑↓ move  ·  Space toggle  ·  a all/none  ·  Enter confirm  ·  q quit"
          : "↑↓ move  ·  Enter confirm  ·  q quit";
        lines.push(`  ${c.slate("─".repeat(Math.min(w - 4, 68)))}`);
        lines.push(`    ${c.mist(controls)}`);
      }

      const out = `${lines.join("\n")}\n`;
      process.stdout.write(out);
      renderedLines = lines.length;
    };

    const cleanup = () => {
      process.stdin.removeListener("keypress", onKeypress);
      if (process.stdin.isTTY) process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write("\x1b[?25h"); // show cursor
    };

    const onKeypress = (str, key = {}) => {
      if (key.ctrl && key.name === "c" || key.name === "escape" || str === "q") {
        cleanup();
        process.stdout.write(`\n  ${c.mist("Cancelled.")}\n\n`);
        process.exit(0);
      }

      if (key.name === "up" || str === "k") {
        cursor = (cursor - 1 + items.length) % items.length;
        render();
      } else if (key.name === "down" || str === "j") {
        cursor = (cursor + 1) % items.length;
        render();
      } else if (multi && key.name === "space") {
        if (selected.has(cursor)) selected.delete(cursor);
        else selected.add(cursor);
        render();
      } else if (multi && str === "a") {
        if (selected.size === items.length) selected.clear();
        else items.forEach((_, i) => selected.add(i));
        render();
      } else if (key.name === "return") {
        if (multi && selected.size === 0) {
          // Require at least 1 selection; select current item if none toggled
          selected.add(cursor);
        }
        render(true);
        cleanup();
        if (multi) {
          resolve(items.filter((_, i) => selected.has(i)).map((it) => it.value));
        } else {
          resolve(items[cursor].value);
        }
      }
    };

    try {
      readline.emitKeypressEvents(process.stdin);
      if (process.stdin.isTTY) process.stdin.setRawMode(true);
      process.stdin.resume();
      process.stdout.write("\x1b[?25l"); // hide cursor
      process.stdin.on("keypress", onKeypress);
      render();
    } catch (err) {
      cleanup();
      reject(err);
    }
  });
}

async function runInteractiveWizard(allSkills, opts) {
  renderBanner();

  const protectedCwd = isProtectedSystemDir(opts.cwd);
  if (protectedCwd && !opts.globalExplicit && !opts.targetDir) {
    console.log(
      `\n  ${c.gold("⚠")} ${c.mist(`System directory detected (${opts.cwd}) — defaulting to Global (~/) install.`)}`
    );
  }

  // Step 1: Scope (Global vs Local)
  if (!opts.targetDir && !opts.globalExplicit) {
    const scopeItems = protectedCwd
      ? [
          {
            value: "global",
            label: "Global  (Recommended)",
            shortLabel: "Global (~/)",
            badge: "全",
            detail: `Install in home directory (${os.homedir()}) for all projects`,
          },
        ]
      : [
          {
            value: "global",
            label: "Global  (All Projects)",
            shortLabel: "Global (~/)",
            badge: "全",
            detail: `Install in home directory (${os.homedir()})`,
          },
          {
            value: "local",
            label: "Project (Current Repo)",
            shortLabel: `Project (${path.basename(opts.cwd)})`,
            badge: "局",
            detail: `Install inside ${opts.cwd}`,
          },
        ];

    const scope = await runSelectMenu({
      title: "Install Scope",
      kanji: "域",
      subtitle: "Where should your Hatsu techniques live?",
      items: scopeItems,
      multi: false,
    });
    opts.global = scope === "global";
  }

  // Step 2: Skills multi-select
  if (opts.skills.length === 0 && !opts.all) {
    const skillItems = allSkills.map((s) => ({
      value: s.name,
      label: s.name.padEnd(7),
      shortLabel: s.name,
      badge: `${s.kanji}`,
      detail: `[${s.stage}] ${s.tagline}`,
    }));

    const pickedSkills = await runSelectMenu({
      title: "Select Techniques",
      kanji: "技",
      subtitle: "All 7 Nen techniques pre-selected — toggle with Space or press Enter",
      items: skillItems,
      multi: true,
      initialSelected: allSkills.map((_, i) => i),
    });
    opts.skills = pickedSkills;
  }

  // Step 3: Agents multi-select
  if (opts.agents.length === 0 && !opts.targetDir) {
    const agentKeys = Object.keys(AGENTS);
    const detected = opts.global ? ["universal"] : detectProjectAgents(opts.cwd);
    const initialAgentIndices = (detected.length > 0 ? detected : ["universal"])
      .map((k) => agentKeys.indexOf(k))
      .filter((i) => i >= 0);

    const agentItems = agentKeys.map((key) => {
      const a = AGENTS[key];
      const targetPath = opts.global ? a.globalDir : path.join(".", a.projectDir);
      return {
        value: key,
        label: a.name.padEnd(15),
        shortLabel: a.name,
        badge: "器",
        detail: `${a.hint}  →  ${targetPath}`,
      };
    });

    const pickedAgents = await runSelectMenu({
      title: "Target Coding Agents",
      kanji: "器",
      subtitle: "Choose one or more agents to receive these skills",
      items: agentItems,
      multi: true,
      initialSelected: initialAgentIndices,
    });
    opts.agents = pickedAgents;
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
    renderBanner();
    console.log("");
    const w = termWidth();
    for (const s of allSkills) {
      const prefix = `  ${c.gold(s.kanji)} ${c.bold(c.ink(s.name.padEnd(7)))} ${c.indigo(s.stage.padEnd(9))}`;
      const remaining = Math.max(20, w - displayWidth(prefix) - 2);
      console.log(`${prefix} ${c.mist(truncate(s.tagline, remaining))}`);
    }
    console.log("");
    return;
  }

  const interactive =
    process.stdin.isTTY &&
    process.stdout.isTTY &&
    !opts.yes &&
    opts.command === "add" &&
    !opts.all &&
    opts.skills.length === 0;

  if (interactive) {
    await runInteractiveWizard(allSkills, opts);
  } else if (!opts.globalExplicit && !opts.targetDir && isProtectedSystemDir(opts.cwd)) {
    opts.global = true;
    console.log(
      `\n  ${c.gold("⚠")} ${c.mist(`Protected OS folder (${opts.cwd}) detected — using Global (~/) install.`)}`
    );
  }

  let selectedNames =
    opts.all || (opts.yes && opts.skills.length === 0)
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
    if (!interactive) renderBanner();
    console.log("");
    for (const target of targets) {
      console.log(`  ${c.vermilion("◈")} ${c.bold(target.label)}  ${c.mist(target.dir)}`);
      for (const name of selectedNames) {
        const dest = path.join(target.dir, name);
        if (fs.existsSync(dest)) {
          fs.rmSync(dest, { recursive: true, force: true });
          console.log(`    ${c.jade("✓")} removed ${c.bold(name)}`);
        } else {
          console.log(`    ${c.mist("·")} ${name} (not installed)`);
        }
      }
    }
    console.log("");
    return;
  }

  // Install ("add")
  if (!interactive) renderBanner();
  console.log("");
  let installedCount = 0;
  let skippedCount = 0;

  for (const target of targets) {
    console.log(`  ${c.vermilion("◈")} ${c.bold(c.ink(target.label))}  ${c.mist(target.dir)}`);
    for (const name of selectedNames) {
      const skill = skillMap.get(name);
      const dest = path.join(target.dir, name);
      const status = copySkill(skill.dir, dest, opts.force);
      if (status === "installed") {
        installedCount++;
        console.log(`    ${c.jade("✓")} ${c.gold(skill.kanji)} ${c.bold(name.padEnd(7))} ${c.mist("installed")}`);
      } else if (status === "updated") {
        installedCount++;
        console.log(`    ${c.jade("✓")} ${c.gold(skill.kanji)} ${c.bold(name.padEnd(7))} ${c.mist("updated")}`);
      } else {
        skippedCount++;
        console.log(
          `    ${c.gold("•")} ${c.gold(skill.kanji)} ${c.bold(name.padEnd(7))} ${c.mist("skipped (exists — pass --force to overwrite)")}`
        );
      }
    }
    console.log("");
  }

  const summary = `${installedCount} forged${skippedCount ? `, ${skippedCount} skipped` : ""}`;
  console.log(`  ${c.sealBg(" 完 ")}  ${c.jade(c.bold(summary))}  ${c.mist("· Hatsu is ready in your coding agent.")}\n`);
}

main().catch((err) => {
  if (err && err.code === "EPERM") {
    console.error(
      `\n  ${c.red("✕ Permission denied:")} Cannot write to that folder.\n  ${c.mist("Tip: Run from your project directory, or pass")} ${c.gold("--global (-g)")} ${c.mist("to install in your home folder.")}\n`
    );
  } else {
    console.error(`\n  ${c.red("✕ Error:")} ${err.message}\n`);
  }
  process.exit(1);
});
