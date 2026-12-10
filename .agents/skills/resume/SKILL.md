---
name: resume
description: Resume the MistDory project by reading its current handoff and reporting verified Git state, progress, blockers and next work. Use for the project's session-start report.
---

# Resume MistDory

Read [root AGENTS.md](../../../AGENTS.md) and execute its `/resume` convention as Coordinator. Resolve the active version from that file rather than assuming a version directory. Honor any additional user scope.

On every invocation, verify the latest project version by comparing `VERSION_HISTORY.md`, current version directories and the active pointer in AGENTS.md. Account for historical naming migrations instead of treating legacy folder names as newer releases. Report any mismatch before product edits.

Follow the active handoff and only current team/task entries and relevant feature pointers. Report in Vietnamese. This is a status task; do not start implementation or publishing from the skill's selection alone. Do not confuse this project report with a client's built-in conversation-resume command.

On every invocation, after the verified status report, ask in Vietnamese whether the owner wants to create a new version before product changes begin. An explicit version decision in the same request already answers this question; honor it without asking again. Continue independent read-only status checks while waiting. Do not create a version or begin dependent product edits until the owner answers. Existing authorization elsewhere in the session remains valid.
