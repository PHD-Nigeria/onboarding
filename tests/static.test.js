'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const repo = path.join(__dirname, '..');
const root = path.join(repo, 'site');   // the only folder Netlify publishes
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
  const files = walk(repo, []).concat(walk(path.join(repo, 'installer'), []));
  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8');
    assert.equal(/BEGIN (RSA |EC )?PRIVATE KEY|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|password\s*=\s*['"][^'"]+/i.test(t), false, f);
  }
});

test('netlify.toml publishes only site/ and sets strict security headers', () => {
  const t = fs.readFileSync(path.join(repo, 'netlify.toml'), 'utf8');
  assert.match(t, /publish\s*=\s*"site"/);
  assert.equal(/^\s*command\s*=/m.test(t), false, 'there must be no build command');
  const csp = (t.match(/Content-Security-Policy\s*=\s*"([^"]+)"/) || [])[1] || '';
  assert.ok(csp, 'CSP header missing');
  assert.equal(/unsafe-inline|unsafe-eval|\*(?!\.)/.test(csp.replace(/'self'/g, '')), false, 'CSP is too permissive: ' + csp);
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /script-src 'self'(;|$)/);
  assert.match(csp, /frame-ancestors 'none'/);
  for (const h of ['X-Content-Type-Options', 'Referrer-Policy', 'Strict-Transport-Security']) assert.ok(t.includes(h), h);
});

test('only site files are in the publish folder (no tests, golden installers, docs or sources)', () => {
  const names = walk(root, []).map(f => path.relative(root, f).split(path.sep).join('/')).sort();
  assert.deepEqual(names, ['index.html', 'js/generator.js', 'js/registry.js', 'js/template.js', 'js/ui.js', 'robots.txt', 'styles.css']);
});
