# PHD Installer 3.0: Technical Design

> **Design Review Remediation (2026-11-23):** Section 4.0.11 added (resilience and verification pointers). Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY, PROPOSED.** No code exists for any item below.

**Amendment A2 (2026-11-22, overriding):** `PHD-Installer.exe` is a genuine native Windows application and the **only primary downloadable product**; the portal's primary job is to give access to that real executable (never a generated script); PowerShell may be an internal, hidden component only; the elevated helper may be a separate signed executable behind the one window; the Phase 2B `.cmd` generator is legacy and is not presented as PHD Installer 3.0. Zero cost is unchanged. See `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md`.

**Amendment A2, decision resolution (2026-11-22):** decisions 22 to 25 are recorded as provisional direction (Microsoft 365 for the executable, Netlify for the portal only; legacy generator in the repository only; signed data-only catalogue updates by HTTPS and import; separate catalogue and release signing identities). See `PHD-3.0-RELEASE-ARCHITECTURE.md` and `PHD-3.0-DECISION-REGISTER.md`.

**Final readiness review (2026-11-22):** the hash on a download page is **informational only**; trust comes from a signed release manifest verified independently (IT Verification Record). Decision 26 is resolved as a **protected-location rule**. Decision 27 is resolved as a **policy** (no security setting weakened, no public-trust claim). Catalogue rollback has no override. See `PHD-3.0-FINAL-DESIGN-READINESS.md`.

**Amendment A1 (2026-11-22):** the dashboard (sections 3.1 to 3.6), the orchestration model (4.0) and the packaging statement in section 2 are new or changed. The product is `PHD-Installer.exe`; the single-window live installation experience is a mandatory acceptance requirement.

## 1. Solution layout (new projects, added in later phases)

| Project | Type | Responsibility |
|---|---|---|
| `PHD.Installer.App` | WPF executable | Ten screens, view models, session state, launches the helper, shows sanitised progress |
| `PHD.Installer.Engine` | Class library | **Session orchestrator**, per-application runners and state machines, preflight, WinGet resolution, install, verify, retry, timeouts, event production (the Phase 2B logic, ported behind interfaces) |
| `PHD.Installer.Elevation` | Entry-point mode of `PHD-Installer.exe` (`--elevated-helper`, **no UI loaded**); decision: or a second executable | Elevated entry point, request validation, protected folders, mutex, pipe server, hosts the session orchestrator |
| `PHD.Installer.Catalogue` | Class library | Schema models, bundle signature verification, expiry and sequence checks, profile expansion |
| `PHD.Installer.Reporting` | Class library | JSON report (schema 3), sanitised completion report, log writer |
| `PHD.Installer.Contracts` | Class library | Pipe request, cancel and **event** types and strict validators shared by App and Helper |
| Test projects | xUnit | Unit, integration (fake probes), security (hostile inputs); Windows tests are separate and manual or scripted on real machines |

Dependencies point inwards: App and Elevation reference Engine, Catalogue, Reporting, Contracts. Engine never references WPF.

## 2. Language, runtime, packaging

- **.NET 10 LTS** (verified: .NET 8 and .NET 9 end support on 10 November 2026; .NET 10 is supported through November 2028). WPF is part of .NET on Windows.
- **Self-contained, win-x64** publish so a fresh laptop needs no runtime. Size has not been measured; expect tens to low hundreds of MB; measure in Phase 2. Trimming is not assumed (WPF trimming support is limited).
- **Distribution.** The product is delivered as **`PHD-Installer.exe`** (one executable, UI mode and elevated-helper mode) with a published SHA-256, from a channel IT controls. **Open technical issue:** a self-contained single-file WPF publish may extract native files at start-up; where they land and whether the elevated process would load files a standard user can modify must be tested in Phase 2. If unacceptable, the decision is between a protected side-file layout (still launched through `PHD-Installer.exe`) and another packaging. No MSI or MSIX authoring tool is proposed (licence and signing uncertainty). The executable has **its own graphical interface and contains everything** (section 2A); the technician never receives a script.
- **Build tooling:** .NET SDK and VS Code (both free). Visual Studio Community is **not assumed** (its licence restricts proprietary development in enterprise-size organisations; see register).

