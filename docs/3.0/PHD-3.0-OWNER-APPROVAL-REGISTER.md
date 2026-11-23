# PHD Installer 3.0: Owner Approval Register

> **Design Review Remediation (2026-11-23):** Section 3H added (OA-69 to OA-80); counts updated to 80 items; certificate wording corrected. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY.** 2026-11-22, branch `design/phd-installer-3.0`, built on commit `88050a9`. This register consolidates every decision found in the design documents and the earlier Phase 2B decision record. It does **not** authorise implementation, testing, publication or spending. **No decision is marked approved by me.** The "Owner response" column is blank on purpose: it is yours to fill in.

Nothing was built, signed, tested, uploaded, purchased, pushed, merged or deployed in preparing it, and no real-device or tenant test has been run.

## 1. Reading guide

**State** (each item has one state, the one that describes what must happen next; when more than one applies the order is Closed, Blocked, Awaiting technical evidence, Awaiting owner approval, Architecturally recommended):

| State | Meaning |
|---|---|
| 1 Architecturally recommended | I have written a recommendation; it has not yet been put to you for a decision |
| 2 Awaiting owner approval | Design complete or your proposal recorded; waiting for your explicit confirmation |
| 3 Awaiting technical evidence | Cannot be decided or closed until a real test or check produces evidence |
| 4 Blocked | Cannot proceed: missing input, a conflict with another requirement, or an unmet gate |
| 5 Closed | Approved earlier by you (or a standing requirement) with no action pending |

**Blocks:** `P0` = blocks the start of Phase 0 validation; `IMPL` = blocks implementation authorisation; `PROD` = blocks pilot or production rollout; `-` = none. **Financial:** "None (zero)" means no cost is involved or implied. Where a feature depends on a licence PHD may not have, the check records a failure and **nothing is bought**.

**Architecture approval is not approval to build or deploy.** G0, P0, G2, G3 and G4 are separate gates.

## 2. Decision summary

| State | Count | Items |
|---|---|---|
| 1 Architecturally recommended | 5 | OD-28, OD-29, OD-30, OD-31, OD-32 |
| 2 Awaiting owner approval | 39 | 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 21, 23, 24, 25, 26, 27, SC-1, SC-2, SC-3, G0, P0, OA-69, OA-70, OA-71, OA-72, OA-73, OA-74, OA-75, OA-76, OA-77, OA-78, OA-79, OA-80 |
| 3 Awaiting technical evidence | 15 | ADR-B10, ADR-B11, ADR-B12, RD-01, RD-02, RD-03, RD-04, RD-05, RD-06, RD-07, 4, 13, 14, 20, 22 |
| 4 Blocked | 6 | D8, M1b, SC-4, G2, G3, G4 |
| 5 Closed | 15 | D1, D2, D3, D4, D5, D6, D7, M1a, M1c, M3a, R1, R2, R3, R4, R5 |
| **Total items** | **80** | |

**Three items need your attention first.** (1) **SC-4:** the earlier decision M1b (pursue a publicly trusted code-signing certificate) conflicts with the zero-additional-cost requirement; I have not acted on it and need your choice. (2) **SC-1 to SC-3:** earlier decisions D1, D7 and M1a were made for the Phase 2B generator; the 3.0 desktop app is compiled and treats PowerShell as internal only, so please confirm their scope. (3) **Decisions 22 to 27** are recorded exactly as you proposed them and remain unapproved until you confirm.

## 3. The register

### A. Existing owner decisions (from `docs/DECISIONS.md`)

