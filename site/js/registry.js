/*
 * PHD Onboarding Tool - trusted application registry (data only).
 *
 * This file is the single source of truth for which applications the tool can
 * install. The generator accepts only IDs found here. Nothing typed on the page
 * can add or change an entry.
 *
 * To change an app or an Office setting, edit this file and review the change.
 */
(function (root) {
  'use strict';

  function deepFreeze(o) {
    Object.getOwnPropertyNames(o).forEach(function (k) {
      var v = o[k];
      if (v && typeof v === 'object') { deepFreeze(v); }
    });
    return Object.freeze(o);
  }

  // ---- Build metadata (embedded in every installer, log and report) ---------
  // buildChannel stays 'unsigned-development' until a signed release process
  // exists (decision M1c). The installer shows this on screen and in its report.
  var META = deepFreeze({
    toolVersion: '2.0.0-dev.2b.1',
    registryVersion: '1.1.0',
    buildChannel: 'unsigned-development'
  });

  // ---- Log access policy (decision 1) ----------------------------------------
  // The full logs are readable by SYSTEM and Administrators only. readerSids may
  // name extra principals (for example an IT provisioning group) that get read
  // access. Empty means nobody extra. Use SIDs, never names.
  var LOG_POLICY = deepFreeze({
    readerSids: []
  });

  // ---- Office settings (Microsoft 365 Apps for enterprise) -------------------
  // These end up in the Office Deployment Tool configuration written at install
  // time. Product ID O365ProPlusRetail = Microsoft 365 Apps for enterprise.
  // It has not been tested on a clean laptop yet. Change it here if PHD's
  // licence uses a different product.
  var OFFICE = deepFreeze({
    productId: 'O365ProPlusRetail',
    edition: '64',
    channel: 'Current',
    language: 'MatchOS',
    showSetupWindow: true
  });

  // ---- Trusted registry: the only apps this tool can ever install ------------
  // verify.displayNameRegex : matched against HKLM Uninstall DisplayName.
  // verify.files            : executables to look for. {PF} = 64-bit Program
  //                           Files, {PF86} = Program Files (x86).
  // minFreeMB               : free space on the system drive needed to start.
  // timeoutMinutes          : how long the installer may run before the tool stops
  //                           waiting. The tool NEVER terminates an installer: it
  //                           checks the real state and reports it (decision 2).
  // The verify values are PLANNED values. They have not been confirmed on a
  // real laptop yet; tools/Get-InstallState.ps1 is how they get confirmed.
  var REGISTRY = deepFreeze([
    { id: 'google-chrome',  name: 'Google Chrome',        publisher: 'Google',
      desc: 'Web browser.',
      method: 'winget', wingetId: 'Google.Chrome', tile: 'Ch', hue: '#1a73e8',
      verify: { displayNameRegex: '^Google Chrome$',
                files: ['{PF}\\Google\\Chrome\\Application\\chrome.exe', '{PF86}\\Google\\Chrome\\Application\\chrome.exe'] },
      minFreeMB: 1024, timeoutMinutes: 15 },
    { id: 'microsoft-365',  name: 'Microsoft 365 Apps',   publisher: 'Microsoft',
      desc: 'Word, Excel, PowerPoint, Outlook and the other desktop apps. Staff sign in with their work account to activate.',
      method: 'office', tile: '365', hue: '#d83b01',
      minFreeMB: 10240, timeoutMinutes: 90 },
    { id: 'vlc',            name: 'VLC Media Player',     publisher: 'VideoLAN',
      desc: 'Plays almost any video or audio file.',
      method: 'winget', wingetId: 'VideoLAN.VLC', tile: 'VLC', hue: '#e8710a',
      verify: { displayNameRegex: '^VLC media player$',
                files: ['{PF}\\VideoLAN\\VLC\\vlc.exe', '{PF86}\\VideoLAN\\VLC\\vlc.exe'] },
      minFreeMB: 1024, timeoutMinutes: 15 },
    { id: 'winrar',         name: 'WinRAR',               publisher: 'RARLAB',
      desc: 'Opens and creates RAR and ZIP archives.',
      method: 'winget', wingetId: 'RARLab.WinRAR', tile: 'WR', hue: '#7b2d8e',
      verify: { displayNameRegex: '^WinRAR( [0-9.]+)?( \\((32|64)-bit\\))?$',
                files: ['{PF}\\WinRAR\\WinRAR.exe', '{PF86}\\WinRAR\\WinRAR.exe'] },
      minFreeMB: 1024, timeoutMinutes: 15 },
    { id: 'anydesk',        name: 'AnyDesk',              publisher: 'AnyDesk',
      desc: 'Remote desktop access for IT support.',
      method: 'winget', wingetId: 'AnyDesk.AnyDesk', tile: 'AD', hue: '#d32f2f',
      verify: { displayNameRegex: '^AnyDesk$',
                files: ['{PF86}\\AnyDesk\\AnyDesk.exe', '{PF}\\AnyDesk\\AnyDesk.exe'] },
      minFreeMB: 1024, timeoutMinutes: 20 },
    { id: 'hp-support-assistant', name: 'HP Support Assistant', publisher: 'HP',
      desc: 'HP driver updates and diagnostics for HP laptops.',
      method: 'winget', wingetId: 'HP.SupportAssistant', tile: 'HP', hue: '#0369a1',
      verify: { displayNameRegex: '^HP Support Assistant$', files: [] },
      minFreeMB: 1024, timeoutMinutes: 30 }
  ]);

  var api = { REGISTRY: REGISTRY, OFFICE: OFFICE, META: META, LOG_POLICY: LOG_POLICY, FILE_NAME: 'PHD-Installer.cmd' };
  var ns = root.PHD = root.PHD || {};
  ns.registry = api;
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