## 2A. What is inside `PHD-Installer.exe`

| Capability | Where it lives |
|---|---|
| Ten screens and the installation dashboard | WPF UI in the executable |
| Application catalogue and department profiles | Embedded signed bundle (works offline); a newer bundle may be fetched as data from the portal or imported from a file; accepted only after signature, key, schema, expiry and sequence checks |
| Installation orchestration, per-application live status, elapsed-time tracking | Session orchestrator (elevated helper) feeding the dashboard |
| Independent verification and final reporting | Engine and reporting libraries in the executable |
| Elevated helper | A mode of the same executable (recommended) or a separate signed helper embedded in it and operating behind the one window (see elevation design 2A) |

**Rule.** The product contains no `.cmd`, `.bat` or `.ps1` that a technician is told to run, and it does not generate or download such files.

## 2B. Catalogue updates, release checks and update channels (A2 decision resolution)

| Capability | Design |
|---|---|
| Catalogue sources | Embedded bundle, imported signed file, HTTPS GET of the signed bundle and detached signature from the portal's static files; data only |
| Verification order | Signature under a pinned catalogue key and signed `purpose` -> schema version -> expiry -> rollback sequence (floor = embedded sequence and release `minBundleSequence`) -> semantic rules. Any failure keeps the previous valid bundle |
| Old executable | A bundle's `minAppVersion` above the running version blocks provisioning with "Get the current PHD Installer from the portal" |
| Executable updates | **None.** No self-update, no download or launch of code by the app. A new release is downloaded by the technician through the portal |
| Verify a download | Optional screen: choose another `PHD-Installer.exe`, the app reads the signed release manifest with the pinned release key and reports match or mismatch of SHA-256, size and revoked status. It never runs the file |
| Protected location | The UI mode checks its own path before any elevation request and the helper checks it again after elevation; provisioning is disabled when the file or any parent folder is writable by a standard user or the path contains a junction or symbolic link (decision 26) |
| Helper | Mode of the same executable (recommended). If a separate embedded helper is chosen: copy to an admin-only folder, check build-time hash and Authenticode signature, open with writes denied, keep the handle open, launch that file; no file from the application folder is loaded |
| Network use | Only the catalogue GET, with a short timeout, no identifiers; failure is silent for provisioning because the embedded or imported bundle is used |

## 3. Application flow and screens

State machine in the App: `Welcome → TechnicianDevice → Profile → Catalogue → Selection → Review → Authorise → Progress → Verification → Completion`. Back is allowed until Authorise. After Authorise the flow is forward-only.

| # | Screen | Content | Rules |
|---|---|---|---|
| 1 | Welcome | Build channel and version, bundle version and expiry, trust status of the bundle (valid / expired / invalid) | An invalid or expired bundle blocks continuing; unsigned development builds show a permanent banner |
| 2 | Technician and device | Technician name (typed label), ticket reference, device label (read from the machine, editable label) | Free text is stored only as an audit label, length-limited, never used in a command |
| 3 | Department profile | The five profiles | Selecting a profile pre-selects only approved, eligible apps |
| 4 | Approved catalogue | Name, publisher, version, installer type, verification method, restricted flag | Pending or deprecated apps shown as unavailable |
| 5 | Selection | Tick or untick approved apps | AnyDesk selectable only where the profile allows it |
| 6 | Review | Final list, disk estimate, timeouts, existing-install detection (read-only) | Shows what will be skipped as already installed |
| 7 | Administrator authorisation | Explains what happens, then launches the helper through UAC | Never shows a password field; decline is handled |
| 8 | **Installation dashboard** | One row per selected application with live state, operation, timings and outcome; overall counters and session timer (sections 3.1 to 3.4) | Rendered only from ordered structured helper events; never from console text shown to the user |
| 9 | Verification results | Verification result reported **separately** from the installer result for each app (method, strength, found or not), plus the Phase 2B status, reason and retry offer | Retry only for retryable results, after a state re-check |
| 10 | Completion | **Final results summary**: every application's outcome with start, finish and duration, session duration, failure reasons, restart-needed flag, where the reports are, export of the sanitised report | Never restarts Windows; the report records every selected application |

