# Project language conventions

- Communicate with the user in Vietnamese, including progress updates and final responses.
- Use English for Git commit messages and GitHub-facing descriptions, documentation, and project notes.
- Preserve original YouTube video titles and functional multilingual search data or test fixtures.
- The v0.1.12 website supports English and Vietnamese user interfaces; keep technical documentation and Git messages in English. Localized interface text is an intended exception to the documentation convention.

## Active website

- The public repository's default branch is `overview`, a README-only visitor landing page. Website source, version history and Pages deployment remain on `main`; use `main` for project maintenance and session delivery. Update the `overview` README separately when needed.
- On every resume, verify the latest project version against `VERSION_HISTORY.md`, current version directories and the active pointer below. Distinguish legacy folder names from the unified version series; report any mismatch before product edits.
- The active website is `mistdory_v0.1.12/`. Start implementation searches there unless the user names another version or requests a comparison.
- Earlier version folders, archives and legacy root website files are historical references. Do not scan them for routine changes to the active website.
- Preserve existing work outside the requested scope. When a commit is requested, stage the intended paths explicitly.
- Preserve the cumulative website view total across every version upgrade. Reuse the existing view-counter endpoint and persistent D1 database; never reset the total or create a version-specific counter. Pages deployment must remain independent of counter storage. If the service must migrate, preserve and verify its existing total before switching.

## Game information sources

