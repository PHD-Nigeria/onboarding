# PHD Installer 3.0 — Application Verification Model (Exit Code versus Independent Verification)

**Status:** Design only. Verification values are the **Phase 2B planned values, unconfirmed on a real laptop**. Anything not evidenced is marked **requires technical validation (RTV)**. Nothing has been run.
**Added by:** Design Review Remediation (2026-11-23), Finding 6.

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. Separates nine reported facts; exit 0 is never success by itself; per-application model for the six approved apps. |

---

## 1. Rule

**An installer exit code of 0 is a fact about the installer process, not about the machine.** "Installed" may be reported only after an **independent verification** that does not rely on the exit code. This keeps and generalises the Phase 2B behaviour (exit 0 followed by a missing application gives *Installed but verification failed*).

## 2. The nine reported facts (per application, every session)

Each is recorded separately and shown in the final report and, in short form, in the window. A fact that was not obtained is stated as **not obtained** with the reason; it is never inferred.

| # | Fact | Meaning | Source |
|---|---|---|---|
| F1 | **Installer process started** | The process was launched; start time (monotonic stopwatch plus wall clock) | Helper |
| F2 | **Installer process completed** | The process exited (or timed out/left running); end time; elapsed duration | Helper |
| F3 | **Installer exit code** | The number returned, plus the **documented meaning where one is evidenced** (see 3) | Helper |
| F4 | **Package or application detected** | Independent detection of the application on the machine, **not** derived from F3 | Detection (section 4) |
| F5 | **Installed version detected** | The version string read from the detected installation | Detection |
| F6 | **Executable or service verified** | A known executable exists (and, if validated, signature/product name); a service is checked **only** where one is evidenced (none are evidenced today) | Detection |
| F7 | **Independent verification passed** | Detection outcome according to the pass rule of the application (section 5) | Derived from F4–F6 |
| F8 | **Independent verification failed** | The converse; includes "could not be checked" with reason | Derived |
| F9 | **Manual attention required** | Yes/No with a plain-language reason | Derived (section 6) |

F1–F3 are **process facts**; F4–F8 are **machine facts**; F9 is a **decision aid**. The final status (section 6) is derived from them and may never be "Installed" unless F7 is *passed*.

## 3. Exit codes: what is and is not evidenced

Phase 2B evidence (engine `installer/engine.ps1`, unchanged):

| Code(s) | Phase 2B handling | Evidence level |
|---|---|---|
| `0` | Success **of the process**; verification still required | Implemented in Phase 2B |
| `3010`, `1641` | Treated as *Requires restart* | Implemented in Phase 2B |
| WinGet reboot-required codes | Treated as *Requires restart* | Implemented in Phase 2B |
| "No applicable package/already installed" results | *Already installed*, only if detection finds the app; otherwise *present-not-verified* | Implemented in Phase 2B |
| WinGet "not found" | **Not retryable** | Implemented in Phase 2B |
| Any other code | `unknown-exit-code`, **retryable**, no assumption of success | Implemented in Phase 2B |

No additional numeric exit-code meaning is invented here. Any further mapping (for example specific WinGet HRESULT values) **requires technical validation** on a real device (RD series, NOT RUN).

## 4. Detection methods (evidence status)

| Method | Used in Phase 2B? | Evidence | Status in 3.0 |
|---|---|---|---|
| Machine-wide uninstall registration: match `DisplayName` against a pattern; read `DisplayVersion` | Yes (HKLM uninstall registration, as implemented) | Planned patterns are **unconfirmed on a real laptop** | Retained; **RTV** per application |
| Known executable path exists (`{PF}`/`{PF86}` placeholders) | Yes | Planned paths, **unconfirmed** | Retained; **RTV** |
| Office Click-to-Run configuration probe (`ProductReleaseIds` contains the target product) | Yes (`Probe-C2R`) | Implemented; not tested on a clean laptop | Retained; **RTV** |
| WinGet "list" detection of the package ID | Not the primary method | Not evidenced as a verification basis | **RTV**; may be an additional signal only, never sole proof |
| Executable file version or product-name metadata | Not in Phase 2B | Not evidenced | **RTV**; optional strengthening |
| Executable signature (Authenticode) of the application | Not in Phase 2B | Not evidenced; publisher names unconfirmed | **RTV**; optional |
| Service detection | Not in Phase 2B | **No service is evidenced for any of the six applications** | None defined; **do not invent**; mark "not applicable until validated" |

