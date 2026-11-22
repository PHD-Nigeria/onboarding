# Phase 2B Implementation Report: Windows Installation Reliability

Branch: `phase-2b/installer-reliability` (from `phase-2a/foundation`). Nothing is pushed, merged into `main`, or deployed.
Build channel: **`unsigned-development`**. Version `2.0.0-dev.2b.1`, registry `1.1.0`.

> **Updated after your review on 2026-11-22.** Decisions 1 and 2 are implemented (section 9). RD-01 to RD-07 have **not** been run (`docs/RD-01-07-RESULTS.md`). The signing design is presented, not implemented. The recommendation in section 1 has been updated in section 10. Full list of changes: `docs/CHANGE-RECORD-2B-REVIEW.md`.

## 1. Recommendation

| Question | Answer |
|---|---|
| Use on staff laptops or release as production? | **NO-GO.** The build is unsigned (M1c) and nothing in Phase 2B has run on Windows. |
| Deploy to Netlify or merge into `main`? | **NO-GO.** Not authorised, and there is no real-device evidence. |
| Hand to IT for testing on an isolated test laptop, following `docs/REAL-DEVICE-TEST-PLAN.md`? | **GO.** That is the next step, and the plan is written. |
| Proceed to Phase 2C (catalogue and profiles)? | **GO, but run RD-01 to RD-07 first** (about half a day on one test laptop). The result of RD-03 (does WinGet work for the elevated administrator account?) decides whether the operating model in M3a works as designed. If it does not, Phase 2B needs rework, and 2C would be built on it. |

All 112 automated tests pass and 19 of 19 deliberate engine breakages are caught. That shows the installer's decision logic is consistent and guarded. It is **not** evidence that the installer works on Windows. See `docs/UPDATED-TEST-EVIDENCE.md`.

## 2. What was built (the seven authorised items)

### 2.1 Preflight diagnostics
Before installing anything, the installer prints PASS / WARN / FAIL lines and records them in the log and report:
- unsigned-build notice and run context
- Windows build (blocks the whole run below 17763, Windows 10 1809; policy value)
- 64-bit Windows and PowerShell
- WinGet usable in this context, version, and `winget source list`
- TCP reach to `cdn.winget.microsoft.com` and `officecdn.microsoft.com` (WARN only, because corporate proxies can block a raw TCP test while installs still work)
- free disk space against the largest selected app (policy: 1 GB per WinGet app, 10 GB for Office)
- pending restart (WARN only)
- existing Office state

Free space is checked again for each app just before it installs.

### 2.2 Independent application verification
Success no longer means "WinGet returned 0". For every app the installer checks the machine itself:
- **Executable present** at known `Program Files` locations, or **machine-wide uninstall registration** matching an anchored name pattern. Either is enough; the report says which (`both`, `executable`, `registration`).
- The check runs **before** installing (so a present app is never reinstalled, D5) and **after** (so success is confirmed).
- Per-user installs are deliberately not counted, because the target is machine-wide.
- Office is verified through its Click-to-Run record.

The detection paths and name patterns are **planned values**. They were not observed on a device. `tools/Get-InstallState.ps1` exists to calibrate them (RD-22).

### 2.3 Improved statuses

| Status | Meaning | `Ok` |
|---|---|---|
| Installed and verified | Install ran, and the check found the app | yes |
| Already installed and verified | Found before install; nothing was run | yes |
| Installed but verification failed | Install reported success, app not found | no (retryable) |
| Failed | Install failed. Not-found is non-retryable; other codes are retryable | no |
| Skipped | Not attempted: WinGet unusable, low disk, or blocked (retryable except when blocked) | no |
| Requires restart | Restart exit codes. The tool never restarts Windows | no |
| Requires manual intervention | Existing/uncertain Office; WinGet says present but not found machine-wide | no |

Each result also records reason code, exit code (decimal and hex in text), attempts, history, version before and after, restart flag, start, finish and duration.

### 2.4 Intelligent retry
After a full pass, if any result is retryable the installer asks (Y, or Enter to finish). On Y it retries **only** retryable apps. Each round first re-checks the machine, so an app that is now present is verified and never reinstalled, and WinGet is looked up again so a technician can fix it between rounds. At most 3 rounds. Non-retryable failures (package not found, manual intervention, restart) are never offered for retry.

### 2.5 Logging and JSON reporting
- The log records install ID, versions, build channel, context, preflight lines, every WinGet candidate tried, commands, exit codes in decimal and hex, WinGet output, outcomes and the finish line. No passwords, tokens or file contents are written.
- The report is **schema 2** (an object; v1 was an array): identifiers, computer, context, preflight, selected apps, results, summary counts, restart flag, rounds. It does not contain the WinGet path or the identity token. The four v1 per-app fields are kept. **This is a breaking change** for anything reading v1 reports.
- Files are written without a byte-order mark. Single-item lists stay lists.

