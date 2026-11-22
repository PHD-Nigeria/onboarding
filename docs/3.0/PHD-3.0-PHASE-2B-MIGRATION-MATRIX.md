# PHD Installer 3.0: Phase 2B Migration Matrix

**Status: DESIGN ONLY, PROPOSED.** Nothing in Phase 2B is changed, moved or removed. Treatments: **Reuse** (kept as is, possibly as reference or as a conformance source), **Adapt** (same behaviour, new implementation or data shape), **Replace** (superseded by a different mechanism), **Retire** (no longer needed in 3.0, only after approval).

**Evidence caveat.** Every Phase 2B behaviour below is tested against fakes on Linux only. RD-01 to RD-07 are not run. A "Reuse" or "Adapt" decision carries the Phase 2B assumptions with it; if Windows evidence changes a behaviour, the matrix row changes with it. **Phase 0 (Windows validation) therefore precedes porting.**

## 1. Strategy

1. **Embed first.** The Phase 2B engine, unchanged, is driven by the C# shell (as a resource run in the elevated process or as a script file in the protected run folder). The 3.0 UI, catalogue verification and helper can then be validated on Windows *without* reimplementing proven logic.
2. **Port second.** Move one module at a time into `PHD.Installer.Engine` behind probe interfaces, proving each with the Phase 2B scenarios as conformance tests, retiring the PowerShell module only when the C# one matches.
3. **Never both silently.** At every stage there is one authoritative implementation of each capability.

## 2. Capability matrix

