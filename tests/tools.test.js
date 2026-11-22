'use strict';
// The real-device diagnostic scripts must parse, be ASCII, and be read-only.
// Parsing proves nothing about how they behave on Windows; that is what the
// real-device plan is for.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const pwsh = require('./helpers/pwsh.js').find();
const skip = pwsh ? false : 'pwsh not found: parse check SKIPPED, not passed';
const files = ['Test-ElevationContext.ps1', 'Get-InstallState.ps1'].map(f => path.join(__dirname, '..', 'tools', f));

test('diagnostic scripts are ASCII only', () => {
  for (const f of files) assert.equal(/[^\x09\x0A\x0D\x20-\x7E]/.test(fs.readFileSync(f, 'utf8')), false, f);
});

test('diagnostic scripts are read-only: no install, remove, registry or file-changing commands', () => {
  const banned = /(?<![\w-])(Install-|Uninstall-|Remove-Item|New-Item|Set-ItemProperty|New-ItemProperty|Remove-ItemProperty|Set-Acl|Start-Process|Stop-Process|Restart-Computer|Invoke-WebRequest|Invoke-RestMethod|Invoke-Expression|winget(\.exe)?\s+(install|uninstall|upgrade))\b/i;
  for (const f of files) {
    const body = fs.readFileSync(f, 'utf8').replace(/<#[\s\S]*?#>/, '').split('\n').filter(l => !/^\s*(#|Say \(?'Nothing)/.test(l)).join('\n');
    assert.equal(banned.test(body.replace(/'[^']*'/g, "''")), false, f);
    // the only file write allowed is the optional -OutFile report
    for (const m of body.matchAll(/Set-Content[^\n]*/g)) assert.match(m[0], /\$OutFile|-LiteralPath \$OutFile/, f);
  }
});

test('MOCKED/parse only: diagnostic scripts parse in PowerShell 7 (not Windows PowerShell 5.1)', { skip }, () => {
  for (const f of files) {
    const r2 = spawnSync(pwsh.path, ['-NoProfile', '-Command',
      '$e=$null;$t=$null;[void][System.Management.Automation.Language.Parser]::ParseFile($env:PHD_PARSE,[ref]$t,[ref]$e);$e.Count'],
      { encoding: 'utf8', env: Object.assign({}, process.env, { PHD_PARSE: f }) });
    assert.equal(r2.stdout.trim(), '0', f + '\n' + r2.stdout + r2.stderr);
  }
});
