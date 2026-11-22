# PHD Installer 3.0: Acceptance Test Plan

**Status: DESIGN ONLY, PROPOSED.** No test in this plan exists yet except where marked **(exists)**.

**Amendment A2 (2026-11-22, overriding):** `PHD-Installer.exe` is a genuine native Windows application and the **only primary downloadable product**; the portal's primary job is to give access to that real executable (never a generated script); PowerShell may be an internal, hidden component only; the elevated helper may be a separate signed executable behind the one window; the Phase 2B `.cmd` generator is legacy and is not presented as PHD Installer 3.0. Zero cost is unchanged. See `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md`. The **real-executable series AT-D (section 4B) is mandatory** alongside AT-M.

**Final readiness review (2026-11-22):** the hash on a download page is **informational only**; trust comes from a signed release manifest verified independently (IT Verification Record). Decision 26 is resolved as a **protected-location rule**. Decision 27 is resolved as a **policy** (no security setting weakened, no public-trust claim). Catalogue rollback has no override. See `PHD-3.0-FINAL-DESIGN-READINESS.md`.

**Amendment A1 (2026-11-22):** the **single-window installation experience (series AT-M, section 4A) is a mandatory acceptance requirement.** PHD Installer 3.0 cannot be accepted unless AT-M1 to AT-M10 pass on Windows with evidence. Rule that carries over from Phase 2B: **Linux or mocked results are never presented as Windows evidence.** A "Windows" test passes only with recorded evidence from a real machine.

Test kinds: **U** unit (fake probes), **I** integration (real components, no Windows), **S** security (hostile input), **W** Windows (real device, manual or scripted, evidence kept). Folders follow the proposed `tests/{unit,integration,security,windows}`. Tooling: xUnit, Pester (Windows PowerShell 5.1 ships an older Pester; the free current one can be installed), built-in Windows tools, the existing diagnostic scripts, the existing Node tests for the portal. All free.

## 1. Gate zero (Phase 2B, outstanding)

| ID | Test | Kind | Status |
|---|---|---|---|
| AT-0.1 | RD-01 to RD-07 per `WINDOWS-RD-01-TO-RD-07-EXECUTION-GUIDE.md` | W | **Not run** |
| AT-0.2 | Clean Windows 11: does Smart App Control (when on) block an unsigned and a self-signed sample executable? | W | Not run; decides the signing and pilot approach |

## 2. Catalogue and manifest (C)

| ID | Test | Kind |
|---|---|---|
| AT-C1 | Valid signed bundle loads | U |
| AT-C2 | Altered byte anywhere in the bundle is rejected | S |
| AT-C3 | Wrong key, unknown `keyId`, missing or truncated signature rejected | S |
| AT-C4 | Expired bundle rejected; boundary at `expiresAt` | U |
| AT-C5 | Lower `sequence` than stored is rejected; equal accepted; higher stored on success | U |
| AT-C6 | Higher major `schemaVersion` and unknown fields rejected | S |
| AT-C7 | Application rules: duplicates, `approved` without approval block, `vendor-installer` enabled without hash and approved host, bad package ID pattern, timeout out of range, `restrictedTo` violated | U |
| AT-C8 | The six applications in the first bundle are identical in ID, name, method, package ID, verification rule, disk and timeout values to registry 1.1 (contract test against `registry.js`) | I |
| AT-C9 | No catalogue entry exists for any candidate application beyond the six (design tests already assert this for shipped code) **(partly exists)** | U |
| AT-C10 | Unsigned bundle accepted only by `unsigned-development` builds; production build has no such path | S |

## 3. Profiles (P)

| ID | Test | Kind |
|---|---|---|
| AT-P1 | Five required profiles exist; IDs valid and unique | U **(design version exists)** |
| AT-P2 | Pending, deprecated or unknown apps cannot appear in a profile | U **(design version exists)** |
| AT-P3 | `extends` cycles and two-level chains rejected | U **(exists as design test)** |
| AT-P4 | AnyDesk appears only in IT Support; selecting it elsewhere is refused by the helper | U + S |
| AT-P5 | Every expansion is a valid request | U **(exists as design test)** |

## 4. Engine conformance (E)

For each row the **same scenario** runs against the Phase 2B mock suite and the C# engine until the PowerShell module is retired.