**Look and feel.** Clean corporate layout, consistent spacing, clear status colours with text labels (not colour alone), keyboard navigation and screen-reader names. **PHD brand colours and logo are not invented** (D8): neutral styling and placeholders until the official assets are supplied.

### 3.1 Installation dashboard (screens 7 to 10 in one window)

```
+--------------------------------------------------------------------------------+
| PHD Installer      Session 00:14:32      Selected 6  Done 2  Installing 1       |
|                                          Waiting 2   Failed 1   [Cancel...]      |
|  Overall: 3 of 6 finished  [=========-------------]  (count based, not a time    |
|                                                      estimate)                  |
+--------------------------------------------------------------------------------+
| [Ch] Google Chrome      Installed successfully   start 10:02  end 10:05  00:03:01 |
| [VL] VLC                Verifying                start 10:05            00:00:20 |
| [AD] AnyDesk            Installing (elapsed 00:04:11, limit 20 min)               |
| [HP] HP Support Assist. Queued                                                    |
| [WR] WinRAR             Failed  installer-error  attempt 1 of 3  Retry pending    |
| [365] Microsoft 365     Queued                                                    |
+--------------------------------------------------------------------------------+
| Helper: connected (heartbeat 2 s ago)                         [Open report]      |
+--------------------------------------------------------------------------------+
```

The window stays interactive (scroll, expand a row for details, open the sanitised report location). Nothing in it is a separate console.

### 3.2 Application states

Eleven states. Each application is in exactly one at any time and has an independent timeline.

| # | UI state | Meaning | Phase 2B status and reason it maps from |
|---|---|---|---|
| 1 | Not selected | In the catalogue, not ticked. Shown on the catalogue and selection screens and in a collapsed group on the dashboard | (no result) |
| 2 | Queued | Selected, waiting for its turn | (no result yet) |
| 3 | Preparing | Per-app checks before installing: existing-install detection, disk space, WinGet resolution in the elevated context, dependency and pending-restart checks | (no result yet) |
| 4 | Downloading | **Only when the method can tell** (see 4.0.10). Otherwise the row goes straight to Installing with the label "Downloading and installing" | (no result yet) |
| 5 | Installing | Installer process running; operation text and elapsed time; timeout limit shown | (no result yet) |
| 6 | Verifying | Independent post-install check (executable or registration), reported separately | (no result yet) |
| 7 | Installed successfully | The app is verified present | *Installed and verified*; *Already installed and verified* (reasons `installed`, `already-present`, `verified-before-retry`; the row says which) |
| 8 | Failed | Terminal failure after retries are exhausted or declined, or not retryable | *Failed* (`installer-error`, `not-found`, `odt-not-found`, `script-error`, `unknown-exit-code`); *Installed but verification failed* (`verification-failed`) |
| 9 | Retry pending | A retryable result waiting for the technician's retry decision or the next round; shows attempt n of 3 and the reason | Retryable *Failed*, *Installed but verification failed*, retryable *Skipped* (`winget-unavailable`, `low-disk`). If the technician finishes without retrying, the row returns to Failed or Skipped |
| 10 | Skipped | Not attempted | *Skipped* (`winget-unavailable`, `low-disk`, `preflight-blocked`) and the new reason `cancelled-by-technician` |
| 11 | Requires manual attention | The tool must not or cannot proceed alone | *Requires manual intervention* (`office-architecture`, `office-other-present`, `present-not-verified`, `timeout-still-running`); *Requires restart* (`restart-required`, `restart-initiated`) shown as "Restart needed". **The tool never restarts Windows** |

