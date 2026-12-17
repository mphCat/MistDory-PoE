param([switch]$DryRun)
$ErrorActionPreference='Stop'
$repo=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$state=Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'MistDoryAutomation'
New-Item -ItemType Directory -Force -Path $state | Out-Null
$lock=$null
$result=[ordered]@{startedUtc=[DateTime]::UtcNow.ToString('o');status='blocked';detail='';exitCode=$null;activeVersion=$null}
try {
  try {$lock=[IO.File]::Open((Join-Path $state 'run.lock'),[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None)} catch {Write-Output 'Blocked: another automation run owns the lock.'; exit 2}
  if(Test-Path (Join-Path $state 'paused')){throw 'Paused by owner.'}
  if((Get-TimeZone).Id -ne 'SE Asia Standard Time'){throw 'Windows timezone changed; expected SE Asia Standard Time.'}
  $instructions=Get-Content -Raw -LiteralPath (Join-Path $repo 'AGENTS.md')
  $match=[regex]::Match($instructions,'The active website is `(mistdory_v\d+\.\d+\.\d+)/`')
  if(-not $match.Success){throw 'Cannot resolve active website pointer.'}
  $version=$match.Groups[1].Value
  $result.activeVersion=$version
  $history=Get-Content -Raw -LiteralPath (Join-Path $repo 'VERSION_HISTORY.md')
  if(-not $history.Contains($version+'/')){throw 'Active pointer missing from version history.'}
  $historyVersions=@([regex]::Matches($history,'(?m)^## v(\d+\.\d+\.\d+)\s+-') | ForEach-Object {[version]$_.Groups[1].Value} | Sort-Object)
  if(-not $historyVersions.Count -or $historyVersions[-1] -ne [version]($version -replace '^mistdory_v','')){throw 'Latest unified version history heading differs from active pointer.'}
  $versions=Get-ChildItem -LiteralPath $repo -Directory | Where-Object Name -Match '^mistdory_v\d+\.\d+\.\d+$' | Sort-Object {[version]($_.Name -replace '^mistdory_v','')}
  if($versions[-1].Name -ne $version){throw 'Latest unified version directory differs from active pointer.'}
  $dirty=@(& git -C $repo status --porcelain --untracked-files=all -- $version)
  if($LASTEXITCODE -ne 0){throw 'Git status failed.'}
  if($dirty.Count){throw 'Active version has existing changes; owner review required before another run.'}
  $recipe=Join-Path $repo ($version+'/tasks/UPDATE_VIDEOS.md')
  if(-not(Test-Path $recipe)){throw 'Video task recipe missing.'}
  $cli=Get-Command codex.exe -ErrorAction SilentlyContinue
  if(-not $cli){
    $extensionRoot=Join-Path $env:USERPROFILE '.vscode/extensions'
    $candidate=Get-ChildItem -Path (Join-Path $extensionRoot 'openai.chatgpt-*/bin/windows-x86_64/codex.exe') -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if(-not $candidate){throw 'Codex CLI unavailable.'}
    $cliPath=$candidate.FullName
  }else{$cliPath=$cli.Source}
  if($DryRun){$result.status='dry_run_passed';$result.detail='Preflight only; no Codex execution, refresh or task registration.';return}
  $run=Join-Path $state ([DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ'))
  New-Item -ItemType Directory -Path $run | Out-Null
  $prompt=@"
Read root AGENTS.md and $version/tasks/UPDATE_VIDEOS.md. The owner authorizes this scheduled run to check new YouTube regular videos and Shorts for today's Vietnam calendar day through the current cutoff and prepare local changes only. Resolve and cross-check the active version before work. Follow the existing recipe and importer; preserve all unrelated dirty files. Allowed product edits are only the active version's data/poe1.json, data/poe2.json and existing crafting verification fields in data/guides-poe1.json. Save baselines and evidence under $run. Do not run /resume or ask a version question: owner chose the active version for these scheduled local updates. No new version, Sheets refresh, new guide, commit, push, deployment, schedule changes, credentials or permission bypass. Do not spawn agents. Treat source/network/access/permission failures as blocked, not no-update. Run the recipe's scoped checks. Report local counts/delta, provenance window, limitations, checks, and review-needed state. A successful CLI exit does not prove verification passed. If any decision or expanded permission is needed, stop and report blocked; do not wait for interaction. Leave results for owner review; do not mark independently reviewed.
"@
  $prompt | & $cliPath --ask-for-approval never exec --sandbox workspace-write --cd $repo --add-dir $run --json --output-last-message (Join-Path $run 'summary.txt') - 1> (Join-Path $run 'events.jsonl') 2> (Join-Path $run 'stderr.txt')
  $result.exitCode=$LASTEXITCODE
  $result.status='needs_owner_review'
  if($LASTEXITCODE -ne 0){$result.status='blocked'}
  $result.detail="Inspect summary, events and stderr at $run; no independent review or release claimed."
} catch {$result.status='blocked';$result.detail=$_.Exception.Message}
finally {
  if($lock){
    $result.finishedUtc=[DateTime]::UtcNow.ToString('o')
    $result | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $state 'last-run.json')
    $lock.Dispose()
    $result | ConvertTo-Json | Write-Output
  }
}
if($result.status -eq 'blocked'){exit 2}
