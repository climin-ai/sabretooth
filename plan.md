# Sabretooth development plan

**Target · Linux v0.1** · [Architecture](./architecture.md) · [PRD](./prd-sabretooth.md) · [Vibe reference](./referance.md) · [Design](./design.md)

**Start with P0.1.** The first working integration is a read-only exchange between a real Mothership Vibe build and Sabretooth Go. Prove pairing, target selection and revocation before enabling execution. Keep a Vibe integration check in every phase.

## How to work this plan

- **S** means Sabretooth. **V** means a dependency in Mothership Vibe under its own roadmap and contribution rules. **Both** requires work or verification across Sabretooth and Vibe. **S + M** identifies optional work with Mammoth. A dependency listed here does not establish that an interface already exists.
- Start each phase by recording revisions, relevant local changes and the Vibe implementation and tests being reused. Change contracts in their owning repository and update consumers, fixtures and documentation together. Keep the sibling bots compatible without sharing credentials or state.
- Work in ID order unless prerequisites are independent. Keep a task open until its observable result has been checked. A passing fixture cannot close a live integration gate. If Vibe lacks a required capability, record the dependency and leave that operation disabled.
- Use disposable Git workspaces, synthetic failures, counting providers and isolated test accounts. Keep private prompts, raw project diffs, secrets and datasets out of verification notes. Record simulated, local process, native desktop and authorized live cloud evidence separately.

| Phase | Depends on | Delivery checkpoint |
| --- | --- | --- |
| P0 · Platform connection | Current preview and Vibe checkout | Real read-only pairing and revocation |
| P1 · Contracts and ledger | P0 | M1 · Recoverable goals in a supervised Go sidecar |
| P2 · Execution and limits | P1 | M2 · Bounded Code, Vibe Mode and Force dispatch |
| P3 · Verification and recovery | P2 | M2 · Verified build-test-fix loop, rollback and breakers |
| P4 · Mission Control | P3 | M3 · Native bot, live timeline and steering |
| P5 · Cloud runner | P4 | M4 · Durable, bounded jobs with zero model calls while polling |
| P6 · Factory workflows | P5 | M4 · Templates, training recovery and optional Mammoth handoff |
| P7 · Release checks | P6 core workflows | Linux v0.1 candidate |

### Existing baseline

- [x] **B.1 · S** Record the PRD, Vibe ownership rules, [bot design](./design.md) and [four avatar looks](./docs/bot-reference.png).
- [x] **B.2 · S** Build the React preview adapted from Mammoth. Exercise simulated goal states, keyboard activation and the delayed thinking orb. This verifies component behavior only.

## P0. Connect to Mothership Vibe from day zero

**Goal** — Read the user’s intended workspace safely, with zero agent turns, project mutations or provider calls.

