# Update game status and PoE 2 launch information

Entry: an explicit request to update game status, the release banner, or Army/Strongholds/Commanders. This task is independent of `/videos` and `/sheets`; it does not scrape sources in visitors' browsers.

For routine latest-announcement discovery through `/ggg`, begin with [UPDATE_GGG.md](UPDATE_GGG.md). That recipe selects and verifies official posts; this recipe defines the existing snapshot/runtime contract and focused checks.

## Bounded entry points

- Data only: `data/game-info.json`. Inspect only `games.poe1`, `games.poe2`, `releases[]` (or legacy `release`) or the selected `topics[]` ID plus its referenced sources. Keep game patch, expansion, concurrent league/event and future release distinct.
- Sources: `sources` in that JSON links PoEDB, PoE2DB topic/version pages and GGG originals. Inspect the relevant source page, not entire databases. Preserve source kind and inspection date. Official release announcements control date/time claims; community recaps and predictions are not final patch notes.
- Runtime only if behavior changes: `js/game-info-utils.js` (`releaseClock`, `upcomingRelease`, `validateSnapshot`), `js/game-info.js` (`renderStatus`, `renderRelease`, `renderTopics`, `load`) and `css/game-info.css`. No catalog/guide renderer scan needed for a game snapshot edit.
- Integration: `index.html` shows one selected-game card after the hero, before the personal roadmap; `videos.html` shows one selected-game card near its realm controls. Either selected-game card can show its next official future release/countdown. Only PoE2 contains the accessible `#poe2-details` disclosure for topics. Inline IDs: `game-status`, `launch`, `army`, `strongholds`, `commanders`, `sources`. `js/site.js` syncs `[data-poe2-inline-link]` to Home with explicit PoE2/language and emits `mistdory:realmchange`; repeated same-realm events must not destroy language/scroll context. Packager/preview retain `poe2.html` only as a compatibility redirect through `js/poe2-redirect.js`, preserving allowed topic hashes and language. It is not a separate primary page or top-level menu item.

## Source and time rules

1. Save exact current bytes before editing and preserve unrelated local changes. Verify selected claims against current linked sources. Keep summaries original and brief; retain original game/item names. Do not invent owner strategies, profits, costs, troop statistics or video timestamps.
2. `inspectedAt` describes this whole snapshot: check all represented sections before advancing it. For a partial check, retain the broader date and record actual scope/time in task notes; do not suggest the unchecked snapshot was reverified. A partially refreshed game status may carry its own date-only inspectedAt and inspectionTimeZone; the status card uses this date without advancing unchecked games/topics. A partially refreshed source may carry its own date-only `inspectedAt`, `inspectionTimeZone` and applicable `patch`. The inline topics display the official Full Release source's separate inspection date.
3. A date-only release uses `precision: "date"`, `instant: null`, an ISO calendar `date`, IANA `timeZone` and visible `zoneLabel`. The browser counts calendar days in the announcement's timezone. This is not an exact remaining duration or an inferred server-open time.
4. Set `precision: "instant"` only after original GGG evidence confirms an exact hour. Store ISO `instant` with explicit offset/Z, keep date consistent in the announcement timezone and update the source. The browser then shows a day/hour/minute/second clock plus Vietnam/UTC times.
5. Clock expiry only says the announced date/time arrived; it never confirms server availability or automatically promotes the current game patch/league. Update those fields through a fresh source check.
6. Keep both EN and VI topic text populated and source status clear. Current official Full Release topics extend Army/Strongholds/Commanders with `campaign`, `classes`, `reforging` and `release-updates`; the new IDs are also in the realm resolver, topic-scroll and legacy redirect allowlists. Add new topics/renderer features only when requested; a newly appearing database record alone does not authorize a new guide. `https://pathofexile2.com/fullrelease` requires JavaScript; use the established Chrome workflow when the text reader returns only its shell, and retain rendered evidence. A date without a timezone on that page does not replace previously sourced timezone precision.

## Checks and report

From this version, using the documented VS Code Node fallback if needed:

```text
node --test tests/game-info.test.cjs
node tests/game-info-browser-review.cjs
node scripts/prepare-pages.cjs <new-output-directory>
```

Use `MISTDORY_QA_URL` for the actual preview origin. Follow PROJECT_MAP local preview instructions before browser work. Check selected-game isolation, nested release/topics, EN/VN, expanded disclosure/scroll preservation, realm switching and Back/Forward, direct/legacy topic links, footer clearance and mobile layout. Clock changes need date-only midnight/PST boundaries, exact-time expiry, background-tab resume and unknown-hour tests. Snapshot/parser errors must leave a visible translated retry state for the latest selected game; no raw HTML from external sources is rendered. Capture actual preview screenshots before owner visual review; keep the owned preview running when requested.

Run scoped `git diff --check`. A source-data update does not need a YouTube refresh, all Sheets, a new counter request or changes to old versions. Report actual source scope, changed fields, verification limits and local/committed/published state. Deliver through the established review/release process when requested.

## Up Next lifecycle

Use optional releases[] for per-game announcements; retain game, version, league, date/time precision and source IDs on each entry. An empty array means no scheduled releases; legacy release is read only when the array is absent. The banner requires at least one official or official-video source and a future clock state. Database-only or predicted announcements do not qualify. Update this local snapshot after checking a new original GGG announcement; browsers do not discover announcements automatically. Keep existing snapshot/source inspection dates unless their represented content is actually rechecked.

Exact-time releases hide at the announced instant. Date-only releases hide when the announced calendar date begins in the source timezone, avoiding an invented launch hour. Neither transition asserts that servers are live or promotes the current game status. Timer, pageshow and visibility resume reevaluate eligibility. Keep PoE2 announcement topics independent of banner visibility. Browser regression fixes Date.now to a pre-release fixture and explicitly checks both games, EN/VI, no scheduled releases and expiry.
