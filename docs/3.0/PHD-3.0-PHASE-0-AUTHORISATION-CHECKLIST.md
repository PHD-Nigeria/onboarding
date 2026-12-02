# PHD Installer 3.0: Phase 0 Test Authorisation Checklist

> **Design Review Remediation (2026-11-23):** Section 2.5 added (P0-22 to P0-28); all unticked. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY. Every box below is unchecked, and every signature is blank.** Phase 0 is **controlled validation**, not implementation. Completing this checklist does **not** authorise implementation, deployment, publication, purchase or any change to production. It authorises only the harmless, isolated test work in section 4.

Companion documents: `PHD-3.0-OWNER-APPROVAL-REGISTER.md` (decisions), `PHD-3.0-WINDOWS-SECURITY-VALIDATION-GUIDE.md`, `PHD-3.0-MICROSOFT365-DISTRIBUTION-VALIDATION.md`, `../WINDOWS-RD-01-TO-RD-07-EXECUTION-GUIDE.md`.

## 1. Authorisation block (to be completed by the Owner; left blank on purpose)

| Item | Entry |
|---|---|
| Owner decision on Phase 0 | ☐ Authorised   ☐ Not authorised   ☐ Authorised with changes (describe) |
| Owner name, signature, date | |
| Scope confirmed as sections 3 and 4 only | ☐ |
| Decision 27 (Windows trust policy) confirmed | ☐ |
| OD-31 (test artifacts) authorised as defined | ☐ |
| Interim evidence rule (OD-32) accepted | ☐ |
| Tenant administrator approval for the Microsoft 365 test site | ☐ name, date: |
| Test window (start and end dates) | |

## 2. Readiness checklist

"Ready when" states the evidence that must exist before the box is ticked. A box with no evidence stays unticked.

### 2.1 Governance

| ID | Item | Ready when | Responsible | Done |
|---|---|---|---|---|
| P0-01 | Decision 27 policy confirmed | Written Owner confirmation | Owner | ☐ |
| P0-02 | OD-31 test artifacts authorised | Signed section 1 | Owner | ☐ |
| P0-03 | Interim evidence-handling rule accepted (restricted storage, delete nothing, review within 90 days) | Written acceptance | Owner; DPO | ☐ |
| P0-04 | DPO informed that evidence may contain hostnames, test account names and screenshots | DPO note on file | DPO | ☐ |
| P0-05 | Tenant administrator approves creating, and later removing, a dedicated test site and test accounts in PHD's Microsoft 365 tenant, with no policy exemption created | Written approval naming the site and the removal date | PHD IT administrator | ☐ |
| P0-06 | Whoever monitors PHD's endpoint security is told the test window and the artifact hashes so that alerts are recognised. **No exclusion, exemption or setting change is requested or made** | Notice sent and filed | PHD IT administrator | ☐ |

### 2.2 Environment

| ID | Item | Ready when | Responsible | Done |
|---|---|---|---|---|
| P0-07 | Machine list T1 to T4 with licence source, edition, build (OD-30) | Filed list; no purchase involved | PHD IT administrator | ☐ |
| P0-08 | T1 is a genuinely clean Windows 11 installation; Smart App Control mode recorded **as found** and not changed | Screenshot and record | Windows test engineer | ☐ |
| P0-09 | Snapshot or image restore tested on each machine | Restore demonstrated | Windows test engineer | ☐ |
| P0-10 | Disposable accounts created on test machines only: `TECH-TEST`, `ADMIN-TEST`, `ADMIN2` (for RD-04). No real credentials ever used | Creation notes | Windows test engineer | ☐ |
| P0-11 | Test machines cannot reach production file shares or hold production data | Network note | PHD IT administrator | ☐ |
| P0-12 | Restricted evidence folder with the naming scheme (test ID in every file name) | Folder ACL screenshot | PHD IT administrator | ☐ |
| P0-13 | `Test-ElevationContext.ps1` and `Get-InstallState.ps1` (both read-only) copied to the test machine; their SHA-256 recorded | Hash list | Windows test engineer | ☐ |
| P0-14 | For RD-06 and RD-07 only: the existing Phase 2B generator output built from the repository without changes; its SHA-256 recorded | Hash and build log | PHD IT administrator | ☐ |

### 2.3 Artifacts (OD-31)

