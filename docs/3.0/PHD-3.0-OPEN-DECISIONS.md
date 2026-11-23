# PHD Installer 3.0: Open Decisions and Blocker Register

> **Design Review Remediation (2026-11-23):** Wording corrected; section 7 added (OA-69 to OA-80, BL-17 to BL-19). Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY.** 2026-11-22, after the final design readiness review. Nothing has been implemented, tested on Windows, uploaded, signed, pushed, merged or deployed, and no real-device or tenant check has been run. "Evidence required" lists what must exist before an item closes; **no item closes without it.**

**Approval tracking superseded by `PHD-3.0-OWNER-APPROVAL-REGISTER.md` (2026-11-22), which holds every decision with state, evidence, role, dependencies, financial implication and what it blocks. Nothing in it is marked approved. Phase 0 authorisation: `PHD-3.0-PHASE-0-AUTHORISATION-CHECKLIST.md`.**

## 1. Gates

| Gate | Meaning | Who decides |
|---|---|---|
| **G0** | Architecture approval (design baseline, no evidence needed) | Owner |
| **G1** | Phase 0 evidence complete: RD-01 to RD-07, V-M1 to V-M8, Windows security series A to E | Test roles, reviewed by Owner |
| **G2** | Implementation authorisation | Owner |
| **G3** | Pilot on controlled devices | Owner |
| **G4** | Deployment and fleet rollout (including any Netlify change) | Owner, separate approval |

**Roles used below.** *Owner* (Head of Technology, final approver). *PHD IT administrator* (also tenant administrator for Microsoft 365). *Release manager* (uploads releases). *Release Verifier* (verifies signed manifests; a different person from the release manager where possible). *Key custodian A and B* (two different people). *Windows test engineer* and *Independent reviewer* (a different person from the tester). *DPO*. *Developer* (after G2 only). Where one person holds several roles, controls that need a second person (key custody, test review, release verification) still need a **different** person.

## 2. Decisions 22 to 27 (resolved in this round, with trade-offs)

| # | Decision | Resolution | Status |
|---|---|---|---|
| 22 | Hosting | Netlify for the static portal; existing Microsoft 365 storage for the exe | **Provisional**; final only when V-M1 to V-M6 pass and V-M7, V-M8 pass or their fallback is accepted |
| 23 | Legacy generator | Repository only; excluded from the 3.0 portal; the 3.0 portal gets its **own new folder**; `netlify.toml` still publishes the generator folder, so nothing of 3.0 may be published under it | **Provisional**; repointing needs separate approval (BL-11) |
| 24 | Catalogue updates | Signed data-only HTTPS retrieval and manual import; signature, schema, expiry, rollback sequence, `minAppVersion`; no override; no executable update | **Provisional** |
| 25 | Signing identities | Separate catalogue and release-manifest identities, signed `purpose`, offline keys outside repository, portal and app; Authenticode certificate separate | **Provisional**; needs custodians (BL-07) |
| 26 | Where the executable runs | **Protected-location rule** (below) | **Recommended; awaiting Owner** |
| 27 | Windows trust | **Policy** (below); mechanism waits for evidence | **Recommended; awaiting Owner** |

### 2.1 Decision 26: protected-location rule

Requirement: a standard user must not be able to replace privileged helper components.

