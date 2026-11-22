@echo off
setlocal
set "PHD_SELF=%~f0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:PHD_SELF); $i=$t.IndexOf('#'+'PS-START'); Invoke-Expression $t.Substring($i)"
exit /b
#PS-START

$ErrorActionPreference = 'Continue'
$Host.UI.RawUI.WindowTitle = 'PHD Onboarding Tool - Installer'

function Wait-Close {
  Write-Host ''
  [void](Read-Host 'Press Enter to close this window')
}

# ---- 1. Administrator permission (one prompt) --------------------------------
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
  Write-Host 'This installer needs administrator permission.'
  Write-Host 'Approve the Windows prompt to continue.'
  try {
    Start-Process -FilePath $env:ComSpec -ArgumentList ('/c ""' + $env:PHD_SELF + '""') -Verb RunAs -ErrorAction Stop
  } catch {
    Write-Host 'Administrator permission was not given. Nothing was installed.' -ForegroundColor Yellow
    Wait-Close
  }
  return
}

# ---- 2. What this file installs (fixed list, built into the file) ------------
$Apps = @(
  @{ Name = 'HP Support Assistant'; Method = 'winget'; Id = 'HP.SupportAssistant' },
  @{ Name = 'AnyDesk'; Method = 'winget'; Id = 'AnyDesk.AnyDesk' },
  @{ Name = 'WinRAR'; Method = 'winget'; Id = 'RARLab.WinRAR' },
  @{ Name = 'VLC Media Player'; Method = 'winget'; Id = 'VideoLAN.VLC' },
  @{ Name = 'Microsoft 365 Apps'; Method = 'office' },
  @{ Name = 'Google Chrome'; Method = 'winget'; Id = 'Google.Chrome' }
)

$Office = @{
  ProductId = 'O365ProPlusRetail'
  Edition   = '64'
  Channel   = 'Current'
  Language  = 'MatchOS'
  Display   = 'Full'
}

# ---- 3. Logging ---------------------------------------------------------------
$logDir = Join-Path $env:ProgramData 'PHD Onboarding\logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$log = Join-Path $logDir ('install-{0}.log' -f $stamp)
function Write-Log([string]$m) {
  Add-Content -Path $log -Value ('{0}  {1}' -f (Get-Date -Format 'HH:mm:ss'), $m)
}

Write-Host ''
Write-Host 'PHD Onboarding Tool - Installer' -ForegroundColor Cyan
Write-Host ('Installing {0} application(s) on {1}' -f $Apps.Count, $env:COMPUTERNAME)
Write-Host ('Log: {0}' -f $log)
Write-Host ''
Write-Log ('Started. Computer: {0}. User: {1}' -f $env:COMPUTERNAME, $env:USERNAME)
Write-Log ('Selected: ' + (($Apps | ForEach-Object { $_.Name }) -join ', '))

$winget = Get-Command winget.exe -ErrorAction SilentlyContinue
if (-not $winget) { Write-Log 'WinGet was not found.' }

# ---- 4. Helpers ---------------------------------------------------------------
function New-Result([string]$name, [string]$status, [bool]$ok, [string]$detail) {
  [pscustomobject]@{ Name = $name; Status = $status; Ok = $ok; Detail = $detail }
}

function Invoke-WinGet([string]$id) {
  Write-Log ('winget install --id {0} --exact --silent' -f $id)
  & winget.exe install --id $id --exact --silent --accept-package-agreements --accept-source-agreements --disable-interactivity 2>&1 | Tee-Object -FilePath $log -Append | Out-Host
  $code = $LASTEXITCODE
  Write-Log ('winget exit code {0}' -f $code)
  return $code
}

function Install-WinGetApp($app) {
  if (-not $winget) {
    return New-Result $app.Name 'Skipped - WinGet is not available' $false 'Install or update App Installer from the Microsoft Store, then run this file again.'
  }
  $code = Invoke-WinGet $app.Id
  if ($code -eq 0) {
    return New-Result $app.Name 'Installed' $true ''
  } elseif ($code -eq -1978335189 -or $code -eq -1978335135) {
    return New-Result $app.Name 'Already installed' $true 'No newer version was available.'
  } elseif ($code -eq -1978335212) {
    return New-Result $app.Name 'Failed - package not found in WinGet' $false ('Package ID ' + $app.Id + ' was not found. Exit code ' + $code)
  } else {
    return New-Result $app.Name 'Failed' $false ('WinGet exit code ' + $code + '. See the log.')
  }
}