Allowed transitions: Queued → Preparing → { Skipped | Manual attention | Installed successfully (already present) | Downloading → Installing | Installing } → Verifying → { Installed successfully | Failed | Retry pending | Manual attention }; Retry pending → Preparing (new attempt) or back to its terminal state. A terminal state is never silently overwritten.

### 3.3 Row content and where each item comes from

| Item | Source |
|---|---|
| Name and icon | Catalogue (icon: see 3.6) |
| Current state, operation text | Helper events |
| Download progress, installation progress | Only if measurable (4.0.10); else absent, never estimated |
| Verification state | Helper `verifying` and `verified` events, with the method and strength |
| Start time, completion time, elapsed | Start and completion are helper wall-clock timestamps in UTC (authoritative), shown in local time. **Duration is measured by the helper with a monotonic stopwatch** (immune to clock changes) and sent as a value; the UI never computes duration from its own clock. A row that is still running shows the helper's last reported elapsed value plus the time since the last event |
| Final outcome and failure reason | Phase 2B status and reason code with a plain-language message |
| Retry information | Attempt number, maximum, and whether the technician has been offered a retry |

### 3.4 Summary panel

Counters: total selected, completed (Installed successfully), currently installing, waiting (Queued and Preparing), failed (Failed), plus retry pending, skipped and manual attention. **Overall progress is count-based** (finished applications over selected), labelled as such; it is never converted into a time estimate. Session duration runs from the helper's session start; every application's duration is shown on its row and in the final summary.

### 3.5 Final results summary

On completion the dashboard becomes the results summary: per-application outcome, start, finish, duration, verification result and failure reason; overall status (`all-verified`, `needs-attention`, `blocked`); session duration; restart-needed flag; report locations. It is built from the same data as the admin report and the sanitised report, so the three cannot disagree.

### 3.6 Icons

The Phase 2B registry has only placeholder tiles (a short monogram and a colour), not logos. Per D8, **no brand colour or logo is invented**, and vendor logos are not copied from the web. Until IT supplies icon files whose use is permitted, rows use the neutral monogram tile. Where an icon is extracted from an already-installed executable, that is a post-install nicety, not a requirement.

## 4. Engine design (from Phase 2B)

Phase 2B's structure (data, probes, logic, run) maps to C# as:

- **Probes become interfaces** (`IWindowsProbe`: OS build, disk, registry, files, process run with timeout, ACL, mutex, WinGet discovery). The engine depends only on these; tests supply fakes exactly as Phase 2B's `Probe-*` overrides do.
- **Logic stays pure** (status decisions, retry eligibility, exit codes, summary and report construction).
- **Statuses, reason codes, retry rules, timeouts, grace wait, no-kill rule, state check before retry** are carried over unchanged (see the migration matrix).
- **Result object** keeps the Phase 2B fields plus catalogue fields (approved version, source, hash status).

### 4.0 Orchestration and live monitoring

**4.0.1 Process model.** The UI process (TECH) only renders. The orchestrator runs in the elevated helper process, so a slow or hung installer can never block the UI thread. The two exchange messages over the ACL-protected pipe (elevation design).

**4.0.2 Background execution and asynchronous orchestration.** `async`/`await` with `CancellationToken`; one runner object per application with its own state machine; a bounded in-memory event channel feeding the pipe writer; process exit awaited asynchronously; timers for elapsed time and heartbeat. No blocking waits on the UI side.

**4.0.3 Sequential by default.** Applications install **one at a time** by default. Reason: Windows Installer allows one transaction at a time, most WinGet installers use it, and concurrent installs risk "another installation in progress" failures, ordering conflicts and machine-wide state clashes. Only non-conflicting preparation (read-only state detection, WinGet resolution) may overlap, and only after Windows evidence shows it is safe. So "currently installing" is normally zero or one; the dashboard still handles more. **Decision D-SEQ.**

**4.0.4 Dependencies and order.** The catalogue gains `dependsOn` (IDs) and `installOrder`; none of the six apps declares a dependency. The orchestrator checks the pending-restart condition between applications; if Windows needs a restart before the next install can be trusted, the remaining applications stay Queued with a visible "restart needed" notice (never an automatic restart). Machine-wide scope is mandatory.

