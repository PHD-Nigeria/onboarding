# PHD Installer 3.0 — Final Design Consistency Report

**Status:** Design only. Review of the complete 3.0 design package (30 Markdown documents) after the six-finding remediation of 2026-11-23. This report records what was checked, what was inconsistent and how it was fixed, and what remains open. It approves nothing.
**Branch:** `design/phd-installer-3.0` · **Base commit:** `aaf557f`

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. |
| 2 | 2026-11-23 | Final Authenticode verification correction: Step 6 now separates cryptographic signature validity from chain trust and signer identity (see procedure Step 6, AT-O6, AT-O11, RK-29). |

## 1. Checks performed (documentation checks only; no application code or Windows test was run)

| Check | Method | Result |
|---|---|---|
| Every `PHD-3.0-*.md` cross-reference resolves to a file | Scripted scan of all 30 files | Pass |
| ADR-3-01 to ADR-3-45 all defined, none duplicated | Scripted scan | Pass |
| Every referenced AT-K, AT-O, AT-P, AT-R, AT-V test is defined in the acceptance plan | Scripted scan | Pass (no undefined reference) |
| OA-69 to OA-80 defined in the approval register and referenced consistently | Scripted scan | Pass |
| RK-01 to RK-29 defined in the risk register | Scripted scan | Pass |
| JSON blocks parse | Scripted parse of every JSON code block | Pass |
| Table column counts consistent | Scripted scan | One pre-existing malformed row found and fixed (elevation design, option R5) |
| Retired signing wording ("PHD internal CA", "internal certificate", "internal-CA certificate", "self-signed or internal") | Search of `docs/3.0` | None remain except where a document states that no internal CA is evidenced |
| No statement marks a decision, certificate, signing arrangement, Microsoft 365 arrangement, trust change, Phase 0, implementation or deployment as approved | Search for approval phrases; manual review of state columns | Pass: every state is *Awaiting*, *Architecturally recommended*, *Awaiting technical evidence*, *Blocked* or the pre-existing *Closed* Phase 2B items |
| Every validation result is NOT RUN | Review of the guide, V-M document, RD references, checklist and tests | Pass |

## 2. Inconsistencies found and resolved

| # | Inconsistency | Resolution |
|---|---|---|
| 1 | Seven documents said "self-signed or internal certificate/CA", implying an unevidenced CA | Replaced with the five-mechanism terms; ADR-3-36; signing document is authoritative |
| 2 | Security architecture said a certificate could be added to Trusted Publishers "through the management tool PHD already has", which is not evidenced | Reworded: needs separate approval (decision 27) and an evidenced mechanism |
| 3 | Release manifest channel `internal-signed` used the word "internal" and the manifest lacked validity fields the verification procedure needs | Channels `unsigned-development`, `test`, `production`; added `notBefore`, `expiresAt`, `buildFlavour`, `signing.certificateType`; validation rows added |
| 4 | Verification procedure draft used `release-manifest` as the signed purpose; the schema says `phd-release-manifest` | Procedure corrected to the schema value |
| 5 | The new verification model proposed a "schema 3" that already existed in the schemas document | Reconciled: the model **extends** schema 3 (schemas section 7D) |
| 6 | Traceability referenced ADR numbers for decisions 23 and 27 incorrectly | Corrected to ADR-3-28 and ADR-3-33; test references to AT-D checked against the plan |
| 7 | Approval register totals (68 items, 27 awaiting) | Updated to 80 items and 39 awaiting |
| 8 | A malformed table row in the elevation design | Fixed |
| 9 | Release verification previously described only in layers | Exact ten-step procedure added; release architecture points to it |
| 10 | No document covered crash, restart or power-loss behaviour of the single window | Resilience design, tests AT-R1 to R14, validation series G, checklist P0-27 |
| 11 | Offline procedure Step 6 let a thumbprint comparison and an "untrusted root" status stand in for proof of signature integrity (found by independent review) | Step 6 rewritten as 6a validity, 6b identity, 6c chain trust with a 12-row PASS/REJECT/HOLD table; AT-O6 rewritten; AT-O11 added; RK-29 added; guide E7; signing document rule R-SIGN 0 |

## 3. Cross-document consistency of the six findings

