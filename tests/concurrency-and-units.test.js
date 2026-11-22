'use strict';
// Logic unit checks (MOCKED context) and a test of the REAL mutex probe code using two
// real processes. The mutex test runs the installer's own Probe-AcquireMutex, but on
// Linux .NET, not Windows: the Global\ namespace and who may create it on Windows
// are real-device items (see docs/REAL-DEVICE-TEST-PLAN.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { pwsh, api } = require('./helpers/scenario.js');
const skip = pwsh ? false : 'pwsh not found: tests SKIPPED, not passed';

function installerFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phd-unit-'));
  const f = path.join(dir, 'PHD-Installer.cmd');
  fs.writeFileSync(f, api.buildInstaller(['google-chrome', 'microsoft-365']), 'latin1');
  return f;
}

test('MOCKED: identity token and context-mode logic (every check must print OK)', { skip }, () => {
  const r = spawnSync(pwsh.path, ['-NoProfile', '-File', path.join(__dirname, 'helpers', 'mock-unit.ps1'), installerFile()], { encoding: 'utf8' });
  const lines = r.stdout.split('\n').filter(Boolean);
  assert.ok(lines.length >= 15, 'expected many checks, got ' + lines.length);
  const bad = lines.filter(l => !l.startsWith('OK '));
  assert.deepEqual(bad, [], r.stderr);
});

test('REAL probe code on Linux .NET: second process cannot take the lock; it can after release; abandoned lock is reusable', { skip }, async () => {
  const f = installerFile();
  const name = 'Local\\PHDTest' + process.pid + Date.now();
  const script = path.join(__dirname, 'helpers', 'mutex-probe.ps1');
  const args = (hold) => ['-NoProfile', '-File', script, f, name, String(hold)];
  const first = spawn(pwsh.path, args(6), { encoding: 'utf8' });
  let out1 = '';
  first.stdout.on('data', d => { out1 += d; });
  await new Promise(res => { const t = setInterval(() => { if (/acquired=/.test(out1)) { clearInterval(t); res(); } }, 100); });
  assert.match(out1, /acquired=True/);
  const second = spawnSync(pwsh.path, args(0), { encoding: 'utf8' });
  assert.match(second.stdout, /acquired=False/);
  await new Promise(res => first.on('exit', res));
  const third = spawnSync(pwsh.path, args(0), { encoding: 'utf8' });
  assert.match(third.stdout, /acquired=True/);
  // abandoned: first process killed while holding the lock
  const victim = spawn(pwsh.path, args(30));
  let o = '';
  victim.stdout.on('data', d => { o += d; });
  await new Promise(res => { const t = setInterval(() => { if (/acquired=/.test(o)) { clearInterval(t); res(); } }, 100); });
  victim.kill('SIGKILL');
  await new Promise(res => victim.on('exit', res));
  const after = spawnSync(pwsh.path, args(0), { encoding: 'utf8' });
  assert.match(after.stdout, /acquired=True/);
});
