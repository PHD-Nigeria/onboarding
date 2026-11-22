'use strict';
// MOCKED behaviour tests. WinGet and Office are fakes on Linux PowerShell 7.
// These lock the current result logic. They are NOT evidence of real Windows behaviour.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const pwsh = require('./helpers/pwsh.js').find();
const api = require('./helpers/load.js')();
const skip = pwsh ? false : 'pwsh not found: mocked tests SKIPPED, not passed';

function run(ids, codes, opts) {
  opts = opts || {};
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phd-mock-'));
  const cmd = path.join(dir, 'PHD-Installer.cmd');
  fs.writeFileSync(cmd, api.buildInstaller(ids), 'latin1');
  const r = spawnSync(pwsh.path, ['-NoProfile', '-File', path.join(__dirname, 'helpers', 'mock-run.ps1'), cmd], {
    encoding: 'utf8',
    env: Object.assign({}, process.env, {
      PHD_MOCK_PD: dir, PHD_MOCK_CODES: JSON.stringify(codes || {}),
      PHD_MOCK_NO_WINGET: opts.noWinget ? '1' : '0'
    })
  });
  const logDir = path.join(dir, 'PHD Onboarding', 'logs');
  const files = fs.existsSync(logDir) ? fs.readdirSync(logDir) : [];
  const rep = files.find(f => f.startsWith('report-'));
  const log = files.find(f => f.startsWith('install-'));
  return {
    out: r.stdout + r.stderr, status: r.status,
    report: rep ? JSON.parse(fs.readFileSync(path.join(logDir, rep), 'utf8').replace(/^﻿/, '')) : null,
    log: log ? fs.readFileSync(path.join(logDir, log), 'utf8') : null
  };
}
const byName = (rep, n) => [].concat(rep).find(x => x.Name === n);

test('MOCKED: exit code 0 is reported Installed', { skip }, () => {
  const r = run(['google-chrome'], { 'Google.Chrome': 0 });
  assert.equal(byName(r.report, 'Google Chrome').Status, 'Installed');
  assert.equal(byName(r.report, 'Google Chrome').Ok, true);
});

test('MOCKED: both documented already-installed codes are reported Already installed', { skip }, () => {
  for (const code of [-1978335189, -1978335135]) {
    const r = run(['vlc'], { 'VideoLAN.VLC': code });
    assert.equal(byName(r.report, 'VLC Media Player').Status, 'Already installed');
    assert.equal(byName(r.report, 'VLC Media Player').Ok, true);
  }
});

test('MOCKED: package-not-found code is a failure with the real code recorded', { skip }, () => {
  const r = run(['winrar'], { 'RARLab.WinRAR': -1978335212 });
  const x = byName(r.report, 'WinRAR');
  assert.match(x.Status, /^Failed - package not found/);
  assert.equal(x.Ok, false);
  assert.match(x.Detail, /-1978335212/);
});

test('MOCKED: any other code is a failure and the real code is in the report and log', { skip }, () => {
  const r = run(['anydesk'], { 'AnyDesk.AnyDesk': 1603 });
  assert.equal(byName(r.report, 'AnyDesk').Ok, false);
  assert.match(byName(r.report, 'AnyDesk').Detail, /1603/);
  assert.match(r.log, /winget exit code 1603/);
});

test('MOCKED: failure isolation - one failing app does not stop the others', { skip }, () => {
  const r = run(['google-chrome', 'winrar', 'vlc', 'hp-support-assistant'],
    { 'RARLab.WinRAR': 1603, 'VideoLAN.VLC': -1978335189 });
  assert.equal(r.report.length, 4);
  assert.equal(byName(r.report, 'Google Chrome').Status, 'Installed');
  assert.equal(byName(r.report, 'WinRAR').Ok, false);
  assert.equal(byName(r.report, 'VLC Media Player').Status, 'Already installed');
  assert.equal(byName(r.report, 'HP Support Assistant').Status, 'Installed');
});

test('MOCKED: missing WinGet skips WinGet apps without crashing', { skip }, () => {
  const r = run(['google-chrome', 'vlc'], {}, { noWinget: true });
  for (const n of ['Google Chrome', 'VLC Media Player']) {
    assert.match(byName(r.report, n).Status, /^Skipped - WinGet is not available/);
    assert.equal(byName(r.report, n).Ok, false);
  }
});

test('MOCKED: the log records start, selection, commands and finish; report has the four fields', { skip }, () => {
  const r = run(['google-chrome'], {});
  assert.match(r.log, /Started\. Computer: TESTPC/);
  assert.match(r.log, /Selected: Google Chrome/);
  assert.match(r.log, /winget install --id Google\.Chrome --exact --silent/);
  assert.match(r.log, /Finished\. Problems: 0/);
  assert.deepEqual(Object.keys([].concat(r.report)[0]).sort(), ['Detail', 'Name', 'Ok', 'Status']);
});

test('MOCKED: Office with no Deployment Tool available is a clear failure, not a success', { skip }, () => {
  const r = run(['microsoft-365'], {});
  const x = byName(r.report, 'Microsoft 365 Apps');
  assert.equal(x.Ok, false);
  assert.match(x.Status, /Office Deployment Tool not found/);
});

test('MOCKED: nothing is reported Installed when the installer was never invoked for an app', { skip }, () => {
  const r = run(['google-chrome'], { 'Google.Chrome': 1 });
  assert.equal(byName(r.report, 'Google Chrome').Status, 'Failed');
  assert.doesNotMatch(r.out, /Installed\b.*Google Chrome|Google Chrome: Installed/);
});
