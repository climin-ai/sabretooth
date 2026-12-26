# Sabretooth development reference

**[Mothership Vibe](https://github.com/climin-ai/mothership-vibe) is Sabretooth’s execution platform.** Sabretooth owns the goal and decides when the work is complete. Vibe performs the work. [Project Mammoth](https://github.com/climin-ai/mammoth) can optionally notify the developer when a goal needs attention.

The [Sabretooth PRD](./prd-sabretooth.md) defines the product. This reference follows [Mammoth’s development reference](https://github.com/climin-ai/mammoth/blob/e3594ba7b5cda3e6d1ed569606c73d650fd3ce33c704d0785822f8626dd1f420/referance.md). Both cross-app connections still need to be built.

## What belongs where

**Sabretooth and Mammoth are sibling bots built for Mothership Vibe.** Both belong in Vibe’s existing canvas and use the same [UI components and host conventions](./design.md). Sabretooth’s amber Cat works toward a declared goal. Mammoth’s blue Clover offers timely ambient help. Keep their identities, state and permissions separate. Neither bot depends on the other to work.

**Sabretooth** owns the versioned Goal Contract, iteration history, cloud jobs, spend limits, verification decisions and Mission Control. Its Go sidecar alone writes its SQLite ledger under `~/.local/share/project-sabretooth`. Every run starts with an explicit workspace, objective, at least one deterministic check and hard limits on iterations, time, tokens and spend.

**Vibe** owns workspace and session identities, plans, approvals, sandboxed commands, edits, Git snapshots, worktrees and Force runs. **All local project actions go through Vibe.** Never open Vibe’s database or fall back to a local shell. If Vibe disconnects, pause dependent work. Keep tracking any cloud job that can still incur charges.

**Mammoth** owns sensory input, privacy controls, interruption timing and voice. Sabretooth works without it. A nudge cannot approve a Vibe action, raise a budget or resume a goal.

## Start each feature from Vibe’s source

Compare the implementation and tests against [Vibe v0.4.0 · 97e70fb](https://github.com/climin-ai/mothership-vibe/tree/97e70fbb28d199ee692ce313444b8555460a76b69af137625e23469766dba06e) and [Mammoth · e3594ba](https://github.com/climin-ai/mammoth/tree/e3594ba7b5cda3e6d1ed569606c73d650fd3ce33c704d0785822f8626dd1f420). Start with Vibe’s `AGENTS.md`, `languages.md` and `ARCHITECTURE.md`. Paths below are relative to the named repository.

| Source | How Sabretooth uses it |
| --- | --- |
| Vibe · `apps/desktop/src-tauri/src` | Follow Tauri 2 and Rust patterns for sidecar supervision, keyring access and desktop notifications. Keep loop decisions in Go. |
| Vibe · `apps/web` and `DESIGN.md` | Adapt React 19, TypeScript, Vite and Tailwind controls for the timeline, check results, spend meters and steering. Mission Control talks to Sabretooth Go. |
| Vibe · `packages/shared/src` and `docs/API.md` | Review Zod schemas for workspace, Force, evidence and usage data. Define goals, iterations, checks and jobs in Sabretooth’s own `packages/shared`. |
| Vibe · `apps/server-go/internal` and `docs/DATABASE.md` | Follow Go and SQLite WAL conventions. Inspect `httpapi/router.go`, `agent/verification.go`, `force/runtime.go`, `force/apply.go` and `services/checkpoints.go` with their tests before extending the bridge. |
| Mammoth · `architecture.md`, `plan.md` and `apps/web/src/MammothBot.tsx` | Follow its proposed pairing and interruption rules. The current bot is a React preview. No escalation receiver exists yet. |

Vibe’s `@mothership/shared` package is private. Use a versioned export or generated contract agreed with its owner. Avoid copying schemas or depending on absolute checkout paths.

## Native integration loop

The Vibe routes below are relative to `/api/v1`. Recheck the Go router alongside the API documentation before relying on a route. A registered route alone does not grant another app access.

1. **Pair and select the target.** Vibe’s `vibe_bootstrap` serves its own webview. Add user-approved, revocable access for Sabretooth Go, scoped to the workspace and permitted actions. Preserve loopback binding, exact Host checks and per-launch authentication. Keep credentials out of the UI, logs and ledger. Resolve the contract through `GET /workspaces` and `GET /sessions?workspace_id=…`.
2. **Reserve the budget before dispatch.** Check remaining time, iterations, token allowance and both API and GPU spend. Vibe Force currently sets `token_ceiling` to `0` (unlimited). Require an enforceable upper bound from Vibe or the provider before starting unattended work. Pause if cost is unknown or the next action could exceed a cap.
3. **Delegate one iteration.** Persist intent first. Use `POST /sessions` and `POST /chat` for a workspace-bound Code turn or Vibe plan. Respect plan and tool approvals. For multi-agent work use `POST /force`, follow `GET /force/{id}` and review `GET /force/{id}/diffs`. Applying selected workers through `POST /force/{id}/apply` is a separate decision. Save returned IDs and reconcile interrupted turns through `GET /sessions/{id}/runs` before retrying.
4. **Wait cheaply for cloud work.** Persist a submission key before calling `SubmitJob`. Save the provider job ID, next poll time and spend. In `waiting_async`, back off between `PollStatus`, `FetchLogs` and `FetchMetrics` calls without invoking an LLM. After a lost response, reconcile by key or escalate. Never blindly resubmit. On abort, call `CancelJob` and confirm the terminal state.
5. **Verify the exact result.** Match Vibe’s structured evidence to the required checks and candidate, or compare cloud metrics with the contract’s thresholds for that job. A Captain verdict or successful turn alone cannot complete a goal. If Vibe cannot supply a required check, add a sandboxed verification operation in Vibe. Record missing evidence as unresolved. Mark `completed` only when every required check passes.
6. **Preserve a known good state.** Save a verified workspace checkpoint through `POST /sessions/{id}/checkpoints`. The `snapshot_id` from `GET /workspaces/{id}/diff` identifies a review. Using it with `POST /workspaces/{id}/revert` discards changes back to HEAD. To undo one turn, use its pre-turn `turn_snapshot_id` with confirmation. For a saved checkpoint use `POST /sessions/{id}/checkpoints/{checkpoint_id}/restore`. Pause if the target is missing, unrelated edits appeared or approval is absent.
7. **Iterate or escalate.** Stop after three consecutive identical failures by default, a configured metric stall or an exhausted budget. Show the last passing checks, blocker, diff, spend and two or three next steps in Mission Control. If enabled, send Mammoth only a deduplicated event ID, goal reference, status and redacted summary. Keep logs and diffs local. Respect suppression and use desktop notifications when Mammoth is unavailable.

## Keep Vibe in every milestone

| PRD milestone | Integration check |
| --- | --- |
| M1 · Contracts and ledger | Reject missing checks or caps. Restart Go mid-iteration and recover the same goal, spend and pending action. Test read-only pairing and revocation with Vibe. |
| M2 · Bridge and verification | In a disposable Vibe workspace, fail a test, delegate a fix and verify the changed tree. Exercise refused approval, stale evidence, rollback, repeated failure and a cap too small for the next turn. |
| M3 · Mission Control | Pause, steer, resume and abort during a live run. Reconnect the event stream without duplicating work. Verify cancellation in Vibe. The reviewed router registers `POST /force/{id}/stop` but lacks the documented `POST /runs/{id}/stop`. |
| M4 · Cloud and Mammoth | Simulate a lost submission response, restart, recover one job and verify zero model calls while polling. Test cancellation, failed training and a passing retry. Repeat escalation with Mammoth absent, muted and available. |

For each change, record the revisions reviewed, what was reused, any work needed in a sibling repository and the checks actually run. Distinguish fixtures from live Vibe, Mammoth and cloud tests. Update the owning contract, consumers, tests and documentation together.
