# PHD Installer 3.0: Phase 2B Migration Matrix

> **Design Review Remediation (2026-11-23):** Section 6 added (report schema 3, verification, interruption, Office rules). Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY, PROPOSED.**

**Amendment A2 (2026-11-22, overriding):** `PHD-Installer.exe` is a genuine native Windows application and the **only primary downloadable product**; the portal's primary job is to give access to that real executable (never a generated script); PowerShell may be an internal, hidden component only; the elevated helper may be a separate signed executable behind the one window; the Phase 2B `.cmd` generator is legacy and is not presented as PHD Installer 3.0. Zero cost is unchanged. See `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md`.
 Nothing in Phase 2B is changed, moved or removed. Treatments: **Reuse** (kept as is, possibly as reference or as a conformance source), **Adapt** (same behaviour, new implementation or data shape), **Replace** (superseded by a different mechanism), **Retire** (no longer needed in 3.0, only after approval).

**Evidence caveat.** Every Phase 2B behaviour below is tested against fakes on Linux only. RD-01 to RD-07 are not run. A "Reuse" or "Adapt" decision carries the Phase 2B assumptions with it; if Windows evidence changes a behaviour, the matrix row changes with it. **Phase 0 (Windows validation) therefore precedes porting.**

## 1. Strategy (revised by Amendment A1)

The earlier plan was "embed the Phase 2B PowerShell engine under the C# shell first". **That is withdrawn.** The mandatory single-window dashboard needs per-application state, timestamps, structured events, cancellation and timeouts that the PowerShell engine does not emit (it writes console text and report files), and the Phase 2B engine must not be changed. Parsing its console text would be fragile and would hide the real states. Instead:

1. **Port the orchestration first** into C#: the session orchestrator, per-application state machines, status and retry rules, timeout handling and event production. It uses Phase 2B's rules unchanged; only the implementation and the output (events, not console text) differ.
2. **The Phase 2B PowerShell engine stays frozen** as the reference, the conformance oracle and the repository-only legacy reference (not an operational fallback). It never defines the 3.0 experience.
3. **Port the probes next**, behind interfaces, in the order in section 5.
4. **One authority per capability at every stage**, never both silently. Contract tests run the same scenarios against the PowerShell mock suite and the C# engine.
5. **Cost of this choice, stated:** more porting work than embed-first. It buys the mandatory live experience. Phase 0 (Windows validation) still precedes porting, so the rules being ported are the ones Windows evidence confirmed or corrected.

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
| 9 | Retry: retryable-only, after full pass, max 3 rounds, state re-check before offer (`verified-before-retry`), WinGet re-resolved each round | `Update-StateBeforeRetry`, main loop | **Adapt** | Same rules; the dashboard's *Retry pending* state with Retry and Finish buttons replaces the console Y/Enter prompt; per-app attempt n of 3 shown | Mocked |
| 10 | Timeouts: per-app minutes, 120 s grace, never kill an install, `timeout-still-running`, `finished-late`, read-only queries may be stopped (60 s) | `Probe-WinGetRun`, `Complete-TimedRun` | **Adapt** | `Process` with redirected output files in the protected `state` folder; same no-kill rule; values from catalogue | **PowerShell 5.1 `Start-Process -PassThru` behaviour unconfirmed** (RD-47/48) |
| 11 | Concurrency mutex `Global\PHDOnboardingInstaller`, abandoned = acquired, exit 2 if held | `Probe-AcquireMutex` | **Adapt** | Named mutex in the helper; name changes with product (decision) | Verified on Linux .NET only |
| 12 | Protected logs: root ACL model, read-back verification, reparse and owner checks, `logs`/`state`/`summary` | `Probe-*` ACL functions, `$AclSpec` | **Adapt** | `DirectorySecurity` with the same specification; same abort rules | ACL calls faked; RD-07/RD-59 |
| 13 | Sanitised completion report (allow-listed keys) | `New-Summary` | **Reuse** (design) / **Adapt** (code) | Same allow-list plus bundle version and profile ID | Mocked; standard-user read access unproven |
| 14 | JSON report schema 2 | `New-Report` | **Adapt** | Schema 3 adds bundle, profile, context, helper | Schema tests port directly |
| 15 | Exit codes 0/1/2/3 | `Get-ExitCode`, run | **Reuse** | Same meaning for the helper process; the UI maps them to screens | |
| 16 | Elevation context: token claim for labels only, modes `direct-admin`, `same-account-elevation`, `different-account-elevation`, `unknown-context`, no elevation loop | `ConvertTo-PhdToken`, `Get-RunContext` | **Replace** (mechanism) / **Reuse** (modes and rules) | The base64 token argument is replaced by pipe-client identity and the helper's own token; the four modes and the no-loop rule remain | Quoting problems (RD-07) disappear with a native launcher, but UAC behaviour still needs testing |
| 17 | Elevation launch via cmd and PowerShell `Start-Process -Verb RunAs` | header and engine | **Replace** | Native `runas` launch of the helper mode of `PHD-Installer.exe` | Windows test required |
| 18 | One-file `.cmd` generator (`generator.js`, `template.js`, goldens) | `site/js/` | **Keep in repository only** | **Legacy; not presented as PHD Installer 3.0.** Not in the 3.0 portal, not offered as a download or alternative. Untouched, kept for history and testing (decision 23) | Do not retire without approval |
| 19 | Registry (`registry.js`, six apps, OFFICE, LOG_POLICY, META) | `site/js/registry.js` | **Adapt** | Becomes the first signed catalogue bundle; identifiers and values identical; the JS file stays as the reference until retired | Must produce identical decisions; contract test compares |
| 20 | Detection of per-user installs not counting | verify rules | **Reuse** | Same rule | |
| 21 | Build-channel labelling (`unsigned-development`) | `Meta` | **Reuse** | Same labelling in UI banner, logs and reports | |
| 22 | Static site and Netlify configuration | `site/`, `netlify.toml` | **Keep unchanged; do not reuse as the 3.0 publish folder** | `netlify.toml` still publishes `site/` (the generator). The 3.0 portal is built in a separate new folder; repointing the publish directory needs separate approval | No deploy authorised; BL-11 |
| 23 | Tests: scenario suites, generator and UI tests, mutation check | `tests/`, `tools/mutation-check.js` | **Reuse** as conformance and as mutation list | Scenario names and expectations become xUnit cases; the 25 mutation ideas become C# mutation targets or review checklist | Linux-only evidence |
| 24 | Windows diagnostic scripts | `tools/*.ps1` | **Reuse** | Used unchanged for RD tests and for calibrating verification rules in 3.0 | |
| 25 | Decision records, RD test plan (RD-01 to RD-62) | `docs/` | **Reuse** | Remain the validation backlog; extended with 3.0 tests | |
| 26 | Approval workflow and profile rules (design) | `docs/` | **Adapt** | Carried into the catalogue and bundle validation | Design tests exist |
| 27 | *(new)* Per-application live states, timestamps and events for a single-window dashboard | none (Phase 2B prints console text) | **New** | Orchestrator state machines and structured events; the eleven UI states map from Phase 2B statuses and reasons (technical design 3.2) | Needs Windows evidence for what WinGet and ODT expose |
| 28 | *(new)* Cancellation with no-kill semantics | none | **New** | Reuses the Phase 2B never-kill rule; adds `cancelled-by-technician` skip reason | Windows test |
| 29 | *(new)* Heartbeat, session snapshot, UI re-attach | none | **New** | Sanitised snapshot in the summary folder; heartbeat events | Windows test |
| 30 | *(new)* Independent verification reported as its own result per app | partly in report (`strength`) | **Adapt** | `verification` event and result field separate from installer exit | Mocked |
| 31 | *(new)* Measurable progress only when real | none | **New** | Parsing WinGet output only after it is tested; ODT shows elapsed only | Untested |
| 32 | *(new)* Portal serves the real `PHD-Installer.exe` (download page, SHA-256, release manifest) instead of generating a script | `site/` (generator UI is the only function today) | **New / Replace** | New download page and release manifest; the generator UI is **not** part of the 3.0 portal (kept in the repository only, decision 23) | Deployment changes need separate approval |
| 33 | *(new)* Hidden internal PowerShell only if ever needed | n/a | **New rule** | Baseline needs none; fixed hidden components only (technical design 4.3) | |

