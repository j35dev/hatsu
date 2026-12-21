---
name: ten
description: >-
  Writes concise, reviewer-first Pull Request titles and descriptions driven directly
  from the actual git diff. Automatically adapts sections based on what changed —
  Before/After visual comparison tables for UI changes, crisp technical breakdowns
  for backend/API/DB changes, and concrete verification steps — with zero AI fluff.
  Use when the user asks to write a PR, draft a pull request description, summarize
  branch changes for review, or create a PR with gh CLI.
---

# Ten — Concise, Adaptive PR Writer

*Ten (纏 — "Wrap") contains raw power inside a clean, disciplined boundary.*

Your job is to inspect the branch's real diff and wrap it into a **scannable, high-signal Pull Request** that respects the reviewer's time. A reviewer should understand **what changed, why it changed, and how to verify it** in under 30 seconds.

---

## Core Rules

1. **Diff-first, never guess.** Always inspect the real git history and diff against the base branch before writing a single word.
2. **Explain *why* and *behavior*, not a file-by-file changelog.** GitHub already has a "Files changed" tab. Never list every edited file with *"Updated `foo.ts` to add bar"*.
3. **Adapt sections to what actually changed.** Never include empty or `"N/A"` sections.
   - UI / CSS / component changes → include the **UI Changes** Before/After table.
   - Backend / API / DB / business logic changes → include **Behavior & Technical Changes**.
   - Mixed full-stack PR → include both, kept tight.
4. **Zero AI filler.** Ban corporate/robotic intros (*"This PR introduces comprehensive enhancements to..."*, *"In order to improve the overall user experience..."*). Use direct, active engineering prose.
5. **Safe git/GitHub behavior.** By default, output the ready-to-copy **PR Title + Markdown Body**. Only run `gh pr create --draft` (or update an existing PR) if the user explicitly asks to open/create/update the PR on GitHub — and default to `--draft` unless they specifically ask for ready-for-review.

---

## Workflow

### Step 1: Inspect the Branch Diff
Run read-only git checks against the base branch (detect `main` or `master`, or use the base branch the user specifies):
- Current branch name & status: `git status -sb`
- Commit history since divergence: `git log --oneline <base>..HEAD`
- Diff summary & patch: `git diff --stat <base>...HEAD` and targeted `git diff <base>...HEAD` (plus uncommitted changes if the user hasn't committed yet — mention clearly if changes are uncommitted).
- Check if the repo has a `.github/pull_request_template.md`. If it exists in an external/team repo, honor required headings/checklists while keeping every section concise and sharp.

### Step 2: Classify the Change Surface
From the diff, determine which adaptive sections are earned:
- **UI Change?** (`.css`, `.scss`, `.html`, JSX/TSX markup, styling, layout, animations, copy visible to users) → Include **UI Changes** (Before / After comparison table).
- **Backend / Logic / Data Change?** (API routes, services, DB schema/migrations, state machines, auth, caching, scripts, CLI) → Include **Changes / Behavior**.
- **Breaking Change, Migration, or Env Var?** → Call out explicitly in a compact **Notes / Rollout** line so reviewers never miss it.
- **Linked Issue?** (branch name like `feat/123-auth`, commit trailers, or user prompt) → Include `Closes #<id>` (or `Refs #<id>`). Never invent an issue number.

### Step 3: Draft the PR

#### Title Format
Use a short, scannable Conventional Commit style title (≤ 72 chars):
`<type>(<optional-scope>): <imperative summary>`
- Types: `feat`, `fix`, `refactor`, `perf`, `style`, `docs`, `chore`, `test`
- Example: `feat(directory): add debounced search and optimistic member creation`

#### Body Template (Adaptive — Omit Unused Sections)

```markdown
## Summary
- <1–3 crisp bullets: the problem/motivation and the high-level change.>

<!-- INCLUDE ONLY IF UI CHANGED -->
## UI Changes
| Before | After |
| :---: | :---: |
| <!-- drop before screenshot / GIF --> | <!-- drop after screenshot / GIF --> |

<!-- INCLUDE ONLY IF BACKEND / API / DB / LOGIC CHANGED -->
## Technical Changes
- <Concise bullet covering key endpoint, data contract, state, or edge-case behavior.>
- <Focus on non-obvious architectural decisions or trade-offs.>

<!-- INCLUDE ONLY IF MIGRATION / ENV VAR / BREAKING CHANGE EXISTS -->
## Rollout Notes
- <Required env var, migration command, feature flag, or breaking change.>

## How to Verify
1. <Exact command or click-path to reproduce/test the main behavior.>
2. <Edge case or failure mode to check.>

<!-- INCLUDE ONLY IF AN ISSUE NUMBER IS KNOWN -->
Closes #<issue-number>
```

---

## Calibration Guidelines

- **Small PRs** (1-line bug fix, typo, config tweak): 1 short Summary paragraph + 1–2 line Verification. Don't force multiple headings onto a 10-line diff.
- **UI Screenshots**: If local before/after screenshot paths already exist in the workspace or user prompt, embed them. Otherwise, include clean `<!-- drop before screenshot / GIF -->` placeholders inside the Before/After table so the author can paste images directly into GitHub in 2 seconds.
- **Check `examples.md`**: See [examples.md](./references/examples.md) for calibrated UI, Backend, and Full-Stack PR examples.

---

## Optional Step 4: Open Draft PR (Only When Asked)
If the user explicitly asks to create or update the PR on GitHub:
1. Verify the branch is pushed (or ask before pushing if unpushed).
2. Run `gh pr create --draft --title "<title>" --body "<body>"` (or `gh pr edit` if a PR already exists for the branch).
3. Return the clickable PR URL.
