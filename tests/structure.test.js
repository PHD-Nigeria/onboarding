'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
const pwsh = require('./helpers/pwsh.js').find();
const api = require('./helpers/load.js')();

test('site/js/template.js is in sync with installer/engine.ps1 and installer/header.cmd', () => {
  const r = spawnSync('node', [path.join(root, 'tools', 'inline-template.js'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('registry entries are deeply frozen (nothing can edit an entry at runtime)', () => {
  assert.equal(Object.isFrozen(api.REGISTRY), true);
  for (const a of api.REGISTRY) assert.equal(Object.isFrozen(a), true, a.id);
  assert.equal(Object.isFrozen(api.OFFICE), true);
  assert.throws(() => { 'use strict'; api.REGISTRY[0].wingetId = 'Evil.Package'; }, TypeError);
  assert.throws(() => { 'use strict'; api.REGISTRY.push({}); }, TypeError);
});

test('engine source files are ASCII only with LF in the repo (generator adds CRLF)', () => {
  for (const f of ['installer/engine.ps1', 'installer/header.cmd']) {
    const t = fs.readFileSync(path.join(root, f), 'latin1');
    assert.equal(/[^\x09\x0A\x20-\x7E]/.test(t), false, f + ' has non-ASCII');
    assert.equal(t.includes('\r'), false, f + ' has CR');
  }
});

test('engine placeholders: each substitution marker appears exactly once', () => {
  const t = fs.readFileSync(path.join(root, 'installer', 'engine.ps1'), 'utf8');
  for (const m of ['/*APPS*/', '/*OFFICE_PRODUCT*/', '/*OFFICE_EDITION*/', '/*OFFICE_CHANNEL*/', '/*OFFICE_LANGUAGE*/', '/*OFFICE_DISPLAY*/']) {
    assert.equal(t.split(m).length - 1, 1, m);
  }
});

test('no placeholder survives into a generated installer', () => {
  const t = api.buildInstaller(api.REGISTRY.map(a => a.id));
  assert.equal(/\/\*(APPS|OFFICE_[A-Z]+)\*\//.test(t), false);
});

test('engine source parses as PowerShell on its own (it is the file that will be signed)', { skip: pwsh ? false : 'pwsh not found: SKIPPED, not passed' }, () => {
  const tmp = path.join(require('os').tmpdir(), 'engine-parse.ps1');
  fs.writeFileSync(tmp, fs.readFileSync(path.join(root, 'installer', 'engine.ps1'), 'utf8'));
  const r = spawnSync(pwsh.path, ['-NoProfile', '-Command',
    "$e=$null;$t=$null;[void][System.Management.Automation.Language.Parser]::ParseFile('" + tmp + "',[ref]$t,[ref]$e); if($e.Count){$e|%{$_.Message};exit 1}else{'PARSE-OK'}"], { encoding: 'utf8' });
  assert.equal(r.stdout.trim(), 'PARSE-OK', r.stdout + r.stderr);
});

test('the generated installer is self-contained: no reference to repo files, URLs or siblings', () => {
  const t = api.buildInstaller(api.REGISTRY.map(a => a.id));
  assert.equal(/engine\.ps1|header\.cmd|template\.js|registry\.js|\.\.\\|\.\/js\//i.test(t), false);
  assert.equal(/https?:\/\//i.test(t), false);
  assert.equal(/Invoke-WebRequest|Invoke-RestMethod|DownloadString|Start-BitsTransfer|curl |wget /i.test(t), false);
});

test('the site adds exactly one global (PHD) in the browser', async () => {
  const { JSDOM, requestInterceptor } = require('jsdom');
  const base = (() => { const d = new JSDOM('<!doctype html>'); return new Set(Object.getOwnPropertyNames(d.window)); })();
  const dom = await JSDOM.fromFile(path.join(root, 'site', 'index.html'), {
    runScripts: 'dangerously',
    resources: { interceptors: [requestInterceptor(r => r.url.startsWith('file:') ? undefined : new Response('', { status: 204 }))] }
  });
  await new Promise(r => dom.window.addEventListener('load', r));
  const added = Object.getOwnPropertyNames(dom.window).filter(k => !base.has(k));
  assert.deepEqual(added, ['PHD']);
});
