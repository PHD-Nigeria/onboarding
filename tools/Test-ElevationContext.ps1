<#
 PHD Onboarding Tool - elevation and WinGet context check (READ-ONLY).

 Purpose: show, for the account this is run as, who Windows thinks you are and
 whether WinGet can be found and run. It installs nothing and changes nothing.

 Run it three ways on a TEST laptop and keep each output:
   1. Signed in as an IT administrator, "Run as administrator".
   2. Signed in as a standard technician account, NOT elevated.
   3. As the standard account, with the administrator credentials supplied through
      the UAC prompt (right-click PowerShell > Run as administrator, then enter the
      IT admin credentials) or "Run as different user".
 Compare the three outputs. See docs/REAL-DEVICE-TEST-PLAN.md.

 Usage:  powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Test-ElevationContext.ps1 [-OutFile result.txt]
#>
param([string]$OutFile)
$ErrorActionPreference = 'Continue'
$lines = New-Object System.Collections.ArrayList
function Say([string]$t) { Write-Host $t; [void]$lines.Add($t) }

$id = [Security.Principal.WindowsIdentity]::GetCurrent()
$admin = ([Security.Principal.WindowsPrincipal]$id).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
Say '== Who am I =='
Say ('User              : ' + $id.Name)
Say ('SID               : ' + $id.User.Value)
Say ('Is administrator  : ' + $admin)
$label = (& whoami.exe /groups 2>$null | Select-String 'Mandatory Label') -join ''
Say ('Integrity level   : ' + $label.Trim())
Say ('Profile folder    : ' + $env:USERPROFILE)
Say ('LOCALAPPDATA      : ' + $env:LOCALAPPDATA)

$os = Get-CimInstance -ClassName Win32_OperatingSystem
Say ''
Say '== System =='
Say ('Windows           : ' + $os.Caption + ' ' + $os.Version + ' (build ' + $os.BuildNumber + ')')
Say ('64-bit OS / proc  : ' + [Environment]::Is64BitOperatingSystem + ' / ' + [Environment]::Is64BitProcess)
Say ('PowerShell        : ' + $PSVersionTable.PSVersion)
Say ('Computer          : ' + $env:COMPUTERNAME)

Say ''
Say '== WinGet candidates in THIS context =='
$cands = New-Object System.Collections.ArrayList
$cmd = Get-Command winget.exe -ErrorAction SilentlyContinue
if ($cmd) { [void]$cands.Add(@('Get-Command', $cmd.Source)) } else { Say 'Get-Command winget.exe : not found' }
try {
  foreach ($p in @(Get-AppxPackage -Name 'Microsoft.DesktopAppInstaller' -ErrorAction Stop)) {
    Say ('Appx (this user)  : ' + $p.PackageFullName + ' [' + $p.Status + ']')
    if ($p.InstallLocation) { [void]$cands.Add(@('Appx current user', (Join-Path $p.InstallLocation 'winget.exe'))) }
  }
} catch { Say ('Get-AppxPackage (this user) failed: ' + $_.Exception.Message) }
if ($admin) {
  try {
    foreach ($p in @(Get-AppxPackage -AllUsers -Name 'Microsoft.DesktopAppInstaller' -ErrorAction Stop)) {
      Say ('Appx (all users)  : ' + $p.PackageFullName)
      if ($p.InstallLocation) { [void]$cands.Add(@('Appx all users', (Join-Path $p.InstallLocation 'winget.exe'))) }
    }
  } catch { Say ('Get-AppxPackage -AllUsers failed: ' + $_.Exception.Message) }
} else { Say 'Get-AppxPackage -AllUsers : skipped (needs administrator)' }
foreach ($g in @(Get-ChildItem -Path (Join-Path $env:ProgramFiles 'WindowsApps\Microsoft.DesktopAppInstaller_*_8wekyb3d8bbwe\winget.exe') -ErrorAction SilentlyContinue)) {
  [void]$cands.Add(@('WindowsApps folder', $g.FullName))
}
$working = $null
$seen = @{}
foreach ($c in $cands) {
  if ($seen.ContainsKey($c[1])) { continue }
  $seen[$c[1]] = $true
  $out = ''; $code = $null
  try { $out = (& $c[1] '--version' 2>&1 | Out-String).Trim(); $code = $LASTEXITCODE } catch { $out = $_.Exception.Message; $code = 'error' }
  Say ('[' + $c[0] + '] ' + $c[1])
  Say ('    --version exit ' + $code + ' : ' + $out)
  if (-not $working -and $code -eq 0) { $working = $c[1] }
}
if (-not $cands.Count) { Say 'No candidate paths at all.' }
Say ''
if ($working) {
  Say ('FIRST WORKING WinGet: ' + $working)
  Say '== winget source list =='
  (& $working 'source' 'list' 2>&1 | Out-String).Split("`n") | ForEach-Object { Say ('    ' + $_.TrimEnd()) }
} else {
  Say 'RESULT: WinGet is NOT usable in this context. The installer would skip every WinGet app here.'
}

Say ''
Say '== Network (TCP 443) =='
foreach ($h in @('cdn.winget.microsoft.com', 'officecdn.microsoft.com')) {
  $ok = $false
  $cl = New-Object System.Net.Sockets.TcpClient
  try { $a = $cl.BeginConnect($h, 443, $null, $null); if ($a.AsyncWaitHandle.WaitOne(3000)) { $cl.EndConnect($a); $ok = $true } } catch { } finally { $cl.Close() }
  Say ($h + ' : ' + $(if ($ok) { 'reachable' } else { 'NOT reachable' }))
}
Say ''
Say 'Nothing was installed or changed.'
if ($OutFile) { $lines | Set-Content -LiteralPath $OutFile -Encoding UTF8; Write-Host ('Saved to ' + $OutFile) }
