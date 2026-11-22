'use strict';
// Phase 2B behaviour tests. EVERY test here is MOCKED: the installer's Probe-*
// functions (the only code that touches Windows) are replaced by fakes on Linux
// PowerShell 7. A pass means the installer's LOGIC is right. It is NOT evidence
// that anything works on Windows, with WinGet, UAC, ACLs or Office.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { run, pwsh, APP, ok, W, PF } = require('./helpers/scenario.js');
const skip = pwsh ? false : 'pwsh not found: MOCKED tests SKIPPED, not passed';
const T = (name, fn) => test('MOCKED: ' + name, { skip }, fn);

const c0 = { PHD_SELF: 'C:\\Users\\tech\\Downloads\\PHD-Installer.cmd' };
const ODT = 'C:\\Program Files\\OfficeDeploymentTool\\setup.exe';
const O365 = { ProductReleaseIds: 'O365ProPlusRetail', Platform: 'x64', Version: '16.0.17000.1' };

// ---------- verification and statuses ----------
T('each WinGet app: exit 0 plus verification evidence is Installed and verified', () => {
  for (const id of ['google-chrome', 'vlc', 'winrar', 'anydesk', 'hp-support-assistant']) {
    const r = run([id], { wingetInstall: { [APP[id].wid]: [ok(id, '9.9')] } });
    const x = r.result(id);
    assert.equal(x.Status, 'Installed and verified', id);
    assert.equal(x.Ok, true);
    assert.equal(x.VersionAfter, '9.9');
    assert.equal(x.Retryable, false);
    assert.equal(r.status, 0);
  }
});

T('exit 0 without verification evidence is NOT reported as installed', () => {
  const r = run(['vlc'], { wingetInstall: { 'VideoLAN.VLC': [{ code: 0 }] } }, {});
  const x = r.result('vlc');
  assert.equal(x.Status, 'Installed but verification failed');
  assert.equal(x.Ok, false);
  assert.equal(x.Retryable, true);
  assert.equal(r.status, 1);
});

T('D5: an app that is already present is verified and winget install is never called', () => {
  const r = run(['google-chrome', 'vlc'], {
    files: [{ path: APP['google-chrome'].exe, version: '130.0' }],
    uninstall: [{ DisplayName: 'VLC media player', DisplayVersion: '3.0.20' }]
  });
  assert.equal(r.installCalls().length, 0);
  assert.equal(r.result('google-chrome').Status, 'Already installed and verified');
  assert.equal(r.result('vlc').Status, 'Already installed and verified');
  assert.equal(r.result('vlc').Verification.Strength, 'registration');
  assert.equal(r.result('google-chrome').Verification.Strength, 'executable');
  assert.equal(r.status, 0);
});

T('verification strength "both" when file and registration agree', () => {
  const r = run(['google-chrome'], {
    files: [{ path: APP['google-chrome'].exe, version: '130.0' }],
    uninstall: [{ DisplayName: 'Google Chrome', DisplayVersion: '130.0' }]
  });
  assert.equal(r.result('google-chrome').Verification.Strength, 'both');
});

T('registry-name regex is anchored: a similarly named product does not count as VLC', () => {
  const r = run(['vlc'], { uninstall: [{ DisplayName: 'VLC media player skin pack', DisplayVersion: '1' }],
    wingetInstall: { 'VideoLAN.VLC': [ok('vlc')] } });
  assert.equal(r.installCalls('VideoLAN.VLC').length, 1);
});

T('WinGet says already installed but verification finds nothing: manual intervention, no retry', () => {
  for (const code of [-1978335135, -1978335189]) {
    const r = run(['vlc'], { wingetInstall: { 'VideoLAN.VLC': [{ code }] } });
    const x = r.result('vlc');
    assert.equal(x.Status, 'Requires manual intervention');
    assert.equal(x.Retryable, false);
    assert.equal(x.Reason, 'present-not-verified');
    assert.equal(r.kinds('ask').length, 0);
  }
});

T('restart codes become Requires restart and the installer never restarts Windows', () => {
  for (const code of [3010, -1978334967, -1978334966, 1641, -1978334965]) {
    const r = run(['winrar'], { wingetInstall: { 'RARLab.WinRAR': [ok('winrar') && { code, effect: ok('winrar').effect }] } });
    const x = r.result('winrar');
    assert.equal(x.Status, 'Requires restart', String(code));
    assert.equal(x.RestartRequired, true);
    assert.equal(x.Ok, false);
    assert.equal(x.Retryable, false);
    assert.equal(r.report.restartRequired, true);
    assert.match(r.out, /never restarts Windows/);
  }
});

T('restart-initiated codes warn that Windows may restart by itself', () => {
  for (const code of [1641, -1978334965]) {
    const r = run(['winrar'], { wingetInstall: { 'RARLab.WinRAR': [{ code }] } });
    assert.match(r.result('winrar').Detail, /may restart by itself/);
  }
});

