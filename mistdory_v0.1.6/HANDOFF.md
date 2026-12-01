# TEAM-008 session commands and bounded update recipes - 2026-12-01

Project commands are now persisted in root AGENTS.md: /resume (status), /wrap (handoff and scoped delivery), /videos (local YouTube update), /sheets (local Google Sheets reconciliation). Four repository skills in .agents/skills expose the workflows with Codex UI metadata. The current session's skill catalog discovered all four; this /wrap invocation exercises the wrap entrypoint. Actual visual slash-menu suggestions have not been inspected. Codex users can select $resume/$wrap/$videos/$sheets; built-in /resume may mean conversation history.

Routine updates route through tasks/UPDATE_VIDEOS.md and tasks/UPDATE_SHEETS.md, linked from PROJECT_MAP and scripts/README. Read only affected source tabs/records and necessary dependencies. Existing importer behavior is unchanged. No additional video refresh or Sheet reconciliation was run for this documentation/configuration task. No website runtime or catalog data changed. Validation is limited to file structure, local links, skill metadata and scoped diffs; prior application test results below are historical.

This wrap saves and pushes the session configuration and handoffs only. Next owner: Coordinator, using /resume. Remaining application scope is unchanged from TEAM-007. Preserve unrelated root/legacy/v0.1.5 work. Check current Git/Pages state before claiming delivery; this documentation change can trigger the existing Pages workflow. No schedule or unattended runner was added.

Earlier checkpoints follow.
# TEAM-007 content synchronization - 2026-12-01

Active source remains v0.1.6. Latest owner updates are implemented and independently reviewed: public catalogs 47 PoE 1 / 56 PoE 2; nine PoE 1 build snapshots including the new starter, updated Gladiator PoB/warnings and repaired Sheet row links; four verified CWS crafting walkthroughs (Ring, Boots, Gloves, Helmet), with Ravage Bomb still pending; PoE 2 Builds/current source panels now point to workbook tab 0.5.5 and its strategy/regex/filter sources. Original titles, exact regex and experimental warnings are preserved. No crafting steps or game-mechanics guarantees were invented.

Builder: 61/61 scoped offline tests and 99/99 Guides/Crafting Chrome assertions. Independent Reviewer: 79/79 full offline tests, 12/12 PoE 2 EN/VN Chrome checks, current catalog verification and six-page packaging; no actionable findings. Frozen 13 product files stayed stable. Playback, mechanics and private Sheet history were not verified. See TEAM-007 in agent-team/TASKS.md for evidence and delivery.

Prior release delivery is now confirmed: origin/main b5a896e matched local baseline; Pages run 45564539281 and its deploy job succeeded, and public Home showed v0.1.6. Current synchronization was pushed and deployed as application commit 95f69d6; see the TEAM-007 delivery receipt below. Preserve unrelated dirty v0.1.5/root paths. Remaining content: Ravage Bomb crafting, avatar/WIP, PoE 2 roadmap; counter cleanup confirmation and three historical Shorts browser expectations remain open. No recurring sync runner was added.

Earlier sections below are historical checkpoints.
# MistDory v0.1.6 - release resume pack

Updated: 2026-11-25 (Asia/Saigon). Active source: `mistdory_v0.1.6/`.

## Resume after a crash

Read root AGENTS.md, this file, then agent-team/HANDOFF.md and TASKS.md. Inspect Git status and fetch before reporting remote delivery. Prior agents and temporary evidence paths may no longer exist; persisted records and committed source are the durable state.

This release gathers the recovered working session: refreshed public catalogs (42 PoE 1 / 56 PoE 2), separate Shorts filtering (3 Shorts per game), source-derived Guides, dedicated Crafting placeholders, five-section sticky guide navigation and CWS parent/child build routes. Original titles and source data are preserved. v0.1.5 remains an untouched local recovery source; unrelated root deletions, archives and legacy folders remain outside the release commit.

## Team and ownership

Team: MistDorySite Development. Coordinator owns scope, task register, handoffs and delivery; Builder owns assigned implementation; independent Reviewer checks frozen changes and returns findings. Profiles: `.codex/agents/`; operating instructions: agent-team/WORKFLOW.md. Named Builder/Reviewer implementation and fix/recheck cycles were verified in TEAM-004/005. A new session must start new agents; old agent IDs are historical evidence. No recurring runner, schedule or notification channel exists.

