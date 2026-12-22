# Hatsu (発)

> Custom-forged AI skills that sharpen how coding agents think, explore, debug, secure, and ship.

In *Hunter x Hunter*, **Hatsu** is the personal expression of Nen — specialized techniques crafted for specific jobs. This repository packages modular [Agent Skills](https://agentskills.io) modeled on core Nen techniques to cover the entire AI-assisted engineering lifecycle across Claude Code, Antigravity, Cursor, Codex, and any agent supporting `SKILL.md`.

---

## Skills

| Skill | Nen Technique | Stage | Purpose |
| :--- | :--- | :--- | :--- |
| [**`ren`**](./skills/ren/SKILL.md) *(練 — Refine)* | Enhancement | **Before coding** | Upgrades vague English prompts into senior-engineer technical specs grounded in your repo (`quick` · `standard` · `deep`). |
| [**`en`**](./skills/en/SKILL.md) *(円 — Circle)* | Radar / Sensing | **Explore** | Traces any feature end-to-end (UI → state → API → DB) or onboards you to a repo with flow diagrams and exact `file:line` citations. |
| [**`zetsu`**](./skills/zetsu/SKILL.md) *(絶 — Suppress)* | Suppression | **During coding** | Cuts token burn in large repos via a compact `.hatsu/map.md`, surgical read habits, and a toggleable always-on provider rule block (`on` · `off` · `refresh` · `handoff`). |
| [**`ko`**](./skills/ko/SKILL.md) *(硬 — Harden)* | Focused Strike | **Debug** | Enforces disciplined root-cause debugging — reproduce, rank hypotheses, prove the cause, minimal fix, regression test. Zero band-aids. |
| [**`shu`**](./skills/shu/SKILL.md) *(周 — Enfold)* | Strengthening | **Refactor** | Safely cleans up bloated or AI-slop code while preserving external behavior — baseline checks, tighter types, dead-code removal, contained blast radius. |
| [**`in`**](./skills/in/SKILL.md) *(隠 — Conceal)* | Concealment | **Security** | Audits diffs and repos for real, exploitable vulnerabilities and leaked secrets (IDOR, SQLi/XSS, auth gaps, SSRF, secret exposure) with exact fixes. |
| [**`ten`**](./skills/ten/SKILL.md) *(纏 — Wrap)* | Containment | **Ship PR** | Inspects your real git diff and writes concise, reviewer-first PRs with Before/After UI tables, backend breakdowns, and verification steps. |

---

## The Hatsu Workflow

```text
  Explore / Spec        Build Lean & Clean        Verify & Ship
  ──────────────        ──────────────────        ─────────────
  en  (trace code)  ──▶ zetsu (cut tokens)   ──▶  in  (security audit)
  ren (refine spec)     ko    (root-cause fix)    ten (concise PR)
                        shu   (safe refactor)
```

---

## Quick Usage Examples

- **`ren`** — *"Use `ren` to refine this prompt: ..."* / *"Quick ren: fix the dropdown clipping on the right edge"*
- **`en`** — *"Use `en` to trace how authentication works in this repo"* / *"Use `en` to onboard me to this codebase"*
- **`zetsu`** — *"Run `zetsu on` in this repo"* / *"Run `zetsu off`"* / *"Run `zetsu handoff`"*
- **`ko`** — *"Use `ko` to debug why checkout fails on retry"*
- **`shu`** — *"Use `shu` to refactor `src/components/Dashboard.tsx` without changing behavior"*
- **`in`** — *"Use `in` to run a security & secrets audit on this branch"*
- **`ten`** — *"Use `ten` to write a PR for this branch"* / *"Use `ten` and open a draft PR against `main`"*

---

## Installation

### Via Built-in `npx` Installer *(Recommended — zero dependencies)*

Run directly from GitHub (works immediately, even before publishing to npm):
```bash
# Interactive picker (choose skills + coding agent)
npx github:j35dev/hatsu

# Install all skills (auto-detects .agents, .claude, .cursor, .github, .windsurf)
npx github:j35dev/hatsu --all -y

# Install specific skills
npx github:j35dev/hatsu add ren zetsu ten

# Target a specific agent or install globally
npx github:j35dev/hatsu --all --agent claude
npx github:j35dev/hatsu --all --agent cursor --global
npx github:j35dev/hatsu --all --agent all --force

# List or remove skills
npx github:j35dev/hatsu list
npx github:j35dev/hatsu remove zetsu
```

*(Once published to npm, you can also run `npx hatsu` directly.)*

### Via `skills` CLI
```bash
npx skills add j35dev/hatsu
npx skills add j35dev/hatsu --skill ren
```

### Manual Installation
Clone the repo and copy any folder from `skills/<skill-name>` into your agent's skills directory (for example, `.agents/skills/`, `.claude/skills/`, or `~/.agents/skills/`):

```bash
git clone https://github.com/j35dev/hatsu.git
cp -r hatsu/skills/* .agents/skills/
```

---

## Repository Structure

```text
hatsu/
├── package.json
├── README.md
├── LICENSE
├── .gitignore
├── bin/
│   └── cli.mjs                      # Zero-dependency npx installer CLI
└── skills/
    ├── ren/
    │   ├── SKILL.md
    │   └── references/examples.md
    ├── en/
    │   └── SKILL.md
    ├── zetsu/
    │   ├── SKILL.md
    │   └── references/provider-snippets.md
    ├── ko/
    │   └── SKILL.md
    ├── shu/
    │   └── SKILL.md
    ├── in/
    │   └── SKILL.md
    └── ten/
        ├── SKILL.md
        └── references/examples.md
```

---

## Adding a New Skill

Each skill lives in `skills/<skill-name>/` and follows progressive disclosure:

1. Create `skills/<skill-name>/SKILL.md` with concise YAML frontmatter (`name` and `description`) and clear procedural instructions.
2. Keep `SKILL.md` focused and high-signal; place longer examples, templates, or scripts in `references/` or `scripts/`.
3. Register the new skill in the [Skills](#skills) table above.

---

## License

[MIT](./LICENSE)
