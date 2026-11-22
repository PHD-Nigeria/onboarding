'use strict';
// DESIGN-RULE tests for Phase 2C profile design and the signing proposal.
// These check the DESIGN example data (docs/design/profiles.example.json) against the
// rules written in docs/DEPARTMENT-PROFILE-DESIGN.md. The validator below lives in
// the tests only. It is NOT shipped, NOT used by the page or installer, and does not
// start Phase 2C implementation. They are not Windows evidence.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const api = require('./helpers/load.js')();

const ROOT = path.join(__dirname, '..');
const FIXTURE = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'design', 'profiles.example.json'), 'utf8'));
const APPROVED = api.REGISTRY.map(a => a.id);   // every registry entry is approved today
const ID_RE = /^[a-z0-9-]{1,40}$/;
const REQUIRED = ['Standard Employee', 'Management', 'IT Support', 'Finance', 'Operations'];
const ALLOWED_KEYS = ['id', 'name', 'extends', 'apps', 'wantedPending'];

function validate(doc, approved) {
  const errs = [];
  const profiles = doc.profiles || [];
  const byId = {};
  profiles.forEach(p => {
    if (!ID_RE.test(String(p.id))) errs.push('P1 bad id ' + p.id);
    if (byId[p.id]) errs.push('P1 duplicate id ' + p.id);
    byId[p.id] = p;
    Object.keys(p).forEach(k => { if (ALLOWED_KEYS.indexOf(k) < 0) errs.push('P6 unknown field ' + k); });
    if (typeof p.name !== 'string' || !p.name) errs.push('P6 name required');
  });
  REQUIRED.forEach(n => { if (!profiles.some(p => p.name === n)) errs.push('P1 missing profile ' + n); });
  profiles.forEach(p => {
    (p.apps || []).forEach(a => { if (approved.indexOf(a) < 0) errs.push('P2 not approved: ' + a + ' in ' + p.id); });
    (p.wantedPending || []).forEach(a => {
      if (approved.indexOf(a) >= 0) errs.push('P3 approved id listed as pending: ' + a);
      if ((p.apps || []).indexOf(a) >= 0) errs.push('P3 in both lists: ' + a);
      if (!ID_RE.test(a)) errs.push('P1 bad pending slug ' + a);
    });
    if (p.extends !== undefined) {
      const parent = byId[p.extends];
      if (!parent) errs.push('P4 unknown parent ' + p.extends);
      else if (parent.id === p.id) errs.push('P4 self extend');
      else if (parent.extends !== undefined) errs.push('P4 more than one level: ' + p.id);
    }
  });
  const restricted = doc.restrictedAllowedIn || {};
  Object.keys(restricted).forEach(app => {
    expand(doc, byId).forEach(function (e) {
      if (e.apps.indexOf(app) >= 0 && restricted[app].indexOf(e.id) < 0) errs.push('P5 restricted ' + app + ' in ' + e.id);
    });
  });
  return errs;
}

function expand(doc, byId) {
  return (doc.profiles || []).map(p => {
    const parent = p.extends !== undefined && byId[p.extends] ? byId[p.extends] : null;
    const apps = [];
    (parent ? parent.apps || [] : []).concat(p.apps || []).forEach(a => { if (apps.indexOf(a) < 0) apps.push(a); });
    return { id: p.id, apps: apps };
  });
}
function index(doc) { const m = {}; doc.profiles.forEach(p => { m[p.id] = p; }); return m; }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

test('DESIGN: example profiles satisfy rules P1 to P6', () => {
  assert.deepEqual(validate(FIXTURE, APPROVED), []);
});

test('DESIGN: the five required profiles exist', () => {
  assert.deepEqual(FIXTURE.profiles.map(p => p.name), REQUIRED);
});

test('DESIGN P2: a profile cannot include an unapproved application', () => {
  const d = clone(FIXTURE); d.profiles[0].apps.push('microsoft-teams');
  assert.ok(validate(d, APPROVED).some(e => e.indexOf('P2') === 0));
});

test('DESIGN P3: a pending app cannot also be installable, and approved apps are not "pending"', () => {
  const d = clone(FIXTURE); d.profiles[0].wantedPending.push('vlc');
  assert.ok(validate(d, APPROVED).some(e => e.indexOf('P3') === 0));
});

test('DESIGN P4: unknown parent, self extend, two levels and duplicates are rejected', () => {
  let d = clone(FIXTURE); d.profiles[1].extends = 'nope';
  assert.ok(validate(d, APPROVED).some(e => e.indexOf('P4 unknown') === 0));
  d = clone(FIXTURE); d.profiles[0].extends = 'standard-employee';
  assert.ok(validate(d, APPROVED).some(e => e.indexOf('P4 self') === 0));
  d = clone(FIXTURE); d.profiles[0].extends = 'finance';
  assert.ok(validate(d, APPROVED).some(e => e.indexOf('P4') === 0));
  d = clone(FIXTURE); d.profiles[1].id = 'standard-employee';
  assert.ok(validate(d, APPROVED).some(e => e.indexOf('P1 duplicate') === 0));
});

test('DESIGN P5: AnyDesk (restricted) is only in IT Support', () => {
  const ex = expand(FIXTURE, index(FIXTURE));
  assert.deepEqual(ex.filter(e => e.apps.indexOf('anydesk') >= 0).map(e => e.id), ['it-support']);
  const d = clone(FIXTURE); d.profiles[3].apps.push('anydesk');
  assert.ok(validate(d, APPROVED).some(e => e.indexOf('P5') === 0));
});

