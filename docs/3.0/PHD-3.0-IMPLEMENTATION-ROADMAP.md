# PHD Installer 3.0: Implementation Roadmap

> **Design Review Remediation (2026-11-23):** Signing wording corrected; remediation note added. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Amendment A2 (2026-11-22, overriding):** `PHD-Installer.exe` is a genuine native Windows application and the **only primary downloadable product**; the portal's primary job is to give access to that real executable (never a generated script); PowerShell may be an internal, hidden component only; the elevated helper may be a separate signed executable behind the one window; the Phase 2B `.cmd` generator is legacy and is not presented as PHD Installer 3.0. Zero cost is unchanged. See `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md`.

**Final readiness review (2026-11-22):** the hash on a download page is **informational only**; trust comes from a signed release manifest verified independently (IT Verification Record). Decision 26 is resolved as a **protected-location rule**. Decision 27 is resolved as a **policy** (no security setting weakened, no public-trust claim). Catalogue rollback has no override. See `PHD-3.0-FINAL-DESIGN-READINESS.md`.

**Amendment A1 (2026-11-22):** the single-window `PHD-Installer.exe` dashboard is a mandatory acceptance requirement (AT-M series) and shapes Phases 2, 3, 6 and 7. The `.cmd` generator is legacy and never primary.

**Status: DESIGN ONLY, PROPOSED.** No phase below is authorised except Phase 1 (this design) once you approve it. Every phase ends at an exit gate that needs your explicit approval before the next begins. All tooling is free. Durations are deliberately not estimated: they depend on test-machine and account availability that I cannot see.

## Phase 0: Complete and review Phase 2B Windows validation

| | |
|---|---|
| Objectives | Learn how Phase 2B really behaves on Windows, especially WinGet in the ADMIN context |
| Tasks | Testers run RD-01 to RD-07 (execution guide ready); review evidence; calibrate detection rules with `Get-InstallState.ps1`; record WinGet exit codes seen; decide R1/R2/R3 for WinGet if RD-03/04 fail; add a **clean Windows 11 Smart App Control and SmartScreen test** following `PHD-3.0-WINDOWS-SECURITY-VALIDATION-GUIDE.md` (unsigned and self-signed stand-in test executable, no security setting weakened); run the Microsoft 365 checks in `PHD-3.0-MICROSOFT365-DISTRIBUTION-VALIDATION.md` |
| Dependencies | Controlled test machine(s), TECH and ADMIN accounts |
| Deliverables | Completed results record; updated Phase 2B report and GO/NO-GO; Smart App Control finding |
| Acceptance criteria | Each RD recorded as Pass, Fail, Differs or N/A with evidence; no invented results |
| Security risks | Test builds are unsigned; use test machines only |
| Zero-cost tooling | Existing VM or test laptop, built-in Windows tools, existing scripts |
| Exit criteria | You approve the evidence review and the operating model (M3a or its replacement) |

## Phase 1: Architecture and technical specification

| | |
|---|---|
| Objectives | Agree the 3.0 design |
| Tasks | Review the ten documents; answer the decisions in `PHD-3.0-ARCHITECTURE-DECISIONS.md`; confirm Visual Studio licensing position (legal); confirm GitHub plan and Netlify account facts |
| Dependencies | Phase 0 findings for the elevation and signing sections |
| Deliverables | Approved architecture, decisions recorded |
| Acceptance criteria | Every blocking decision answered |
| Security risks | None (documents) |
| Zero-cost tooling | Markdown, Mermaid |
| Exit criteria | Written approval to start Phase 2 |

## Phase 2: Native desktop application foundation

| | |
|---|---|
| Objectives | A running WPF shell that verifies a signed catalogue and shows the ten screens with no installing |
| Tasks | Create solution on a new branch; Catalogue project (models, bundle signature and expiry verification, profile expansion); UI shell, navigation and the **single-window dashboard driven by a simulated engine** (scripted events for all eleven states, timings and cancel, no real installs); first signed development bundle from the registry values; xUnit unit and security tests |
| Dependencies | Phase 1 approval; .NET 10 SDK and VS Code |
| Deliverables | Dev build (unsigned), bundle and tooling, test report |
| Acceptance criteria | Hostile bundle tests rejected; screens navigate; no install code present; the dashboard shows all eleven states with independent timings and stays responsive under a flood of simulated events; `PHD-Installer.exe` launches on Windows with no console; single-file self-extraction behaviour recorded (AT-M1, M3, M5, M6, M11, M17 on the simulated engine) |
| Security risks | Key handling for the development key; unsigned executable warnings |
| Zero-cost tooling | .NET SDK, WPF, xUnit, VS Code, built-in crypto |
| Exit criteria | Review of the build and tests |

## Phase 3: Installation engine migration and integration

