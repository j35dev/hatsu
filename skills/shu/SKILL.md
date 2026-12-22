---
name: shu
description: >-
  Safely refactors bloated, messy, or AI-generated code while strictly preserving
  external behavior. Establishes a verification baseline first, tightens types,
  removes dead code and duplication, extracts cohesive units, and keeps blast radius
  contained. Use when the user asks to clean up, simplify, modularize, de-slop, or
  refactor existing files or modules.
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
5. **Kill AI slop ruthlessly.** Target the real structural debt left behind by rapid generation:
   - Dead code, unused imports/vars, unreachable branches, commented-out blocks
   - Copy-pasted logic across sibling components/handlers
   - Deep nesting and high cyclomatic complexity (flatten with guard clauses / early returns)
   - Weak types (`any`, unsafe `as` casts, overly broad `Record<string, any>`)
   - God files mixing UI rendering, network calls, data transforms, and state mutations

---

## Workflow

### Step 1: Lock the Safety Net
- Run the repo's relevant checks (unit/integration tests, `tsc --noEmit`, linter, build).
- If the target module has **no tests** and contains non-trivial logic, consider adding 2–4 quick characterization tests covering its current inputs/outputs before refactoring (or note clearly how behavior will be verified).

### Step 2: Audit Structural Smells (Before Editing)
Briefly list the exact 2–5 high-impact refactors you will make (no fluff):
- What will be extracted, simplified, typed, or deleted
- Which public interfaces/contracts stay untouched

### Step 3: Refactor in Clean, Verifiable Steps
Apply structural improvements cleanly:
1. **Prune first**: Delete dead code, unused exports/imports, redundant defensive checks, and noisy comments that merely narrate the next line of code.
2. **Flatten control flow**: Replace nested `if/else` pyramids with early returns, lookup maps, or discriminated unions.
3. **Extract cohesive units**: Pull pure domain logic/formatters/parsers out of giant UI components or route handlers into focused helpers/hooks.
4. **Tighten types**: Replace `any` and loose strings with precise interfaces, union types, or inferred types from schemas.

### Step 4: Verify Zero Regressions
- Re-run tests, typecheck, and linter.
- Inspect `git diff --stat` to confirm the diff stays tightly scoped and actually reduces complexity/bloat.

---

## Output Format

Summarize the refactor concisely:
1. **What Improved**: 3–5 concrete bullets (e.g., extracted pure helpers, eliminated `any` casts, flattened nesting, removed dead code).
2. **Behavior Preserved**: Explicit confirmation of unchanged contracts/exports.
3. **Verification**: Exact test/typecheck/lint commands run and their results.
