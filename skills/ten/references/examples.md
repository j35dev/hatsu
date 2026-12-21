# Ten — Calibrated PR Examples

Use these examples to keep PR descriptions crisp, scannable, and free of filler.

---

## Example 1: UI-Focused PR

**Title:** `fix(dropdown): prevent right-edge viewport clipping and add outside-click close`

```markdown
## Summary
- Dropdown menus opened near the right edge of the viewport previously overflowed horizontally and stayed stuck open when clicking outside.
- Added viewport collision flipping and `pointerdown` / `Escape` dismissal with focus restoration back to the trigger button.

## UI Changes
| Before | After |
| :---: | :---: |
| <!-- drop before screenshot / GIF --> | <!-- drop after screenshot / GIF --> |

## How to Verify
1. Open the user actions dropdown on a narrow viewport (`375px`) and confirm it flips right-aligned without horizontal scroll.
2. Click anywhere outside the menu or press `Escape` — menu closes and focus returns to the trigger button.
3. Run `npm test -- Dropdown.test.tsx`.
```

---

## Example 2: Backend / API PR

**Title:** `feat(checkout): enforce idempotency keys on charge endpoint`

```markdown
## Summary
- Duplicate clicks and mobile network retries could trigger double charges on `POST /api/checkout/charge`.
- Added atomic `Idempotency-Key` persistence so concurrent or retried attempts return the original payment receipt.

## Technical Changes
- Requires a UUIDv4 `Idempotency-Key` header on `POST /api/checkout/charge`; rejects missing/malformed keys with `400`.
- Stores `(idempotency_key, status, response_payload)` with a unique constraint inside the payment transaction.
- Returns `409 Conflict` if a duplicate request arrives while the first attempt is still in flight, and replays the stored `200` receipt once completed.

## Rollout Notes
- Run migration `20261221_add_payment_idempotency_keys` before deploying API pods.

## How to Verify
1. Run `npm run test:integration -- checkout-idempotency`.
2. Fire two concurrent `POST /api/checkout/charge` calls with the same `Idempotency-Key` and verify only one payment row is written.

Closes #418
```

---

## Example 3: Mixed Full-Stack PR

**Title:** `feat(users): add server-backed live search with URL sync`

```markdown
## Summary
- Replaced client-only table filtering with debounced server search so the directory scales past 1,000+ users without loading the entire table upfront.

## UI Changes
| Before | After |
| :---: | :---: |
| <!-- drop before screenshot / GIF --> | <!-- drop after screenshot / GIF --> |

## Technical Changes
- **API**: Added optional `q` and `role` query params to `GET /api/users` with a trigram index on `(name, email)`.
- **Client**: Debounces search input (300ms), cancels superseded requests via `AbortController` to prevent out-of-order overwrites, and syncs active filters to `?q=&role=`.
- **States**: Added zero-CLS inline loading indicator, actionable empty state ("Clear filters"), and recoverable error retry banner.

## How to Verify
1. Type rapidly in the Users search bar and confirm in DevTools Network tab that stale requests are aborted and only the latest response renders.
2. Reload the page with `?q=ali&role=engineer` and confirm filtered results persist.
3. Simulate a `500` on `GET /api/users` and confirm the Retry banner recovers without clearing the input.
```