**4.0.5 Per-application state tracking.** The orchestrator owns the authoritative state (section 3.2); every transition emits an event and is recorded with a UTC timestamp. Start time is stamped when the application leaves Queued; completion when it enters a terminal state; duration is computed once from those two stamps.

**4.0.6 Structured progress events.** Ordered by a sequence number, each with UTC time, application ID, state, operation code, optional measurable progress, and a message code. Events carry no paths, user names, computer names or command output. A heartbeat event every 5 seconds shows the helper is alive; the UI marks the helper "not responding" after missed heartbeats (it does not kill anything). Schema in the schemas document.

**4.0.7 Timeouts.** As Phase 2B: per-application limit from the catalogue, 120 s grace, **never kill an install**, still-running becomes *Requires manual attention* (`timeout-still-running`). The row shows the limit and the time remaining before the grace period.

**4.0.8 Retry.** After the pass, retryable results move to *Retry pending* with attempt n of 3. The technician chooses **Retry** or **Finish**. Before any retry the orchestrator re-checks machine state (Phase 2B rule), so an app that is now present is verified and dropped, and WinGet is re-resolved.

**4.0.9 Cancellation and safe shutdown.** Cancel never kills an installer. It means: start nothing new; applications still queued become *Skipped* (`cancelled-by-technician`); the application currently installing continues to its end or its time limit, then is verified; the session then finishes normally with full logs and report. Closing the window mid-session warns; if the UI exits anyway, the helper keeps running to a safe end and the next launch can re-attach to the sanitised session snapshot. The UI cannot terminate the helper (different account), by design.

**4.0.10 What progress can be measured, per method.**

| Method | Download | Install | Display rule |
|---|---|---|---|
| `winget` | Bytes shown **only if** the output reliably gives a numeric pair (received and total); phase text ("Downloading", "Installing") only if the output reliably names it. **Neither is verified on a device** | Not measurable | If not parseable: "Installing (WinGet), elapsed mm:ss" |
| `office-odt` | Not exposed | Not exposed | "Installing Microsoft 365, elapsed mm:ss, limit 90 min". Microsoft's own setup window appears if `showSetupWindow` stays true (**D-ODT**: keep it, or hide it and rely on our dashboard; changing it alters Phase 2B Office behaviour so it needs your decision) |
| `vendor-installer` (disabled) | Measurable (the engine downloads the file itself) | Not measurable | Download bytes shown; install shows elapsed |

**Rule: no invented percentages.** A percentage or byte count is displayed only if both values come from the source. An animated indeterminate indicator is allowed, but it carries no number. WinGet output formats must be tested (RD-style tests) before any parsing is relied on.

### 4.0.11 Session resilience and per-application verification (added 2026-11-23)

Interruption handling (dashboard close or crash, helper crash, pipe loss, restart, power loss, hang, timeout, cancel, second session, partial installation at next launch) is specified in `PHD-3.0-SESSION-RESILIENCE-DESIGN.md`. Key rules for implementers: a write-ahead journal entry precedes every installer launch; nothing re-runs automatically after an interruption; a new UI never reattaches to a running helper; installers are never killed; a global single-session lock exists. The per-application facts F1 to F9, the final-status table and report schema 3 are specified in `PHD-3.0-APPLICATION-VERIFICATION-MODEL.md`. An exit code never decides success by itself. **Not implemented.**

### 4.1 Install methods

| Method | Behaviour in 3.0 |
|---|---|
| `winget` | As Phase 2B: resolve a working WinGet in the elevated context, `install --id <ID> --exact --silent` with agreements and non-interactive flags, timeout from the catalogue; exit codes interpreted with the unconfirmed table until RD evidence exists |
| `office-odt` | As Phase 2B: install the Office Deployment Tool through WinGet, write the configuration from catalogue values (`O365ProPlusRetail`, 64-bit, Current, MatchOS), run setup with the 90 minute limit. Existing Office is never uninstalled or replaced; uncertain Office states are *Requires manual intervention* |
| `vendor-installer` (MSI/EXE) | **Defined in the schema, disabled.** Enabling requires D3 controls: an approved HTTPS source, SHA-256, publisher signature, fixed arguments, no arbitrary URL or command. No catalogue entry may use it until you approve a specific application. **No URL or hash exists for any of the six apps** |