| ID | Item | Ready when | Responsible | Done |
|---|---|---|---|---|
| P0-15 | Stand-in executable X0 source reviewed against the constraints in register 6.4 by a **second** person | Review record | Named builder; Independent reviewer | ☐ |
| P0-16 | X0-U (unsigned) **built by the Release Preparer**; X0-S **produced by the Signer**, who creates the development self-signed certificate on the isolated build machine (handling per P0-29) and signs a copy of X0-U; the Preparer never holds or uses the certificate; the certificate is **not** imported on any test machine; SHA-256 of both files and signer thumbprint recorded in a build log signed by both, and checked by the Independent Reviewer. Separation of duties: Preparer ≠ Signer (OA-72, provisional Owner decision 2026-11-24; names provisional; **execution not authorised**) | Build log | Release Preparer (X0-U); Signer (X0-S); Independent Reviewer (check) | ☐ |
| P0-17 | Offline release-verification test: sample files, unsigned manifest drafts and harness **assembled by the Release Preparer**; **every signed sample** (stand-in, test manifests, wrong-signer and expired-certificate cases) **signed by the Signer with development keys only**; the Verifier builds and signs nothing and prepares only their own workstation (or IT does; never the Preparer or Signer); **test keys only**; works offline; the Independent Reviewer checks the sample list and hashes before the rehearsal. Preparer ≠ Signer ≠ Verifier (OA-72; matrix rule; **execution not authorised**) | Run on sample files; sample list with hashes | Release Preparer (assemble); Signer (sign); Verifier (workstation); Independent Reviewer (check) | ☐ |
| P0-18 | Non-production catalogue **prepared unsigned by the Release Preparer**, then **signed by a Signer-class holder of a development catalogue key** (the Signer until a second custodian is confirmed); the Preparer never holds the key; labelled test; signed with test keys pinned nowhere; development keys never touch a production signing machine; hashes checked by the Independent Reviewer. Preparer ≠ Signer (OA-72; matrix rule; **execution not authorised**) | File hashes | Release Preparer (prepare); Signer-class key holder (sign); Independent Reviewer (check) | ☐ |
| P0-19 | Benign test files for V-M4 (a harmless executable) and V-M5 (random 100 MB and 200 MB files); no malware, no EICAR | Hash list | Release manager (test) | ☐ |

### 2.4 People

| ID | Item | Ready when | Responsible | Done |
|---|---|---|---|---|
| P0-20 | Windows test engineer, tenant administrator, release manager (test) and **independent reviewer named**; the reviewer is a different person from the tester for every series | Names on file | Owner | ☐ |
| P0-21 | The person acting as Release Verifier in Phase 0 has run the offline verification test once on sample files | Rehearsal note | Named verifier | ☐ |

### 2.5 Added by the design review remediation (2026-11-23)

| ID | Item | Ready when | Responsible | Done |
|---|---|---|---|---|
| P0-22 | Owner has stated whether PHD operates an enterprise certification authority (OA-71); if none, S2 stays out of scope | Written statement | Owner | ☐ |
| P0-23 | Key custodians, Signer, Verifier and IT Placers named, with separation of duties confirmed (OA-72); no production key is created in Phase 0. **Status 2026-11-24: names proposed and provisional. Unfilled: Key Custodian B (X1) and deputy verifier (X2), both needed before Phase 0 authorisation; IT Placer (X3), needed before D8 to D11; backup passphrase holders (X4, X5), needed before any production ceremony. Written confirmations missing. See register 11.2 and 11.3** | Named list | Owner | ☐ |
| P0-24 | Separate trusted channel for the IT Verification Record agreed (OA-74) | Written rule | Owner; Verifier | ☐ |
| P0-25 | Verifier rehearsal covers all ten steps of the offline procedure using development keys and stand-in files only, including the untrusted-root versus invalid-signature cases of AT-O11 (extends P0-21) | Rehearsal record | Named verifier | ☐ |
| P0-26 | Protected-folder test machine and TECH-account write tests scoped; stand-in release only (series D8 to D11) | Scope note | Windows test engineer | ☐ |
| P0-27 | Resilience test scope accepted: eleven scenarios, stand-in installer only, virtual power-off on a snapshot (series G) | Scope note | Owner; Windows test engineer | ☐ |
| P0-28 | Detection evidence scope accepted: read-only series H; no invented paths; no installation by series H | Scope note | Owner; Windows test engineer | ☐ |

### 2.6 Added by Phase 0 readiness preparation (2026-11-23)

| ID | Item | Ready when | Responsible | Done |
|---|---|---|---|---|
| P0-29 | Handling of development/test certificates and keys is approved in writing: where created (isolated build machine only), where held, never imported into any trust store on any machine, never committed to Git, destroyed and recorded at Phase 0 end; no production key or certificate is created | Written Owner approval; handling note | Owner | ☐ |
| P0-30 | Zero-cost boundary confirmed for Phase 0: no purchase, subscription, licence, paid service or paid timestamp is needed; any step that would need one is a stop condition | Written Owner confirmation | Owner | ☐ |

## 3. Phase 0 scope and how each item is covered