| ID | Decision | State | Architect recommendation | Evidence to close | Responsible role | Depends on | Financial | Blocks | Owner response |
|---|---|---|---|---|---|---|---|---|---|
| **D1** | Signed PowerShell payload with integrity checks (Phase 2B) | 5 Closed | Keep for the legacy Phase 2B path; intent carries into 3.0 signing design. See SC-1 | n/a | Owner | SC-1 | None (zero) | - | — |
| **D2** | Application approval by IT administrator only | 5 Closed | Retained in 3.0 catalogue workflow | n/a | Owner | - | None (zero) | - | — |
| **D3** | MSI/EXE handlers only with strict controls | 5 Closed | 3.0 keeps `vendor-installer` defined but disabled | n/a | Owner | - | None (zero) | - | — |
| **D4** | Never auto-uninstall or replace Office | 5 Closed | Retained | Behaviour proven only against fakes; device evidence in RD series | Owner | - | None (zero) | - | — |
| **D5** | Install missing apps only; no upgrades | 5 Closed | Retained | n/a | Owner | - | None (zero) | - | — |
| **D6** | Authorised IT admin account; resolve WinGet context explicitly | 5 Closed | Retained; resolution awaits RD-03/RD-04 | RD-03, RD-04 results | Owner; PHD IT administrator | RD-03/04 | None (zero) | - | — |
| **D7** | No-build-step architecture (Phase 2A/2B) | 5 Closed | Applies to the Phase 2B generator and static portal; the 3.0 desktop app needs a build step. See SC-2 | n/a | Owner | SC-2 | None (zero) | - | — |
| **D8** | Official PHD brand assets only | 4 Blocked | Neutral monogram tiles until assets arrive | Official asset files supplied | Owner | Asset supply | None (zero) | - | — |
| **M1a** | Two-part signed installer (engine plus selection list) | 5 Closed | Legacy Phase 2B; 3.0 uses signed catalogue plus request. See SC-3 | n/a | Owner | SC-3 | None (zero) | - | — |
| **M1b** | Pursue a publicly trusted organisational code-signing certificate | 4 Blocked | **Conflicts with zero additional cost.** See SC-4; nothing acquired | Owner decision on SC-4 | Owner | SC-4 | **Would cost money; not authorised** | PROD | — |
| **M1c** | Unsigned builds only for isolated IT testing | 5 Closed | Retained; enforced by the `unsigned-development` channel | n/a | Owner | - | None (zero) | - | — |
| **M3a** | TECH standard account plus separate ADMIN credentials via UAC | 5 Closed | Retained as the 3.0 model | RD-03, RD-07 | Owner; PHD IT administrator | RD-03/07 | None (zero) | - | — |
| **R1** | Log permissions (SYSTEM and Administrators) | 5 Closed | Retained in 3.0 | Windows ACL tests | Owner | - | None (zero) | - | — |
| **R2** | Per-application timeouts (15/15/15/20/30/90 min) | 5 Closed | Retained | n/a | Owner | - | None (zero) | - | — |
| **R3** | Controlled Windows test environment; RD-01 to RD-07 | 5 Closed | Retained | RD results (see RD rows) | Owner | OD-30 | None (zero) | - | — |
| **R4** | Signing architecture presented, not implemented | 5 Closed | Presented; implementation is gated (see G2 row) | n/a | Owner | - | None (zero) | - | — |
| **R5** | No Phase 2C implementation before RD-01..07 reviewed | 5 Closed | Retained | n/a | Owner | RD rows | None (zero) | - | — |
| **ADR-B10** | `--scope machine` not added to WinGet commands yet | 3 Awaiting technical evidence | Decide after device results | RD-06, RD-07 evidence | PHD IT administrator; Owner | RD-06/07 | None (zero) | IMPL | — |
| **ADR-B11** | Click-to-Run record with no product treated as uncertain | 3 Awaiting technical evidence | Review after device results | Office evidence on test machines | PHD IT administrator | OD-30 | None (zero) | IMPL | — |
| **ADR-B12** | `--source winget` not added to WinGet command | 3 Awaiting technical evidence | Decide after device results | RD-06, RD-07 evidence | PHD IT administrator | RD-06/07 | None (zero) | IMPL | — |

### B. Phase 2B real-device tests (mandatory)

| ID | Decision | State | Architect recommendation | Evidence to close | Responsible role | Depends on | Financial | Blocks | Owner response |
|---|---|---|---|---|---|---|---|---|---|
| **RD-01** | ADMIN elevated: WinGet found and working | 3 Awaiting technical evidence | Mandatory | Filled results record, evidence folder, independent review | PHD IT administrator (tester); Independent reviewer | OD-30 | None (zero) | IMPL | — |
| **RD-02** | TECH not elevated: what a standard technician sees | 3 Awaiting technical evidence | Mandatory (informational) | as above | as above | OD-30 | None (zero) | IMPL | — |
| **RD-03** | TECH supplies ADMIN credentials at UAC: WinGet in ADMIN context | 3 Awaiting technical evidence | Mandatory; core of the operating model | as above | as above | OD-30 | None (zero) | IMPL | — |
| **RD-04** | Brand-new admin profile: WinGet available | 3 Awaiting technical evidence | Mandatory | as above | as above | OD-30 | None (zero) | IMPL | — |
| **RD-05** | Windows 10 baseline (only if in fleet) | 3 Awaiting technical evidence | Mandatory if Windows 10 is in the fleet, else N/A recorded | as above, or "not applicable" statement | as above | OD-30; fleet confirmation | None (zero) | IMPL | — |
| **RD-06** | Same-account elevation installs Chrome (real install on a test machine) | 3 Awaiting technical evidence | Mandatory | as above | as above | OD-30 | None (zero) | IMPL | — |
| **RD-07** | Different-account elevation installs Chrome (real install on a test machine) | 3 Awaiting technical evidence | Mandatory | as above | as above | OD-30 | None (zero) | IMPL | — |

### C. Decisions 1 to 21 (3.0 design documents)