| ID | Scenario | Kind |
|---|---|---|
| AT-E1 | Verified app is never reinstalled (D5) | U |
| AT-E2 | Statuses and `Ok` rule for all seven statuses | U |
| AT-E3 | Retry only retryable; state re-check before retry (`verified-before-retry`); max 3 rounds; WinGet re-resolved per round | U |
| AT-E4 | Timeout: normal, timeout then finished late, still running (`timeout-still-running`, never killed, never retried) | U |
| AT-E5 | Office: none, target present, other edition, architecture mismatch, empty record; never uninstalled or replaced (D4) | U |
| AT-E6 | Disk and Windows-build gates; pending reboot and TCP reach are warnings | U |
| AT-E7 | No usable WinGet: WinGet apps Skipped with remedy; the tool never installs WinGet | U |
| AT-E8 | Exit codes 0, 1, 2, 3 | U |
| AT-E9 | Report schema 3 conformance and sanitised report allow-list (exact key list) | U |
| AT-E10 | On a real machine: Chrome-only provisioning through the helper (TECH + ADMIN) installs and verifies, observed in the single dashboard window (also counts toward AT-M) | W |
| AT-E11 | On a real machine: all six apps in the controlled environment, durations recorded against 15/20/30/90 minute limits | W |
| AT-E12 | On a real machine: second run reports *Already installed and verified* for every app and runs no installer | W |
| AT-E13 | On a real machine: existing Microsoft 365 is left untouched and reported | W |

## 4B. Mandatory: genuine native executable and portal distribution (AT-D)

| ID | Test | Kind |
|---|---|---|
| **AT-D1** | The primary product is `PHD-Installer.exe`, verified as a native Windows PE executable (not a script, not a renamed wrapper that opens a console); double-click opens its own window | W |
| **AT-D2** | The technician-facing flow from portal to finished report involves **no `.cmd`, `.bat` or `.ps1`** being downloaded, generated or run; checked by network capture, file-system watch and the portal's static files | W + S |
| **AT-D3** | The portal's primary action is a download of the real `PHD-Installer.exe`; the file received matches the SHA-256 in the signed release manifest | W + U |
| **AT-D4** | The 3.0 portal contains no script generator and no link presenting the Phase 2B generator as 3.0; if a legacy path exists it is separate and labelled legacy (static scan of the publish folder and link check) | S |
| **AT-D5** | The executable contains the catalogue, profiles, orchestration, live status, elapsed-time tracking, verification and final reporting; with the network disabled it starts and, with a valid embedded bundle, completes a provisioning session | W |
| **AT-D6** | Bundle freshness: fetch of a newer valid bundle works; tampered, expired and lower-sequence bundles are refused; with no valid bundle the app starts but blocks provisioning with clear instructions; the exe itself does not stop working when the embedded bundle expires | U + W |
| **AT-D7** | Any internal PowerShell (none in the baseline) runs hidden from fixed embedded text, shows no window and accepts no user input (static scan plus screen recording) | S + W |
| **AT-D8** | The elevated helper, whichever form is chosen, is not technician-facing: its only visible element is the UAC dialog; the technician interacts with one PHD Installer window throughout | W |
| **AT-D9** | Serving the executable stays within the zero-cost allowance: measured exe size and the credit estimate in the register are recorded before any deploy decision | Review |

**Added by the A2 decision resolution:**