| Finding | Architecture | Acceptance tests | Risks | Approval register | Phase 0 checklist | Windows guide |
|---|---|---|---|---|---|---|
| 1 Terminology | Signing doc; ADR-3-36 | AT-K1, K2 | RK-01, RK-02 | OA-69, OA-71 | P0-22 | A, B |
| 2 Offline verification | Procedure; ADR-3-39, 3-40 | AT-O1–O11 | RK-05–RK-07, RK-29 | OA-73, OA-74 | P0-24, P0-25 (P0-21 kept) | E |
| 3 Protected folder | Workflow; ADR-3-41 | AT-P1–P10, AT-D18 | RK-08–RK-10 | OA-75, OA-76, OA-78 | P0-26 | D1–D11 |
| 4 Keys | Signing doc; ADR-3-37, 3-38 | AT-K3–K8, AT-D14 | RK-03, RK-04 | OA-70, OA-72 | P0-23 | — |
| 5 Resilience | Resilience doc; ADR-3-42, 3-43 | AT-R1–R14 | RK-11–RK-14 | OA-77 | P0-27 | G1–G11 |
| 6 Verification model | Model; ADR-3-44, 3-45 | AT-V1–V14 | RK-15–RK-17 | OA-79, OA-80 | P0-28 | H1–H6 |

## 4. Constraints re-checked against the package

| Constraint | Consistent? | Where |
|---|---|---|
| Native `PHD-Installer.exe`, one window | Yes | System architecture 2A; workflow §10; AT-D1, AT-D8, AT-P7 |
| Per-app status, times, duration, verification, errors; no invented progress | Yes | Verification model §2 and §8; resilience §1; AT-R7 |
| PowerShell internal only | Yes | Technical design 4.3; AT-D2, AT-D7 |
| Generator repository-only, not in 3.0 portal | Yes | ADR-3-28; AT-D4, AT-D16 |
| Six approved apps and policies unchanged; WinGet IDs exact | Yes | Verification model §5; AT-V13 |
| Office never uninstalled or replaced | Yes | Verification model §5.1; AT-V7 |
| AnyDesk IT Support only | Yes | Verification model §5.2; AT-V8 |
| Zero cost | Yes | Zero-cost register §7; S3 outside the baseline |
| No weakening of Windows security | Yes | Decision 27 policy; guide stop conditions |
| No private key or credential in Git | Yes | Signing doc §5.2; this commit contains none |
| Approval boundaries | Yes | Remediation report §9 |

## 5. Contradictions and limits that remain (stated, not hidden)

| # | Item | Nature |
|---|---|---|
| C-1 | Phase 2B files outside `docs/3.0`, notably `docs/DESIGN-DECISIONS-FOR-APPROVAL.md` (M1b text), still use the old "internal CA or self-signed" phrasing | **Not changed** (outside the design directory this task may modify, and historical). Superseded for 3.0 by the signing document. Not a contradiction inside the 3.0 package |
| C-2 | M1b (pursue a publicly trusted certificate) versus zero cost | Open owner decision SC-4; no spending authorised |
| C-3 | Phase 2B engine "stops waiting at timeout and reports state"; 3.0 additionally **pauses the queue** at a timed-out app and offers three choices | A 3.0 refinement, proposed; requires owner approval (OA-77) and Windows evidence about installer locks |
| C-4 | Decision 26 says IT places the exe "at imaging"; the workflow also covers per-release updates | Consistent (superset); both need OA-76 |
| C-5 | Section order in the schemas document (7D appears before 7A) | Cosmetic; not corrected to avoid renumbering references |
| C-6 | Several behaviours depend on unevidenced Windows facts (orphan installers, journal flush after power loss, ACL defaults on PHD images, SAC treatment of a self-signed build, single-file extraction) | Marked *requires technical validation*; Phase 0 and later evidence needed |
| C-7 | The first trust anchor can only be established by a human channel and a key ceremony that has not happened | Honest design limit |
| C-8 | Collusion of custodian, preparer and verifier is not prevented | Honest design limit |

No unresolved contradiction exists **within** the 3.0 package other than items the owner must decide (C-2, C-3) and items awaiting evidence (C-6).

## 6. Owner decisions outstanding

Decisions 22 to 27; OD-28 to OD-32; OA-69 to OA-80; SC-1 to SC-4; earlier items 1 to 21 still open in the approval register; gates G0, P0, G2, G3, G4. The Netlify publishing-folder change remains separately controlled and unapproved. D1, D7 and M1a remain legacy-only until the owner confirms (SC-1 to SC-3).

## 7. Status statement

| Question | Answer |
|---|---|
| Phase 0 | **NO-GO** (not authorised; checklist unsigned and unticked) |
| Implementation | **NO-GO** |
| Production deployment | **NO-GO** |
| Any validation or test result claimed | **None**; all NOT RUN |
| Any key, certificate, fingerprint or signature created or invented | **None** |
