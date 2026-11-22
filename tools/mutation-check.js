'use strict';
/*
 * Mutation check for installer/engine.ps1 (development tool, not part of the site).
 * Each mutation breaks one rule on purpose. The Phase 2B tests must then FAIL.
 * A mutation that still passes means a rule has no test protecting it.
 *   PWSH_PATH=/path/to/pwsh node tools/mutation-check.js
 * The engine and generated template are always restored afterwards.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
const enginePath = path.join(root, 'installer', 'engine.ps1');
const original = fs.readFileSync(enginePath, 'utf8');

const M = [
  ['D5: always call winget even when the app is already present', "if ($before.Found) {", "if ($false) {"],
  ['exit 0 counts as installed without verification', "    if ($after.Found) { return (Set-Outcome $R $Stat.Installed 'installed'", "    if ($true) { return (Set-Outcome $R $Stat.Installed 'installed'"],
  ['package-not-found offered for retry', "Retrying will not help.') $false)", "Retrying will not help.') $true)"],
  ['retry reinstalls every app, not just the failed ones', "$pending = $retry }", "$pending = @($Apps) }"],
  ['no round limit', "MaxRounds     = 3", "MaxRounds     = 99"],
  ["D4: existing other Office edition is overwritten", "if ($st.State -eq 'Other') {", "if ($false) {"],
  ['concurrency lock ignored', "if (-not $mx.Acquired) {", "if ($false) {"],
  ['elevation loop guard removed', "if ($ctx.HasToken) {", "if ($false) {"],
  ['Requires restart counted as success', "$R.Ok = ($Status -eq $Stat.Installed -or $Status -eq $Stat.Already)", "$R.Ok = ($Status -eq $Stat.Installed -or $Status -eq $Stat.Already -or $Status -eq $Stat.Restart)"],
  ['token name validation removed', "if ($u -notmatch '^[\\w .\\\\@''-]{1,128}$') { return $null }", ""],
  ['full logs readable by Users', "ReadAndExecute = @($LogReaders)\n}", "ReadAndExecute = @('S-1-5-32-545')\n}"],
  ['installer killed when its time limit passes', "([int]$App.TimeoutMin * 60) $script:StateDir $false", "([int]$App.TimeoutMin * 60) $script:StateDir $true"],
  ['configured time limit ignored', "([int]$App.TimeoutMin * 60) $script:StateDir $false", "3600 $script:StateDir $false"],
  ['no state check before offering a retry', "$byId[$a.AppId] = Update-StateBeforeRetry $a $byId[$a.AppId]", ""],
  ['still-running installer retried', "return (Set-Outcome $R $Stat.Manual 'timeout-still-running' ('The installer is still running after {0} minutes plus a grace period. It was NOT stopped. {1} Let it finish (check Task Manager), then run this file again; it will verify first and install only what is missing.' -f $App.TimeoutMin, $seen) $false)", "return (Set-Outcome $R $Stat.Manual 'timeout-still-running' 'x' $true)"],
  ['summary leaks the computer name', "completedAt = $Finished", "completedAt = $Finished; computer = $env:COMPUTERNAME; host = $(hostname)"],
  ['Office setup config deleted while setup still runs', "    $R.Timeout = 'still-running'\n    $now = Get-OfficeState", "    Remove-Item -LiteralPath $cfg -ErrorAction SilentlyContinue\n    $R.Timeout = 'still-running'\n    $now = Get-OfficeState"],
  ['minimum Windows build not enforced', "if ($Os.Build -lt $Policy.MinBuild) {", "if ($false) {"],
  ['disk space not enforced', "[pscustomobject]@{ Ok = ($free -ge $NeedMB);", "[pscustomobject]@{ Ok = $true;"],
  ['restart exit 3010 not recognised', "$code -eq $WinGetCode.RebootToFinish -or $code -eq 3010", "$code -eq $WinGetCode.RebootToFinish -or $code -eq 3011"],
  ['WinGet candidates: only the first is tried', "foreach ($p in @(Probe-WinGetCandidates)) {", "foreach ($p in @(Probe-WinGetCandidates)[0]) {"],
  ['Office: any Click-to-Run record treated as the target edition', "if ($ids -contains $Office.ProductId) {", "if ($true) {"],
  ['log folder failure ignored', "      Write-Host ('Could not prepare a safe log folder: ' + $_.Exception.Message) -ForegroundColor Red\n      Write-Host 'Nothing was installed.'\n      Probe-Pause\n      return 2\n", "      Write-Host 'ignored'\n"],
  ['Office config XML left behind', "Remove-Item -LiteralPath $cfg -ErrorAction SilentlyContinue", ""],
  ['unsigned build not announced in report', "    buildChannel = $Meta.BuildChannel\n    generatedAt", "    buildChannel = 'production'\n    generatedAt"]
];

let caught = 0; const survived = [];
try {
  const only = process.env.MUT_ONLY ? process.env.MUT_ONLY.split('|') : null;
  for (const [name, find, repl] of M) {
    if (only && !only.some(o => name.includes(o))) continue;
    const n = original.split(find).length - 1;
    if (n !== 1) { console.log('SKIPPED (pattern matches ' + n + 'x): ' + name); survived.push(name + ' [pattern]'); continue; }
    fs.writeFileSync(enginePath, original.replace(find, () => repl));
    spawnSync('node', [path.join(__dirname, 'inline-template.js')], { cwd: root });
    const r = spawnSync('node', ['--test', 'tests/installer-2b.test.js', 'tests/concurrency-and-units.test.js'], { cwd: root, encoding: 'utf8', env: process.env });
    if (r.status !== 0) { caught++; console.log('caught   : ' + name); }
    else { survived.push(name); console.log('SURVIVED : ' + name); }
  }
} finally {
  fs.writeFileSync(enginePath, original);
  spawnSync('node', [path.join(__dirname, 'inline-template.js')], { cwd: root });
}
console.log('\n' + caught + ' of ' + M.length + ' mutations caught. Survivors: ' + (survived.length ? survived.join('; ') : 'none'));
process.exit(survived.length ? 1 : 0);
