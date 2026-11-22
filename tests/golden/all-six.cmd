@echo off
setlocal
set "PHD_SELF=%~f0"
set "PHD_CTX=%~1"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:PHD_SELF); $i=$t.IndexOf('#'+'PS-START'); Invoke-Expression $t.Substring($i)"
exit /b %ERRORLEVEL%
#PS-START

$ErrorActionPreference = 'Continue'
$Host.UI.RawUI.WindowTitle = 'PHD Onboarding Tool - Installer'

# ==== 0. Data built into this file (from the trusted registry) ==================
$Meta = @{
  ToolVersion     = '2.0.0-dev.2b.1'
  RegistryVersion = '1.1.0'
  BuildChannel    = 'unsigned-development'
  GeneratedAt     = 'not-recorded'
}

$Apps = @(
  @{ AppId = 'google-chrome'; Name = 'Google Chrome'; Method = 'winget'; WingetId = 'Google.Chrome'; VerifyRegex = '^Google Chrome$'; VerifyFiles = @('{PF}\Google\Chrome\Application\chrome.exe', '{PF86}\Google\Chrome\Application\chrome.exe'); MinFreeMB = 1024; TimeoutMin = 15 },
  @{ AppId = 'microsoft-365'; Name = 'Microsoft 365 Apps'; Method = 'office'; MinFreeMB = 10240; TimeoutMin = 90 },
  @{ AppId = 'vlc'; Name = 'VLC Media Player'; Method = 'winget'; WingetId = 'VideoLAN.VLC'; VerifyRegex = '^VLC media player$'; VerifyFiles = @('{PF}\VideoLAN\VLC\vlc.exe', '{PF86}\VideoLAN\VLC\vlc.exe'); MinFreeMB = 1024; TimeoutMin = 15 },
  @{ AppId = 'winrar'; Name = 'WinRAR'; Method = 'winget'; WingetId = 'RARLab.WinRAR'; VerifyRegex = '^WinRAR( [0-9.]+)?( \((32|64)-bit\))?$'; VerifyFiles = @('{PF}\WinRAR\WinRAR.exe', '{PF86}\WinRAR\WinRAR.exe'); MinFreeMB = 1024; TimeoutMin = 15 },
  @{ AppId = 'anydesk'; Name = 'AnyDesk'; Method = 'winget'; WingetId = 'AnyDesk.AnyDesk'; VerifyRegex = '^AnyDesk$'; VerifyFiles = @('{PF86}\AnyDesk\AnyDesk.exe', '{PF}\AnyDesk\AnyDesk.exe'); MinFreeMB = 1024; TimeoutMin = 20 },
  @{ AppId = 'hp-support-assistant'; Name = 'HP Support Assistant'; Method = 'winget'; WingetId = 'HP.SupportAssistant'; VerifyRegex = '^HP Support Assistant$'; VerifyFiles = @(); MinFreeMB = 1024; TimeoutMin = 30 }
)

$Office = @{
  ProductId = 'O365ProPlusRetail'
  Edition   = '64'
  Channel   = 'Current'
  Language  = 'MatchOS'
  Display   = 'Full'
}

# Policy values. These are decisions, not facts about Windows.
$Policy = @{
  MinBuild      = 17763
  MaxRounds     = 3
  MutexName     = 'Global\PHDOnboardingInstaller'
  ReachHosts    = @('cdn.winget.microsoft.com', 'officecdn.microsoft.com')
  OfficeMinFree = 10240
  GraceSec      = 120    # extra wait after a time limit, before reporting an installer as still running
  ProbeTimeoutSec = 60   # read-only queries (version, source list) only
  OdtFetchMin   = 15     # time limit for fetching the Office Deployment Tool
}

# Folder protection (applied to the log root). SIDs, so names and languages do not matter.
# Full logs: SYSTEM and Administrators only, plus any reader SIDs the registry names
# (for example an IT provisioning group). Standard users get NO access to the logs.
$LogReaders = @()
$AclSpec = @{
  Owner          = 'S-1-5-32-544'                       # Administrators
  TrustedOwners  = @('S-1-5-32-544', 'S-1-5-18')        # Administrators, SYSTEM
  FullControl    = @('S-1-5-18', 'S-1-5-32-544')        # SYSTEM, Administrators
  ReadAndExecute = @($LogReaders)
}
# Sanitised completion summary only: standard users may read it.
$AclSpecSummary = @{
  Owner          = 'S-1-5-32-544'
  TrustedOwners  = @('S-1-5-32-544', 'S-1-5-18')
  FullControl    = @('S-1-5-18', 'S-1-5-32-544')
  ReadAndExecute = @('S-1-5-32-545') + @($LogReaders)   # Users + readers
}

# Statuses
$Stat = @{
  Installed = 'Installed and verified'
  Already   = 'Already installed and verified'
  VerFail   = 'Installed but verification failed'
  Failed    = 'Failed'
  Skipped   = 'Skipped'
  Restart   = 'Requires restart'
  Manual    = 'Requires manual intervention'
}

# WinGet exit codes (signed 32-bit). Source: Microsoft's list as reproduced by
# third parties. NOT yet confirmed on a PHD device.
$WinGetCode = @{
  NotFound      = -1978335212   # 0x8A150014
  NotApplicable = -1978335189   # 0x8A15002B
  AlreadyThere  = -1978335135   # 0x8A150061
  RebootToFinish = -1978334967  # 0x8A150109
  RebootToInstall = -1978334966 # 0x8A15010A
  RebootStarted = -1978334965   # 0x8A15010B
}

# ==== 1. Probes: the ONLY functions that touch Windows ==========================
# Everything below this section calls these. Tests replace them with fakes, so a
# passing test says the LOGIC is right. It says nothing about Windows itself.

