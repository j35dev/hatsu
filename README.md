# Hatsu (発)

> Custom-forged AI skills that sharpen how coding agents think, plan, and build.

In *Hunter x Hunter*, **Hatsu** is the personal expression of Nen — specialized techniques crafted for specific jobs. This repository is a personal toolkit of modular [Agent Skills](https://agentskills.io) designed to work across AI coding agents (Claude Code, Antigravity, Cursor, Codex, and any agent supporting `SKILL.md`).

---

## Skills

| Skill | Nen Type | Purpose | Modes |
| :--- | :--- | :--- | :--- |
| [**`ren`**](./skills/ren/SKILL.md) *(練 — Refine)* | **Enhancer** | Transforms casual, generic English coding prompts into precise, senior-engineer-grade technical prompts grounded in your actual codebase. | `quick` · `standard` · `deep` |

---

## Spotlight: `ren`

Most developers get mediocre output from AI coding tools not because the model is weak, but because prompts rely on vague English (*"make it fast, smooth, and clean, and don't let it break"*).

**`ren`** bridges that gap by:
1. **Detecting the task archetype** — routes automatically between *Feature/Build*, *Bug Fix*, *Refactor*, *UI/Design*, and *Performance/Reliability*.
2. **Grounding in your repo** — inspects `package.json`, configs, and target files so the refined prompt cites real paths, libraries, and conventions.
3. **Replacing adjectives with mechanisms** — turns hand-wavy requests into concrete primitives (`AbortController`, debouncing, explicit UI state machines, optimistic rollback, `prefers-reduced-motion`, WCAG/keyboard accessibility).
4. **Right-sizing the output** — switches between `quick` (4–8 line surgical prompt), `standard` (structured spec), and `deep` (multi-file architecture + verification plan).
5. **Teaching as it refines** — ends with a brief *Key Upgrades Made* diff so you pick up senior engineering vocabulary over time.

### Before vs. After

**Raw prompt:**
> *"Add a search bar to the users table so it searches as I type, make sure it doesn't lag or show old results, and show something nice when nothing is found."*

**Refined with `ren` (`standard` mode):**
> - **Input & Request Handling**: Debounce query changes (300ms) and cancel superseded in-flight requests via `AbortController` so slow earlier responses never overwrite newer results.
> - **URL Sync**: Persist the query in URL search params (`?q=`) so filtered views survive reloads.
> - **UI State Machine**: Zero-CLS inline loading indicator, actionable empty state with a one-click *"Clear search"* control, and a recoverable inline error banner with Retry.
> - **Accessibility**: `role="searchbox"` with explicit labeling and polite `aria-live="polite"` result-count announcements.

### Using `ren`

Invoke it before sending a prompt to your coding agent:
- *"Use `ren` to refine this prompt: ..."*
- *"Quick ren: fix the dropdown clipping on the right edge"*
- *"Deep ren: harden checkout against double charges and dropped connections"*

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
```

### Manual Installation
Clone the repo and copy any skill folder from `skills/<skill-name>` into your agent's skills directory (for example, `.agents/skills/`, `.claude/skills/`, or `~/.agents/skills/`):

```bash
git clone https://github.com/j35dev/hatsu.git
cp -r hatsu/skills/ren .agents/skills/ren
```

---

## Repository Structure

```text
hatsu/
├── README.md
├── LICENSE
├── .gitignore
└── skills/
    └── ren/
        ├── SKILL.md                 # Core trigger metadata & instructions
        └── references/
            └── examples.md          # Calibrated Before → After examples
```

---

## Adding a New Skill

Each skill lives in `skills/<skill-name>/` and follows progressive disclosure:

1. Create `skills/<skill-name>/SKILL.md` with concise YAML frontmatter (`name` and `description`) and clear procedural instructions.
2. Keep `SKILL.md` focused and high-signal; place longer examples, checklists, or scripts in `references/` or `scripts/`.
3. Register the new skill in the [Skills](#skills) table above.

---

## License

[MIT](./LICENSE)
