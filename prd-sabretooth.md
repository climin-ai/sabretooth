# PRD — Project Sabretooth

**Product:** Project Sabretooth (codename) — Persistent, goal-driven "Loop Engineer" agent that continuously executes, verifies, and iterates until a developer's goal is achieved\
**Factory Platform:** Mothership Vibe ([climin-ai/mothership-vibe](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fclimin-ai%2Fmothership-vibe)) — Linux desktop Software & AI Factory\
**Companion Sibling:** Project Mammoth (ambient, proactive multimodal companion)\
**Repository:** Standalone repository (separate folder and repo; integrates with Mothership Vibe from Day 0)\
**Status:** v0.1 — MVP Product Requirements Document\
**Owner:** Climin AI · **Last updated:** 2026-12-26

## 1. Problem Statement

Developers building complex software, custom coding agents, bots, and cloud-trained AI models face a persistent execution gap:

1. **Prompt-driven coding agents** (Codex, Claude Code, OpenCode, Mothership Vibe) stop as soon as a single turn or Force run finishes. The developer still has to act as the outer loop—checking tests, reading training logs, diagnosing regressions, re-prompting, and babysitting multi-hour workflows.
2. **Ambient/proactive companions** (like Project Mammoth) are designed to observe and guide without a fixed goal, not to grind autonomously through 30+ engineering iterations or wait on multi-hour cloud GPU jobs.
3. **Ad-hoc bash/cron scripts** retry blindly without reasoning, have no structured memory of what failed, lack verification gates, and can burn unbounded API or cloud compute budgets.

Developers need a **persistent, goal-driven Loop Engineer** that:

* accepts a concrete engineering or AI goal with **machine-checkable done criteria** and hard resource budgets,
* runs a **durable, resumable autonomous loop** that plans, delegates execution to **Mothership Vibe**, monitors long-running cloud jobs, verifies outputs, and iterates on failures until the goal passes,
* turns Mothership Vibe into a true **Software Factory and AI Factory** capable of building coding agents, bots, and cloud-trained AI models end to end, and
* enforces strict circuit breakers so an autonomous loop never spins infinitely, breaks a repo unrecoverably, or blows past spend limits.

**Project Sabretooth** is that persistent Loop Engineer: built in its own standalone repository, engineered from Day 0 to drive Mothership Vibe's workspaces, sandboxed tools, and Force runtime until declared goals are verified complete.

## 2. Target Users & Personas

### Persona 1 — The Solo Founder Building an AI / Software Factory (Primary v0.1 User)

* Uses Mothership Vibe daily to ship products, custom coding agents, automation bots, and AI workflows.
* Wants to hand off a multi-step engineering goal (e.g., *"Build and verify a Discord/Telegram support bot using our Vibe template until integration tests pass"*) and let Sabretooth drive the build-test-fix loop overnight or in the background.
* Cares about: deterministic verification gates, crash-proof resumability, strict token and cloud spend caps, and full visibility into every iteration.

### Persona 2 — The Applied AI Engineer Training & Evaluating Models on Cloud

* Iterates on datasets, fine-tuning configs, training scripts, and evaluation benchmarks on cloud GPU providers.
* Wants an agent that submits a cloud training run, sleeps cheaply while polling metrics/logs, catches OOMs or diverging loss curves, edits the config via Mothership Vibe, and relaunches until the target eval metric is met.
* Cares about: durable async job polling, GPU budget ceilings, reproducible experiment logs, and clean handoff when human judgment is needed.

### Persona 3 — The Spec-Driven Maintainer

* Maintains roadmaps (`PLAN.md`) and multi-repo architectures; wants an outer-loop engineer that sequences slices across Mothership Vibe's Force runtime, verifies each slice against tests and safety checks, and prepares clean, review-ready diffs or PRs.

## 3. Goals & Non-Goals

### Goals (v0.1 MVP)