| ID | Test | Kind |
|---|---|---|
| **AT-D10** | Windows behaviour of the downloaded exe on a clean Windows 11 image: SmartScreen, Smart App Control (evaluation and enforcement), UAC publisher text, for unsigned and self-signed builds; Mark-of-the-Web warning after a Microsoft 365 browser download; results recorded, nothing assumed | W |
| **AT-D11** | Microsoft 365 gates V-M1 to V-M8: sharing scope, library permissions, technician sign-in on a freshly imaged machine, `.exe` not blocked, repeated downloads match the hash, version history and audit available | IT checklist |
| **AT-D12** | Authenticity: a tampered exe, a wrong-hash exe and a revoked-version exe are each reported as a mismatch by the hash procedure and by the verify function | U + W |
| **AT-D13** | Rollback: manifest with lower `sequence` refused; catalogue with `minAppVersion` above the running version blocks provisioning; expired bundle blocks provisioning but the exe still starts | U + W |
| **AT-D14** | Key separation: a catalogue signature presented as a release manifest (and the reverse) is rejected on `purpose` and `keyId`; no private key or key file exists in the repository, portal folder or application (static scan) | S + U |
| **AT-D15** | Catalogue update: HTTPS retrieval and manual import both pass through the same verifier; tampered, expired, lower-sequence and unknown-schema files are refused; the app never fetches or launches code | U + W |
| **AT-D16** | Legacy exclusion: the publish folder of the 3.0 portal contains none of the Phase 2B generator or engine files and no `.cmd`, `.bat` or `.ps1` | S |
| **AT-D17** | Helper integrity drill: swap the exe, a planted DLL and (if the separate-helper form is chosen) the extracted helper; each is detected or ignored as designed; record what is **not** prevented | W |
| **AT-D18** | **Protected-location rule:** from Downloads, Desktop and a user-writable folder the app opens but provisioning is disabled and no elevation is requested; from the protected folder it proceeds; a standard user cannot replace or modify the exe or any helper file there; a junction in the path is refused; the helper exits if started from an unsafe path | W |
| **AT-D19** | **Hash trust:** the procedure refuses a file that matches the portal page but not the signed manifest; a doctored page with a matching doctored hash is detected by the IT Verification Record and the manifest signature | U + W (drill) |
| **AT-D20** | **No credential exposure:** administrator credentials are entered only in the Windows consent dialog; the app, helper, pipe, logs, reports, crash dumps and memory dumps taken during a session contain no credential | W |
| **AT-D21** | **Catalogue rollback has no override:** a lower-sequence bundle is refused by retrieval and by manual import, with or without ADMIN rights; the floor holds after the state folder is removed; no option exists to bypass | U + W |

## 4A. Mandatory: single-window installation experience (AT-M)

Ten gates (M1 to M10) are the owner's acceptance criteria verbatim in substance; M11 to M17 protect the same experience.

