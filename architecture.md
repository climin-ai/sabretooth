# Sabretooth architecture

**Target · Linux v0.1** · [Requirements](./prd-sabretooth.md) · [Vibe integration rules](./reference.md) · [Bot design](./design.md) · [Delivery plan](./plan.md)

Sabretooth is Mothership Vibe’s goal-driven engineering bot. A developer specifies a target, checks and limits. Sabretooth chooses the next bounded step, asks Vibe to do the work and checks the result. It can sleep through a training job, survive a restart and explain exactly why it stopped.

Sabretooth and [Mammoth](https://github.com/climin-ai/mammoth) are siblings on the same platform. They share Vibe’s canvas and UI components. Mammoth’s blue Clover offers ambient help. Sabretooth’s amber Cat works only on explicit goals. Each has its own process, grants, state and lifetime. Neither needs the other to run.

The PRD defines outcomes and limits. The reference assigns ownership. The design governs the bot and Mission Control. This document describes the target architecture. Only the preview described below exists in Sabretooth today.

## 1. Starting point and first integration

The [React preview](./apps/web/src/main.tsx) renders [SabretoothBot](./apps/web/src/SabretoothBot.tsx) and exports [canvas effects](./apps/web/src/CanvasEffects.tsx). URL parameters simulate activity. Keep those inputs out of production. The preview has no native host, authenticated connection, goal engine, database or cloud runner.

The platform baseline is [Mothership Vibe v0.4.0 at 97e70fb](https://github.com/climin-ai/mothership-vibe/tree/97e70fbb28d199ee692ce313444b8555460a76b69af137625e23469766dba06e). Compare [Mammoth’s architecture](https://github.com/climin-ai/mammoth/blob/e3594ba7b5cda3e6d1ed569606c73d650fd3ce33c704d0785822f8626dd1f420/architecture.md) before proposing another pairing protocol or canvas host. Recheck the actual revisions and relevant local changes before each integration task.

| Inspect in Vibe | What Sabretooth needs from it |
| --- | --- |
| `AGENTS.md`, `languages.md`, `ARCHITECTURE.md`, `DESIGN.md` | Language boundaries, process lifecycle, review rules and UI conventions |
| `apps/desktop/src-tauri/src/{supervisor,bootstrap,main}.rs` | Sidecar startup, private key handoff and window state. The existing `vibe_bootstrap` serves Vibe’s own webview. |
| `apps/web/src/pages/WorkspacePage.tsx`, `apps/web/src/store/{workspace,session}-store.tsx` | The actual selection when creating a goal. A recent session does not establish intent. |
| `apps/web/src/components/canvas/{AgentWorkspace,AgentFeed}.tsx`, `apps/web/src/components/composer/FloatingComposer.tsx` | Mount a bot, show activity and preserve drafts, focus and approvals. |
| `docs/API.md`, `docs/DATABASE.md`, `packages/shared/src/{workspace,chat,force,evidence,usage}.schema.ts` | API payloads, evidence identity, usage semantics and data ownership |
| `apps/server-go/internal/httpapi/{router,chat.routes,chat_verification,diff.routes}.go` | Registered routes, request lifetime, optional verification and the two forms of revert |
| `apps/server-go/internal/agent/verification.go`, `force/{runtime,candidate,apply}.go` and `services/checkpoints.go` under the same internal directory | Sandbox checks, worker branches, candidate identity, cost limits and restore semantics |

**First integration test.** Start a real Vibe development build and a minimal Sabretooth Go client. Pair explicitly with read-only access. Open two disposable workspaces and a workspace-free Chat session. Observe the selected IDs, switch, minimize, revoke and restart. Prove that stale access fails, the client never receives the operator token and the exchange creates zero turns, jobs or workspace changes. This is [P0](./plan.md#p0-connect-to-mothership-vibe-from-day-zero). It precedes autonomous execution.

## 2. Processes and ownership

```mermaid
flowchart LR
  subgraph S["Sabretooth · independent process"]
    SR["Tauri 2 · lifecycle, keyring, HUD"]
    SW["React · Mission Control and avatar"]
    SG["Go · goal loop, policy, checks and recovery"]
    DB[("Sabretooth SQLite")]
    SR -->|supervise| SG
    SR -->|native events| SW
    SW <-->|local API and SSE| SG
    SG --> DB
  end
  subgraph V["Mothership Vibe · execution platform"]
    VW["Canvas, composer and approvals"]
    VG["Go · scoped adapter and session services"]
    VE["Code, Vibe Mode, Force, sandbox and Git"]
    VW <--> VG
    VG --> VE
  end
  SG <-->|authorized loopback bridge| VG
  SG <-->|bounded job API| C["Cloud runner"]
  SG -->|optional redacted event| M["Mammoth"]
```

| Owner | Responsibilities | Boundary |
| --- | --- | --- |
| Sabretooth Rust | Tauri 2, single instance, tray, keyring, notifications, HUD and Go supervision | No goal decisions, provider calls or SQL |
| Sabretooth TypeScript | React 19, Vite, Tailwind, Zod contracts, accessible views and control requests | Render Go’s state. Never compute authoritative totals, grant permissions or handle provider keys. |
| Sabretooth Go | Goal scheduling, deterministic decisions, reservations, Vibe client, job adapters, local API and sole ledger writer | No local project commands, file edits, Git operations, Vibe database reads or parallel tool registry |
| Vibe Go | Validate workspace, run plans, enforce approvals and sandboxing, execute checks, manage Force, snapshots and Apply | Keep existing policy and Python workflows behind Vibe Go. A goal grants no extra tool permissions. |
| Vibe desktop and web | Report visibility and selection, host the bot, own conversations and collect approvals | Displaying status never submits a prompt. |
| Mammoth | Decide whether an optional notification is timely and permitted | No goal control, access to raw evidence or shared credentials |

### Proposed Sabretooth layout

```text
apps/
  desktop/src-tauri/src/        supervisor, keyring, tray, HUD and notifications
  web/src/                      reusable bot and effects, separate preview and native entries
    mission/                    goal editor, timeline, checks, metrics and controls
    runtime/                    local API client, event reducer and host coordination
  server-go/
    cmd/sabretooth-server/      startup, recovery and shutdown
    internal/httpapi/           validated HTTP and SSE
    internal/goals/             contracts, revisions, transitions and scheduling
    internal/vibe/              pairing, capabilities, dispatch and receipts
    internal/verify/            evidence matching, thresholds and regressions
    internal/budget/            reservations, settlement, deadlines and stalls
    internal/jobs/              adapter interface, polling and cancellation
    internal/db/                migrations, ledger and durable events
    internal/notify/            escalation summaries and optional Mammoth delivery
packages/shared/                Sabretooth Zod contracts and conformance fixtures
docs/                           compatibility, API, storage and verification records
```

Preserve the preview’s npm build until the workspace migration. Align with Vibe’s pnpm tooling once, with one lockfile for the dependency graph. Publish pinned bot exports separately from the preview, with scoped styles and React as a peer. Both repositories must build without absolute paths to a sibling checkout.

## 3. The day-zero Vibe bridge

### 3.1 Pairing and scope

The reviewed router accepts a general local bearer token. It has no dedicated Sabretooth grant. **Proposed bridge v1** extends Vibe Go with a restricted adapter shared in design with Mammoth. Give each bot a distinct identity and independent revocation.

1. Start either app first. For Linux discovery, evaluate the user-private runtime socket proposed by Mammoth under `$XDG_RUNTIME_DIR`. Verify peer identity and socket ownership. Bind an explicit confirmation in Vibe to the requesting instance and an expiry. Do not scan ports or treat a matching OS user as consent.
2. Exchange protocol version, launch ID, capabilities, expiry and limits. Vibe issues a short-lived grant held only in Sabretooth Go memory. Begin with presence and selected IDs. Scope later operations to a goal, workspace, permitted session kinds and specific actions. Keep Vibe’s operator and automation tokens private.
3. Track `offline → pairing → connected → resyncing`. On revocation, clear grants immediately. On restart or a sequence gap, fetch a fresh snapshot and reconcile pending operations before enabling writes. Require pairing again if the peer cannot be authenticated.
4. At goal creation, resolve and confirm the selected workspace and session. Pin the target in the contract. Switching tabs later must never redirect work. A change to the target identity, grant, workspace contents or session compatibility requires revalidation. Display goal-specific messages only in the bound context.

Vibe owns its bridge schemas. Its `@mothership/shared` package is private. Export a pinned schema bundle and sanitized positive and negative fixtures from Vibe. Sabretooth owns its Goal Contracts and UI events. Match Go and Zod on snake_case fields, version rules, limits and rejection of unknown actions. Carry producer identity, launch ID, sequence, event ID and payload on the bridge. Drop duplicates and reject incompatible versions.

### 3.2 Existing operations and missing capabilities

Paths below are relative to Vibe’s `/api/v1`. They identify services for the adapter to reuse. Recheck the router and owning tests before relying on documentation alone.

| Need | Existing surface | Required bridge behavior |
| --- | --- | --- |
| Resolve context | `GET /workspaces`, `GET /sessions?workspace_id=…`, `GET /sessions/{id}` | Return only authorized targets. A workspace-free Chat session cannot perform project work. |
| Code or Vibe Mode | `POST /sessions`, `POST /chat`, `GET /sessions/{id}/plan`, `GET /sessions/{id}/runs` | Preserve profile restrictions, question flow and plan/tool approvals. Vibe owns the execution stream. Track the exact session and run independently of the UI connection. |
| Force | `POST /force`, `GET /force/{id}`, `GET /force/{id}/stream`, `GET /force/{id}/diffs` | Require an explicit Force choice. Bind the result to selected worker IDs and branch tips. Inspect the Captain verdict and report separately. |
| Apply and stop | `POST /force/{id}/apply`, `POST /force/{id}/stop` | Apply needs its own review. Confirm terminal status after stop. The baseline router lacks the documented `POST /runs/{id}/stop`. Add and prove a scoped single-turn cancellation path. |
| Verify | Code `data-verification` events, `GET /sessions/{id}/reports`, `GET /force/{id}/report` | Reuse matching evidence when available. Vibe’s role-dependent verification does not guarantee every Goal Contract check. Add a restricted sandboxed check operation for gaps. |
| Recover work | `GET /workspaces/{id}/diff`, `POST /sessions/{id}/checkpoints`, restore and revert | Keep review, candidate and restore identities separate. Require Vibe to validate the expected tree before a destructive operation. |

**New work in Vibe** includes scoped pairing, selection and canvas events, durable action receipts, enforceable execution allowances and any missing cancellation or check operations. A successful request to an existing route cannot prove those guarantees.

### 3.3 One action across two processes

Before a mutation, Sabretooth commits an action ID, goal revision, iteration, target, payload digest and reservation. Vibe records a receipt keyed by caller and action ID before starting work. An identical repeat returns the receipt. A different payload with that ID conflicts. Correlate session creation, turn submission, Force launch, Apply and restore separately.

If the connection drops, query the receipt and the corresponding Vibe record. Distinguish rejected, accepted, running, terminal and unknown outcomes. A missing response is not proof of rejection. Keep an unresolved action blocked with its reservation intact until reconciled. Never resend an ambiguous mutation or infer identity from the newest session. Stream reconnects only recover observations.

### 3.4 Host-managed API keys, BYO Cloud GPU vault & On/Off lifecycle (Vibe `BOT-15`–`BOT-18`)

Sabretooth uses Mothership Vibe's **dedicated bot infrastructure** (aligned with **Vibe Bots Pricing v1.0** — `Loop $29 / 16,300 credits`, `Factory $79 / 44,300 credits`, or isolated bundle sub-buckets `13,200 / 37,700 credits`; **standard coding-hour plans `Lite–Max` remain untouched**):

- **How Sabretooth is powered (token-only Climin Gateway access):**
  - **Paired mode (default):** The user saves their scoped `clm_live_` **Sabretooth Bot API key** in Vibe (**Settings → Bots & API Keys**), AES-256-GCM encrypted under Vibe's OS keyring master key inside Go. Sabretooth calls models through **Vibe Go's scoped bot proxy/grant** so raw Climin keys never cross processes or enter TypeScript/SQLite.
  - **Standalone mode:** Optional fallback stores a user-entered key in Sabretooth's own OS keyring when running headless without Vibe.
  - **Boost reasoning:** `climin/code-reasoning` escalation is enabled on **Sabretooth Factory / Factory Bundle**; `waiting_async` polling always consumes **$0** LLM tokens.
- **BYO Cloud GPU Keys inside Mothership Vibe (`BOT-17`):**
  - Climin AI Gateway sells **zero** managed GPU compute for Sabretooth initially. Users supply their own GPU provider credentials (Modal, RunPod, AWS/SageMaker, custom runner) inside **Mothership Vibe → Settings → Bots → Cloud GPU Keys (BYO)** — encrypted under Vibe's OS keyring.
  - Vibe binds each credential to an **opaque runner alias** (`gpu_runner_id`) plus user-set max runtime/spend ceilings. Sabretooth Goal Contracts reference only the alias — Sabretooth never handles raw GPU secrets and refuses `cloud_model_training` dispatch if no alias or ceiling is configured.
- **On / Off & Pause control from Mothership Vibe (`BOT-16`):**
  - **Off (default on fresh install):** Zero bridge grant, zero new goal/iteration dispatch. If an external `waiting_async` cloud GPU job is active, Vibe warns before stopping and preserves the job ID and ledger state for safe reconciliation.
  - **Standby / Waiting Async:** `$0` LLM token burn while polling existing jobs on backoff.
  - **Paused:** Blocks new iterations/dispatch while keeping Mission Control state warm and checkpoints intact.
  - **Active:** Runs bounded Goal Contract iterations under Vibe's sandbox and per-action allowances.
  - Toggling Sabretooth Off never affects Mammoth. Closing Vibe preserves enabled Sabretooth runs in HUD/background mode unless *"Quit bots when Vibe closes"* is selected.
- **Pacing & cap enforcement (`BOT-18`):**
  - Hard **25%/week pacing cap** and monthly pool cap return `429` cleanly (zero auto-overage). On cap, Sabretooth transitions cleanly to `paused` with a decision packet and optional link to purchase a **$20 Bot Top-Up Pack** (`11,200` credits, 60-day expiry).

## 4. Goal Contract and durable loop

### 4.1 Contract

| Required field | Validation and meaning |
| --- | --- |
| `schema_version`, `objective` | Supported version and bounded, nonempty objective. Assign a goal ID and immutable contract revision on acceptance. |
| `factory_type` | `software_feature`, `coding_agent`, `bot` or `cloud_model_training` |
| `workspace_id` | Confirmed Vibe identity. Resolve a requested template through Vibe before running. Store session and permitted execution choices separately. |
| `verify_checks` | One or more uniquely identified criteria with kind, target, expected exit code or comparator and threshold, timeout and evidence source. Reject impossible or unsupported combinations before dispatch. |
| `budgets` | Explicit max iterations, wall seconds, LLM tokens, API cost and GPU cost. Use integer currency units with declared scale. Zero GPU allowance disables paid GPU work. Missing limits never mean unlimited. |

A training goal also pins dataset, base model, configuration and evaluation versions. A template fills in editable defaults. The user confirms the concrete target, checks, allowed actions and ceilings before starting. Guidance may change the next plan. Changes to objective, checks, permissions or limits require a reviewed revision. Preserve prior spending, elapsed time and evidence history. Never weaken checks to make a failing goal pass.

### 4.2 Transitions and recovery

Go serializes changes per goal and permits one mutating iteration per workspace at a time. Revalidate Vibe’s own busy state and current candidate before each mutation. A local lock cannot exclude human edits or another Vibe client.

For each iteration, build a planning request from the pinned objective, unmet checks, the previous failure summary, remaining limits and any new steering. Ask Vibe for a bounded plan when reasoning is needed. Validate the proposed action against the contract in Go. Treat model text, repository content and job logs as untrusted input. A proposal cannot change the target, grant permission or alter the completion rule.

| State | Work and permitted next step |
| --- | --- |
| `queued` | Validate contract, target, capabilities and available budget. Acquire the workspace claim before `planning`. |
| `planning` | Persist a bounded plan delta and next action. Use Vibe for any model-assisted planning under the same budget. Move to `executing` only after required approvals. |
| `executing` | Dispatch once and track the receipt. A local result goes to `verifying`. An accepted external job goes to `waiting_async`. |
| `waiting_async` | Poll the known job without model calls. A terminal result goes to `verifying`. An anomaly triggers bounded cancellation and reconciliation first. |
| `verifying` | Match all required evidence to one candidate or experiment. Pass leads to `completed`, a recoverable failure to `iterating`, unresolved evidence to a safe stop. |
| `iterating` | Record the failure and progress. Check breakers and any required restore. Open the next numbered iteration in `planning` only if eligible. |
| `paused`, `escalated` | Block new dispatch. Preserve the interrupted step, reason and outstanding work. Resume explicitly after revalidation and reconciliation. Escalation includes a decision packet. |
| `completed`, `aborted` | Terminal. Preserve the evidence and costs. Further work requires a new goal. |

From any active state, a pause, lost authority or breaker blocks new work. A pause lets already bounded work settle under its original limits and keeps tracking charges. Abort records cancellation intent immediately, signals every active Vibe run and job, and remains visibly pending until termination is confirmed. Unknown cancellation escalates. Late events update accounting without restarting the goal.

On startup, load all nonterminal goals and unsettled actions, including paused jobs. Rebuild deadlines and reservations before scheduling. Reattach to accepted runs, resume the poll schedule by job ID and reuse completed checks only for an unchanged candidate and contract. Resume safe interrupted work under still-valid authority. Leave user pauses and unresolved decisions intact.

## 5. Verification, rollback and circuit breakers

**Completion rule.** For every required check, require a matching criterion, contract revision, candidate digest or job and artifact identity, and a passing deterministic result. Persist the evidence and terminal transition together. A model assertion, Captain verdict, finished job or green check from another tree cannot complete a goal.

- For tests, lint, builds and command exits, map declared checks to Vibe’s approved runners. Preserve exit code, sandbox layer, duration, evidence reference and bounded redacted output. Route health checks through an approved runner against the declared target. Missing, skipped, denied, cancelled, stale or timed-out checks remain unresolved.
- For Force, validate the combined selection against the base commit and worker tips. If the goal requires changes in the workspace, wait for separately approved Apply and verify the resulting tree. Preserve Vibe’s review blocks. Never infer permission to commit, publish or deploy.
- For an evaluation, require the declared dataset split, metric, units, comparator and finite result from the matching job. Missing metrics and NaN cannot pass. Compare improvement only across equivalent evaluations.

### Recovery points

| Identifier | Safe use |
| --- | --- |
| Diff `snapshot_id` | Identifies reviewed content. Sending this to `POST /workspaces/{id}/revert` discards changes toward HEAD and can remove untracked files. Never use it for automatic rollback. |
| `turn_snapshot_id` | Pre-turn or pre-Apply state when captured. Undo only the matching step through confirmed Vibe revert. |
| Named checkpoint ID | Capture a verified workspace through Vibe and bind it to the passing digest. Restore using `POST /sessions/{id}/checkpoints/{checkpoint_id}/restore` with confirmation. Record the undo checkpoint. |

Capture the baseline before mutation and retain the last verified milestone separately from the latest attempt. If a regression occurs, require permission and an unchanged expected tree, restore through Vibe and rerun the relevant checks. If capture failed, the workspace lacks Git, unrelated edits appeared or atomic validation is unavailable, pause before destructive work.

### Resource decisions

Reserve before each action, including planner calls, Force workers, retries, corrections and paid evaluations. For each resource require `settled + outstanding reservations + next worst case <= cap`. Reconcile each receipt once, retaining unused reservations until final usage is known. Count a new iteration once before planning. A retry of a read or a restart never resets counters. Persist an absolute deadline from goal start, including waiting and downtime. A deadline blocks new work and initiates safe cancellation.

Vibe Force currently sets `token_ceiling` to zero, meaning unlimited. Its wall timer and retrospective usage data cannot enforce the goal’s token and dollar caps. Require an enforceable allowance for the whole delegated operation or a provider-side bound that covers every call. Refuse unattended dispatch when prices, usage bounds or deadlines cannot be enforced. Test equal-to-cap, one unit over and concurrent reservations.

Normalize failure signatures from the check ID, error class and stable diagnostic. Ignore timestamps and temporary paths. Three consecutive equivalent failures trip the default breaker. For metrics, declare direction, minimum improvement and a window of K comparable runs. Preserve counters across restarts. On a stall, stop before another call and show what passed, the blocker, last good checkpoint, current diff reference, metrics, spend and two or three concrete choices.

## 6. Cloud jobs and optional Mammoth delivery

Vibe prepares scripts and configuration. Submit an approved, versioned artifact reference through Sabretooth Go. Never upload a workspace implicitly. The proposed runner interface exposes `SubmitJob`, `PollStatus`, `FetchLogs`, `FetchMetrics` and `CancelJob`.

1. Validate provider capabilities, pricing, maximum runtime, billing increments and provider-enforced shutdown or spend ceiling. Reserve worst-case charges including cancellation delay. If the job could exceed a cap while the desktop sleeps, refuse submission.
2. Commit a stable submission key and immutable experiment identity first. Require provider deduplication or reliable lookup by key. Save the returned job ID before polling. A lost acknowledgement triggers lookup. An ambiguous job blocks a second submission.
3. Persist the next poll, cursor and backoff. Respect rate limits and bound log tails. During `waiting_async` use zero LLM tokens. Continue accounting through Vibe disconnects and pauses. After reboot, reconcile overdue jobs before launching anything.
4. On OOM or nonfinite loss, record the failure, confirm the old job stopped and settle charges. If still eligible, ask Vibe for a targeted configuration change, verify the revised artifact and start a distinct attempt. Evaluate the final metric against the original contract.

**Optional handoff.** Mammoth currently has a preview and no escalation receiver. Propose a separately authorized loopback event with event ID, opaque goal reference, status, expiry and redacted summary. Leave full evidence in Mission Control. Mammoth can suppress delivery for its shutter, calls, quiet hours or cooldown. Suppression is final for that event. Use a local desktop notification when Mammoth is unavailable and local policy permits. Deduplicate acknowledgements. No notification grants permission or resumes work.

## 7. Mission Control and the local API

Sabretooth Go owns the proposed `/api/v1/sabretooth` namespace on a launch-specific `127.0.0.1` port. Validate the exact Host including port, allowed webview origin and launch bearer with constant-time comparison. Use a narrow native transport for authorized HTTP and SSE. Keep grants, tokens and keys out of URLs, logs, browser storage and UI state.

| Proposed route | Contract |
| --- | --- |
| `GET /state`, `GET /goals`, `GET /goals/{id}` | Redacted bridge health, capabilities, goal summaries, revision, outstanding work, budget, checks, history and event cursor |
| `POST /goals` | Validate the reviewed contract and request ID. Return one durable queued goal or field-level errors. |
| `GET /events` | Ordered SSE after a committed event ID. Ignore repeats. Fetch a snapshot on gaps or expired history. |
| `POST /goals/{id}/{action}` for `pause`, `resume`, `steer` or `abort` | Require request ID and expected revision. Return acknowledged, pending or rejected with the authoritative state. Repeated control requests cannot duplicate work. |

Mission Control shows progress, elapsed time, remaining and reserved spend, iterations, check results, diff links and metric history. Label unknown amounts and pending cancellation explicitly. Steer stores bounded guidance for the next safe boundary without restarting the goal. A stale control refreshes the view. Keep stop controls responsive even during polling or stream loss.

**One bot across two hosts.** A visible, ready Vibe canvas hosts one 64 px Cat. When minimized or closed, Sabretooth owns a 96 px avatar in a transparent 144 px HUD. Coordinate host generation, acknowledgement and expiry per bot. Hide the old instance before showing the next. A click opens the verified context. A drag or state change never steals focus. Keep the 20 px orb for active work lasting two seconds or more and clear it while waiting. Follow [design.md](./design.md) for keyboard, motion and sibling behavior. Mission Control is a goal dashboard. The conversation stays in Vibe.

## 8. Local ledger, privacy and failure handling

Use `$XDG_DATA_HOME/project-sabretooth` and `$XDG_CONFIG_HOME/project-sabretooth`, defaulting to `~/.local/share/project-sabretooth` and `~/.config/project-sabretooth`. Only Sabretooth Go writes the ledger via `modernc.org/sqlite`, ordered migrations, WAL and foreign keys. Use FTS5 for redacted summaries only.

| Proposed table | Durable facts |
| --- | --- |
| `sabretooth_goals` | Goal ID, pinned workspace, state, revision, deadline, counters, stop reason and last verified checkpoint |
| `sabretooth_contracts` | Immutable objective, constraints, checks, factory type and reviewed revisions |
| `sabretooth_iterations` | Unique goal and iteration number, plan delta, Vibe session/run/Force IDs, candidate digest, snapshot references, failure signature and cumulative spend |
| `sabretooth_actions` | Stable action ID, request digest, receipt, reservation, settlement and cancellation state |
| `sabretooth_jobs` | Unique provider and submission key, job ID, experiment identity, cursor, next poll, metrics and billable status |
| `sabretooth_checks` | Iteration, revision, criterion, candidate or job, attempt, outcome and bounded evidence |
| `sabretooth_events` | Ordered transition, control and notification records with deduplication IDs and delivery state |

Commit state, action intent, reservation and event atomically before external work. Perform network calls outside transactions. Persist each outcome and its settlement before publishing SSE. Retain unresolved actions through cleanup. Prune indexed summaries with their source records. Never store provider secrets in evidence. Encrypt runner credentials with AES-256-GCM under a keyring-backed master key passed privately from Rust to Go.

| Failure | Safe response |
| --- | --- |
| Vibe unavailable, grant revoked or target changed | Stop new dependent actions, keep polling existing jobs, reconnect and reconcile without retargeting. |
| Ledger full, corrupt or migration failed | Block dispatch, preserve recoverable data, surface the fault and attempt safe cancellation of known work. Never recreate an empty ledger silently. |
| Keyring unavailable or pricing unknown | Disable affected paid operations. Identify outstanding jobs that require user attention. Never fall back to plaintext. |
| Sleep, crash or uncertain remote status | Recheck deadline, grant, receipts and provider state before dispatch. Preserve pending costs and cancellation until confirmed. |

## 9. Verification boundary

Use controlled clocks, sanitized contract fixtures, counting providers and injected crashes. Then run real Sabretooth and Vibe processes against a disposable Git workspace. Record observed action IDs, check identities, charges, cancellations and before/after tree identities. Keep browser, native desktop, simulated runner and authorized live cloud evidence separate. The [delivery gates](./plan.md#acceptance-matrix) define what each demonstration proves.