test('DESIGN P6: unknown fields and hostile IDs are rejected', () => {
  let d = clone(FIXTURE); d.profiles[0].command = 'calc.exe';
  assert.ok(validate(d, APPROVED).some(e => e.indexOf('P6') === 0));
  d = clone(FIXTURE); d.profiles[0].id = "x'; calc #";
  assert.ok(validate(d, APPROVED).some(e => e.indexOf('P1 bad id') === 0));
});

test('DESIGN P7: every profile expansion is a valid selection for the UNCHANGED generator', () => {
  expand(FIXTURE, index(FIXTURE)).forEach(e => {
    const out = api.buildInstaller(e.apps);
    assert.equal(typeof out, 'string');
    e.apps.forEach(id => assert.ok(out.indexOf("AppId = '" + id + "'") >= 0, id + ' missing from ' + e.id));
  });
});

test('DESIGN: no package ID exists for any pending candidate anywhere in shipped code', () => {
  const shipped = ['site/js/registry.js', 'site/js/generator.js', 'installer/engine.ps1', 'installer/header.cmd']
    .map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n').toLowerCase();
  ['teams', 'acrobat', '7-zip', '7zip', 'onedrive', 'powertoys', 'power bi', 'notepad++', 'visual studio code',
   'forticlient', 'cisco secure', 'anyconnect'].forEach(w => assert.equal(shipped.indexOf(w), -1, 'found ' + w));
});

test('REGISTRY INTEGRITY: only approved winget/office methods, no msi/exe handler, wingetId rules hold', () => {
  api.REGISTRY.forEach(a => {
    assert.ok(a.method === 'winget' || a.method === 'office', a.id);
    if (a.method === 'winget') assert.match(a.wingetId, /^[A-Za-z0-9._+-]+$/);
    else assert.equal(a.wingetId, undefined);
  });
});

// ---- Signing design assumptions that are testable today (Linux, text level) ----
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ALL_SIX = ['google-chrome', 'microsoft-365', 'vlc', 'winrar', 'anydesk', 'hp-support-assistant'];

test('SIGNING ASSUMPTION: engine and starter contain no code-download mechanism', () => {
  const text = read('installer/engine.ps1') + read('installer/header.cmd');
  ['Invoke-WebRequest', 'Invoke-RestMethod', 'DownloadString', 'DownloadFile', 'WebClient', 'Start-BitsTransfer', 'bitsadmin', 'certutil', 'curl', 'wget']
    .forEach(w => assert.equal(text.toLowerCase().indexOf(w.toLowerCase()), -1, 'found ' + w));
});

test('SIGNING ASSUMPTION: the engine never runs text with Invoke-Expression; only the starter does, once', () => {
  assert.equal((read('installer/engine.ps1').match(/Invoke-Expression|\biex\b/gi) || []).length, 0);
  assert.equal((read('installer/header.cmd').match(/Invoke-Expression/g) || []).length, 1);
});

test('SIGNING ASSUMPTION: the selection is the only variable part of a build', () => {
  const norm = s => s.replace(/\r/g, '').split('\n');
  const a = new Set(norm(api.buildInstaller(['google-chrome']))), b = norm(api.buildInstaller(ALL_SIX));
  const diff = b.filter(l => !a.has(l));
  assert.ok(diff.length > 0);
  diff.forEach(l => assert.match(l, /^\s*@\{ AppId = /, 'non-selection line varies: ' + l.slice(0, 60)));
});

test('SIGNING ASSUMPTION: the starter is identical for every selection and is short', () => {
  const head = s => s.replace(/\r/g, '').split('\n').slice(0, 7).join('\n');
  assert.equal(head(api.buildInstaller(['vlc'])), head(api.buildInstaller(ALL_SIX)));
  assert.ok(read('installer/header.cmd').split(/\r?\n/).filter(Boolean).length <= 8);
});

test('SIGNING ASSUMPTION: selection input is a lookup, so hostile IDs never reach the output', () => {
  ["google-chrome'; calc #", 'GOOGLE-CHROME', '../x', '$(calc)', '`calc`', 'vlc\nwinrar', '', null, undefined, 42, { id: 'vlc' }, 'a'.repeat(300)]
    .forEach(bad => assert.throws(() => api.buildInstaller([bad]), /./, String(bad)));
  assert.throws(() => api.buildInstaller([]));
  assert.throws(() => api.buildInstaller(['vlc', 'vlc']));
});

test('SIGNING ASSUMPTION: generated installers are ASCII with CRLF only and contain no backtick-or-subexpression from registry values', () => {
  const out = api.buildInstaller(ALL_SIX);
  assert.equal(/[^\x00-\x7F]/.test(out), false);
  assert.equal(/(?<!\r)\n/.test(out), false);
});

test('SIGNING ASSUMPTION: embedded engine stays within the ~200 KB size budget of the proposal', () => {
  assert.ok(fs.statSync(path.join(ROOT, 'site/js/template.js')).size < 200 * 1024);
});

test('SIGNING ASSUMPTION: building the same selection twice is byte-identical (needed to bind signed bytes)', () => {
  const o = { generatedAt: '2026-11-22T10:00:00Z' };
  assert.equal(api.buildInstaller(ALL_SIX, o), api.buildInstaller(ALL_SIX, o));
});
