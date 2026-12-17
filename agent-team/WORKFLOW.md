# MistDorySite Development - operating guide

Updated: 2026-12-17 (Asia/Saigon).

## Entry point

Use the working Codex sidebar in the MistDory repository. Project agent definitions live in `.codex/agents/`. They inherit the current session's model and permissions; no model, credential or global configuration override is installed.

Start a fresh Codex conversation after adding definitions so discovery can occur. Ask the parent chat to act as Coordinator and read `.codex/agents/mist_coordinator.toml`, this guide and `TASKS.md`. A named agent picker or direct agent-session shortcut is not assumed.

Example startup prompt:

```text
Act as Mist Coordinator. Read AGENTS.md, .codex/agents/mist_coordinator.toml,
agent-team/WORKFLOW.md, agent-team/TASKS.md and agent-team/HANDOFF.md.
Check Git status and resume the next authorized task. Delegate implementation
to Mist Builder and independent review to Mist Reviewer using their project
definitions. Preserve unrelated changes. Report evidence and remaining work.
```

For direct role work, start another conversation and ask it to read the relevant TOML definition, root AGENTS.md, this guide and the specific task record. This explicitly supplies role instructions; it does not prove automatic named-profile discovery.

## Task cycle

1. Coordinator records the request, allowed paths, baseline HEAD and initial dirty paths, acceptance criteria, authorization, next owner and status in `TASKS.md`.
2. Builder works only on assigned paths. Capture a scoped diff or equivalent before/after evidence when the baseline is already dirty; HEAD alone cannot identify the task's changes.
3. Freeze affected files during review. Reviewer checks original requirements and the identified diff independently, returning findings and test limits without editing product files.
4. Builder fixes findings; Reviewer rechecks changed behavior. Coordinator records unresolved issues and actual delivery state.
5. Before stopping, save the next action and owner. Future sessions resume from files; prior agent processes and chat context are not durable task storage.

Use these status labels: `planned`, `in_progress`, `ready_for_review`, `changes_requested`, `reviewed`, `blocked`, `done`. Record delivery separately: local, committed SHA, pushed SHA, deployed SHA and live verification evidence. A blocked task needs the exact missing input or external condition.

Each handoff includes task ID, requirements, baseline and changed paths, evidence/commands/results, findings, untested scope, next action and owner. Never copy secrets into task records or logs.

## Operating limits

Coordinator owns records; Builder owns implementation; Reviewer owns findings. Reviewer read-only restrictions are behavioral, not an enforced independent sandbox. Parent-session permissions still apply to all agents.

Definitions are persistent instructions, not continuously running processes. No schedule, unattended runner, notification destination or publishing authorization is configured. Local unattended operation still requires a separately tested runner, machine availability, authentication and explicit scheduling/delivery decisions.

## Verification and compatibility

Three project TOML profiles have been prepared from the documented custom-agent schema. On 2026-11-25, the live `collaboration.spawn_agent` schema exposed `mist_coordinator`, `mist_builder` and `mist_reviewer` as supported `agent_type` values with matching descriptions. TEAM-004 then verified actual named Builder implementation, independent named Reviewer verification, returned results and continuations for fixes/rechecks. The parent adopted Coordinator instructions directly; no spawned Coordinator child was tested. No generic fallback was required. This is a verified manual operating cycle, not a background runner or standing release authorization.

When the runtime or session configuration changes, revalidate named-profile loading, fallback use, returned results and fix/recheck continuation on a bounded authorized task. TEAM-004 remains evidence of the successful historical manual cycle; it does not establish unattended operation in a new configuration.

Reference: [Codex subagents and custom agents](https://learn.chatgpt.com/docs/agent-configuration/subagents).

## Semi-automatic owner-control protocol (2026-12-17)

Resolve the active version through SETUP.md before product work. Coordinator records the owner's goal, scope, allowed paths, initial HEAD and dirty paths, acceptance criteria and permission decisions in the current task record. Read only relevant current records.

Assign explicit file ownership to Builder and freeze the affected diff before independent Reviewer checks original requirements. Preserve others' edits: only one writer per path. Builder and Reviewer do not spawn agents; no recursive teams. Coordinator routes scoped implementation, validation, fixes and rechecks without repeated approval. Stop dependent work for missing requirements, scope expansion or conflicting edits while continuing independent authorized work.

Before requesting delivery approval, present changed paths, an identified stable diff/revision, checks and results, independent findings and limitations, remaining decisions and next owner. Commit/push/deploy requires applicable authorization. Root `/wrap` already authorizes session-scoped delivery: honor it without asking again. Historical approvals are not standing permission for unrelated work. Distinguish implemented, validated, reviewed, committed, pushed, deployed and live-verified states.

For owner decisions, use interactive Vietnamese choices when supported. Keep the turn active until answered or explicitly cancelled/redirected, using interruptible waits of at most 60 seconds and concise updates during prolonged waits. Timeout, preselection and tool acceptance are not consent. Accept free-text answers, record decisions durably and do not re-ask answered questions.

## Scheduled phase - planned, inactive

No schedule or unattended runner is enabled. Obtain and record these owner decisions before activation:

- Exact task, sources, allowed paths, acceptance checks and no-update/blocked reporting.
- Cadence, start date, timezone and execution window.
- Read-only inspection versus local preparation; separate authorization for commit, push, deploy or notifications.
- Execution environment, supported runner, machine availability, authentication, output destination and pause/cancel method.

Verify a bounded authorized execution before claiming unattended capability. Prevent overlapping writers and stop on conflicting work. Missing access is blocked, not unchanged. Prepare reviewable results before owner delivery gates. Record actual outcomes and next owner; planned schedules are not active background work.

Prepared local controls: [automation/README.md](automation/README.md). The selected schedule is 08:00/20:00 Asia/Ho_Chi_Minh on the owner's Windows machine, with pause/resume. Scripts are inactive until explicit activation. The unattended phase prepares a local diff with one CLI agent; independent review remains in owner chat. No CLI sub-agent capability is assumed. Preparation parsed both scripts successfully, but the dry-run launch was blocked by the current PowerShell execution policy; no bypass or policy change was applied.

The automation chat command was temporarily withdrawn by the owner on 2026-12-17. Do not offer it as an available workflow. Runner preparation remains inactive; reintroducing a control skill requires verified readiness and an owner request.