| | |
|---|---|
| Objectives | Real installs through the helper |
| Tasks | **Port the Phase 2B rules into the C# session orchestrator** (the PowerShell engine stays frozen as reference); helper mode, UAC launch, protected folders, mutex; request and cancel schema and validation; **live event channel over the ACL-protected pipe with heartbeat and session snapshot**; connect the dashboard to real events; then port probes in the order in the migration matrix with conformance tests |
| Dependencies | Phase 0 evidence; Phase 2 foundation |
| Deliverables | Helper, engine integration, conformance suite, Windows evidence per ported module |
| Acceptance criteria | Chrome-only provisioning works TECH + ADMIN on the controlled environment, observed in the single dashboard window with live state, start, finish and duration; all six apps verified later; statuses and reports match Phase 2B contract tests; AT-M1 to AT-M10 progress toward pass |
| Security risks | Elevation surface; TOCTOU; WinGet context |
| Zero-cost tooling | As above plus Pester and existing diagnostic scripts |
| Exit criteria | Acceptance tests AT-E series passed on Windows with evidence |

## Phase 4: Web management portal

| | |
|---|---|
| Objectives | Static portal for catalogue, profiles, request builder and local audit viewer |
| Tasks | Build the 3.0 portal in its **own new folder** (proposed `apps/portal/`; `site/` is the Phase 2B generator and is not extended; no framework unless it gives a clear advantage; none identified): **download page for the real `PHD-Installer.exe`** (version, SHA-256, release notes, from the signed release manifest); decide where the file is hosted; read the signed bundle for catalogue and profile views; optional request file; audit viewer with client-side file reading; **keep the Phase 2B generator out of the 3.0 portal (repository only, decision 23); publishing the 3.0 portal requires your separate approval to repoint the Netlify publish directory**; privacy review by the DPO |
| Dependencies | Schemas approved (Phase 1) |
| Deliverables | Portal on a branch, tests, no deployment |
| Acceptance criteria | Portal shows only bundle data; no data leaves the browser; request files validate against the schema; the download page serves the real executable with a matching hash; no script is generated or offered (AT-D2 to AT-D4) |
| Security risks | Misleading display if the portal is compromised; content security policy |
| Zero-cost tooling | Existing HTML, CSS, JavaScript; jsdom tests |
| Exit criteria | Review; deployment still needs separate approval |

## Phase 5: Portal and desktop integration

| | |
|---|---|
| Objectives | The app consumes portal-published bundles and request files; the portal reads app reports |
| Tasks | **Bundle fetch (data only) and import flow with the full verification**; embedded-bundle fallback; request import; report import; version and expiry handling; offline behaviour (AT-D5, AT-D6) |
| Dependencies | Phases 3 and 4 |
| Deliverables | Integrated flow, test evidence |
| Acceptance criteria | Expired, replayed and tampered bundles blocked; offline use with a local bundle works |
| Security risks | Download path; sequence rollback on fresh machines |
| Zero-cost tooling | Existing |
| Exit criteria | Integration acceptance tests passed |

## Phase 6: Security and Windows testing

| | |
|---|---|
| Objectives | Prove the controls on real machines |
| Tasks | Full acceptance test plan, **including the mandatory AT-M1 to AT-M17 single-window series with screen recordings**: security, Windows 10/11, standard and admin contexts, Smart App Control, AppLocker/WDAC if PHD uses them, antivirus behaviour, concurrency, ACLs, log disclosure, pipe ACL, UAC decline, timeouts with real installers |
| Dependencies | Phases 3 to 5 |
| Deliverables | Evidence pack, defect list, security findings, updated GO/NO-GO |
| Acceptance criteria | No open high-severity defect; every claimed control has Windows evidence |
| Security risks | The test itself installs software; use disposable machines |
| Zero-cost tooling | Hyper-V where the edition has it, existing test machines, Pester, built-in tools |
| Exit criteria | Your approval of the evidence |

## Phase 7: Signing strategy, packaging and controlled IT pilot

| | |
|---|---|
| Objectives | A pilot on IT-owned machines |
| Tasks | Choose signing path within zero cost (self-signed code-signing certificate S1 with a thumbprint held by the Release Verifier; any managed-machine trust is a separate owner approval; no internal CA is assumed); document what remains untrusted; publish `PHD-Installer.exe` with its SHA-256 (no zip-of-scripts experience); pilot with IT only; collect feedback; release record |
| Dependencies | Phases 0 to 6; decisions on custody |
| Deliverables | `PHD-Installer.exe` pilot package, release record, pilot report |
| Acceptance criteria | Pilot completes on enrolled and unenrolled test machines with the warnings documented |
| Security risks | Software signing key; unknown-publisher prompts; Smart App Control |
| Zero-cost tooling | Built-in signing tools with a self-signed code-signing certificate |
| Exit criteria | You decide whether to widen the pilot. **Production readiness is not claimed by this plan** |

## Cross-phase rules

The 3.0 product is the native `PHD-Installer.exe` single-window application; the Phase 2B `.cmd` generator is kept in the repository only (legacy, not an operational fallback, not in the 3.0 portal); acceptance requires AT-M1 to AT-M10; no deploy, no merge to `main`, no publish without separate written approval; no new application without the approval workflow; no purchase; the Phase 2B generator and its tests stay in the repository unchanged until you approve any retirement.

## Design review remediation note (2026-11-23)

Phase 1 specification work additionally covers: signing and key management design (no keys are generated in Phase 1), the offline verification procedure and verifier tool decision (OD-28), the technician workflow and protected-folder placement, session resilience, and the application verification model with report schema 3. Phase 0 gains checklist items P0-22 to P0-28 and Windows series G and H. No phase begins without its gate.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Signing wording corrected; remediation note added. |
