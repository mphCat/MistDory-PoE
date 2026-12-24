# Update GGG Post

Entry: `/ggg` or an explicit request to refresh GGG Post. Resolve the active directory from root AGENTS.md. Default scope is both games; `/ggg poe1`, `/ggg poe2` or a named announcement narrows it. This is an on-demand local maintenance workflow, not a scheduled job or a visitor-side feed.

## Owned paths and existing display

Update the applicable fields in `data/game-info.json` using [the game-information recipe](UPDATE_GAME_INFO.md). GGG Post currently displays selected-game patch, expansion, leagues/events, source links, inspection date and an eligible future Up Next release. It is not a chronological news feed. Do not turn unrelated announcements into patch changes or add unsupported JSON fields that the renderer ignores. A new news list, schema or renderer requires a separately scoped feature request.

YouTube catalogs, owner Sheets, personal guides, counter storage and historical versions are outside this command. No commit, push or deployment is authorized by `/ggg` alone.

## Discover and verify

1. Check Git state and save exact current snapshot bytes outside the served directory. Preserve existing local changes. Record request cutoff in UTC and Vietnam time.
2. Browse original GGG news/announcements and patch-note indexes for each selected game. Use `https://www.pathofexile.com/news` and `https://www.pathofexile.com/forum` for PoE 1; use `https://pathofexile2.com/` and its current Community news/patch-note navigation for PoE 2. Follow the site's actual links rather than guessing post IDs. Inspect a bounded first index page plus directly relevant patch, hotfix and release posts; expand pagination only to resolve the latest applicable state. Report index URL, inspected coverage and cutoff. An index heading or search snippet alone is not evidence for a claim.
3. Open each relevant original post. Distinguish its publication time, subsequent edit time, effective release time and inspection time. Preserve the original timezone and date-only precision. Do not infer a timestamp, live deployment or current patch from a countdown or future announcement.
4. Cross-check current patch, expansion and concurrent leagues/events against the applicable PoEDB or PoE2DB homepage/version page under root source guidance. Database information does not establish an official announcement. Prefer the latest applicable original GGG statement when sources conflict; report unresolved differences. Hotfixes do not change the base patch unless GGG says so.
5. Summarize new relevant announcements briefly in original EN/VI wording while preserving game/item names. Classify each as current/live, announced/future, corrected/withdrawn or unrelated to the existing display. Report unrelated news without manufacturing a snapshot change. Do not copy whole posts or import predictions, datamining or recaps as official facts.

## Apply and preserve provenance

- Update only supported fields affected by verified claims: selected `games`, `releases[]`, existing `topics[]` and referenced `sources`. Preserve stable IDs and unchecked content. Follow the existing recipe's release precision and lifecycle rules.
- Each changed claim must retain an original source URL, source kind, applicable patch and actual inspection date/time. Existing source objects support `inspectedAt`, `inspectionTimeZone` and `inspectedAtInstant`; use an ISO instant with explicit offset/Z for the last field. A publication date is not an inspection date. Record publication/edit/effective-time distinctions in source notes when relevant.
- Advance a game's inspection date only after checking all status claims represented by that game. Advance the global snapshot date only after checking every represented game, release and topic. A new source check must not freshen unchecked topics or another game's date.
- Keep multiple concurrent leagues/events and future releases separate. A future release never overwrites the current patch or league. Retain date-only versus exact-time precision and official source eligibility for Up Next.
- If a source is inaccessible, preserve its existing data and date; report that scope as blocked. Do not report it as unchanged or replace original GGG evidence with an unverified secondary claim. A partial result is acceptable only with explicit verified and blocked scopes.
- If there is no applicable new information, report no product delta with the exact inspected coverage. Never claim an exhaustive announcement archive audit from bounded indexes.

## Verify and report

Run the focused data, browser and packaging checks in [UPDATE_GAME_INFO.md](UPDATE_GAME_INFO.md#checks-and-report) when snapshot content changes. Preview Home/Videos for affected games in EN/VI at desktop/mobile; leave the owner's verified active preview running. A no-change research result needs no product test rerun. Do not claim playback or live server/database verification.

Report in Vietnamese: cutoff and source coverage, latest relevant original-post links, old/new status fields, future announcements separately, conflicting or inaccessible evidence, focused verification and actual local/published state. Record session evidence in active handoff/task records at wrap. `/wrap` separately authorizes delivery.
