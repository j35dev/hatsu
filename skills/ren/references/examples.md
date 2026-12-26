# Ren — Before & After Examples

Calibrated examples across **Task Archetypes** and **Output Modes** (`quick`, `standard`, `deep`).

---

## Example 1: Quick Mode — Bug Fix Archetype

**Raw User Prompt:**
> "The dropdown menu stays open when I click outside it and sometimes cuts off on the right side of the screen, fix it."

**Refined Prompt (`quick`):**
```markdown
Fix the dropdown menu in `src/components/Dropdown.tsx` with two targeted changes:
- **Outside-click & keyboard dismissal**: Register a `pointerdown` listener on `document` (cleaned up on unmount/close) and an `Escape` key handler to close the menu and return focus to the trigger button.
- **Viewport collision handling**: Flip horizontal alignment from left-aligned to right-aligned when the menu's bounding rect (`getBoundingClientRect()`) would overflow `window.innerWidth`, without introducing horizontal page scroll.
- **Verification**: Confirm clicking outside, pressing `Escape`, or opening the dropdown near the right viewport edge all behave cleanly, and add a regression test for outside-click dismissal.
```

**Key Upgrades Made:**
- *"click outside"* → **`pointerdown` document listener with proper cleanup + `Escape` dismissal + focus restoration**
- *"cuts off on the right"* → **Viewport collision detection via `getBoundingClientRect()` with horizontal flip**
- Right-sized to **`quick` mode** (no bloated PRD headers for a focused bug fix).

---

## Example 2: Standard Mode — Feature / Build Archetype

**Raw User Prompt:**
> "Add a search bar to the users table so it searches as I type, make sure it doesn't lag or show old results, and show something nice when nothing is found."

**Refined Prompt (`standard`):**
```markdown
**Objective**
Implement a live search input for the users table (`src/features/users/UsersTable.tsx`) with race-safe async querying and complete UI state handling.

**Technical Specification**
- **Input & Request Handling**: Debounce query changes (300ms, default) and cancel superseded in-flight requests using `AbortController` so slow earlier responses never overwrite newer results.
- **URL Sync**: Sync the active query to URL search params (`?q=`) so filtered views are bookmarkable and survive page reloads.
- **UI State Machine**:
  - `loading`: Show a non-blocking inline loading indicator without causing Cumulative Layout Shift (CLS).
  - `empty`: Render an actionable empty state with a one-click "Clear search" control when zero rows match.
  - `error`: Display a recoverable inline error banner with Retry while preserving the typed query.
- **Accessibility**: Expose `role="searchbox"` with an explicit label and announce result count changes via a polite `aria-live="polite"` region.

**Edge Cases & Constraints**
- Silently ignore `AbortError` rejections; never flash an error banner for cancelled requests.
- Trim leading/trailing whitespace before querying; do not introduce new third-party dependencies.

**Acceptance Criteria**
1. Rapid typing triggers at most one request after the 300ms quiet window.
2. Artificially delaying an earlier response never overwrites a newer search result.
3. Clearing the input restores the default unfiltered dataset and removes `?q=` from the URL.
```

**Key Upgrades Made:**
- *"searches as I type without lagging"* → **300ms debouncing**
- *"doesn't show old results"* → **`AbortController` cancellation + silent `AbortError` handling**
- *"show something nice when nothing is found"* → **Actionable empty state + zero-CLS loading + recoverable error state**

**Assumptions:**
- 300ms debounce: no existing value in the repo.
- The query is kept in the URL. Remove **URL Sync** and criterion 3 if you don't want that.

---

## Example 3: Deep Mode — Performance & Reliability Archetype

**Raw User Prompt:**
> "Make the checkout button work so if the user clicks it twice or their internet drops it doesn't double charge them or break."

**Refined Prompt (`deep`):**
```markdown
**Objective**
Harden the end-to-end checkout submission flow against duplicate charges, concurrent clicks, and transient network failures.

**Repo Context & Touchpoints**
- Client checkout handler: `src/features/checkout/CheckoutForm.tsx`
- Charge API route & service: `src/api/checkout/charge.ts`, `src/db/schema/payments.ts`

**Architecture & Data Contracts**
- **Idempotency Protocol**: Generate a UUIDv4 `Idempotency-Key` per checkout attempt on the client and send it in the request header. Persist `(idempotency_key, status, response_payload)` with a unique DB constraint inside an atomic transaction so concurrent or retried requests return the original receipt instead of creating a second charge.
- **Client Submission State Machine**: Model submission as `idle` → `submitting` → `succeeded` | `retryable_error` | `terminal_error`. Lock the submit control immediately in `submitting` to block double clicks.
- **Bounded Timeout & Safe Retry**: Enforce a 15s (default) request timeout via `AbortController`. On timeout, network drop, or `5xx`, transition to `retryable_error` and allow retrying with the **same** `Idempotency-Key`. Only mint a new key when the cart contents change.

**Failure Modes & Guardrails**
- Do not clear cart state until the server returns a confirmed `2xx` order receipt.
- On `409 Conflict` (key already in flight), surface a non-destructive "Payment still processing" notice rather than triggering a new charge.
- Do not alter existing successful response fields consumed by the order confirmation page.

**Verification Plan**
1. Integration test: fire two concurrent `POST` requests with the same `Idempotency-Key` and assert exactly one payment row is created and both receive identical receipts.
2. Client test: simulate a 15s timeout / offline failure, verify cart state is preserved, and confirm clicking Retry reuses the original `Idempotency-Key`.
```

**Key Upgrades Made:**
- *"doesn't double charge"* → **`Idempotency-Key` header + unique DB constraint + atomic persistence + key reuse on retry**
- *"clicks it twice"* → **Explicit submission state machine with locked `submitting` state**
- *"internet drops"* → **15s `AbortController` timeout + cart preservation until confirmed `2xx` + `409` in-flight handling**

**Assumptions:**
- 15s timeout: raise it if the payment provider is regularly slower.
- A duplicate request gets a `409` while the first is still running, instead of waiting for it.
