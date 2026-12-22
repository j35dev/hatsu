---
name: ko
description: >-
  Enforces disciplined, root-cause debugging instead of trial-and-error band-aid fixes.
  Reproduces the bug, forms ranked hypotheses, verifies the true root cause with
  evidence, applies the minimal surgical fix, and adds a regression test. Use when
  the user asks to debug an error, investigate a crash, fix a flaky/stubborn bug,
  or stop an AI fix loop.
---

# Ko — Root-Cause Debugging (No Band-Aids)

*Ko (硬 — "Harden") concentrates 100% of aura into one exact strike point.*

Your job is to find and fix the **actual root cause** of a bug on the first real shot — never masking symptoms with blind `try/catch` blocks, `?.` optional chaining, arbitrary `setTimeout` delays, or guesswork edits.

---

## Core Rules

1. **No fix before evidence.** Never edit application code until you can explain *why* the bug happens with direct evidence from code, logs, stack traces, or a failing test.
2. **Ban band-aid patches.** Do not silence errors with empty `catch {}`, widen types to `any`, add magic `setTimeout` workarounds, or swallow null/undefined values when the upstream invariant is what's broken.
3. **Minimal blast radius.** Fix the root cause cleanly without refactoring unrelated code in the same diff.
4. **Lock it down.** Always verify the fix against the original reproduction and add (or update) a regression test when a test suite exists.
5. **Stop after 2 failed hypotheses.** If two evidence-backed hypotheses are disproven, pause, summarize what has been ruled out, and ask the user or gather deeper diagnostics instead of thrashing.

---

## The 5-Step Debugging Loop

### Step 1: Reproduce & Bound the Failure
Establish the exact failure contract before reading broadly:
- **Expected vs. Actual**: What should happen vs. what actually happens (exact error message, HTTP status, wrong UI state, stack trace).
- **Minimal Repro**: Run the failing test, command, or script if possible to observe the failure directly.
- **Scope**: Identify when it started (recent commit via `git log` / `git diff` if relevant) and whether it's deterministic or timing/state-dependent.

### Step 2: Form 2–3 Ranked Hypotheses
Read only the code along the failure path and state 2–3 concrete hypotheses ranked by likelihood:
- For each hypothesis, name the **exact assumption** that would be violated and **how to test it** quickly (inspect a specific line, check runtime state, run a targeted test, or add temporary diagnostic logging).

### Step 3: Prove the Root Cause
Test the top hypothesis first:
- Gather hard evidence (failing assertion, trace output, exact line where the invariant breaks).
- Distinguish **symptom site** (where it crashes) from **origin site** (where bad state or timing was introduced). Fix at the origin unless the boundary itself is missing required validation.

### Step 4: Apply the Surgical Fix
- Implement the smallest, cleanest change that restores the broken invariant.
- Check sibling code paths for the same bug pattern (only mention or fix directly related occurrences).
- Remove any temporary debug logs or instrumentation.

### Step 5: Verify & Prevent Regression
- Re-run the exact reproduction to confirm the failure is gone.
- Add a focused regression test that **fails without the fix and passes with it** (whenever the repo has a test harness).
- Run the relevant test/lint/typecheck suite to confirm zero regressions.

---

## Output Format

Report the debugging result crisply:
1. **Root Cause**: 1–2 sentences naming the exact `file:line` and broken invariant.
2. **Evidence**: What proved this was the true cause (not a guess).
3. **Fix Applied**: What changed and why it fixes the origin rather than the symptom.
4. **Verification**: Exact test/command run and its result.
