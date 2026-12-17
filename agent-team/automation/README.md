# Local scheduled YouTube preparation

Prepared on 2026-12-17; inactive until the owner explicitly enables it. Daily 08:00 and 20:00 Asia/Ho_Chi_Minh (Windows `SE Asia Standard Time`). Uses the current logged-in Windows user, limited privileges, no stored password. The machine must be on, connected and the user logged in. Missed runs are not replayed; day discovery remains bounded by the existing video recipe.

From the repository in Windows PowerShell:

```powershell
.\agent-team\automation\run.ps1 -DryRun
.\agent-team\automation\control.ps1 -Action Status
# Run only after owner activation authorization:
.\agent-team\automation\control.ps1 -Action Enable
.\agent-team\automation\control.ps1 -Action Pause
.\agent-team\automation\control.ps1 -Action Resume
```

Pause persists and blocks future launches; it does not terminate a current writer. Resume requires a registered task. Enable refuses to overwrite an existing task. No execution-policy bypass is used; blocked execution needs an owner decision. State, lock and logs live in `%LOCALAPPDATA%/MistDoryAutomation`, outside served assets. The CLI is resolved at execution time from PATH or the VS Code extension installation. Existing CLI authentication is reused; no secrets are copied or written by these scripts.

The runner fails closed if the active version is dirty, the unified latest directory and active pointer differ, required files are absent or another runner holds the lock. A prior local refresh therefore blocks the next run until the owner handles its diff. This lock coordinates these automation launches only: pause automation before interactive product edits; it cannot prevent an unrelated editor or agent from writing. Independent review occurs in owner chat after local preparation, not within this single unattended CLI run.

`workspace-write` and approval policy `never` retain sandbox restrictions and return denied operations as failures; they do not grant network access or elevation. No trust, global config, credentials or sandbox bypass flags are applied. Local network/authentication and unattended execution are not validated until an authorized real run. CLI exit 0 still yields `needs_owner_review`, never an assertion of successful source inspection. Review logs for blocked or partial outcomes. Inspect scripts and owner authorization before enabling.

References inspected 2026-12-17: [official non-interactive mode](https://developers.openai.com/codex/noninteractive/) and installed `codex --help` / `codex exec --help`. Installed help confirms `exec`, stdin prompt, `--cd`, `--sandbox`, `--json`, `--output-last-message` and global approval policy `never`. CLI help emitted local temp/PATH permission warnings during preparation; no real refresh was attempted.

Preparation checks: PowerShell AST parsing passed for both scripts. Invoking `run.ps1 -DryRun` was blocked because this environment disables script execution. No policy bypass or change was attempted; runtime preflight and task registration remain unverified. At 08:00/20:00, a Vietnam-day run does not cover the previous day's late publications. No automatic multi-day catch-up or full audit is authorized. The owner must request any wider window separately.

The unique per-run evidence directory alone is passed through CLI `--add-dir` (confirmed by installed `codex exec --help`); the whole LocalAppData directory is not granted. Enable, Resume and each run check the Windows timezone. Version history's newest unified release heading is checked separately from the active pointer and available directories. The lock coordinates this host's runner processes only, not other machines or interactive editors. Task Scheduler's two-hour timeout is configured, but descendant CLI process cleanup after forced termination has not been demonstrated; inspect running processes and logs before resuming after a timeout.

## Chat command withdrawn

The owner temporarily removed the automation skill and chat commands on 2026-12-17 because runtime validation is incomplete. The scripts above remain inactive preparation, not an available chat command. Use the existing videos workflow for manual updates.

The direct script interface above remains unchanged for future setup. Do not activate it without resolving execution prerequisites, completing validation and obtaining applicable owner authorization.