| Phase 0 item | Tests | Artifacts and machines | Can run before the product exists? |
|---|---|---|---|
| Windows 11 test machine | P0-07 to P0-10 | T1, T2 | Yes |
| Smart App Control behaviour | Windows series A1 to A6 | X0-U, X0-S on T1, T2 | Yes |
| SmartScreen behaviour | Series B1 to B5 (B5 only with T4) | X0-U, X0-S, Microsoft 365 download | Yes |
| Self-signed certificate limitations | Series A, B, C results compared; certificate details recorded | X0-S | Yes |
| Executable integrity verification | E1, E2, E3 (with the offline verification test) | X0-S, test manifest, test keys | Partly. E4 to E6 need the product |
| Protected installation location | D1, D2 (folder rights); D6 (planted file against X0) | X0 in the protected folder | Partly. D3 to D5 and D7 need the product |
| Elevated helper security | A6, C1, C2 with X0's test mode; D6 | X0, `ADMIN-TEST` | Partly. C3, C4 (credential search) need the product |
| TECH/ADMIN execution context | RD-01 to RD-04, RD-07 | Existing read-only scripts; Phase 2B output for RD-07 | Yes |
| WinGet availability under ADMIN | RD-03, RD-04 | T1 or another Windows 11 test machine | Yes |
| Microsoft 365 distribution | V-M1 to V-M8 | Test site, test accounts, benign test files | Yes |
| Single-file extraction and tampering | A5 (extraction), D6 (planted file), E1 (tamper) | X0 built as single-file | Yes, for the stand-in only; the product's packaging is re-tested later (AT-M17) |
| Phase 2B RD-01 to RD-07 (mandatory) | Execution guide | As the guide | Yes |

Product-only tests (C3, C4, D3, D4, D5, D7, E4, E5, E6, the named-pipe access-control tests, the full single-window resilience series G1 to G11 and the AT series) are **deferred** and remain NOT RUN until an implementation exists and is authorised.

## 4. What this authorisation covers, and what it does not

**Covers:** the stand-in executable; the offline verification test; the non-production signed catalogue; the controlled Windows security series A to E; the Microsoft 365 checks; and RD-01 to RD-07 on test machines under the earlier decision R3.

**Does not cover:** a production installer; any application installation by new code; publication or deployment of anything; real keys; real credentials; any change to Windows security settings, tenant security settings or policy exemptions; use of an employee machine; any purchase; any change to the Netlify configuration; pushing or merging branches; implementation of PHD Installer 3.0; signing with production keys; Phase 2C.

## 5. Stop conditions

Stop at once and tell the Owner if: a test would need a security setting changed; real credentials or a production machine would be involved; an artifact behaves differently from its description or makes an unexpected network connection; a tenant policy would have to be relaxed; a result cannot be evidenced; the Windows build differs from the one recorded; any cost appears.

## 6. Exit criteria for Phase 0

1. Every test in section 3 that can run is **Pass, Fail, Differs, Blocked as expected by design, or N/A**, with evidence; none is claimed without it.
2. The results records are filled: `../RD-01-07-RESULTS.md`, the Microsoft 365 results table, and the Windows results record.
3. An independent reviewer (not the tester) has reviewed all evidence.
4. A Phase 0 findings report states, for decisions 22, 26, 27 and 20, what the evidence shows and what changes in the design.
5. The test site and accounts are removed from the tenant; the test machines are restored; the evidence is stored under the interim rule.
6. The Owner decides G1 (evidence accepted) in writing. Implementation still needs the separate authorisation G2.

## 7. Suggested order

1. Owner completes section 1 and the governance items.
2. PHD IT administrator supplies machines and the evidence area (P0-07 to P0-14).
3. Builders prepare artifacts (P0-15 to P0-19) after authorisation.
4. Run RD-01 to RD-07, the Microsoft 365 checks and Windows series A to C in parallel on separate machines.
5. Run series D (partial), E (partial) and the offline verification rehearsal.
6. Review, report, clean up, and decide G1.

## 8. Phase 0 results at this moment

All items **NOT READY** and all tests **NOT RUN**. Nothing in this document is evidence.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Section 2.5 added (P0-22 to P0-28); all unticked. |
| 2026-11-23 | Section 2.6 added (P0-29 development/test certificate handling, P0-30 zero-cost boundary); deferred-test list extended (named-pipe tests and the full series G need the product). Both items unticked. See `PHD-3.0-PHASE-0-READINESS-PLAN.md`. |
| 2026-11-24 | P0-16 reworded for the Preparer/Signer split (OA-72 GAP-3, provisional Owner decision; execution not authorised). P0-23 status note added. P0-17 and P0-18 not changed (GAP-6 awaits Owner decision). All items remain unticked; Phase 0 remains NO-GO. |
| 2026-11-24 | P0-17 and P0-18 reworded so that building and signing are separate roles (Preparer/Signer is a matrix ✗ rule). P0-23 status note updated with the staffing positions needed. No item added, ticked or removed; Phase 0 remains NO-GO. |

## Proposed amendment (OA-72 Rev 4, 2026-12-02)

> **OWNER-APPROVED 2026-12-02 (RES-1). Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-01, CH-02, CH-14.)

Proposed wording for **P0-17** (the P0-17 row above is **not changed**): replace "every signed sample ... signed by the Signer with development keys only" with the blind fixture method (Felix writes the plan and prepares unsigned files; Nathaniel creates labelled test certificates and signs; the mapping is sealed with the Independent Reviewer; the Preparer holds no certificate; the Verifier is blind), and state that the development certificate is held with X1's role once X1 exists. No item is added, ticked or removed. All items remain unticked.