TEAM-006 authorizes this release, commit and push. Earlier local-only restrictions in TEAM-004/005 describe those tasks at the time; they do not override this release authorization. No standing permission for future unrelated publishing is implied.

## Verification and delivery

TEAM-004/005 were independently reviewed before the crash. TEAM-005 recorded 55/55 scoped tests, 91/91 Chrome assertions and 9/9 additional history/dock checks. Release migration passed 79/79 offline tests, stored catalog validation, refresh self-test and six-page runtime packaging. On this Windows sandbox, tests used Code.exe --test --test-isolation=none after default process isolation returned EPERM. Independent migration review is recorded in TEAM-006. Read its latest delivery entry for commit/push/deployment evidence; do not infer deployment from a successful commit or push.

The full language browser suite previously returned 86/89 with three baseline Shorts expectation mismatches, reproduced on the baseline. A complete green browser suite is not claimed. Game mechanics, external planner/trade behavior, YouTube playback, farm economics and broad accessibility/performance remain outside verified scope.

GitHub Pages workflow targets v0.1.6, runs offline tests and catalog validation, then packages six HTML pages and runtime assets only. Counter Worker/D1 endpoint and cumulative total remain shared and unchanged. Never reset the count. Node is absent from PATH on this machine; use the installed VS Code Code.exe with ELECTRON_RUN_AS_NODE=1 as documented in PROJECT_MAP.md.

## Next owner and work

1. Coordinator: verify the release push and Pages workflow result; report the actual deployed SHA separately. Check current remote state, not an old tracking ref.
2. Coordinator: confirm whether local preview port8003 survived the crash and what source it serves before reusing it. Old preview was rooted in v0.1.5; release source is v0.1.6. Do not assume old PIDs remain valid or stop unrelated processes.
3. Owner supplies Crafting walkthrough videos, avatar/WIP details and PoE 2 roadmap. Keep placeholders until supplied.
4. Confirm the Cloudflare hourly cleanup trigger `0 * * * *`; counting works without confirmation, expired hash cleanup remains unconfirmed.
5. A future bounded task may reconcile the three Shorts browser expectations; preserve honest baseline reporting meanwhile.
6. Scheduling/automation requires a separately authorized tested runner and agreed schedule/report destination. Definitions alone do not execute daily.

Use PROJECT_MAP.md for targeted navigation, STATUS.md for detailed prior work and CHANGELOG.md for history. Prior session detail remains in ../mistdory_v0.1.5/HANDOFF.md and agent-team/TASKS.md; historical statements there are not current delivery status.

## TEAM-006 delivery receipt - 2026-11-25

Release commit: `c8569d638b346c20a17de05e7df6526828a903cb` (`feat(release): consolidate recovered session into v0.1.6 with team handoff`). Push to origin/main succeeded (d26d8b4 -> c8569d6). Independent migration review found no actionable issues; 79/79 offline tests, catalog validation, self-test and six-page packaging passed.

GitHub Pages run for that release: https://github.com/mphCat/MistDory-PoE/actions/runs/45564457407 . Public API returned in_progress at the last check; no deployment success or live-browser verification is claimed in this receipt. This documentation checkpoint follows the application commit and may trigger another Pages run. Next Coordinator verifies the newest run/SHA and live version label before claiming publication.

Release work is complete for the requested version creation, commit and push. Remaining local changes under v0.1.5 and legacy root paths are preserved recovery/unrelated work, deliberately excluded from release commits. Do not stage or restore them implicitly. Future sessions start with root AGENTS.md, active HANDOFF.md and team HANDOFF/TASKS; agents must be started anew.

## TEAM-007 delivery receipt - 2026-12-01

Application commit 95f69d60c56fab05fc605f81825bf9947f3da09e was committed and pushed to origin/main. Pages run https://github.com/mphCat/MistDory-PoE/actions/runs/46585247907 completed success for this exact SHA. Public JSON checks at https://mphcat.github.io/MistDory-PoE/ confirmed 47/56 videos, 9 PoE1 build snapshots, 4 verified crafting walkthroughs and workbook inspectedAt 2026-12-01. No production playback/full browser verification is claimed. Local preview PID 26644 at 127.0.0.1:8007 served v0.1.6 during review; verify process/source before reuse. No recurring automation was added. Unrelated dirty historical work remains untouched.
