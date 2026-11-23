# PHD Installer 3.0 — Six-Finding Design Review Remediation Report

**Status:** Design only. Documentation-only assignment (2026-11-23, 11:19). Nothing was implemented, built, signed, tested, published, merged, deployed, purchased or modified outside `docs/3.0`. Every validation result remains **NOT RUN**. No approval was recorded on the owner's behalf.
**Branch:** `design/phd-installer-3.0` · **Base commit:** `aaf557f`

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. |

---

## 1. Summary

| # | Finding | Result | Primary documents | New decisions | Owner items | Tests |
|---|---|---|---|---|---|---|
| 1 | Signing and certificate terminology | **Resolved in design.** No PHD internal CA is evidenced; wording withdrawn; five mechanisms defined with what each provides and does not provide | `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md` §1–2 | ADR-3-36 | OA-69, OA-71 | AT-K1, K2 |
| 2 | Offline release verification | **Resolved in design.** Ten-step procedure, role boundary, blank records; verifier trusts only pre-established anchors | `PHD-3.0-OFFLINE-RELEASE-VERIFICATION-PROCEDURE.md` | ADR-3-39, 3-40 | OA-73, OA-74, OA-72 | AT-O1–O11 |
| 3 | Protected folder and technician workflow | **Resolved in design.** Placement, update, rollback, Downloads launch, integrity checks; extra IT step explicitly acknowledged | `PHD-3.0-TECHNICIAN-OPERATING-WORKFLOW.md` | ADR-3-41 | OA-75, OA-76, OA-78 | AT-P1–P10 |
| 4 | Key handling | **Resolved in design.** Four key classes, lifecycle, ceremony, custody, test-key containment; no key created | Signing doc §3–5 | ADR-3-37, 3-38 | OA-70, OA-72 | AT-K3–K8 |
| 5 | Single-window resilience | **Resolved in design.** Four state layers, journal, eleven scenarios with seven required answers each, no claimed recovery beyond records and detection | `PHD-3.0-SESSION-RESILIENCE-DESIGN.md` | ADR-3-42, 3-43 | OA-77 | AT-R1–R14 |
| 6 | Exit codes versus verification | **Resolved in design.** Nine facts, final-status table, six-application model, report schema 3; unevidenced methods marked requiring technical validation | `PHD-3.0-APPLICATION-VERIFICATION-MODEL.md` | ADR-3-44, 3-45 | OA-79, OA-80 | AT-V1–V14 |

"Resolved in design" means the documentation is now precise and consistent. It does **not** mean the behaviour works: all of it needs the Phase 0 evidence and later implementation tests.

## 2. Finding 1 detail: is a PHD internal CA evidenced?

**No.** The only mentions were a possible option in the Phase 2B M1b decision text and 3.0 phrases that inherited it ("self-signed or PHD internal CA/certificate"). No document names a CA, template, administrator or trust reach. The 3.0 package now says so, uses five distinct terms, and marks the enterprise-issued certificate **not evidenced, conditional** (OA-71). A publicly trusted certificate is outside the zero-cost baseline and requires separate owner authorisation (M1b remains blocked on SC-4). Self-signing is never described as public publisher trust.

Lines corrected: security architecture (section 6 and threat text), release architecture (signing identities and limitation), zero-cost register (three rows), roadmap (Phase 7 tasks and tooling), open decisions (option B and policy text), final readiness (two lines), approval register (certificate row), elevation design (two lines), system architecture (signing row), amendment 2 change record (one line), ADR-3-10. The Phase 2B file `docs/DESIGN-DECISIONS-FOR-APPROVAL.md` is **outside the 3.0 directory and was not changed**; it is a historical Phase 2B record and its M1b wording is superseded for 3.0 by the signing document.

## 3. Finding 2 detail: where the ten required points are covered

| Required point | Procedure step |
|---|---|
| 1 Receipt of the release package | Step 1 |
| 2 IT Verification Record via a separate trusted channel | Step 2 |
| 3 Release manifest verification | Step 4 |
| 4 Obtaining and authenticating the public key | Step 3 (Key Ceremony Record fingerprint; the verifier computes it itself) |
| 5 Executable hash calculation and comparison | Step 5 (computed = manifest = record; portal hash is not an input) |
| 6 Signer identity and certificate information | Step 6 (6a signature validity, 6b signer identity, 6c chain trust; corrected 2026-11-23) |
| 7 Version and expiry | Step 7 |
| 8 Rejection of invalid, expired, revoked or mismatched releases | Step 8 (table of verdicts and actions) |
| 9 Recording the result | Step 9 and blank record 7.2 |
| 10 Transfer to the protected location | Step 10 |

Trust boundary: preparer, signer, verifier, IT placer and technician are separate roles with explicit permissions. No fingerprint, certificate, signature or result is invented; all values in the templates are blank.

## 4. Finding 3 detail

Acknowledged: *IT placement in Program Files is an additional operational step* (workflow §1). The protected-folder rule is not weakened. A Downloads copy opens but cannot provision and cannot request elevation. A local administrator can still replace a protected file; this limit is stated.

## 5. Finding 4 detail

Development/test, catalogue, release-manifest and Windows code-signing keys are four separate classes with separate identifiers, machines, custodians and trust lists. No production key was created. The repository holds no private key; a secret-scan test (AT-K3) is specified but **not built**.

## 6. Finding 5 detail