| # | Phase 2B capability | Current location | 3.0 treatment | How | Risk and evidence |
|---|---|---|---|---|---|
| 1 | Preflight: Windows build gate (17763), 64-bit OS and process | `engine.ps1` probes and checks | **Adapt** | `IWindowsProbe` for OS build and bitness; same thresholds from signed policy | Mocked only; confirm build gate on 10 and 11 |
| 2 | WinGet discovery across candidates, first that runs `--version`, else Skipped with remedy, never installs WinGet | `Resolve-WinGet`, `Probe-WinGetRun` | **Adapt** | Same candidate chain implemented in C#; same remedy text; evidence from RD-01 to RD-05 | **Highest risk.** Per-user registration unproven for ADMIN |
| 3 | `winget source list` check, TCP reach to two hosts (WARN only), disk, pending reboot | preflight | **Adapt** | Same checks, same WARN/FAIL semantics | Mocked |
| 4 | Independent verification: executable present or HKLM uninstall regex, strength both/executable/registration | `Test-AppVerified`, verify rules | **Adapt** | `verify` block moves to catalogue; same anchored regex and `{PF}`/`{PF86}` tokens | Patterns unobserved on a device; calibrate with `Get-InstallState.ps1` (RD-22) |
| 5 | Office Click-to-Run state (Target / Other / None, empty record uncertain) and D4 (never overwrite) | Office logic | **Adapt** | Same decision table in C#; same *Requires manual intervention* outcomes (`office-architecture`, `office-other-present`, `present-not-verified`) | Mocked; Office product ID and C2R fields unverified on device |
| 6 | ODT handling: fetch through WinGet, XML config, setup run, config left in place if setup still running | `Install-OfficeApp`, `Probe-RunOdt`, `Get-OfficeState` | **Adapt** | Config built from catalogue `office` block; same limits (15 min fetch, 90 min setup) | ODT package ID and behaviour unverified |
| 7 | Status model (Installed and verified, Already installed and verified, Installed but verification failed, Failed, Skipped, Requires restart, Requires manual intervention) and reason codes | `$Stat`, `Set-Outcome` | **Reuse** (model) / **Adapt** (code) | Same names and meanings, enum in C#, same `Ok` rule | Mocked |
| 8 | WinGet exit-code interpretation | `$WinGetCode` | **Adapt** | Same table in catalogue policy; each code marked unconfirmed until a device confirms it | Source was a third-party copy of Microsoft's list |
| 9 | Retry: retryable-only, after full pass, max 3 rounds, state re-check before offer (`verified-before-retry`), WinGet re-resolved each round | `Update-StateBeforeRetry`, main loop | **Adapt** | Same rules; UI retry screen replaces the console Y/Enter prompt | Mocked |
| 10 | Timeouts: per-app minutes, 120 s grace, never kill an install, `timeout-still-running`, `finished-late`, read-only queries may be stopped (60 s) | `Probe-WinGetRun`, `Complete-TimedRun` | **Adapt** | `Process` with redirected output files in the protected `state` folder; same no-kill rule; values from catalogue | **PowerShell 5.1 `Start-Process -PassThru` behaviour unconfirmed** (RD-47/48) |
| 11 | Concurrency mutex `Global\PHDOnboardingInstaller`, abandoned = acquired, exit 2 if held | `Probe-AcquireMutex` | **Adapt** | Named mutex in the helper; name changes with product (decision) | Verified on Linux .NET only |
| 12 | Protected logs: root ACL model, read-back verification, reparse and owner checks, `logs`/`state`/`summary` | `Probe-*` ACL functions, `$AclSpec` | **Adapt** | `DirectorySecurity` with the same specification; same abort rules | ACL calls faked; RD-07/RD-59 |
| 13 | Sanitised completion report (allow-listed keys) | `New-Summary` | **Reuse** (design) / **Adapt** (code) | Same allow-list plus bundle version and profile ID | Mocked; standard-user read access unproven |
| 14 | JSON report schema 2 | `New-Report` | **Adapt** | Schema 3 adds bundle, profile, context, helper | Schema tests port directly |
| 15 | Exit codes 0/1/2/3 | `Get-ExitCode`, run | **Reuse** | Same meaning for the helper process; the UI maps them to screens | |
| 16 | Elevation context: token claim for labels only, modes `direct-admin`, `same-account-elevation`, `different-account-elevation`, `unknown-context`, no elevation loop | `ConvertTo-PhdToken`, `Get-RunContext` | **Replace** (mechanism) / **Reuse** (modes and rules) | The base64 token argument is replaced by pipe-client identity and the helper's own token; the four modes and the no-loop rule remain | Quoting problems (RD-07) disappear with a native launcher, but UAC behaviour still needs testing |
| 17 | Elevation launch via cmd and PowerShell `Start-Process -Verb RunAs` | header and engine | **Replace** | Native `runas` launch of the helper executable | Windows test required |
| 18 | One-file `.cmd` generator (`generator.js`, `template.js`, goldens) | `site/js/` | **Retire later / keep as fallback** | Kept untouched until the desktop pilot passes; decision whether it stays a supported fallback | Do not retire without approval |
| 19 | Registry (`registry.js`, six apps, OFFICE, LOG_POLICY, META) | `site/js/registry.js` | **Adapt** | Becomes the first signed catalogue bundle; identifiers and values identical; the JS file stays as the reference until retired | Must produce identical decisions; contract test compares |
| 20 | Detection of per-user installs not counting | verify rules | **Reuse** | Same rule | |
| 21 | Build-channel labelling (`unsigned-development`) | `Meta` | **Reuse** | Same labelling in UI banner, logs and reports | |
| 22 | Static site and Netlify configuration | `site/`, `netlify.toml` | **Reuse** | Portal built on it; `site/` stays the publish directory until approved | No deploy authorised |
| 23 | Tests: scenario suites, generator and UI tests, mutation check | `tests/`, `tools/mutation-check.js` | **Reuse** as conformance and as mutation list | Scenario names and expectations become xUnit cases; the 25 mutation ideas become C# mutation targets or review checklist | Linux-only evidence |
| 24 | Windows diagnostic scripts | `tools/*.ps1` | **Reuse** | Used unchanged for RD tests and for calibrating verification rules in 3.0 | |
| 25 | Decision records, RD test plan (RD-01 to RD-62) | `docs/` | **Reuse** | Remain the validation backlog; extended with 3.0 tests | |
| 26 | Approval workflow and profile rules (design) | `docs/` | **Adapt** | Carried into the catalogue and bundle validation | Design tests exist |

## 3. What cannot be reused as is

The `.cmd` header, the base64 elevation token, console prompts and console output formatting. They are replaced by the UI, the helper launch and the pipe.

## 4. Conformance approach

For every Adapt row, a **contract test** states the Phase 2B scenario and expected result in a neutral table; the PowerShell mock suite and the C# xUnit suite both run it until the PowerShell module is retired. If they disagree, the disagreement is a finding, not a silent change.

## 5. Order of porting (after Phase 0 passes)

1. Catalogue models and bundle verification (new).
2. Status model, retry and exit-code logic (pure).
3. Reporting and sanitised summary (pure).
4. Verification rules (probe-backed).
5. Preflight and WinGet resolution.
6. Timeouts and process running.
7. Office/ODT handling.
8. ACL, mutex and log folders.
9. Elevation and pipe.

Each step is released only with its Windows evidence recorded.
