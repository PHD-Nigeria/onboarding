'use strict';
// PowerShell 7 SYNTAX checks of every golden installer. PowerShell 7 on Linux is not
// Windows PowerShell 5.1, so this proves the text parses, not that it runs on Windows.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');
const pwsh = require('./helpers/pwsh.js').find();
const selections = require('./helpers/selections.js');
const golden = path.join(__dirname, 'golden');

test('PowerShell is available for syntax checks (install pwsh or set PWSH_PATH)', { skip: pwsh ? false : 'pwsh not found: syntax tests SKIPPED, not passed' }, () => {
  assert.ok(pwsh.version);
});

for (const name of Object.keys(selections)) {
  test('PowerShell parses: ' + name, { skip: pwsh ? false : 'pwsh not found' }, () => {
    const r = spawnSync(pwsh.path, ['-NoProfile', '-File', path.join(__dirname, 'helpers', 'parse.ps1'), path.join(golden, name + '.cmd')], { encoding: 'utf8' });
    assert.equal(r.stdout.trim(), 'PARSE-OK', r.stdout + r.stderr);
  });
}

test('PowerShell 5.1-only constraints: no PS7-only syntax in the generated body', () => {
  const t = require('./helpers/load.js')().buildInstaller(selections['all-six']);
  assert.equal(/\?\?|\?\.|&&|\|\||ForEach-Object\s+-Parallel|\bclean\s*\{/.test(t.split('#PS-START')[1].replace(/'[^']*'/g, '')), false);
});
