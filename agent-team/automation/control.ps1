param([ValidateSet('Enable','Pause','Resume','Status')][string]$Action='Status')
$ErrorActionPreference='Stop'
$repo=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$state=Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'MistDoryAutomation'
$taskName='MistDory-YouTube-LocalReview'
New-Item -ItemType Directory -Force -Path $state | Out-Null
$pause=Join-Path $state 'paused'
if($Action -eq 'Status') {
  $task=Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
  [pscustomobject]@{TaskRegistered=[bool]$task; TaskState=$task.State; Paused=(Test-Path $pause); StateDirectory=$state}
  if(Test-Path (Join-Path $state 'last-run.json')) {Get-Content (Join-Path $state 'last-run.json')}
  return
}
if($Action -eq 'Pause') {
  Set-Content -LiteralPath $pause -Value 'Owner paused future runs; an active run is not killed.'
  $task=Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
  if($task){Disable-ScheduledTask -TaskName $taskName | Out-Null}
  return
}
if($Action -eq 'Resume') {
  if((Get-TimeZone).Id -ne 'SE Asia Standard Time'){throw 'Expected UTC+07 SE Asia Standard Time before resuming.'}
  $task=Get-ScheduledTask -TaskName $taskName -ErrorAction Stop
  Enable-ScheduledTask -TaskName $taskName | Out-Null
  if(Test-Path $pause){Remove-Item -LiteralPath $pause}
  return
}
# Registration is an explicit owner action; this script is never invoked by setup.
if((Get-TimeZone).Id -ne 'SE Asia Standard Time'){throw 'Set the intended Windows timezone interactively before enabling; expected UTC+07 SE Asia Standard Time.'}
if(Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue){throw 'Task already exists; use Status or Resume. No overwrite performed.'}
$script=Join-Path $PSScriptRoot 'run.ps1'
$shell=Join-Path $PSHOME 'powershell.exe'
$arguments='-NoProfile -NonInteractive -WindowStyle Hidden -File "'+$script+'"'
$taskAction=New-ScheduledTaskAction -Execute $shell -Argument $arguments -WorkingDirectory $repo
$triggers=@(New-ScheduledTaskTrigger -Daily -At '08:00'; New-ScheduledTaskTrigger -Daily -At '20:00')
$principal=New-ScheduledTaskPrincipal -UserId ([Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
$settings=New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Hours 2)
Register-ScheduledTask -TaskName $taskName -Action $taskAction -Trigger $triggers -Principal $principal -Settings $settings | Out-Null
if(Test-Path $pause){Remove-Item -LiteralPath $pause}
