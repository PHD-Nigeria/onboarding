# PHD Installer 3.0 — Risk Register

**Status:** Design only. All risks are **Open**. Ratings are architect judgement (L = low, M = medium, H = high) and are not measurements. No mitigation has been implemented or tested.
**Added by:** Design Review Remediation (2026-11-23). Consolidates the earlier risk lists (security architecture T1–T21, approval register section 7, open decisions BL-01–BL-16) and adds RK-01 to RK-17 and RK-29 for the six findings.

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. |

Reading: **Likelihood / Impact** are before mitigation. **Residual** assumes the design mitigation works as intended **and is validated**; until the listed tests are run, residual is **unproven**.

## 1. Risks added or sharpened by the remediation

| ID | Finding | Risk | L / I | Design mitigation | Residual | Tests | Decisions | Approvals | Role |
|---|---|---|---|---|---|---|---|---|---|
| **RK-01** | 1 | Documents imply a PHD internal CA exists; owner or reviewers rely on a CA that has not been evidenced | M / H | Five-mechanism taxonomy; wording "PHD internal CA" withdrawn; enterprise-issued (S2) marked *not evidenced, conditional* | L | AT-K1 | ADR-3-36 | OA-69, OA-71 | Owner |
| **RK-02** | 1 | Self-signed build described or perceived as publicly trusted; technicians or owner assume Windows trusts it | M / H | R-SIGN rule 1; UI/portal wording tests; Windows series A and B | M (SAC outcome unknown) | AT-K2, AT-D10 | ADR-3-10, ADR-3-36 | OA-69 | Architect |
| **RK-03** | 4 | Test (K-DEV) key or test certificate becomes a production trust anchor | L / H | Distinct `keyId` prefixes; build-flavour trust lists; `channel` check; separate machines; ceremony fingerprints | L–M | AT-K4, AT-K5 | ADR-3-37 | OA-70 | Release manager |
| **RK-04** | 4 | Private key loss, theft or single-person control (two custodians, software keys, no HSM) | M / H | Offline machine, two custodians, backup in a second location, rotation and revocation lists, no key in Git/Netlify/M365; honest limit: collusion not prevented | M | AT-K3, AT-K6, AT-K7, AT-K8 | ADR-3-38 | OA-70, OA-72 | Owner; custodians |
| **RK-05** | 2 | Verifier trusts a key or hash supplied with the package | M / H | Procedure steps 2–5: anchors pre-established, record via separate channel, fingerprint computed by the verifier | L (if executed as written) | AT-O1–O5, AT-O11 | ADR-3-39 | OA-73, OA-74 | Verifier |
| **RK-06** | 2 | Same person prepares, signs and verifies; separation collapses in a small team | M / H | Role table; Owner delegate counter-signs; Independent Reviewer for rehearsal | M (people shortage is real) | AT-O8, AT-O9 | ADR-3-40 | OA-72, OA-73 | Owner |
| **RK-07** | 2 | Procedure exists but is unusable: verifier tooling undecided (OD-28), commands unvalidated, human channel not agreed | H / M | Checks fixed independent of tool; rehearsal P0-21; tool and channel decisions listed | M | AT-O1–O11 | ADR-3-39 | OA-73, OA-74, OD-28 | Verifier; Owner |
| **RK-08** | 3 | IT places an unverified or wrong file in the protected folder | M / H | Placement only after a PASS record; post-copy re-check; runtime path and signature checks (weak against a compromised file) | M | AT-P2, AT-P3, AT-O10 | ADR-3-41 | OA-75, OA-76 | IT Placer |
| **RK-09** | 3 | Folder ACLs on PHD images grant standard users write access; protection silently absent | M / H | Pre-launch ACL check by IT; TECH-account write tests; Windows series D | M until validated | AT-P4, AT-P5 | ADR-3-41 | OA-76 | IT administrator |
| **RK-10** | 3 | The extra IT step is skipped under pressure (technicians run from Downloads, or request IT to relax the rule) | H / M | Downloads copy cannot provision; no bypass switch; operational cost acknowledged; owner decision on read-only functions | M | AT-P1, AT-P6, AT-P9 | ADR-3-41 | OA-76, OA-78 | Owner |
| **RK-11** | 5 | A crash is followed by a silent repeat install, causing duplicate or conflicting installs | M / H | Write-ahead journal; no auto-resume; fresh state check before any retry; no auto-start | L | AT-R1–R12 | ADR-3-42 | OA-77 | Developer |
| **RK-12** | 5 | An orphaned installer keeps running after the helper dies; a new session starts another | M / M | Session lock with stale detection; block Start while a known installer process runs; wait guidance | M (process detection unvalidated) | AT-R3, AT-R12 | ADR-3-43 | OA-77 | Developer |
| **RK-13** | 5 | Journal lost or corrupt after power loss; interruption not visible | M / M | Flush after each append; all-apps detection at next launch even without records | M | AT-R6, AT-R13 | ADR-3-42 | OA-77 | Developer |
| **RK-14** | 5 | Technicians believe a hung installer can be cancelled or recovered; kill outside the app corrupts installation | M / M | Plain wording; Cancel semantics; "not supported" list; timeout pauses queue | M | AT-R7–R9 | ADR-3-43 | OA-77 | Architect |
| **RK-15** | 6 | Exit code 0 reported as success while the app is missing | M / H | Nine facts; pass rule independent of exit code; *Installed but verification failed* | L | AT-V1–V4 | ADR-3-44 | OA-79 | Developer |
| **RK-16** | 6 | Planned detection values (names, paths, Click-to-Run probe) are wrong on real devices | H / M | Marked RTV; RD series tests; evidence disagreement raises manual attention | M until RD runs | AT-V5–V10 | ADR-3-45 | OA-79 | Windows test engineer |
| **RK-17** | 6 | HP Support Assistant verified by registration only (no executable path evidenced) gives weaker assurance | M / L | Report states strength; owner accepts or supplies a validated path | L–M | AT-V11 | ADR-3-45 | OA-80 | Owner |
| **RK-29** | 2 | An "untrusted root" result is mistaken for a valid signature, or an untrusted-root result is treated as invalid; or a matching thumbprint is taken as proof of integrity | M / H | Procedure Step 6: validity (6a) and identity (6b) established separately; chain trust recorded but not decisive; unestablishable validity gives HOLD; REJECT table | M until the verification mechanism is validated | AT-O6, AT-O11 | ADR-3-39 | OA-73 | Verifier |

