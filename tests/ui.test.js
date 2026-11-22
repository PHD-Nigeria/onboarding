'use strict';
// Page behaviour in jsdom (a simulated browser, not a real one). Locks W1-W6.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { JSDOM, requestInterceptor } = require('jsdom');
const api = require('./helpers/load.js')();

// Block every non-file request so the test never touches the network (e.g. Google Fonts).
const blockNetwork = requestInterceptor(request =>
  request.url.startsWith('file:') ? undefined : new Response('', { status: 204 }));

async function open() {
  const captured = { downloads: [], blobs: [] };
  const dom = await JSDOM.fromFile(path.join(__dirname, '..', 'site', 'index.html'), {
    runScripts: 'dangerously', resources: { interceptors: [blockNetwork] },
    beforeParse(window) {
      window.Blob = class { constructor(parts, o) { this.parts = parts; this.type = o && o.type; } };
      window.URL.createObjectURL = b => { captured.blobs.push(b); return 'blob:test'; };
      window.URL.revokeObjectURL = () => {};
      window.HTMLAnchorElement.prototype.click = function () { captured.downloads.push({ name: this.download, href: this.href }); };
      window.addEventListener('error', e => { captured.error = e.message; });
    }
  });
  await new Promise(r => dom.window.addEventListener('load', r));
  return { dom, w: dom.window, d: dom.window.document, captured };
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
const tick = (w, el, on) => { el.checked = on; el.dispatchEvent(new w.Event('change', { bubbles: true })); };

test('page loads without script errors and shows the six apps', async () => {
  const { d, captured } = await open();
  assert.equal(captured.error, undefined);
  const names = [...d.querySelectorAll('.app-name')].map(n => n.textContent);
  assert.deepEqual(names, api.REGISTRY.map(a => a.name));
});

test('initial state: nothing selected, download disabled, instructions present', async () => {
  const { d } = await open();
  assert.equal(d.getElementById('build').disabled, true);
  assert.equal(d.getElementById('count').textContent, 'Nothing selected');
  assert.match(d.getElementById('file-name').textContent, /PHD-Installer\.cmd/);
  assert.match(d.querySelector('.steps').textContent, /double-click/i);
});

test('selecting and deselecting updates the counter, summary and button', async () => {
  const { w, d } = await open();
  tick(w, d.getElementById('cb-microsoft-365'), true);
  assert.equal(d.getElementById('count').textContent, '1 application');
  assert.equal(d.getElementById('build').disabled, false);
  assert.deepEqual([...d.querySelectorAll('#summary-list li')].map(l => l.textContent), ['Microsoft 365 Apps']);
  tick(w, d.getElementById('cb-vlc'), true);
  assert.equal(d.getElementById('count').textContent, '2 applications');
  tick(w, d.getElementById('cb-microsoft-365'), false);
  assert.equal(d.getElementById('count').textContent, '1 application');
  tick(w, d.getElementById('cb-vlc'), false);
  assert.equal(d.getElementById('build').disabled, true);
});

test('Select all and Clear selection work', async () => {
  const { w, d } = await open();
  click(w, d.getElementById('select-all'));
  assert.equal(d.getElementById('count').textContent, '6 applications');
  assert.equal([...d.querySelectorAll('.app-check')].every(c => c.checked), true);
  click(w, d.getElementById('clear-all'));
  assert.equal(d.getElementById('count').textContent, 'Nothing selected');
  assert.equal(d.getElementById('build').disabled, true);
});

test('Download builds the installer from the selection and says nothing is installed yet', async () => {
  const { w, d, captured } = await open();
  tick(w, d.getElementById('cb-google-chrome'), true);
  tick(w, d.getElementById('cb-winrar'), true);
  click(w, d.getElementById('build'));
  assert.equal(captured.downloads.length, 1);
  assert.equal(captured.downloads[0].name, 'PHD-Installer.cmd');
  const text = captured.blobs[0].parts[0];
  const stamp = /GeneratedAt     = '([^']+)'/.exec(text)[1];
  assert.match(stamp, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/);
  assert.ok(Math.abs(Date.now() - Date.parse(stamp)) < 60000, 'timestamp should be the moment of download');
  assert.equal(text, api.buildInstaller(['google-chrome', 'winrar'], { generatedAt: stamp }));
  const status = d.getElementById('status').textContent;
  assert.match(status, /Nothing is installed yet/);
  assert.doesNotMatch(status, /installed successfully|completed/i);
});

test('changing the selection clears the previous download message', async () => {
  const { w, d } = await open();
  tick(w, d.getElementById('cb-vlc'), true);
  click(w, d.getElementById('build'));
  assert.notEqual(d.getElementById('status').textContent, '');
  tick(w, d.getElementById('cb-anydesk'), true);
  assert.equal(d.getElementById('status').textContent, '');
});