T('package-not-found is Failed, not retryable, with the code in hex and decimal', () => {
  const r = run(['winrar'], { wingetInstall: { 'RARLab.WinRAR': [{ code: -1978335212 }] }, answers: ['y'] });
  const x = r.result('winrar');
  assert.equal(x.Status, 'Failed');
  assert.equal(x.Retryable, false);
  assert.equal(x.Reason, 'not-found');
  assert.match(x.Detail, /-1978335212 \(0x8A150014\)/);
  assert.equal(r.kinds('ask').length, 0, 'must not offer a retry that cannot help');
  assert.equal(r.installCalls().length, 1);
});

T('unknown exit code is Failed and retryable; code is in the report and log', () => {
  const r = run(['anydesk'], { wingetInstall: { 'AnyDesk.AnyDesk': [{ code: 1603 }] } });
  const x = r.result('anydesk');
  assert.equal(x.Status, 'Failed');
  assert.equal(x.Retryable, true);
  assert.equal(x.ExitCode, 1603);
  assert.match(r.log, /winget exit code 1603 \(0x00000643\)/);
});

T('failure isolation: one failing app does not stop the others', () => {
  const r = run(['google-chrome', 'winrar', 'vlc', 'hp-support-assistant'], {
    wingetInstall: { 'Google.Chrome': [ok('google-chrome')], 'RARLab.WinRAR': [{ code: 1603 }],
      'VideoLAN.VLC': [ok('vlc')], 'HP.SupportAssistant': [ok('hp-support-assistant')] }
  });
  assert.equal(r.report.results.length, 4);
  assert.equal(r.result('google-chrome').Ok, true);
  assert.equal(r.result('winrar').Ok, false);
  assert.equal(r.result('vlc').Ok, true);
  assert.equal(r.result('hp-support-assistant').Ok, true);
  assert.equal(r.report.summary.failed, 1);
  assert.equal(r.report.summary.installed, 3);
  assert.equal(r.status, 1);
});

// ---------- retry ----------
T('retry: failed app is retried on Y, verified apps are not reinstalled', () => {
  const r = run(['google-chrome', 'winrar'], {
    wingetInstall: { 'Google.Chrome': [ok('google-chrome')], 'RARLab.WinRAR': [{ code: 1603 }, ok('winrar')] },
    answers: ['y']
  });
  assert.equal(r.installCalls('Google.Chrome').length, 1);
  assert.equal(r.installCalls('RARLab.WinRAR').length, 2);
  const x = r.result('winrar');
  assert.equal(x.Status, 'Installed and verified');
  assert.equal(x.Attempts, 2);
  assert.deepEqual(x.History, ['Failed', 'Installed and verified']);
  assert.equal(r.result('google-chrome').Attempts, 1);
  assert.equal(r.report.rounds, 2);
  assert.equal(r.status, 0);
});

T('retry: answering N (or Enter) finishes with the failure recorded', () => {
  for (const a of ['n', '']) {
    const r = run(['winrar'], { wingetInstall: { 'RARLab.WinRAR': [{ code: 1603 }] }, answers: [a] });
    assert.equal(r.installCalls().length, 1);
    assert.equal(r.result('winrar').Attempts, 1);
    assert.equal(r.report.rounds, 1);
  }
});

T('retry: stops after 3 rounds even if the user keeps saying yes', () => {
  const r = run(['winrar'], { wingetInstall: { 'RARLab.WinRAR': [{ code: 1603 }] }, answers: ['y', 'y', 'y', 'y'] });
  assert.equal(r.installCalls().length, 3);
  assert.equal(r.result('winrar').Attempts, 3);
  assert.equal(r.kinds('ask').length, 2, 'no prompt after the last round');
  assert.equal(r.report.rounds, 3);
});

T('retry: an app that became present between rounds is verified, not reinstalled', () => {
  // round 1 fails but the app is there afterwards (applyOnFailure), so round 2 just verifies it
  const r = run(['vlc'], { wingetInstall: { 'VideoLAN.VLC': [{ code: 1603, applyOnFailure: true, effect: ok('vlc').effect }] }, answers: ['y'] });
  // After the failed install the pre-check on round 2 isn't reached because the post-check
  // found the app: the app is Failed with Retryable true; on retry it must be Already installed.
  assert.equal(r.result('vlc').Status, 'Already installed and verified');
  assert.equal(r.result('vlc').Reason, 'verified-before-retry');
  assert.equal(r.installCalls('VideoLAN.VLC').length, 1);
  assert.equal(r.kinds('ask').length, 0, 'state is checked BEFORE a retry is offered, so nothing is offered');
});

// ---------- WinGet availability and context ----------
T('no usable WinGet: WinGet apps are Skipped (retryable) with remediation, nothing is installed', () => {
  const r = run(['google-chrome', 'vlc'], { wingetCandidates: [], answers: [''] });
  for (const id of ['google-chrome', 'vlc']) {
    const x = r.result(id);
    assert.equal(x.Status, 'Skipped');
    assert.equal(x.Retryable, true);
    assert.equal(x.Reason, 'winget-unavailable');
    assert.match(x.Detail, /never installs WinGet itself/);
  }
  assert.equal(r.installCalls().length, 0);
  assert.match(r.out, /\[FAIL\] WinGet is not usable/);
  assert.equal(r.status, 1);
});

