# MOCKED run of a generated installer on Linux PowerShell 7.
# Every Probe-* function is replaced by a fake driven by a JSON scenario. The
# installer's own logic runs unchanged. This proves LOGIC only. It proves nothing
# about Windows, WinGet, UAC, ACLs or Office.
param([Parameter(Mandatory)][string]$Path, [Parameter(Mandatory)][string]$ScenarioFile)
. (Join-Path $PSScriptRoot 'engine-parts.ps1')
$parts = Get-EnginePart $Path
$global:SC = Get-Content -Raw -LiteralPath $ScenarioFile | ConvertFrom-Json
$global:Calls = $ScenarioFile + '.calls.jsonl'
$global:Counters = @{}
$global:Sim = @{ files = @{}; uninstall = @(); c2r = $null; odt = $null }

function global:Get-Prop($o, [string]$n, $default) {
  if ($null -eq $o) { return $default }
  $p = $o.PSObject.Properties[$n]
  if ($p) { return $p.Value }
  return $default
}
function global:Record($kind, $data) {
  $line = (@{ kind = $kind; data = $data } | ConvertTo-Json -Compress -Depth 6)
  [IO.File]::AppendAllText($global:Calls, $line + "`n")
}
function global:Apply-Effect($fx) {
  if (-not $fx) { return }
  foreach ($f in @($fx.files)) { if ($f) { $global:Sim.files[$f.path] = $f.version } }
  foreach ($u in @($fx.uninstall)) { if ($u) { $global:Sim.uninstall += $u } }
  if ($fx.PSObject.Properties['c2r']) { $global:Sim.c2r = $fx.c2r }
  if ($fx.PSObject.Properties['odtPath']) { $global:Sim.odt = $fx.odtPath }
}
function global:Next-Plan($table, [string]$key) {
  $plan = @(Get-Prop $table $key $null)
  if ($plan.Count -eq 0 -or $null -eq $plan[0]) { return $null }
  $n = 0
  if ($global:Counters.ContainsKey($key)) { $n = [int]$global:Counters[$key] }
  $global:Counters[$key] = $n + 1
  $idx = [math]::Min($n, $plan.Count - 1)
  return $plan[$idx]
}
# initial simulated state
foreach ($f in @($global:SC.files)) { if ($f) { $global:Sim.files[$f.path] = $f.version } }
foreach ($u in @($global:SC.uninstall)) { if ($u) { $global:Sim.uninstall += $u } }
$global:Sim.c2r = Get-Prop $global:SC 'c2r' $null
$global:Sim.odt = Get-Prop $global:SC 'odtPath' $null
$global:Answers = @(Get-Prop $global:SC 'answers' @())
$global:AnswerIdx = 0