### 2.6 Installation concurrency protection
A named mutex `Global\PHDOnboardingInstaller` is taken after elevation and before any folder or log is created. If another installer holds it, the new one says so, installs nothing and exits 2. An abandoned lock (the other process was killed) counts as free. The log root `C:\ProgramData\PHD Onboarding` is created or checked with these rules, and the run aborts (exit 2) if any fail: not a file, not a link (reparse point), existing owner is Administrators or SYSTEM, then owner Administrators, inheritance off, SYSTEM and Administrators full control, Users read and execute. Subfolders `logs` and `state` must not be links. The Office configuration XML now lives in the protected `state` folder and is removed after use.

### 2.7 Elevation and WinGet context handling (M3a)
Three identities are kept apart and recorded: the **original user** (the technician), the **elevated administrator**, and the **install target** (machine-wide).
- If not an administrator, the file asks Windows to elevate itself, passing the original user's name and SID as a validated token in an argument. If UAC is declined the run exits 3 with "Nothing was installed". An elevated process that still is not an administrator stops instead of looping.
- The token is only a **claim** for labels. No decision depends on it, so a forged token can change only a label (tested).
- Modes reported: `direct-admin`, `same-account-elevation`, `different-account-elevation`, `unknown-context`.
- WinGet is **not assumed**. The installer tries every known location in turn (command lookup, installed App Installer package for all users, the WindowsApps folder) and uses the first that actually runs. If none works, WinGet apps are *Skipped* with a clear remedy and apps already present are still verified. The tool never installs WinGet itself.

## 3. Behaviour changes from v1 (all deliberate)

| Change | Why |
|---|---|
| WinGet exit 0 is not enough; the app must be found | Success must be verified |
| Present apps are no longer passed to `winget install` | D5. v1 relied on WinGet returning "already installed" |
| Existing Office is *Already installed and verified* (target) or *Requires manual intervention* (other); it no longer counts as OK | D4 |
| Report is schema 2 | Needed for context and preflight |
| Exit codes 0/1/2/3, passed through the CMD wrapper | Automation and tickets |
| Office XML moved from `%TEMP%` to the protected `state` folder | Prevents tampering between write and use |

The six application definitions (IDs, names, methods) are unchanged. Registry 1.1 only adds `verify` and `minFreeMB`.

## 4. Anything requiring a real Windows 10/11 device

Everything in section 2 that touches Windows. In order of risk:

1. **Elevation with separate admin credentials**: does the quoted command launch, does the token argument arrive, can the other account read the file (RD-06 to RD-12).
2. **WinGet for the elevated administrator account** (RD-01 to RD-05). App Installer registers per user. A new or never-signed-in administrator account may not have it. If so, the preferred operating model needs an extra step or a different route.
3. **Machine-wide result**: do the apps land for all users, not just the admin profile (RD-21, RD-25).
4. **Detection rules** for the six apps (RD-22), and the **real WinGet exit codes** (RD-23).
5. **Office**: ODT package and install location, product ID, activation, existing-Office cases (RD-30 to RD-36).
6. **ACLs and link refusal** (RD-53 to RD-56), and **who can create the `Global\` mutex** (RD-51).
7. **Windows PowerShell 5.1** compatibility. All automated tests used PowerShell 7 (RD-14).
8. **Policy blockers**: AppLocker, WDAC, Constrained Language Mode, antivirus (RD-13).

## 5. Outstanding issues and risks

| # | Issue | Severity | Note |
|---|---|---|---|
| 1 | ~~No timeout~~ **Addressed (section 9).** Time limits are now in the registry (15/15/15/20/30/90 minutes) and installers are never terminated | Open only for real-device confirmation | Real durations still needed to tune the limits (RD-26, RD-47, RD-48) |
| 2 | The CMD reads the file again at run time and runs it. A user-writable file could be altered between download and run | **High for production** | This is the M1a signing and verify-then-run design. **Not implemented**; design awaits your approval |
| 3 | The "engine validates IDs against its own registry" part of M1a is not built. The engine currently receives the registry values the generator embedded | Medium | Part of the same approved-in-principle design. Selection data and engine are in separate marked blocks, so the split stays possible |
| 4 | ~~Standard users can read the logs~~ **Addressed (section 9).** Logs are SYSTEM and Administrators only; Users get only a sanitised summary | Open only for real-device confirmation | RD-53, RD-59 |
| 5 | A standard user may be able to hold the mutex name and block installs (denial of service) | Low | Real-device check RD-51. Possible fix: a per-session lock or an ACL on the mutex |
| 6 | Path quoting: the elevation command wraps the file path. Paths with `&`, `%` or `'` are untested on Windows | Medium | RD-11. Document "run from `C:\PHDTest`" if needed |
| 7 | Disk (1 GB / 10 GB) and Windows-build (17763) thresholds are policy guesses | Low | Adjust after RD-26 |
| 8 | Click-to-Run record with no product is treated as uncertain Office | Low | May flag harmless leftovers (ADR-B11) |
| 9 | `--scope machine` and `--source winget` are not used with WinGet | Open | Decide after RD-21 and RD-23 (ADR-B10, B12) |
| 10 | Retry needs a person at the console | Low | By design for the technician workflow |
| 11 | HP Support Assistant has no executable path, so it is verified by registration only | Low | Fill in after RD-22 |
| 12 | Office product ID `O365ProPlusRetail`, ODT package `Microsoft.OfficeDeploymentTool`, and activation with an `@omc.com` account are unconfirmed | Medium | RD-30, RD-31 |
| 13 | PHD brand assets (D8) are still missing; the page still uses placeholder colours | Blocked | Phase 2D |

