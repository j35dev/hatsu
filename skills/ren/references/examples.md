# Ren — Before & After Examples

Use these examples to calibrate tone, conciseness, and technical precision.

---

## Example 1: Search Bar (Small Scope → Concise Prompt)

**Raw User Prompt:**
> "Add a search bar to the users table so it searches as I type, make sure it doesn't lag or show old results, and show something nice when nothing is found."

**Refined Prompt:**
```markdown
Implement a real-time search input for the users table with the following requirements:

- **Input & Request Handling**: Debounce query changes (300ms) and cancel superseded in-flight requests using `AbortController` to prevent out-of-order race conditions.
- **URL Sync**: Sync the search query to URL search params (`?q=`) so filtered views are bookmarkable and survive page reloads.
- **UI States**:
  - Show a non-blocking inline loading indicator during active fetches without causing layout shift (CLS).
  - Render an actionable empty state when zero rows match, including a one-click "Clear search" control.
  - Display a recoverable inline error state with retry if the fetch fails.
- **Accessibility**: Label the input with `role="searchbox"` / `aria-label` and announce result count changes via a polite `aria-live` region.

**Acceptance Criteria**:
- Rapid typing triggers at most one network request after the 300ms quiet window.
- Slow earlier responses never overwrite newer results.
```

**Key Upgrades Made:**
- *"searches as I type without lagging"* → **300ms debouncing**
- *"doesn't show old results"* → **`AbortController` cancellation & race-condition prevention**
- *"show something nice when nothing is found"* → **actionable empty state + zero-CLS loading + recoverable error state**
- Added **URL search param sync** and **ARIA live announcements** for production polish.

---

## Example 2: Payment / Form Submission (Backend + Frontend Reliability)

**Raw User Prompt:**
> "Make the checkout button work so if the user clicks it twice or their internet drops it doesn't double charge them or break."

**Refined Prompt:**
```markdown
Harden the checkout submission flow against duplicate charges and transient network failures:

- **Idempotency (Backend)**: Require a client-generated `Idempotency-Key` header (UUIDv4 per checkout attempt) on the charge endpoint. Persist key state atomically in the database so duplicate requests return the original response instead of creating a second charge.
- **Client Submission Guard**: Transition the checkout button into a locked `submitting` state immediately on click to prevent double submission; only re-enable on explicit terminal error.
- **Timeout & Recovery**: Apply a bounded request timeout (e.g., 15s). On network failure or `5xx`, surface a clear non-destructive error message that allows retrying with the **same** idempotency key rather than generating a new one.
- **State Integrity**: Do not clear the cart until the server returns a confirmed `2xx` order receipt.

**Acceptance Criteria**:
- Sending two concurrent requests with the same `Idempotency-Key` produces exactly one payment record.
- Simulating a dropped connection preserves cart state and allows a safe retry without duplicate billing.
```

**Key Upgrades Made:**
- *"doesn't double charge"* → **`Idempotency-Key` header + atomic persistence + safe retry with the same key**
- *"clicks it twice"* → **submit-in-flight state machine lock**
- *"internet drops"* → **bounded request timeout + cart preservation until confirmed `2xx`**