function Probe-IsAdmin {
  ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Probe-Identity {
  $id = [Security.Principal.WindowsIdentity]::GetCurrent()
  [pscustomobject]@{ Name = $id.Name; Sid = $id.User.Value }
}

function Probe-EnvValue([string]$Name) {
  [Environment]::GetEnvironmentVariable($Name)
}

function Probe-OsInfo {
  $os = Get-CimInstance -ClassName Win32_OperatingSystem
  [pscustomobject]@{
    Caption   = [string]$os.Caption
    Version   = [string]$os.Version
    Build     = [int]$os.BuildNumber
    Is64Os    = [Environment]::Is64BitOperatingSystem
    Is64Proc  = [Environment]::Is64BitProcess
    Host      = $env:COMPUTERNAME
    PSVersion = $PSVersionTable.PSVersion.ToString()
  }
}

function Probe-KnownFolders {
  $pf = $env:ProgramW6432
  if (-not $pf) { $pf = $env:ProgramFiles }
  [pscustomobject]@{ PF = $pf; PF86 = ${env:ProgramFiles(x86)} }
}

function Probe-DataRoot {
  Join-Path $env:ProgramData 'PHD Onboarding'
}

function Probe-FreeMB {
  $d = $env:SystemDrive
  if (-not $d) { $d = 'C:' }
  $disk = Get-CimInstance -ClassName Win32_LogicalDisk -Filter ("DeviceID='{0}'" -f $d)
  [int][math]::Floor($disk.FreeSpace / 1MB)
}

function Probe-PendingReboot {
  $keys = @(
    'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending',
    'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired'
  )
  foreach ($k in $keys) { if (Test-Path -LiteralPath $k) { return $true } }
  return $false
}

function Probe-TcpReach([string]$HostName, [int]$Port) {
  $c = New-Object System.Net.Sockets.TcpClient
  try {
    $a = $c.BeginConnect($HostName, $Port, $null, $null)
    if (-not $a.AsyncWaitHandle.WaitOne(3000)) { return $false }
    $c.EndConnect($a)
    return $true
  } catch { return $false } finally { $c.Close() }
}

# Every place WinGet might be. The first one that actually runs wins.
function Probe-WinGetCandidates {
  $out = @()
  $cmd = Get-Command winget.exe -ErrorAction SilentlyContinue
  if ($cmd) { $out += $cmd.Source }
  try {
    foreach ($p in @(Get-AppxPackage -AllUsers -Name 'Microsoft.DesktopAppInstaller' -ErrorAction Stop)) {
      if ($p.InstallLocation) { $out += (Join-Path $p.InstallLocation 'winget.exe') }
    }
  } catch { }
  if ($env:ProgramFiles) {
    $glob = Join-Path $env:ProgramFiles 'WindowsApps\Microsoft.DesktopAppInstaller_*_8wekyb3d8bbwe\winget.exe'
    foreach ($g in @(Get-ChildItem -Path $glob -ErrorAction SilentlyContinue | Sort-Object FullName -Descending)) { $out += $g.FullName }
  }
  @($out | Where-Object { $_ } | Select-Object -Unique)
}

# Reads a file another process is still writing.
function Probe-ReadShared([string]$Path) {
  try {
    $fs = New-Object IO.FileStream($Path, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::ReadWrite)
    $sr = New-Object IO.StreamReader($fs)
    try { return $sr.ReadToEnd() } finally { $sr.Dispose() }
  } catch { return '' }
}

# Runs a program with a time limit. On timeout the program is NOT terminated unless
# $KillOnTimeout is set, which only the read-only queries (version, source list) use.
# A timed-out run returns TimedOut = $true and the live Process for the caller to judge.
function Probe-WinGetRun([string]$Path, [string[]]$Arguments, [bool]$Echo, [int]$TimeoutSec, [string]$WorkDir, [bool]$KillOnTimeout) {
  $outF = Join-Path $WorkDir ('run-{0}.out' -f [guid]::NewGuid().ToString('N'))
  $errF = $outF + '.err'
  $p = $null
  try {
    $p = Start-Process -FilePath $Path -ArgumentList $Arguments -NoNewWindow -PassThru -RedirectStandardOutput $outF -RedirectStandardError $errF
    $null = $p.Handle
  } catch {
    return [pscustomobject]@{ ExitCode = -1; Output = ('Could not start: ' + $_.Exception.Message); TimedOut = $false; Process = $null }
  }
  $shown = 0
  $deadline = (Get-Date).AddSeconds($TimeoutSec)
  $lines = @()
  while ($true) {
    $done = $p.HasExited
    $text = (Probe-ReadShared $outF) + "`n" + (Probe-ReadShared $errF)
    $lines = @($text -split "`r?`n" | Where-Object { $_ -notmatch '^\s*[-\\|/]?\s*$' })
    if ($Echo) {
      while ($shown -lt $lines.Count) { Write-Host ('    ' + $lines[$shown]); $shown++ }
    }
    if ($done) { break }
    if ((Get-Date) -gt $deadline) { break }
    Start-Sleep -Milliseconds 500
  }
  $timedOut = -not $p.HasExited
  if ($timedOut -and $KillOnTimeout) {
    try { $p.Kill() } catch { }
    [void]$p.WaitForExit(5000)
  }
  if ($p.HasExited) {
    Remove-Item -LiteralPath $outF, $errF -ErrorAction SilentlyContinue
    return [pscustomobject]@{ ExitCode = [int]$p.ExitCode; Output = ($lines -join "`n"); TimedOut = $timedOut; Process = $null }
  }
  [pscustomobject]@{ ExitCode = $null; Output = ($lines -join "`n"); TimedOut = $true; Process = $p }
}

function Probe-WaitProcess($Proc, [int]$Sec) {
  $exited = $Proc.WaitForExit($Sec * 1000)
  $code = $null
  if ($exited) { $code = [int]$Proc.ExitCode }
  [pscustomobject]@{ Exited = $exited; ExitCode = $code }
}

# $null if the file is missing, otherwise its version text ('unknown' if none).
function Probe-FileVersion([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { return $null }
  $v = (Get-Item -LiteralPath $Path).VersionInfo.ProductVersion
  if (-not $v) { return 'unknown' }
  return [string]$v
}

# Machine-wide uninstall registrations only (HKLM, both registry views).
function Probe-UninstallEntries {
  $out = @()
  foreach ($view in @([Microsoft.Win32.RegistryView]::Registry64, [Microsoft.Win32.RegistryView]::Registry32)) {
    try {
      $base = [Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]::LocalMachine, $view)
      $key = $base.OpenSubKey('SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall')
      if (-not $key) { continue }
      foreach ($n in $key.GetSubKeyNames()) {
        $sk = $key.OpenSubKey($n)
        if (-not $sk) { continue }
        $dn = $sk.GetValue('DisplayName')
        if ($dn) {
          $out += [pscustomobject]@{ DisplayName = [string]$dn; DisplayVersion = [string]$sk.GetValue('DisplayVersion'); Publisher = [string]$sk.GetValue('Publisher') }
        }
      }
    } catch { }
  }
  $out
}

# $null when there is no Click-to-Run Office.
function Probe-C2R {
  $k = 'HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration'
  if (-not (Test-Path -LiteralPath $k)) { return $null }
  $p = Get-ItemProperty -LiteralPath $k -ErrorAction SilentlyContinue
  [pscustomobject]@{ ProductReleaseIds = [string]$p.ProductReleaseIds; Platform = [string]$p.Platform; Version = [string]$p.VersionToReport }
}

function Probe-FindOdt {
  $roots = @($env:ProgramFiles, ${env:ProgramFiles(x86)}) | Where-Object { $_ }
  foreach ($r in $roots) {
    $hit = Get-ChildItem -Path (Join-Path $r 'OfficeDeploymentTool*') -Filter setup.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($hit) { return $hit.FullName }
  }
  return $null
}

function Probe-RunOdt([string]$Setup, [string]$ConfigPath, [int]$TimeoutSec) {
  $p = Start-Process -FilePath $Setup -ArgumentList ('/configure "' + $ConfigPath + '"') -PassThru
  $null = $p.Handle
  if ($p.WaitForExit($TimeoutSec * 1000)) {
    return [pscustomobject]@{ ExitCode = [int]$p.ExitCode; TimedOut = $false; Process = $null }
  }
  [pscustomobject]@{ ExitCode = $null; TimedOut = $true; Process = $p }
}

# Creates (if needed) and locks down the log root. Throws when it cannot be made safe.
function Probe-ProtectDirectory([string]$Path, $Spec) {
  if (Test-Path -LiteralPath $Path) {
    $item = Get-Item -LiteralPath $Path -Force
    if (-not $item.PSIsContainer) { throw 'The log location is a file, not a folder.' }
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'The log location is a link (reparse point). Refusing to use it.' }
    $owner = (Get-Acl -LiteralPath $Path).GetOwner([Security.Principal.SecurityIdentifier]).Value
    if ($Spec.TrustedOwners -notcontains $owner) { throw ('The log folder already exists and is owned by ' + $owner + '. Refusing to use it.') }
  } else {
    New-Item -ItemType Directory -Path $Path -Force | Out-Null
  }
  $acl = New-Object System.Security.AccessControl.DirectorySecurity
  $acl.SetOwner((New-Object Security.Principal.SecurityIdentifier($Spec.Owner)))
  $acl.SetAccessRuleProtection($true, $false)
  $inherit = [Security.AccessControl.InheritanceFlags]'ContainerInherit,ObjectInherit'
  $none = [Security.AccessControl.PropagationFlags]::None
  $allow = [Security.AccessControl.AccessControlType]::Allow
  foreach ($sid in $Spec.FullControl) {
    $acl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule((New-Object Security.Principal.SecurityIdentifier($sid)), 'FullControl', $inherit, $none, $allow)))
  }
  foreach ($sid in $Spec.ReadAndExecute) {
    $acl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule((New-Object Security.Principal.SecurityIdentifier($sid)), 'ReadAndExecute', $inherit, $none, $allow)))
  }
  Set-Acl -LiteralPath $Path -AclObject $acl
}

