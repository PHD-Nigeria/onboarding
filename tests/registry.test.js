'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const api = require('./helpers/load.js')();

const EXPECTED = [
  ['google-chrome', 'Google Chrome', 'winget', 'Google.Chrome'],
  ['microsoft-365', 'Microsoft 365 Apps', 'office', undefined],
  ['vlc', 'VLC Media Player', 'winget', 'VideoLAN.VLC'],
  ['winrar', 'WinRAR', 'winget', 'RARLab.WinRAR'],
  ['anydesk', 'AnyDesk', 'winget', 'AnyDesk.AnyDesk'],
  ['hp-support-assistant', 'HP Support Assistant', 'winget', 'HP.SupportAssistant']
];

test('registry contains exactly the six approved apps, in order, with exact IDs', () => {
  const got = api.REGISTRY.map(a => [a.id, a.name, a.method, a.wingetId]);
  assert.deepEqual(got, EXPECTED);
});

test('registry array is frozen', () => {
  assert.equal(Object.isFrozen(api.REGISTRY), true);
});

test('application IDs are unique and well formed', () => {
  const ids = api.REGISTRY.map(a => a.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9-]{2,40}$/);
});

test('winget apps have a plausible exact package ID; the office app has none', () => {
  for (const a of api.REGISTRY) {
    if (a.method === 'winget') assert.match(a.wingetId, /^[A-Za-z0-9._+-]+$/);
    else assert.equal(a.wingetId, undefined);
  }
});

test('only the two supported install methods are used', () => {
  for (const a of api.REGISTRY) assert.ok(['winget', 'office'].includes(a.method), a.id);
});

test('Office settings are the documented defaults', () => {
  assert.deepEqual({ ...api.OFFICE }, {
    productId: 'O365ProPlusRetail', edition: '64', channel: 'Current',
    language: 'MatchOS', showSetupWindow: true
  });
});

test('installer file name is PHD-Installer.cmd', () => {
  assert.equal(api.FILE_NAME, 'PHD-Installer.cmd');
});

test('registry 1.1: META present, every WinGet app has verify rules and a disk threshold', () => {
  const reg = require('../site/js/registry.js');
  assert.deepEqual(Object.keys(reg.META).sort(), ['buildChannel', 'registryVersion', 'toolVersion']);
  assert.equal(reg.META.buildChannel, 'unsigned-development');
  for (const a of reg.REGISTRY) {
    assert.ok(Number.isInteger(a.minFreeMB) && a.minFreeMB >= 512, a.id + ' minFreeMB');
    if (a.method === 'winget') {
      assert.ok(a.verify && typeof a.verify.displayNameRegex === 'string' && Array.isArray(a.verify.files), a.id + ' verify');
      assert.doesNotThrow(() => new RegExp(a.verify.displayNameRegex), a.id + ' regex compiles');
      assert.ok(a.verify.displayNameRegex.startsWith('^') && a.verify.displayNameRegex.endsWith('$'), a.id + ' regex anchored');
      for (const f of a.verify.files) assert.match(f, /^\{PF(86)?\}\\/, a.id + ' file uses a known-folder token');
    } else {
      assert.equal(a.verify, undefined);
    }
  }
});

test('registry: decision 2 timeouts are exactly the approved limits and positive integers', () => {
  const reg = require('../site/js/registry.js');
  const want = { 'google-chrome': 15, vlc: 15, winrar: 15, anydesk: 20, 'hp-support-assistant': 30, 'microsoft-365': 90 };
  for (const a of reg.REGISTRY) {
    assert.equal(a.timeoutMinutes, want[a.id], a.id);
    assert.ok(Number.isInteger(a.timeoutMinutes) && a.timeoutMinutes >= 1 && a.timeoutMinutes <= 240);
  }
});

test('registry: decision 1 log policy exists, is frozen, and names no readers by default', () => {
  const reg = require('../site/js/registry.js');
  assert.deepEqual(reg.LOG_POLICY.readerSids, []);
  assert.equal(Object.isFrozen(reg.LOG_POLICY) && Object.isFrozen(reg.LOG_POLICY.readerSids), true);
});
