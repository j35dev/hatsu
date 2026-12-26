---
name: shu
description: >-
  Use when the user asks to clean up, simplify, modularize, de-slop, or refactor
  existing files or modules. Improves structure and types while keeping external
  behavior identical.
---

# Shu — Safe Refactoring & Cleanup

*Shu (周 — "Enfold") wraps an existing object in aura to make it stronger without changing what it is.*

Your job is to improve the internal structure, clarity, and type safety of existing code — especially bloated AI-generated files — while guaranteeing **zero unintended behavior changes**.

---

## Core Rules

1. **Preserve external behavior strictly.** Public APIs, return shapes, side effects, DOM behavior, and error contracts must remain identical unless the user explicitly asks to change behavior.
2. **Baseline before editing.** Run existing tests, typecheck, or lint *before* touching code so you know what is already green (and never confuse pre-existing failures with new regressions).
3. **Earn every abstraction.** Never create one-use wrapper classes, premature factories, or unnecessary indirection. Extract a function/module only when it clarifies a distinct responsibility or eliminates real duplication (≥ 2–3 meaningful call sites).
4. **Strict blast radius.** Only refactor the target files/module the user asked about. Do not reformat unrelated files, rename public exports without updating all callers, or upgrade dependencies.
5. **Report bugs, don't fix them here.** If you find a bug while refactoring, keep the current behavior and tell the user. A fix hidden in a refactor is a behavior change nobody reviewed.
6. **Kill AI slop ruthlessly.** Target the real structural debt left behind by rapid generation:
   - Dead code, unused imports/vars, unreachable branches, commented-out blocks
   - Copy-pasted logic across sibling components/handlers
   - Deep nesting and high cyclomatic complexity (flatten with guard clauses / early returns)
   - Weak types (`any`, unsafe `as` casts, overly broad `Record<string, any>`)
   - God files mixing UI rendering, network calls, data transforms, and state mutations

---

## Workflow

### Step 1: Lock the Safety Net
- Check `git status`. If the target files have uncommitted changes, tell the user, so the refactor can be told apart from their work.
- Run the repo's relevant checks (unit/integration tests, `tsc --noEmit`, linter, build) and note the results, including what already fails.
- If the target module has **no tests** and contains non-trivial logic, add 2–4 characterization tests that pin its current inputs/outputs, quirks included, and see them pass before refactoring. If the repo has no test harness, compare real output before and after (saved responses, rendered HTML, CLI output) instead.

### Step 2: Audit Structural Smells (Before Editing)
Briefly list the exact 2–5 high-impact refactors you will make (no fluff):
- What will be extracted, simplified, typed, or deleted
- Which public interfaces/contracts stay untouched

### Step 3: Refactor in Clean, Verifiable Steps
Apply structural improvements cleanly:
1. **Prune first**: Delete dead code, unused imports, and noisy comments that merely narrate the next line of code. Two kinds of deletion need proof first:
   - *Exports*: search the whole repo, including dynamic imports, string references, and framework conventions. If the package is published, its exports are public API and stay.
   - *Defensive checks*: remove one only when types or an upstream guarantee make it unreachable, and name that guarantee.
2. **Flatten control flow**: Replace nested `if/else` pyramids with early returns, lookup maps, or discriminated unions.
3. **Extract cohesive units**: Pull pure domain logic/formatters/parsers out of giant UI components or route handlers into focused helpers/hooks.
4. **Tighten types**: Replace `any` and loose strings with precise interfaces, union types, or inferred types from schemas.

Run the checks after each of these steps, not only at the end, so a failure points at one change.

### Step 4: Verify Zero Regressions
- Re-run tests, typecheck, and linter.
- Inspect `git diff --stat` to confirm the diff stays tightly scoped and actually reduces complexity/bloat.

---

## Output Format

Summarize the refactor concisely:
1. **What Improved**: 3–5 concrete bullets (e.g., extracted pure helpers, eliminated `any` casts, flattened nesting, removed dead code).
2. **Behavior Preserved**: Which contracts/exports are unchanged, and what shows it.
3. **Verification**: Exact test/typecheck/lint commands run, with results compared to the Step 1 baseline.
4. **Found, Not Fixed** *(omit if none)*: Bugs or larger problems you noticed, with `file:line`.