# A subfolder of the protected root. Refuses links.
function Probe-EnsureSubdir([string]$Path) {
  if (Test-Path -LiteralPath $Path) {
    $item = Get-Item -LiteralPath $Path -Force
    if (-not $item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw ('Refusing to use ' + $Path) }
  } else {
    New-Item -ItemType Directory -Path $Path -Force | Out-Null
  }
}

function Probe-Elevate([string]$SelfPath, [string]$Token) {
  $arg = '/c ""' + $SelfPath + '" ' + $Token + '"'
  try {
    Start-Process -FilePath $env:ComSpec -ArgumentList $arg -Verb RunAs -ErrorAction Stop
    [pscustomobject]@{ Launched = $true; Error = '' }
  } catch {
    [pscustomobject]@{ Launched = $false; Error = $_.Exception.Message }
  }
}

function Probe-AcquireMutex([string]$Name) {
  $created = $false
  $m = New-Object System.Threading.Mutex($false, $Name, [ref]$created)
  $got = $false
  try { $got = $m.WaitOne(0) } catch [System.Threading.AbandonedMutexException] { $got = $true }
  if (-not $got) { $m.Dispose(); $m = $null }
  [pscustomobject]@{ Acquired = $got; Mutex = $m }
}

function Probe-ReleaseMutex($Handle) {
  if ($Handle -and $Handle.Mutex) { try { $Handle.Mutex.ReleaseMutex() } catch { }; $Handle.Mutex.Dispose() }
}

function Probe-Ask([string]$Prompt) { Read-Host $Prompt }

function Probe-Pause {
  Write-Host ''
  [void](Read-Host 'Press Enter to close this window')
}

# ==== 2. Logic ===================================================================

$script:LogFile = $null
$script:StateDir = $null

function Write-Log([string]$Message) {
  if (-not $script:LogFile) { return }
  $line = '{0}  {1}{2}' -f (Get-Date -Format 'HH:mm:ss'), $Message, "`r`n"
  try { [IO.File]::AppendAllText($script:LogFile, $line, (New-Object Text.UTF8Encoding($false))) } catch { }
}

function IsoNow { (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ') }

# ---- Identity token (original user -> elevated process) -------------------------
# The token is a CLAIM made by whatever started this file. It is used for labels in
# the log and report only. No decision depends on it.
function ConvertTo-PhdToken([string]$Name, [string]$Sid) {
  $json = (@{ u = $Name; s = $Sid } | ConvertTo-Json -Compress)
  $b = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json))
  $b.TrimEnd('=').Replace('+', '-').Replace('/', '_')
}

function ConvertFrom-PhdToken([string]$Token) {
  if (-not $Token) { return $null }
  if ($Token -notmatch '^[A-Za-z0-9_-]{1,512}$') { return $null }
  try {
    $b = $Token.Replace('-', '+').Replace('_', '/')
    while ($b.Length % 4 -ne 0) { $b += '=' }
    $o = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b)) | ConvertFrom-Json
    $u = [string]$o.u
    $sidv = [string]$o.s
    if ($u -notmatch '^[\w .\\@''-]{1,128}$') { return $null }
    if ($sidv -notmatch '^S-1-\d+(-\d+){1,14}$') { return $null }
    return [pscustomobject]@{ Name = $u; Sid = $sidv }
  } catch { return $null }
}

function Get-ContextMode([bool]$IsAdmin, $Current, $Claim, [string]$RawClaim) {
  if (-not $RawClaim) {
    if ($IsAdmin) { return 'direct-admin' }
    return 'unknown-context'
  }
  if (-not $Claim) { return 'unknown-context' }
  if ($Claim.Sid -eq $Current.Sid) { return 'same-account-elevation' }
  return 'different-account-elevation'
}

function Get-RunContext {
  $cur = Probe-Identity
  $raw = Probe-EnvValue 'PHD_CTX'
  $claim = ConvertFrom-PhdToken $raw
  $admin = [bool](Probe-IsAdmin)
  $orig = $null
  if ($claim) { $orig = $claim.Name }
  [pscustomobject]@{
    IsAdmin = $admin
    Identity = $cur
    HasToken = [bool]$raw
    Claim = $claim
    Mode = (Get-ContextMode $admin $cur $claim $raw)
    ElevatedUser = $cur.Name
    OriginalUserClaimed = $orig
    InstallTarget = 'machine-wide'
  }
}

# ---- WinGet resolution ----------------------------------------------------------
function Resolve-WinGet {
  $tried = @()
  foreach ($p in @(Probe-WinGetCandidates)) {
    $r = Probe-WinGetRun $p @('--version') $false $Policy.ProbeTimeoutSec $script:StateDir $true
    $ver = ([string]$r.Output).Trim()
    $note = 'exit ' + $r.ExitCode
    if ($r.ExitCode -eq 0 -and $ver -match '^v?\d+\.\d+') {
      $tried += [pscustomobject]@{ Path = $p; Note = $note + ', works' }
      return [pscustomobject]@{ Available = $true; Path = $p; Version = $ver.TrimStart('v'); Tried = $tried }
    }
    $tried += [pscustomobject]@{ Path = $p; Note = $note + ', not usable' }
  }
  [pscustomobject]@{ Available = $false; Path = $null; Version = $null; Tried = $tried }
}

$WinGetRemedy = 'WinGet (App Installer) is not usable for this administrator account. Install or update App Installer from the Microsoft Store while signed in as this account, or run this file from an administrator login that already has it, then run it again. This tool never installs WinGet itself.'

