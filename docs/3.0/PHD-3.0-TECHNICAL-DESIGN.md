# PHD Installer 3.0: Technical Design

**Status: DESIGN ONLY, PROPOSED.** No code exists for any item below.

## 1. Solution layout (new projects, added in later phases)

| Project | Type | Responsibility |
|---|---|---|
| `PHD.Installer.App` | WPF executable | Ten screens, view models, session state, launches the helper, shows sanitised progress |
| `PHD.Installer.Engine` | Class library | Preflight, WinGet resolution, install, verify, retry, timeouts (the Phase 2B logic, ported behind interfaces) |
| `PHD.Installer.Elevation` | Console executable (no UI) | Elevated entry point, request validation, protected folders, mutex, pipe server, runs the engine |
| `PHD.Installer.Catalogue` | Class library | Schema models, bundle signature verification, expiry and sequence checks, profile expansion |
| `PHD.Installer.Reporting` | Class library | JSON report (schema 3), sanitised completion report, log writer |
| `PHD.Installer.Contracts` | Class library | Pipe message types and strict validators shared by App and Helper |
| Test projects | xUnit | Unit, integration (fake probes), security (hostile inputs); Windows tests are separate and manual or scripted on real machines |

Dependencies point inwards: App and Elevation reference Engine, Catalogue, Reporting, Contracts. Engine never references WPF.

## 2. Language, runtime, packaging

- **.NET 10 LTS** (verified: .NET 8 and .NET 9 end support on 10 November 2026; .NET 10 is supported through November 2028). WPF is part of .NET on Windows.
- **Self-contained, win-x64** publish so a fresh laptop needs no runtime. Size has not been measured; expect tens to low hundreds of MB; measure in Phase 2. Trimming is not assumed (WPF trimming support is limited).
- **No installer package technology** is proposed (no MSI or MSIX authoring tool), to avoid licence and signing uncertainty. Distribution is a zip containing the app, the helper and a checksum file, from a channel IT controls.
- **Build tooling:** .NET SDK and VS Code (both free). Visual Studio Community is **not assumed** (its licence restricts proprietary development in enterprise-size organisations; see register).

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
| 8 | Progress | Per-app state, elapsed time, timeout countdown | From sanitised helper events only |
| 9 | Verification results | Status per app (Phase 2B statuses), reason, retry offer | Retry only for retryable results, after a state re-check |
| 10 | Completion | Overall result, restart-needed flag, where the reports are, export of the sanitised report | Never restarts Windows |

**Look and feel.** Clean corporate layout, consistent spacing, clear status colours with text labels (not colour alone), keyboard navigation and screen-reader names. **PHD brand colours and logo are not invented** (D8): neutral styling and placeholders until the official assets are supplied.

## 4. Engine design (from Phase 2B)

Phase 2B's structure (data, probes, logic, run) maps to C# as:

- **Probes become interfaces** (`IWindowsProbe`: OS build, disk, registry, files, process run with timeout, ACL, mutex, WinGet discovery). The engine depends only on these; tests supply fakes exactly as Phase 2B's `Probe-*` overrides do.
- **Logic stays pure** (status decisions, retry eligibility, exit codes, summary and report construction).
- **Statuses, reason codes, retry rules, timeouts, grace wait, no-kill rule, state check before retry** are carried over unchanged (see the migration matrix).
- **Result object** keeps the Phase 2B fields plus catalogue fields (approved version, source, hash status).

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

See `PHD-3.0-ACCEPTANCE-TEST-PLAN.md`. Summary: xUnit with fake probes for engine, catalogue and contract tests; hostile-input security tests; Phase 2B scenarios reused as conformance cases; Windows tests recorded as evidence, never inferred from fakes.

## 9. Performance and size

Nothing measured. Assumptions to test: start-up time, memory, self-contained size, bundle load time, and the duration of Office installs against the 90 minute limit.

## 10. Accessibility and localisation

English only. Keyboard operation, visible focus, text status labels, high-contrast friendly styling. No localisation planned.