* **G1 — Goal-driven, not ambient:** Every Sabretooth run starts from an explicit **Goal Contract** (objective, target workspace, machine-checkable verification criteria, and budget caps). No ambient camera/mic observation.
* **G2 — Continuous, resumable loop engine:** Runs a durable SQLite-backed state machine (`planning → executing → waiting_async → verifying → iterating → completed | paused | escalated`) that survives app restarts, network blips, and system reboots.
* **G3 — Day-0 Mothership Vibe Factory integration:** Drives Mothership Vibe over its authenticated loopback API to run single-agent sessions, Vibe Mode plans, and multi-agent Force runs—inheriting Vibe's folder jail, bubblewrap/Landlock sandbox, and per-turn git snapshots.
* **G4 — AI Factory & cloud training orchestration:** Supports long-horizon asynchronous jobs (cloud model training, fine-tuning, evals, bot deployments) via durable polling adapters with automatic log inspection and config iteration.
* **G5 — Verification-gated completion:** Sabretooth never declares a goal complete based on LLM self-assertion; completion requires passing explicit deterministic checks (tests, builds, eval thresholds, or health checks).
* **G6 — Hard circuit breakers:** Enforces per-goal token/API budgets, cloud GPU spend caps, max iterations, wall-clock limits, and a progress-stall detector that pauses and escalates instead of looping forever.
* **G7 — Clean Mission Control visibility:** Provides a clear dashboard showing active goals, current loop stage, iteration history, diffs/metrics, spend meters, and instant Pause / Steer / Abort controls.

### Non-Goals (v0.1 MVP)

* Proactive, goal-less ambient watching via webcam or microphone (owned by Project Mammoth).
* Re-implementing file editors, git worktree management, or command sandboxing inside Sabretooth (delegated to Mothership Vibe).
* Unbounded autonomous cloud spending or unapproved production deployments without explicit budget and policy gates.
* Multi-user hosted SaaS orchestration or team RBAC (single-user local-first Linux desktop architecture first).

## 4. Locked Architecture & Day-0 Mothership Vibe Factory Loop

Project Sabretooth lives in its **own standalone repository and folder** with its own `PRD.md`, `ARCHITECTURE.md`, `PLAN.md`, and XDG state directories (`~/.local/share/project-sabretooth`, `~/.config/project-sabretooth`), while matching Mothership Vibe's polyglot language boundaries and security posture.

| Layer | Locked v0.1 Choice | Responsibility |
| :--- | :--- | :--- |
| **Desktop / Mission Control Shell** | **Tauri 2 (Rust)** (or headless CLI + local web UI sharing the same Go API) | Native desktop shell, sidecar supervision, OS keyring master key, desktop notifications on goal completion or escalation. No business logic. |
| **Mission Control UI** | **React 19 + Vite + Tailwind + TypeScript** | Goal creator, live loop timeline, iteration logs, metric/loss charts, budget gauges, and Pause / Steer / Resume controls. Talks only to Go on loopback. |
| **Shared Contracts** | **Zod schemas (`packages/shared`)** | Single source of truth for Goal Contracts, loop states, verification check specs, cloud job statuses, and Vibe Factory Bridge payloads. |
| **Loop Engine & State Ledger** | **Go sidecar (`modernc.org/sqlite`, WAL + FTS5)** | Sole SQLite writer, durable loop state machine, verification runner, circuit-breaker enforcer, Mothership Vibe loopback client, and cloud training job poller. |
| **Factory Execution Layer** | **Mothership Vibe Loopback API (`/api/v1/*`)** | Executes all code edits, workspace commands, Force multi-agent runs, git snapshots, and future Vibe AI-Factory workspaces (coding agents, bots, model training templates). |

### Day-0 Integration Loop with Mothership Vibe (and Optional Mammoth Handoff)