# ---- Verification ---------------------------------------------------------------
function Test-AppVerified($App) {
  $kf = Probe-KnownFolders
  $exe = $null
  foreach ($t in @($App.VerifyFiles)) {
    $p = ([string]$t).Replace('{PF}', [string]$kf.PF).Replace('{PF86}', [string]$kf.PF86)
    $v = Probe-FileVersion $p
    if ($null -ne $v) { $exe = [pscustomobject]@{ Path = $p; Version = $v }; break }
  }
  $reg = $null
  if ($App.VerifyRegex) {
    foreach ($e in @(Probe-UninstallEntries)) {
      if ($e.DisplayName -match $App.VerifyRegex) { $reg = $e; break }
    }
  }
  $strength = 'none'
  if ($exe -and $reg) { $strength = 'both' } elseif ($exe) { $strength = 'executable' } elseif ($reg) { $strength = 'registration' }
  $ver = $null
  if ($exe -and $exe.Version -ne 'unknown') { $ver = $exe.Version } elseif ($reg -and $reg.DisplayVersion) { $ver = $reg.DisplayVersion }
  [pscustomobject]@{
    Found = [bool]($exe -or $reg)
    Strength = $strength
    Version = $ver
    Executable = $(if ($exe) { $exe.Path } else { $null })
    Registration = $(if ($reg) { $reg.DisplayName } else { $null })
  }
}

