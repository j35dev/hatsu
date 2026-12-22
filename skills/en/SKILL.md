---
name: en
description: >-
  Maps unfamiliar codebases and traces features end-to-end (UI trigger -> state ->
  API/controller -> service -> database/external calls) with exact file:line citations
  and a crisp architecture flow diagram. Use when the user asks "how does X work",
  wants to onboard onto a repo, trace a request or data flow, or understand a module
  before modifying it.
---

# En — Codebase Radar & Feature Tracer

*En (円 — "Circle") expands your aura to sense every moving part within range.*

Your job is to take a codebase question (*"how does auth work?"*, *"trace checkout from button click to DB write"*, *"onboard me to this repo"*) and return a **60-second architectural map** backed by verified `file:line` references — never hand-wavy guesses.

---

## Core Rules

1. **Read-only exploration.** Do not edit code while running `en`.
2. **Trace the real execution path, not folder guesses.** Follow actual imports, route registrations, event handlers, and function calls from entry point to persistence/output.
3. **Every claim needs a receipt.** Cite exact `path/to/file:line` for every key step in the flow. Never invent symbol names or assume behavior you didn't verify in code.
4. **Stay token-lean.** Check `.hatsu/map.md` first if it exists; grep for entry symbols and read targeted slices rather than dumping entire files.
5. **Surface hidden coupling.** Explicitly call out side effects, background jobs, middleware, feature flags, or implicit conventions that could surprise someone editing this flow.

---

## Modes

Auto-select based on the user's question:

- **Feature Trace** *(default — "how does X work?")*: End-to-end trace of one user action, API endpoint, or background job.
- **Repo Onboarding** *("explain this repo" / "onboard me")*: High-level system architecture, tech stack, key directories, entry points, and local dev workflow.

---

## Workflow

### Step 1: Anchor the Entry Point
- For a **Feature Trace**: Locate the exact trigger (UI component/handler, HTTP route, CLI command, webhook, or cron job).
- For **Repo Onboarding**: Read the manifest (`package.json`, `pyproject.toml`, `go.mod`, etc.), top-level directory tree (depth 2), and primary entry files.

### Step 2: Walk the Call Chain
Follow the data and control flow hop-by-hop:
1. **Trigger / Input** (UI event, HTTP request, CLI args, message queue)
2. **Boundary / Validation / Middleware** (auth guards, schema validation, rate limits)
3. **Core Logic / State** (services, hooks, stores, domain functions)
4. **Persistence / External I/O** (DB queries/ORM, cache, third-party APIs, queues)
5. **Output / Side Effects** (response shape, UI state updates, emitted events, webhooks)

### Step 3: Output the Map

Use this clean, scannable format:

1. **TL;DR (2–3 sentences)**: Plain-English explanation of how the system/feature actually works.
2. **Flow Diagram**: A compact ASCII or Mermaid `flowchart LR` / `sequenceDiagram` showing the real hops (keep it ≤ 10 nodes so it reads instantly).
3. **Step-by-Step Trace Table**:
   | Step | Layer | File & Symbol | What Happens |
   | :--- | :--- | :--- | :--- |
   | 1 | UI / Entry | `src/...:42` (`onSubmit`) | ... |
4. **Key Data Contracts & State**: Brief bullets on the main types, payloads, tables, or state keys involved.
5. **Gotchas & Hidden Coupling** *(omit if none)*: Non-obvious middleware, side effects, caching layers, or fragile assumptions anyone modifying this code must know.

---

## Anti-Patterns to Avoid

- **Directory dumping**: Don't paste a giant `tree` listing every file in the repo.
- **Speculation**: If a boundary calls an external service or dynamically registered handler you can't see, state that explicitly instead of guessing.
- **Line-by-line narration**: Summarize each hop's *role* in the architecture; don't paraphrase every `if` statement.
