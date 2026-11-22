'use strict';
// Finds PowerShell 7 for syntax checks and MOCKED runs. Returns null if absent.
// These are NOT Windows PowerShell 5.1 and NOT Windows. See docs/test-evidence.
const { spawnSync } = require('child_process');
function find() {
  const candidates = [process.env.PWSH_PATH, 'pwsh', '/tmp/claude-0/pwsh/pwsh'].filter(Boolean);
  for (const c of candidates) {
    const r = spawnSync(c, ['-NoProfile', '-Command', '$PSVersionTable.PSVersion.ToString()'], { encoding: 'utf8' });
    if (r.status === 0) return { path: c, version: r.stdout.trim() };
  }
  return null;
}
module.exports = { find };
