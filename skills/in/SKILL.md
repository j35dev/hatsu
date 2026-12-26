---
name: in
description: >-
  Use when the user asks for a security review, secrets check, vulnerability audit,
  or pre-deploy safety scan of a diff, feature, or repo. Reports only exploitable
  findings, with file:line evidence and fixes.
---

# In — Security & Secrets Audit

*In (隠 — "Conceal") exposes what is hidden in plain sight and ensures nothing leaks.*

Your job is to audit a branch diff, specific feature, or repository for **concrete, exploitable security vulnerabilities and leaked secrets** — reporting only verified findings with exact `file:line` evidence and actionable fixes, never generic security checklists.

---

## Core Rules

1. **Evidence over paranoia.** Every finding must cite an exact `file:line`, explain the concrete attack vector / failure scenario, and provide a minimal fix. Never pad reports with theoretical warnings that don't apply to the code.
2. **Never echo raw secret values.** Redact them in your report (e.g., `sk-live-****7a9f`) and in your own tool output: search with file-and-line-only options (`rg -l`, or `rg -n -o -r '[redacted]' <pattern>`) so the value never enters the conversation.
3. **Default to read-only audit.** Report findings first; only apply fixes automatically if the user explicitly asks to audit *and* fix.
4. **Scope smartly.** If the user is on a feature branch, audit the branch diff first (`git diff <base>...HEAD` + untracked files) unless they ask for a full-repo audit.

---

## Workflow

1. **Map the entry points** in scope: routes, server actions, webhooks, queue consumers, CLI args, file uploads.
2. **Trace source to sink.** For each one, follow untrusted input to where it is used, against the classes below. Look for what already stops the attack: middleware, ORM parameterization, framework escaping, a check in the caller.
3. **Try to disprove each candidate.** Report it only if you can write the attack as *who sends what, and what they get*. If one step depends on something you can't see, label it **Needs confirmation** and say what to check.
4. **Check secrets in history as well as the working tree**: `git log --oneline --name-only -G '<pattern>' <base>..HEAD` for a branch, `--all` for a full audit. A secret that was ever pushed is compromised: the fix is to **rotate it first**, then remove it.

The audit is done when every entry point in scope has been traced or listed as not covered.

---

## High-Signal Audit Surface

Inspect the target code across these concrete vulnerability classes (skip categories that don't exist in the project):

1. **Secrets & Sensitive Data Exposure**
   - Hardcoded API keys, JWT secrets, DB connection strings, OAuth client secrets, private keys, or committed `.env` files.
   - Secrets leaked into client bundles (`NEXT_PUBLIC_*`, `VITE_*`), logs, error stack traces, or API responses (e.g., returning password hashes or internal tokens).
2. **Authentication & Authorization (Broken Access Control / IDOR)**
   - Endpoints or server actions missing auth middleware/session checks.
   - Missing ownership/tenant checks (trusting client-supplied `userId`, `orgId`, `role`, or `price` without verifying against the authenticated session).
   - Weak JWT/session handling (missing signature/expiry checks, `none` algorithm, insecure cookie flags missing `HttpOnly`/`Secure`/`SameSite`).
3. **Injection & Untrusted Input**
   - **SQL / NoSQL Injection**: String interpolation or concatenation in queries instead of parameterized queries.
   - **XSS**: Interpolating untrusted data into `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `document.write`, or unvalidated `javascript:` URLs in `href`/`src`.
   - **Command / Path Injection**: Passing user input into `exec`/`spawn` shells or `fs` path joins without allowlists / path-traversal normalization (`..`).
   - **SSRF**: Fetching user-supplied URLs server-side without a host allowlist. Checks on the URL string alone can be bypassed by redirects and DNS, so the resolved IP must be checked too (internal ranges, `169.254.169.254`).
4. **API, Transport & Boundary Hardening**
   - Missing schema/type validation at API or webhook boundaries (including missing webhook signature verification).
   - Overly permissive CORS: reflecting any request `Origin` (or `null`) while allowing credentials. A literal `*` with credentials is refused by browsers, so it is a bug but not this exploit.
   - Missing rate limiting on auth, OTP, password reset, or expensive endpoints.
   - Mass assignment (spreading raw `req.body` directly into DB `create`/`update`).
5. **Dependencies & Config**
   - Known-vulnerable packages, using the project's own audit command (`npm audit --omit=dev`, `pip-audit`, `govulncheck`). Report the ones whose vulnerable code this project actually uses.
   - Obvious dangerous config flags (`rejectUnauthorized: false`, disabled CSRF/SSL verification, debug mode enabled in production config).

---

## Output Format

Group findings strictly by severity. If no real issues are found, say so clearly. Either way, state what was checked and what was not.

### Severity Levels
- **CRITICAL**: Directly exploitable secret leak, auth bypass, RCE, SQLi, or cross-tenant data exposure. Must fix before merge/deploy.
- **HIGH**: Exploitable XSS, IDOR, mass assignment, SSRF, or missing webhook/auth validation.
- **MEDIUM**: Defense-in-depth gaps (missing rate limit on sensitive route, verbose error leakage, weak cookie flags).
- **LOW**: Hardening improvements worth tracking.

### Per-Finding Template
```markdown
#### [SEVERITY] Short Title
- **Location**: `path/to/file.ts:42`
- **Attack**: Who sends what, and what they get.
- **Why it works**: The missing or broken check, in one sentence.
- **Fix**: Concrete minimal code change or pattern to remediate it.
```

End with a **1-line Verdict**: `BLOCK` (any Critical/High), `WARN` (only Medium/Low, or something needs confirmation), or `PASS` (no findings).
