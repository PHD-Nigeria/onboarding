# PHD Installer 3.0 — Phase 0 Readiness Plan

**Status:** Planning only. **Phase 0 is NO-GO.** Nothing in this plan has been run, authorised or confirmed. It organises the existing checklist (`PHD-3.0-PHASE-0-AUTHORISATION-CHECKLIST.md`), the Windows guide (`PHD-3.0-WINDOWS-SECURITY-VALIDATION-GUIDE.md`) and the Microsoft 365 procedures (`PHD-3.0-MICROSOFT365-DISTRIBUTION-VALIDATION.md`) into a practical sequence. It creates no new test; test IDs are those documents'.

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. |

**Absolute restrictions throughout:** no application source change; no build of the product; no certificate or key generation except the development/test handling approved under P0-29; no trust-store change; no tenant change except the test site approved under P0-05; no external service or Netlify change; no GitHub release; no publishing, merging or deployment; no spending; no employee-laptop testing; no change to the legacy generator; **no Windows security setting weakened**. Any step that would need money, a weakened setting or a production system is a **stop condition**: stop and tell the owner.

---

## 1. Four different statuses (never conflated)

| Status | Meaning | Today |
|---|---|---|
| **Documented** | A proposal or procedure is written down | Yes for most items (design only) |
| **Confirmed** | A named person has supplied the fact or accepted the arrangement in writing | **No** for every item below |
| **Authorised** | The owner has signed the permission in the checklist | **No** for every item |
| **Completed** | A test was run and its evidence reviewed by someone independent | **No**; every result is NOT RUN |

A prerequisite counts as ready only when it is **Confirmed** and, where the checklist says so, **Authorised**. A proposal never makes it ready.

## 2. What must exist before Phase 0 can begin

| # | Prerequisite | Checklist item | Documented | Confirmed | Authorised |
|---|---|---|---|---|---|
| 1 | Signed owner authorisation of Phase 0 (checklist section 1) | Section 1 | Yes (blank form) | No | No |
| 2 | Decision 27 (Windows trust policy) confirmed | P0-01 | Yes | No | No |
| 3 | OD-31 test artefacts authorised, and only those | P0-02 | Yes | No | No |
| 4 | Interim evidence-handling rule accepted; DPO informed | P0-03, P0-04 | Yes | No | No |
| 5 | Named test operator, tenant administrator, release manager (test), **independent reviewer**; reviewer differs from tester | P0-20 (with OA-72) | Yes (role matrix) | **No names exist** | No |
| 6 | Confirmed test machine list with licence source (OD-30) | P0-07 | Yes (proposal) | No | No |
| 7 | Clean Windows 11 test machine, SAC mode recorded as found | P0-08 | Yes | No | No |
| 8 | Snapshot or image restore proven on each machine | P0-09 | Yes | No | No |
| 9 | Confirmed disposable `TECH-TEST` (standard) and `ADMIN-TEST` (local administrator), plus `ADMIN2` for RD-04; no real credentials | P0-10 | Yes | No | No |
| 10 | Test machines isolated from production shares and data | P0-11 | Yes | No | No |
| 11 | Approved restricted evidence storage with naming scheme | P0-12 | Yes | No | No |
| 12 | Read-only scripts copied with SHA-256 recorded | P0-13 | Yes | No | No |
| 13 | Phase 2B generator output for RD-06 and RD-07 built unchanged; hash recorded | P0-14 | Yes | No | No |
| 14 | Approved test artefacts: stand-in X0 reviewed by a second person; X0-U, X0-S built; offline verification test built with test keys only; non-production catalogue; benign files | P0-15 to P0-19 | Yes | No | No |
| 15 | **Approved handling of development/test certificates and keys** | **P0-29 (new)** | Yes | No | No |
| 16 | Microsoft 365 test-site approval by the tenant administrator, no policy exemption; endpoint-security monitor informed | P0-05, P0-06 | Yes | No | No |
| 17 | Enterprise-CA statement (OA-71) | P0-22 | Yes | No | No |
| 18 | Named custodians, signer, verifier, placers; separation confirmed (OA-72) | P0-23 | Yes | No | No |
| 19 | Separate trusted channel for the IT Verification Record (OA-74) | P0-24 | Yes | No | No |
| 20 | Verifier rehearsal on stand-ins and development keys (including AT-O11) | P0-21, P0-25 | Yes | No | No |
| 21 | Scopes accepted for protected-folder, resilience and detection tests | P0-26, P0-27, P0-28 | Yes | No | No |
| 22 | **Zero-cost boundary confirmed for Phase 0** | **P0-30 (new)** | Yes | No | No |

