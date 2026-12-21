# Hatsu (発)

> Custom-forged AI skills that sharpen how coding agents think, explore, and ship.

In *Hunter x Hunter*, **Hatsu** is the personal expression of Nen — specialized techniques crafted for specific jobs. This repository packages modular [Agent Skills](https://agentskills.io) modeled on the core principles of Nen to cover the full AI-assisted coding workflow across Claude Code, Antigravity, Cursor, Codex, and any agent supporting `SKILL.md`.

---

## Skills

| Skill | Nen Principle | Lifecycle | Purpose |
| :--- | :--- | :--- | :--- |
| [**`ren`**](./skills/ren/SKILL.md) *(練 — Refine)* | **Enhancer** | **Before coding** | Upgrades vague English prompts into senior-engineer technical specs grounded in your repo (`quick` · `standard` · `deep`). |
| [**`zetsu`**](./skills/zetsu/SKILL.md) *(絶 — Suppress)* | **Suppression** | **During coding** | Cuts token burn in large repos via a compact `.hatsu/map.md`, surgical read habits, and a toggleable always-on provider rule block (`on` · `off` · `refresh` · `handoff`). |
| [**`ten`**](./skills/ten/SKILL.md) *(纏 — Wrap)* | **Containment** | **After coding** | Inspects your real git diff and writes concise, reviewer-first PRs with Before/After UI tables, backend summaries, and verification steps. |

---

## How They Fit Together

1. **Before coding — `ren`**
   Turn a casual prompt (*"add a search bar that feels fast and doesn't break"*) into a crisp, repo-grounded engineering specification with concrete mechanisms, edge cases, and acceptance criteria.
2. **During coding — `zetsu`**
   Run `zetsu on` in a large repository to generate a ≤150-line `.hatsu/map.md` and automatically inject a guarded rule block into your provider's instruction file (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursor/rules/zetsu.mdc`, or `.github/copilot-instructions.md`). Toggle off cleanly anytime with `zetsu off`, or distill a long chat with `zetsu handoff`.
3. **After coding — `ten`**
   Generate a scannable, fluff-free Pull Request from your actual `git diff` — automatically adapting sections for UI changes (Before/After screenshot table), backend/API/DB changes, rollout notes, and verification steps, with optional `gh pr create --draft`.

---

## Quick Usage Examples

- **Refine a prompt (`ren`):**
  - *"Use `ren` to refine this prompt: ..."*
  - *"Quick ren: fix the dropdown clipping on the right edge"*
  - *"Deep ren: harden checkout against double charges and dropped connections"*
- **Suppress token waste (`zetsu`):**
  - *"Run `zetsu on` in this repo"* → builds `.hatsu/map.md` & wires always-on rules into your AI provider config
  - *"Run `zetsu off`"* → cleanly removes the guarded rule block
  - *"Run `zetsu handoff`"* → generates a compact <30-line context brief for a fresh session
- **Write a PR (`ten`):**
  - *"Use `ten` to write a PR for this branch"*
  - *"Use `ten` and open a draft PR against `main`"*

---

## Installation

### Via Skills CLI
Install all skills from `hatsu`:
```bash
npx skills add j35dev/hatsu
```

Install a specific skill:
```bash
npx skills add j35dev/hatsu --skill ren
npx skills add j35dev/hatsu --skill zetsu
npx skills add j35dev/hatsu --skill ten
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
├── README.md
├── LICENSE
├── .gitignore
└── skills/
    ├── ren/
    │   ├── SKILL.md
    │   └── references/
    │       └── examples.md
    ├── zetsu/
    │   ├── SKILL.md
    │   └── references/
    │       └── provider-snippets.md
    └── ten/
        ├── SKILL.md
        └── references/
            └── examples.md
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
