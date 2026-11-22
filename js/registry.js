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
  var REGISTRY = deepFreeze([
    { id: 'google-chrome',  name: 'Google Chrome',        publisher: 'Google',
      desc: 'Web browser.',
      method: 'winget', wingetId: 'Google.Chrome', tile: 'Ch', hue: '#1a73e8' },
    { id: 'microsoft-365',  name: 'Microsoft 365 Apps',   publisher: 'Microsoft',
      desc: 'Word, Excel, PowerPoint, Outlook and the other desktop apps. Staff sign in with their work account to activate.',
      method: 'office', tile: '365', hue: '#d83b01' },
    { id: 'vlc',            name: 'VLC Media Player',     publisher: 'VideoLAN',
      desc: 'Plays almost any video or audio file.',
      method: 'winget', wingetId: 'VideoLAN.VLC', tile: 'VLC', hue: '#e8710a' },
    { id: 'winrar',         name: 'WinRAR',               publisher: 'RARLAB',
      desc: 'Opens and creates RAR and ZIP archives.',
      method: 'winget', wingetId: 'RARLab.WinRAR', tile: 'WR', hue: '#7b2d8e' },
    { id: 'anydesk',        name: 'AnyDesk',              publisher: 'AnyDesk',
      desc: 'Remote desktop access for IT support.',
      method: 'winget', wingetId: 'AnyDesk.AnyDesk', tile: 'AD', hue: '#d32f2f' },
    { id: 'hp-support-assistant', name: 'HP Support Assistant', publisher: 'HP',
      desc: 'HP driver updates and diagnostics for HP laptops.',
      method: 'winget', wingetId: 'HP.SupportAssistant', tile: 'HP', hue: '#0369a1' }
  ]);

  var api = { REGISTRY: REGISTRY, OFFICE: OFFICE, FILE_NAME: 'PHD-Installer.cmd' };
  var ns = root.PHD = root.PHD || {};
  ns.registry = api;
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
