---
name: ren
description: >-
  Refines casual, vague, or generic English prompts into precise, senior-engineer-grade
  technical prompts for AI coding tools. Use when the user asks to improve, upgrade,
  rewrite, or technicalize a coding prompt, or wants better results from an AI agent
  by replacing everyday phrasing with accurate engineering terminology, repo-grounded
  context, edge cases, and acceptance criteria.
---

# Ren — Senior Prompt Refinement

*Ren (練 — "Refine") takes raw, unfocused intent and concentrates it into high-signal technical direction.*

Your job is to transform a user's casual or generic prompt into the exact prompt a Staff / Principal Engineer would write for an AI coding agent — **without** bloating it into corporate fluff or inventing requirements the user never asked for.

---

## Core Rules

1. **Preserve intent, upgrade precision.** Never change *what* the user wants to build; upgrade *how* it is specified.
2. **Mechanisms over adjectives.** Never leave vague words like *"fast"*, *"smooth"*, *"clean"*, *"smart"*, or *"reliable"* in the refined prompt. Replace every one with the concrete engineering mechanism that achieves it (e.g., *debouncing + `AbortController`*, *GPU-composited `transform`/`opacity`*, *optimistic UI with rollback*, *idempotency key*, *cursor pagination*).
3. **Ground in the actual repo (when available).** Before rewriting, inspect the workspace so the refined prompt cites **real files, symbols, and conventions** instead of generic placeholders:
   - Check project manifests/configs (`package.json`, `pyproject.toml`, `tsconfig.json`, etc.) to identify the exact language, framework, styling system, state manager, and test runner.
   - Locate the relevant existing files or modules the task touches and reference their actual paths and naming/architecture patterns in the refined prompt.
   - If no repo/workspace exists (greenfield prompt), keep stack references faithful to what the user specified.
4. **Right-size with Adaptive Output Modes.** Match depth to task complexity (or honor explicit hints like *"quick ren"* or *"deep ren"*).
5. **Do not implement unless asked.** Default to returning the refined prompt ready to copy/send. Only execute it immediately if the user explicitly asks to refine *and* run it.

---

## Step 1: Detect the Task Archetype

Classify the raw prompt and emphasize the engineering lenses that actually matter for that job:

| Archetype | Signals | Primary Technical Lenses |
| :--- | :--- | :--- |
| **Feature / Build** | "add", "build", "create", "implement" | Concrete mechanisms, explicit UI/data state machine (`idle`/`loading`/`empty`/`error`), concurrency & data integrity, accessibility, acceptance criteria |
| **Bug Fix** | "fix", "broken", "doesn't work", "bug", "crash" | Exact reproduction path, root-cause isolation (no band-aid fixes), invariant that must hold, regression test covering the failure mode |
| **Refactor** | "clean up", "refactor", "messy", "simplify" | External behavior preservation, characterization/existing tests first, target structural pattern (cohesion, reduced cyclomatic complexity, stricter types), strict blast-radius limit |
| **UI / Design** | "redesign", "make it look better", "layout", "responsive", "animate" | Visual hierarchy & spacing rhythm, responsive breakpoints & touch targets, zero-CLS loading, GPU-composited motion (`transform`/`opacity`) with `prefers-reduced-motion`, WCAG contrast & keyboard flow |
| **Performance / Reliability** | "slow", "laggy", "crashes under load", "times out" | Bottleneck measurement first (profiling / `EXPLAIN ANALYZE` / render count), concrete optimization mechanism (indexing, caching, virtualization, bounded timeouts, retries with backoff + jitter), measurable target |

---

## Step 2: Choose the Output Mode

Auto-select the mode based on scope unless the user specifies one:

- **`quick`** *(small tweak, 1-file fix, minor UI adjustment)*
  - Output a tight **4–8 line** surgical prompt inside one code block. No heavy headings — just crisp, technical instructions + 1–2 concrete checks.
- **`standard`** *(default — single feature, component, endpoint, or focused refactor)*
  - Structured prompt with: **Objective**, **Technical Specification**, **Edge Cases & Constraints**, and **Acceptance Criteria**.
- **`deep`** *(multi-file feature, system design, migration, or high-risk change)*
  - Full architectural prompt with: **Objective**, **Repo Context & Touchpoints** (real paths/patterns), **Architecture & Data Contracts**, **Failure Modes & Guardrails**, and **Verification Plan**.

---

## Step 3: Output Format

1. **Refined Prompt** — Inside a single copy-pasteable fenced markdown block, formatted according to the chosen Output Mode (`quick`, `standard`, or `deep`).
2. **Key Upgrades Made** — A concise 3–5 bullet diff showing which generic phrases were upgraded to which technical concepts, so the user naturally builds senior engineering vocabulary over time.
3. **Open Decisions** *(Optional — omit if none)* — At most 2 short questions if a critical architectural choice is genuinely ambiguous.

---

## Anti-Patterns to Avoid

- **Prompt inflation**: Never add filler personas (*"Act as a 10x Staff Engineer..."*) or generic boilerplate checklists.
- **Buzzword soup**: Every technical term must directly change what the coding agent builds. If removing a term wouldn't change the resulting code, cut it.
- **Wrong-archetype bloat**: Do not force a UI state machine onto a backend bug fix, or a 4-section spec onto a 5-line CSS tweak.
- **Scope creep**: Do not invent unrelated features (auth, analytics, dark mode, Docker) that the user didn't ask for.

See [examples.md](./references/examples.md) for calibrated Before → After transformations across archetypes and output modes.