## 6. Decisions asked of you (answered 2026-11-22; see section 9 and `docs/DECISIONS.md`)

1. **Logs readable by standard users**: keep, or restrict to Administrators? (issue 4)
2. **Hung-install policy**: do you want a per-app timeout (for example 30 minutes for Office, 10 for others) that marks the app *Failed, retryable*? (issue 1)
3. **Test laptops**: which Windows 10 and 11 machines, and which TECH and ADMIN accounts, can run the plan? I cannot run it from here.
4. **Signing design review**: when do you want the detailed M1a design presented (verify-then-run layout, key handling, selection format)? It is a prerequisite for production, not for 2C.
5. **Phase 2C**: authorise it now in parallel with real-device testing, or wait for RD-01 to RD-07?

## 7. Files

| Area | Files |
|---|---|
| Engine | `installer/engine.ps1` (data, `Probe-*`, logic, run), `installer/header.cmd`, generated `site/js/template.js` |
| Registry and generator | `site/js/registry.js` (1.1: `verify`, `minFreeMB`, `META`), `site/js/generator.js` (`buildInstaller(ids, {generatedAt})`), `site/js/ui.js`, `site/index.html` (unsigned notice) |
| Real-device tools | `tools/Test-ElevationContext.ps1`, `tools/Get-InstallState.ps1` (both read-only) |
| Tests | `tests/installer-2b.test.js`, `tests/concurrency-and-units.test.js`, `tests/tools.test.js`, `tests/helpers/{scenario.js,mock-run.ps1,mock-unit.ps1,mutex-probe.ps1,engine-parts.ps1}`, updated generator, registry and UI tests, regenerated goldens, `tools/mutation-check.js` |
| Docs | `docs/DECISIONS.md` (M1a to M3a, ADR-B1 to B12), `docs/REAL-DEVICE-TEST-PLAN.md`, `docs/UPDATED-TEST-EVIDENCE.md`, this report, README |

## 9. Changes after your review (decisions 1 and 2)

**Decision 1: log permissions.**
- Root, `logs` and `state` now have **no Users entry**. Access is SYSTEM and Administrators, plus any SIDs listed in `LOG_POLICY.readerSids` in the registry (empty today). Your "IT provisioning account" already has access if it is an administrator. If you want a non-administrator provisioning account to read logs, give me its group SID.
- New `summary` folder with `completion-<time>.json`: install ID, versions, overall result, restart flag, and per-app name, status, reason and attempts. It contains **no** computer name, user name, path, command output or free text, and a test checks for those. Standard users may read this folder's files by full path.
- The console now tells the technician that full logs are administrator-only and prints the summary path.

**Decision 2: timeouts.**
- Limits: Chrome 15, VLC 15, WinRAR 15, AnyDesk 20, HP Support Assistant 30, Microsoft 365 90 minutes, from the registry (`timeoutMinutes`, validated 1 to 240). The Office Deployment Tool download uses 15 minutes.
- When a limit passes, **nothing is terminated**. The tool waits a 120 second grace period. If the installer finishes, it is judged by its real exit code and by checking the machine (reported with `Timeout: finished-late`). If it is still running, the app is *Requires manual intervention* (`timeout-still-running`), is not retried, and no second install of it starts. A partly copied application is never reported as installed.
- **State is checked before any retry is offered**: an app that is now present is verified and dropped from the retry list (`verified-before-retry`).
- Only the read-only WinGet queries (version, source list) may be stopped on timeout.

Evidence: 127 tests pass (MOCKED, Linux PowerShell 7). The extended mutation check result is in `docs/UPDATED-TEST-EVIDENCE.md`. None of this has run on Windows. In particular, `Start-Process -PassThru` exit-code behaviour and the "bypass traverse" access to the summary file are Windows details that need RD-47, RD-48, RD-53 and RD-59.

## 10. Updated GO / NO-GO

| Question | Answer |
|---|---|
| Staff laptops, production, deployment, merge to `main` | **NO-GO** (unsigned; no real-device evidence; signing design awaiting approval) |
| Run RD-01 to RD-07 in the controlled environment | **GO.** Run sheet ready: `docs/RD-01-07-RESULTS.md`. This is the gate for everything else |
| Approve a signing layout | **Decision required.** Proposal: `docs/SIGNING-ARCHITECTURE-PROPOSAL.md` (seven questions in section 14) |
| Phase 2C implementation | **NO-GO until RD-01 to RD-07 are reviewed** (your decision 5). Design and approval workflow prepared: `docs/PHASE-2C-APPLICATION-CATALOGUE-DESIGN.md` |
| What this milestone proves | The installer's decision logic, restricted-log and timeout behaviour are consistent and guarded against regression. It does **not** prove Windows behaviour |