## 3. What cannot be reused as is

The `.cmd` header, the base64 elevation token, console prompts and console output formatting. They are replaced by the UI, the helper launch and the pipe.

## 4. Conformance approach

For every Adapt row, a **contract test** states the Phase 2B scenario and expected result in a neutral table; the PowerShell mock suite and the C# xUnit suite both run it until the PowerShell module is retired. If they disagree, the disagreement is a finding, not a silent change.

## 5. Order of porting (after Phase 0 passes)

1. Catalogue models and bundle verification (new).
2. **Session orchestrator, state machines, event contract, timeouts, retry, cancellation** (the Phase 2B rules, pure logic, tested with fake probes and a fake clock).
3. Reporting and sanitised summary (pure), including per-application timing.
4. The dashboard against the simulated engine (all eleven states).
5. Verification rules (probe-backed).
6. Preflight and WinGet resolution.
7. Process running with redirected output, timeouts against real installers.
8. Office/ODT handling.
9. ACL, mutex and log folders.
10. Elevation and pipe, end to end.

Each step is released only with its Windows evidence recorded.

## 6. Added by the design review remediation (2026-11-23)

| Capability | Phase 2B behaviour | 3.0 treatment | Source of truth |
|---|---|---|---|
| Report schema | Schema 2 | Schema 3 with nine facts per application and session outcome (design only) | `PHD-3.0-APPLICATION-VERIFICATION-MODEL.md` |
| Verification of success | Exit 0 plus HKLM uninstall or executable check; missing app after exit 0 is *Installed but verification failed* | Retained and generalised; strength and disagreement reported | Same |
| Interrupted sessions | Not addressed (single script run) | Write-ahead journal, no silent repeat, next-launch recovery by detection | `PHD-3.0-SESSION-RESILIENCE-DESIGN.md` |
| Office rules | Never uninstall or replace; other Office means manual intervention | Unchanged | Verification model 5.1 |

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Section 6 added (report schema 3, verification, interruption, Office rules). |