| ID | Decision | State | Architect recommendation | Evidence to close | Responsible role | Depends on | Financial | Blocks | Owner response |
|---|---|---|---|---|---|---|---|---|---|
| **1** | Overall architecture (static portal, native app, helper, signed bundle, no backend) | 2 Awaiting owner approval | Recommended | Owner written decision | Owner | - | None (zero) | IMPL | — |
| **2** | Engine strategy: port orchestration first; PowerShell frozen in repository | 2 Awaiting owner approval | Recommended | Owner written decision | Owner | 1 | None (zero) | IMPL | — |
| **3** | Live event channel: ACL-protected named pipe plus sanitised snapshot | 2 Awaiting owner approval | Recommended | Owner decision; later AT-M tests | Owner | 1 | None (zero) | IMPL | — |
| **4** | Editor and licence terms (VS Code, base C# extension; not Visual Studio Community or C# Dev Kit) | 3 Awaiting technical evidence | Recommended | Written check of current licence terms | PHD IT administrator; legal if available | - | None (zero) | IMPL | — |
| **5** | Legacy generator disposition | 2 Awaiting owner approval | Follows decision 23 | Confirmation of 23 | Owner | 23 | None (zero) | PROD | — |
| **6** | Product and folder names (`PHD Onboarding` vs `PHD Installer`) | 2 Awaiting owner approval | Keep existing paths and mutex names unless you prefer renaming | Owner decision | Owner | - | None (zero) | IMPL | — |
| **7** | Version policy (exact pin or minimum version) | 2 Awaiting owner approval | Exact pin for the six apps (matches "no upgrades") | Owner decision | Owner | - | None (zero) | IMPL | — |
| **8** | Signing custody: two custodians, offline machine, any existing token | 2 Awaiting owner approval | Two different people; no purchase | Named people; machine identified; rehearsal record | Owner; Key custodians A and B | OD-29 | None (zero) | IMPL, PROD | — |
| **9** | Bundle lifetime (30 days proposed) | 2 Awaiting owner approval | 30 days | Owner decision | Owner | - | None (zero) | IMPL | — |
| **10** | Distribution channel for the app | 2 Awaiting owner approval | Follows decision 22 | Decision 22 final | Owner | 22 | None (zero) | PROD | — |
| **11** | Report collection channel and retention | 2 Awaiting owner approval | Existing IT channel; periods per OD-32 | DPO notes; written procedure | DPO; Owner | OD-32 | None (zero) | PROD | — |
| **12** | Portal visibility (catalogue and hashes publicly readable; hash informational only) | 2 Awaiting owner approval | Accept for baseline or keep portal internal | Owner decision after DPO view | Owner; DPO | - | None (zero) | PROD | — |
| **13** | GitHub plan features and Netlify per-file limit | 3 Awaiting technical evidence | Alternatives only; no action needed unless used | Plan page capture; limit check | PHD IT administrator | - | None (zero) | - | — |
| **14** | Clean Windows 11 Smart App Control and SmartScreen test | 3 Awaiting technical evidence | Defined in the Windows validation guide | Series A, B, C evidence | Windows test engineer; Independent reviewer | OD-30, OD-31, 27 | None (zero) | IMPL | — |
| **15** | IT reader SID, department list and mapping; brand assets | 2 Awaiting owner approval | Owner supplies inputs | Inputs received | Owner; PHD IT administrator | D8 | None (zero) | IMPL | — |
| **16** | Helper form: one exe two modes, or separate embedded helper | 2 Awaiting owner approval | One exe, two modes | Owner decision | Owner | 1 | None (zero) | IMPL | — |
| **17** | Office setup window visible or hidden | 2 Awaiting owner approval | Visible (matches Phase 2B), until evidence says otherwise | Owner decision | Owner | - | None (zero) | IMPL | — |
| **18** | Sequential installs by default | 2 Awaiting owner approval | Sequential | Owner decision | Owner | - | None (zero) | IMPL | — |
| **19** | Application icons | 2 Awaiting owner approval | Neutral tiles until assets arrive | Icon files or default accepted | Owner | D8 | None (zero) | IMPL | — |
| **20** | Single-file packaging vs protected side-file layout | 3 Awaiting technical evidence | Decide on test evidence | AT-M17; Windows series A5, D6 | Windows test engineer; Developer after G2 | OD-31 | None (zero) | IMPL | — |
| **21** | UI stall threshold (250 ms) and heartbeat (5 s) | 2 Awaiting owner approval | As proposed | Owner decision | Owner | - | None (zero) | IMPL | — |

### D. Decisions 22 to 27 (proposed by the owner, pending explicit confirmation)

| ID | Decision | State | Architect recommendation | Evidence to close | Responsible role | Depends on | Financial | Blocks | Owner response |
|---|---|---|---|---|---|---|---|---|---|
| **22** | Executable hosting: Netlify portal, Microsoft 365 for the exe; alternatives GitHub Releases and Netlify binary hosting | 3 Awaiting technical evidence | Recommended, conditional on V-M1 to V-M8 | Filled V-M results, reviewed; Owner confirmation | PHD IT administrator (tenant); Independent reviewer; Owner | Tenant test-site approval; OD-32 | None; if a licence feature is missing the check fails and nothing is bought | PROD | — |
| **23** | Legacy generator: repository only; not in 3.0 portal; no deletion; Netlify directory change needs separate approval | 2 Awaiting owner approval | Recommended; design complete | Owner confirmation; AT-D4, AT-D16 later | Owner | - | None (zero) | PROD | — |
| **24** | Catalogue updates: signed data-only HTTPS retrieval and manual import; no rollback; no silent exe update | 2 Awaiting owner approval | Recommended; design complete | Owner confirmation; AT-D13, D15, D21 later | Owner; DPO (request-address logging) | 9, 25 | None (zero) | IMPL | — |
| **25** | Separate signing identities for catalogue and release manifest; offline keys; self-signed limits documented | 2 Awaiting owner approval | Recommended; design complete | Owner confirmation; custodians named (decision 8) | Owner; Key custodians A and B | 8, OD-29 | None (zero) | IMPL, PROD | — |
| **26** | Executable location: `%ProgramFiles%\PHD\Installer\`; IT places at imaging; an authorised administrator may install; Downloads must not enable provisioning | 2 Awaiting owner approval | Recommended | Owner confirmation; AT-D18; Windows series D | Owner; Windows test engineer | OD-28 | None (zero) | IMPL, PROD | — |
| **27** | Windows trust policy: no weakening of Smart App Control, SmartScreen, exclusions or bypasses; test self-signed builds on clean Windows 11; fleet trust change needs separate approval | 2 Awaiting owner approval | Recommended as policy; mechanism after evidence | Owner confirmation; Windows series A to C | Owner; Windows test engineer; Independent reviewer | OD-30, OD-31 | None (zero) | P0, IMPL, PROD | — |

### E. OD-28 to OD-32 (recommendations prepared)

| ID | Decision | State | Architect recommendation | Evidence to close | Responsible role | Depends on | Financial | Blocks | Owner response |
|---|---|---|---|---|---|---|---|---|---|
| **OD-28** | Independent Release Verifier, verification procedure, record, independent channel | 1 Architecturally recommended | Recommended in section 6.1 of this register | Owner decision; named verifier; one rehearsal | Owner | OD-31, 25 | None (zero) | PROD | — |
| **OD-29** | Certificate and key lifetime, renewal, revocation, backup, custody, timestamping | 1 Architecturally recommended | Recommended in section 6.2; no paid timestamping or signing | Owner decision; timestamp service terms checked if used | Owner; Key custodians; PHD IT administrator | 8, 25 | None (zero) | IMPL, PROD | — |
| **OD-30** | Test environment and licences from existing hardware and legitimate licences | 1 Architecturally recommended | Recommended in section 6.3; nothing bought | Machine list with licence source and edition | PHD IT administrator | - | None (zero) | P0 | — |
| **OD-31** | Phase 0 test artifacts: stand-in exe, offline verification test, non-production signed catalogue, controlled Windows security tests | 1 Architecturally recommended | Recommended in section 6.4; authorise only these | Owner written authorisation (checklist signature) | Owner | OD-30 | None (zero) | P0 | — |
| **OD-32** | Retention periods (proposed, not an approved PHD policy) | 1 Architecturally recommended | Proposed in section 6.5 | DPO review; Owner decision | DPO; Owner | 11 | None (zero) | P0, PROD | — |

### F. Scope confirmations raised by this consolidation

| ID | Decision | State | Architect recommendation | Evidence to close | Responsible role | Depends on | Financial | Blocks | Owner response |
|---|---|---|---|---|---|---|---|---|---|
| **SC-1** | Scope of D1 (signed PowerShell payload) now that PowerShell is internal only in 3.0 | 2 Awaiting owner approval | D1 stays for the legacy Phase 2B path only; its integrity intent is met in 3.0 by Authenticode plus signed manifests | Owner confirmation | Owner | - | None (zero) | IMPL | — |
| **SC-2** | Scope of D7 (no build step) now that the 3.0 desktop app is compiled | 2 Awaiting owner approval | D7 stays for the generator and static portal; 3.0 desktop app has a build step | Owner confirmation | Owner | - | None (zero) | IMPL | — |
| **SC-3** | Scope of M1a (two-part PowerShell installer) for 3.0 | 2 Awaiting owner approval | M1a is legacy Phase 2B; 3.0 uses signed catalogue plus request record | Owner confirmation | Owner | - | None (zero) | IMPL | — |
| **SC-4** | M1b (publicly trusted certificate) versus zero additional cost | 4 Blocked | Cannot proceed without a funding decision. Options: (a) withdraw M1b for this project; (b) keep it as a separately funded request outside this project, spending nothing now; (c) fund it. I recommend (b) so the question is recorded but nothing is spent | Owner written choice | Owner | Funding authority outside this project | **Would cost money; not authorised** | PROD | — |

### H. Items raised by the design review remediation (2026-11-23)

All state **2 Awaiting owner approval**. Each depends on the design only; closing evidence is listed. Financial: **none** (zero cost) for every item.

| ID | Decision | State | Architect recommendation | Evidence to close | Responsible role | Depends on | Financial | Blocks | Owner response |
|---|---|---|---|---|---|---|---|---|---|
| **OA-69** | Five-mechanism signing taxonomy and withdrawal of "PHD internal CA" wording (ADR-3-36) | 2 Awaiting owner approval | Recommended; documentation only | Owner confirmation; AT-K1, AT-K2 later | Owner | 25 | None (zero) | IMPL | — |
| **OA-70** | Key classes and lifecycle: separate dev/test, catalogue, release and certificate keys; ceremony; custody; backup; rotation; revocation (ADR-3-37, ADR-3-38) | 2 Awaiting owner approval | Recommended | Owner confirmation; AT-K3 to AT-K8 later | Owner | 25, OD-29 | None (zero) | IMPL, PROD | — |
| **OA-71** | Does PHD operate an enterprise certification authority? Owner supplies evidence or confirms none | 2 Awaiting owner approval | Treat as **none** unless evidenced; S2 stays conditional | Written statement; if yes, CA name, template, administrator, trust reach | Owner; PHD IT administrator | - | None if existing (zero) | P0 (P0-22) | — |
| **OA-72** | Name Key Custodian A, Key Custodian B, Signer, Independent Release Verifier and IT Placers; confirm separation | 2 Awaiting owner approval | Recommended; no person fills preparer, signer and verifier for one release | Named list | Owner | 8 | None (zero) | P0 (P0-23), PROD | — |
| **OA-73** | Adopt the offline release verification procedure (ties to OD-28) | 2 Awaiting owner approval | Recommended | Owner confirmation; rehearsal evidence (P0-25) | Owner; Verifier | OD-28, OA-72 | None (zero) | PROD | — |
| **OA-74** | Agree the separate trusted channel for the IT Verification Record | 2 Awaiting owner approval | Recommended: signed hard copy or hand delivery, confirmed by voice with the Owner | Written channel rule | Owner; Verifier | OA-73 | None (zero) | P0 (P0-24), PROD | — |
| **OA-75** | Authorised IT Placer list (administrators permitted to place or replace the executable) | 2 Awaiting owner approval | Recommended; named individuals, not a shared account | Named list | Owner; PHD IT administrator | 26 | None (zero) | PROD | — |
| **OA-76** | Accept the protected-folder workflow including the **additional IT placement step** (ADR-3-41, decision 26 detail) | 2 Awaiting owner approval | Recommended | Owner confirmation; AT-P1 to AT-P10, Windows series D | Owner | 26, OA-75 | None (zero) | IMPL, PROD | — |
| **OA-77** | Accept the resilience design: journal, no silent repeat, finish-then-stop, timeout pause, single-session lock, no reattachment; journal location and retention as proposed (OD-32) | 2 Awaiting owner approval | Recommended | Owner confirmation; AT-R1 to AT-R14; DPO note | Owner; DPO | OD-32 | None (zero) | IMPL | — |
| **OA-78** | When the exe is launched from an unprotected folder: allow read-only functions, or the banner only | 2 Awaiting owner approval | Recommended default: banner and About only | Owner choice | Owner | 26 | None (zero) | IMPL | — |
| **OA-79** | Adopt the verification model, nine facts, final-status table and report schema 3 | 2 Awaiting owner approval | Recommended | Owner confirmation; AT-V1 to AT-V14; RD evidence for detection values | Owner | RD-01 to RD-07 | None (zero) | IMPL | — |
| **OA-80** | Accept that HP Support Assistant is verified by registration only until an executable path is evidenced | 2 Awaiting owner approval | Recommended | Owner choice; series H evidence | Owner; Windows test engineer | OA-79 | None (zero) | IMPL | — |

### G. Gates

| ID | Decision | State | Architect recommendation | Evidence to close | Responsible role | Depends on | Financial | Blocks | Owner response |
|---|---|---|---|---|---|---|---|---|---|
| **G0** | Architecture approval (design baseline only) | 2 Awaiting owner approval | **Recommend GO**, conditional on confirming decisions 26, 27 and the scope items SC-1 to SC-3 | Owner written approval | Owner | 1-3, 16, 22-27 | None (zero) | - | — |
| **P0** | Phase 0 test authorisation (checklist signed) | 2 Awaiting owner approval | Recommend authorising once the checklist items are ready | Signed `PHD-3.0-PHASE-0-AUTHORISATION-CHECKLIST.md` | Owner | OD-30, OD-31, OD-32, 27 | None (zero) | P0 | — |
| **G2** | Implementation authorisation | 4 Blocked | **NO-GO** until Phase 0 evidence is filed and reviewed | Filed and reviewed Phase 0 evidence; Owner written authorisation | Owner | P0 evidence; G0; 8; OD-29; SC-1..3 | None (zero) | IMPL | — |
| **G3** | Controlled pilot | 4 Blocked | NO-GO | Pilot plan; evidence from implementation tests | Owner | G2 | None (zero) | PROD | — |
| **G4** | Production rollout, including any Netlify publishing-directory change (BL-11) | 4 Blocked | NO-GO | Separate written approval; zero-cost check; evidence | Owner | G3; 22; 23; 27 | None (zero) | PROD | — |

## 4. Non-negotiable project requirements (owner, standing)

All fourteen are **Closed** as requirements. "Designed" means the design documents meet them; **no requirement is proven** until the acceptance tests run on Windows.

| # | Requirement | Where the design meets it | Proven? |
|---|---|---|---|
| 1 | Genuine native Windows desktop application | System architecture 2A; technical design 2A; AT-D1 | No |
| 2 | Distributed as `PHD-Installer.exe` | System architecture 2A, 2B; release architecture 1 | No |
| 3 | No CMD, BAT or PS1 for technicians | Technical design 4.3; AT-D2, AT-D4, AT-D16 | No |
| 4 | One graphical installation interface | System architecture 2A; AT-M1 to AT-M10; AT-D8 | No |
| 5 | All selected applications in one dashboard | Technical design 3.1 | No |
| 6 | Individual application installation states (eleven) | Technical design 3.2 | No |
| 7 | Actual start, completion and duration | Technical design 3.3 (monotonic stopwatch) | No |
| 8 | Measurable progress only when the installer supports it | Technical design 4.0.10; AT-M11 | No |
| 9 | Independent verification of every application | Technical design 3.2 (Verifying state), 4; Phase 2B verification rules | Mocks only |
| 10 | Final provisioning report | Technical design 3.5, 5 | No |
| 11 | Separate TECH and ADMIN contexts | TECH/ADMIN elevation design; M3a | Awaits RD-03, RD-07 |
| 12 | Protected privileged components | Decision 26; release architecture 6; AT-D18 | No |
| 13 | Approved application registry preserved | Migration matrix row 19 (identifiers and values unchanged); schemas | No |
| 14 | Zero additional cost | Section 8 below; zero-cost register | Review only |

PowerShell, if used, is internal only (technical design 4.3). The Phase 2B generator stays in the repository for historical reference only and does not appear in the 3.0 portal (decision 23, pending your confirmation).

## 5. Phase 0 readiness (summary)

The authorisation checklist is `PHD-3.0-PHASE-0-AUTHORISATION-CHECKLIST.md`. Phase 0 covers: the Windows 11 test machine; Smart App Control and SmartScreen behaviour; self-signed certificate limits; executable integrity verification; the protected installation location; elevated-helper security; TECH/ADMIN execution; WinGet under ADMIN (RD-03, RD-04); Microsoft 365 checks V-M1 to V-M8; single-file extraction and tampering; and RD-01 to RD-07, which remain mandatory. **Phase 0 cannot start until** OD-30 (machines and licences), OD-31 (authorised artifacts), OD-32 (an interim evidence-handling rule), decision 27 (conduct policy) and the checklist signature are in place. No test is passed without actual evidence; every result is blank today.

## 6. Recommendations for OD-28 to OD-32

All periods, roles and procedures below are **proposals for your decision**. Nothing here is approved.

### 6.1 OD-28: Release Verifier

**Recommendation.** Appoint a **Release Verifier** who is **independent of the person who prepares and signs the release**. Concretely: the verifier is not the release manager who uploads, is not a key custodian who signs, and holds **no private key**. Name a deputy. The verifier's job is to confirm, from outside the release process, that what is about to be placed on laptops is exactly what was signed.

**Responsibilities**
1. Verify each release and each catalogue bundle before it is placed or published.
2. Keep the verification record and send it by the independent channel.
3. Refuse and escalate on any mismatch; never "fix" a release.
4. Keep the enrolled signer thumbprints and pinned public-key fingerprints (received at the key ceremony) in the verifier's own record.
5. Re-verify after any rollback or revocation.

**Verification procedure** (uses the offline verification test authorised by OD-31; **not built yet**)
1. Obtain the release file by the ordinary route (the Microsoft 365 library or the portal link), as a technician would.
2. Compute its SHA-256 and size.
3. Read the Authenticode signature: signer thumbprint must equal the enrolled thumbprint; status must show no tampering.
4. Verify the **signed release manifest** with the pinned **release** public key offline: `purpose` is `phd-release-manifest`, `keyId` starts `phd-release-key-`, `sequence` is higher than the last verified, `file` is `PHD-Installer.exe`, the manifest hash and size equal step 2, the file is not in `revoked`.
5. Verify the **catalogue bundle** with the pinned **catalogue** key offline: `purpose` is `phd-catalogue-bundle`, `sequence` not lower than the last, unexpired, `minAppVersion` not above this release unless intended, six approved applications unchanged.
6. Confirm the portal's publish folder contains no generator or engine files and no `.cmd`, `.bat` or `.ps1` (AT-D16 scan output).
7. Confirm the library permissions and sharing state are still those recorded by V-M1 and V-M2.
8. Complete and sign the verification record; send it; file it.

**Evidence required:** the computed hash and size; signature output; the offline verifier's output; the manifest and bundle file hashes; the scan output; screenshots of library permissions; date and time; verifier name and deputy.

**Verification record fields:** record number; release version and `sequence`; file name, size, SHA-256; signer thumbprint; manifest hash and `keyId`; bundle version, `sequence`, expiry, `minAppVersion`; result for steps 3 to 7; verifier; date; the channel used; any exception. Signed or sent from the verifier's own account.

**Independent channel.** A channel **independent of both the portal and the Microsoft 365 library**: PHD's existing IT messaging (the exact channel to be named by you) from the verifier's own account, plus a copy in the restricted IT evidence area. The record is never published on the portal or stored only in the library. This human channel is the trust root for the **first** copy of any release; the design says so openly.

**Dependencies:** OD-31 (verification test), decision 25 (keys), decision 8 (custody). **Cost:** none. **Blocks:** pilot and production.

### 6.2 OD-29: key and certificate lifetime, renewal, revocation, backup, custody, timestamping

**Zero-cost limits, stated first.** No hardware token is bought; no certificate authority or revocation service exists; software keys on an offline machine are the baseline; public publisher trust is not available. Nothing below introduces a paid timestamping or signing service.

| Item | Proposal (not approved) |
|---|---|
| **Catalogue signing key** | ECDSA P-256; **12-month lifetime**; the next key is generated in advance and already pinned in the app (the design pins current and next), so rotation needs no emergency release |
| **Release-manifest signing key** | ECDSA P-256; **24-month lifetime**, same current-and-next arrangement |
| **Authenticode certificate** | Self-signed code-signing certificate (S1; no internal CA is evidenced); **24-month validity** (a proposal; the Windows evidence may change it); renewal starts **60 days** before expiry; the thumbprint is enrolled with the Release Verifier and listed in the signed release manifest |
| **Renewal** | New key or certificate made on the offline machine by the custodians; new release signed; the old one stays valid for verification of old releases until retired; every renewal is entered in the signing audit record |
| **Revocation** | No CRL or OCSP exists for a self-signed certificate. Revocation therefore means: add the version and hash to `revoked` in a new signed release manifest; raise `minAppVersion` in the signed catalogue so older executables refuse to provision; stop pinning the key in the next release; remove the file from the library; if the fleet was ever told to trust the certificate (decision 27 requires separate approval), remove that trust through the same management route |
| **Backup and recovery** | An encrypted backup of each private key on a **second** removable medium, held by the **other** custodian in a different physical location; passphrases sealed and split between custodians; a recovery drill each year on a throwaway key; if a key is lost, the pinned **next** key takes over and a new release is signed |
| **Offline custody** | Two different custodians; one offline machine that never joins the network and is not used for other work; keys exist only there and in the two encrypted backups; never in the repository, portal, Microsoft 365, the application or any build log; every signing event goes in an append-only record (date, who, what hash, what sequence) |
| **Compromise** | Treat as revocation above plus: stop using the key at once, inform the Owner and DPO, issue a new key, publish a signed catalogue and manifest with higher sequences and a raised `minAppVersion`, review what was signed since the suspected date |

**Timestamping options**

| Option | What it does | Cost and dependency | Limits |
|---|---|---|---|
| A. Free public RFC 3161 timestamp service | A third party signs the time over the file's hash; a timestamped signature can stay valid after the certificate expires where the chain is trusted | Zero cost, but an **external dependency**; only the **hash** is sent (not the file); the service's terms must be read and the DPO consulted | For a self-signed certificate that Windows does not trust, a timestamp does not make it trusted; benefit is limited. Not verified by me whether App Control for Business signer rules honour it for private certificates |
| **B. No external timestamp; re-sign at renewal** | The signature is treated as valid only within the certificate's lifetime; each release is re-signed on renewal | Zero cost, no dependency | Old copies of the exe stop validating after expiry (they keep running; only the signature check changes) |
| **C. Own timestamp record in the signed release manifest** (`releasedAt`, `sequence`) | A record signed by the release key, independent of Windows | Zero cost | Not recognised by Windows; it supports audit and verification, not Windows trust |

**Recommendation:** B plus C as the baseline (no external dependency); consider A only if the Windows evidence shows it helps and the terms and DPO view are acceptable. **Blocks:** implementation and production.

### 6.3 OD-30: test environment and licences

**Rule:** use **existing PHD hardware** and **legitimately available Windows licences** (the licences already on those devices). Do not assume any paid licence, subscription or purchase is available. Nothing is bought.

| Machine | Source | Edition dependency | Alternative if the edition lacks it |
|---|---|---|---|
| T1 clean Windows 11 | A spare wiped device, or a VM on an existing host | Smart App Control exists only on Windows 11 and its mode depends on how the install was made (must be recorded as found); **not verified** how a reset or in-place upgrade changes it | Use a genuinely clean installation on spare hardware and record the mode; if SAC is not in the state needed, record that state instead of changing it |
| T2 Windows 11 with SAC off as found | Another existing device (for example an upgraded one) | Same | Same |
| T3 Windows 10 | Only if in the fleet. As I understand, Windows 10 support ended on 14 October 2025; confirm | n/a | Mark RD-05 "not applicable" if none in the fleet |
| T4 managed-like laptop | An existing device that receives PHD's policies | Management tooling PHD already has | Skip policy cases and record that they were not tested |
| Virtualisation | Hyper-V is available on Windows Pro, Enterprise and Education, not Home (as I understand; confirm) | Edition | A spare physical device restored from an image |
| Disk encryption for key backups | BitLocker is edition-dependent (as I understand; confirm) | Edition | Another free, strongly encrypting tool PHD already approves |
| Microsoft evaluation images | Time-limited evaluation copies are offered by Microsoft for testing; **terms not verified by me** | Evaluation licence terms | Only if PHD confirms the terms allow the use |

**Accounts:** disposable `TECH-TEST` (standard) and `ADMIN-TEST` (administrator); never real credentials. **Tenant:** the Microsoft 365 checks use PHD's own tenant (no separate test tenant is assumed) and need a test site and test accounts created and removed by the tenant administrator. **Evidence needed to close:** a machine list with licence source, edition and Windows build. **Blocks:** Phase 0.

### 6.4 OD-31: Phase 0 test artifacts

**Recommendation:** authorise only the following, all **harmless, isolated and non-production**.

| Artifact | Constraints |
|---|---|
| **Stand-in executable (X0)** | A trivial window that shows its own path and exits. No network access, no installation behaviour, no persistence, no elevation request except the test mode defined in the Windows guide, no reading of credentials. Built the same way as the product (self-contained single file) so extraction behaviour is observed. Source reviewed by a second person; hash recorded at build; one build per test series |
| **Offline release-verification test** | A throwaway check that verifies signatures on a **test** release manifest and **test** catalogue with **test** keys, offline, reads files only, prints pass or fail. It is a test harness, not the product |
| **Non-production signed catalogue** | A bundle labelled test (`purpose` set so it cannot be accepted by production), signed with test keys that are pinned in nothing, never uploaded to the release library or the portal, never containing credentials |
| **Controlled Windows security tests** | The series in the Windows validation guide, on the listed machines, with no setting weakened |

**Not authorised by OD-31:** a production installer; any application installation performed by new code; deployment or publication of anything; real keys; real credentials; changes to Windows security settings; running any of these on an employee machine. **RD-06 and RD-07 install Chrome through the existing Phase 2B generator on test machines; they are covered by the earlier decision R3, not by OD-31.** **Where the source lives:** the restricted IT evidence area, outside the product source tree, until you decide otherwise. **Builder and signer:** to be named by you; I am not authorised to build or run them. **Cost:** none.

### 6.5 OD-32: retention periods

**These are proposed periods, not an approved PHD retention policy.** I have not seen PHD's retention schedule; the DPO should align each period with it and with the Nigeria Data Protection Act 2023 principle of keeping data no longer than needed. Until you approve periods, the **interim rule** is: keep in restricted storage, delete nothing, and review within 90 days.

| Record | Proposed period | Starts | Reason | Approved? |
|---|---|---|---|---|
| Installation logs (per device, protected) | 12 months | Run date | Troubleshooting window; contain hostnames and usernames | **No, proposed** |
| JSON and summary reports | 12 months | Run date | Provisioning record; the asset inventory is a separate record with its own rule | **No, proposed** |
| Release verification records | 3 years | Release withdrawn | Supports audit and incident review | **No, proposed** |
| Catalogue versions (signed bundles) | 3 years | Bundle expiry | Reconstruct what was approved when | **No, proposed** |
| Catalogue and release hash log (hashes and metadata only) | Life of the product | Creation | No personal data; needed for rollback and revocation | **No, proposed** |
| Security test evidence (Phase 0 and later) | 3 years | Filing, or release withdrawn for release tests | Shows the basis for trust decisions; screenshots checked for personal data before filing | **No, proposed** |
| Signing audit records | 5 years | Key retired | Accountability for signing events | **No, proposed** |
| Microsoft 365 audit data | Whatever PHD's licence provides | n/a | Set by licence; V-M8 records it; nothing is bought to extend it | n/a |

**Evidence to close:** DPO review and your written decision. **Blocks:** Phase 0 evidence handling (interim rule suffices to start) and production.

## 7. Outstanding security risks

| # | Risk | Status |
|---|---|---|
| 1 | Smart App Control or SmartScreen may block or warn on a self-signed exe; Microsoft's page does not say how SAC treats private certificates | Unknown; Phase 0 series A, B |
| 2 | The first copy of a release can only be trusted through a human channel and the enrolled thumbprint | Accepted limit; OD-28 |
| 3 | A local administrator can replace a file in the protected folder | Accepted limit |
| 4 | A re-imaged machine returns to the embedded catalogue floor until expiry | Accepted, bounded by 30-day lifetime |
| 5 | Single-file self-extraction might create user-writable files an elevated process loads | Unknown; AT-M17, series A5, D6 |
| 6 | WinGet may not work for the ADMIN account | Unknown; RD-03, RD-04 |
| 7 | Microsoft 365 policy, Conditional Access, mark-of-the-web and download reliability may defeat the route | Unknown; V-M1 to V-M8 |
| 8 | Software keys held by a small team | Accepted at zero cost; custody, backup and rehearsal (OD-29) |
| 9 | A self-signed certificate shows "unknown publisher" at UAC; technicians may get used to it | Unknown; series C; training |
| 10 | Netlify pauses the whole site at its credit limit and then refuses deploys | Mitigated: the binary is not hosted there |
| 11 | The portal host logs request addresses for catalogue retrieval | DPO note needed |
| 12 | The earlier M1b decision conflicts with zero cost | Blocked on SC-4 |
| 13 | Nothing has been tested on real Windows or in the real tenant | All evidence outstanding |

## 8. Zero-cost compliance

No item in this register requires spending. Hosting uses the existing Netlify Free plan (portal only) and existing Microsoft 365 storage; signing uses built-in tooling and software keys; tests use existing hardware and licences; no paid certificate, timestamp, monitoring, API, database, development tool or subscription is introduced. **Where zero cost cannot deliver an outcome** the limit is stated and a decision is requested: public publisher trust and a fleet route through Smart App Control (SC-4, decision 27); hardware-protected keys (OD-29); audit retention beyond the licence (V-M8); Windows licences for testing (OD-30). **No security control is weakened to make a feature appear free.** This round added no expenditure.

## 9. Recommendation

- **ARCHITECTURE: GO (recommended to you; not yet approved).** Conditional on you confirming decisions 26 and 27 and the scope items SC-1 to SC-3, and acknowledging that decisions 22 to 25 stay provisional until their evidence exists.
- **PHASE 0: NO-GO today; GO once the authorisation checklist is complete and signed.** The prerequisites are OD-30, OD-31, an interim evidence rule under OD-32, decision 27 confirmed, tenant approval for the V-M test site, and named testers and reviewer.
- **IMPLEMENTATION: NO-GO.** Not before Phase 0 evidence (RD-01 to RD-07, V-M1 to V-M8, Windows series A to E) is filed and independently reviewed, and your written authorisation (G2).
- **PRODUCTION: NO-GO.** Not before an implementation, a pilot (G3) and a separate deployment approval (G4), including any Netlify publishing-directory change.

Approving the architecture is **not** approval to build or deploy the application.

## 10. Proposed design baseline designation (awaiting owner acceptance)

**This is a proposal. The baseline is not approved, and passing checks does not make it so.** Acceptance is your explicit decision (G0).

| Item | Value |
|---|---|
| Proposed designation | PHD Installer 3.0 design baseline candidate (the exact commit below) |
| Branch | `design/phd-installer-3.0` |
| Commit | `ee1862e` (full hash: `git rev-parse ee1862e`) |
| Contents | 30 Markdown documents in `docs/3.0` |
| Archive checksum (SHA-256) | `81f00e051501b88e21d17dd2ffa82684dff64d279f78cb38fdd33dab8b9dc847` |
| How to reproduce | `git archive --format=zip --mtime="$(git show -s --format=%cI ee1862e)" --prefix=PHD-3.0/ ee1862e:docs/3.0 \| sha256sum` (the fixed modification time makes the bytes reproducible; verified three times) |
| Earlier ZIP given to you | Checksum `de1eceef...ed1e0f`: **identical file contents, different bytes** (its timestamps were taken at build time, so that recipe was not byte-reproducible). Use the checksum above for the baseline |
| Checks passed at proposal time | Branch and commit as reported; working tree clean; 30 documents; Steps 6a, 6b, 6c, AT-O11, RK-29, R-SIGN 0 and test E7 present; all cross-references resolve; JSON blocks parse; register state counts (80 items) match its rows; checklist P0-01 to P0-28 all unticked; every validation result NOT RUN |
| Documents added after this commit | Owner decision summary and Phase 0 readiness plan; checklist items P0-29 and P0-30; one tightened resilience scenario. They are **not** part of the proposed baseline unless you say so |
| Owner acceptance | ☐ Accepted   ☐ Not accepted   ☐ Accepted with changes (describe) |
| Owner name, signature, date | |

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Section 3H added (OA-69 to OA-80); counts updated to 80 items; certificate wording corrected. |
| 2026-11-23 | Section 10 added: proposed design baseline designation (commit and archive checksum), awaiting owner acceptance. No item changed state; companion documents `PHD-3.0-OWNER-DECISION-SUMMARY.md` and `PHD-3.0-PHASE-0-READINESS-PLAN.md`. |