Items 5, 15 and 22 and the owner signature were the gaps found; P0-29 and P0-30 are new and **unticked**.

---

## 3. Execution sequence

Columns: **Prerequisites**, **Operator** (named person, none yet), **Evidence**, **Expected result**, **Failure consequence**, **Extra approval?** No test assumes a pass: "expected" is the design's expectation, and **any observed result is a valid record**. "Blocked as designed" and "differs" are results, not failures to be fixed by changing settings.

### Stage A — Environment preparation

| Test ID | Objective | Prerequisites | Operator | Evidence | Expected result | Failure consequence | Extra approval? |
|---|---|---|---|---|---|---|---|
| P0-07 | Machine list T1 to T4 with licence source | Owner confirmation of OD-30 | PHD IT administrator | Filed list | List exists; no purchase involved | If a machine needs buying: stop, tell owner | No |
| P0-08 | T1 is a clean Windows 11 64-bit install; SAC mode recorded as found | T1 exists | Test operator | Screenshot and record | Mode recorded, not changed | If SAC state cannot be recorded, series A results are unusable | No |
| P0-09 | Snapshot or image restore works | T1, T2 | Test operator | Restore demonstration | Restore succeeds | No safe testing; do not proceed | No |
| P0-10 | Standard `TECH-TEST`, local `ADMIN-TEST`, `ADMIN2` | T1 | Test operator | Creation notes | Accounts exist only on test machines | Real credentials must never substitute | No |
| P0-11 | Isolation from production | Network note | PHD IT administrator | Network note | No production reachability | Do not proceed | No |
| P0-12 | Restricted evidence storage | Approved storage | PHD IT administrator | ACL screenshot | Restricted; test ID in every file name | Evidence cannot be filed; do not proceed | No |
| P0-20 | Named operator and independent reviewer | OA-72 | Owner | Names on file | Two different people | Phase 0 cannot start | Yes (owner names) |

### Stage B — Identity and elevation (RD-01 to RD-07 and UAC)

| Test ID | Objective | Prerequisites | Operator | Evidence | Expected result | Failure consequence | Extra approval? |
|---|---|---|---|---|---|---|---|
| RD-01 | ADMIN elevated: WinGet found and working | Stage A; read-only scripts | Test operator | Context and state files, screenshots | WinGet present and working in ADMIN context | Model for WinGet under ADMIN needs redesign | Within Phase 2B approval (R3) |
| RD-02 | TECH not elevated: what a standard technician sees | Stage A | Test operator | As above | Records TECH's view (informational) | Informational only | As above |
| RD-03 | TECH supplies ADMIN credentials at the Windows prompt: WinGet in ADMIN context | Stage A | Test operator | As above, prompt screenshot | WinGet works in ADMIN context | The core operating model (M3a) is at risk; owner decision | As above |
| RD-04 | Brand-new admin profile: WinGet available | `ADMIN2` | Test operator | As above | WinGet available or its first-run behaviour recorded | New-profile technicians may be blocked | As above |
| RD-05 | Windows 10 baseline, only if in the fleet | T3 exists | Test operator | As above or "not applicable" | Recorded or N/A | Windows 10 support decision | As above |
| RD-06 | Same-account elevation installs Chrome (real install on a test machine) | RD-01; generator output | Test operator | State before and after, logs | Chrome installed and independently detected | Install route unproven | As above |
| RD-07 | Different-account elevation installs Chrome | RD-03 | Test operator | As above | Same | Same; affects ADR-B10 and ADR-B12 | As above |
| C1 | UAC consent dialog with X0-S: text, publisher, credential prompt | X0-S; TECH-TEST; ADMIN-TEST | Test operator | Photo or host screenshot (secure desktop) | Dialog shown; publisher text recorded | Technician guidance must change | Needs P0-29 |
| C2 | Cancelling the dialog is handled safely | C1 | Test operator | Screenshot | Elevation declined; continues safely | Design change | Needs P0-29 |
| H1 to H6 | Read-only detection facts: display names and versions, executable paths, Click-to-Run, services, version metadata | After RD-06, RD-07 on the same machine | Test operator | Observed versus planned values | Planned patterns confirmed or corrected; nothing invented | Detection values stay "requires technical validation"; verification model cannot be finalised | Within OD-31 scope; **owner confirms scope (P0-28)** |