- [ ] **P0.1 · Both** Create `docs/compatibility.md`. Compare the exact checkouts with [architecture §1](./architecture.md#1-starting-point-and-first-integration). Inventory registered routes, operator bootstrap, private schemas, evidence, stop behavior, Force limits and existing Mammoth bridge work. Link missing capabilities to Vibe tasks where available.
- [ ] **P0.2 · Both** Build the current preview and a development Vibe checkout. Open two disposable workspaces, a workspace-free Chat session and a Code session. Record selection, window and restart behavior. Capture only sanitized IDs and counts.
- [ ] **P0.3 · S** Add `packages/shared`, `apps/server-go` and `cmd/sabretooth-server`. Align workspace tooling with Vibe, migrate the npm lockfile once and preserve a clean preview build. Separate native and preview entry points.
- [ ] **P0.4 · Both** Agree on Vibe-owned bridge v1 schemas for peer identity, version, capabilities, launch ID, selection, expiry and revocation. Export a pinned contract bundle and run the same valid and malformed fixtures through Go and Zod. Check compatibility with Mammoth’s proposed presence protocol.
- [ ] **P0.5 · Both** Specify user-approved pairing, peer checks, grant storage, expiry, reauthentication and revocation. Test a stale request, incorrect instance and a Mammoth grant presented as Sabretooth. Keep the full Vibe token out of both clients.
- [ ] **P0.6 · V** Implement or extend the restricted Go adapter. Report native window visibility, canvas readiness and selected workspace/session IDs from the owning stores. Expose only consented presence and selection. Reject operator routes and every mutation under this grant.
- [ ] **P0.7 · S** Implement `internal/vibe`. Support either startup order, an initial snapshot, ordered updates, duplicate rejection, gap recovery and bounded reconnect. Clear stale authority on revocation, identity change or incompatible protocol.
- [ ] **P0.8 · Both · Exit** Run both processes. Switch workspaces, clear selection, minimize, restore, revoke, restart and reconnect. Match observed IDs to Vibe. Demonstrate denied writes, no leaked token and zero new sessions, turns, jobs or project changes from the client. Save a sanitized trace.

## P1 · Native shell, Goal Contracts and SQLite ledger · M1

**Goal** — Recover the same goal, target, limits and next safe action after a process restart.

- [ ] **P1.1 · S** Scaffold Tauri 2 under `apps/desktop/src-tauri`. Supervise one Go child, deliver launch material privately and handle late readiness, bounded restarts and shutdown. Confirm that quitting Vibe leaves Sabretooth alive. Test keyring failure without plaintext fallback.
- [ ] **P1.2 · S** Implement [Goal Contract validation](./architecture.md#41-contract) for all four factory types. Cover empty objectives, missing targets, duplicate check IDs, unsupported criteria, invalid thresholds and absent or negative caps. Confirm that zero GPU allowance blocks paid training.
- [ ] **P1.3 · S** Implement the [ledger](./architecture.md#8-local-ledger-privacy-and-failure-handling) under Sabretooth’s XDG roots. Add ordered migrations, foreign keys, WAL, FTS5 and one Go writer. Document tables and retention in `docs/database.md`. Test upgrade failure, pruning and recovery with unsettled actions.
- [ ] **P1.4 · S** Build the transition reducer and scheduler. Persist immutable revisions, iteration numbers, plan deltas, deadlines, workspace claims, reasons and event IDs. Test every state, illegal transitions, stale controls and competing goals on the same workspace with a controlled clock.
- [ ] **P1.5 · S** Implement local state, goal creation, controls and SSE from [architecture §7](./architecture.md#7-mission-control-and-the-local-api). Document payloads and errors in `docs/api.md`. Test exact Host, origin, stale token, oversized requests, cursor gaps and duplicate request IDs.
- [ ] **P1.6 · Both** Resolve a real Vibe selection into a reviewed contract. Change the visible session after creation. Verify the pinned target remains unchanged and a missing or revoked workspace blocks dispatch. Keep execution disabled in this phase.
- [ ] **P1.7 · S** Inject crashes around intent, reservation, outcome and event commits with fake external actions. Reopen SQLite and compare state, counters, event order and pending work. Reconcile paused jobs without resuming the goal.
- [ ] **P1.8 · Both · Exit** With Vibe paired, create, checkpoint, pause, restart and resume a goal against the read-only adapter and simulated action receipts. Demonstrate one goal ID, stable budget, no duplicate events or actions, and a safe stop after access is revoked.

## P2 · Bounded Vibe execution · M2, part 1

**Goal** — Submit exactly the reviewed operation and account for every accepted action, even after a lost acknowledgement.

- [ ] **P2.1 · Both** Extend capabilities for scoped session creation, Code turns, Vibe plans, Force, evidence, stop and restore. Define action ID, request digest, contract revision, expected target, expiry, maximum allowance and status lookup. Reject unsupported operations before dispatch.
- [ ] **P2.2 · V** Persist action receipts in Vibe and link them to actual sessions and runs. Return the original receipt for identical requests and reject conflicting reuse. Simulate a crash after acceptance but before returning the run ID. Preserve unresolved outcomes for reconciliation.
- [ ] **P2.3 · S** Implement atomic preflight and settlement across iteration count, deadline, tokens, API cost and GPU spend. Include planner, retries, workers, internal corrections and fallback calls. Test an exact fit, one unit over, duplicate settlement, unavailable pricing and restart with outstanding reservations.
- [ ] **P2.4 · V** Provide a verifiable upper bound on delegated work, including concurrent Force workers. The baseline Force token ceiling is unlimited. Reject an allowance the runtime or provider cannot enforce. Prove that delayed usage reports and client disconnects cannot authorize additional spending.
- [ ] **P2.5 · Both** Build the bounded planning request from the current contract, evidence and steering. Reject proposals that change checks, target or caps. Submit a workspace-bound Code turn and a Vibe Mode plan through existing services. Bind questions and approvals to the correct destination. Exercise refusal, busy sessions and Vibe restart. Preserve mode defaults.
- [ ] **P2.6 · Both** Launch an explicitly selected Force run. Track worker IDs, stream state, terminal status, report and branch tips. Verify private changes stay in worktrees and no Apply, commit to the main branch, push or deployment follows automatically.
- [ ] **P2.7 · V** Implement and test scoped single-turn cancellation. The documented single-run stop route is absent from the baseline router. Reuse Force stop for a whole Force run. Return terminal evidence and account for final usage. A disconnected UI is insufficient proof of cancellation.
- [ ] **P2.8 · Both · Exit** Interrupt real Vibe exchanges before acceptance and after acceptance. Reconnect and reconcile each action. Count resulting runs, verify no duplicate submission and demonstrate a denied over-budget request, a stopped turn and a stopped Force run. Leave ambiguous outcomes blocked.

## P3 · Deterministic verification, rollback and breakers · M2, part 2

**Goal** — Finish only when the exact deliverable passes every required check.

- [ ] **P3.1 · Both** Map contract criteria to Vibe’s Brief, candidate identity and evidence schemas. Cover command exits, tests, lint, type checks, builds and approved health probes. Record unsupported checks explicitly. Keep local shell access out of Sabretooth.
- [ ] **P3.2 · V** Reuse the existing verification runner and disposable candidates. Expose a scoped check path where role-dependent evidence is unavailable. Bind results to criterion, candidate, runner, exit code and sandbox. Exercise policy denial, timeouts and missing runners.
- [ ] **P3.3 · S** Implement the completion gate. Reject mismatched revisions, mixed branch tips, changed trees, skipped checks and unsupported claims. Feed a successful model message and passing Captain verdict alongside a failed test. Verify the goal remains incomplete.
- [ ] **P3.4 · Both** Capture baseline and verified checkpoints. Test a separately reviewed Force Apply, then verify the resulting workspace. Exercise a conflicting selection and edits arriving during review. Confirm that stale evidence cannot be reused after Apply.
- [ ] **P3.5 · Both** Introduce a regression after a verified milestone. Restore through Vibe with authorization and an expected-tree check, record the undo checkpoint and rerun verification. Test unrelated user edits, a missing checkpoint and a non-Git target. Never use review-bound discard for rollback.
- [ ] **P3.6 · S** Implement failure fingerprints, the default three-consecutive-failure breaker and configurable metric improvement windows. Persist counters across restarts. Test changing timestamps, genuine improvement, alternating errors, exhausted iterations and deadline expiry.
- [ ] **P3.7 · Both** Build the escalation packet with passing work, blocker, checkpoint, redacted evidence, remaining budget and two or three next actions. Check that guidance changes the next plan without silently editing the contract or overriding a Vibe refusal.
- [ ] **P3.8 · Both · Exit** Run a real disposable build-test-fix loop over at least two iterations. Preserve failed evidence, delegate a targeted correction and obtain all passing checks on the final candidate. Repeat a stable auth failure three times and show no fourth dispatch. Test a budget stop independently.

## P4 · Mission Control, canvas and steering · M3

**Goal** — Launch, observe, steer and stop a real goal without reading terminal logs.

- [ ] **P4.1 · S** Build the goal editor and review screen. Show the resolved Vibe destination, execution mode, checks, limits and missing capabilities before start. Preserve edits on validation failure and distinguish offline, unauthorized and busy targets.
- [ ] **P4.2 · S** Render the SSE timeline, check badges, iteration history, diff links, metric plots, elapsed time and settled versus reserved spend. Test empty, loading, stale, error and reconnect states. Treat missing costs as unknown. Recover a dropped event by fetching a snapshot.
- [ ] **P4.3 · Both** Package [the bot exports](./apps/web/src/index.ts) without preview side effects. Mount one 64 px amber Cat in Vibe’s existing canvas. Preserve drafts, attachments and focus. Verify the two-second orb delay, quiet waiting, accessible names and reduced motion.
- [ ] **P4.4 · S** Add the transparent 144 px HUD with a 96 px avatar. Implement drag versus activation, keyboard access, edge docking and click-through. Remove simulated activity inputs from production. Verify that opening a goal cannot approve an action.
- [ ] **P4.5 · Both** Coordinate host generation, release, readiness and expiry. Exercise visible, unfocused, minimized, closed and reopened Vibe. Verify one Cat and the original target. Check coexistence with Mammoth’s Clover using a fixture until both native hosts exist.
- [ ] **P4.6 · Both** Wire Pause, Resume, Steer and Abort. Show accepted versus pending controls. Pause during execution, steer at the next boundary and resume after revalidation. Race Abort against a finishing run and replay duplicate requests. A late result must never start another iteration.
- [ ] **P4.7 · Both · Exit** Launch a live goal from Mission Control, inspect a failed check, steer a retry and verify completion. Abort a second run and confirm its terminal state in Vibe. Restart both apps and match displayed history, spend and identifiers to the ledger.

## P5 · Durable cloud runner · M4, part 1

**Goal** — Track a bounded external job through sleep, restart and network failure without paying for idle model calls.

- [ ] **P5.1 · S** Define `SubmitJob`, `PollStatus`, `FetchLogs`, `FetchMetrics` and `CancelJob`. Implement a counting dry-run adapter with controllable time, billing, duplicate keys, missing responses and cancellation delay.
- [ ] **P5.2 · Both** Have Vibe prepare a versioned training script and configuration. Bind the approved artifact, dataset, base model, evaluation split and budget to the job. Verify no implicit checkout upload or credential exposure.
- [ ] **P5.3 · S** Enforce worst-case cost, billing increments and remote shutdown while the desktop is offline. Reject an adapter that cannot bound charges or resolve ambiguous submissions. Protect runner keys with keyring-backed encryption and exercise missing-key behavior.
- [ ] **P5.4 · S** Record submission intent before network I/O. Drop the response after provider acceptance, kill Go and recover by stable key. Assert one provider job. Keep unknown submissions blocked and visible until resolved.
- [ ] **P5.5 · S** Implement durable backoff, rate-limit handling, bounded log tails and metric cursors. Test outages, repeated samples, OOM, NaN, absent metrics and no improvement across K comparable jobs. Count model requests throughout waiting.
- [ ] **P5.6 · Both** Surface job status and charges in Mission Control. Disconnect Vibe, pause the goal, suspend and resume the desktop, then abort. Keep monitoring billable work. Confirm cancellation before reporting termination and reconcile delayed charges once.
- [ ] **P5.7 · Both · Exit** Run the counting adapter from a real Vibe-prepared artifact. Demonstrate one submission across a lost acknowledgement and reboot, zero LLM calls during polling, no config edits while disconnected and no duplicate cancellation or settlement.

## P6 · Factory templates and optional Mammoth handoff · M4, part 2

**Goal** — Demonstrate the three PRD flows and identify precisely which provider and sibling integrations are live.

- [ ] **P6.1 · Both** Add editable templates for a coding agent, bot and cloud training goal. Validate the resolved workspace, factory type, checks, bounds and permitted actions. Require an explicit start. Keep production deployment separately authorized.
- [ ] **P6.2 · Both** Run PRD flow 1 with the PR-triage bot, a $5 API cap and 12 iterations. Scaffold through authorized Force, review the result, reproduce a signature failure and delegate a Code fix. Require unit, lint and dry-run smoke checks on the final tree. Leave a review-ready diff.
- [ ] **P6.3 · Both** Run PRD flow 2 with a simulated OOM. Confirm the failed job ended, ask Vibe to adjust batch size or accumulation, verify the new configuration and launch one new attempt. Compare the target metric against the correct artifact. Preserve both attempts and their charges.
- [ ] **P6.4 · S** Implement one provider adapter against documented capabilities. Repeat the bounded lifecycle with an authorized test account when available. Record provider-enforced limits, actual billing and cancellation separately. Keep live support unverified until exercised.
- [ ] **P6.5 · Both** Run PRD flow 3 with a repeated failure and a preserved checkpoint. Show one actionable escalation and verify desktop notification behavior with Mammoth absent. Test explicit steering and confirm that previous spend remains charged.
- [ ] **P6.6 · S + M · Optional** Agree on a scoped receiver and redacted event schema. Exercise duplicate delivery, expiry, disabled access, shutter, quiet hours and an available companion. Verify no raw evidence crosses, suppression is respected and receipt cannot start work. Keep the integration disabled until both apps support it.
- [ ] **P6.7 · Both · Exit** Demonstrate all three flows through Mission Control and Vibe. Attach separate evidence for the dry run, any live runner and optional Mammoth delivery. The core loop must pass without Mammoth. Never claim a live provider from dry-run results.

## P7 · Linux verification and release readiness

**Goal** — Establish which platform combinations and capabilities are safe to ship.

- [ ] **P7.1 · Both** Build clean checkouts at recorded revisions and compare generated contracts. Test supported, older, incompatible and absent Vibe versions, both startup orders and independent upgrades. Disable unsupported actions with a visible reason.
- [ ] **P7.2 · S** Package the Rust shell, production assets and Go sidecar. Test clean install, upgrade, failed migration, rollback, shutdown and user-data preservation in isolation. Confirm no preview controls remain in the native build.
- [ ] **P7.3 · Both** Test Wayland and X11 where available. Cover scaling, tray availability, keyboard navigation, reduced motion, focus, host switching, suspend and reboot. Record desktop limitations and safe fallbacks.
- [ ] **P7.4 · Both** Inject ledger failure, peer crashes, lost approvals, revoked grants, stale credentials and delayed billing. Inspect diagnostics with synthetic markers. Verify no orphan runs, unexpected project changes, duplicate jobs or secrets in UI, logs or evidence.
- [ ] **P7.5 · Both** Measure idle CPU, memory, poll frequency, provider calls, reconnect latency, event volume and cancellation time. Record hardware, test duration, pending charges and any unverified remote outcomes.
- [ ] **P7.6 · Both · Exit** Run the acceptance matrix on candidate builds. Publish supported combinations, known gaps and rollback instructions in the project documentation. Keep unverified gates open and unsupported capabilities disabled.

## Acceptance matrix

| PRD coverage | Demonstration | Required evidence |
| --- | --- | --- |
| G1 · Explicit goal | Reject missing limits and checks, run a reviewed template | Contract revision, pinned target and negative cases with zero dispatch |
| G2 · Durable loop | Restart during planning, submission, polling, verification and pause | Ledger transitions, unchanged counters and one receipt per action |
| G3 · Vibe factory | Pair, revoke, delegate Code, approve a Vibe plan and review Force work | Both revisions, capability trace, real run IDs and separate Apply decision |
| G4 · Async jobs | Recover a lost response, handle OOM, tune through Vibe and evaluate | Job IDs, versioned inputs, charges and zero LLM calls while waiting |
| G5 · Verified completion | Fail a check, reject stale evidence, restore and recheck | Criterion results, exact candidate identities and verified restore target |
| G6 · Circuit breakers | Three repeated failures, metric stall, each resource cap and an ambiguous cancellation | Attempt counts, reservations, confirmed stops and redacted escalation packet |
| G7 · Mission Control | Launch, monitor, pause, steer, resume and abort across host changes | Linux desktop trace, reconciled UI events, spend and final Vibe status |
| M4 · Optional Mammoth | Absent, suppressed and delivered notification | Delivery counts and proof that no control or credential crossed |

## Verification record

The preview currently uses `npm ci` and `npm run build` in `apps/web`. Follow the [visual checks](./design.md#preview-and-verification). Update these commands when the workspace migrates. Once present, run Go tests and vet in changed Go modules, Rust formatting and tests in changed crates, and the relevant component and contract suites. Vibe provides `pnpm check:languages`, `pnpm typecheck`, `pnpm test:shared` and `pnpm test:web`. Record which checks ran and which remain open.

Use one record per task in the change description or linked verification notes.

```text
Task ID and date
Sabretooth and Vibe revisions, relevant local changes, optional Mammoth revision
Platform source reused, contract version and negotiated capabilities
Environment, evidence type and disposable workspace identifier
Checks run, expected result and observed result
Sanitized action, candidate and job references, costs and cancellation outcome
Evidence location, open risks, skipped cases and next task
```
