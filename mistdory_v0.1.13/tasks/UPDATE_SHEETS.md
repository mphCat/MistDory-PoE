# Routine local Google Sheets update

Entry: `/sheets` in project chat. Examples: `/sheets poe1`, `/sheets poe2`, `/sheets poe1 builds`, `/sheets poe1 regex`. This is a manual reconciliation recipe, not an automatic importer or scheduled job. It does not cover Google Docs.

## Source registry and local boundaries

| Source | Current website mapping | Read/change only when affected |
| --- | --- | --- |
| [Mist Path of Exile 1](https://docs.google.com/spreadsheets/d/1nMhuegfqKisuEikG2I4FI14MhHIpsAQUVjU3y09OTCQ/edit) | Curated guide snapshot | `data/guides-poe1.json`: `patches`, `atlas`, `builds`, `regex`, `farms`, `ultimatum`, source inspection metadata. Start from each selected record's `source` URL and stable ID. Latest known tab: 3.30, `gid=17157168`; verify rather than assume it remains newest. |
| [Mist Path of Exile 2](https://docs.google.com/spreadsheets/d/1aGhWarz7gICqplYfhh7JxqnGgUu7kUDhYwDtnMv2AGk/edit) | Links to source, not a local guide snapshot | `data/poe2.json` -> `guideRows.gc2` (workbook), `guideRows.gc4` (strategy, leveling regex, filters). Latest known tab: 1.0, `gid=680160728` (tab list inspected 2026-12-15); verify current tab and ranges. Do not copy every build row into a new PoE 2 guide system. |
| Shared Builds destinations | Current tab links for both games | `js/site.js`: `data-build-game="poe1"` and `data-build-game="poe2"`. Inspect these links when the selected workbook's current tab changes. |
| Existing curated resource panels | Direct source links | `data/poe1.json` or `data/poe2.json` -> `guideRows` only. Do not rewrite generated `cards`, metrics or YouTube proof for a Sheet-only task. |

For a new source URL, inspect its role and requested destination before adding a registry mapping. Do not guess an unknown private Sheet. This table records website contracts; mutable content stays in its original source and local JSON.

## Execute with bounded reads

1. Read root AGENTS.md, this recipe and Git branch/HEAD/scoped state. Save exact bytes of intended local files to a unique temporary baseline outside the served tree, preserving existing edits. Do not scan historical versions, all team history or unrelated runtime code.
2. Select scope from command details. With bare `/sheets`, inspect the two registered workbook tab indexes and existing website mappings. With a selected game/feature, inspect that workbook index and relevant tab/ranges. Tab discovery must distinguish normal patches, events and experimental/archive content; numeric ordering alone is not a recommendation.
3. Prefer available connected read-only Sheet tools when sufficient; otherwise use the public HTML/XLSX view. A failed export is not proof all access is unavailable: try a bounded public alternative, then report the exact inaccessible portion. Do not change sharing, account or network configuration. Temporary exports stay outside the website; never dump entire workbooks into chat.
4. Compare selected source content with the current local records. Existing row numbers are navigation hints, not record identity: inserted/deleted rows can shift every range. Locate content using stable tab IDs plus title/link/context, repair affected range anchors, and preserve local IDs/deep links. If no previous raw source export exists, compare against the stored website snapshot without claiming a complete Sheet revision diff.
5. Update only affected records and direct dependencies. Keep exact PoB/Atlas/video mappings, original video titles, exact regex text/case/quotes, creator credits, source warnings, patch boundaries and raw farm units/jackpots. Do not calculate unstated profit, infer crafting steps or promote testing/WIP content. Preserve unrelated fields and source changes. Verify relevant images only when needed to interpret the changed content; do not assume their content from surrounding cells.
6. Keep EN/VN labels aligned. Read only relevant translation keys/renderers if new labels require them. If a build count or grouping changes, update genuinely affected expectations and confirm the new behavior; do not merely loosen assertions to hide failures.
7. Update inspection metadata only for the actual inspected scope. Advance a whole-workbook snapshot date only after checking all represented source sections. For partial inspection, retain the broader date and report specific tabs/ranges and check time separately in task/handoff records. Check any displayed source date in `guides.html`/`js/guides.js` when changing the broad inspection date.
8. Newly linked YouTube content does not obtain public proof from a Sheet. Reuse current audited catalog identity when available; otherwise report the verification dependency and use the established public-only workflow if authorized. A Sheet-only task must not invent proof or silently perform a full video refresh. Existing verified Crafting records remain governed by the video recipe.

## Focused checks

- Guides data: `node --test tests/guides.test.cjs`; preview only affected guide sections in EN/VN. Check changed deep links and copyable regex behavior when relevant.
- Catalog `guideRows`: `node scripts/verify-catalog.cjs`. This is structural validation, not a new YouTube visibility audit. Preview changed panels in the selected game and EN/VN.
- Builds tab links: check both choices in the shared dialog and the selected destination. Inspect only the matching PROJECT_MAP entry and targeted browser expectations.
- Renderer/shared navigation changes: expand to their callers, relevant browser checks and `node scripts/prepare-pages.cjs <new-output-directory>` as indicated by PROJECT_MAP. Use a new temporary output directory outside active source. Follow local preview instructions before starting/reusing a server.
- All changes: scoped `git diff --check`, source-link/range validation and before/after diff. Documentation-only recipe edits need link/diff checks, not a live Sheet fetch, full tests or video refresh.

Node/VS Code runtime and browser instructions: [project map](../PROJECT_MAP.md#preview-and-local-tool-notes). Curated source contracts: [scripts README](../scripts/README.md#curated-poe-1-guides).

## Report and delivery

Report inspected workbook/tab/ranges, content added/changed/removed, unchanged portions actually checked, inaccessible or uninspected scope, checks/results and remaining dependencies. Bare `/sheets` updates local existing mappings; it does not publish, edit the remote source or promise continuous synchronization. `/wrap` records the result and performs scoped commit/push and delivery verification. No-update claims require an actual comparison of the stated scope.