| Option | Security effect | Cost and effort | Verdict |
|---|---|---|---|
| A. Run from Downloads or Desktop, hash checked | A standard user or malware running as that user can replace the file before the administrator consent dialog; the elevated stage is the replaced file | None | **Rejected for production** (violates the requirement); allowed on isolated test VMs only, labelled |
| **B. IT places the exe in `%ProgramFiles%\PHD\Installer\` at imaging** | Standard users cannot write there; one verified file per image | Existing imaging process; update each release; already-imaged laptops need option C | **Recommended primary** |
| **C. An ADMIN-credential holder places the file there after comparing it with the IT Verification Record** | Same protection once placed; the manual copy happens under the Windows consent dialog | A manual step; a wrong folder fails safe because the app refuses provisioning | **Recommended secondary** |
| D. Self-installing bootstrap: the elevated process starts from Downloads and copies itself | The elevated stage is still the replaceable file | None | **Rejected** (same flaw as A) |
| E. Run from a network share or a synced Microsoft 365 folder | Both can be writable by users or other principals; additional trust and reliability problems | None | **Rejected** |

**Consequence you must accept knowingly:** the portal still gives access to the real `PHD-Installer.exe`, but the file must be placed in the protected folder by IT (imaging) or by an ADMIN-credential holder. A technician running a copy from Downloads sees the window and can use read-only features (catalogue view, verify a download, import a bundle) but **cannot provision**. Enforcement: the UI checks its own path before any elevation request; the helper checks again after elevation and exits if unsafe; a path is protected only if the file and all parent folders are owned by Administrators, SYSTEM or TrustedInstaller, grant no write, delete or ACL-change right to Users, Authenticated Users or Everyone, and contain no junction or symbolic link. Tests: AT-D18, Windows series D. Cost: zero.

**Residual:** a local administrator can still replace the file; the helper cannot defend itself from the account that owns the folder. The IT Verification Record and the signed manifest detect substitution that happened before placement.

### 2.2 Decision 27: Windows trust for the zero-cost certificate (policy)

| Option | Effect | Verdict |
|---|---|---|
| A. Test machines only; accept the warnings | No fleet change; honest; no fleet rollout | **Allowed now** (default) |
| B. IT deploys the self-signed certificate to the fleet's Trusted Publishers or Trusted Root | The certificate key becomes a fleet-wide code-trust anchor; compromise of that key trusts attacker code on every machine; a root is the broadest | **Rejected** at zero cost; only by separate security approval with strong key protection |
| **C. App Control for Business or AppLocker rule by publisher plus file name and minimum version, or by hash, signed policy, only if PHD already operates it** | Narrow, auditable trust for this one file; needs deployment to endpoints; a hash rule needs updating each release | **Acceptable, conditional** on PHD already running it and the Owner approving |
| D. Turn off Smart App Control or SmartScreen, add antivirus exclusions, lower UAC | Weakens every machine | **Rejected, never** |
| E. Tell technicians to click "Run anyway" in production | Normalises bypassing warnings; may be disabled by policy anyway | **Rejected** for production; test only |
| F. Public trust (a paid certificate or signing service) | Costs money | **Outside this design; not authorised.** The Owner could open a funding request separately |

**Policy resolved:** (1) no Windows security setting is weakened and no exclusion is added, in tests or production; (2) no document, window or page claims "publicly trusted", "verified publisher" or "trusted by Windows" for an unsigned or self-signed build; the window says "Signed with a PHD self-signed code-signing certificate (not publicly trusted)"; (3) any change to fleet trust is a **separate security decision** by the Owner; (4) the **mechanism** (A or C) is chosen only after Windows series A to C are recorded on the real target configuration; (5) **fleet rollout is NO-GO** until the exe has been shown to run on PHD's actual configuration without weakening a setting. If the evidence says it cannot, zero cost has no fleet route, and that is the finding.

## 3. New decisions raised by this review

| # | Decision | Recommendation | Evidence to close | Responsible |
|---|---|---|---|---|
| OD-28 | Name the **Release Verifier** role and the independent channel that carries the **IT Verification Record** (hash, size, version, signer thumbprint, date, verifier) | A named verifier different from the release manager; the record sent through PHD's existing IT messaging or a signed IT notice, never through the portal or the library | Written role assignment; one rehearsal showing the record reaches the person placing the file | Owner |
| OD-29 | **Authenticode certificate lifetime and timestamping** (validity period; whether to use a free public timestamp service, which is an external dependency) | Decide after the Windows evidence; a signature without a timestamp stops validating when the certificate expires | Written decision; the timestamp service's terms checked | Owner, IT administrator |
| OD-30 | **Test-environment source and licence** for Windows 11, Windows 10 and the managed-like machine | Existing licensed spare devices or existing Hyper-V hosts; buy nothing | List of machines with licence source | PHD IT administrator |
| OD-31 | **Authorise the Phase 0 test artifacts**: the stand-in executable X0, the offline release-verification test, a non-production signed catalogue and the controlled Windows security tests (scope defined in the owner approval register 6.4) | Authorise only these; none is the product; no production installer or application installation | Written authorisation (Phase 0 checklist) | Owner |
| OD-32 | **Retention** of Microsoft 365 audit data, test evidence and verification records | Set before testing; the DPO is consulted | Written retention periods | DPO, Owner |

## 4. Earlier decisions (1 to 21), unchanged by this review except where noted

| # | Subject | State | Blocks | Evidence to close | Responsible |
|---|---|---|---|---|---|
| 1 | Overall architecture | Open | G0 | Owner decision | Owner |
| 2 | Engine strategy (port orchestration; PowerShell frozen in repository) | Open | G0 | Owner decision | Owner |
| 3 | Live event channel (named pipe) and sanitised snapshot | Open | G0 | Owner decision | Owner |
| 4 | Editor and licence terms (VS Code, base C# extension; not Visual Studio Community, not C# Dev Kit) | Open | G2 | Written check of the current licence terms | PHD IT administrator, legal if available |
| 5 | Legacy generator | **Closed by 23 (provisional)** | | | |
| 6 | Product and folder names | Open | G2 | Owner decision | Owner |
| 7 | Version policy (exact pin or minimum) | Open | G2 | Owner decision | Owner |
| 8 | Signing custody (two different people, offline machine, existing token) | Open | G2, G3 | Named custodians; the offline machine identified; the key ceremony rehearsed | Owner; Key custodians A and B |
| 9 | Bundle lifetime (30 days proposed) | Open | G2 | Owner decision | Owner |
| 10 | Distribution channel | **Narrowed by 22** | | V-M results | |
| 11 | Report collection and retention | Open | G3 | Written procedure and retention | DPO, Owner |
| 12 | Portal visibility of catalogue and hashes (hash informational only) | Open | G4 | Owner decision after DPO view | Owner, DPO |
| 13 | GitHub plan and Netlify facts | **Partly answered** (verified: Netlify pause and credit costs, GitHub 2 GiB per file); GitHub plan features and Netlify per-file limit unconfirmed | Alternatives only | Plan page capture; Netlify limit check | PHD IT administrator |
| 14 | Clean Windows 11 Smart App Control test | Open; defined in the Windows guide | G1 | Series A to C evidence | Windows test engineer; Independent reviewer |
| 15 | IT reader SID, department list and mapping, brand assets | Open | G2 (SID, departments); brand assets block icons only | Owner supplies inputs | Owner, PHD IT administrator |
| 16 | Helper form | Recommended: one exe, two modes | G0 | Owner decision | Owner |
| 17 | Office setup window visible or hidden | Open | G2 | Owner decision | Owner |
| 18 | Sequential installs by default | Open | G2 | Owner decision | Owner |
| 19 | Application icons | Open | G2 | Icon files or "neutral tiles" | Owner |
| 20 | Single-file packaging | Open; resolved by AT-M17 and Windows series A5 | G2 | Test evidence | Developer after G2; Windows test engineer |
| 21 | UI stall threshold and heartbeat | Open | G2 | Owner decision | Owner |

## 5. Blocker register

| ID | Blocker | Evidence required to close | Responsible | Blocks |
|---|---|---|---|---|
| BL-01 | RD-01 to RD-07 not run on controlled Windows machines | Completed results record, each Pass, Fail, Differs or N/A with evidence; independent review | PHD IT administrator (testers); Independent reviewer | G1, G2 |
| BL-02 | Microsoft 365 checks V-M1 to V-M8 not run | The filled results table in the Microsoft 365 validation document, evidence attached, reviewed | PHD IT administrator (tenant); Independent reviewer | Final decision 22; G1 |
| BL-03 | Windows security series A to E not run | The filled results record in the Windows guide, evidence per section 9 of the guide, reviewed; SAC mode as found recorded | Windows test engineer; Independent reviewer | Decision 27 mechanism; G1; G3 |
| BL-04 | Decision 26 not confirmed | Owner's written confirmation of the protected-location rule (or a different rule that still stops a standard user replacing privileged components) | Owner | G0 |
| BL-05 | Decision 27 policy not confirmed | Owner's written confirmation of the policy | Owner | G0 |
| BL-06 | Phase 0 test artifacts not authorised (OD-31) | Written authorisation | Owner | BL-03 start |
| BL-07 | No named key custodians or offline machine (decision 8) | Two named different people; the machine identified; a rehearsal record | Owner; Key custodians A and B | G2 (signing); G3 |
| BL-08 | Release Verifier and verification-record channel not assigned (OD-28) | Written assignment and one rehearsal | Owner | G3 |
| BL-09 | Architecture not approved (decisions 1 to 3, 6, 16, 22 to 27) | Owner's written approval | Owner | G0 |
| BL-10 | Implementation not authorised | Owner's written authorisation after G1 | Owner | G2 |
| BL-11 | Netlify publishes the generator folder; 3.0 portal folder and publish repoint not approved | Separate written approval to create the 3.0 portal folder and to repoint the publish directory | Owner | G4 |
| BL-12 | DPO items: logging of request addresses by the portal host; retention of audit data, reports and evidence (decision 11, OD-32) | Written DPO notes and retention periods | DPO | G3 |
| BL-13 | Editor licence terms (decision 4) | Written confirmation | PHD IT administrator | G2 |
| BL-14 | Test environment and licence source (OD-30) | Machine list with licence source | PHD IT administrator | BL-01, BL-03 |
| BL-15 | Executable size unmeasured | Measured size of the first build | Developer | Netlify cost check AT-D9; only after G2 |
| BL-16 | WinGet in the ADMIN context, WinGet and Office progress measurability, Single-file extraction | RD-03/04, RD-47/48 and AT-M10, AT-M17 evidence | PHD IT administrator; Developer after G2 | G2 / G3 |

## 6. Order of work that unblocks the most

1. Owner confirms BL-04, BL-05, BL-09 (decisions only; no evidence needed) so G0 can be decided.
2. PHD IT administrator answers OD-30 and supplies the test machines; Owner authorises OD-31.
3. In parallel: RD-01 to RD-07 (BL-01), V-M1 to V-M8 (BL-02), Windows series A to C (BL-03).
4. Owner names custodians and the Release Verifier (BL-07, BL-08); DPO supplies BL-12.
5. Independent review of all evidence; the Owner decides G1, then G2.

Nothing in this register authorises work, spending or publication.

## 7. Items added by the design review remediation (2026-11-23)

New owner items OA-69 to OA-80 are defined in `PHD-3.0-OWNER-APPROVAL-REGISTER.md` section 3H. The ones that most affect readiness: OA-71 (is there an enterprise CA), OA-72 (named custodians and roles), OA-74 (separate channel for the IT Verification Record), OA-76 (acceptance of the additional IT placement step) and OA-78 (Downloads launch behaviour). Blocker additions: **BL-17** no person named for custodian, signer, verifier or placer roles (closes with OA-72); **BL-18** the Release Verifier mechanism and its commands are not validated (closes with OD-28 and AT-O series); **BL-19** detection values for the six applications are unconfirmed on real devices (closes with RD series and series H). All remain open.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Wording corrected; section 7 added (OA-69 to OA-80, BL-17 to BL-19). |
