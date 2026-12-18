---
name: videos
description: Refresh MistDory's local public YouTube catalogs and reconcile existing curated video references using the bounded video-update recipe. Use for owner video updates, with optional scope details.
---

# Update MistDory videos

## Scope selection

`$videos full` or `/videos full` requests a complete refresh of both registered catalogs, including regular videos and Shorts. Run the existing launcher with `-Full` (or CLI `--full`), reconcile existing Crafting references, and verify with `--require-refresh --max-age-hours 24`. Refresh exact view counts and public eligibility for all retained videos, preserve curated content, and report additions, removals and metric changes. This audits registered playlists and auxiliary references, not every channel upload. Failure blocks completion; never silently fall back to day mode. Without `full` or an explicit complete-list request, retain the bounded day default. Neither mode authorizes commit, push or deployment.

Read [root AGENTS.md](../../../AGENTS.md) and execute its `/videos` convention. Follow the video task recipe linked there; resolve the active version from AGENTS.md instead of hardcoding it here.

Include regular videos and Shorts within the requested time window. Classify Shorts from the official channel tab, never duration. Uploads after the previous cutoff need another refresh. Use the established importer and focused checks. Read implementation only for an actual failure or behavior change. Report the before/after delta in Vietnamese. Honor additional user scope; this workflow alone does not request Sheet synchronization or publication.