$overrides = @'
function Probe-IsAdmin { [bool](Get-Prop $global:SC 'isAdmin' $true) }
function Probe-Identity {
  $i = Get-Prop $global:SC 'identity' $null
  [pscustomobject]@{ Name = (Get-Prop $i 'name' 'PHD\admin.user'); Sid = (Get-Prop $i 'sid' 'S-1-5-21-111-222-333-1001') }
}
function Probe-EnvValue([string]$Name) { Get-Prop (Get-Prop $global:SC 'env' $null) $Name $null }
function Probe-OsInfo {
  $o = Get-Prop $global:SC 'os' $null
  [pscustomobject]@{
    Caption = (Get-Prop $o 'caption' 'Microsoft Windows 11 Pro'); Version = (Get-Prop $o 'version' '10.0.22631')
    Build = [int](Get-Prop $o 'build' 22631); Is64Os = [bool](Get-Prop $o 'is64Os' $true); Is64Proc = [bool](Get-Prop $o 'is64Proc' $true)
    Host = 'TESTPC'; PSVersion = '5.1.mock'
  }
}
function Probe-KnownFolders { [pscustomobject]@{ PF = 'C:\Program Files'; PF86 = 'C:\Program Files (x86)' } }
function Probe-DataRoot { [string]$global:SC.dataRoot }
function Probe-FreeMB { [int](Get-Prop $global:SC 'freeMB' 200000) }
function Probe-PendingReboot { [bool](Get-Prop $global:SC 'pendingReboot' $false) }
function Probe-TcpReach([string]$HostName, [int]$Port) { [bool](Get-Prop (Get-Prop $global:SC 'tcp' $null) $HostName $true) }
function Probe-WinGetCandidates { @(Get-Prop $global:SC 'wingetCandidates' @('C:\mock\winget.exe')) }
function Probe-WinGetRun([string]$Path, [string[]]$Arguments, [bool]$Echo, [int]$TimeoutSec, [string]$WorkDir, [bool]$KillOnTimeout) {
  Record 'winget' @{ path = $Path; args = $Arguments; timeoutSec = $TimeoutSec; kill = $KillOnTimeout }
  if ($Arguments[0] -eq '--version') {
    $v = Get-Prop (Get-Prop $global:SC 'wingetWorks' $null) $Path $null
    if ($v) { return [pscustomobject]@{ ExitCode = 0; Output = [string]$v; TimedOut = $false; Process = $null } }
    return [pscustomobject]@{ ExitCode = -2147024894; Output = 'The system cannot find the file specified.'; TimedOut = $false; Process = $null }
  }
  if ($Arguments[0] -eq 'source') {
    return [pscustomobject]@{ ExitCode = 0; Output = (Get-Prop $global:SC 'sourceOutput' "Name    Argument`nwinget  https://cdn.winget.microsoft.com/cache"); TimedOut = $false; Process = $null }
  }
  $id = $Arguments[2]
  $step = Next-Plan (Get-Prop $global:SC 'wingetInstall' $null) $id
  $code = 0
  if ($step -and (Get-Prop $step 'timedOut' $false)) {
    $global:PendingGrace = $step
    Apply-Effect (Get-Prop $step 'effectOnTimeout' $null)
    return [pscustomobject]@{ ExitCode = $null; Output = 'mock partial output'; TimedOut = $true; Process = 'fake-process' }
  }
  if ($step) { $code = [int](Get-Prop $step 'code' 0); if ($code -eq 0 -or (Get-Prop $step 'applyOnFailure' $false)) { Apply-Effect (Get-Prop $step 'effect' $null) } }
  if ($Echo) { Write-Host ('    mock winget ' + ($Arguments -join ' ')) }
  [pscustomobject]@{ ExitCode = $code; Output = 'mock winget output'; TimedOut = $false; Process = $null }
}
function Probe-WaitProcess($Proc, [int]$Sec) {
  Record 'wait' @{ sec = $Sec }
  $st = $global:PendingGrace
  $g = Get-Prop $st 'exitsInGrace' $null
  if ($null -ne $g) { Apply-Effect (Get-Prop $st 'graceEffect' $null); return [pscustomobject]@{ Exited = $true; ExitCode = [int]$g } }
  [pscustomobject]@{ Exited = $false; ExitCode = $null }
}
function Probe-FileVersion([string]$Path) { if ($global:Sim.files.ContainsKey($Path)) { [string]$global:Sim.files[$Path] } else { $null } }
function Probe-UninstallEntries { @($global:Sim.uninstall | ForEach-Object { [pscustomobject]@{ DisplayName = $_.DisplayName; DisplayVersion = $_.DisplayVersion; Publisher = '' } }) }
function Probe-C2R { if ($global:Sim.c2r) { [pscustomobject]@{ ProductReleaseIds = [string]$global:Sim.c2r.ProductReleaseIds; Platform = [string]$global:Sim.c2r.Platform; Version = [string]$global:Sim.c2r.Version } } else { $null } }
function Probe-FindOdt { $global:Sim.odt }
function Probe-RunOdt([string]$Setup, [string]$ConfigPath, [int]$TimeoutSec) {
  Record 'odt' @{ setup = $Setup; config = (Get-Content -Raw -LiteralPath $ConfigPath); timeoutSec = $TimeoutSec }
  $step = Next-Plan (Get-Prop $global:SC 'odtRun' $null) 'run'
  if (-not $step) { return [pscustomobject]@{ ExitCode = 0; TimedOut = $false; Process = $null } }
  if (Get-Prop $step 'timedOut' $false) {
    $global:PendingGrace = $step
    return [pscustomobject]@{ ExitCode = $null; TimedOut = $true; Process = 'fake-process' }
  }
  $code = [int](Get-Prop $step 'code' 0)
  if ($code -eq 0 -or $code -eq 3010) { Apply-Effect (Get-Prop $step 'effect' $null) }
  [pscustomobject]@{ ExitCode = $code; TimedOut = $false; Process = $null }
}
function Probe-ProtectDirectory([string]$Path, $Spec) {
  Record 'protect' @{ path = $Path; owner = $Spec.Owner; full = @($Spec.FullControl); readExec = @($Spec.ReadAndExecute); trusted = @($Spec.TrustedOwners) }
  $f = Get-Prop $global:SC 'protectFails' $null
  if ($f) { throw [string]$f }
  New-Item -ItemType Directory -Force -Path $Path | Out-Null
}
function Probe-EnsureSubdir([string]$Path) { New-Item -ItemType Directory -Force -Path $Path | Out-Null }
function Probe-Elevate([string]$SelfPath, [string]$Token) {
  Record 'elevate' @{ self = $SelfPath; token = $Token }
  $r = Get-Prop $global:SC 'elevateResult' $null
  [pscustomobject]@{ Launched = [bool](Get-Prop $r 'launched' $true); Error = [string](Get-Prop $r 'error' '') }
}
function Probe-AcquireMutex([string]$Name) {
  Record 'mutex' @{ name = $Name }
  [pscustomobject]@{ Acquired = (-not [bool](Get-Prop $global:SC 'mutexHeld' $false)); Mutex = $null }
}
function Probe-ReleaseMutex($Handle) { Record 'mutex-release' @{} }
function Probe-Ask([string]$Prompt) {
  Record 'ask' @{ prompt = $Prompt }
  $a = ''
  if ($global:AnswerIdx -lt $global:Answers.Count) { $a = [string]$global:Answers[$global:AnswerIdx] }
  $global:AnswerIdx++
  $a
}
function Probe-Pause { Record 'pause' @{} }
'@

Invoke-Expression ($parts.A + "`n" + $overrides + "`n" + $parts.B + "`n" + $parts.C)
