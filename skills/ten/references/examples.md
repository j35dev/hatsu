# Ten — Finished PR Examples

Repo names, URLs and results are illustrative. In a real PR, `Ran` holds only what you ran.

---

## Full-stack change with screenshots

**Title:** `feat(users): search the directory on the server`

```markdown
## Why
The users page loads every account before filtering, which takes several seconds for larger customers. Search now runs on the server, and the page loads one screen of results at a time.

Closes #212

## Screenshots
**Users, searching "ali"** · 1280×800

| Before | After |
| :---: | :---: |
| <img src="https://github.com/acme/app/blob/3f9c2e1/feat/212-user-search/users-1280-before.png?raw=true" width="420" alt="Users table with a client-side filter"> | <img src="https://github.com/acme/app/blob/3f9c2e1/feat/212-user-search/users-1280-after.png?raw=true" width="420" alt="Users table showing matches and a result count"> |

**No matches** · 375×812

| Before | After |
| :---: | :---: |
| <img src="https://github.com/acme/app/blob/3f9c2e1/feat/212-user-search/empty-375-before.png?raw=true" width="260" alt="Blank table"> | <img src="https://github.com/acme/app/blob/3f9c2e1/feat/212-user-search/empty-375-after.png?raw=true" width="260" alt="Empty state with a Clear search button"> |

## Changes
- **API**: `GET /api/users` accepts `q` and `role`. Without them, the response is the same as before.
- **Search box**: waits 300ms after typing and cancels the previous request, so a slow response can't replace newer results.
- **URL**: filters are kept in `?q=&role=`, so a filtered view can be shared or reloaded.

## Risk & rollout
- The migration adds a trigram index on `users(name, email)`. It is built concurrently, so writes aren't blocked. To roll back, drop the index.

## Testing
**Ran**
- `npm test -- users` — 24 passed
- `npm run typecheck` — clean

**Check by hand**
1. Type quickly in the search box → only the last request completes in the Network tab.
2. Reload with `?q=ali&role=engineer` → the same filtered results appear.
```

---

## Backend change

**Title:** `fix(checkout): stop retries from charging twice`

```markdown
## Why
A double click or a dropped connection could send `POST /api/checkout/charge` twice and charge the customer twice. Retries now return the original receipt.

Closes #418

## Changes
- **Request**: needs an `Idempotency-Key` header holding a UUID. A missing or malformed key returns `400`.
- **Retry after success**: returns the stored receipt without contacting the payment provider.
- **Retry while the first is running**: returns `409`. We chose this over waiting so that a stuck charge can't tie up connections.

## Risk & rollout
- **Breaking**: clients that don't send the header get a `400`. Deploy the web client first.
- Run the `add_payment_idempotency_keys` migration before deploying the API.

## Testing
**Ran**
- `npm run test:integration -- checkout` — 31 passed, including two concurrent requests with the same key creating one payment

## Review guide
- Start with `src/api/checkout/charge.ts`: the key is inserted in the same transaction as the payment, and the guarantee depends on that.
```

---

## Small change

**Title:** `fix(footer): correct the support email link`

```markdown
The footer's support link pointed to the old domain, so messages bounced. It now uses `SUPPORT_EMAIL`, like the contact page.

Tested by clicking the link locally: the mail client opens with the new address.
```
