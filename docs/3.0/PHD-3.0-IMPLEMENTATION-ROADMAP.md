# PHD Installer 3.0: Implementation Roadmap

**Status: DESIGN ONLY, PROPOSED.** No phase below is authorised except Phase 1 (this design) once you approve it. Every phase ends at an exit gate that needs your explicit approval before the next begins. All tooling is free. Durations are deliberately not estimated: they depend on test-machine and account availability that I cannot see.

## Phase 0: Complete and review Phase 2B Windows validation

| | |
|---|---|
| Objectives | Learn how Phase 2B really behaves on Windows, especially WinGet in the ADMIN context |
| Tasks | Testers run RD-01 to RD-07 (execution guide ready); review evidence; calibrate detection rules with `Get-InstallState.ps1`; record WinGet exit codes seen; decide R1/R2/R3 for WinGet if RD-03/04 fail; add a **clean Windows 11 Smart App Control test** (unsigned and self-signed sample executable) |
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
| Tasks | Create solution on a new branch; Catalogue project (models, bundle signature and expiry verification, profile expansion); UI shell and navigation; fake engine; first signed development bundle from the registry values; xUnit unit and security tests |
| Dependencies | Phase 1 approval; .NET 10 SDK and VS Code |
| Deliverables | Dev build (unsigned), bundle and tooling, test report |
| Acceptance criteria | Hostile bundle tests rejected; screens navigate; no install code present; Windows launch test recorded |
| Security risks | Key handling for the development key; unsigned executable warnings |
| Zero-cost tooling | .NET SDK, WPF, xUnit, VS Code, built-in crypto |
| Exit criteria | Review of the build and tests |

## Phase 3: Installation engine migration and integration

| | |
|---|---|
| Objectives | Real installs through the helper |
| Tasks | Embed the Phase 2B engine under the helper (strategy step 1); helper, UAC launch, protected folders, mutex; request schema and validation; sanitised events (file or pipe, decision); then port modules in the order in the migration matrix with conformance tests |
| Dependencies | Phase 0 evidence; Phase 2 foundation |
| Deliverables | Helper, engine integration, conformance suite, Windows evidence per ported module |
| Acceptance criteria | Chrome-only provisioning works TECH + ADMIN on the controlled environment; all six apps verified later; statuses and reports match Phase 2B contract tests |
| Security risks | Elevation surface; TOCTOU; WinGet context |
| Zero-cost tooling | As above plus Pester and existing diagnostic scripts |
| Exit criteria | Acceptance tests AT-E series passed on Windows with evidence |

## Phase 4: Web management portal

| | |
|---|---|
| Objectives | Static portal for catalogue, profiles, request builder and local audit viewer |
| Tasks | Extend existing `site/` (no framework unless it gives a clear advantage; none identified); read the signed bundle; request builder; audit viewer with client-side file reading; privacy review by the DPO |
| Dependencies | Schemas approved (Phase 1) |
| Deliverables | Portal on a branch, tests, no deployment |
| Acceptance criteria | Portal shows only bundle data; no data leaves the browser; request files validate against the schema |
| Security risks | Misleading display if the portal is compromised; content security policy |
| Zero-cost tooling | Existing HTML, CSS, JavaScript; jsdom tests |
| Exit criteria | Review; deployment still needs separate approval |

## Phase 5: Portal and desktop integration

| | |
|---|---|
| Objectives | The app consumes portal-published bundles and request files; the portal reads app reports |
| Tasks | Bundle download and verification flow; request import; report import; version and expiry handling; offline behaviour |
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
| Tasks | Full acceptance test plan: security, Windows 10/11, standard and admin contexts, Smart App Control, AppLocker/WDAC if PHD uses them, antivirus behaviour, concurrency, ACLs, log disclosure, pipe ACL, UAC decline, timeouts with real installers |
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
| Tasks | Choose signing path within zero cost (internal certificate, pinned thumbprint, managed-machine trust); document what remains untrusted; package as zip with checksum; pilot with IT only; collect feedback; release record |
| Dependencies | Phases 0 to 6; decisions on custody |
| Deliverables | Pilot package, release record, pilot report |
| Acceptance criteria | Pilot completes on enrolled and unenrolled test machines with the warnings documented |
| Security risks | Software signing key; unknown-publisher prompts; Smart App Control |
| Zero-cost tooling | Built-in signing tools with a self-signed or internal certificate |
| Exit criteria | You decide whether to widen the pilot. **Production readiness is not claimed by this plan** |

## Cross-phase rules

No deploy, no merge to `main`, no publish without separate written approval; no new application without the approval workflow; no purchase; the Phase 2B generator stays working until you approve its retirement.