function Find-OfficeSetup {
  $roots = @($env:ProgramFiles, [Environment]::GetFolderPath('ProgramFilesX86')) | Where-Object { $_ }
  foreach ($r in $roots) {
    $hit = Get-ChildItem -Path (Join-Path $r 'OfficeDeploymentTool*') -Filter setup.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($hit) { return $hit.FullName }
  }
  return $null
}

function Install-OfficeApp($app) {
  $c2r = 'HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration'
  if (Test-Path $c2r) {
    $existing = (Get-ItemProperty $c2r -ErrorAction SilentlyContinue).ProductReleaseIds
    if ($existing) {
      Write-Log ('Office already present: ' + $existing)
      return New-Result $app.Name 'Skipped - Office is already installed' $true ('Found: ' + $existing + '. Nothing was changed.')
    }
  }
  $setup = Find-OfficeSetup
  if (-not $setup) {
    if (-not $winget) {
      return New-Result $app.Name 'Skipped - WinGet is not available' $false 'WinGet is needed to get the Office Deployment Tool.'
    }
    Write-Host '  Getting the Office Deployment Tool from WinGet...'
    $c = Invoke-WinGet 'Microsoft.OfficeDeploymentTool'
    $setup = Find-OfficeSetup
  }
  if (-not $setup) {
    return New-Result $app.Name 'Failed - Office Deployment Tool not found' $false 'The tool could not be installed or located. See the log.'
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
  $cfg = Join-Path $env:TEMP ('phd-office-{0}.xml' -f $stamp)
  Set-Content -Path $cfg -Value $lines -Encoding ASCII
  Write-Log ('Office configuration written to ' + $cfg)
  Write-Host '  Installing Microsoft 365 Apps. This downloads a lot of data and can take a while.'
  $p = Start-Process -FilePath $setup -ArgumentList ('/configure "' + $cfg + '"') -Wait -PassThru
  Write-Log ('Office setup exit code ' + $p.ExitCode)
  Remove-Item -Path $cfg -ErrorAction SilentlyContinue
  if ($p.ExitCode -eq 0) {
    return New-Result $app.Name 'Installed' $true 'Sign in with the work account to activate.'
  }
  return New-Result $app.Name 'Failed' $false ('Office setup exit code ' + $p.ExitCode + '. See the log.')
}

# ---- 5. Run -------------------------------------------------------------------
$results = @()
$i = 0
foreach ($app in $Apps) {
  $i++
  Write-Host ('[{0}/{1}] {2}' -f $i, $Apps.Count, $app.Name) -ForegroundColor Cyan
  Write-Log ('--- ' + $app.Name)
  try {
    if ($app.Method -eq 'office') { $r = Install-OfficeApp $app } else { $r = Install-WinGetApp $app }
  } catch {
    $r = New-Result $app.Name 'Failed' $false $_.Exception.Message
    Write-Log ('Error: ' + $_.Exception.Message)
  }
  Write-Log ($r.Name + ': ' + $r.Status + ' ' + $r.Detail)
  $results += $r
  Write-Host ''
}

# ---- 6. Report ----------------------------------------------------------------
Write-Host 'RESULTS' -ForegroundColor Cyan
foreach ($r in $results) {
  $colour = 'Green'
  if (-not $r.Ok) { $colour = 'Red' }
  Write-Host ('  {0}: {1}' -f $r.Name, $r.Status) -ForegroundColor $colour
  if ($r.Detail) { Write-Host ('      ' + $r.Detail) }
}
$failed = @($results | Where-Object { -not $_.Ok }).Count
Write-Host ''
if ($failed -eq 0) { Write-Host 'Finished. Every selected application is in place.' -ForegroundColor Green }
else { Write-Host ('Finished with {0} problem(s). See above and the log.' -f $failed) -ForegroundColor Yellow }
try {
  $results | ConvertTo-Json | Set-Content -Path (Join-Path $logDir ('report-{0}.json' -f $stamp)) -Encoding UTF8
} catch { }
Write-Log ('Finished. Problems: ' + $failed)
Wait-Close
