# MistDorySite Development - setup design

Team name: **MistDorySite Development**. Role identifiers remain `mist_coordinator`, `mist_builder` and `mist_reviewer`.

Updated: 2026-12-17 (Asia/Saigon). Status: three project-local profiles discovered; named Builder/Reviewer manual implementation-review-fix-recheck cycle verified in TEAM-004. Parent Coordinator acts through explicit user/role instructions; no background automation is enabled. Older pending statements below describe earlier investigation stages; TASKS and HANDOFF contain current evidence.

## Scope and agreed direction

- Run on this Windows machine first, in `D:\MINH\github\mistdory site`.
- Resolve the active website using the procedure below. This directory contains internal team setup documentation, not website content.
- Follow root `AGENTS.md`: communicate with the user in Vietnamese; write technical notes and Git messages in English.
- The user wants to assess each role's scope, working methods and actual capability before enabling automation. No recurring work is enabled.
- Preferred team design: the user normally talks to Coordinator; Builder and Reviewer receive separate task contexts. Direct interaction with each role should also be possible if the selected runtime supports it.
- This is a desired architecture, not a verified capability of the installed VS Code integration. Separate chats alone do not establish automatic delegation or messaging.

## Roles

| Role | Responsibility | Initial operating boundary | Required output |
| --- | --- | --- | --- |
| Mist Builder | Implement requested code, bilingual UI, catalog and related script changes; update relevant documentation | Edit only task-related files, preserve unrelated work, run appropriate checks; no autonomous release actions | Change summary, affected files, validation evidence, limitations and review handoff |
| Mist Reviewer | Independently assess requirements, diff and behavior; check regressions and relevant security, privacy, licensing or compliance concerns | Read product source and run checks; initially do not fix product source; use authoritative sources when needed | Reproducible findings, locations, impact and priority, tested scope and untested areas |
| Mist Coordinator | Clarify outcome, divide work, track ownership and findings, route fixes and summarize evidence | Initially manage task records and status rather than product code; delegation depends on verified runtime tools | Task plan, acceptance criteria, open issues, next owner and accurate delivery state |

Reviewer findings are not security guarantees or legal certification. An absence of findings applies only to the checked scope.

## Working cycle

1. Coordinator records the request, baseline, scope and acceptance criteria.
2. Builder implements and validates a bounded change.
3. Reviewer checks the original requirements and a stable, identified diff independently.
4. Builder addresses findings; Reviewer rechecks as needed.
5. Coordinator reports evidence and outstanding decisions.

Only one role should edit a given product file at a time. All task handoffs should identify the relevant revision or working diff, checks performed, remaining issues and next owner. Do not assume separate sessions share conversation history.

Distinguish local implementation, tests passed, review completed, committed, pushed, deployed and live-verified states. Do not report a later state from evidence of an earlier one.

## Interaction options to verify

- One conversation switching roles: simple but weaker review independence.
- Three independent sessions: direct access to each role, but handoff is manual until orchestration is implemented.
- Coordinator with delegated agents: closest to the requested team, but verify creation, messaging, results and agent lifetime; child agents may not be directly openable as user-facing sessions.

Role instructions do not themselves enforce filesystem or tool permissions. Actual restrictions require runtime configuration.

## Initial evaluation and authorization

Use one bounded manual task to evaluate implementation, independent review and evidence-based coordination. Choose the task with the user after the runtime is working. Do not spawn agents solely to test this documentation.

No schedules, notification integrations, API keys, cloud runners or automatic commit/push/deploy permissions have been configured. The user subsequently authorized prioritizing persistent three-agent setup; project-local TOML definitions and operating records have been added. Future product changes and delivery actions require an applicable user request.

## Persistent setup

- Definitions: [Coordinator](../.codex/agents/mist_coordinator.toml), [Builder](../.codex/agents/mist_builder.toml), [Reviewer](../.codex/agents/mist_reviewer.toml).
- Startup, handoff protocol and compatibility limits: [WORKFLOW.md](WORKFLOW.md).
- Durable task state: [TASKS.md](TASKS.md).
- Keep the existing model and parent permissions. Reviewer read-only behavior is an instruction, not a dedicated sandbox.
- Use the working Codex sidebar. The separate VS Code Agents ChatGPT sign-in issue is unresolved and does not block preparing these project files.
- TEAM-004 records successful named Builder/Reviewer implementation, review, fix and recheck; this is historical manual-cycle evidence. No agent process or recurring runner has been started by this setup.

See [HANDOFF.md](HANDOFF.md) for current investigation evidence and restart steps.

## Active version resolution

Read the active website pointer in root `AGENTS.md`. Compare it with `VERSION_HISTORY.md` and current version directories, distinguishing legacy names from the unified version series. Report any mismatch and stop dependent product edits until resolved. Use the resolved version's `HANDOFF.md` and relevant `PROJECT_MAP.md` entry; do not hardcode a default version. The owner retained v0.1.9 on 2026-12-17.

## Owner decision - 2026-12-17

The owner selected semi-automatic coordination first, followed by scheduled operation. This authorizes scoped team setup and review, not unrelated product changes or release actions. Follow [WORKFLOW.md](WORKFLOW.md). No schedule is activated.

The owner selected checking new YouTube regular videos and Shorts as the first scheduled task, preparing local changes for owner review. Target schedule: 08:00 and 20:00 Asia/Ho_Chi_Minh on this Windows machine, accepting the requirement that it be on and connected. Owner must be able to pause and resume. No schedule is activated; runner preparation and verification precede activation approval. This choice does not authorize automatic commit, push or deployment.

The owner temporarily withdrew the automation chat command on 2026-12-17 because the runner is not operational. No automation control skill is registered. Retain the inactive runner preparation for future work; routine updates use the existing videos and sheets workflows.
