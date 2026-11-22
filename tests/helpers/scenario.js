'use strict';
// Runs a generated installer through tests/helpers/mock-run.ps1 with a JSON scenario.
// EVERYTHING produced here is MOCKED: Probe-* functions are fakes on Linux PowerShell 7.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const pwsh = require('./pwsh.js').find();
const api = require('./load.js')();

const W = 'C:\\mock\\winget.exe';
const PF = 'C:\\Program Files';
const PF86 = 'C:\\Program Files (x86)';
const APP = {
  'google-chrome': { wid: 'Google.Chrome', name: 'Google Chrome', exe: PF + '\\Google\\Chrome\\Application\\chrome.exe', reg: 'Google Chrome' },
  vlc: { wid: 'VideoLAN.VLC', name: 'VLC Media Player', exe: PF + '\\VideoLAN\\VLC\\vlc.exe', reg: 'VLC media player' },
  winrar: { wid: 'RARLab.WinRAR', name: 'WinRAR', exe: PF + '\\WinRAR\\WinRAR.exe', reg: 'WinRAR 7.01 (64-bit)' },
  anydesk: { wid: 'AnyDesk.AnyDesk', name: 'AnyDesk', exe: PF86 + '\\AnyDesk\\AnyDesk.exe', reg: 'AnyDesk' },
  'hp-support-assistant': { wid: 'HP.SupportAssistant', name: 'HP Support Assistant', exe: null, reg: 'HP Support Assistant' }
};
const ok = (id, version) => ({ code: 0, effect: APP[id].exe
  ? { files: [{ path: APP[id].exe, version: version || '1.0' }] }
  : { uninstall: [{ DisplayName: APP[id].reg, DisplayVersion: version || '1.0' }] } });

function run(ids, scenario, opts) {
  opts = opts || {};
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phd-mock-'));
  const cmd = path.join(dir, 'PHD-Installer.cmd');
  fs.writeFileSync(cmd, api.buildInstaller(ids, opts.build), 'latin1');
  const sc = Object.assign({
    dataRoot: path.join(dir, 'PHD Onboarding'),
    wingetCandidates: [W], wingetWorks: { [W]: 'v1.9.25200' }
  }, scenario || {});
  const scFile = path.join(dir, 'scenario.json');
  fs.writeFileSync(scFile, JSON.stringify(sc));
  const r = spawnSync(pwsh.path, ['-NoProfile', '-File', path.join(__dirname, 'mock-run.ps1'), cmd, scFile], { encoding: 'utf8' });
  const logDir = path.join(sc.dataRoot, 'logs');
  const files = fs.existsSync(logDir) ? fs.readdirSync(logDir) : [];
  const rep = files.find(f => f.startsWith('report-'));
  const log = files.find(f => f.startsWith('install-'));
  const callsFile = scFile + '.calls.jsonl';
  const calls = fs.existsSync(callsFile)
    ? fs.readFileSync(callsFile, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  const res = {
    dir, dataRoot: sc.dataRoot, status: r.status, out: r.stdout + r.stderr, calls,
    report: rep ? JSON.parse(fs.readFileSync(path.join(logDir, rep), 'utf8')) : null,
    reportText: rep ? fs.readFileSync(path.join(logDir, rep), 'utf8') : null,
    log: log ? fs.readFileSync(path.join(logDir, log), 'utf8') : null
  };
  res.result = id => res.report.results.find(x => x.AppId === id);
  res.installCalls = id => calls.filter(c => c.kind === 'winget' && c.data.args[0] === 'install' && (!id || c.data.args[2] === id));
  res.kinds = k => calls.filter(c => c.kind === k);
  return res;
}
module.exports = { run, pwsh, api, APP, ok, W, PF, PF86 };