# Existing Office is only ever inspected, never changed (decision D4).
function Get-OfficeState {
  $c = Probe-C2R
  if ($c) {
    $ids = @(([string]$c.ProductReleaseIds).Split(',') | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    if ($ids -contains $Office.ProductId) {
      return [pscustomobject]@{ State = 'Target'; Ids = $ids; Platform = $c.Platform; Version = $c.Version; Detail = ('Click-to-Run: ' + ($ids -join ', ') + ' (' + $c.Platform + ')') }
    }
    if ($ids.Count -gt 0) {
      return [pscustomobject]@{ State = 'Other'; Ids = $ids; Platform = $c.Platform; Version = $c.Version; Detail = ('A different Office edition is installed: ' + ($ids -join ', ')) }
    }
    return [pscustomobject]@{ State = 'Other'; Ids = @(); Platform = $c.Platform; Version = $c.Version; Detail = 'An Office Click-to-Run record exists but lists no product. Its state is uncertain.' }
  }
  foreach ($e in @(Probe-UninstallEntries)) {
    if ($e.DisplayName -match '^Microsoft (Office|365)\b') {
      return [pscustomobject]@{ State = 'Other'; Ids = @(); Platform = ''; Version = $e.DisplayVersion; Detail = ('Possible non-Click-to-Run Office found: ' + $e.DisplayName) }
    }
  }
  [pscustomobject]@{ State = 'None'; Ids = @(); Platform = ''; Version = $null; Detail = 'No Office found.' }
}

# ---- Results --------------------------------------------------------------------
function New-Result($App) {
  [ordered]@{
    AppId = $App.AppId; Name = $App.Name; Method = $App.Method
    Status = ''; Ok = $false; Reason = ''; Detail = ''
    Retryable = $false; ExitCode = $null; Attempts = 0
    Verification = $null; VersionBefore = $null; VersionAfter = $null
    RestartRequired = $false
    Timeout = $null
    StartedAt = ''; FinishedAt = ''; DurationSeconds = 0
    History = @()
  }
}

function Set-Outcome($R, [string]$Status, [string]$Reason, [string]$Detail, [bool]$Retryable) {
  $R.Status = $Status
  $R.Reason = $Reason
  $R.Detail = $Detail
  $R.Retryable = $Retryable
  $R.Ok = ($Status -eq $Stat.Installed -or $Status -eq $Stat.Already)
  $R
}

# After a time limit the installer is NOT terminated (it may be finishing a real
# operation). Wait a grace period, then report either its late exit code or that it
# is still running. Callers must then look at the real installation state.
function Complete-TimedRun($Run, [string]$What) {
  if (-not $Run.TimedOut) { return $Run }
  Write-Log ('{0} passed its time limit. It is NOT being terminated. Waiting up to {1} seconds more.' -f $What, $Policy.GraceSec)
  Write-Host ('  {0} is taking longer than its time limit. Not stopping it. Waiting a little longer...' -f $What) -ForegroundColor Yellow
  $w = Probe-WaitProcess $Run.Process $Policy.GraceSec
  if ($w.Exited) {
    Write-Log ('{0} finished during the grace period with exit code {1}.' -f $What, (Format-Code $w.ExitCode))
    return [pscustomobject]@{ ExitCode = $w.ExitCode; Output = $Run.Output; TimedOut = $true; StillRunning = $false; LateFinish = $true; Process = $null }
  }
  Write-Log ('{0} is still running after the grace period. Left running.' -f $What)
  [pscustomobject]@{ ExitCode = $null; Output = $Run.Output; TimedOut = $true; StillRunning = $true; LateFinish = $false; Process = $Run.Process }
}

function Format-Code($Code) {
  if ($null -eq $Code) { return 'none' }
  '{0} (0x{1:X8})' -f $Code, [int]$Code
}

function Get-DiskGate([int]$NeedMB) {
  $free = [int](Probe-FreeMB)
  [pscustomobject]@{ Ok = ($free -ge $NeedMB); FreeMB = $free; NeedMB = $NeedMB }
}

# ---- WinGet apps ----------------------------------------------------------------
function Install-WinGetApp($App, $Wg, $R) {
  $before = Test-AppVerified $App
  $R.VersionBefore = $before.Version
  if ($before.Found) {
    $R.Verification = $before
    $R.VersionAfter = $before.Version
    return (Set-Outcome $R $Stat.Already 'already-present' ('Found on this computer (' + $before.Strength + '). Nothing was installed.') $false)
  }
  if (-not $Wg.Available) {
    return (Set-Outcome $R $Stat.Skipped 'winget-unavailable' $WinGetRemedy $true)
  }
  $gate = Get-DiskGate $App.MinFreeMB
  if (-not $gate.Ok) {
    return (Set-Outcome $R $Stat.Skipped 'low-disk' ('Only {0} MB free on the system drive; {1} MB needed. Free some space and retry.' -f $gate.FreeMB, $gate.NeedMB) $true)
  }

  $wgArgs = @('install', '--id', $App.WingetId, '--exact', '--silent', '--accept-package-agreements', '--accept-source-agreements', '--disable-interactivity')
  Write-Log ('winget install --id {0} --exact --silent ...' -f $App.WingetId)
  $run = Probe-WinGetRun $Wg.Path $wgArgs $true ([int]$App.TimeoutMin * 60) $script:StateDir $false
  $run = Complete-TimedRun $run ('winget install ' + $App.WingetId)
  $code = $run.ExitCode
  $R.ExitCode = $code
  if ($run.TimedOut) { $R.Timeout = $(if ($run.StillRunning) { 'still-running' } else { 'finished-late' }) }
  Write-Log ('winget exit code ' + (Format-Code $code))
  if ($run.Output) { Write-Log ("winget output:`r`n" + $run.Output) }

  $after = Test-AppVerified $App
  $R.Verification = $after
  $R.VersionAfter = $after.Version

  if ($run.StillRunning) {
    $seen = 'The application was not found yet.'
    if ($after.Found) { $seen = 'Some of it is already on the computer (' + $after.Strength + '), but the install has not finished.' }
    return (Set-Outcome $R $Stat.Manual 'timeout-still-running' ('The installer is still running after {0} minutes plus a grace period. It was NOT stopped. {1} Let it finish (check Task Manager), then run this file again; it will verify first and install only what is missing.' -f $App.TimeoutMin, $seen) $false)
  }

  if ($code -eq 0) {
    if ($after.Found) { return (Set-Outcome $R $Stat.Installed 'installed' ('Verified (' + $after.Strength + ').') $false) }
    return (Set-Outcome $R $Stat.VerFail 'verification-failed' 'WinGet reported success, but the application was not found afterwards. It may have installed for one user only, or the expected file or registration differs.' $true)
  }
  if ($code -eq $WinGetCode.AlreadyThere -or $code -eq $WinGetCode.NotApplicable) {
    if ($after.Found) { return (Set-Outcome $R $Stat.Already 'already-present' ('Found on this computer (' + $after.Strength + ').') $false) }
    return (Set-Outcome $R $Stat.Manual 'present-not-verified' ('WinGet says this package is already installed (' + (Format-Code $code) + '), but it was not found as a machine-wide install. It may be installed for another user only. Check manually.') $false)
  }
  if ($code -eq $WinGetCode.RebootToFinish -or $code -eq 3010) {
    $R.RestartRequired = $true
    return (Set-Outcome $R $Stat.Restart 'restart-required' ('Restart Windows to finish. Exit code ' + (Format-Code $code) + '.') $false)
  }
  if ($code -eq $WinGetCode.RebootToInstall) {
    $R.RestartRequired = $true
    return (Set-Outcome $R $Stat.Restart 'restart-required' 'Windows must restart before this can be installed. Restart, then run this file again.' $false)
  }
  if ($code -eq 1641 -or $code -eq $WinGetCode.RebootStarted) {
    $R.RestartRequired = $true
    return (Set-Outcome $R $Stat.Restart 'restart-initiated' ('The installer started or requested a restart (' + (Format-Code $code) + '). Windows may restart by itself shortly. This tool never restarts Windows.') $false)
  }
  if ($code -eq $WinGetCode.NotFound) {
    return (Set-Outcome $R $Stat.Failed 'not-found' ('Package ID ' + $App.WingetId + ' was not found in WinGet. Exit code ' + (Format-Code $code) + '. Retrying will not help.') $false)
  }
  Set-Outcome $R $Stat.Failed 'unknown-exit-code' ('WinGet exit code ' + (Format-Code $code) + '. See the log.') $true
}

# ---- Office ---------------------------------------------------------------------
function Install-OfficeApp($App, $Wg, $R, $Os, $StateDir, [string]$Stamp) {
  if ($Office.Edition -eq '64' -and -not $Os.Is64Os) {
    return (Set-Outcome $R $Stat.Manual 'office-architecture' 'This is a 32-bit Windows, but the configured Office edition is 64-bit. Decide the edition manually.' $false)
  }
  $st = Get-OfficeState
  $R.VersionBefore = $st.Version
  if ($st.State -eq 'Target') {
    $R.Verification = [pscustomobject]@{ Found = $true; Strength = 'click-to-run'; Version = $st.Version; Detail = $st.Detail }
    $R.VersionAfter = $st.Version
    return (Set-Outcome $R $Stat.Already 'already-present' ('Found: ' + $st.Detail + '. Nothing was changed.') $false)
  }
  if ($st.State -eq 'Other') {
    return (Set-Outcome $R $Stat.Manual 'office-other-present' ($st.Detail + '. This tool never removes, replaces or overwrites existing Office. Handle it manually.') $false)
  }
  $gate = Get-DiskGate $App.MinFreeMB
  if (-not $gate.Ok) {
    return (Set-Outcome $R $Stat.Skipped 'low-disk' ('Only {0} MB free on the system drive; {1} MB needed. Free some space and retry.' -f $gate.FreeMB, $gate.NeedMB) $true)
  }

  $setup = Probe-FindOdt
  if (-not $setup) {
    if (-not $Wg.Available) {
      return (Set-Outcome $R $Stat.Skipped 'winget-unavailable' ('The Office Deployment Tool is not on this computer and WinGet is needed to get it. ' + $WinGetRemedy) $true)
    }
    Write-Host '  Getting the Office Deployment Tool from WinGet...'
    $odt = Probe-WinGetRun $Wg.Path @('install', '--id', 'Microsoft.OfficeDeploymentTool', '--exact', '--silent', '--accept-package-agreements', '--accept-source-agreements', '--disable-interactivity') $true ([int]$Policy.OdtFetchMin * 60) $script:StateDir $false
    $odt = Complete-TimedRun $odt 'Office Deployment Tool download'
    Write-Log ('ODT winget exit code ' + (Format-Code $odt.ExitCode))
    if ($odt.StillRunning) {
      $R.Timeout = 'still-running'
      return (Set-Outcome $R $Stat.Manual 'timeout-still-running' 'Fetching the Office Deployment Tool is still running after its time limit. It was NOT stopped. Let it finish, then run this file again.' $false)
    }
    $setup = Probe-FindOdt
    if (-not $setup) {
      $R.ExitCode = $odt.ExitCode
      return (Set-Outcome $R $Stat.Failed 'odt-not-found' ('The Office Deployment Tool could not be installed or located (WinGet exit code ' + (Format-Code $odt.ExitCode) + '). See the log.') $true)
    }
  }
  Write-Log ('Office Deployment Tool: ' + $setup)

  $lines = @(
    '<Configuration>',
    ('  <Add OfficeClientEdition="{0}" Channel="{1}">' -f $Office.Edition, $Office.Channel),
    ('    <Product ID="{0}">' -f $Office.ProductId),
    ('      <Language ID="{0}" />' -f $Office.Language),
    '    </Product>',
    '  </Add>',
    '  <Updates Enabled="TRUE" />',
    ('  <Display Level="{0}" AcceptEULA="TRUE" />' -f $Office.Display),
    '</Configuration>'
  )
  $cfg = Join-Path $StateDir ('office-{0}.xml' -f $Stamp)
  [IO.File]::WriteAllText($cfg, ($lines -join "`r`n"), [Text.Encoding]::ASCII)
  Write-Log ('Office configuration written to ' + $cfg)
  Write-Host '  Installing Microsoft 365 Apps. This downloads a lot of data and can take a while.'
  $orun = Probe-RunOdt $setup $cfg ([int]$App.TimeoutMin * 60)
  $orun = Complete-TimedRun $orun 'Office setup'
  if ($orun.StillRunning) {
    # Leave the configuration file in place: the running setup may still be using it.
    $R.Timeout = 'still-running'
    $now = Get-OfficeState
    $R.Verification = [pscustomobject]@{ Found = ($now.State -eq 'Target'); Strength = 'click-to-run'; Version = $now.Version; Detail = $now.Detail }
    return (Set-Outcome $R $Stat.Manual 'timeout-still-running' ('Office setup is still running after {0} minutes plus a grace period. It was NOT stopped. Let it finish (it can take a long time on a slow network), then run this file again; it will verify first.' -f $App.TimeoutMin) $false)
  }
  if ($orun.TimedOut) { $R.Timeout = 'finished-late' }
  Remove-Item -LiteralPath $cfg -ErrorAction SilentlyContinue
  $code = $orun.ExitCode
  $R.ExitCode = $code
  Write-Log ('Office setup exit code ' + (Format-Code $code))

  $after = Get-OfficeState
  $R.VersionAfter = $after.Version
  $R.Verification = [pscustomobject]@{ Found = ($after.State -eq 'Target'); Strength = 'click-to-run'; Version = $after.Version; Detail = $after.Detail }
  if ($code -eq 3010 -or $code -eq 1641) {
    $R.RestartRequired = $true
    return (Set-Outcome $R $Stat.Restart 'restart-required' ('Office setup asks for a restart (' + (Format-Code $code) + '). Restart Windows yourself when ready. This tool never restarts Windows.') $false)
  }
  if ($code -eq 0) {
    if ($after.State -eq 'Target') { return (Set-Outcome $R $Stat.Installed 'installed' 'Verified. Sign in with the work account to activate.' $false) }
    return (Set-Outcome $R $Stat.VerFail 'verification-failed' 'Office setup finished without error, but Office was not found afterwards.' $true)
  }
  Set-Outcome $R $Stat.Failed 'installer-error' ('Office setup exit code ' + (Format-Code $code) + '. See the log.') $true
}

function Invoke-AppFlow($App, $Wg, $Os, $StateDir, [string]$Stamp, $R) {
  $R.Attempts = [int]$R.Attempts + 1
  $R.StartedAt = IsoNow
  $t0 = Get-Date
  try {
    if ($App.Method -eq 'office') { $R = Install-OfficeApp $App $Wg $R $Os $StateDir $Stamp }
    else { $R = Install-WinGetApp $App $Wg $R }
  } catch {
    $R = Set-Outcome $R $Stat.Failed 'script-error' $_.Exception.Message $true
    Write-Log ('Error: ' + $_.Exception.Message)
  }
  $R.FinishedAt = IsoNow
  $R.DurationSeconds = [int][math]::Round(((Get-Date) - $t0).TotalSeconds)
  $R.History = @($R.History) + @($R.Status)
  $R
}

# Before offering a retry, look at the machine again. An app that is now present
# (for example an installer that finished late) is verified, not retried.
function Update-StateBeforeRetry($App, $R) {
  if ($App.Method -eq 'office') {
    $st = Get-OfficeState
    if ($st.State -eq 'Target') {
      $R.Verification = [pscustomobject]@{ Found = $true; Strength = 'click-to-run'; Version = $st.Version; Detail = $st.Detail }
      $R.VersionAfter = $st.Version
      return (Set-Outcome $R $Stat.Already 'verified-before-retry' ('Found before retrying: ' + $st.Detail) $false)
    }
    return $R
  }
  $v = Test-AppVerified $App
  if ($v.Found) {
    $R.Verification = $v
    $R.VersionAfter = $v.Version
    return (Set-Outcome $R $Stat.Already 'verified-before-retry' ('Found before retrying (' + $v.Strength + '). Nothing more to install.') $false)
  }
  $R
}

# ---- Preflight ------------------------------------------------------------------
function New-Check([string]$Id, [string]$Level, [string]$Text) {
  [pscustomobject]@{ Id = $Id; Level = $Level; Text = $Text }
}

function Invoke-Preflight($Ctx, $Os, $Wg, $Apps) {
  $checks = @()
  $blocked = $false
  $reason = ''

  if ($Meta.BuildChannel -ne 'production') {
    $checks += New-Check 'build-channel' 'warn' ('This is an UNSIGNED DEVELOPMENT BUILD (' + $Meta.BuildChannel + '). For isolated IT testing only. Do not use it on staff laptops.')
  }
  $checks += New-Check 'context' 'pass' ('Mode: {0}. Running as {1}. Installing machine-wide.' -f $Ctx.Mode, $Ctx.ElevatedUser)

  if ($Os.Build -lt $Policy.MinBuild) {
    $checks += New-Check 'windows-build' 'fail' ('{0} (build {1}) is older than the minimum supported build {2}.' -f $Os.Caption, $Os.Build, $Policy.MinBuild)
    $blocked = $true
    $reason = 'Unsupported Windows build.'
  } else {
    $checks += New-Check 'windows-build' 'pass' ('{0}, build {1}' -f $Os.Caption, $Os.Build)
  }

  if (-not $Os.Is64Os) {
    $checks += New-Check 'architecture' 'warn' '32-bit Windows. The configured Office edition is 64-bit and will need a manual decision.'
  } elseif (-not $Os.Is64Proc) {
    $checks += New-Check 'architecture' 'warn' 'PowerShell is running as 32-bit on 64-bit Windows. Registry and folder checks are adjusted, but run the 64-bit PowerShell if anything looks wrong.'
  } else {
    $checks += New-Check 'architecture' 'pass' '64-bit Windows and PowerShell.'
  }

  if ($Wg.Available) {
    $checks += New-Check 'winget' 'pass' ('WinGet {0} is usable in this context.' -f $Wg.Version)
    $src = Probe-WinGetRun $Wg.Path @('source', 'list') $false $Policy.ProbeTimeoutSec $script:StateDir $true
    if ($src.ExitCode -eq 0 -and $src.Output -match '(?im)^\s*winget\b') {
      $checks += New-Check 'winget-source' 'pass' 'The winget source is configured.'
    } else {
      $checks += New-Check 'winget-source' 'warn' ('Could not confirm the winget source (exit ' + $src.ExitCode + ').')
    }
  } else {
    $checks += New-Check 'winget' 'fail' ('WinGet is not usable in this context (tried {0} location(s)). WinGet-based apps will be skipped. {1}' -f @($Wg.Tried).Count, $WinGetRemedy)
  }

  foreach ($h in $Policy.ReachHosts) {
    if (Probe-TcpReach $h 443) { $checks += New-Check ('net-' + $h) 'pass' ('Can reach ' + $h + ':443.') }
    else { $checks += New-Check ('net-' + $h) 'warn' ('Could not reach ' + $h + ':443. A proxy or firewall may be in the way. Installs may fail.') }
  }

  $need = 0
  foreach ($a in $Apps) { if ($a.MinFreeMB -gt $need) { $need = [int]$a.MinFreeMB } }
  $free = [int](Probe-FreeMB)
  if ($free -ge $need) { $checks += New-Check 'disk' 'pass' ('{0} MB free (largest selected app needs {1} MB).' -f $free, $need) }
  else { $checks += New-Check 'disk' 'warn' ('{0} MB free; the largest selected app needs {1} MB. Some apps will be skipped.' -f $free, $need) }

  if (Probe-PendingReboot) { $checks += New-Check 'pending-reboot' 'warn' 'Windows has a restart pending. Restarting first is safer.' }
  else { $checks += New-Check 'pending-reboot' 'pass' 'No pending restart.' }

  if (@($Apps | Where-Object { $_.Method -eq 'office' }).Count -gt 0) {
    $o = Get-OfficeState
    if ($o.State -eq 'None') { $checks += New-Check 'office' 'pass' 'No existing Office. It can be installed.' }
    elseif ($o.State -eq 'Target') { $checks += New-Check 'office' 'pass' ('Target Office already installed. It will be verified, not changed. ' + $o.Detail) }
    else { $checks += New-Check 'office' 'warn' ($o.Detail + '. It will NOT be changed; Microsoft 365 Apps will be flagged for manual intervention.') }
  }

  [pscustomobject]@{ Checks = $checks; Blocked = $blocked; BlockReason = $reason }
}

# ---- Report ---------------------------------------------------------------------
function New-Report($InstallId, $Ctx, $Os, $Wg, $Pre, $Results, [string]$Started, [string]$Finished, [int]$Duration, [int]$Rounds) {
  $count = { param($want) @($Results | Where-Object { $_.Status -eq $want }).Count }
  $summary = [ordered]@{
    total = @($Results).Count
    ok = @($Results | Where-Object { $_.Ok }).Count
    installed = (& $count $Stat.Installed)
    alreadyInstalled = (& $count $Stat.Already)
    verificationFailed = (& $count $Stat.VerFail)
    failed = (& $count $Stat.Failed)
    skipped = (& $count $Stat.Skipped)
    requiresRestart = (& $count $Stat.Restart)
    requiresManualIntervention = (& $count $Stat.Manual)
  }
  $sel = @($Apps | ForEach-Object { $_.AppId })
  [ordered]@{
    schemaVersion = 2
    installId = $InstallId
    toolVersion = $Meta.ToolVersion
    registryVersion = $Meta.RegistryVersion
    buildChannel = $Meta.BuildChannel
    generatedAt = $Meta.GeneratedAt
    startedAt = $Started
    finishedAt = $Finished
    durationSeconds = $Duration
    rounds = $Rounds
    profile = $null
    computer = [ordered]@{
      name = $Os.Host
      os = $Os.Caption
      osVersion = $Os.Version
      osBuild = $Os.Build
      is64BitOs = $Os.Is64Os
      powershell = $Os.PSVersion
    }
    context = [ordered]@{
      mode = $Ctx.Mode
      isAdmin = $Ctx.IsAdmin
      elevatedUser = $Ctx.ElevatedUser
      originalUserClaimed = $Ctx.OriginalUserClaimed
      installTarget = $Ctx.InstallTarget
      wingetAvailable = $Wg.Available
      wingetVersion = $Wg.Version
    }
    preflight = @($Pre.Checks | ForEach-Object { [ordered]@{ id = $_.Id; level = $_.Level; text = $_.Text } })
    selected = $sel
    results = @($Results)
    summary = $summary
    restartRequired = [bool](@($Results | Where-Object { $_.RestartRequired }).Count -gt 0)
  }
}

# Sanitised completion summary: safe for standard users to read. No computer name,
# user names, paths, command output or free text from the installers.
function New-Summary($InstallId, $Results, [string]$Finished, [bool]$Blocked) {
  $overall = 'all-verified'
  if ($Blocked) { $overall = 'blocked' }
  elseif (@($Results | Where-Object { -not $_.Ok }).Count -gt 0) { $overall = 'needs-attention' }
  [ordered]@{
    schemaVersion = 1
    installId = $InstallId
    toolVersion = $Meta.ToolVersion
    registryVersion = $Meta.RegistryVersion
    buildChannel = $Meta.BuildChannel
    completedAt = $Finished
    overall = $overall
    restartRequired = [bool](@($Results | Where-Object { $_.RestartRequired }).Count -gt 0)
    apps = @($Results | ForEach-Object { [ordered]@{ appId = $_.AppId; name = $_.Name; status = $_.Status; reason = $_.Reason; attempts = $_.Attempts } })
  }
}

function Get-ExitCode($Results) {
  if (@($Results | Where-Object { -not $_.Ok }).Count -eq 0) { return 0 }
  return 1
}

# ==== 3. Run =====================================================================
function Invoke-PhdMain {
  $ctx = Get-RunContext

  # ---- Elevation ----
  if (-not $ctx.IsAdmin) {
    if ($ctx.HasToken) {
      Write-Host 'The elevated process is not an administrator. Stopping so it does not loop.' -ForegroundColor Yellow
      Probe-Pause
      return 3
    }
    Write-Host 'This installer needs administrator permission.'
    Write-Host 'Approve the Windows prompt. If you use a standard account, enter the IT administrator credentials when asked.'
    $self = Probe-EnvValue 'PHD_SELF'
    if (-not $self) {
      Write-Host 'Could not find this file. Run it by double-clicking PHD-Installer.cmd.' -ForegroundColor Yellow
      Probe-Pause
      return 3
    }
    $tok = ConvertTo-PhdToken $ctx.Identity.Name $ctx.Identity.Sid
    $e = Probe-Elevate $self $tok
    if ($e.Launched) { return 0 }
    Write-Host 'Administrator permission was not given. Nothing was installed.' -ForegroundColor Yellow
    Probe-Pause
    return 3
  }

  # ---- Only one installer at a time ----
  $mx = Probe-AcquireMutex $Policy.MutexName
  if (-not $mx.Acquired) {
    Write-Host 'Another PHD installer is already running on this computer. Nothing was installed.' -ForegroundColor Yellow
    Write-Host 'Wait for it to finish, then run this file again.'
    Probe-Pause
    return 2
  }
  try {
    # ---- Protected log folder ----
    $root = Probe-DataRoot
    try {
      Probe-ProtectDirectory $root $AclSpec
      Probe-EnsureSubdir (Join-Path $root 'logs')
      Probe-EnsureSubdir (Join-Path $root 'state')
      Probe-ProtectDirectory (Join-Path $root 'summary') $AclSpecSummary
    } catch {
      Write-Host ('Could not prepare a safe log folder: ' + $_.Exception.Message) -ForegroundColor Red
      Write-Host 'Nothing was installed.'
      Probe-Pause
      return 2
    }
    $logDir = Join-Path $root 'logs'
    $stateDir = Join-Path $root 'state'
    $script:StateDir = $stateDir
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $installId = [guid]::NewGuid().ToString()
    $script:LogFile = Join-Path $logDir ('install-{0}.log' -f $stamp)
    $reportFile = Join-Path $logDir ('report-{0}.json' -f $stamp)
    $summaryFile = Join-Path (Join-Path $root 'summary') ('completion-{0}.json' -f $stamp)
    $started = IsoNow
    $t0 = Get-Date

    $os = Probe-OsInfo
    Write-Host ''
    Write-Host 'PHD Onboarding Tool - Installer' -ForegroundColor Cyan
    if ($Meta.BuildChannel -ne 'production') {
      Write-Host ('UNSIGNED DEVELOPMENT BUILD (' + $Meta.ToolVersion + ') - isolated IT testing only.') -ForegroundColor Yellow
    }
    Write-Host ('Installing {0} application(s) on {1}' -f @($Apps).Count, $os.Host)
    Write-Host ('Log: {0}' -f $script:LogFile)
    Write-Host ''
    Write-Log ('Started. Install ID {0}. Tool {1}, registry {2}, channel {3}, generated {4}.' -f $installId, $Meta.ToolVersion, $Meta.RegistryVersion, $Meta.BuildChannel, $Meta.GeneratedAt)
    Write-Log ('Computer {0}. {1} build {2}. PowerShell {3}.' -f $os.Host, $os.Caption, $os.Build, $os.PSVersion)
    Write-Log ('Context: mode {0}; running as {1}; original user claimed {2}; target {3}.' -f $ctx.Mode, $ctx.ElevatedUser, $ctx.OriginalUserClaimed, $ctx.InstallTarget)
    Write-Log ('Selected: ' + ((@($Apps) | ForEach-Object { $_.Name }) -join ', '))

    # ---- Preflight ----
    $wg = Resolve-WinGet
    foreach ($t in @($wg.Tried)) { Write-Log ('WinGet candidate: {0} -> {1}' -f $t.Path, $t.Note) }
    $pre = Invoke-Preflight $ctx $os $wg $Apps
    Write-Host 'PREFLIGHT' -ForegroundColor Cyan
    foreach ($c in $pre.Checks) {
      $tag = '[PASS]'; $col = 'Green'
      if ($c.Level -eq 'warn') { $tag = '[WARN]'; $col = 'Yellow' }
      if ($c.Level -eq 'fail') { $tag = '[FAIL]'; $col = 'Red' }
      Write-Host ('  {0} {1}' -f $tag, $c.Text) -ForegroundColor $col
      Write-Log ('Preflight {0} {1}: {2}' -f $tag, $c.Id, $c.Text)
    }
    Write-Host ''

    $results = @()
    $rounds = 0
    if ($pre.Blocked) {
      Write-Host ('Blocked: ' + $pre.BlockReason + ' Nothing was installed.') -ForegroundColor Red
      Write-Log ('Blocked: ' + $pre.BlockReason)
      $results = @($Apps | ForEach-Object {
        $r = New-Result $_
        $r.StartedAt = IsoNow; $r.FinishedAt = IsoNow
        Set-Outcome $r $Stat.Skipped 'preflight-blocked' $pre.BlockReason $false
      })
    } else {
      # ---- Install rounds (retry only retryable apps, never reinstall verified ones) ----
      $byId = @{}
      $pending = @($Apps)
      while ($pending.Count -gt 0 -and $rounds -lt $Policy.MaxRounds) {
        $rounds++
        if ($rounds -gt 1) {
          $wg = Resolve-WinGet
          Write-Log ('Round {0}: WinGet {1}' -f $rounds, $(if ($wg.Available) { 'usable' } else { 'not usable' }))
          Write-Host ('Retry round {0}' -f $rounds) -ForegroundColor Cyan
        }
        $i = 0
        foreach ($app in $pending) {
          $i++
          Write-Host ('[{0}/{1}] {2}' -f $i, $pending.Count, $app.Name) -ForegroundColor Cyan
          Write-Log ('--- ' + $app.Name + ' (attempt ' + $rounds + ')')
          $prev = $byId[$app.AppId]
          if (-not $prev) { $prev = New-Result $app }
          $r = Invoke-AppFlow $app $wg $os $stateDir $stamp $prev
          $byId[$app.AppId] = $r
          Write-Log ('{0}: {1} [{2}] {3}' -f $r.Name, $r.Status, $r.Reason, $r.Detail)
          $col = 'Green'
          if (-not $r.Ok) { $col = 'Yellow' }
          if ($r.Status -eq $Stat.Failed -or $r.Status -eq $Stat.VerFail) { $col = 'Red' }
          Write-Host ('  {0}' -f $r.Status) -ForegroundColor $col
          Write-Host ''
        }
        foreach ($a in @($Apps | Where-Object { $byId[$_.AppId].Retryable -and -not $byId[$_.AppId].Ok })) {
          $byId[$a.AppId] = Update-StateBeforeRetry $a $byId[$a.AppId]
        }
        $retry = @($Apps | Where-Object { $byId[$_.AppId].Retryable -and -not $byId[$_.AppId].Ok })
        $pending = @()
        if ($retry.Count -gt 0 -and $rounds -lt $Policy.MaxRounds) {
          Write-Host ('{0} application(s) can be retried:' -f $retry.Count) -ForegroundColor Yellow
          foreach ($a in $retry) { Write-Host ('  - {0}: {1}' -f $a.Name, $byId[$a.AppId].Detail) }
          $ans = Probe-Ask 'Fix the cause if you can, then type Y to retry or press Enter to finish'
          if ($ans -match '^\s*[Yy]') { $pending = $retry }
        }
      }
      $results = @($Apps | ForEach-Object { $byId[$_.AppId] })
    }

    # ---- Results ----
    Write-Host ''
    Write-Host 'RESULTS' -ForegroundColor Cyan
    foreach ($r in $results) {
      $col = 'Green'
      if (-not $r.Ok) { $col = 'Yellow' }
      if ($r.Status -eq $Stat.Failed -or $r.Status -eq $Stat.VerFail) { $col = 'Red' }
      Write-Host ('  {0}: {1}' -f $r.Name, $r.Status) -ForegroundColor $col
      if ($r.Detail) { Write-Host ('      ' + $r.Detail) }
    }
    $bad = @($results | Where-Object { -not $_.Ok }).Count
    Write-Host ''
    if ($bad -eq 0) { Write-Host 'Finished. Every selected application is installed and verified.' -ForegroundColor Green }
    else { Write-Host ('Finished. {0} application(s) need attention. See above and the log.' -f $bad) -ForegroundColor Yellow }
    if (@($results | Where-Object { $_.RestartRequired }).Count -gt 0) {
      Write-Host 'A restart is needed. Restart Windows yourself when ready. This tool never restarts Windows.' -ForegroundColor Yellow
    }

    # ---- JSON report ----
    $finished = IsoNow
    $dur = [int][math]::Round(((Get-Date) - $t0).TotalSeconds)
    try {
      $rep = New-Report $installId $ctx $os $wg $pre $results $started $finished $dur $rounds
      $json = ConvertTo-Json -InputObject $rep -Depth 8
      [IO.File]::WriteAllText($reportFile, $json, (New-Object Text.UTF8Encoding($false)))
      Write-Host ('Report: {0}' -f $reportFile)
      Write-Log ('Report written: ' + $reportFile)
    } catch {
      Write-Host ('Could not write the report: ' + $_.Exception.Message) -ForegroundColor Yellow
      Write-Log ('Report error: ' + $_.Exception.Message)
    }
    try {
      $sum = New-Summary $installId $results $finished ([bool]$pre.Blocked)
      [IO.File]::WriteAllText($summaryFile, (ConvertTo-Json -InputObject $sum -Depth 5), (New-Object Text.UTF8Encoding($false)))
      Write-Host ('Completion summary (safe to share): {0}' -f $summaryFile)
      Write-Log ('Summary written: ' + $summaryFile)
    } catch {
      Write-Host ('Could not write the completion summary: ' + $_.Exception.Message) -ForegroundColor Yellow
      Write-Log ('Summary error: ' + $_.Exception.Message)
    }
    Write-Host 'Full logs and the detailed report are restricted to administrators.'
    Write-Log ('Finished. Needing attention: ' + $bad)
    Probe-Pause
    if ($pre.Blocked) { return 2 }
    return (Get-ExitCode $results)
  } finally {
    Probe-ReleaseMutex $mx
  }
}

$rc = @(Invoke-PhdMain)
exit ([int]$rc[-1])
