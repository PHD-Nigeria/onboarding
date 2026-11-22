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

  var META = registry.META;
  var ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;

  function appLine(a) {
    var parts = ['AppId = ' + psQuote(a.id), 'Name = ' + psQuote(a.name), 'Method = ' + psQuote(a.method)];
    if (a.method === 'winget') {
      parts.push('WingetId = ' + psQuote(a.wingetId));
      parts.push('VerifyRegex = ' + psQuote(a.verify.displayNameRegex));
      parts.push('VerifyFiles = @(' + a.verify.files.map(psQuote).join(', ') + ')');
    }
    parts.push('MinFreeMB = ' + Number(a.minFreeMB));
    return '  @{ ' + parts.join('; ') + ' }';
  }

  // opts.generatedAt: ISO-8601 UTC timestamp to embed (the page passes the
  // current time). If omitted, the text 'not-recorded' is embedded so that the
  // same selection always produces the same bytes (used by the tests).
  function buildInstaller(ids, opts) {
    var apps = resolveSelection(ids);
    var generatedAt = 'not-recorded';
    if (opts && opts.generatedAt !== undefined) {
      if (typeof opts.generatedAt !== 'string' || !ISO_UTC.test(opts.generatedAt)) {
        throw new Error('generatedAt must be an ISO-8601 UTC timestamp.');
      }
      generatedAt = opts.generatedAt;
    }
    var appLines = apps.map(appLine).join(',\r\n');

    var body = template.ENGINE
      .replace('/*APPS*/', function () { return appLines; })
      .replace('/*TOOL_VERSION*/', function () { return psQuote(META.toolVersion); })
      .replace('/*REGISTRY_VERSION*/', function () { return psQuote(META.registryVersion); })
      .replace('/*BUILD_CHANNEL*/', function () { return psQuote(META.buildChannel); })
      .replace('/*GENERATED_AT*/', function () { return psQuote(generatedAt); })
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
    REGISTRY: REGISTRY, OFFICE: OFFICE, META: META, FILE_NAME: registry.FILE_NAME,
    resolveSelection: resolveSelection, buildInstaller: buildInstaller
  };
  ns.generator = api;
  if (isNode) { module.exports = api; }
})(typeof window !== 'undefined' ? window : globalThis);