1. **Delegated Execution (Sabretooth to Mothership Vibe):** For every coding, agent-building, or bot-scaffolding step, Sabretooth dispatches structured tasks to Mothership Vibe (`/api/v1/workspaces`, `/api/v1/sessions`, `/api/v1/chat`, `/api/v1/force`) and reads back snapshot-bound diffs and verdicts (`/api/v1/workspaces/{id}/diff`, `/api/v1/force/{id}`). All code changes remain protected by Vibe's sandbox and revertible via Vibe's git snapshots.
2. **Cloud Runner Loop (Sabretooth + Vibe AI Factory):** When a goal involves creating and training an AI model on cloud, Sabretooth uses Vibe to generate/update training scripts, dataset pipelines, and configs, submits the job through a pluggable cloud runner adapter, polls status/metrics durably in Go, evaluates results against the Goal Contract, and loops back into Vibe if tuning or bug fixes are needed.
3. **Optional Escalation Bridge to Project Mammoth:** When Sabretooth hits a circuit breaker, needs a human decision, or completes a multi-hour goal, it can emit a structured escalation event over loopback so Project Mammoth (if running) delivers a timely spoken or ambient nudge during the developer's next natural pause.

## 5. Core Features (v0.1 MVP)

### A. Goal Contracts & Machine-Checkable Exit Criteria

* **A1. Structured Goal Spec:** Every run is defined by a versioned contract containing:
  * `objective`: Plain-language engineering or AI goal.
  * `factory_type`: `software_feature` | `coding_agent` | `bot` | `cloud_model_training`.
  * `workspace_id`: Target Mothership Vibe workspace (or new factory workspace template).
  * `verify_checks`: One or more deterministic exit gates (command exit code, test suite pass, lint/typecheck clean, model eval metric threshold, HTTP health check).
  * `budgets`: Max iterations, max wall-clock time, max LLM token/dollar spend, and max cloud GPU spend.
* **A2. Goal templates:** Starter Goal Contract templates for building a coding agent on Mothership Vibe, scaffolding and verifying a bot, and launching a cloud fine-tuning/training loop.

### B. Durable Continuous Loop Engine (Go + SQLite Ledger)

* **B1. Explicit state machine:** Tracks every goal through persisted transitions: `queued → planning → executing → waiting_async → verifying → iterating → completed | paused | escalated | aborted`.
* **B2. Full checkpointing:** Every iteration writes its plan delta, Vibe session/Force run ID, git snapshot hash, verification output, cloud job ID, and cumulative spend to SQLite (`sabretooth_goals`, `sabretooth_iterations`, `sabretooth_jobs`, `sabretooth_checks`).
* **B3. Crash & reboot recovery:** On startup, Go inspects any goal in an active state (`executing`, `waiting_async`, `verifying`) and resumes cleanly from the last verified checkpoint without duplicating already-submitted cloud jobs.

### C. Day-0 Mothership Vibe Factory Delegation

* **C1. Vibe loopback client:** Authenticates against the local Mothership Vibe server (`127.0.0.1`) and supports both single-agent sessions (for tight fix iterations) and Force runs (for multi-file feature or agent-creation phases).
* **C2. Snapshot-safe rollback:** If an iteration regresses previously passing tests or breaks the build, Sabretooth can instruct Mothership Vibe to revert to the last green snapshot and try an alternative approach.

### D. Cloud Model Training & Long-Job Polling

* **D1. Pluggable runner interface:** Defines a clean Go adapter contract (`SubmitJob`, `PollStatus`, `FetchLogs`, `FetchMetrics`, `CancelJob`) for cloud GPU/training providers configured via encrypted keys in the OS keyring.
* **D2. Cheap async waiting:** While a cloud training or evaluation job is running (`waiting_async`), Sabretooth consumes zero LLM tokens—polling status and metrics on a backoff schedule and waking the reasoning planner only when the job finishes, fails, or triggers an early-stopping anomaly (e.g., NaN loss or OOM).

### E. Verification Gate & Progress-Stall Detection

* **E1. Deterministic verification:** After every execution cycle, Sabretooth runs the contract's `verify_checks` (via Vibe's sandboxed execution or cloud eval outputs) and records structured pass/fail evidence.
* **E2. Stall & doom-loop detector:** Tracks failure signatures and metric deltas across iterations. If the same error fingerprint repeats $N$ consecutive times (default 3) or training metrics fail to improve across $K$ runs, Sabretooth trips the stall breaker instead of burning budget.

