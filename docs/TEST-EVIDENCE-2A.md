# Phase 2A evidence: foundation and automated tests

Branch: `phase-2a/foundation` (4 commits on top of `main`)
Date: 22 November 2026

## Environment (read this before the results)

| Item | Value |
|---|---|
| OS | Linux (Ubuntu 24.04) |
| Node | 22.23.5 |
| PowerShell | **7.4.6 on Linux. This is not Windows PowerShell 5.1 and not Windows.** |
| Browser | **None.** jsdom 31.0.1 simulates a browser |
| Windows laptop | **Not used in this phase** |

## Result

`npm test`: **60 tests, 60 pass, 0 fail, 0 skipped** (with PowerShell 7 present).
Without PowerShell 7: 43 pass, 17 **skipped** (shown as skipped, not passed).

## What each suite proves, and what it cannot

| Suite | Tests | Kind | Proves | Cannot prove |
|---|---|---|---|---|
| `registry.test.js` | 7 | Real (pure logic) | Exactly six apps, exact IDs, unique IDs, methods | That the IDs exist in WinGet today |
| `generator.test.js` | 16 | Real (pure logic) | Rejection of empty, non-array, unknown, duplicate, injection-style and prototype-style IDs. ASCII and CRLF. Determinism. **Byte-identical golden installers.** No URLs or secrets in output. No restart or force-close commands | Behaviour on Windows |
| `powershell.test.js` | 8 | Real parse, PS 7 | Every golden installer parses as PowerShell. No PS 7-only syntax | That it runs under Windows PowerShell 5.1 |
| `installer-mock.test.js` | 9 | **MOCKED** | Result classification from fake exit codes (0, already-installed codes, not found, other), real exit code recorded, failure isolation, missing-WinGet skip, log and JSON report fields, Office failure when no Deployment Tool | **Nothing about real WinGet, real UAC, real vendor installers or real Office.** WinGet and the admin block are faked on Linux |
| `ui.test.js` | 6 | **Simulated browser** (jsdom) | Six apps shown, button disabled until selection, counter, summary, Select all and Clear, download builds the right installer and says nothing is installed yet | Layout, appearance, a real download, or any real browser quirk |
| `static.test.js` | 6 | Real (file checks) | Referenced files exist. Only Google Fonts is external. No eval, document.write or innerHTML. No secret patterns. `netlify.toml` publishes only `site/`, has no build command, strict CSP. Publish folder contains only site files | That the CSP works in a real browser |
| `structure.test.js` | 8 | Real + jsdom | `site/js/template.js` in sync with sources. Deep-frozen registry. Sources ASCII and LF. Placeholders replaced. Engine source parses. Installer self-contained. Only one global (`PHD`) added | Anything on Windows |

**None of the above is real Windows validation.** The real Windows 10 and 11 test plan from the Phase 1 assessment (section 6) is still entirely outstanding.

## Refactoring contract: generated installers unchanged

Golden installers were generated from the **original** `app.js` before any refactoring and committed first. After splitting `app.js` into registry, template, generator and UI, every golden installer is reproduced **byte for byte**.

| Selection | SHA-256 of generated installer |
|---|---|
| all-six | `8b58e12c88aa0df553918aa5a02b4823635cb935e8863e71c24fd345557a4390` |
| chrome-only | `45793d5da4e550f090c161a669ae461549a87c46368750a8a9beaf35a1d0428d` |
| office-only | `90e496b8919d8dfbfeda6b35a4626586278281fb614bba5544bae6204cd604cd` |
| vlc-winrar | `28536f5467751182ea487682a62d0bb272220172a03bb317db0f72e012548a5d` |
| reverse-order | `1b44f8217b5444eb9ba014e7e1b98d6ed4b8ef334b3ba03687d3cce4597f637f` |
| anydesk-hp | `dbd5aa87a1b042b4862709c68d8197d40f50e304d85963e69043ff481bc5f2d8` |

Source file hashes at the end of 2A (useful as a baseline for the later signing work):

| File | SHA-256 |
|---|---|
| `installer/engine.ps1` | `d72d1364c7d609aa4ce7d8d63a53f1e6f373cc7c14edfc495e3d87f4b4033664` |
| `installer/header.cmd` | `50721ffd87aa9b3015600510831edd55668552fd2b071d23fd1ba539ce4b54d4` |

## Mutation checks (are the tests real?)

Each change was made on purpose, the suite was run, then the change was reverted. "Caught" means at least one test failed.

| Deliberate fault | Failing tests | Caught |
|---|---|---|
| AnyDesk package ID altered | 3 | Yes |
| Duplicate-ID check removed | 1 | Yes |
| "Not found" exit code altered | 3 | Yes |
| `Restart-Computer` added to the engine | 2 | Yes |
| Non-ASCII character in the template | 21 | Yes |
| Per-app error isolation broken | 1 | Yes |
| Download message changed to claim success | 1 | Yes |
| Unknown ID accepted instead of rejected | 3 | Yes |
| Download button never disabled | 3 | Yes |
| `engine.ps1` edited without re-inlining | 1 | Yes |
| Registry entries left unfrozen | 2 | Yes |

The first nine ran against the original single-file layout, before the refactor. The last two ran after it.

## Defects found in my own work and fixed during 2A

- The test helper had a sandbox-specific PowerShell path hard-coded as a fallback, so "no PowerShell" runs silently found it. Removed. Missing PowerShell now produces visible skips (17).
- The jsdom resource-loader API used in my first UI test no longer exists in jsdom 31. Rewritten against the current interceptor API.
- Registry entries were not frozen (only the outer array was). Now deeply frozen, with a test.

## Exit criteria for Phase 2A

| Criterion | Met |
|---|---|
| Decisions D1 to D8 documented | Yes (`docs/DECISIONS.md`) |
| Material one-file design decisions presented | Yes (`docs/DESIGN-DECISIONS-FOR-APPROVAL.md`) |
| Tests written before refactoring, against current behaviour | Yes |
| Refactor without behaviour change (golden proof) | Yes |
| Template separated from registry, no build step, still self-contained | Yes |
| netlify.toml, .gitignore, README | Yes |
| No production deployment, no push, no merge to `main` | Yes |
| No new application IDs added | Yes |
| Real-device validation | **No. Not part of 2A. Still outstanding** |

## Not proven and not claimed

- Behaviour on Windows 10 or 11, under Windows PowerShell 5.1, with real WinGet, real UAC, real Office.
- WinGet exit-code classification on your WinGet version.
- Office product ID `O365ProPlusRetail` and Office Deployment Tool acquisition.
- Appearance and download behaviour in a real browser. CSP behaviour in a real browser.
- Any security property of the downloaded file against a malicious website, beyond input validation.
