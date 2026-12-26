---
name: ten
description: >-
  Use when the user asks to write, draft, open or update a pull request, or to
  summarize a branch for review. Writes the PR from the real diff and captures
  Before/After screenshots for frontend changes.
---

# Ten — Reviewer-First PR Writer

*Ten (纏 — "Wrap") contains raw power inside a clean, disciplined boundary.*

Turn a branch's real diff into a PR that a reviewer can act on: **why it exists, what it looks like, what changed, what could go wrong, and how it was tested** — in that order.

---

## Core Rules

1. **Diff first.** Every statement traces back to the diff, a commit, a command you ran, or something the user said. If nobody stated the motivation, describe the old behavior and what is different now, and tell the user the reason is missing.
2. **Describe behavior, not files.** The reviewer already has the "Files changed" tab. Say what the system does differently now.
3. **Visible change means screenshots.** Capture them yourself; the user should not have to.
4. **Report testing honestly.** `Ran` lists only commands you ran in this session, with their results.
5. **Earned sections only.** Each section either says something specific or is left out.
6. **Draft by default.** Return the title and body. Push, or create or edit a PR, only when the user asks for that.

---

## Workflow

### Step 1: Read the branch
- Find the base: the one the user named, else an existing PR's base (`gh pr view --json baseRefName,url,body`), else the remote's default branch. Fetch it and compare against the remote copy (`origin/main`, not `main`), since the local branch may be stale or missing.
- Run `git status -sb`, `git log --oneline <base>..HEAD`, `git diff --stat <base>...HEAD`, then read the patch. For a large diff, skip lockfiles and generated files, and read everything else.
- Uncommitted changes aren't part of the PR. Tell the user about them.
- Look for a PR template (`.github/pull_request_template.md`, `.github/PULL_REQUEST_TEMPLATE/`, `docs/`, repo root). If there is one, **its headings win**: place the content below under them, and add Screenshots if it has no place for them.
- Stop and tell the user if the diff contains a secret, a leftover debug statement, or an unrelated change that belongs in its own PR.

### Step 2: Decide which sections are earned

| The diff has… | Section |
| :--- | :--- |
| Anything a user can see: markup, styles, copy, layout, animation, or data that renders differently | **Screenshots** |
| Logic, API, schema, state or config changes | **Changes** |
| A migration, env var, feature flag, breaking change, new dependency or required deploy order | **Risk & rollout** |
| More than ~400 changed lines, or one part that needs the closest look | **Review guide** |

Judge visibility by effect, not file type: an API change that adds a badge is visible, and a `.tsx` refactor that renders the same output is not.

### Step 3: Capture screenshots
For a visible change, follow [screenshots.md](./references/screenshots.md): run the base and the branch side by side, shoot the same view of each, and look at every image. Publishing comes later, once the tests have run.

**Done when** every Before and After cell has an image file you have looked at, or is `_New page_` — or the section gives a one-line reason why capture was impossible.

### Step 4: Test it
Run the checks that cover this change (tests, typecheck, lint) and note the results. If one fails, tell the user before going further. Then publish the screenshots if the user asked for the PR to be opened or updated; otherwise use local file names in the table.

### Step 5: Write it

**Title**: `<type>(<scope>): <imperative summary>`, 72 characters or fewer, naming the outcome. If the base branch's log consistently uses another style, follow that.

**Body**, in this order:

```markdown
## Why
<1–3 sentences: the problem or need, then what this PR does about it.>

Closes #<id>

## Screenshots
**<Page or state>** · <viewport>

| Before | After |
| :---: | :---: |
| <img src="<url>" width="420" alt="<what it shows>"> | <img src="<url>" width="420" alt="<what it shows>"> |

## Changes
- **<Area>**: <new behavior, and the reason for any choice that isn't obvious.>

## Risk & rollout
- <What could break or must happen at deploy time, and how to roll back.>

## Testing
**Ran**
- `<command>` — <result>

**Check by hand**
1. <Action> → <expected result>

## Review guide
- Start with `<file>`: <why it matters most>.
```

- `Closes #<id>` needs an issue number from the branch name, a commit or the user. Use `Refs` if the PR only partly resolves it.
- Repeat the Screenshots label and table for each pair. Use `width="260"` for mobile shots.
- Leave out `Ran` or `Check by hand` if there is nothing to put in it.

**Size it to the diff.** If the PR makes one small change in one place (a typo, a config value, a one-line fix), write one or two sentences plus how it was tested, with no headings. Keep the screenshot table if the change is visible, and the `Closes` line if there is an issue. Everything else uses the headings.

See [examples.md](./references/examples.md) for finished UI, backend and small PRs.

### Step 6: Final check
Reread the body as a reviewer who hasn't seen the code. Every claim should be in the diff, every command in `Ran` should have been run, and no template text (`<…>`) or HTML comments should remain.

---

## Opening or Updating the PR *(only when asked)*

1. Push the branch. Being asked to open the PR covers this; a force-push needs its own confirmation.
2. Write the body to a temp file, so quotes, backticks and newlines survive the shell.
3. Create it with `gh pr create --draft --base <base> --title "<title>" --body-file <file>`. Leave out `--draft` only if the user asked for ready-for-review.
4. If the branch already has a PR, use `gh pr edit --body-file <file>`. Read the current body first and keep what people added: checked boxes, notes, images.
5. Confirm the images render: open the PR if you have a browser that is logged in, otherwise ask the user to glance at them.
6. Without a working `gh`, return the title, the body file and the command to run.
7. Return the PR URL, and mention anything you pushed besides the branch.
