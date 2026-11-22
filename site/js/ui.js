/*
 * PHD Onboarding Tool - page behaviour (selection, summary, download).
 * Contains no application data and no installer text. It only calls the
 * generator with registry IDs.
 */
(function (root) {
  'use strict';
  if (typeof document === 'undefined') { return; }
  var gen = root.PHD.generator;
  var REGISTRY = gen.REGISTRY;
  var FILE_NAME = gen.FILE_NAME;
  var buildInstaller = gen.buildInstaller;

  var selected = {};
  var listEl = document.getElementById('app-list');
  var summaryEl = document.getElementById('summary-list');
  var countEl = document.getElementById('count');
  var buildBtn = document.getElementById('build');
  var statusEl = document.getElementById('status');
  var fileNameEl = document.getElementById('file-name');
  fileNameEl.textContent = FILE_NAME;

  function selectedIds() {
    return REGISTRY.filter(function (a) { return selected[a.id]; }).map(function (a) { return a.id; });
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined) { n.textContent = text; }
    return n;
  }

  function renderList() {
    REGISTRY.forEach(function (app) {
      var row = el('label', 'app');
      row.setAttribute('data-id', app.id);
      var cb = el('input');
      cb.type = 'checkbox';
      cb.className = 'app-check';
      cb.id = 'cb-' + app.id;
      cb.addEventListener('change', function () {
        selected[app.id] = cb.checked;
        update();
      });
      var tile = el('span', 'tile', app.tile);
      tile.style.setProperty('--hue', app.hue);
      tile.setAttribute('aria-hidden', 'true');
      var text = el('span', 'app-text');
      text.appendChild(el('span', 'app-name', app.name));
      text.appendChild(el('span', 'app-desc', app.desc));
      var pub = el('span', 'app-pub', app.publisher);
      row.appendChild(cb);
      row.appendChild(tile);
      row.appendChild(text);
      row.appendChild(pub);
      listEl.appendChild(row);
    });
  }

  function update() {
    var ids = selectedIds();
    Array.prototype.forEach.call(listEl.children, function (row) {
      var id = row.getAttribute('data-id');
      row.classList.toggle('is-on', !!selected[id]);
    });
    countEl.textContent = ids.length === 0 ? 'Nothing selected' :
      ids.length + (ids.length === 1 ? ' application' : ' applications');
    summaryEl.textContent = '';
    if (ids.length === 0) {
      summaryEl.appendChild(el('li', 'empty', 'Tick at least one application to build your installer.'));
    } else {
      REGISTRY.filter(function (a) { return selected[a.id]; }).forEach(function (a) {
        summaryEl.appendChild(el('li', '', a.name));
      });
    }
    buildBtn.disabled = ids.length === 0;
    statusEl.textContent = '';
  }

  function setAll(on) {
    REGISTRY.forEach(function (a) {
      selected[a.id] = on;
      document.getElementById('cb-' + a.id).checked = on;
    });
    update();
  }

  document.getElementById('select-all').addEventListener('click', function () { setAll(true); });
  document.getElementById('clear-all').addEventListener('click', function () { setAll(false); });

  buildBtn.addEventListener('click', function () {
    var ids = selectedIds();
    try {
      var text = buildInstaller(ids, { generatedAt: new Date().toISOString() });
      var blob = new Blob([text], { type: 'application/octet-stream' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = FILE_NAME;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      statusEl.textContent = 'Downloaded ' + FILE_NAME + ' with ' + ids.length +
        (ids.length === 1 ? ' application.' : ' applications.') +
        ' Nothing is installed yet. Run the file on the laptop.';
    } catch (e) {
      statusEl.textContent = 'Could not build the installer: ' + e.message;
    }
  });

  renderList();
  update();
})(window);