| ID | Test | Kind |
|---|---|---|
| **AT-M1** | A native **`PHD-Installer.exe`** (a PE executable, not a script) launches the graphical interface on double-click; no console window appears; no CMD or PowerShell file is downloaded or run by the technician | W |
| **AT-M2** | With all six applications selected, **all six appear in one window**, one row each; the technician needs no other window | W + U |
| **AT-M3** | Each application has an **independently tracked state**: run a session where one succeeds, one fails, one is skipped and one is already installed; the rows show different states at the same time; all eleven states are reachable and displayed correctly (simulated engine for those that are hard to provoke) | W + U |
| **AT-M4** | **Installation start and completion times** are captured for every application and match the admin log timestamps | W + U |
| **AT-M5** | **Individual durations and the overall session duration** are calculated correctly (fake clock in unit tests; comparison with the log on Windows) | U + W |
| **AT-M6** | The **interface remains responsive** during installation: drag, resize, scroll and expand rows work throughout; a UI-thread stall monitor records no block longer than a threshold to be agreed (proposed 250 ms); a flood of events does not freeze the window | W + U |
| **AT-M7** | **Verification is reported independently**: an installer that exits 0 but leaves no app shows *Installed but verification failed*; the row shows the installer outcome and the verification result separately | U + W |
| **AT-M8** | **Failed installations show useful reasons**: every reason code maps to a plain-language message and a next action; no stack trace or path appears on screen | U + W |
| **AT-M9** | **The final report records every application's outcome**, including skipped, cancelled and not started: number of entries equals number selected; the admin report, sanitised report and final screen agree | U + W |
| **AT-M10** | During a six-application session, **no separate console, PowerShell or CMD window appears**. Any installer-owned window (for example Microsoft's Office setup window under decision D-ODT, or an installer that ignores silent switches) is recorded as an exception with a screen recording; none is hidden from the record | W |
| AT-M11 | **No invented progress**: rows for methods without measurable progress show operation and elapsed time and no percentage or byte count (unit test with events lacking measurements; Office row on Windows) | U + W |
| AT-M12 | **Cancel**: queued apps become Skipped (`cancelled-by-technician`); the running install is not killed, finishes or times out, and is verified; report is complete | U + W |
| AT-M13 | **UI closed mid-session**: the helper completes; relaunching the app re-attaches or shows the finished summary | W |
| AT-M14 | **Helper silent**: heartbeat stops, the UI shows "helper not responding" and does not kill anything | U |
| AT-M15 | **Sequential execution**: at most one installer runs at a time by default; timeout limit and time remaining are displayed | U + W |
| AT-M16 | **Dashboard honesty**: the final screen cross-checks against the helper's own summary and flags any discrepancy (spoofed or lost events) | U + W |
| AT-M17 | **Packaging**: `PHD-Installer.exe` start-up does not leave files a standard user can modify in a location an elevated process loads from (single-file self-extraction check); the open issue in the technical design is closed with evidence | W |

## 5. Elevation and TECH/ADMIN (X)

| ID | Test | Kind |
|---|---|---|
| AT-X1 | UAC declined: no change to the machine, clear message | W |
| AT-X2 | Helper started without elevation exits with code 3 and does not loop | W |
| AT-X3 | WinGet resolved in the ADMIN context (never TECH's); results recorded per Windows build | W |
| AT-X4 | Never-signed-in ADMIN profile (RD-04 equivalent) | W |
| AT-X5 | Original user and elevated user labels correct in the admin report; absent from the sanitised report | W + U |
| AT-X6 | Request validation: oversize, unknown field, wrong types, injection strings, path characters, duplicate IDs, more than 16 apps, non-approved, ineligible app, wrong bundle hash or sequence | S |
| AT-X7 | Pipe: only the claimed TECH SID can connect; another user is refused; second connection refused; client image mismatch refused | W |
| AT-X8 | A request file or pipe message supplying a path, URL, command or version has no field to carry it | S |
| AT-X9 | Two concurrent runs: second refused (mutex) | W |
| AT-X10 | The app never presents a credential field and never writes credentials (code review plus string search plus runtime check of files and command lines) | S + W |

## 6. Security controls (S)

| ID | Test | Kind |
|---|---|---|
| AT-S1 | Log folders: ACL read-back equals specification; inheritance off; Users have no access to `logs`, `state`, `run` | W |
| AT-S2 | Standard user: full log denied; `summary\completion-*.json` readable by full path; contents contain no computer or user names, SIDs or paths | W |
| AT-S3 | Reparse point, file-in-place-of-folder and untrusted owner at the log root: run refused (exit 2) | W |
| AT-S4 | Same-file execution: replacing the staged file during verification or run is impossible (non-shareable handle held) | W (for `vendor-installer`, when enabled) |
| AT-S5 | Run folder removed after the run; no installer output left in readable locations | W |
| AT-S6 | Replay: older valid bundle refused after a newer one was seen; expired bundle refused | U + W |
| AT-S7 | Clock set back: behaviour recorded (expected: hygiene only) | W |
| AT-S8 | Helper substitution drill: swapping the helper in a user-writable folder is detected after start by the self-check; documented limitation confirmed | W |
| AT-S9 | Unsigned executable behaviour: SmartScreen, Smart App Control, AppLocker/WDAC if used, antivirus; recorded per machine type | W |
| AT-S10 | Static scan for download-and-run, `Invoke-Expression`, shell string assembly | S |

## 7. Desktop UI (U)

| ID | Test | Kind |
|---|---|---|
| AT-U1 | Ten screens in order; back allowed until authorisation, forward-only afterwards | U |
| AT-U2 | Invalid or expired bundle blocks continuing; unsigned build shows the persistent banner | U + W |
| AT-U3 | Keyboard-only operation; focus visible; status text labels not colour only | W (manual, free tools such as the built-in screen reader and Accessibility Insights if allowed) |
| AT-U4 | Retry screen offers only retryable apps | U |
| AT-U5 | Completion never restarts Windows | W |

## 8. Portal (IDs prefixed AT-PT)

| ID | Test | Kind |
|---|---|---|
| AT-PT1 | Portal displays only data from the verified bundle; mismatching bundle shows an error | U (jsdom) |
| AT-PT2 | Request builder output validates against the request schema | U |
| AT-PT3 | Audit viewer reads files in the browser only: no network request carries report data (network assertions in jsdom and manual browser check) | U + W |
| AT-PT4 | Content security policy headers unchanged or tightened; no external scripts | U **(partly exists)** |
| AT-PT5 | Portal never contains a private key or secret (static scan of the publish folder) | S |

## 9. Operations and zero cost (Z)

| ID | Test | Kind |
|---|---|---|
| AT-Z1 | Technology register has no paid item; every dependency licence recorded | Review |
| AT-Z2 | Build and test run on free tools only from a clean checkout | I |
| AT-Z3 | Netlify credit use for the portal stays within the free allowance after a deploy dry-run estimate (no deploy performed here) | Review |
| AT-Z4 | Signing rehearsal on the offline machine with a test key: record produced, key never in repository or browser bundle | W |

## 10. Exit rule

A phase exits only when its tests have run and their evidence is filed. A control with no Windows evidence is described as "designed, not proven". **Acceptance of PHD Installer 3.0 additionally requires AT-M1 to AT-M10 and AT-D1 to AT-D5 and AT-D8 on Windows.**
