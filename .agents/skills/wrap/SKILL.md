---
name: wrap
description: Close an authorized MistDory work session with checks, durable handoff, scoped Git commit and push, and actual delivery status. Use when the user requests session wrap-up.
---

# Wrap MistDory

Read [root AGENTS.md](../../../AGENTS.md) and execute its `/wrap` convention, honoring any narrower user constraints. Resolve the active version from that file.

Invoking this workflow requests the session-scoped handoff, commit and push described there. Merely listing, inspecting or validating this skill does not invoke those actions. Preserve unrelated changes, record unfinished work honestly and report actual deployment evidence. End with the next-session `/resume` reminder specified in AGENTS.md.
