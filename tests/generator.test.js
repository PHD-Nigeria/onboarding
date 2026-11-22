'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const api = require('./helpers/load.js')();
const selections = require('./helpers/selections.js');
const golden = path.join(__dirname, 'golden');
const sha = t => crypto.createHash('sha256').update(Buffer.from(t, 'latin1')).digest('hex');

test('rejects empty selection', () => {
  assert.throws(() => api.buildInstaller([]), /at least one/i);
});
test('rejects non-array input', () => {
  for (const bad of ['google-chrome', null, undefined, 5, {}]) {
    assert.throws(() => api.buildInstaller(bad), /at least one/i);
  }
});
test('rejects unknown app IDs', () => {
  assert.throws(() => api.buildInstaller(['firefox']), /Unknown application/);
  assert.throws(() => api.buildInstaller(['google-chrome', '7zip']), /Unknown application/);
});
test('rejects duplicate app IDs', () => {
  assert.throws(() => api.buildInstaller(['vlc', 'vlc']), /Duplicate application/);
});
test('rejects injection-style and prototype-style IDs and never echoes them into a file', () => {
  const evil = [
    "x'; calc; '", '"; calc; "', '$(calc)', '`calc`', 'a&b', 'a|b', '../../x',
    '__proto__', 'constructor', 'toString', 'hasOwnProperty', '', ' ', 'GOOGLE-CHROME',
    'google-chrome ', 'google-chrome\n', 'google-chrome\u0000'
  ];
  for (const id of evil) {
    assert.throws(() => api.buildInstaller([id]), /Unknown application|at least one/, JSON.stringify(id));
  }
});
test('rejects non-string IDs', () => {
  for (const id of [1, true, {}, [], null, undefined]) {
    assert.throws(() => api.buildInstaller([id]), /Unknown application/);
  }
});

test('output is ASCII only with CRLF line endings, for every golden selection', () => {
  for (const [name, ids] of Object.entries(selections)) {
    const t = api.buildInstaller(ids);
    assert.equal(/[^\x09\x0A\x0D\x20-\x7E]/.test(t), false, name + ' has non-ASCII');
    assert.equal(/[^\r]\n/.test(t), false, name + ' has bare LF');
    assert.equal(/\r[^\n]/.test(t), false, name + ' has bare CR');
  }
});

test('output is deterministic (same input, same bytes)', () => {
  const ids = selections['all-six'];
  assert.equal(api.buildInstaller(ids), api.buildInstaller(ids));
});

test('golden: every stored installer is reproduced byte for byte', () => {
  const hashes = JSON.parse(fs.readFileSync(path.join(golden, 'golden-hashes.json'), 'utf8'));
  for (const [name, ids] of Object.entries(selections)) {
    const t = api.buildInstaller(ids);
    const stored = fs.readFileSync(path.join(golden, name + '.cmd'), 'latin1');
    assert.equal(t === stored, true, name + ' differs from golden file');
    assert.equal(sha(t), hashes[name], name + ' hash differs');
  }
});

test('selection order is preserved in the installer', () => {
  const t = api.buildInstaller(selections['reverse-order']);
  const order = ['HP Support Assistant', 'AnyDesk', 'WinRAR', 'VLC Media Player', 'Microsoft 365 Apps', 'Google Chrome'];
  let pos = -1;
  for (const n of order) {
    const i = t.indexOf("Name = '" + n + "'");
    assert.ok(i > pos, n + ' out of order');
    pos = i;
  }
});

test('installer contains exactly the selected apps and nothing else from the registry', () => {
  const t = api.buildInstaller(['vlc', 'winrar']);
  assert.ok(t.includes("Id = 'VideoLAN.VLC'") && t.includes("Id = 'RARLab.WinRAR'"));
  for (const other of ['Google.Chrome', 'AnyDesk.AnyDesk', 'HP.SupportAssistant', "Method = 'office'"]) {
    assert.equal(t.includes(other), false, other);
  }
});

test('Office entry carries no WinGet ID', () => {
  const t = api.buildInstaller(['microsoft-365']);
  assert.ok(t.includes("@{ Name = 'Microsoft 365 Apps'; Method = 'office' }"));
});

test('batch header: self path, single start marker, no network or admin tricks in the header', () => {
  const t = api.buildInstaller(['vlc']);
  const lines = t.split('\r\n');
  assert.deepEqual(lines.slice(0, 6), [
    '@echo off', 'setlocal', 'set "PHD_SELF=%~f0"',
    'powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:PHD_SELF); $i=$t.IndexOf(\'#\'+\'PS-START\'); Invoke-Expression $t.Substring($i)"',
    'exit /b', '#PS-START'
  ]);
  assert.equal(t.split('#PS-START').length - 1, 1);
});

test('installer never contains a download URL or credential-like text', () => {
  const t = api.buildInstaller(selections['all-six']);
  assert.equal(/https?:\/\//i.test(t), false);
  assert.equal(/password|licen[cs]e key|token/i.test(t), false);
});

test('engine constants locked: special WinGet exit codes and Office defaults', () => {
  const t = api.buildInstaller(selections['all-six']);
  for (const c of ['-1978335189', '-1978335135', '-1978335212']) assert.ok(t.includes(c), c);
  for (const s of ["ProductId = 'O365ProPlusRetail'", "Edition   = '64'", "Channel   = 'Current'", "Language  = 'MatchOS'", "Display   = 'Full'"]) {
    assert.ok(t.includes(s), s);
  }
  assert.ok(t.includes('--silent') && t.includes('--exact') && t.includes('--disable-interactivity'));
  assert.ok(t.includes('--accept-package-agreements') && t.includes('--accept-source-agreements'));
});

test('engine never restarts Windows or force-closes applications', () => {
  const t = api.buildInstaller(selections['all-six']);
  assert.equal(/Restart-Computer|shutdown(\.exe)?\s|Stop-Process|taskkill|\/forceappsshutdown/i.test(t), false);
});
