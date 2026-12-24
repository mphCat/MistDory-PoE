# Local agent dashboard

Run `node agent-team/dashboard/server.cjs` from the repository root. Default URL: `http://127.0.0.1:8014/`; `PORT` selects another available port. Use the existing VS Code Node runtime when Node is absent. Open the URL through VS Code **Simple Browser: Show**. Keep the requested preview running.

The server binds to loopback and exposes only the HTML, stylesheet, browser script and `state.json`. It has no write API and is separate from the public website and Pages artifact.

This first version reads manually recorded milestones, not the agent runtime. Update `state.json` when actual work starts, moves, blocks or finishes, with an ISO `updatedAt`, three role records and short timestamped events. Use `running`, `waiting`, `blocked`, `completed`, `idle` or `not_started`; never mark Builder/Reviewer running unless a real agent was started. On finishing a turn, record completed or idle state. Do not fabricate heartbeat updates or claim automatic agent detection. Keep summaries free of secrets, personal paths and internal reasoning.

The browser reads the snapshot every three seconds without model calls. A running record older than three minutes, or a lost connection, displays as unconfirmed. Polling does not refresh the snapshot timestamp. Reuse a listener only after checking its response identity; preserve unrelated processes.
