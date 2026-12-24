---
name: resume
description: Resume the MistDory project by reading its current handoff and reporting verified Git state, progress, blockers and next work. Use for the project's session-start report.
---

# Resume MistDory

Read [root AGENTS.md](../../../AGENTS.md) and execute its `/resume` convention as Coordinator. Resolve the active version from that file rather than assuming a version directory. Honor any additional user scope.

On every invocation, verify the latest project version by comparing `VERSION_HISTORY.md`, current version directories and the active pointer in AGENTS.md. Account for historical naming migrations instead of treating legacy folder names as newer releases. Report any mismatch before product edits.

Follow the active handoff and only current team/task entries and relevant feature pointers. Report in Vietnamese. This is a status task; do not start implementation or publishing from the skill's selection alone. Do not confuse this project report with a client's built-in conversation-resume command.

Start or reuse the active version's local preview as required by root AGENTS.md, using the preview instructions in its PROJECT_MAP.md. Verify the served version and catalog against local source, retain the process PID/log paths and leave it running for the owner. Include the Vietnamese preview URL and VS Code `Simple Browser: Show` instructions in the report. Preview startup is authorized while awaiting the version choice; after creating a new version, serve that version instead. Do not claim that a VS Code browser tab was opened unless it was actually opened.

On every invocation, after the verified status report, ask in Vietnamese whether the owner wants to create a new version before product changes begin. An explicit version decision in the same request already answers this question; honor it without asking again. Continue independent read-only status checks while waiting. Do not create a version or begin dependent product edits until the owner answers. Existing authorization elsewhere in the session remains valid.

When the client supports interactive questions, use `request_user_input_async` to present two selectable options in Vietnamese: continue the verified active version, or create a new version. Include the actual active version in the continue option. Free-text answers remain valid. If interactive questions are unavailable, ask the same question in plain text.

After opening an interactive question, keep the turn active until the owner answers or explicitly cancels or redirects the question; do not send a final response immediately, because ending the turn may dismiss the choices. Use interruptible waits of at most 60 seconds and renew them as needed, with concise progress updates during prolonged waiting. A timeout, a preselected option, or tool acceptance is not an owner answer. Once an answer arrives, acknowledge the selected version and then conclude the resume report or continue other explicitly authorized work. Do not ask again when the version decision has already been provided.
