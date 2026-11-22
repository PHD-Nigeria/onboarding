# Phase 2B Test Evidence

**Read this first.** Every test below ran on **Linux**, with **PowerShell 7.4.6**, **Node 22**, and **jsdom 31.0.1** as a simulated browser. None ran on Windows or on Windows PowerShell 5.1. Tests marked `MOCKED` replace every function that touches Windows (`Probe-*`) with a fake. A pass proves the installer's *decision logic*. It does **not** prove that UAC, WinGet, the registry, file ACLs, Office or the mutex behave this way on a real laptop. Real-device validation has not been done; see `docs/REAL-DEVICE-TEST-PLAN.md`.

## Result

| Run | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| `npm test` with PowerShell 7 | 112 | 112 | 0 | 0 |
| `npm test` with PowerShell **not** available | 112 | 48 | 0 | **64** (reported as skipped, not passed) |
| Engine mutation check (`node tools/mutation-check.js`) | 19 mutations | **19 caught** | 0 survived | - |

Phase 2A ended at 60 tests. Phase 2B adds 52.

## What each suite covers

| File | Kind | What it proves |
|---|---|---|
| `installer-2b.test.js` (53) | MOCKED scenarios | Statuses and verification; D5 (no `winget install` for a verified app); D4 (Office never changed); retry rules and limits; no usable WinGet; WinGet fallback across candidates; elevation request and token; declined UAC; elevation-loop guard; the three context modes; forged token is harmless; mutex ordering and refusal; log-folder protection call and abort; preflight pass/warn/fail; low disk; report schema 2; log contents; exit codes |
| `concurrency-and-units.test.js` (2) | MOCKED logic + **real probe code** | Token and mode functions (19 checks). The installer's own `Probe-AcquireMutex` run by two real processes: second is refused, succeeds after release, abandoned lock is reusable. **Linux .NET, not Windows** |
| `generator.test.js`, `registry.test.js`, `ui.test.js` | Pure JavaScript / jsdom | Registry 1.1 fields, anchored detection patterns, strict `generatedAt`, generated app lines, golden output, the page embeds a real download timestamp |
| `tools.test.js` (3) | Static | The two real-device diagnostic scripts are ASCII, parse, and contain no install/remove/registry-write commands. **Not run on Windows** |
| `powershell.test.js`, `structure.test.js`, `static.test.js` | Parse / structure | Generated installers parse; template in sync; publish folder contents |

## Golden installers

Phase 2B changed what laptops receive, deliberately (new header line, new engine, new app fields). All six golden installers were regenerated with `npm run golden` and their hashes changed. The 2A hashes are retired.

| Selection | New SHA-256 |
|---|---|
| all-six | `58582b88dd4cc4bdcb765e9735ad0e7941e3462692f4da4fc1e18e502493c45b` |
| chrome-only | `60c07558d71819d8f82b350f5600df9a523d7489458ce6e261bae9ecce52fa2a` |
| office-only | `d517871c4bf43fb9490ae33679b28ad5c9f414b4b67d6b6dda562e8388ff168f` |
| vlc-winrar | `033fb4796f51cf18d8a143f8688a786594290d2063a4c0c9d93d3a115ea6e0f3` |
| reverse-order | `a30b019c711113e9cc33fb732b026a22f9b4f731b3030d56af2a25cd997d98ed` |
| anydesk-hp | `29169dc713db6d9ca371c0be943e6b79951d2ee28588a1bf7030d689684fa1c7` |

## Mutation check (19 of 19 caught)

Each mutation breaks one rule in the engine on purpose; the tests must then fail. All did.

D5 install anyway, exit 0 as success, retry of not-found, retry reinstalls everything, no round limit, D4 overwrite other Office, lock ignored, elevation loop guard removed, restart counted as success, token validation removed, log folder readable by Everyone, minimum Windows build ignored, disk check ignored, restart code 3010 missed, only first WinGet candidate tried, any Office treated as target, log-folder failure ignored, Office XML left behind, build channel hidden in report.

This shows the tests guard those rules. It does not show the rules are right for Windows.

## Not proven (needs a real Windows 10/11 device)

| Area | Why the tests cannot show it |
|---|---|
| UAC with separate admin credentials, and the quoting of the elevation command | Fake `Probe-Elevate` |
| Whether the token argument reaches the elevated process | Fake |
| Whether WinGet exists, registers and runs for the elevated admin account (the M3a question) | Fake candidates |
| Exit codes WinGet really returns | Table from third-party copy of Microsoft's list; the Microsoft page was not reachable |
| Detection paths and uninstall names for the six apps | Planned values, not observed |
| Office: ODT package ID and install location, product ID, activation | Fake |
| ACL, owner and link refusal on `C:\ProgramData\PHD Onboarding` | .NET security classes do not run on Linux |
| `Global\` mutex on Windows, and whether a standard user can squat it | Linux .NET only |
| Windows PowerShell 5.1 specifics | Tests use PowerShell 7 |
| Antivirus, SmartScreen, AppLocker, Constrained Language Mode | No Windows |
| Browser download and the Content-Security-Policy | jsdom only; nothing deployed |