- Use [PoEDB](https://poedb.tw/us/) for PoE 1 and [PoE2DB](https://poe2db.tw/us/) for PoE 2 as the default game-information references alongside official GGG announcements, patch notes and recordings. Follow topic-specific pages rather than scanning entire databases. Owner Sheets/YouTube remain the sources for Mist's own builds, experiments and walkthroughs.
- Use the database homepages and league/version pages to research current game status and upcoming-release banners. Store current patch, expansion, active league/event and upcoming release separately; multiple leagues/events can coexist. Do not derive current game status from the newest video, owner Sheet tab or first homepage heading.
- For release dates/times and claims that content is officially announced, cross-check with GGG's original source. Preserve the source timezone and date-only versus exact-time precision. A third-party countdown target does not establish an official launch hour. If only a date is verified, label any day count accordingly; do not invent an exact instant or claim servers are live because a timer expired.
- Retain page-level provenance: source URL, applicable patch, inspection time and whether the information is official, database-derived, an interview summary, a prediction or Mist's tested result. Keep datamined/unreleased entries, predicted patch notes and secondhand recaps distinguishable from confirmed/live behavior. If sources disagree, report the discrepancy and prefer the latest applicable original GGG statement for official announcements; do not silently merge incompatible versions.
- Source selection authorizes research and attributed summaries, not wholesale copying or remote changes. Preserve original item/skill names and concise EN/VN UI explanations. Report inaccessible sources and unverified details honestly.

## Targeted code navigation
- For a bounded feature update, read only its task recipe or matching map entry, then the affected files. Do not reread all handoffs, all team history, catalogs or source files during the same task. Expand only for a concrete dependency, stale pointer or failed check.
- Routine YouTube updates start at [the video update recipe](mistdory_v0.1.12/tasks/UPDATE_VIDEOS.md). Existing refresh scripts are the execution interface; read their implementation only to diagnose a failure or change importer behavior.
- Routine Google Sheets updates start at [the Sheet update recipe](mistdory_v0.1.12/tasks/UPDATE_SHEETS.md). Read only the selected source tabs/ranges and corresponding local records; expand when source structure or dependencies change.

- When starting a new session or answering a project-status request, use [HANDOFF.md](mistdory_v0.1.12/HANDOFF.md) as the quick resume pack. Check current Git state before reporting delivery; the pack is a summary, not proof that a push or deployment succeeded. It need not be reread before every small edit.
- If the relevant file or symbol is already known, go directly to it. Otherwise, consult only the matching feature entry in [the active project map](mistdory_v0.1.12/PROJECT_MAP.md).
- Use scoped `rg` searches for the feature's function, selector, DOM ID or JSON key, then read the surrounding implementation. Avoid reading every source file before a small edit.
- Expand to shared dependencies, callers, CSS overrides and affected pages when the change requires it. The map is a starting point, not a restriction against necessary investigation; verify its pointers against current code.
- Search all relevant selector occurrences before changing shared CSS, including later overrides, media queries and language/game variants.
- Inspect only relevant JSON fields or records. Avoid printing whole video catalogs when changing a guide link, featured selection or layout.
- Use `STATUS.md` for current progress and deferred scope, `CHANGELOG.md` for version history/comparisons, and `README.md` or `scripts/README.md` for setup, refresh and publishing tasks. These documents are not a mandatory reading stack for every edit.
- Choose verification that matches the affected feature; use the map's verification routes. Documentation-only changes need link/path and diff checks, not a full browser or video-refresh run.

## Keep navigation current

- Update the relevant map entry when feature locations, shared dependencies, function names, selectors, data keys or verification commands change. Ordinary text or color edits do not require rewriting the map.
- Use stable symbols and relative paths as pointers rather than fixed line numbers. Keep detailed implementation and current progress in their existing sources.
- When a new active version is explicitly created, update the active-version pointer and map link in this file, and create or adapt the map inside that version. Keep historical version maps scoped to their own versions.
- Refresh the active handoff pack at version wrap-up or after a material change to delivery, verification or next work. When creating a new active version, update the resume-pack link here as well.

## Session commands

`$videos full` or `/videos full` explicitly refreshes both complete registered catalogs, including view counts, public eligibility and Shorts classification. Follow the full-mode route in the video recipe; default `/videos` remains day-scoped. This command does not authorize publication.

These are project chat conventions, exposed through repository skills in `.agents/skills/{resume,wrap,videos,sheets}/`. Treat a command followed by details as the same command with those details as scope. Explicit user constraints override defaults.

VS Code chat surfaces that support skill slash commands can suggest them when typing `/`. In the Codex IDE extension, use `$resume`, `$wrap`, `$videos`, `$sheets` or its skill selector. Client built-in commands take their own meaning: if `/resume` opens conversation history, choose the **MistDory Resume** skill or use `$resume` for the project report. After adding skills, start a new chat; reload the VS Code window if discovery has not refreshed. These files register workflows, not new Command Palette actions. Only names/descriptions need discovery; full workflow instructions load when the selected skill is used. UI metadata lives in each skill's `agents/openai.yaml`; AGENTS.md and task recipes remain the source of workflow behavior.

- `/resume`: act as Coordinator; read this file, the active HANDOFF and current team handoff/task entries. Check Git branch, HEAD and working state. Follow only relevant project-map entries and unfinished-task files. Report in Vietnamese: active version, completed work, current stopping point, blockers, next action and actual local/committed/pushed/deployed verification. Historical sections are read only when needed. Do not implement, publish or start agents merely to report status. Verify remote/deployment state before claiming it is current; disclose unavailable checks.
- `/wrap`: finish the authorized session work where possible, run appropriate checks, update active/team handoffs and task records, record unfinished work and next owner, stage only intended task paths, commit with an English message and push to the existing branch/remote. This command authorizes those session-scoped delivery steps; preserve unrelated changes and never force-push. When push triggers deployment, check and report its actual result. Do not invent a commit when nothing changed or mark blocked work complete. End the Vietnamese response with: **Phiên tiếp theo: gõ `/resume` để đọc handoff, kiểm tra dự án và tiếp tục công việc.** Apply the same closing line when the user requests handoff, commit and push in ordinary language.
- `/videos`: by default inspect videos published from 00:00 Asia/Ho_Chi_Minh to the request cutoff, preserving older records and their audit timestamps. An explicit full-list request runs the complete public-only audit. Distinguish partial/day inspection from full-catalog verification and disclose bounded discovery limits. Update local YouTube catalogs using [UPDATE_VIDEOS.md](mistdory_v0.1.12/tasks/UPDATE_VIDEOS.md), reconcile existing curated video references, run scoped checks and report the delta. It does not request a Sheet synchronization, new guide/recipe, commit, push or deployment unless explicitly added. A later `/wrap` delivers the changes.
- `/sheets`: reconcile the existing linked Google Sheets into local website content using [UPDATE_SHEETS.md](mistdory_v0.1.12/tasks/UPDATE_SHEETS.md). Optional game/tab/feature details narrow the scope; without details, check both registered workbooks and their existing website mappings. Preserve source warnings, exact regex, stable local IDs and EN/VN presentation. Do not edit the remote Sheets, refresh YouTube, create a new guide system, commit, push or deploy unless separately requested or required video verification is explicitly within scope. Report inaccessible sources as blocked, not unchanged. A later `/wrap` delivers the changes.

On every `/resume` or `$resume` invocation, after reporting verified project status, ask in Vietnamese whether the owner wants to create a new version before product changes begin. If the same request already explicitly chooses a new or existing version, honor that answer without asking again. Continue independent read-only checks while waiting; do not create a version or begin dependent product edits until the owner answers. Existing session authorization remains valid.

For other recurring features, add a short task recipe only when useful: entry command, owned paths, data contracts, focused checks and escalation conditions. Link it from the matching PROJECT_MAP entry; keep implementation details in source rather than duplicating code in instructions.
