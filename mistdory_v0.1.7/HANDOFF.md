# TEAM-010 - approved inline game layout (2026-12-02)

Owner reviewed the local preview, approved the result and invoked $wrap on 2026-12-02. The earlier preview HOLD is satisfied; this request authorizes scoped commit/push and actual Pages verification. Active version remains v0.1.7.

Home and Videos now show only the selected game's status. Home places it after the hero; the PoE2 card contains release date/countdown and expandable Army/Strongholds/Commanders. The separate header hub item is removed. Existing poe2.html URLs safely redirect to Home inline sections, retaining supported language/topic links. Source game info, catalogs, Guides data, clock semantics and counter bytes remain unchanged.

Independent review: no actionable findings; 85/85 offline, 90/90 Chrome, seven-page packaging and 15/15 frozen file hashes passed. Owner saw preview at http://127.0.0.1:8017/?game=poe2&lang=vi#game-status. Preview listener PID46344 was the owned server; verify identity/source before reuse. See agent-team/TASKS.md TEAM-010 for final commit/push/Pages receipt and temporary screenshots. No new source refresh, playback or production-browser audit is claimed.

TEAM-010 delivery complete: application fa85eb2ba325c3e4bbbebb310aff915b60a5c05f committed/pushed and deployed in successful Pages run46788077197. Public Home has v0.1.7, no separate hub nav and the selected-game host; public game-info.js, poe2-redirect.js and game-info.css match reviewed source bytes. HTTP/source publication is verified; no new production-browser/playback audit is claimed. A documentation receipt follows. Next owner: Coordinator for future requested work through /resume. Older TEAM-009 release details below are historical.
# MistDory v0.1.7 - resume pack

Updated: 2026-12-01 (Asia/Saigon). Active source: `mistdory_v0.1.7/`.

## Current task

TEAM-009 creates v0.1.7 from v0.1.6 and adds source-backed game status, a PoE 2 1.0 release banner/countdown and an Army/Strongholds/Commanders hub. Coordinator owns records and delivery; named Builder implements; named Reviewer independently verifies frozen files. Status: complete for implementation, independent review, push and verified Pages publication; see the TEAM-009 delivery receipt below. See `../agent-team/TASKS.md` for current evidence.

## Resume efficiently

Use `/resume` or the `$resume` skill; read root AGENTS.md, this pack, latest team handoff/task entries and current Git state. Use PROJECT_MAP.md for only the affected feature. `/videos` and `/sheets` are local update workflows with task recipes; `/wrap` saves handoff and performs scoped commit/push and actual delivery checks. Skill wrappers under `../.agents/skills/` resolve the active version from root AGENTS.md. They were discovered in the prior session; visual editor-menu behavior was not independently inspected.

## Scope and source contracts

- Game information is separate from owner video catalogs and personal League Start plans. The game-info snapshot records current patch/expansion, coexisting leagues/events, upcoming release precision/timezone and linked sources. PoEDB/PoE2DB are default references alongside GGG original announcements.
- The PoE 2 1.0 date is announced for December 11, 2026 PST. Do not infer an official launch hour from a third-party countdown. Date-only countdowns use announced-zone calendar days and disclose the missing hour. A clock reaching zero never proves servers are live.
- Army/Strongholds/Commanders are summaries of announced/referenced content, not Mist-tested guides. Distinguish original GGG statements, database/reveal summaries and secondhand predictions. No owner Copium or roadmap was invented.
- Existing catalog snapshot: 47 PoE 1 / 56 PoE 2. Existing PoE 1 source guides: nine build snapshots and four verified CWS crafting walkthroughs; Ravage Bomb remains pending. TEAM-009 does not request a new YouTube/Sheet refresh or reset the shared cumulative view counter.

## Verification and delivery

Fresh v0.1.7 results: Builder 84/84 full offline tests, 118/118 new feature Chrome assertions and 99/99 existing Guides/Crafting assertions; independent Reviewer 84/84 offline and 118/118 feature Chrome, current 47/56 catalog validation and seven-page packaging. Reviewer found no actionable issues; 103/103 frozen files stayed stable. Catalogs, Guides snapshot and counter bytes match v0.1.6. Timezone boundaries, date-only/exact clock states, expiry, background resume, source labels, EN/VN, realm precedence, deep links, failure/retry and desktop/mobile clearance were checked. Playback, keynote timestamps, game mechanics and production browser behavior were not verified. See TEAM-009 for temporary evidence paths; they may expire.

Prior delivered application/content and workflow configuration were pushed and deployed; last baseline main is c3bfe39491e7e4ba697429787b61a4c1b0ec5ab9. Fresh pre-task ls-remote matched. Previous Pages run 46589791854 succeeded for 65d9b96; following team-only receipt c3bfe39 did not trigger Pages. Verify the new pushed and deployed SHA separately for this release.

On this Windows host Node is absent from PATH; use installed VS Code Code.exe with ELECTRON_RUN_AS_NODE=1 from the OS temporary directory, as documented in PROJECT_MAP. Browser/network/Git writes may require the normal sandbox approval mechanism. Old PIDs and temporary evidence paths can expire; verify server source before reusing it.

## Preserved work and next owner

v0.1.6 is the historical source copy. The current session's source-policy note in its PROJECT_MAP was already dirty before migration. Unrelated root legacy deletions, v0.1.5 recovery edits and untracked archives remain outside release scope; never stage, restore or delete them implicitly. Stage only explicitly intended paths.

Next owner: Coordinator resumes future requested maintenance using PROJECT_MAP and tasks/UPDATE_GAME_INFO.md. Final delivery receipt belongs in agent-team/TASKS.md TEAM-009 and the current team handoff. Remaining owner content includes actual PoE 2 roadmap/Copium, Ravage Bomb crafting and avatar/WIP. Historical three Shorts browser expectations and Cloudflare cleanup-trigger confirmation remain open. No recurring runner, schedule, continuous scraping or new host was added.
## TEAM-009 delivery receipt - 2026-12-01

Application commit: a28efc1ad492afec304c850840a07446cfef6621. Push to origin/main succeeded and fresh ls-remote matched. Pages run https://github.com/mphCat/MistDory-PoE/actions/runs/46621110726 completed success for this exact SHA. Public Home and poe2.html showed v0.1.7; game-info.json returned patches 3.30/0.5.5, release date2026-12-11 with date precision and army/strongholds/commanders. The new renderer, utilities and CSS returned HTTP200. This verifies HTTP publication, not production browser execution, gameplay, video playback or an exact server launch hour. A documentation-only receipt checkpoint follows this application commit.

Implementation/review/release is complete. Next owner: Coordinator for future requested content maintenance using /resume and tasks/UPDATE_GAME_INFO.md. Existing owner roadmap/Copium gaps and unrelated dirty historical work remain as recorded above.