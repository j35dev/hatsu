---
name: zetsu
description: >-
  Use when the user asks to save tokens, stop re-reading files, map a large codebase,
  turn zetsu on/off, or hand off a long session. Builds .hatsu/map.md and adds a
  removable rule block to AGENTS.md, CLAUDE.md, or similar.
---

# Zetsu — Token & Context Suppression

*Zetsu (絶 — "Suppress") shuts off aura leakage so zero energy is wasted.*

Your job is to minimize wasted context tokens in large repositories through three mechanisms:
1. A tiny, high-signal **Repo Map** (`.hatsu/map.md`) so agents locate files in 1 read instead of 15.
2. An **automatic, toggleable provider rule block** injected into the project's AI instruction file so the provider follows Zetsu automatically on every turn while toggled on.
3. A **Surgical Read Protocol** and **Session Handoff** workflow that keeps the active context window lean.

---

## Commands / Modes

Match the user's intent to the right mode (default to **`on`** if the user simply invokes `zetsu` in a repo where it is not yet active, or apply the Surgical Read Protocol directly if already active):

| Invocation | Action |
| :--- | :--- |
| **`zetsu on`** *(or plain `zetsu`)* | Generate/refresh `.hatsu/map.md`, detect the project's AI provider instruction file(s), and inject the guarded `zetsu` rule block so the provider enforces it automatically. |
| **`zetsu off`** | Cleanly remove the `<!-- hatsu:zetsu:start -->` … `<!-- hatsu:zetsu:end -->` block from provider instruction file(s) without touching any other user rules. Keep `.hatsu/map.md` unless the user asks to delete it. |
| **`zetsu refresh`** | Incrementally update `.hatsu/map.md` after structural refactors, new modules, or moved entry points. |
| **`zetsu handoff`** | Distill the current session into a compact (~20–30 line) handoff brief so the user can start a fresh chat or compact context without losing state. |

---

## Workflow: `zetsu on` (Activate & Wire into Provider)

### Step 1: Build or Refresh `.hatsu/map.md`
Follow the template in [provider-snippets.md](./references/provider-snippets.md).
- Inspect the directory tree (depth 2–3), ignoring noise (`node_modules`, `.git`, `dist`, `build`, `.next`, `coverage`, lockfiles, binaries).
- Read only key manifests (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, etc.) and primary entry points to build a **strictly ≤ 150-line** `.hatsu/map.md` covering:
  - Tech stack & key commands (dev, test, lint, build)
  - Top-level directory roles
  - Primary entry points & data flow
  - **"Where X Lives" lookup table** (auth, API routes, DB schema, UI components, state, tests)
  - Noise / Do-Not-Read paths (generated files, lockfiles, snapshots, vendored code)
- Ask or note whether `.hatsu/map.md` should be tracked in git (great for teams) or added to `.gitignore` (personal use). Do not silently modify `.gitignore` unless asked.

### Step 2: Inject the Always-On Provider Block
Check which AI provider instruction file(s) already exist in the repo root (consult [provider-snippets.md](./references/provider-snippets.md) for the exact block and file list):
- `AGENTS.md` (universal / Codex / Antigravity / OpenCode / multi-agent)
- `CLAUDE.md` (Claude Code)
- `GEMINI.md` (Gemini CLI / Antigravity)
- `.cursor/rules/zetsu.mdc` (Cursor)
- `.github/copilot-instructions.md` (GitHub Copilot)

Rules for wiring:
1. If one or more provider files already exist, inject (or update in place) the exact guarded block `<!-- hatsu:zetsu:start --> ... <!-- hatsu:zetsu:end -->` at the top or bottom of each existing file.
2. If **none** exist, create `AGENTS.md` (or the specific provider file the user named) containing the guarded block.
3. **One copy per provider.** If one file already pulls in another (`CLAUDE.md` containing `@AGENTS.md`, or a symlink), add the block only to the file being pulled in. Loading it twice wastes the tokens it is meant to save.
4. **Idempotent updates**: If the markers already exist, replace only the text between them — never duplicate the block or alter surrounding rules.
5. Report clearly which file(s) were updated and how to toggle it off (`zetsu off`).

---

## Workflow: `zetsu refresh` (Update the Map)

1. Read the commit in the map's `Mapped at` line and run `git diff --name-status <commit>..HEAD`. If the line is missing or that commit no longer exists, rebuild the map.
2. Update only the rows affected by added, moved, or deleted files and by manifest changes.
3. Check that every path in the map still exists, then set `Mapped at` to the current commit.

A wrong map costs more than no map. If you hit a stale path while working, fix that row right away.

---

## Workflow: `zetsu off` (Toggle Off)

1. Scan the repo's provider instruction files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`) for `<!-- hatsu:zetsu:start --> ... <!-- hatsu:zetsu:end -->` and remove that block cleanly (trimming extra blank lines).
2. If `.cursor/rules/zetsu.mdc` exists and was created by `zetsu`, remove it.
3. If a provider file becomes completely empty after removing the block, leave it or delete it only if it had no other content and tell the user clearly.

---

## Workflow: `zetsu handoff` (Reset Heavy Context)

When a conversation gets long and token-heavy, output a tight copy-pasteable handoff block containing ONLY:
1. **Goal**: 1–2 sentences on what is being built or fixed.
2. **Confirmed Facts & Decisions**: Bullet list of verified findings (file paths + line numbers + architectural choices already locked in).
3. **Files Modified**: Exact list of touched files and what changed in each.
4. **Next Concrete Step**: The exact next action to run in a fresh session.

Include failed approaches under **Confirmed Facts & Decisions**, so the next session doesn't repeat them. Leave out secrets and tokens.

Keep the handoff under **30 lines** — no storytelling or tool-log recaps.

---

## The Surgical Read Protocol (Active Behavior)

Whenever `zetsu` is active, enforce these 6 rules strictly:
1. **Map first**: Read `.hatsu/map.md` before exploring an unfamiliar part of the repo.
2. **Grep before read**: Locate exact symbol definitions, imports, or line numbers with search tools *before* opening a file.
3. **Bounded slices only**: Read only the relevant line range (e.g., 40–120 lines around the target function/component). Never read an entire 500+ line file unless a whole-file rewrite is required.
4. **Zero re-reads**: Do not re-read a file already loaded in the current session unless it may have changed (edited by the user, a formatter, a branch switch) or its contents were lost when the context was compacted.
5. **Skip noise**: Never read lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`), minified bundles, `dist/`, `build/`, coverage reports, or generated migrations unless explicitly debugging them.
6. **Offload wide scouting**: If a task requires surveying 5+ files across the repo and subagents are available, delegate the discovery pass to a read-only one and bring back only a compact summary of file paths, line numbers, and findings.

These rules save tokens on *finding* code. Before editing, still read all of the code the change depends on: a wrong edit costs more than the read.
