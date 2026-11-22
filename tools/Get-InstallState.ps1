<#
 PHD Onboarding Tool - application detection survey (READ-ONLY).

 Purpose: calibrate the verification rules. It lists what Windows actually records
 for the six applications on THIS computer, so the planned uninstall-name patterns
 and file paths in site/js/registry.js can be confirmed or corrected.
 It installs, removes and changes nothing.

 Run it on a laptop BEFORE installing anything, then again AFTER the tool installs
 the apps, and compare. Run it elevated so every location is readable.

 Usage:  powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Get-InstallState.ps1 [-OutFile state.json]
#>
param([string]$OutFile)
$ErrorActionPreference = 'Continue'
$report = [ordered]@{ computer = $env:COMPUTERNAME; user = [Security.Principal.WindowsIdentity]::GetCurrent().Name; generated = (Get-Date).ToUniversalTime().ToString('s') + 'Z' }

function Get-Uninstall([string]$hive, [string]$view) {
  $out = @()
  try {
    $h = [Microsoft.Win32.RegistryHive]$hive
    $v = [Microsoft.Win32.RegistryView]$view
    $base = [Microsoft.Win32.RegistryKey]::OpenBaseKey($h, $v)
    $key = $base.OpenSubKey('SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall')
    if ($key) {
      foreach ($n in $key.GetSubKeyNames()) {
        $sk = $key.OpenSubKey($n)
        if ($sk -and $sk.GetValue('DisplayName')) {
          $out += [pscustomobject]@{ Hive = $hive; View = $view; Key = $n; DisplayName = [string]$sk.GetValue('DisplayName'); DisplayVersion = [string]$sk.GetValue('DisplayVersion'); Publisher = [string]$sk.GetValue('Publisher') }
        }
      }
    }
  } catch { }
  $out
}
$all = @()
$all += Get-Uninstall 'LocalMachine' 'Registry64'
$all += Get-Uninstall 'LocalMachine' 'Registry32'
$all += Get-Uninstall 'CurrentUser' 'Registry64'

$pf = $env:ProgramW6432; if (-not $pf) { $pf = $env:ProgramFiles }
$pf86 = ${env:ProgramFiles(x86)}
$apps = @(
  @{ id = 'google-chrome'; pattern = 'chrome'; files = @("$pf\Google\Chrome\Application\chrome.exe", "$pf86\Google\Chrome\Application\chrome.exe") },
  @{ id = 'vlc'; pattern = 'vlc|videolan'; files = @("$pf\VideoLAN\VLC\vlc.exe", "$pf86\VideoLAN\VLC\vlc.exe") },
  @{ id = 'winrar'; pattern = 'winrar'; files = @("$pf\WinRAR\WinRAR.exe", "$pf86\WinRAR\WinRAR.exe") },
  @{ id = 'anydesk'; pattern = 'anydesk'; files = @("$pf86\AnyDesk\AnyDesk.exe", "$pf\AnyDesk\AnyDesk.exe") },
  @{ id = 'hp-support-assistant'; pattern = 'hp support|hp.*assistant'; files = @("$pf86\HP\HP Support Framework\HPSF.exe", "$pf\HP\HP Support Framework\HPSF.exe") },
  @{ id = 'microsoft-365'; pattern = 'microsoft (365|office)'; files = @("$pf\Microsoft Office\root\Office16\WINWORD.EXE", "$pf86\Microsoft Office\root\Office16\WINWORD.EXE") }
)
$report.apps = @()
foreach ($a in $apps) {
  Write-Host ('== ' + $a.id)
  $hits = @($all | Where-Object { $_.DisplayName -match $a.pattern })
  if ($hits.Count) { foreach ($h in $hits) { Write-Host ('   registry [{0}/{1}] "{2}" {3}' -f $h.Hive, $h.View, $h.DisplayName, $h.DisplayVersion) } } else { Write-Host '   registry: no match' }
  $fs = @()
  foreach ($f in $a.files) {
    if (Test-Path -LiteralPath $f -PathType Leaf) {
      $ver = (Get-Item -LiteralPath $f).VersionInfo.ProductVersion
      Write-Host ('   file present: ' + $f + ' (' + $ver + ')')
      $fs += [pscustomobject]@{ Path = $f; Version = [string]$ver }
    } else { Write-Host ('   file absent : ' + $f) }
  }
  $report.apps += [pscustomobject]@{ id = $a.id; registry = $hits; files = $fs }
}
Write-Host '== Office Click-to-Run'
$k = 'HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration'
if (Test-Path -LiteralPath $k) {
  $p = Get-ItemProperty -LiteralPath $k
  Write-Host ('   ProductReleaseIds: ' + $p.ProductReleaseIds)
  Write-Host ('   Platform         : ' + $p.Platform)
  Write-Host ('   VersionToReport  : ' + $p.VersionToReport)
  $report.officeC2R = [pscustomobject]@{ ProductReleaseIds = [string]$p.ProductReleaseIds; Platform = [string]$p.Platform; Version = [string]$p.VersionToReport }
} else { Write-Host '   no Click-to-Run Office record'; $report.officeC2R = $null }
Write-Host '== Office Deployment Tool'
$odt = $null
foreach ($r in @($env:ProgramFiles, ${env:ProgramFiles(x86)})) {
  if ($r) { $h = Get-ChildItem -Path (Join-Path $r 'OfficeDeploymentTool*') -Filter setup.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1; if ($h) { $odt = $h.FullName } }
}
if ($odt) { Write-Host ('   ' + $odt) } else { Write-Host '   not found' }
$report.officeDeploymentTool = $odt
Write-Host ''
Write-Host 'Nothing was installed or changed.'
if ($OutFile) { ($report | ConvertTo-Json -Depth 6) | Set-Content -LiteralPath $OutFile -Encoding UTF8; Write-Host ('Saved to ' + $OutFile) }