## 2. Carried risks (unchanged in substance, now cross-referenced)

| ID | Risk | Source | State | Closing evidence | Role |
|---|---|---|---|---|---|
| RK-18 | Smart App Control may block a self-signed build entirely; no trust change is allowed | Security architecture 7; decision 27 | Open | Windows series A/B (NOT RUN) | Windows test engineer |
| RK-19 | Microsoft 365 sharing policy may forbid anonymous/organisation download of the exe | Decision 22; V-M1–V-M8 | Open | V-M results (NOT RUN) | Tenant administrator |
| RK-20 | Netlify free-tier limits or exposure of artefacts | Release architecture; zero-cost register | Open | Owner confirmation of folder control (decision 23) | Owner |
| RK-21 | Phase 2B decision M1b (pursue a public certificate) conflicts with zero cost | Approval register SC-4 | Open (not actioned) | Owner ruling | Owner |
| RK-22 | Local administrators can replace protected files; helper tampering by an admin | Security architecture T18 | Accepted limit | Role separation and records | Owner |
| RK-23 | Catalogue rollback or replay | T19; decision 24 | Open until AT-D21 | Sequence floor tests | Developer |
| RK-24 | Single-file self-contained packaging behaviour (extraction, helper mode) is unverified | Technical design | Open | Phase 0/1 evidence (NOT RUN) | Developer |
| RK-25 | Named-pipe ACL and heartbeat unverified | Elevation design | Open | AT-M series; Windows series C (NOT RUN) | Developer |
| RK-26 | WinGet under the separate ADMIN identity unverified | RD series | Open | RD-01 to RD-07 (NOT RUN) | Windows test engineer |
| RK-27 | Retention and privacy of journals, reports and verification records unapproved | OD-32 | Open | DPO and Owner decision | DPO |
| RK-28 | Legacy D1, D7, M1a mistaken for 3.0 approvals | Approval register | Controlled (legacy-only) | Owner confirmation | Owner |

## 2A. Risks proposed by OA-72 Rev 4 (not adopted; not counted in the rating summary)

> **PARTLY OWNER-APPROVED 2026-12-02 (RES-4, RES-8, RES-10, RES-12); the RES-4, RES-9 and RES-10 portions still await an Owner choice. Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-04, CH-12.)

| ID | Risk | L / I | Design mitigation | Residual | Tests | Decisions |
|---|---|---|---|---|---|---|
| **RK-30 (proposed)** | Pre-signing content is not independently assured; a change before signing is undetectable by verification | M / H | Owner Signing Request; candidate independent rebuild or review; stated limit | M | AT-O13 | RES-10 |
| **RK-31 (proposed)** | H and S come from a single person or from the package | M / H | Witnessed Signing Log as the source; Step 5 three-way comparison | L–M | AT-O12, AT-O13 | RES-8 |
| **RK-32 (proposed)** | Backup custody interpretation (strict or split) undecided; a person could reconstruct two key classes | M / H | Capability table (M, P, RA, RE, W, PR); no production key until chosen | M | AT-K10 | RES-4 |
| **RK-33 (proposed)** | The same person witnesses signing and counter-signs the record in Phase 0 | M / M | Separate people if the Owner adds one more person; otherwise accepted and recorded | M | AT-K9 | RES-12 |

## 3. Rating summary

Open **29**. Unproven residuals depend on tests that are **NOT RUN**. Nothing in this register has been closed by evidence.

## 4. Cross-references

`PHD-3.0-TRACEABILITY-MATRIX.md` · `PHD-3.0-OWNER-APPROVAL-REGISTER.md` · `PHD-3.0-ACCEPTANCE-TEST-PLAN.md` · `PHD-3.0-ARCHITECTURE-DECISIONS.md`.
| 2 | 2026-11-23 | Final Authenticode verification correction: Step 6 now separates cryptographic signature validity from chain trust and signer identity (see procedure Step 6, AT-O6, AT-O11, RK-29). |