Eleven scenarios are specified with the seven required answers. Distinguishing dashboard, helper, installer and persisted states is in section 2 of the resilience design. Not supported, stated plainly: reattaching a new UI to a running helper, resuming a half-finished installer, rollback of installations, guaranteed journals after power loss, telling a hang from a slow install. The application never silently repeats an installation: intent is journalled before launch and any retry is an explicit technician action after a fresh state check.

## 7. Finding 6 detail

The nine facts (started, completed, exit code, package detected, version detected, executable or service verified, verification passed, verification failed, manual attention) are separate in every report. Exit 0 is never success by itself. Office rules and the five approved WinGet identifiers are unchanged; the Office Deployment Tool identifier is the one already used in Phase 2B. HP Support Assistant has no evidenced executable path and is verified by registration only. No service is evidenced for any application, so none is checked. No package ID, path, switch or detection method was invented.

## 8. Changed documents (every file)

| # | File | New or changed | Summary |
|---|---|---|---|
| 1 | `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md` | **New** | Findings 1 and 4 |
| 2 | `PHD-3.0-OFFLINE-RELEASE-VERIFICATION-PROCEDURE.md` | **New** | Finding 2 |
| 3 | `PHD-3.0-TECHNICIAN-OPERATING-WORKFLOW.md` | **New** | Finding 3 |
| 4 | `PHD-3.0-SESSION-RESILIENCE-DESIGN.md` | **New** | Finding 5 |
| 5 | `PHD-3.0-APPLICATION-VERIFICATION-MODEL.md` | **New** | Finding 6 |
| 6 | `PHD-3.0-RISK-REGISTER.md` | **New** | RK-01 to RK-29 |
| 7 | `PHD-3.0-TRACEABILITY-MATRIX.md` | **New** | Requirements, findings, decisions, risks, tests, approvals |
| 8 | `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md` | **New** | This report |
| 9 | `PHD-3.0-FINAL-DESIGN-CONSISTENCY-REPORT.md` | **New** | Consistency review |
| 10 | `PHD-3.0-ARCHITECTURE-DECISIONS.md` | Changed | ADR-3-10 reworded; ADR-3-36 to 3-45 |
| 11 | `PHD-3.0-DECISION-REGISTER.md` | Changed | Revised register, section 6 |
| 12 | `PHD-3.0-ACCEPTANCE-TEST-PLAN.md` | Changed | Section 4C; exit rule |
| 13 | `PHD-3.0-WINDOWS-SECURITY-VALIDATION-GUIDE.md` | Changed | Series G, H, D8–D11 |
| 14 | `PHD-3.0-OWNER-APPROVAL-REGISTER.md` | Changed | OA-69 to OA-80; 80 items |
| 15 | `PHD-3.0-PHASE-0-AUTHORISATION-CHECKLIST.md` | Changed | P0-22 to P0-28 |
| 16 | `PHD-3.0-SECURITY-ARCHITECTURE.md` | Changed | Wording; T22–T27 |
| 17 | `PHD-3.0-RELEASE-ARCHITECTURE.md` | Changed | Wording; section 13 |
| 18 | `PHD-3.0-CATALOGUE-AND-MANIFEST-SCHEMAS.md` | Changed | Manifest fields and rules |
| 19 | `PHD-3.0-TECHNICAL-DESIGN.md` | Changed | Section 4.0.11 |
| 20 | `PHD-3.0-OPEN-DECISIONS.md` | Changed | Wording; section 7; BL-17 to BL-19 |
| 21 | `PHD-3.0-ZERO-COST-TECHNOLOGY-REGISTER.md` | Changed | Wording; section 7 |
| 22 | `PHD-3.0-IMPLEMENTATION-ROADMAP.md` | Changed | Wording; note |
| 23 | `PHD-3.0-PHASE-2B-MIGRATION-MATRIX.md` | Changed | Section 6 |
| 24 | `PHD-3.0-TECH-ADMIN-ELEVATION-DESIGN.md` | Changed | Wording; pointers |
| 25 | `PHD-3.0-SYSTEM-ARCHITECTURE.md` | Changed | Wording; note |
| 26 | `PHD-3.0-FINAL-DESIGN-READINESS.md` | Changed | Wording; addendum |
| 27 | `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md` | Changed | One wording line |
| 28–30 | `PHD-3.0-MICROSOFT365-DISTRIBUTION-VALIDATION.md`, `PHD-3.0-AMENDMENT-1-CHANGE-RECORD.md`, `PHD-3.0-A2-DECISION-RESOLUTION-RECORD.md` | Revision note only | Reviewed; no content change |

All 21 earlier documents carry a banner and a revision-history entry.

## 9. Approval boundaries preserved

Not marked approved: decisions 22 to 27, OD-28 to OD-32, OA-69 to OA-80, any technical result, certificate or signing arrangement, Microsoft 365 distribution, any Windows trust change, Phase 0, implementation, deployment. D1, D7 and M1a remain legacy-only (SC-1 to SC-3 open). M1b remains blocked under zero cost (SC-4); no spending is authorised. The Netlify publishing-folder change remains separately controlled and unapproved.

## 10. Phase 0 status

No test was performed and no device, tenant, certificate, key or trust store was touched. RD-01 to RD-07, V-M1 to V-M8, the Windows security series (A to H), WinGet under ADMIN, protected-folder integrity, SmartScreen and Smart App Control, named-pipe security, single-file packaging and Microsoft 365 distribution are all **NOT RUN**.
| 2 | 2026-11-23 | Final Authenticode verification correction: Step 6 now separates cryptographic signature validity from chain trust and signer identity (see procedure Step 6, AT-O6, AT-O11, RK-29). |
