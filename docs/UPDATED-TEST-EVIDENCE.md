# Updated Test Evidence (Phase 2B after the owner review rounds)

**Read this first.** Every test below ran on **Linux**, with **PowerShell 7.4.6**, **Node 22**, and **jsdom 31.0.1** as a simulated browser. None ran on Windows or on Windows PowerShell 5.1. Tests marked `MOCKED` replace every function that touches Windows (`Probe-*`) with a fake. A pass proves the installer's *decision logic*. It does **not** prove that UAC, WinGet, the registry, file ACLs, Office or the mutex behave this way on a real laptop. Real-device validation has not been done; see `docs/REAL-DEVICE-TEST-PLAN.md`.

## Result (build 2.0.0-dev.2b.1, after the owner review rounds and the design-rule tests)

| Run | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| `npm test` with PowerShell 7 | 145 | 145 | 0 | 0 |
| `npm test` with PowerShell **not** available | 145 | 69 | 0 | **76** (reported as skipped, not passed) |
| Engine mutation check (re-run this round) | 25 mutations | **25 caught** | 0 survived | - |

Phase 2A ended at 60 tests; the 2B milestone at 112; the owner review round added 15 (timeouts, restricted logs, sanitised summary, log-reader SIDs, registry and generator checks) for 127; the design-rule round adds 18 (profile validation, registry integrity, signing-design assumptions) for **145**. No existing test changed, no golden hash changed, and `installer/` and `site/` were not modified by the design-rule round.

Mutation run note: the full run caught 23 of 25. One survivor was a weak test (the sanitised-summary check could not see a leaked host name); it now asserts an exact allow-list of keys and the mutation is caught. One mutation pattern had become ambiguous and was corrected. Those two were then re-run and caught. Honest accounting: the fix to the test came **after** the mutation exposed the gap.

## What each suite covers

| File | Kind | What it proves |
|---|---|---|
| `installer-2b.test.js` (53) | MOCKED scenarios | Statuses and verification; D5 (no `winget install` for a verified app); D4 (Office never changed); retry rules and limits; no usable WinGet; WinGet fallback across candidates; elevation request and token; declined UAC; elevation-loop guard; the three context modes; forged token is harmless; mutex ordering and refusal; log-folder protection call and abort; preflight pass/warn/fail; low disk; report schema 2; log contents; exit codes |
| `concurrency-and-units.test.js` (2) | MOCKED logic + **real probe code** | Token and mode functions (19 checks). The installer's own `Probe-AcquireMutex` run by two real processes: second is refused, succeeds after release, abandoned lock is reusable. **Linux .NET, not Windows** |
| `generator.test.js`, `registry.test.js`, `ui.test.js` | Pure JavaScript / jsdom | Registry 1.1 fields, anchored detection patterns, strict `generatedAt`, generated app lines, golden output, the page embeds a real download timestamp |
| `design-rules.test.js` (18) | Design-rule, text-level | Profile rules P1 to P6 against `docs/design/profiles.example.json` with hostile negative cases; every profile expansion is a valid selection for the unchanged generator (P7); no package or name of any pending candidate exists in shipped code; registry integrity (only `winget`/`office`, `wingetId` rules); signing assumptions that can be checked as text: engine and starter contain no code-download mechanism, the engine never runs text with `Invoke-Expression`, the selection is the only varying part of a build, the starter is identical for every selection and short, hostile selection IDs are rejected by lookup, ASCII and CRLF output, engine within the ~200 KB budget, byte-identical rebuilds. **The profile validator exists only in the test file. It is not shipped and is not Phase 2C implementation. Signing verification itself is untested because it is not built** |
| `tools.test.js` (3) | Static | The two real-device diagnostic scripts are ASCII, parse, and contain no install/remove/registry-write commands. **Not run on Windows** |
| `powershell.test.js`, `structure.test.js`, `static.test.js` | Parse / structure | Generated installers parse; template in sync; publish folder contents |

## Golden installers

Phase 2B and its review round changed what laptops receive, deliberately. The goldens were regenerated with `npm run golden`; earlier hashes are retired. Current:

| Selection | SHA-256 |
|---|---|
| all-six | `0ec0f71058013d9bb6e00085aa67b1e93d128b3443f7cbb5762bbcae10c4094b` |
| chrome-only | `bab030317f59650e5e97eb0025de710ef9c8af9fa7fb7c4d92b360b4d55c8a0f` |
| office-only | `350258193b881382fada330c1a35ba045f04e4482c8907fd5840b1f283675e32` |
| vlc-winrar | `02a76daa88cb9fcc1db6066db055dcc1aab06c0ecd9cce9591fed42a5f2d7dd5` |
| reverse-order | `6964874225d180232413ce6f1fbdec3c462beccc465d671738d1979f3cd09493` |
| anydesk-hp | `33145cd7ed6da2b92cc97e9490a4c42735d398e0ba9b591623b12fec15694603` |

## Mutation check (25 of 25 caught)

Each mutation breaks one rule in the engine on purpose; the tests must then fail.

Milestone set (19): D5 install anyway; exit 0 as success; retry of not-found; retry reinstalls everything; no round limit; D4 overwrite other Office; lock ignored; elevation loop guard removed; restart counted as success; token validation removed; minimum Windows build ignored; disk check ignored; restart code 3010 missed; only first WinGet candidate tried; any Office treated as target; log-folder failure ignored; Office XML left behind; build channel hidden in report; full logs readable by Users.

Review round (6 more): installer killed on timeout; configured time limit ignored; no state check before offering a retry; still-running installer retried; summary leaks the computer name; Office configuration deleted while setup still runs.

This shows the tests guard those rules. It does not show the rules are right for Windows.

## Not proven (needs a real Windows 10/11 device)

| Area | Why the tests cannot show it |
|---|---|
| UAC with separate admin credentials, and the quoting of the elevation command | Fake `Probe-Elevate` |
| Whether the token argument reaches the elevated process | Fake |
| Exit codes and output capture of `Start-Process -PassThru` with redirected output (timeouts) | Fakes; PowerShell 7 on Linux only |
| Standard-user access to the `summary` file and denial for logs (traverse rule) | ACL calls are faked |
| Real installer durations versus the 15/20/30/90 minute limits | No real installs |
| Whether WinGet exists, registers and runs for the elevated admin account (the M3a question) | Fake candidates |
| Exit codes WinGet really returns | Table from third-party copy of Microsoft's list; the Microsoft page was not reachable |
| Detection paths and uninstall names for the six apps | Planned values, not observed |
| Office: ODT package ID and install location, product ID, activation | Fake |
| ACL, owner and link refusal on `C:\ProgramData\PHD Onboarding` | .NET security classes do not run on Linux |
| `Global\` mutex on Windows, and whether a standard user can squat it | Linux .NET only |
| Windows PowerShell 5.1 specifics | Tests use PowerShell 7 |
| Antivirus, SmartScreen, AppLocker, Constrained Language Mode | No Windows |
| Browser download and the Content-Security-Policy | jsdom only; nothing deployed |