### Stage C — Windows security

| Test ID | Objective | Prerequisites | Operator | Evidence | Expected result | Failure consequence | Extra approval? |
|---|---|---|---|---|---|---|---|
| A1 to A4 | Smart App Control: X0-U and X0-S by each arrival route; location effect; CodeIntegrity events | X0-U, X0-S; T1, T2 | Test operator | Message text, screenshots, `.evtx` | **No outcome assumed**; record what happens | If SAC blocks X0-S, self-signed route is unusable on enforced devices: policy route needs owner approval; **never disable SAC** | Needs P0-29 |
| A5 | Single-file behaviour: does start-up extract files; to where; blocked? | X0 single-file | Test operator | Folder listing after start | Extraction behaviour recorded | Decision 20 (packaging) must change | No |
| A6 | Elevated start from the protected folder via the consent dialog | A1 to A4 | Test operator | Screenshot | Outcome recorded | Helper approach reconsidered | Needs P0-29 |
| B1 to B5 | SmartScreen and download markers (B5 only on T4) | V-M5 library file | Test operator | Warnings verbatim; Zone.Identifier | Microsoft's published table is expected for unsigned and self-signed files; **observed result decides** | Technician guidance and decision 27 notes change | No |
| D1, D2 | Folder rights on `%ProgramFiles%\PHD\Installer\`; TECH-TEST cannot write | X0 in the folder (ADMIN-TEST places it) | Test operator | `icacls` output; refusal messages | Users have no write, delete or permission-change right | Protected-folder rule is unproven; PHD images may need fixing by IT | No |
| D6 | Planted harmless DLL next to X0 | D1 | Test operator | Module list | Nothing loaded from the application folder by the elevated mode | Single-file/side-file decision (20) | No |
| D8 to D11 | Stand-in placement with and without a PASS record; update swap; rollback; version comparison | Procedure steps; X0 releases | Test operator; IT placer (named) | Folder listings; hashes | Process works as written | Workflow (OA-76) revised | OA-75 names |
| E1 to E3 | Flip one byte and check the signature; doctored page hash versus signed manifest; old manifest refused | Offline verification test; test keys | Test operator | Verbatim status text | Modified file shows hash mismatch or invalid signature | Integrity design revised | Needs P0-29 |
| **E7 / AT-O11 (a) to (h)** | Distinguish a correctly signed stand-in with an **untrusted root** from modified, corrupted, unsigned, wrong-signer, expired, revoked and ambiguous cases | X0-S variants; test keys | Test operator; **independent reviewer** | Status text for each case, kept verbatim | (a) differs from (b), (c), (h) in evidence | **No validated mechanism for Step 6a: OD-28 stays open; releases end in HOLD** | Needs P0-29 |
| Named-pipe access controls | Pipe ACL, access by another user, heartbeat | **Needs a product-like pipe. Not in OD-31; none exists** | n/a | n/a | **Deferred to implementation** unless the owner authorises a throwaway pipe test | Remains NOT RUN | **Yes, new authorisation** |
| G (Windows facts only) | Whether a child process survives its parent's death; whether an appended, flushed file survives a virtual power-off; whether a global mutex blocks a second user | X0 test mode; snapshot | Test operator | Observations | Facts recorded; **full G1 to G11 stay NOT RUN until the product exists** | Journal and orphan-installer assumptions stay unvalidated | Scope acceptance P0-27 |
| Optional series F | Behaviour with the certificate trusted | A to C recorded | Admin (named) | As guide | Not part of the default evidence | n/a | **Yes: separate owner approval** (a trust change) |

### Stage D — Distribution

| Test ID | Objective | Prerequisites | Operator | Evidence | Expected result | Failure consequence | Extra approval? |
|---|---|---|---|---|---|---|---|
| V-M1 | Sharing scope: who can reach the library | Test site approved (P0-05) | Tenant administrator | Screenshots; test-account results | Scope limited to intended users | Decision 22 falls back | **Yes: tenant administrator** |
| V-M2 | Library permissions | V-M1 | Tenant administrator | Permission screenshots | Technician read-only; IT write | Same | Yes |
| V-M3 | Technician sign-in on a freshly imaged machine | V-M1 | Test operator | Screenshots | Sign-in works | Fallback distribution | Yes |
| V-M4 | `.exe` accepted, not blocked or quarantined | Benign test exe | Test operator | Upload and download results | Accepted | Fallback distribution | Yes |
| V-M5 | Download reliability, repeated hashes | Random 100 MB and 200 MB files | Test operator | Hash list | Hashes match every time | Fallback or IT-placed | Yes |
| V-M6 | Name and path rules | Test site | Test operator | Results | Names behave | Naming rule | Yes |
| V-M7 | Version history, recycle bin, rollback | Test site | Tenant administrator | Screenshots | Restorable | Rollback procedure changes | Yes |
| V-M8 | Audit trail availability | Test site | Tenant administrator | Screenshots | Access events visible | Evidence gap recorded | Yes |
| Offline verification rehearsal | All ten steps with test keys and stand-ins | P0-21, P0-25; separate channel record | Named verifier; **independent reviewer** | Completed Verification Result Record | Procedure workable on stand-ins | Procedure revised | Needs P0-29 |

### Stage E — Independent review

| Task | Objective | Operator | Evidence | Expected result | Failure consequence | Extra approval? |
|---|---|---|---|---|---|---|
| E-1 | Evidence completeness: every executed test has its evidence package | Independent reviewer | Review checklist | No gaps | Missing evidence means the test counts as NOT RUN | No |
| E-2 | Classify results: pass, fail, differs, blocked as designed, inconclusive, N/A | Independent reviewer | Results records | Each classified | Unclassified results stay NOT RUN | No |
| E-3 | Update the risk register (RK-18 to RK-29 and new) from evidence | Reviewer; architect | Revised register | Risks reflect evidence | Stale risk ratings | No |
| E-4 | Check acceptance criteria against what the evidence can and cannot show | Reviewer; architect | Review note | Gaps listed | Overclaiming | No |
| E-5 | Findings report for decisions 22, 26, 27 and 20 and for OD-28 | Architect | Report | Design changes proposed | Decisions stay open | No |
| E-6 | Cleanup: test site and accounts removed; machines restored; development certificates and keys destroyed and recorded; evidence stored | Test operator; tenant administrator | Cleanup record | Clean | Residual test trust or artefacts: stop and report | No |
| E-7 | Final Phase 0 recommendation; owner decides G1 | Independent reviewer; Owner | Written decision | Recommendation based on evidence | Implementation (G2) remains NO-GO | **Owner decision** |

---

## 4. Order of work and stop conditions

1. Owner decisions in `PHD-3.0-OWNER-DECISION-SUMMARY.md` (sections 1 and 3 first). 2. Confirm names and infrastructure (section 2). 3. Owner signs the checklist. 4. Stages A, then B, C and D in parallel on separate machines. 5. Stage E.

**Stop and tell the owner** if: a setting would have to be changed; a real credential, production device, employee laptop or production tenant data would be involved; a purchase would be needed; a certificate would have to be trusted; a test behaves unlike its description; or evidence contains something unexpected.

## 5. Technical blockers and unresolved risks (still open)

| # | Blocker or risk | Why it remains |
|---|---|---|
| TB-1 | No validated mechanism for Authenticode validity independent of chain trust (OD-28) | Needs the Phase 0 offline test |
| TB-2 | Named-pipe access controls cannot be tested without a product-like pipe | Not in OD-31 |
| TB-3 | Full single-window resilience (G1 to G11) needs the product | Only Windows facts can be gathered |
| TB-4 | Smart App Control may block a self-signed build entirely | Unknown until series A; no trust change allowed |
| TB-5 | Whether Microsoft 365 permits the intended sharing | V-M1 to V-M8 |
| TB-6 | WinGet under the separate ADMIN identity unverified | RD-01 to RD-07 |
| TB-7 | Detection values and the HP Support Assistant executable path unevidenced | Series H |
| TB-8 | Single-file packaging behaviour (extraction, planted files) unverified | A5, D6 |
| TB-9 | Phase 2B M1b versus zero cost | SC-4 |
| TB-10 | No names for any role; no confirmation of an enterprise CA | OA-71, OA-72 |

Risks RK-01 to RK-29 are unchanged and unproven; none is closed.