T('no usable WinGet still verifies apps that are already present', () => {
  const r = run(['google-chrome', 'vlc'], { wingetCandidates: [], files: [{ path: APP['google-chrome'].exe, version: '1' }] });
  assert.equal(r.result('google-chrome').Status, 'Already installed and verified');
  assert.equal(r.result('vlc').Status, 'Skipped');
});

T('WinGet resolution falls back across candidates: first unusable, second used for installs', () => {
  const bad = 'C:\\Users\\tech\\AppData\\Local\\Microsoft\\WindowsApps\\winget.exe';
  const good = 'C:\\Program Files\\WindowsApps\\Microsoft.DesktopAppInstaller_1.9_x64__8wekyb3d8bbwe\\winget.exe';
  const r = run(['google-chrome'], { wingetCandidates: [bad, good], wingetWorks: { [good]: 'v1.8.1911' },
    wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  assert.equal(r.installCalls()[0].data.path, good);
  assert.match(r.log, /WinGet candidate: .*WindowsApps\\winget\.exe -> exit .*not usable/);
  assert.match(r.log, /WinGet candidate: .*DesktopAppInstaller.* -> exit 0, works/);
  assert.equal(r.report.context.wingetVersion, '1.8.1911');
});

T('report does not contain the WinGet path, tokens or environment values', () => {
  const r = run(['google-chrome'], { env: Object.assign({ PHD_CTX: 'abc' }, c0), wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  assert.equal(r.reportText.includes('mock\\\\winget'), false);
  assert.equal(r.reportText.includes('PHD_SELF'), false);
  assert.equal(r.reportText.includes('Downloads'), false);
});

// ---------- elevation and context (MOCKED: no UAC is involved) ----------
T('elevation: not admin -> one elevation request carrying the original identity; nothing installed', () => {
  const r = run(['google-chrome'], { isAdmin: false, env: c0, identity: { name: 'PHD\\tech', sid: 'S-1-5-21-9-9-9-1001' } });
  const el = r.kinds('elevate');
  assert.equal(el.length, 1);
  assert.equal(el[0].data.self, c0.PHD_SELF);
  const tok = JSON.parse(Buffer.from(el[0].data.token.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  assert.deepEqual(tok, { u: 'PHD\\tech', s: 'S-1-5-21-9-9-9-1001' });
  assert.match(el[0].data.token, /^[A-Za-z0-9_-]+$/);
  assert.equal(r.status, 0);
  assert.equal(r.kinds('mutex').length, 0, 'the unelevated process must not take the install lock');
  assert.equal(r.kinds('protect').length, 0);
  assert.equal(r.installCalls().length, 0);
  assert.equal(r.report, null);
});

T('elevation: declined -> exit 3 and a clear "nothing was installed" message', () => {
  const r = run(['google-chrome'], { isAdmin: false, env: c0, elevateResult: { launched: false, error: 'cancelled' } });
  assert.equal(r.status, 3);
  assert.match(r.out, /Nothing was installed/);
  assert.equal(r.installCalls().length, 0);
});

T('elevation: a process that has a context token but is still not admin refuses to loop', () => {
  const r = run(['google-chrome'], { isAdmin: false, env: Object.assign({ PHD_CTX: 'eyJ1IjoieCJ9' }, c0) });
  assert.equal(r.status, 3);
  assert.equal(r.kinds('elevate').length, 0);
  assert.match(r.out, /not an administrator/);
});

T('context: administrator login, no token -> direct-admin', () => {
  const r = run(['google-chrome'], { wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  assert.equal(r.report.context.mode, 'direct-admin');
  assert.equal(r.report.context.installTarget, 'machine-wide');
  assert.equal(r.report.context.originalUserClaimed, null);
});

function tokenFor(u, s) { return Buffer.from(JSON.stringify({ u, s })).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }

T('context: same account elevated (UAC consent) -> same-account-elevation', () => {
  const sid = 'S-1-5-21-1-2-3-1001';
  const r = run(['google-chrome'], { identity: { name: 'PHD\\ada', sid }, env: { PHD_CTX: tokenFor('PHD\\ada', sid) },
    wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  assert.equal(r.report.context.mode, 'same-account-elevation');
  assert.equal(r.report.context.originalUserClaimed, 'PHD\\ada');
});

T('context: standard user elevated with separate admin credentials -> different-account-elevation, WinGet falls back', () => {
  const perUser = 'C:\\Users\\adm.it\\AppData\\Local\\Microsoft\\WindowsApps\\winget.exe';
  const r = run(['google-chrome'], {
    identity: { name: 'PHD\\adm.it', sid: 'S-1-5-21-1-2-3-2002' },
    env: { PHD_CTX: tokenFor('PHD\\ada', 'S-1-5-21-1-2-3-1001') },
    wingetCandidates: [perUser, W], wingetWorks: { [W]: 'v1.9.1' },
    wingetInstall: { 'Google.Chrome': [ok('google-chrome')] }
  });
  const c = r.report.context;
  assert.equal(c.mode, 'different-account-elevation');
  assert.equal(c.elevatedUser, 'PHD\\adm.it');
  assert.equal(c.originalUserClaimed, 'PHD\\ada');
  assert.equal(r.installCalls()[0].data.path, W);
  assert.match(r.log, /original user claimed PHD\\ada/);
  assert.equal(r.result('google-chrome').Status, 'Installed and verified');
});

T('context: standard user, admin account has no WinGet -> WinGet apps skipped with remediation', () => {
  const r = run(['google-chrome'], {
    identity: { name: 'PHD\\adm.it', sid: 'S-1-5-21-1-2-3-2002' },
    env: { PHD_CTX: tokenFor('PHD\\ada', 'S-1-5-21-1-2-3-1001') }, wingetCandidates: ['C:\\x\\winget.exe'], wingetWorks: {}
  });
  assert.equal(r.report.context.mode, 'different-account-elevation');
  assert.equal(r.result('google-chrome').Status, 'Skipped');
  assert.equal(r.report.context.wingetAvailable, false);
});

T('context: a forged or garbage token cannot change behaviour, only the mode label', () => {
  const r = run(['google-chrome'], { env: { PHD_CTX: 'x;calc&' }, wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  assert.equal(r.report.context.mode, 'unknown-context');
  assert.equal(r.report.context.originalUserClaimed, null);
  assert.equal(r.result('google-chrome').Status, 'Installed and verified');
});

// ---------- concurrency and log folder ----------
T('concurrency: when another installer holds the lock, exit 2 and nothing is touched', () => {
  const r = run(['google-chrome'], { mutexHeld: true });
  assert.equal(r.status, 2);
  assert.match(r.out, /Another PHD installer is already running/);
  assert.equal(r.kinds('protect').length, 0);
  assert.equal(r.installCalls().length, 0);
  assert.equal(fs.existsSync(path.join(r.dataRoot, 'logs')), false);
});

T('concurrency: lock is taken before the log folder is created and released at the end', () => {
  const r = run(['google-chrome'], { wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  const order = r.calls.map(c => c.kind);
  assert.ok(order.indexOf('mutex') >= 0 && order.indexOf('mutex') < order.indexOf('protect'));
  assert.equal(order.filter(k => k === 'mutex-release').length, 1);
  assert.equal(order[order.length - 1] === 'pause' || order.lastIndexOf('mutex-release') > order.indexOf('winget'), true);
  assert.equal(r.kinds('mutex')[0].data.name, 'Global\\PHDOnboardingInstaller');
});

T('log folder (decision 1): full logs are NOT readable by Users; only SYSTEM and Administrators', () => {
  const r = run(['google-chrome'], { wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  const p = r.kinds('protect')[0].data;
  assert.equal(p.path, r.dataRoot);
  assert.equal(p.owner, 'S-1-5-32-544');
  assert.deepEqual(p.full.sort(), ['S-1-5-18', 'S-1-5-32-544']);
  assert.deepEqual(p.readExec, [], 'no read-only principals by default');
  assert.deepEqual(p.trusted.sort(), ['S-1-5-18', 'S-1-5-32-544']);
  assert.ok(fs.existsSync(path.join(r.dataRoot, 'logs')) && fs.existsSync(path.join(r.dataRoot, 'state')));
});

T('log folder (decision 1): only the summary folder gives Users read access, set after the root', () => {
  const r = run(['google-chrome'], { wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  const prot = r.kinds('protect').map(c => c.data);
  assert.equal(prot.length, 2);
  assert.equal(prot[0].path, r.dataRoot);
  assert.equal(prot[1].path, path.join(r.dataRoot, 'summary'));
  assert.deepEqual(prot[1].readExec, ['S-1-5-32-545']);
  assert.deepEqual(prot[1].full.sort(), ['S-1-5-18', 'S-1-5-32-544']);
  for (const x of prot) assert.equal(x.full.includes('S-1-5-32-545'), false);
});

T('completion summary: written to the summary folder, sanitised, and the full log and report stay elsewhere', () => {
  const r = run(['google-chrome', 'vlc'], { identity: { name: 'PHD\\secret.admin', sid: 'S-1-5-21-1-2-3-1001' },
    wingetInstall: { 'Google.Chrome': [ok('google-chrome')], 'VideoLAN.VLC': [{ code: 1603 }] }, answers: [''] });
  const dir = path.join(r.dataRoot, 'summary');
  const files = fs.readdirSync(dir);
  assert.equal(files.length, 1);
  assert.match(files[0], /^completion-\d{8}-\d{6}\.json$/);
  const txt = fs.readFileSync(path.join(dir, files[0]), 'utf8');
  const j = JSON.parse(txt);
  assert.equal(j.schemaVersion, 1);
  assert.equal(j.overall, 'needs-attention');
  assert.deepEqual(j.apps.map(a => [a.appId, a.status, a.attempts]), [['google-chrome', 'Installed and verified', 1], ['vlc', 'Failed', 1]]);
  assert.equal(j.installId, r.report.installId);
  assert.deepEqual(Object.keys(j), ['schemaVersion', 'installId', 'toolVersion', 'registryVersion', 'buildChannel', 'completedAt', 'overall', 'restartRequired', 'apps'], 'summary is an allow-list: no extra keys');
  assert.deepEqual(Object.keys(j.apps[0]), ['appId', 'name', 'status', 'reason', 'attempts']);
  for (const banned of ['TESTPC', 'secret.admin', 'S-1-5-21', 'C:\\', 'winget', '1603', 'Detail', 'PHD_']) {
    assert.equal(txt.includes(banned), false, 'summary leaked: ' + banned);
  }
  assert.deepEqual(fs.readdirSync(path.join(r.dataRoot, 'logs')).filter(f => f.startsWith('completion')), []);
  assert.match(r.out, /Completion summary \(safe to share\)/);
  assert.match(r.out, /restricted to administrators/);
});

T('completion summary: overall is all-verified or blocked as appropriate', () => {
  let r = run(['google-chrome'], { files: [{ path: APP['google-chrome'].exe, version: '1' }] });
  let f = fs.readdirSync(path.join(r.dataRoot, 'summary'))[0];
  assert.equal(JSON.parse(fs.readFileSync(path.join(r.dataRoot, 'summary', f), 'utf8')).overall, 'all-verified');
  r = run(['google-chrome'], { os: { build: 16000 } });
  f = fs.readdirSync(path.join(r.dataRoot, 'summary'))[0];
  assert.equal(JSON.parse(fs.readFileSync(path.join(r.dataRoot, 'summary', f), 'utf8')).overall, 'blocked');
});

T('log folder: if it cannot be made safe the run aborts with exit 2, installs nothing, releases the lock', () => {
  const r = run(['google-chrome'], { protectFails: 'The log location is a link (reparse point). Refusing to use it.' });
  assert.equal(r.status, 2);
  assert.match(r.out, /Could not prepare a safe log folder: .*reparse point/);
  assert.match(r.out, /Nothing was installed/);
  assert.equal(r.installCalls().length, 0);
  assert.equal(r.kinds('mutex-release').length, 1);
  assert.equal(r.report, null);
});

// ---------- preflight ----------
T('preflight: Windows older than the minimum build blocks everything, exit 2', () => {
  const r = run(['google-chrome', 'vlc'], { os: { build: 16299, caption: 'Microsoft Windows 10 Pro' } });
  assert.equal(r.status, 2);
  assert.equal(r.installCalls().length, 0);
  assert.equal(r.result('vlc').Reason, 'preflight-blocked');
  assert.match(r.out, /\[FAIL\].*older than the minimum/);
});

T('preflight: pending restart and unreachable hosts only warn; installs continue', () => {
  const r = run(['google-chrome'], { pendingReboot: true, tcp: { 'cdn.winget.microsoft.com': false },
    wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  assert.match(r.out, /\[WARN\] Windows has a restart pending/);
  assert.match(r.out, /\[WARN\] Could not reach cdn\.winget\.microsoft\.com:443/);
  assert.equal(r.result('google-chrome').Status, 'Installed and verified');
  const levels = Object.fromEntries(r.report.preflight.map(p => [p.id, p.level]));
  assert.equal(levels['pending-reboot'], 'warn');
  assert.equal(levels['windows-build'], 'pass');
});

T('preflight: low disk skips the app (retryable) and does not call winget', () => {
  const r = run(['google-chrome'], { freeMB: 500, answers: [''] });
  const x = r.result('google-chrome');
  assert.equal(x.Status, 'Skipped');
  assert.equal(x.Reason, 'low-disk');
  assert.equal(x.Retryable, true);
  assert.equal(r.installCalls().length, 0);
});

T('preflight: unsigned development build is announced on screen, in the log and in the report', () => {
  const r = run(['google-chrome'], { wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  assert.match(r.out, /UNSIGNED DEVELOPMENT BUILD/);
  assert.match(r.log, /channel unsigned-development/);
  assert.equal(r.report.buildChannel, 'unsigned-development');
});

// ---------- Office (D4) ----------
const officeOk = { code: 0, effect: { c2r: O365 } };

T('Office: clean machine, ODT present -> configured, verified, XML lives in the protected state folder and is removed', () => {
  const r = run(['microsoft-365'], { odtPath: ODT, odtRun: { run: [officeOk] } });
  const x = r.result('microsoft-365');
  assert.equal(x.Status, 'Installed and verified');
  const odt = r.kinds('odt')[0].data;
  assert.equal(odt.setup, ODT);
  assert.ok(odt.config.includes('Product ID="O365ProPlusRetail"') && odt.config.includes('OfficeClientEdition="64"'));
  assert.ok(odt.config.includes('Channel="Current"') && odt.config.includes('<Language ID="MatchOS" />'));
  assert.match(odt.config, /AcceptEULA="TRUE"/);
  assert.equal(fs.readdirSync(path.join(r.dataRoot, 'state')).length, 0, 'config XML must be removed');
});

T('Office: ODT fetched through WinGet when missing', () => {
  const r = run(['microsoft-365'], { wingetInstall: { 'Microsoft.OfficeDeploymentTool': [{ code: 0, effect: { odtPath: ODT } }] }, odtRun: { run: [officeOk] } });
  assert.equal(r.installCalls('Microsoft.OfficeDeploymentTool').length, 1);
  assert.equal(r.result('microsoft-365').Status, 'Installed and verified');
});

T('Office: ODT missing and no WinGet -> Skipped, retryable', () => {
  const r = run(['microsoft-365'], { wingetCandidates: [], answers: [''] });
  assert.equal(r.result('microsoft-365').Status, 'Skipped');
  assert.equal(r.result('microsoft-365').Retryable, true);
});

T('Office: ODT cannot be found after WinGet -> Failed, retryable, not a success', () => {
  const r = run(['microsoft-365'], { wingetInstall: { 'Microsoft.OfficeDeploymentTool': [{ code: 1 }] }, answers: [''] });
  const x = r.result('microsoft-365');
  assert.equal(x.Status, 'Failed');
  assert.equal(x.Reason, 'odt-not-found');
  assert.equal(x.Ok, false);
});

T('D4: target Office already present is verified and nothing is run', () => {
  const r = run(['microsoft-365'], { c2r: O365 });
  assert.equal(r.result('microsoft-365').Status, 'Already installed and verified');
  assert.equal(r.kinds('odt').length, 0);
  assert.equal(r.calls.filter(c => c.kind === 'winget' && c.data.args[0] === 'install').length, 0);
});

T('D4: a different Office edition (e.g. 2021) is flagged for manual intervention and never touched', () => {
  const r = run(['microsoft-365'], { c2r: { ProductReleaseIds: 'ProPlus2021Retail', Platform: 'x64', Version: '16.0.14' }, odtPath: ODT });
  const x = r.result('microsoft-365');
  assert.equal(x.Status, 'Requires manual intervention');
  assert.equal(x.Retryable, false);
  assert.match(x.Detail, /ProPlus2021Retail/);
  assert.match(x.Detail, /never removes, replaces or overwrites/);
  assert.equal(r.kinds('odt').length, 0);
  assert.equal(r.installCalls().length, 0);
  assert.equal(r.kinds('ask').length, 0);
});

T('D4: MSI-style Office (no Click-to-Run record) is flagged for manual intervention', () => {
  const r = run(['microsoft-365'], { uninstall: [{ DisplayName: 'Microsoft Office Professional Plus 2016', DisplayVersion: '16.0' }], odtPath: ODT });
  assert.equal(r.result('microsoft-365').Status, 'Requires manual intervention');
  assert.equal(r.kinds('odt').length, 0);
});

T('D4: Click-to-Run record with no product listed is uncertain and flagged', () => {
  const r = run(['microsoft-365'], { c2r: { ProductReleaseIds: '', Platform: 'x64', Version: '' }, odtPath: ODT });
  assert.equal(r.result('microsoft-365').Status, 'Requires manual intervention');
});

T('Office: 32-bit Windows with the 64-bit edition is flagged, not attempted', () => {
  const r = run(['microsoft-365'], { os: { is64Os: false }, odtPath: ODT });
  assert.equal(r.result('microsoft-365').Reason, 'office-architecture');
  assert.equal(r.kinds('odt').length, 0);
});

T('Office: low disk space (10 GB needed) skips without starting', () => {
  const r = run(['microsoft-365'], { freeMB: 9000, odtPath: ODT, answers: [''] });
  assert.equal(r.result('microsoft-365').Reason, 'low-disk');
  assert.equal(r.kinds('odt').length, 0);
});

T('Office: setup exits 0 but Office is not found afterwards -> verification failed', () => {
  const r = run(['microsoft-365'], { odtPath: ODT, odtRun: { run: [{ code: 0 }] }, answers: [''] });
  assert.equal(r.result('microsoft-365').Status, 'Installed but verification failed');
});

T('Office: setup exit 3010 -> Requires restart; other exit -> Failed and retryable', () => {
  let r = run(['microsoft-365'], { odtPath: ODT, odtRun: { run: [{ code: 3010, effect: { c2r: O365 } }] } });
  assert.equal(r.result('microsoft-365').Status, 'Requires restart');
  r = run(['microsoft-365'], { odtPath: ODT, odtRun: { run: [{ code: 17002 }] }, answers: [''] });
  assert.equal(r.result('microsoft-365').Status, 'Failed');
  assert.equal(r.result('microsoft-365').Retryable, true);
});

// ---------- report and log ----------
T('report: schema 2 with identifiers, environment, preflight, results, summary', () => {
  const r = run(['google-chrome', 'microsoft-365'], {
    c2r: { ProductReleaseIds: 'ProPlus2021Retail', Platform: 'x64', Version: '1' },
    wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  const j = r.report;
  assert.equal(j.schemaVersion, 2);
  assert.match(j.installId, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  assert.equal(j.toolVersion, '2.0.0-dev.2b.1');
  assert.equal(j.registryVersion, '1.1.0');
  assert.equal(j.generatedAt, 'not-recorded');
  assert.deepEqual(j.selected, ['google-chrome', 'microsoft-365']);
  assert.equal(j.profile, null);
  assert.equal(j.computer.name, 'TESTPC');
  assert.match(j.startedAt, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  assert.ok(Array.isArray(j.preflight) && j.preflight.length >= 8);
  assert.deepEqual(j.summary, { total: 2, ok: 1, installed: 1, alreadyInstalled: 0, verificationFailed: 0, failed: 0, skipped: 0, requiresRestart: 0, requiresManualIntervention: 1 });
  for (const x of j.results) {
    for (const k of ['AppId', 'Name', 'Method', 'Status', 'Ok', 'Reason', 'Detail', 'Retryable', 'ExitCode', 'Attempts', 'Verification', 'VersionBefore', 'VersionAfter', 'RestartRequired', 'StartedAt', 'FinishedAt', 'DurationSeconds', 'History']) {
      assert.ok(k in x, x.AppId + ' missing ' + k);
    }
  }
  for (const k of ['Name', 'Status', 'Ok', 'Detail']) assert.ok(k in j.results[0], 'v1 field kept: ' + k);
});

T('report: a single selected app is still a results array (no PowerShell single-item collapse)', () => {
  const r = run(['google-chrome'], { wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } });
  assert.ok(Array.isArray(r.report.results) && Array.isArray(r.report.selected) && Array.isArray(r.report.preflight));
  assert.ok(Array.isArray(r.report.results[0].History));
});

T('report: embeds the generation time given to the generator', () => {
  const r = run(['google-chrome'], { wingetInstall: { 'Google.Chrome': [ok('google-chrome')] } }, { build: { generatedAt: '2026-11-22T10:00:00Z' } });
  assert.equal(r.report.generatedAt, '2026-11-22T10:00:00Z');
});

T('log: records start, context, preflight, commands with hex exit codes, outcomes and finish; no secrets', () => {
  const r = run(['google-chrome'], { env: { PHD_CTX: tokenFor('PHD\\ada', 'S-1-5-21-1-2-3-1001') }, identity: { name: 'PHD\\adm.it', sid: 'S-1-5-21-1-2-3-2002' },
    wingetInstall: { 'Google.Chrome': [{ code: 1603 }] }, answers: [''] });
  assert.match(r.log, /Started\. Install ID [0-9a-f-]{36}\. Tool 2\.0\.0-dev\.2b\.1, registry 1\.1\.0/);
  assert.match(r.log, /Context: mode different-account-elevation; running as PHD\\adm\.it; original user claimed PHD\\ada/);
  assert.match(r.log, /Preflight \[PASS\] windows-build/);
  assert.match(r.log, /winget install --id Google\.Chrome/);
  assert.match(r.log, /winget exit code 1603 \(0x00000643\)/);
  assert.match(r.log, /Google Chrome: Failed \[unknown-exit-code\]/);
  assert.match(r.log, /Finished\. Needing attention: 1/);
  assert.equal(/password|PHD_CTX|eyJ/i.test(r.log), false);
});

T('exit codes: 0 all verified; 1 anything needs attention', () => {
  assert.equal(run(['google-chrome'], { files: [{ path: APP['google-chrome'].exe, version: '1' }] }).status, 0);
  assert.equal(run(['microsoft-365'], { c2r: { ProductReleaseIds: 'x', Platform: 'x64', Version: '' } }).status, 1);
});

T('statuses: Ok is true only for the two verified success statuses', () => {
  const r = run(['google-chrome', 'vlc', 'winrar', 'anydesk', 'hp-support-assistant', 'microsoft-365'], {
    files: [{ path: APP['google-chrome'].exe, version: '1' }],
    c2r: { ProductReleaseIds: 'ProPlus2021Retail', Platform: 'x64', Version: '' },
    wingetInstall: { 'VideoLAN.VLC': [ok('vlc')], 'RARLab.WinRAR': [{ code: 3010 }], 'AnyDesk.AnyDesk': [{ code: 1 }], 'HP.SupportAssistant': [{ code: 0 }] },
    answers: ['']
  });
  const byStatus = {};
  for (const x of r.report.results) byStatus[x.Status] = x.Ok;
  assert.deepEqual(byStatus, {
    'Already installed and verified': true, 'Installed and verified': true, 'Requires restart': false,
    'Failed': false, 'Installed but verification failed': false, 'Requires manual intervention': false
  });
});

// ---------- timeouts (decision 2) ----------
T('timeouts: limits come from the registry and are passed to every run; installs are never killed', () => {
  const ids = ['google-chrome', 'vlc', 'winrar', 'anydesk', 'hp-support-assistant'];
  const plan = {}; for (const id of ids) plan[APP[id].wid] = [ok(id)];
  const r = run(ids, { wingetInstall: plan });
  const want = { 'Google.Chrome': 900, 'VideoLAN.VLC': 900, 'RARLab.WinRAR': 900, 'AnyDesk.AnyDesk': 1200, 'HP.SupportAssistant': 1800 };
  for (const [wid, sec] of Object.entries(want)) {
    const c = r.installCalls(wid)[0].data;
    assert.equal(c.timeoutSec, sec, wid);
    assert.equal(c.kill, false, wid + ' must never be killed');
  }
  const q = r.calls.filter(c => c.kind === 'winget' && c.data.args[0] === '--version')[0].data;
  assert.equal(q.timeoutSec, 60);
  assert.equal(q.kill, true, 'only the read-only version query may be stopped');
});

T('timeouts: Office gets 90 minutes and the ODT download 15', () => {
  const r = run(['microsoft-365'], { wingetInstall: { 'Microsoft.OfficeDeploymentTool': [{ code: 0, effect: { odtPath: ODT } }] }, odtRun: { run: [officeOk] } });
  assert.equal(r.kinds('odt')[0].data.timeoutSec, 5400);
  assert.equal(r.installCalls('Microsoft.OfficeDeploymentTool')[0].data.timeoutSec, 900);
  assert.equal(r.installCalls('Microsoft.OfficeDeploymentTool')[0].data.kill, false);
});

T('timeouts: installer still running after the grace period is left running, reported for manual follow-up, not retried', () => {
  const r = run(['winrar'], { wingetInstall: { 'RARLab.WinRAR': [{ timedOut: true }] }, answers: ['y'] });
  const x = r.result('winrar');
  assert.equal(x.Status, 'Requires manual intervention');
  assert.equal(x.Reason, 'timeout-still-running');
  assert.equal(x.Timeout, 'still-running');
  assert.equal(x.Retryable, false);
  assert.equal(x.Ok, false);
  assert.match(x.Detail, /NOT stopped/);
  assert.equal(r.kinds('wait').length, 1);
  assert.equal(r.kinds('wait')[0].data.sec, 120);
  assert.equal(r.installCalls().length, 1, 'no second install while the first may still be running');
  assert.equal(r.kinds('ask').length, 0);
  assert.equal(r.status, 1);
});

T('timeouts: partial files on disk do not turn a running installer into a success', () => {
  const r = run(['winrar'], { wingetInstall: { 'RARLab.WinRAR': [{ timedOut: true, effectOnTimeout: ok('winrar').effect }] } });
  const x = r.result('winrar');
  assert.equal(x.Status, 'Requires manual intervention');
  assert.match(x.Detail, /Some of it is already on the computer/);
  assert.equal(x.Verification.Found, true);
});

T('timeouts: installer that finishes during the grace period is judged by its real exit code and state', () => {
  let r = run(['vlc'], { wingetInstall: { 'VideoLAN.VLC': [{ timedOut: true, exitsInGrace: 0, graceEffect: ok('vlc').effect }] } });
  assert.equal(r.result('vlc').Status, 'Installed and verified');
  assert.equal(r.result('vlc').Timeout, 'finished-late');
  r = run(['vlc'], { wingetInstall: { 'VideoLAN.VLC': [{ timedOut: true, exitsInGrace: 1603 }] }, answers: [''] });
  assert.equal(r.result('vlc').Status, 'Failed');
  assert.equal(r.result('vlc').Retryable, true);
  assert.equal(r.result('vlc').ExitCode, 1603);
  assert.match(r.log, /finished during the grace period with exit code 1603/);
});

T('timeouts: Office setup still running leaves the configuration in place and is not retried', () => {
  const r = run(['microsoft-365'], { odtPath: ODT, odtRun: { run: [{ timedOut: true }] }, answers: ['y'] });
  const x = r.result('microsoft-365');
  assert.equal(x.Status, 'Requires manual intervention');
  assert.equal(x.Reason, 'timeout-still-running');
  assert.equal(r.kinds('odt').length, 1);
  assert.equal(fs.readdirSync(path.join(r.dataRoot, 'state')).length, 1, 'config kept: setup may still be reading it');
  assert.equal(r.kinds('ask').length, 0);
});

T('timeouts: Office setup that finishes late and installs Office is verified', () => {
  const r = run(['microsoft-365'], { odtPath: ODT, odtRun: { run: [{ timedOut: true, exitsInGrace: 0, graceEffect: { c2r: O365 } }] } });
  assert.equal(r.result('microsoft-365').Status, 'Installed and verified');
  assert.equal(r.result('microsoft-365').Timeout, 'finished-late');
  assert.equal(fs.readdirSync(path.join(r.dataRoot, 'state')).length, 0);
});

T('timeouts: ODT download still running is left running and reported', () => {
  const r = run(['microsoft-365'], { wingetInstall: { 'Microsoft.OfficeDeploymentTool': [{ timedOut: true }] } });
  assert.equal(r.result('microsoft-365').Reason, 'timeout-still-running');
  assert.equal(r.kinds('odt').length, 0);
});

T('timeouts: report records the timeout outcome; summary shows only the reason', () => {
  const r = run(['winrar'], { wingetInstall: { 'RARLab.WinRAR': [{ timedOut: true }] } });
  assert.equal(r.report.results[0].Timeout, 'still-running');
  const f = fs.readdirSync(path.join(r.dataRoot, 'summary'))[0];
  const j = JSON.parse(fs.readFileSync(path.join(r.dataRoot, 'summary', f), 'utf8'));
  assert.equal(j.apps[0].reason, 'timeout-still-running');
});
