'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function walk(dir, out) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'tests', 'tools', 'docs'].includes(f.name)) continue;
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

test('every local script and stylesheet referenced by index.html exists', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#?]+)"/g)].map(m => m[1]).filter(r => !/^https?:/.test(r));
  assert.ok(refs.length >= 2);
  for (const r of refs) assert.ok(fs.existsSync(path.join(root, r)), r + ' is missing');
});

test('only Google Fonts is loaded from outside the site; no external scripts', () => {
  const ext = [...html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map(m => new URL(m[1]).host);
  for (const h of ext) assert.ok(['fonts.googleapis.com', 'fonts.gstatic.com'].includes(h), h);
  assert.equal(/<script[^>]+src="https?:/i.test(html), false);
});

test('site code never uses eval, document.write or innerHTML', () => {
  const files = walk(root, []).filter(f => /\.(js|html)$/.test(f));
  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8');
    assert.equal(/\beval\s*\(|new Function\s*\(|document\.write|\.innerHTML\s*=|insertAdjacentHTML/.test(t), false, f);
  }
});

test('no secrets or tokens are committed', () => {
  const files = walk(root, []);
  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8');
    assert.equal(/BEGIN (RSA |EC )?PRIVATE KEY|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|password\s*=\s*['"][^'"]+/i.test(t), false, f);
  }
});