### F. Hard Circuit Breakers & Escalation

* **F1. Hard budget ceilings:** Automatically pauses execution before exceeding configured LLM spend, cloud GPU spend, iteration count, or wall-clock limits.
* **F2. Actionable escalation packet:** When paused or escalated, Sabretooth generates a compact summary containing: what succeeded, what is currently blocking progress, last git snapshot/diff, relevant logs/metrics, and 2–3 concrete options for the developer to steer and resume.

### G. Mission Control UI

* **G1. Live loop view:** Shows active goals, current state badge, step-by-step iteration timeline, pass/fail check badges, and cloud training metric progression.
* **G2. Human-in-the-loop steering:** One-click `Pause`, `Resume`, `Steer` (inject new guidance mid-loop without restarting the goal), and `Abort` (including cancelling active cloud jobs).

## 6. Key End-to-End User Flows

### Flow 1 — Building a Custom Bot / Coding Agent via Mothership Vibe

1. Developer creates a Goal Contract: *"Build a custom PR-triage coding agent on Mothership Vibe's template; done when unit tests, lint, and dry-run smoke test pass; budget cap \$5 and 12 iterations."*
2. Sabretooth decomposes the goal into milestones, kicks off a Mothership Vibe Force run for the initial scaffold, and runs the Verify Gate.
3. Integration tests fail on webhook signature verification. Sabretooth captures the failure trace, sends a targeted fix turn to Vibe, re-verifies, and repeats until all checks turn green—then pauses with a review-ready diff and summary.

### Flow 2 — Autonomous Cloud AI Model Training Loop

1. Developer submits a `cloud_model_training` Goal Contract with target dataset repo, base model config, eval accuracy/loss target, and a hard cloud GPU cap.
2. Sabretooth uses Mothership Vibe to validate and prepare the training script, submits the cloud run, and enters `waiting_async` (zero LLM burn while polling).
3. Run 1 hits a CUDA OOM at step 40. Sabretooth inspects the tail logs, delegates a batch-size/gradient-accumulation adjustment to Vibe, resubmits Run 2, verifies eval metrics cross the target threshold, and marks the goal `completed`.

### Flow 3 — Circuit Breaker & Escalation

1. During an overnight loop, a third-party API dependency returns a breaking auth error 3 iterations in a row.
2. Sabretooth's stall detector halts the loop cleanly, preserves the last green Vibe snapshot, logs an escalation packet, and sends a desktop notification (or forwards an event to Project Mammoth if active).

## 7. Security, Safety & Governance Invariants

* **Local-first state:** Goal ledgers, iteration histories, and metrics live strictly in local SQLite under XDG directories.
* **Zero direct unscoped mutation:** Sabretooth delegates code edits and local shell commands through Mothership Vibe's permission ruleset, folder jail, and bubblewrap/Landlock sandbox.
* **Secrets isolation:** Provider and cloud runner keys are encrypted at rest (AES-256-GCM) with a master key in the OS keyring and never exposed to TypeScript.
* **Loopback enforcement:** All Sabretooth HTTP/SSE endpoints bind to `127.0.0.1` with exact `Host` validation and per-launch timing-safe bearer tokens.
* **Mandatory spend ceilings:** No cloud training or autonomous loop can start without explicit iteration, wall-clock, and budget caps in its Goal Contract.

## 8. v0.1 Delivery Milestones

