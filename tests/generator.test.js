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
  assert.ok(t.includes("WingetId = 'VideoLAN.VLC'") && t.includes("WingetId = 'RARLab.WinRAR'"));
  for (const other of ['Google.Chrome', 'AnyDesk.AnyDesk', 'HP.SupportAssistant', "Method = 'office'"]) {
    assert.equal(t.includes(other), false, other);
  }
});

test('Office entry carries no WinGet ID', () => {
  const t = api.buildInstaller(['microsoft-365']);
  assert.ok(t.includes("@{ AppId = 'microsoft-365'; Name = 'Microsoft 365 Apps'; Method = 'office'; MinFreeMB = 10240; TimeoutMin = 90 }"));
  assert.equal(/WingetId = 'Microsoft/.test(t), false);
});

test('batch header: self path, single start marker, no network or admin tricks in the header', () => {
  const t = api.buildInstaller(['vlc']);
  const lines = t.split('\r\n');
  assert.deepEqual(lines.slice(0, 7), [
    '@echo off', 'setlocal', 'set "PHD_SELF=%~f0"', 'set "PHD_CTX=%~1"',
    'powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:PHD_SELF); $i=$t.IndexOf(\'#\'+\'PS-START\'); Invoke-Expression $t.Substring($i)"',
    'exit /b %ERRORLEVEL%', '#PS-START'
  ]);
  assert.equal(t.split('#PS-START').length - 1, 1);
});

test('installer never contains a download URL or credential-like text', () => {
  const t = api.buildInstaller(selections['all-six']);
  assert.equal(/https?:\/\//i.test(t), false);
  assert.equal(/password|licen[cs]e key|secret|api[_-]?key/i.test(t), false);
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

test('generatedAt: only a strict ISO-8601 UTC timestamp is accepted; default is a fixed marker', () => {
  assert.ok(api.buildInstaller(['vlc']).includes("GeneratedAt     = 'not-recorded'"));
  assert.ok(api.buildInstaller(['vlc'], { generatedAt: '2026-11-22T10:00:00.123Z' }).includes("GeneratedAt     = '2026-11-22T10:00:00.123Z'"));
  for (const bad of ["2026-11-22", "x'; calc; '", '2026-11-22T10:00:00+01:00', '', 5, null]) {
    assert.throws(() => api.buildInstaller(['vlc'], { generatedAt: bad }), /generatedAt/, String(bad));
  }
});

test('generated app lines carry verification data from the registry', () => {
  const t = api.buildInstaller(['winrar']);
  assert.ok(t.includes("VerifyRegex = '^WinRAR( [0-9.]+)?( \\((32|64)-bit\\))?$'"));
  assert.ok(t.includes("VerifyFiles = @('{PF}\\WinRAR\\WinRAR.exe', '{PF86}\\WinRAR\\WinRAR.exe')"));
  assert.ok(t.includes('MinFreeMB = 1024; TimeoutMin = 15'));
});

test('log readers: default is empty; valid SIDs are embedded; anything else is rejected at generation', () => {
  assert.ok(api.buildInstaller(['vlc']).includes('$LogReaders = @()'));
  const regPath = require.resolve('../site/js/registry.js');
  const genPath = require.resolve('../site/js/generator.js');
  const tplPath = require.resolve('../site/js/template.js');
  const realReg = require(regPath);
  function withReaders(list) {
    const saved = { reg: require.cache[regPath], gen: require.cache[genPath] };
    delete require.cache[genPath];
    require.cache[regPath] = Object.assign({}, saved.reg, { exports: Object.assign({}, realReg, { LOG_POLICY: { readerSids: list } }) });
    try { return require(genPath); } finally { delete require.cache[genPath]; require.cache[regPath] = saved.reg; require.cache[genPath] = saved.gen; }
  }
  const ok = withReaders(['S-1-5-21-1-2-3-1100']);
  assert.ok(ok.buildInstaller(['vlc']).includes("$LogReaders = @('S-1-5-21-1-2-3-1100')"));
  for (const bad of ["Domain Users", "S-1-5-21-1-2-3-1100'); calc; ('", 'S-1-5']) {
    const g = withReaders([bad]);
    assert.throws(() => g.buildInstaller(['vlc']), /Invalid log reader SID/, bad);
  }
});