### 4.2 Same file verified is the same file executed (vendor-installer path, when ever enabled)

1. Create the file in the protected run folder.
2. Open it with a handle that denies write and delete sharing, and **keep that handle open**.
3. Hash from the handle; compare to the catalogue SHA-256.
4. Verify the Authenticode signature and the publisher identity.
5. Start the process from that path while the handle is still held, so the file cannot be replaced or altered between checks and execution.
6. Close the handle after the process exits; delete the run folder.

For WinGet, the package download and hash verification are done by WinGet itself; the engine adds independent post-install verification (file or registry evidence, and optionally the publisher of the installed main executable). A stricter "stage, verify, then run" mode using `winget download` is possible but needs installer-type knowledge per package, so it is **not** in the baseline.

### 4.3 PowerShell policy (Amendment A2)

PowerShell may be an **internal implementation component**; it must not become the technician-facing application.

1. **Baseline: none.** C# calls WinGet and the Office Deployment Tool directly, uses .NET APIs for ACLs, mutex and registry reads.
2. If a task ever needs PowerShell: fixed, reviewed script text embedded in the signed executable; started hidden (no window); no user input flows into it; output parsed by the engine, never shown to the technician; the scripts are covered by the same tests and static scan as other code.
3. The Phase 2B PowerShell engine stays frozen in the repository as reference and conformance oracle. It is not part of the 3.0 product and not an operational fallback.
4. Windows PowerShell 5.1 compatibility matters only for such embedded components; it is not a runtime requirement of the executable.
5. The Phase 2B RD test scripts (`Test-ElevationContext.ps1`, `Get-InstallState.ps1`) are **IT validation tooling**, not part of the product.

## 5. Logging and reports

- Root `C:\ProgramData\PHD Installer` (name change from `PHD Onboarding` is a decision; migration of existing logs is not needed). Same ACL model as Phase 2B: SYSTEM and Administrators full, no inheritance, owner Administrators, reparse-point and owner checks, read-back verification.
- `logs` (full, admin-only), `state` (admin-only), `summary` (sanitised, readable), `run` (per-run staging, admin-only, removed after).
- **Report schema 3** extends Phase 2B schema 2 with catalogue identity (bundle version, sequence, key ID), profile ID, request label fields, and helper identity fields. See the schemas document.
- **Sanitised completion report** keeps the Phase 2B allow-list approach (no computer or user names, paths, or command output).
- Exit codes unchanged in meaning (0 all verified, 1 attention needed, 2 blocked or environment refused, 3 not administrator or refused loop).

## 6. Configuration

All policy values (timeouts, disk thresholds, minimum Windows build, grace and probe timeouts) live in the signed catalogue or in constants compiled into the helper. **No user-editable settings file** can change a security-relevant value.

## 7. Error handling

Errors surface as reason codes with a short user-safe message; details go only to the admin-only log. No stack traces, paths or account names in the UI or the sanitised report.

## 8. Testing approach

See `PHD-3.0-ACCEPTANCE-TEST-PLAN.md`; **the single-window experience (series AT-M) is a mandatory acceptance gate**. Summary: xUnit with fake probes for engine, catalogue and contract tests; hostile-input security tests; Phase 2B scenarios reused as conformance cases; Windows tests recorded as evidence, never inferred from fakes.

## 9. Performance and size

Nothing measured. Assumptions to test: start-up time, memory, self-contained size, bundle load time, and the duration of Office installs against the 90 minute limit.

## 10. Accessibility and localisation

English only. Keyboard operation, visible focus, text status labels, high-contrast friendly styling. No localisation planned.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Section 4.0.11 added (resilience and verification pointers). |
