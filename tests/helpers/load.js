'use strict';
// Single place tests load the generator from. If the module layout changes,
// update this file only; the tests themselves must not change.
const path = require('path');
module.exports = function load() {
  return require(path.join(__dirname, '..', '..', 'site', 'js', 'generator.js'));
};
