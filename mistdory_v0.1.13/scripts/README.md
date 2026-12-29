# Refresh video catalogs

For routine agent execution, start with the short [/videos task recipe](../tasks/UPDATE_VIDEOS.md). It bounds reads, outputs, curated Crafting reconciliation and checks; implementation files need inspection only for failures or behavior changes. `/videos` updates local data; `/wrap` handles session handoff, scoped commit/push and delivery verification. These are project chat conventions defined in [AGENTS.md](../../AGENTS.md).

The website remains a static site. Refreshing the JSON files runs on the maintainer's computer before publishing; visitors do not need a server or YouTube API key.

For each new upload, add it to the appropriate POE or PoE2 playlist and make it public, then run the launcher below. New eligible cards are discovered and generated automatically; individual video entries do not need to be typed into JSON.

A visitor refreshing the page only downloads the latest published JSON snapshot. It does not run this Node workflow or independently audit YouTube. A scheduled publishing job or a configured YouTube Data API client would be a separate integration, and is not enabled here.

From `mistdory_v0.1.13` in PowerShell:

```powershell
.\scripts\prepare-release.ps1 -DryRun # Today only
.\scripts\prepare-release.ps1
```

The launcher uses Node.js in PATH, or the existing VS Code Node runtime when Node.js is unavailable. An explicit executable can be supplied with `-NodePath`. It does not install tools, elevate permissions, commit, push, or deploy. PowerShell execution policy and network permissions still apply.

If Windows blocks local PowerShell scripts, the reviewed launcher can be run with a process-only policy override (this does not change the system policy):

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\prepare-release.ps1
```

With Node.js installed, the individual commands are:

```text
node scripts/refresh-videos.cjs --dry-run
node scripts/refresh-videos.cjs
node scripts/verify-catalog.cjs --require-day-refresh
node scripts/self-test.cjs
```

`refresh-videos.cjs --check` is an alias for the networked dry run. `verify-catalog.cjs` without `--require-refresh` is an offline structural check; it does not claim to determine current YouTube visibility.

## Day scope and explicit full audit

Default launcher/CLI scope is today in Asia/Ho_Chi_Minh from00:00 to the request cutoff. Pin that cutoff with `-Until 2026-12-03T08:09:00Z` or CLI `--until`. Discovery uses the official channel RSS (bounded recent entries), registered playlist membership and the initial Shorts/Videos tabs. Only day candidates receive sequential watch-page verification; unknown classification or proof blocks writes. Older card bytes and global complete-audit timestamps are retained. `source.lastPartialRefresh` records actual scope and always marks `complete:false`; the feed is never represented as an exhaustive full-channel audit.

For an explicitly requested complete refresh, run `.\scripts\prepare-release.ps1 -Full` or `node scripts/refresh-videos.cjs --full` followed by `node scripts/verify-catalog.cjs --require-refresh --max-age-hours 24`. Day verification cannot pass the full release gate. The following full-refresh guarantees describe that explicit mode.

## What a successful full refresh means

Both official playlists are checked to completion, including pagination and numbered hidden-video counts. A video is retained only when its signed-out watch page explicitly reports `isUnlisted=false`, `isPrivate=false`, playable status `OK`, the requested video ID, and Mist Dory's channel ID. Playlist membership or playback alone is insufficient. Private, unlisted, unavailable, and other creators' videos are excluded. Unknown visibility, layout changes, ambiguous counts, timeouts, or incomplete pagination fail the entire refresh.

New public videos in the playlists are added automatically. Exact view counts, publication dates, titles, and durations are refreshed from watch metadata. The featured video and displayed counts follow the public catalog. All four guide groups are curated: WIP Projects, Document, Leveling/Crafting Recipes, and Miscellaneous. Their titles, panel metadata and non-video rows are preserved; no panel is repopulated from the video cards. YouTube links in every group, including WIP Projects, are independently checked and removed if no longer public. Curated card descriptions/tags are also preserved. No rejected IDs or links are written to served metadata.

The two JSON files are staged and replaced only after all checks pass. Original bytes are backed up outside the served site, and restored if a replacement fails. Concurrent catalog edits detected during the refresh abort the write. Network or validation failures leave both source catalogs unchanged. A filesystem/process failure during the brief two-file replacement can still require recovery from the reported temporary backup directory; two separate files cannot provide a single filesystem-level atomic commit.

Successful snapshots include `source.refreshedAt`, `source.visibilityCheckedAt`, `source.metricsCheckedAt`, and `source.lastRefresh` with start/end times and count-only audit results. Each retained YouTube item includes its public-state proof and verification time. Release verification requires a complete snapshot no older than 24 hours. These timestamps describe the last audit; YouTube visibility and view counts can change afterward.

Review the resulting JSON diff, confirm the on-page update time, and then follow the project's normal publishing process. Re-run the refresh if more than 24 hours pass before publishing.

The refresh also reads the official channel Shorts tab and all continuation pages. Each card receives `isShort`; short duration alone does not classify a video as a Short. Unrecognized channel/layout or incomplete Shorts pagination aborts the refresh before writing. Home and Videos show long-form videos by default, with Shorts under a separate category. Run `node tests/shorts.test.cjs` for parser/pagination safeguards.
# Curated PoE 1 guides

For routine source reconciliation, use the [/sheets recipe and source registry](../tasks/UPDATE_SHEETS.md). `/sheets` checks existing workbook mappings; `/sheets poe1 builds` or `/sheets poe2` narrows scope. It updates local content without a YouTube refresh or publication, unless separately requested. There is no automatic Google Sheets importer.

The [guide hub](../guides.html) reads [guides-poe1.json](../data/guides-poe1.json), a manually curated snapshot separate from the generated video catalogs. `refresh-videos.cjs` does not update this file. Source: [Mist Path of Exile 1 workbook](https://docs.google.com/spreadsheets/d/1nMhuegfqKisuEikG2I4FI14MhHIpsAQUVjU3y09OTCQ/edit), inspected 2026-12-01. Source links retain sheet IDs and row ranges. HTML from all six visible tabs and 13 embedded images were inspected; downstream PoBs/planners, comments, revision history and game mechanics were not independently verified. No raw workbook exports are shipped.

- `atlas`: 14 source-linked entries across 3.30/3.29/3.27. Retain testing warnings and archive labels. Do not silently promote `source-notes` to a recommendation.
- `builds`: nine 3.30 source snapshots grouped by build/ascendancy; preserve exact PoB mappings and original linked-video titles. Video patch can differ from build-sheet patch.
- `regex`: exact cell text, including surrounding quotes and case. Verify against the source before changing. Clipboard failure must remain visible; textarea permits manual selection.
- `farms`: historical raw fields, not calculated income. Source ambiguities and rare jackpots must remain explicit; never infer exchange rates or net profit.
- `crafting`: four catalog-verified CWS Gladiator walkthroughs (Ring, Boots, Gloves, Helmet) and one Ravage Bomb placeholder (`status: "awaiting-video"`, `videoUrl: null`). Verified records retain original title, video ID/URL, patch, item target, public status and audit time from the catalog. Only verified populated records render an external video action; pending entries render no action or iframe. Written recipe steps are not inferred from titles; follow the walkthrough itself. Reconcile stored walkthrough records after future catalog refreshes if visibility changes.

Validation: `node --test tests/guides.test.cjs`; package with `node scripts/prepare-pages.cjs <new-output-directory>`. Preview the five shared Guides sections and dedicated Crafting page in EN/VN at desktop/mobile widths, Atlas patch filtering, deep links, clipboard denial/manual fallback, load failure/retry, and `?game=poe2` scope notice. Header links carry realm/language; the PoE 1 Builds dialog opens source tab 3.30. The public game catalogs and their audit timestamps are not changed by guide maintenance.

Browser regression: start the local preview, then run `MISTDORY_QA_URL=http://127.0.0.1:8003 node tests/guides-browser-review.cjs` (set the environment variable using your shell's syntax). `MISTDORY_QA_CHROME` optionally overrides Chrome. The runner uses a disposable headless profile and temporary screenshots; it also verifies language changes during loading/failure and remembered-game versus explicit-URL precedence.

