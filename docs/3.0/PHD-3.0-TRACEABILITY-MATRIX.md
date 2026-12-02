# PHD Installer 3.0 — Traceability Matrix

**Status:** Design only. Traces standing requirements to decisions, risks, tests and approval items. "Tests" are **planned**; every test is **NOT RUN**.
**Added by:** Design Review Remediation (2026-11-23).

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. |

## 1. Standing requirements (REQ) → decisions, risks, tests, approvals

| REQ | Requirement | Decisions / documents | Risks | Tests | Approvals |
|---|---|---|---|---|---|
| REQ-01 | Genuine native Windows desktop app, `PHD-Installer.exe` | ADR-3-01 to 3-05; System Architecture 2A | RK-24 | AT-D1, AT-D2, AT-M1 | G0 |
| REQ-02 | One graphical window for the session | ADR-3-06; Technician workflow; Resilience | RK-10, RK-14 | AT-M1–M17, AT-P7, AT-R1–R14 | G0, OA-78 |
| REQ-03 | Per-app status, start, end, duration, verification, error | Application Verification Model; Technical design 3.3 | RK-15, RK-16 | AT-V1–V14, AT-M series | OA-79 |
| REQ-04 | No fabricated progress percentages | Technical design 3.3; Resilience 1 | RK-14 | AT-M series, AT-R7 | — |
| REQ-05 | PowerShell internal only; no CMD/BAT/PS1 for technicians | Technical design 4.3; ADR-3-07 | — | AT-D2, AT-D8 | — |
| REQ-06 | Generator stays in repo only, never in 3.0 portal | ADR-3-28 (decision 23) | RK-20, RK-28 | AT-D4, AT-D16 | Dec 23 |
| REQ-07 | Six approved apps and policies unchanged | Application Verification Model 5 | RK-16 | AT-V5–V10 | — |
| REQ-08 | Existing Office never uninstalled or replaced | Verification Model 5.1 | RK-16 | AT-V6, AT-V7 | — |
| REQ-09 | AnyDesk only in IT Support profile | Verification Model 5.2 | — | AT-V8 | — |
| REQ-10 | Zero additional expenditure | Zero-cost register; Signing doc 2, 5.3 | RK-21 | AT-D9, AT-K1 | SC-4, OA-71 |
| REQ-11 | Never weaken Windows security | ADR-3-33 (decision 27) | RK-02, RK-18 | AT-D10; Windows series A–D | Dec 27 |
| REQ-12 | No implementation/deployment before evidence, review, approvals | Roadmap gates G0–G4 | all | all | G0, P0, G2–G4 |

## 2. Findings (F) → work products

| Finding | Primary document | Decisions | Risks | Tests | Approvals |
|---|---|---|---|---|---|
| F1 Signing and certificate terminology | Signing and Key Management §1–2 | ADR-3-36 | RK-01, RK-02 | AT-K1, AT-K2 | OA-69, OA-71 |
| F2 Offline release verification | Offline Release Verification Procedure | ADR-3-39, 3-40 | RK-05–RK-07, RK-29 | AT-O1–O11 | OA-73, OA-74, OD-28 |
| F3 Protected folder and technician workflow | Technician Operating Workflow | ADR-3-41 | RK-08–RK-10 | AT-P1–P10 | OA-75, OA-76, OA-78, Dec 26 |
| F4 Key handling | Signing and Key Management §3–5 | ADR-3-37, 3-38 | RK-03, RK-04 | AT-K3–K8 | OA-70, OA-72, OD-29 |
| F5 Single-window resilience | Session Resilience Design | ADR-3-42, 3-43 | RK-11–RK-14 | AT-R1–R14 | OA-77 |
| F6 Exit codes versus verification | Application Verification Model | ADR-3-44, 3-45 | RK-15–RK-17 | AT-V1–V14 | OA-79, OA-80 |

## 3. Phase 0 checklist items (P0) added or changed

| P0 | Concerns | Finding |
|---|---|---|
| P0-22 | Owner supplies evidence on any enterprise CA, or confirms none | F1 |
| P0-23 | Key custodians, Signer, Verifier and IT Placer named; separation confirmed | F2, F4 |
| P0-24 | Separate trusted channel for the IT Verification Record agreed | F2 |
| P0-25 | Verifier rehearsal covers all ten steps using K-DEV keys and stand-in files only | F2 |
| P0-26 | Protected-folder test machine and TECH-account write tests scoped | F3 |
| P0-27 | Session-resilience test scope accepted (eleven scenarios; stand-in installer only) | F5 |
| P0-28 | Application detection evidence scope accepted (RD series; no invented paths) | F6 |

## 4. Windows validation series (guide) → requirements

| Series | Evidence | REQ | Tests | Risks |
|---|---|---|---|---|
| A SAC | Behaviour of self-signed build | REQ-11 | AT-D10 | RK-02, RK-18 |
| B SmartScreen | Same | REQ-11 | AT-D10 | RK-02 |
| C UAC and credentials | No credential exposure | REQ-11 | AT-D20 | RK-25 |
| D Protected location and helper | Folder permissions; Downloads copy | REQ-11, F3 | AT-D18, AT-P4–P6 | RK-08, RK-09 |
| E Integrity | Hash/manifest | REQ-12, F2 | AT-D12, AT-D19, AT-O series | RK-05 |
| G Resilience (new) | Eleven scenarios with a harmless stand-in | F5 | AT-R1–R14 | RK-11–RK-14 |
| H Detection (new) | Application detection on a test machine | F6 | AT-V1–V14 | RK-15, RK-16 |
| F (optional) | As before | — | — | — |

## 4A. OA-72 Rev 4 proposed rows (not adopted)

> **PARTLY OWNER-APPROVED 2026-12-02 (RES-1 to RES-12); the RES-4, RES-9 and RES-10 portions still await an Owner choice. Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-01 to CH-15.)

| Finding | Proposed work product | Tests | Risks | Decisions |
|---|---|---|---|---|
| CH-01, CH-02, CH-14 | Blind fixture method; expired sample; dev certificate with X1's role | AT-O11 notes | RK-03 | RES-1 |
| CH-03 | Dev certificate marking (signing document 3.1 rule 8) | AT-K4 | RK-03 | RES-1 |
| CH-04, CH-06 | SR, Signing Log, B/D/H/S (procedure 7.0 to 7.4) | AT-O12, AT-O13 | RK-30, RK-31 | RES-8, RES-10 |
| CH-05, CH-08 | Four-way distinction; R-SIGN 8 (signing document 4.4) | AT-K9 | RK-33 | RES-5, RES-8 |
| CH-07, CH-09, CH-11 | Role rules; counter-signer (procedure sections 2, Steps 2 and 9) | AT-K9 | RK-33 | RES-2, RES-3, RES-7, RES-11, RES-12 |
| CH-10 | Name an existing tenant administrator (Owner fact) | | | RES-7 |
| CH-12, CH-13 | Backup custody and recovery (signing document 4.3) | AT-K10 | RK-32 | RES-4 |
| CH-15 | Remove helper self-hash claim (procedure 5, security architecture 5) | | | technical validation T-8 |

## 5. Coverage statement

Every REQ and every finding maps to at least one decision, risk, test and approval item. **No mapped item is closed by evidence**; all tests are NOT RUN and all approvals are outstanding.
| 2 | 2026-11-23 | Final Authenticode verification correction: Step 6 now separates cryptographic signature validity from chain trust and signer identity (see procedure Step 6, AT-O6, AT-O11, RK-29). |
