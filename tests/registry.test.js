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