Guides navigation: desktop uses a persistent left sidebar; mobile uses a sticky keyboard-accessible selector. Header height is measured dynamically to set scroll offsets. The sidebar has exactly Atlas, Ultimatum, Build Progress, Regex and Farm Experiments. Build URLs use `?build=cws` for the parent; leaves are `?build=cws-chieftain`, `?build=cws-gladiator` and `?build=ravagebomb`, usually with `#builds`. Leaf views filter the nine source records by family/ascendancy; CWS parent exposes its two child links without flattening snapshots. Native URL navigation provides Back/Forward support. Language and realm-return links preserve selected leaf state. Crafting is a separate `crafting.html` page, and legacy `guides.html#crafting` redirects with the current realm/language. Both pages are included in the runtime packager and Live Server adapter allowlists. Restart the adapter after changing its page allowlist; keep the user preview running when requested.

## Latest linked PoE 2 workbook

The public HTML view of `Mist Path of Exile 2` was inspected on 2026-12-01. Its newest visible tab is `0.5.5` (`gid=1478233064`); the shared Builds dialog and Document panel open that tab. Miscellaneous links to the source current strategy (`A45:R76`), leveling regex (`Q5:R7`) and account item filters. These are source links, not a local PoE 2 guide snapshot. The XLSX export returned HTTP 401; HTML source access succeeded. No claim is made about private revisions, embedded strategy images, game mechanics or external trade behavior.

## Game status and launch information

Use `../tasks/UPDATE_GAME_INFO.md` for bounded source reconciliation. `../data/game-info.json` is separate from generated video catalogs and owner Sheets. PoEDB/PoE2DB supply game references; original GGG announcements control official launch precision. No public browser scrape or recurring task runs. Verify with `node --test tests/game-info.test.cjs`, then `tests/game-info-browser-review.cjs` against an inspected preview and seven-page packaging. A countdown reaching zero does not establish server availability.

## PoE 2 written Crafting

The Crafting page reads data/crafting-poe2.json separately from PoE1. Owner-supplied subtitle provenance, hashes and unresolved item identities are recorded in [POE2_CRAFT_SOURCE.md](../tasks/POE2_CRAFT_SOURCE.md). EN/VI summaries, preparation, numbered steps and cautions are curated; source timecodes remain internal. the video importer does not generate recipes. Keep source.file and sha256 aligned with the excluded raw SBV evidence. deferred:true retains a record while hiding it from the Crafting page. Reconcile verified public title/URL/timestamp fields against the matching game catalog using the [video recipe](../tasks/UPDATE_VIDEOS.md). Run Guides tests and preview both games/languages after changing the shared renderer.
