'use strict';
// Regenerates tests/golden/*.cmd and golden-hashes.json from the CURRENT generator.
// Run this only when an installer change is intentional and reviewed.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const api = require('../tests/helpers/load.js')();
const sels = require('../tests/helpers/selections.js');
const dir = path.join(__dirname, '..', 'tests', 'golden');
const hashes = {};
for (const [name, ids] of Object.entries(sels)) {
  const text = api.buildInstaller(ids);
  fs.writeFileSync(path.join(dir, name + '.cmd'), text, 'latin1');
  hashes[name] = crypto.createHash('sha256').update(Buffer.from(text, 'latin1')).digest('hex');
}
fs.writeFileSync(path.join(dir, 'golden-hashes.json'), JSON.stringify(hashes, null, 2) + '\n');
console.log(hashes);
