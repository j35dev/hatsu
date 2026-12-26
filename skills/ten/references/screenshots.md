# Capturing and Publishing Screenshots

Goal: a Before/After pair where **the only difference is this branch's change**. Same route, viewport, theme, data, login and UI state in both.

## 1. Pick the shots

- List the routes and states the diff visibly affects. Shoot the ones a reviewer would open: usually 1–3 pairs.
- Default viewport is `1280x800`. Add `375x812` when the diff touches layout, breakpoints or spacing.
- When the change only shows in a certain state (open menu, error, empty list, dark mode), put the page in that state first. A shot of the default state proves nothing.
- Shoot the changed region when it is small. A 20px fix is invisible in a full page. With a plain CLI capture, use a shorter viewport (`1280,400`, `375,400`) to cut empty space.
- Motion or multi-step interaction: record a short GIF if a recorder is available, otherwise shoot the start and end states.

## 2. Run both versions

**After** is the branch's committed code: use the current checkout, or a second worktree at `HEAD` if there are uncommitted changes, since those aren't in the PR. **Before** is the merge base, checked out separately so the user's files stay as they are:

```bash
git worktree add --detach <tmp>/before "$(git merge-base <base> HEAD)"
```

Install dependencies in that worktree with the project's package manager, and copy over any untracked `.env` file the app needs. Start each version on its own port in the background, and wait until both respond before shooting. Do a real install there: linking `node_modules` back to the main checkout can delete the originals during cleanup on Windows.

If the page is new, skip Before and write `_New page_` in that cell.

## 3. Capture

Use the first of these that is available:

1. Your own browser or screenshot tool, if it can save image files to disk.
2. The project's Playwright, Cypress or Storybook setup.
3. The Playwright CLI:
   ```bash
   npx -y playwright screenshot --channel chrome --viewport-size "1280,800" --wait-for-selector "<selector>" <url> <file>.png
   ```
   Drop `--channel chrome` if Chrome isn't installed; Playwright then needs `npx playwright install chromium`. Each call takes several seconds, so run them in parallel. For a state that takes clicks, or to crop to one element, install `playwright` in a temp folder and write a short script there (`locator.click()`, then `locator.screenshot()`).

Save outside the repo as `<shot>-<viewport>-before.png` and `<shot>-<viewport>-after.png`.

**Open every image and look at it.** Retake it if it shows a spinner, an error page, a login screen, missing fonts, or no visible difference from its pair. Retake with sample data if it shows real customer data, tokens or email addresses.

## 4. Publish (after the tests pass)

Images can only be rendered in a PR body from a URL. `gh` cannot upload attachments, so the bundled script stores them on a separate `pr-assets` branch of the same repo and prints the URLs. On a private repo, only people with read access can see them.

```bash
node <skill-dir>/scripts/publish-screenshots.mjs --name <branch> <images...>
```

- This pushes to the remote, so run it only when the user asked for the PR to be opened or updated on GitHub.
- Exit code 2 means the repo has no `pr-assets` branch yet. Ask the user before rerunning with `--create-branch`.
- `--dry-run` shows the destination without pushing.
- When working from a fork, pass `--remote <fork>`. If the remote URL is an alias without the owner and repo, add `--repo <owner>/<repo>`.

**Not publishing** (only drafting, or the user declined the branch): put the local file name in each cell, like `` `products-1280-before.png` ``, and tell the user the folder, so they can drag the files into those cells on GitHub.

## 5. Clean up

Stop both servers, then `git worktree remove --force <tmp>/before` (and the `HEAD` one, if you made it). `--force` is needed because of the installed dependencies; use it only on worktrees you created here. Keep the images if the user still has to upload them.

## When capture fails

If the app can't be run (missing credentials, a backend you can't reach, a native-only build), keep the Screenshots section and state the reason in one line: `Not captured: needs the staging API key.` Tell the user as well.