**Strength** (as in Phase 2B): *none* · *registration* · *executable* · *both*. 3.0 reports the strength with every verification.

## 5. Per-application model (the six approved applications — unchanged)

All applications are from the approved registry; **WinGet identifiers are exactly as approved** and no other application, ID, switch or source is introduced. Timeouts are the Phase 2B values.

| Application | Method / approved ID | Timeout | Registration check (planned, RTV) | Executable check (planned, RTV) | Maximum strength | Independent-verification **pass** rule |
|---|---|---|---|---|---|---|
| **Google Chrome** | WinGet `Google.Chrome` | 15 min | Uninstall `DisplayName` matching `^Google Chrome$` | `chrome.exe` under Program Files `...\Google\Chrome\Application\` (64-bit or x86 root) | both | Registration **or** executable found; **both** → full strength |
| **VLC Media Player** | WinGet `VideoLAN.VLC` | 15 min | `^VLC media player$` | `vlc.exe` under `...\VideoLAN\VLC\` | both | As above |
| **WinRAR** | WinGet `RARLab.WinRAR` | 15 min | `^WinRAR( [0-9.]+)?( \((32\|64)-bit\))?$` | `WinRAR.exe` under `...\WinRAR\` | both | As above |
| **AnyDesk** (**IT Support profile only**) | WinGet `AnyDesk.AnyDesk` | 20 min | `^AnyDesk$` | `AnyDesk.exe` under Program Files (x86) or 64-bit root | both | As above; installed only when the IT Support profile is selected (restriction unchanged) |
| **HP Support Assistant** | WinGet `HP.SupportAssistant` | 30 min | `^HP Support Assistant$` | **None defined** (Phase 2B has an empty file list) | **registration only** | Registration found. Because no executable path is evidenced, the report says **"verified by registration only"**; adding an executable check **requires technical validation** (do not invent a path) |
| **Microsoft 365 Apps** | Office Deployment Tool path (ODT obtained through WinGet `Microsoft.OfficeDeploymentTool` as in Phase 2B), product `O365ProPlusRetail`, 64-bit, channel Current, language match-OS | 90 min | Click-to-Run configuration lists `O365ProPlusRetail` | **None defined** (no executable check in Phase 2B) | **click-to-run configuration** | Click-to-Run configuration lists the target product ("Target" state) |

**Pass rule detail (non-Office apps):** F4 passes if at least one planned method finds the application; the **strength** records which. If two methods exist and disagree (registration without executable, or the reverse), F7 = *passed with reduced strength* and F9 = Yes ("evidence disagrees; confirm manually"). If neither finds it: F8 = failed.

### 5.1 Microsoft Office rules (preserved)

- If Office of the **target** product is already present (Click-to-Run lists `O365ProPlusRetail`): **Already installed and verified**; nothing changed.
- If **any other** Office is present, or the Click-to-Run record is uncertain: **Requires manual intervention**. The tool **never uninstalls, replaces, repairs-over or overwrites** existing Office (standing requirement).
- Disk gate (minimum free space) and ODT availability handling as in Phase 2B.
- After the setup process returns, Office is re-probed. Exit 0 with the target product **not** found = *Installed but verification failed*, never success.
- Activation (staff sign-in) is outside the tool; the report never claims activation.
- The Click-to-Run probe location, the setup behaviour on a clean laptop and the interplay with an existing Office are **RTV** (RD series NOT RUN).

### 5.2 AnyDesk

AnyDesk is offered only in the IT Support profile. The verification model adds no behaviour; it does not change the profile restriction.

## 6. Deriving the final per-application status

Eleven dashboard states are shown during the session; the **final status** uses the Phase 2B status vocabulary extended by Finding 5's interruption statuses.

| Process facts | Machine facts (F4–F8) | Final status | F9 manual attention |
|---|---|---|---|
| Exit 0 | Verification **passed** | **Installed and verified** (strength shown) | No (Yes if strength disagrees) |
| Exit 0 | Verification **failed / not found** | **Installed but verification failed** | **Yes** |
| Exit 0 | Could not be checked (probe error) | **Installed but verification failed** (reason: could not check) | **Yes** |
| Exit "already installed" code, app detected | passed | **Already installed and verified** | No |
| Exit "already installed" code, app **not** detected | failed | **Failed** — present-not-verified | **Yes** |
| Restart code (3010, 1641, WinGet reboot codes) | passed or not yet checkable | **Requires restart** (verification repeated after restart by a new session or manual re-check) | **Yes** |
| Other non-zero code | detected and verified anyway | Reported as **Installed and verified** with the note "installer returned code N; independent verification passed" and F9 = **Yes** (the disagreement is shown, not hidden) | Yes |
| Other non-zero code | not detected | **Failed** (`unknown-exit-code`; retryable) | Yes |
| Timed out | detected + verified | **Installed and verified** with note "installer still running at timeout" and F9 = Yes | Yes |
| Timed out | not detected | **Requires manual attention — timed out** | Yes |
| Not started (skipped: low disk, no WinGet, not selected, restricted profile) | — | **Skipped** (reason) | per reason |
| Other Office present | — | **Requires manual intervention** | Yes |
| Interrupted session | detection after the fact | See Resilience design section 4 labels | per label |

**Consequences for the report:** an application is **never** reported as installed because of an exit code alone. A single line in the report reads, for example, *"Installer started 10:02:11; completed 10:07:48 (5 min 37 s); exit code 0; application detected (registration + executable); version detected 〈value from the machine〉; independent verification passed; manual attention: none."* (Example wording only; values are placeholders and come from the machine at run time.)

## 7. Mapping to the eleven dashboard states

| Dashboard state | When |
|---|---|
| Not selected | Not in the queue |
| Queued | In the queue |
| Preparing | Pre-flight checks (disk, state check) |
| Downloading | Only if the engine can detect a download phase; otherwise omitted (no invented phase or progress) |
| Installing | Installer process running (F1 true, F2 false) |
| Verifying | Independent detection running (F4–F6) |
| Installed successfully | F7 passed with exit as in section 6 (labels: *Installed and verified* / *Already installed and verified*) |
| Failed | F8 failed, or non-retry-able failure |
| Retry pending | A retryable failure awaiting the next round (at most 3 rounds; retry rechecks state first) |
| Skipped | Skipped for a stated reason |
| Requires manual attention | F9 = Yes and no automatic path remains (includes *Installed but verification failed*, *Requires restart*, timed out, interrupted) |

## 8. Report fields (extends installation result schema 3, `PHD-3.0-CATALOGUE-AND-MANIFEST-SCHEMAS.md` section 7 and 7D)

Per application: `appId`, `name`, `method`, `wingetId` (where applicable), `installerStarted` (bool, time), `installerCompleted` (bool, time), `durationSeconds` or `null` (with `durationUnknownReason`), `exitCode`, `exitCodeMeaning` (only if evidenced, else `null`), `packageDetected`, `versionDetected` (value or `null`), `versionSource`, `executableVerified` (`true`/`false`/`notApplicable`), `serviceVerified` (`notApplicable` unless validated), `verificationStrength` (`none`/`registration`/`executable`/`both`/`click-to-run`), `independentVerification` (`passed`/`failed`/`notChecked`), `manualAttention` (bool, reason), `finalStatus`, `attempts`, `errors[]`. Session level: `sessionId`, `releaseVersion`, `releaseRecordReference`, `catalogueSequence`, `sessionOutcome` (`completed`/`cancelled`/`interrupted`/`failed`), `interruptionCause`. These fields are added to schema 3 as section 7D of the schemas document; the JSON Schema entry is a Phase 1 design task and **is not implemented**. Fields already in schema 3 (bundle, profileId, helper, catalogueRef, `verification` with `method`, `strength`, `found`) are kept.

## 9. Not invented

No package ID, registry path, executable path, switch, service name or detection method beyond those in the Phase 2B registry/engine has been added. Items beyond them are labelled **RTV**.

## 10. Cross-references

`PHD-3.0-SESSION-RESILIENCE-DESIGN.md` · `PHD-3.0-TECHNICAL-DESIGN.md` (3.3, 4.0) · Phase 2B `site/js/registry.js`, `installer/engine.ps1` (unchanged) · Tests AT-V1 to AT-V14 · Decisions ADR-3-44 to ADR-3-45 · Risks RK-15 to RK-17 · Approvals OA-79 to OA-80.
