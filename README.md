# Hatsu

> Custom-forged AI skills for software engineering, design, and technical workflows.

In *Hunter x Hunter*, **Hatsu** (発) is a Nen user's personal expression of aura — custom abilities crafted for specific jobs. This repository is a collection of reusable [Agent Skills](https://agentskills.io) built to sharpen how AI coding tools think, plan, and build.

---

## Skills

| Skill | Category | What it does |
| :--- | :--- | :--- |
| [`ren`](./skills/ren/SKILL.md) | **Enhancer** | Refines casual, generic English prompts into precise, senior-engineer-grade technical prompts before you send them to an AI coding agent. |

---

## Installation

### Via Skills CLI
```bash
npx skills add <your-username>/hatsu
```

Install a single skill:
```bash
npx skills add <your-username>/hatsu --skill ren
```

### Manual
Copy any folder from `skills/<skill-name>` into your agent's skills directory (for example, `.agents/skills/` or `.claude/skills/`).

---

## Repository Structure

```text
hatsu/
├── README.md
├── LICENSE
└── skills/
    └── <skill-name>/
        ├── SKILL.md          # Core instructions & trigger metadata
        ├── references/       # Deep-dive lexicons, checklists, examples
        └── scripts/          # Optional deterministic helper scripts
```

## Contributing / Adding a New Skill

1. Create a new directory under `skills/<skill-name>/`.
2. Add a `SKILL.md` with valid `name` and `description` YAML frontmatter.
3. Keep `SKILL.md` concise and procedural; place large reference tables or examples inside `references/`.
4. Add the skill to the table above.