| Milestone | Scope | Exit Criteria (Definition of Done) |
| :--- | :--- | :--- |
| **M1 — Repo Scaffold, Goal Contracts & SQLite Ledger** | Standalone repo setup (`packages/shared`, `apps/server-go`, `apps/web`, `apps/desktop`), Zod Goal Contract schemas, SQLite migrations (`goals`, `iterations`, `jobs`, `checks`), and core Go state machine. | Goals can be created, checkpointed, paused, resumed, and recovered across a Go process restart with unit-tested state transitions. |
| **M2 — Day-0 Mothership Vibe Bridge & Verify Gate** | Authenticated Go client for Mothership Vibe (`/api/v1/workspaces`, `/sessions`, `/chat`, `/force`, `/diff`, `/revert`), deterministic verification runner, and stall/budget circuit breakers. | Sabretooth autonomously drives a real Mothership Vibe workspace through a multi-iteration build-test-fix loop until tests pass, and halts cleanly on a simulated doom loop. |
| **M3 — Mission Control UI & Steering Controls** | React Mission Control UI displaying active goals, live SSE iteration feed, check results, budget meters, and Pause / Steer / Resume / Abort controls. | Developer can launch, observe, steer mid-loop, and abort a live goal from the desktop UI without touching CLI logs. |
| **M4 — Cloud Model Training Adapter & Factory Templates** | Pluggable Go cloud runner adapter (`SubmitJob`, `PollStatus`, `FetchLogs`, `CancelJob`), `waiting_async` polling loop, starter templates for coding agents/bots/model training, and optional Mammoth escalation webhook. | End-to-end dry-run/live cloud training loop submits a job, polls cheaply, recovers from a simulated config failure via Vibe, and completes when target eval metrics pass. |

## 9. Climin AI Gateway Pricing, Token-Only Policy & BYO GPU (Locked v1.0 · 2026-12-26)

Separate from standard Climin coding-hour plans (`Lite $12 – Max $99/mo`, untouched). **Sabretooth is token-only:** users bring their own cloud GPU key separately inside **Mothership Vibe** (zero managed GPU billing on Climin Gateway). `waiting_async` polling burns **$0** LLM tokens.

| Plan | Price (USD) | Compute Pool | Weekly Cap | Includes |
| :--- | ---: | ---: | ---: | :--- |
| **Sabretooth Loop** | **\$29 / mo** | 16,300 credits | 4,075 / wk | Targeted build-test-fix loops · BYO GPU · scoped `clm_live_` Bot API key (ZDR) |
| **Sabretooth Factory** | **\$79 / mo** | 44,300 credits | 11,075 / wk | Overnight loops + Force bursts + Boost `climin/code-reasoning` · BYO GPU |
| **Vibe Bots Starter Bundle** | **\$39 / mo** | 13,200 Sabretooth + 8,700 Mammoth | Isolated | Saves \$9/mo · separate sub-buckets |
| **Vibe Bots Factory Bundle** | **\$109 / mo** | 37,700 Sabretooth + 23,400 Mammoth | Isolated | Saves \$19/mo · Boost reasoning + Boost voice |
| **Bot Top-Up Pack** | **\$20 one-time** | 11,200 credits | 60-day expiry | Finish overnight loops without auto-overage |

Canonical spec: `Climin AI/docs/business/04-vibe-bots-pricing-v1.0.md`.

### Vibe Host Infrastructure (`BOT-15`–`BOT-18`)
- **API Key Wiring:** Scoped `clm_live_` Sabretooth key lives encrypted in **Mothership Vibe → Settings → Bots & API Keys** (OS keyring + AES-256-GCM in Go); paired Sabretooth calls models via Vibe Go's scoped proxy (standalone OS-keyring fallback when Vibe is absent).
- **BYO Cloud GPU Key Vault:** Managed inside **Mothership Vibe → Settings → Bots → Cloud GPU Keys (BYO)** as opaque `gpu_runner_id` aliases with mandatory spend/runtime ceilings. Sabretooth never receives raw GPU keys, and Climin Gateway bills **zero** managed GPU compute.
- **On / Off Controls:** Independent **Off / Standby / Paused / Active** switch in Vibe Settings & Cockpit (defaults **Off**). Turning Off halts new dispatches, warns on live `waiting_async` cloud jobs, preserves SQLite checkpoints, and never affects Mammoth.
- **Meters & Top-Ups:** Vibe surfaces loop credit balance, `$0` polling indicator, 25%/week pacing countdown, **Boost Reasoning** toggle (`Sabretooth Factory`), and clean `429` pause state with optional `$20` Top-Up link (zero auto-overage).