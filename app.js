/*
 * PHD Onboarding Tool - installer builder
 *
 * The page lets an administrator tick apps, then generates ONE self-contained
 * Windows installer file (PHD-Installer.cmd). The generated file contains only
 * apps from the REGISTRY below. Nothing the user types ends up in the file.
 *
 * To change an app or an Office setting, edit REGISTRY or OFFICE here.
 */
(function (root) {
  'use strict';

  // ---- Office settings (Microsoft 365 Apps for enterprise) -------------------
  // These end up in the Office Deployment Tool configuration written at install
  // time. Product ID O365ProPlusRetail = Microsoft 365 Apps for enterprise.
  // It has not been tested on a clean laptop yet. Change it here if PHD's
  // licence uses a different product.
  var OFFICE = Object.freeze({
    productId: 'O365ProPlusRetail',
    edition: '64',
    channel: 'Current',
    language: 'MatchOS',
    showSetupWindow: true
  });

  // ---- Trusted registry: the only apps this tool can ever install ------------
  var REGISTRY = Object.freeze([
    { id: 'google-chrome',  name: 'Google Chrome',        publisher: 'Google',
      desc: 'Web browser.',
      method: 'winget', wingetId: 'Google.Chrome', tile: 'Ch', hue: '#1a73e8' },
    { id: 'microsoft-365',  name: 'Microsoft 365 Apps',   publisher: 'Microsoft',
      desc: 'Word, Excel, PowerPoint, Outlook and the other desktop apps. Staff sign in with their work account to activate.',
      method: 'office', tile: '365', hue: '#d83b01' },
    { id: 'vlc',            name: 'VLC Media Player',     publisher: 'VideoLAN',
      desc: 'Plays almost any video or audio file.',
      method: 'winget', wingetId: 'VideoLAN.VLC', tile: 'VLC', hue: '#e8710a' },
    { id: 'winrar',         name: 'WinRAR',               publisher: 'RARLAB',
      desc: 'Opens and creates RAR and ZIP archives.',
      method: 'winget', wingetId: 'RARLab.WinRAR', tile: 'WR', hue: '#7b2d8e' },
    { id: 'anydesk',        name: 'AnyDesk',              publisher: 'AnyDesk',
      desc: 'Remote desktop access for IT support.',
      method: 'winget', wingetId: 'AnyDesk.AnyDesk', tile: 'AD', hue: '#d32f2f' },
    { id: 'hp-support-assistant', name: 'HP Support Assistant', publisher: 'HP',
      desc: 'HP driver updates and diagnostics for HP laptops.',
      method: 'winget', wingetId: 'HP.SupportAssistant', tile: 'HP', hue: '#0369a1' }
  ]);

  var FILE_NAME = 'PHD-Installer.cmd';

  function psQuote(s) { return "'" + String(s).replace(/'/g, "''") + "'"; }

  function resolveSelection(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
      throw new Error('Select at least one application.');
    }
    var seen = {};
    return ids.map(function (id) {
      var app = REGISTRY.filter(function (a) { return a.id === id; })[0];
      if (!app) { throw new Error('Unknown application: ' + String(id)); }
      if (seen[id]) { throw new Error('Duplicate application: ' + id); }
      seen[id] = true;
      return app;
    });
  }

  // PowerShell body. Runs under Windows PowerShell 5.1. ASCII only.
  var PS_BODY = String.raw`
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
/*APPS*/
)

$Office = @{
  ProductId = /*OFFICE_PRODUCT*/
  Edition   = /*OFFICE_EDITION*/
  Channel   = /*OFFICE_CHANNEL*/
  Language  = /*OFFICE_LANGUAGE*/
  Display   = /*OFFICE_DISPLAY*/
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
`;

  var CMD_HEAD = [
    '@echo off',
    'setlocal',
    'set "PHD_SELF=%~f0"',
    'powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:PHD_SELF); $i=$t.IndexOf(\'#\'+\'PS-START\'); Invoke-Expression $t.Substring($i)"',
    'exit /b',
    '#PS-START'
  ];

  function buildInstaller(ids) {
    var apps = resolveSelection(ids);
    var appLines = apps.map(function (a) {
      if (a.method === 'winget') {
        return '  @{ Name = ' + psQuote(a.name) + '; Method = \'winget\'; Id = ' + psQuote(a.wingetId) + ' }';
      }
      return '  @{ Name = ' + psQuote(a.name) + '; Method = \'office\' }';
    }).join(',\r\n');

    var body = PS_BODY
      .replace('/*APPS*/', function () { return appLines; })
      .replace('/*OFFICE_PRODUCT*/', function () { return psQuote(OFFICE.productId); })
      .replace('/*OFFICE_EDITION*/', function () { return psQuote(OFFICE.edition); })
      .replace('/*OFFICE_CHANNEL*/', function () { return psQuote(OFFICE.channel); })
      .replace('/*OFFICE_LANGUAGE*/', function () { return psQuote(OFFICE.language); })
      .replace('/*OFFICE_DISPLAY*/', function () { return psQuote(OFFICE.showSetupWindow ? 'Full' : 'None'); });

    var text = CMD_HEAD.join('\r\n') + '\r\n' + body.replace(/\r?\n/g, '\r\n');
    if (/[^\x09\x0A\x0D\x20-\x7E]/.test(text)) {
      throw new Error('Installer contains a non-ASCII character.');
    }
    return text;
  }

  var api = { REGISTRY: REGISTRY, OFFICE: OFFICE, FILE_NAME: FILE_NAME, buildInstaller: buildInstaller };
  root.PHDInstaller = api;
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }

  // ---- Page behaviour (browser only) -----------------------------------------
  if (typeof document === 'undefined') { return; }

  var selected = {};
  var listEl = document.getElementById('app-list');
  var summaryEl = document.getElementById('summary-list');
  var countEl = document.getElementById('count');
  var buildBtn = document.getElementById('build');
  var statusEl = document.getElementById('status');
  var fileNameEl = document.getElementById('file-name');
  fileNameEl.textContent = FILE_NAME;

  function selectedIds() {
    return REGISTRY.filter(function (a) { return selected[a.id]; }).map(function (a) { return a.id; });
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined) { n.textContent = text; }
    return n;
  }

  function renderList() {
    REGISTRY.forEach(function (app) {
      var row = el('label', 'app');
      row.setAttribute('data-id', app.id);
      var cb = el('input');
      cb.type = 'checkbox';
      cb.className = 'app-check';
      cb.id = 'cb-' + app.id;
      cb.addEventListener('change', function () {
        selected[app.id] = cb.checked;
        update();
      });
      var tile = el('span', 'tile', app.tile);
      tile.style.setProperty('--hue', app.hue);
      tile.setAttribute('aria-hidden', 'true');
      var text = el('span', 'app-text');
      text.appendChild(el('span', 'app-name', app.name));
      text.appendChild(el('span', 'app-desc', app.desc));
      var pub = el('span', 'app-pub', app.publisher);
      row.appendChild(cb);
      row.appendChild(tile);
      row.appendChild(text);
      row.appendChild(pub);
      listEl.appendChild(row);
    });
  }

  function update() {
    var ids = selectedIds();
    Array.prototype.forEach.call(listEl.children, function (row) {
      var id = row.getAttribute('data-id');
      row.classList.toggle('is-on', !!selected[id]);
    });
    countEl.textContent = ids.length === 0 ? 'Nothing selected' :
      ids.length + (ids.length === 1 ? ' application' : ' applications');
    summaryEl.textContent = '';
    if (ids.length === 0) {
      summaryEl.appendChild(el('li', 'empty', 'Tick at least one application to build your installer.'));
    } else {
      REGISTRY.filter(function (a) { return selected[a.id]; }).forEach(function (a) {
        summaryEl.appendChild(el('li', '', a.name));
      });
    }
    buildBtn.disabled = ids.length === 0;
    statusEl.textContent = '';
  }

  function setAll(on) {
    REGISTRY.forEach(function (a) {
      selected[a.id] = on;
      document.getElementById('cb-' + a.id).checked = on;
    });
    update();
  }

  document.getElementById('select-all').addEventListener('click', function () { setAll(true); });
  document.getElementById('clear-all').addEventListener('click', function () { setAll(false); });

  buildBtn.addEventListener('click', function () {
    var ids = selectedIds();
    try {
      var text = buildInstaller(ids);
      var blob = new Blob([text], { type: 'application/octet-stream' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = FILE_NAME;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      statusEl.textContent = 'Downloaded ' + FILE_NAME + ' with ' + ids.length +
        (ids.length === 1 ? ' application.' : ' applications.') +
        ' Nothing is installed yet. Run the file on the laptop.';
    } catch (e) {
      statusEl.textContent = 'Could not build the installer: ' + e.message;
    }
  });

  renderList();
  update();
})(typeof window !== 'undefined' ? window : globalThis);
