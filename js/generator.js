/*
 * PHD Onboarding Tool - installer generator.
 *
 * Builds the self-contained PHD-Installer.cmd text from registry IDs. It accepts
 * only IDs that exist in the trusted registry and writes only registry values
 * into the file. No page input is ever copied into the output.
 */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var ns = root.PHD = root.PHD || {};
  var registry = isNode ? require('./registry.js') : ns.registry;
  var template = isNode ? require('./template.js') : ns.template;
  var REGISTRY = registry.REGISTRY;
  var OFFICE = registry.OFFICE;

  function psQuote(s) { return "'" + String(s).replace(/'/g, "''") + "'"; }

  function resolveSelection(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
      throw new Error('Select at least one application.');
    }
    var seen = {};
    return ids.map(function (id) {
      var app = REGISTRY.filter(function (a) { return a.id === id; })[0];
      if (!app) { throw new Error('Unknown application: ' + String(id)); }
      if (seen[id]) { throw new Error('Duplicate application: ' + id); }
      seen[id] = true;
      return app;
    });
  }

  function buildInstaller(ids) {
    var apps = resolveSelection(ids);
    var appLines = apps.map(function (a) {
      if (a.method === 'winget') {
        return '  @{ Name = ' + psQuote(a.name) + '; Method = \'winget\'; Id = ' + psQuote(a.wingetId) + ' }';
      }
      return '  @{ Name = ' + psQuote(a.name) + '; Method = \'office\' }';
    }).join(',\r\n');

    var body = template.ENGINE
      .replace('/*APPS*/', function () { return appLines; })
      .replace('/*OFFICE_PRODUCT*/', function () { return psQuote(OFFICE.productId); })
      .replace('/*OFFICE_EDITION*/', function () { return psQuote(OFFICE.edition); })
      .replace('/*OFFICE_CHANNEL*/', function () { return psQuote(OFFICE.channel); })
      .replace('/*OFFICE_LANGUAGE*/', function () { return psQuote(OFFICE.language); })
      .replace('/*OFFICE_DISPLAY*/', function () { return psQuote(OFFICE.showSetupWindow ? 'Full' : 'None'); });

    var text = template.HEADER_LINES.join('\r\n') + '\r\n' + body.replace(/\r?\n/g, '\r\n');
    if (/[^\x09\x0A\x0D\x20-\x7E]/.test(text)) {
      throw new Error('Installer contains a non-ASCII character.');
    }
    return text;
  }

  var api = {
    REGISTRY: REGISTRY, OFFICE: OFFICE, FILE_NAME: registry.FILE_NAME,
    resolveSelection: resolveSelection, buildInstaller: buildInstaller
  };
  ns.generator = api;
  if (isNode) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
