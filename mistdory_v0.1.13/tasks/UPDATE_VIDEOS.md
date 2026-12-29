# Routine local YouTube update

Entry: `/videos` in project chat. This recipe is an execution route, not a scheduled job. Read root AGENTS.md, this recipe and current Git state. No full application/history scan is required.

Explicit full command: `$videos full` (or `/videos full`). Refresh both registered catalogs and all their view counts/public proofs with `-Full`, reconcile Crafting references, then verify with `--require-refresh --max-age-hours 24` instead of the day gate. Report metric changes and added/removed videos. The default command remains day-scoped; neither command publishes automatically.

## Scope and contracts

- Generated outputs: `data/poe1.json`, `data/poe2.json`. Day mode merges proven candidates into both catalogs transactionally; explicit full mode audits all registered playlist and auxiliary videos. Do not emulate a single-game refresh by manually replacing one file or weaken the shared transaction/public-proof rules.
- Curated dependent records: `data/guides-poe1.json` and `data/crafting-poe2.json` -> `crafting`. Reconcile each against its matching game catalog; do not reread unrelated Atlas/build/regex/farm records or fetch Sheets for a video-only task.
- Preserve original titles, descriptions/tags, guide groups, IDs, current source edits and multilingual search metadata. Only explicit public, playable, first-party video proof is eligible. Shorts classification comes from the channel Shorts feed, not duration.
- Day updates include regular videos and Shorts in the same requested time window and registered playlists. Compare publication time with the previous cutoff before diagnosing a missing Short. Check the Shorts filter when previewing a newly added Short.
- No automatic creation of crafting recipes, build recommendations or guide records from video titles. Report newly discovered walkthrough candidates separately unless guide updates were also requested.
- Runtime JS/HTML/CSS and importer implementation are outside routine data-update scope. Inspect them only when an actual failure or requested behavior change requires it.

## Execute

1. Check branch/HEAD and scoped dirty paths. Save the exact current bytes of both catalogs and both curated crafting snapshots to a unique temporary directory outside the served tree. Compare with this baseline, not just HEAD, when local edits already exist. Do not expose entire catalogs in the conversation.
2. From the active version directory, run:

   ```powershell
   .\scripts\prepare-release.ps1
   ```

   The launcher resolves Node or VS Code's Node runtime. Default scope is the Vietnam calendar day from 00:00 Asia/Ho_Chi_Minh through the request cutoff; pin it with -Until ISO. It reads the bounded official channel RSS, registered playlists, and initial channel Shorts/Videos tabs, then verifies only selected day watch pages sequentially. RSS is a limited recent feed, so record its earliest timestamp and coverage without claiming an exhaustive channel audit. Unknown classification or public proof blocks the transaction. Use -Full (CLI --full) only for an explicit complete refresh; this retains the full release audit and 24-hour verification. Run once; use `-DryRun` only when a no-write audit is requested or needed to diagnose importer behavior. Network/permission failures are blockers, not evidence of no new videos. Do not change system proxy/authentication settings.
3. Compare before/after by `cards[].id`. Report added/removed IDs and original titles, changed title/visibility/Shorts state, counts and audit time. Summarize metric-only changes rather than dumping the whole JSON diff. Review changes to `meta` and `guideRows` too: the importer audits their YouTube destinations.
4. For each existing `crafting` record with `status: "verified-video"`, match `videoId` to a retained public card in the matching game catalog. Copy its current original `title`, canonical `url`, public status and matched card `privacyVerifiedAt` into the record's verification fields. Preserve patch/item/source context. If a video is absent or no longer public, keep the stable record ID and item context, set `status: "awaiting-video"` and `videoUrl: null`, and remove stale verification fields so the action cannot render. Report this removal explicitly. Never fabricate fresh proof. This reconciliation is required: the Guides tests compare these records with the catalog, including audit time.
5. Validate the final files and inspect a scoped diff before reporting success. If the importer fails, stop and check whether original bytes remain intact; report any recovery need. Do not commit or publish merely because the refresh succeeded.

## Focused verification

Run from the active version, using the documented VS Code runtime fallback if Node is absent:

```text
node scripts/verify-catalog.cjs --require-day-refresh
node --test tests/guides.test.cjs
git diff --check -- data/poe1.json data/poe2.json data/guides-poe1.json data/crafting-poe2.json
```

The launcher already verifies the catalogs before curated-record reconciliation; the final verification above checks the deliverable. No full browser suite is needed for ordinary metrics/timestamp changes. When added/removed videos or curated actions change, preview the affected Home/Videos/Crafting views in EN/VN. Follow the local preview instructions before starting/reusing a server; verify its source directory. Do not infer successful playback from a visible link.

Only if importer parsing, eligibility, transactions or Shorts behavior changes, inspect `scripts/refresh-videos.cjs`, `catalog-lib.cjs`, `shorts-lib.cjs` and their callers, then run `scripts/self-test.cjs` and relevant tests. For rendering/history/language changes, use the matching PROJECT_MAP checks. Delivery through `/wrap` includes the required release checks and existing Pages workflow; a day refresh does not satisfy a complete release audit. Use explicit full mode and --require-refresh --max-age-hours 24 when a complete recent audit is required.

## Report and next owner

Report counts before/after, new/removed video titles, curated references reconciled, checks/results and actual local/published state. Include exact blockers and next action if incomplete. Keep baseline files and evidence outside packaged runtime assets. Persistent source/workflow pointers belong in PROJECT_MAP and scripts/README; session evidence belongs in handoff/task records when wrapping.

Technical details and runtime fallback: [scripts README](../scripts/README.md), [project map](../PROJECT_MAP.md#preview-and-local-tool-notes).

## Day metadata contract

`source.lastPartialRefresh` records the fixed Vietnam day/cutoff, discovery coverage, candidate/updated/excluded IDs and actual inspection interval. It always has `complete:false`. Older cards, guide rows, metrics and global complete-audit timestamps remain unchanged. `source.publicVideoCount` and the displayed count reflect the merged list; historical full-audit coverage counts remain historical. `--require-day-refresh` validates day provenance and per-candidate proof; `--require-refresh` rejects a newer partial refresh and still requires complete current proof. No API key, proxy changes or checkpoint bypass is used. Video titles remain original. New videos do not create guides or crafting recipes.

Ordinary authorized wrap/package delivery may publish a clearly disclosed day-scoped result using structural validation and `--require-day-refresh`; it does not authorize an implicit full watch-page scan. Keep `--require-refresh` strict and run the full audit only when the owner explicitly asks for the entire list.
