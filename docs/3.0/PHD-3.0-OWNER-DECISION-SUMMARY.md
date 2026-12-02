# PHD Installer 3.0 — Owner Decision Summary

**Status:** Planning document. **No decision below is approved, closed or authorised.** Each decision is presented individually; please answer by ID (in `PHD-3.0-OWNER-APPROVAL-REGISTER.md`, "Owner response" column). Nothing here asks for a blanket approval.
**Baseline examined:** branch `design/phd-installer-3.0`, commit `ee1862e` (see the proposed baseline designation in the approval register, section 10).
**Standing position:** Phase 0 **NO-GO** · Implementation **NO-GO** · Production deployment **NO-GO** · Additional expenditure **NOT AUTHORISED**.

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. Consolidates the outstanding items of the approval register for the owner. Changes no status. |
| 2 | 2026-11-23 | OA-72: proposed personnel (Project Owner, Felix, Nathaniel, Michael), matrix assessment, exceptions E-1 and E-2, conflict C-1 and gaps GAP-1 to GAP-5 added as sections 3.2.1 to 3.2.6. All **proposed / awaiting owner decision**; OA-72 not complete; no other row changed. |
| 3 | 2026-11-24 | OA-72: Owner's provisional decisions on E-1, E-2, C-1, GAP-1, GAP-3 recorded (3.2.7); full personnel table (3.2.8); matrix reassessed with the fifth-person proposal (3.2.9); fifth person cannot be both Custodian B and observer (3.2.10); new gaps GAP-6 to GAP-9, CON-1 (3.2.11); information needed and status (3.2.12). Provisional only; OA-72 still open; no state changed. |
| 4 | 2026-11-24 | OA-72: resolution analysis 3.2.14 to 3.2.18 (P0-17/P0-18, deputy verifier, D8 to D11 placer, ceremony roles, backup custody, CON-1, ADMIN-TEST), consolidated role and custody matrix, smallest staffing model, proposals RES-1 to RES-7. All proposals awaiting Owner decision; no one has accepted a role; OA-72 open; no state changed. |

**How to read the tables.** *Recommendation* is my technical view. *Evidence first?* says whether a test or fact must exist before the decision is sound. *Cost* is any new expenditure the decision would create (all "None" unless stated). *Blocks* means what cannot begin without it: **P0** = Phase 0, **IMPL** = implementation, **PROD** = pilot or production. "Approve" here means "I recommend you approve"; it is not approval.

---

## 1. Decisions you can make now (design choices; no new evidence needed)

| ID | What to decide | Recommendation | Why it matters | If approved | If rejected or deferred | Evidence first? | Cost | Blocks |
|---|---|---|---|---|---|---|---|---|
| 1 | Overall architecture: static portal, native app, helper, signed bundle, no backend | Approve | Everything else rests on it | Design fixed; later phases can be planned | Redesign before Phase 1 | No | None | IMPL |
| 2 | Port the orchestration first; keep the PowerShell engine frozen as reference | Approve | Limits the risk of a rewrite with no oracle | Phase 3 plan stands | Another engine strategy must be designed | No | None | IMPL |
| 3 | Live status through an access-controlled named pipe plus a sanitised snapshot | Approve | It is the source of real per-app status without invented progress | Design fixed; AT-M tests apply | Live status loses its basis; reopen design | No (tests later) | None | IMPL |
| 5 | Legacy generator disposition (follows 23) | Approve with 23 | Keeps the CMD generator away from technicians | Generator stays repository-only | Ambiguity about its fate | No | None | PROD |
| 6 | Product and folder names | Keep existing paths and mutex names | Renaming touches logs, evidence and paths | No rename work | Rename work and document churn | No | None | IMPL |
| 7 | Version policy | Exact pin for the six apps | Matches the "no upgrades" rule (D5) | Catalogue pins exact versions | A minimum-version rule needs a design change | No | None | IMPL |
| 9 | Catalogue bundle lifetime (30 days proposed) | Approve 30 days | Sets how often offline bundles must be refreshed | Bundles expire at 30 days | Another period; affects offline use | No | None | IMPL |
| 16 | Helper form: one executable with two modes, or a separate embedded helper | One executable, two modes | One thing to place and verify | Simpler placement and verification | Separate helper adds an extraction step to secure | Partly (single-file result, decision 20) | None | IMPL |
| 17 | Office's own setup window visible or hidden | Visible (as Phase 2B) | Hidden long installs look frozen. **Trade-off: Office's setup window is a second visible window during that install**, a limit on the "one window" rule | Technician sees Office setup while it runs | Hidden window needs evidence it is reliable | Partly (AT-M10 later) | None | IMPL |
| 18 | Sequential installs by default | Sequential | Avoids installer lock conflicts; keeps results attributable | Slower but safer | Parallel needs lock and timing evidence | No | None | IMPL |
| 19 | Application icons | Neutral tiles until assets arrive (see D8) | Official assets are pending | Neutral tiles | Waiting for assets | No | None | IMPL |
| 21 | UI stall threshold (250 ms) and heartbeat (5 s) | Approve as starting values | Defines "frozen UI" and "helper lost" | Values fixed; AT-R3 uses them | Other values; tune after AT-M6 | Tuning evidence later | None | IMPL |
| 23 | Generator stays in the repository; not in the 3.0 portal; nothing deleted; any Netlify publishing-folder change needs its own approval | Approve | Stops technicians receiving the CMD tool; authorises no deploy change | Portal folder planned separately | Risk the generator appears in the 3.0 portal | No | None | PROD |
| 24 | Catalogue updates as signed data-only HTTPS retrieval plus manual import; no rollback; no silent executable update | Approve | Fresh catalogue without code updates | AT-D13, D15, D21 apply | Each catalogue change would need a new executable release, or a weaker path | DPO note on request-address logging | None | IMPL |
| 25 | Separate signing identities for catalogue and release manifest; keys offline | Approve | One compromised key cannot sign both | Two identity types; no key exists | One key widens the damage | Custodians (decision 8) before any key | None | IMPL, PROD |
| 26 | Executable location `%ProgramFiles%\PHD\Installer\`; IT places it; Downloads must not enable provisioning | Approve (see section 3.3) | Stops a standard user replacing privileged code | An extra IT placement step is required per release | Helper trust must be redesigned; running from Downloads would weaken security | Windows series D later | None (extra IT effort) | IMPL, PROD |
| 27 | Windows trust policy: no weakening of Smart App Control or SmartScreen; no exclusions; self-signed builds tested on clean Windows 11; fleet trust change only by separate approval | Approve | Fixes the rule that no test or release weakens Windows | Phase 0 can proceed under it | Phase 0 cannot start | No | None | **P0**, IMPL, PROD |
| SC-1 | D1 (signed PowerShell payload) is **legacy Phase 2B only** | Confirm legacy-only | Stops a Phase 2B approval being read as a 3.0 approval | D1 stays legacy | Ambiguity persists | No | None | IMPL |
| SC-2 | D7 (no build step) is **legacy generator and static portal only** | Confirm legacy-only | The 3.0 app is compiled | D7 stays legacy | Contradiction with a compiled app | No | None | IMPL |
| SC-3 | M1a (two-part PowerShell installer) is **legacy only** | Confirm legacy-only | 3.0 uses a signed catalogue plus request record | M1a stays legacy | Ambiguity persists | No | None | IMPL |
| OA-69 | Five-mechanism signing vocabulary; "PHD internal CA" wording withdrawn | Approve | Prevents reliance on a CA nobody has evidenced | One vocabulary across the package | Old wording may return | No | None | IMPL |
| OA-70 | Key classes and lifecycle (dev/test, catalogue, release, certificate) | Approve as design | Stops test keys becoming trust anchors | Ceremony and custody rules apply when keys are ever made | Key handling stays undefined | No | None | IMPL, PROD |
| OA-76 | Protected-folder workflow and its extra IT step | Approve (section 3.3) | The operational price of decision 26 | Workflow fixed | Decision 26 lacks a workable process | Series D later | None (IT effort) | IMPL, PROD |
| OA-77 | Resilience design including installer-timeout behaviour | Approve (section 3.4) | No silent repeat installs after a crash | Journal and pause rules fixed | Crash behaviour undefined | Series G facts later | None | IMPL |
| OA-78 | Behaviour when the exe is launched from Downloads | Banner and About only | Keeps the folder rule from being bypassed | Provisioning off; no elevation request | Read-only functions would add surface to review | No | None | IMPL |
| OA-79 | Verification model: nine facts, status table, report fields | Approve | Exit code 0 is never "installed" | Reports show process and machine facts separately | Risk of false successes | Detection values need RD evidence later | None | IMPL |
| OA-80 | HP Support Assistant verified by registration only until an executable path is evidenced | Accept | No path is evidenced; none will be invented | Report says "registration only" | A path would need evidence first | Series H later | None | IMPL |
| OD-29 | Key and certificate lifetime, backup, recovery, rotation, revocation (section 3.6) | Approve as proposals or amend | Needed before any key could exist | Policy fixed for the ceremony | Keys cannot be made | Only if an external timestamp service is considered | None | IMPL, PROD |
| OD-31 | Phase 0 test artefacts (stand-in executable, offline verification test, non-production catalogue, controlled Windows tests) | Authorise only these | Defines exactly what Phase 0 may create | Artefacts may be built after P0 | Phase 0 has nothing to test | No | None | **P0** |
| G0 | Accept the design baseline (section 10 of the register) | Accept after reading this summary | Gives a fixed reference commit | Baseline accepted; design changes become controlled | Package stays a draft | No | None | - |

## 2. Decisions that need technical evidence first

| ID | What to decide | Recommendation | Why it matters | If approved | If rejected or deferred | Evidence needed first | Cost | Blocks |
|---|---|---|---|---|---|---|---|---|
| 4 | Editor and licence terms (VS Code with the base C# extension) | Approve once terms are read | A licence breach would be a hidden cost | Tooling fixed | Alternative tooling to be found | Written reading of current licence terms | None | IMPL |
| 10 | Distribution channel for the app (follows 22) | Decide after 22 | Where technicians obtain the exe | Channel fixed | Distribution undefined | Decision 22 outcome | None | PROD |
| 13 | GitHub plan features and Netlify per-file limit | No action unless used | Only alternatives depend on them | Recorded | Alternatives stay unverified | Plan-page capture and limit check | None | - |
| 14 | Clean Windows 11 Smart App Control and SmartScreen result | Run the guide's series A to C | Determines whether a self-signed build can run at all | Design confirmed or changed | Self-signed route stays unproven | Series A, B, C evidence | None | IMPL |
| 20 | Single-file executable versus protected side-file layout | Decide on evidence | Extraction behaviour affects helper security | Layout fixed | Packaging risk stays open | AT-M17; series A5, D6 | None | IMPL |
| 22 | Hosting: Netlify portal, Microsoft 365 for the executable | Conditional on V-M1 to V-M8 | May the exe be shared with technicians through your tenant? | Library plan fixed | Fall back to GitHub private releases or IT-placed distribution | V-M1 to V-M8 results, reviewed | None (no licence purchase) | PROD |
| ADR-B10 | Do not add `--scope machine` to WinGet commands yet | Decide on evidence | Affects where WinGet installs | Wording fixed | Install scope stays unsettled | RD-06, RD-07 | None | IMPL |
| ADR-B11 | A Click-to-Run record with no product counts as uncertain | Review on evidence | Prevents a false "Office absent" | Rule confirmed | Office handling may misclassify | Office evidence on test machines | None | IMPL |
| ADR-B12 | Do not add `--source winget` yet | Decide on evidence | Affects reproducibility of WinGet runs | Wording fixed | Source choice unsettled | RD-06, RD-07 | None | IMPL |
| **OD-28** | Independent release verification: a **validated mechanism** that proves Authenticode signature validity independently of certificate-chain trust (section 3.5) | **Keep open** until evidence exists | Without it Step 6a of the procedure ends in HOLD | Mechanism and procedure adopted | Self-signed releases cannot be placed (HOLD) | Phase 0 offline verification test, AT-O11 (a) to (h) | None | PROD |
| OA-73 | Adopt the offline release-verification procedure | Decide with OD-28 | The procedure depends on the mechanism | Procedure adopted | No release can be verified | Rehearsal evidence, OD-28 | None | PROD |

## 3. Decisions needing named people or organisational confirmation

| ID | What to decide | Recommendation | Why it matters | If approved | If rejected or deferred | Confirmation needed | Cost | Blocks |
|---|---|---|---|---|---|---|---|---|
| 8 | Signing custody: two custodians, offline machine, any existing token | Two different people; nothing bought | Custody is the real protection of any key | Named custodians; machine identified | No key can ever be made | Names; machine; rehearsal | None | IMPL, PROD |
| 11 | Report collection channel and retention | Existing IT channel; periods per OD-32 | Reports contain hostnames and usernames | Procedure written | Reports have no governed home | DPO notes; written procedure | None | PROD |
| 12 | Portal visibility: catalogue and hashes publicly readable (hash informational only) | Accept for baseline, or keep the portal internal | Exposes the application list, not secrets | Static public portal | Portal must be access-controlled; may not fit the free tier | DPO view | None | PROD |
| 15 | Inputs: IT reader SID, department list and mapping | You supply them | Needed to build profiles and the reader group | Inputs filed | Profiles cannot be finalised | Inputs from you and PHD IT | None | IMPL |
| D8 | Official PHD brand assets | Supply files; neutral tiles meanwhile | Branding | Assets used | Neutral tiles remain | Asset files | None | - |
| **OA-71** | Does PHD operate an enterprise certification authority? (section 3.1) | Treat as **none** unless evidenced | Decides whether an enterprise-issued certificate is even possible | Statement filed (either way) | Phase 0 item P0-22 cannot be ticked | Written statement; evidence if "yes" | None if existing | **P0** |
| **OA-72** | Name the people for the release and test roles (section 3.2). **2026-11-24: names proposed and provisional decisions recorded in 3.2.7 to 3.2.12; OPEN (Custodian B, deputy, D8 to D11 reviewer, confirmations missing)** | Name them; keep roles separate | Separation of duties needs distinct people | Names on file | P0-23 and P0-20 cannot be ticked | Names | None | **P0**, PROD |
| OA-74 | Separate trusted channel for the IT Verification Record | Signed hard copy or hand delivery, confirmed by voice with you | The record must not travel with the file | Channel rule written | The verifier has no independent anchor | Your written rule | None | **P0**, PROD |
| OA-75 | Authorised IT Placers | Named individuals, no shared account | Only they may put the exe in Program Files | List filed | No one may place releases | Names | None | PROD |
| **OD-30** | Existing hardware, licences and infrastructure for Phase 0 (section 3.7) | Use only what exists | Phase 0 needs machines and accounts, not purchases | Machine list filed | Phase 0 cannot start | Machine list with licence source | None (no purchase) | **P0** |
| **OD-32** | Evidence and record retention periods (section 3.8) | Consider the proposed periods; DPO to align | Evidence and logs contain personal data | Periods become policy only when you decide | Interim rule applies (restricted storage, delete nothing, review in 90 days) | DPO review | None | P0 (interim rule suffices), PROD |
| P0 | Authorise Phase 0 (signed checklist) | Only after the checklist is ready | Starts any testing | Testing may begin within the checklist scope | Nothing is tested | Checklist items confirmed (readiness plan section 2) | None | P0 |

## 4. Blocked by the zero-cost requirement

| ID | What to decide | Recommendation | Why it matters | If approved | If rejected or deferred | Evidence first? | Cost | Blocks |
|---|---|---|---|---|---|---|---|---|
| **M1b** | Phase 2B decision to pursue a publicly trusted organisational code-signing certificate | Do not act; resolve through SC-4 | It **conflicts with zero additional expenditure** | n/a until SC-4 | Remains blocked; self-signed baseline continues | Your ruling | **Yes, if funded** | PROD |
| **SC-4** | Choose: (a) withdraw M1b for this project; (b) keep it as a separately funded, separately authorised future item; (c) ask whether an enterprise-issued certificate exists (see OA-71) | (a) or (b); nothing is bought either way | A public certificate gives Windows publisher trust that self-signing cannot, but it costs money and is **not** guaranteed to remove SmartScreen warnings immediately | Direction recorded; no spending authorised | Blocker stays visible | No | **Yes if (b) later** | PROD |

No funded option (public certificate, paid timestamping, paid hosting or licences) is assumed anywhere in the design. If a requirement cannot be met securely without spending, I will present it as a blocker, not substitute a weaker control.

Gates **G2** (implementation), **G3** (pilot) and **G4** (production, including any Netlify publishing-folder change) stay blocked in sequence; they are not decisions for now.

---

## 3. Supporting detail for the priority decisions

### 3.1 OA-71: does PHD operate an enterprise certificate authority?

**Current evidence: none.** No project document names a CA, a certificate template, an administrator or a trust arrangement. I have not assumed one exists and cannot discover it from here.

What would establish it (all supplied by PHD IT, by statement or documents; **I will not query your systems**):
1. A written statement from the PHD IT administrator: yes or no.
2. If yes: the CA's name and host; which software provides it; who administers it; whether a **code-signing** certificate template exists and who may request one; the CA root's thumbprint (to compare, never to import); whether employee laptops already trust that root, and by what mechanism.
3. Whether using it needs any licence, hosting or service that PHD does not already pay for.

Interpretation: **if there is no CA**, the self-signed baseline (S1) stands. **If there is one**, an enterprise-issued certificate (S2) may be a zero-cost option **only** where the CA, template and trust already exist; it still gives no public publisher trust, adds the CA administrator to the custody picture, and creates a new key class that needs its own design update. Deploying any root or certificate to laptops would be a Windows trust change needing your separate approval (decision 27). No certificate is requested or made in Phase 0.

### 3.2 OA-72: roles and separation of duties

**Names are blank. I have not invented any.** One person may hold several roles only where the matrix allows it.

| Role | What the person does | Must be named by | Name |
|---|---|---|---|
| Release preparer | Builds and assembles a release (after implementation is authorised) | Owner | *(to be named)* |
| Release signer (a key custodian) | Signs on the offline machine, only for an Owner-approved request | Owner | *(to be named)* |
| Independent release verifier | Verifies each release against anchors it already holds; holds no private key; names a deputy | Owner | *(to be named)* |
| IT executable placer | Places the verified exe in the protected folder | Owner | *(to be named)* |
| Phase 0 test operator | Runs the authorised Phase 0 tests; builds stand-ins | Owner | *(to be named)* |
| Independent technical reviewer | Reviews Phase 0 evidence; different from the operator and builder | Owner | *(to be named)* |
| Owner | Approves; never holds keys | PHD | You (the Owner role); confirm, or name a deputy |

Symbols: **✗** not allowed for the same person; **!** only with a recorded Owner exception and a stated reason; **✓** allowed.

| | Preparer | Signer | Verifier | Placer | Operator | Reviewer | Owner |
|---|---|---|---|---|---|---|---|
| **Preparer** | - | ✗ | ✗ | ✗ | ✓ (stand-ins in Phase 0 only) | ✗ | ! |
| **Signer** | ✗ | - | ✗ | ✗ | ! (development keys only) | ✗ | ✗ |
| **Verifier** | ✗ | ✗ | - | ! | ✓ | ! | ! |
| **Placer** | ✗ | ✗ | ! | - | ✓ | ! | ! |
| **Operator** | ✓ (stand-ins) | ! | ✓ | ✓ | - | ✗ | ! |
| **Reviewer** | ✗ | ✗ | ! | ! | ✗ | - | ✗ |
| **Owner** | ! | ✗ | ! | ! | ! | ✗ | - |

Extra rules: Key Custodian A and Key Custodian B are different people; no one person is more than one of preparer, signer and verifier for the same release; the reviewer is never the person who built or ran the series being reviewed; a small team means more "!" cases, each of which must be written down.

### 3.2.1 Proposed personnel for OA-72 — PROPOSED, AWAITING FORMAL CONFIRMATION

Names are recorded **exactly as supplied** (no surnames, titles, contact details or consent have been added or assumed). **Supplying names is not approval of the assignments, and it is not approval of any exception.** OA-72 remains **2 Awaiting owner approval**.

| Person | Proposed role(s) | Status |
|---|---|---|
| Project Owner | Owner; Independent Release Verifier | **PROPOSED — AWAITING FORMAL CONFIRMATION** |
| Felix | Release Preparer; Phase 0 Test Operator (stand-ins only) | **PROPOSED — AWAITING FORMAL CONFIRMATION** |
| Nathaniel | Release Signer; Key Custodian A | **PROPOSED — AWAITING FORMAL CONFIRMATION** |
| Michael | Independent Technical Reviewer; Key Custodian B; IT Executable Placer | **PROPOSED — AWAITING FORMAL CONFIRMATION**; **conflicts, see 3.2.2** |

### 3.2.2 Compatibility assessment against the matrix above

"Custodian" is treated as a Signer-class role: the signing design says a custodian holds a private key and that use requires that custodian present (`PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md` section 4), with Custodian A holding the release-manifest key and Custodian B the catalogue key. So Key Custodian B is assessed as **Signer** in the matrix.

| # | Check | Matrix entry | Result |
|---|---|---|---|
| 1 | Owner never holds private keys | Owner/Signer ✗ | **Pass** (Owner holds no custodian role) |
| 2 | Custodian A and Custodian B are different people | Extra rule | **Pass** (Nathaniel; Michael) |
| 3 | Signer different from Preparer | Preparer/Signer ✗ | **Pass** (Nathaniel; Felix) |
| 4 | Signer different from Verifier | Signer/Verifier ✗ | **Pass** (Nathaniel; Owner) |
| 5 | Preparer different from Verifier | Preparer/Verifier ✗ | **Pass** (Felix; Owner) |
| 6 | Felix as Preparer and Operator | Preparer/Operator ✓ (stand-ins in Phase 0 only) | **Pass, restricted to Phase 0 stand-ins**; no production release |
| 7 | Felix not IT Placer | Preparer/Placer ✗ | **Pass** (Felix is not assigned Placer) |
| 8 | Reviewer is not the person who built or ran the series reviewed | Extra rule (no exception) | **Pass for Felix's series** (Michael reviews; Felix runs). **Fails for any series Michael runs as Placer**, see GAP-1 |
| 9 | Owner as Verifier | Owner/Verifier ! (both directions) | **Exception required: E-1** |
| 10 | Michael as Reviewer and Placer | Reviewer/Placer ! (both directions) | **Exception required: E-2** |
| 11 | Verifier and Placer | Verifier/Placer ! if the same person | **No exception needed**: different people (Owner; Michael). Independence is kept, but see E-1's control that depends on it |
| 12 | Michael as Custodian B with Reviewer | Reviewer/Signer ✗ (no exception) | **FAIL: hard conflict C-1** |
| 13 | Michael as Custodian B with Placer | Placer/Signer ✗ (no exception) | **FAIL: hard conflict C-1** |
| 14 | Independent Reviewer observes key ceremonies; Custodians A and B perform them | Signing document section 4 | **FAIL for Michael** (cannot be Custodian B and the observer); see GAP-2 |

### 3.2.3 Exceptions (every `!` combination) — all **AWAITING OWNER DECISION** (2026-11-23 original; Owner's provisional decisions of 2026-11-24 are in 3.2.7)

Entering names does not approve any of these.

**E-1: Owner as Independent Release Verifier** (matrix: Verifier row, Owner column `!`; Owner row, Verifier column `!`).
- *Why needed:* with four people, the Owner is the only candidate who is none of preparer, signer, placer or operator.
- *Risks:* **Security:** the procedure has the Owner issue the IT Verification Record and the verifier check against it; one person doing both removes the "separate trusted channel", so a mistaken or coerced Owner is the only anchor. The Owner also approves releases and decides G1, so approval and verification are not separated. **Operational:** the Owner becomes a bottleneck and has no deputy; the procedure requires a named deputy.
- *Compensating controls:* the record is written and dated **before** the package exists and a copy lodged with Michael; the Placer repeats the hash and signer checks on the placed file against that copy (procedure Step 10) and the Reviewer reviews every Verification Result Record; the Key Ceremony Record fingerprint and thumbprint copies are also held by Nathaniel and Michael; a deputy verifier is named (not Felix or Nathaniel); no release is verified by the Owner alone on the same day it is prepared (a recorded gap).
- *Scope:* **Phase 0** (stand-ins, development keys, rehearsal) has no production effect. **Future production releases:** not covered; needs a fresh decision after Phase 0.
- *Independent check that remains necessary:* Michael's post-placement re-check and the Reviewer's record review.
- **Recommendation: APPROVE for Phase 0 only; DEFER for production releases.**

**E-2: Michael as Independent Technical Reviewer and IT Executable Placer** (matrix: Reviewer row, Placer column `!`; Placer row, Reviewer column `!`).
- *Why needed:* only four people are proposed.
- *Risks:* **Security:** the person who places a file would also review the evidence about placement, so a placement error could be signed off by its author. **Operational:** one person carries two time-critical roles.
- *Compensating controls:* Michael never reviews a series, record or release in which he acted as Placer (see GAP-1); placement steps are recorded by another person present; the Owner counter-signs the placement record; Michael's review duty is limited to evidence he did not generate.
- *Scope:* **Phase 0** only, with the series D8 to D11 carve-out. **Future releases:** the Reviewer role is a Phase 0 evidence role; a standing post-release reviewer is not yet defined, so nothing is extended.
- *Independent check that remains necessary:* a second person for D8 to D11 evidence (GAP-1).
- **Recommendation: APPROVE for Phase 0 as narrowed above; DEFER for future releases. REJECT any wider form (for example Michael reviewing his own placement series).**

No exception is proposed for **Verifier/Placer** (different people).

### 3.2.4 Remaining conflicts and gaps

| ID | Conflict or gap | Why it cannot be covered by an exception | Options for the Owner (zero cost) |
|---|---|---|---|
| **C-1** | **Michael cannot be Key Custodian B** while Reviewer and Placer: Reviewer/Signer ✗ and Placer/Signer ✗ have no exception | The matrix allows none; Custodian B uses the catalogue key | **A (recommended):** name one more existing PHD person as Custodian B; Michael keeps Reviewer and Placer (E-2). **B:** Michael is Custodian B only; name others as Reviewer and Placer. **C:** redesign custody so the second custodian does not sign (changes the signing design and ADR-3-38; not recommended without a design review) |
| **GAP-1** | Series D8 to D11 test the placement workflow. Michael would run them as Placer, so he cannot review them; Felix is not eligible (Preparer/Reviewer ✗), Nathaniel is not eligible (Signer/Reviewer ✗), the Owner is not eligible (Owner/Reviewer ✗) | The reviewer rule has no exception | **Defer D8 to D11** until a fifth named person can review them, or name that person now. Setup steps that copy a stand-in with the test administrator account are a test-fixture action by the Operator and are not the IT Placer role (**to be confirmed by the Owner**) |
| **GAP-2** | Key ceremonies (including the AT-K8 rehearsal) need Custodian A, Custodian B and an independent observer: three different people. With Michael as Custodian B no eligible observer remains (Felix, Owner, Nathaniel, Michael all conflict) | Signing document section 4 | Same as C-1 option A |
| **GAP-3** | Checklist item P0-16 has a single "named builder" build **and sign** X0-S. Preparer/Signer ✗ applies even to stand-ins | No exception exists | Felix prepares (builds) X0-S unsigned; **Nathaniel signs it with the development certificate** under P0-29 handling, with Michael or the fifth person observing. Proposed edit to P0-16, not yet made |
| **GAP-4** | No deputy verifier and no named deputy for any role | Required by OD-28 | Name deputies from the same group, respecting the matrix |
| **GAP-5** | Staff confirmations missing (3.2.5) | n/a | Obtain before OA-72 can be considered complete |

### 3.2.5 Further confirmation required from each named person (not assumed)

Each person confirms, in writing, that: they accept the proposed role(s); they have read the separation rules; they can act for the period the role needs (custodians for the **key lifetimes proposed under OD-29, 12 to 24 months**, and for a handover); they have no conflicting duty; and their line arrangements allow the time. Nothing is recorded as given. The Owner also names a **deputy** for each role where one is required.

**OA-72 status: 2 Awaiting owner approval — NOT complete.** Next decision for the Owner: see 3.2.6.

### 3.2.6 Next decision required from the Owner (2026-11-23 original; updated in 3.2.12)

Choose, individually: (1) E-1 (recommend APPROVE Phase 0 only; DEFER production); (2) E-2 (recommend APPROVE Phase 0 as narrowed; DEFER later); (3) how to resolve C-1, with GAP-2 following (recommend option A); (4) whether to defer D8 to D11 or name a fifth person (GAP-1); (5) the P0-16 sign/build split (GAP-3). Then obtain the staff confirmations in 3.2.5.

### 3.2.7 Owner's provisional decisions (recorded 2026-11-24) — PROVISIONAL, NOT YET FORMALLY APPROVED

These record the Owner's individual provisional decisions on the proposals in 3.2.3 and 3.2.4. They are **proposed Owner decisions, subject to the formal approval record in the register** (the register's owner approval record; the register does not yet contain an OA-72 signature line, so one is to be added by the Owner's chosen mechanism). Sections 3.2.1 to 3.2.6 above are the original 2026-11-23 proposal and are **preserved unchanged**; where they differ, this section supersedes their status only.

| Ref | Item | Provisional Owner decision | Limits and conditions that stay attached | Status |
|---|---|---|---|---|
| E-1 | Owner as Independent Release Verifier | **APPROVE — Phase 0 only** | Production use **DEFERRED**. All compensating controls in 3.2.3 stay, and the **deputy verifier requirement stays** (no eligible deputy is named: GAP-4) | **PROVISIONAL OWNER DECISION — formal record pending** |
| E-2 | Michael as Independent Technical Reviewer and IT Executable Placer | **APPROVE — narrowly scoped Phase 0 activity only** | Michael **must not review evidence for any release or test series he personally built, ran or placed.** Production use **DEFERRED**. Series D8 to D11 excluded (GAP-1) | **PROVISIONAL OWNER DECISION — formal record pending** |
| C-1 | Key Custodian B | **Option A is the preferred resolution**: a fifth existing PHD staff member is nominated | **Not resolved.** No name is recorded or invented. Resolved only when the person is identified, is checked against 3.2.9 and confirms acceptance in writing. Michael's Custodian B assignment is **superseded under Option A**; the Custodian B seat is **UNFILLED** meanwhile | **PREFERRED RESOLUTION — OPEN** |
| GAP-1 | Series D8 to D11 | **DEFER** | Deferred until an eligible independent reviewer is appointed. **The review requirement is not waived** | **DEFERRED** |
| GAP-3 | P0-16 build and sign | **APPROVE the separation**: Felix builds X0-S's unsigned source file; Nathaniel signs it | Checklist P0-16 and signing document section 4.1 updated (3.2.13). **Execution is not authorised**; Phase 0 stays NO-GO | **PROVISIONAL OWNER DECISION — formal record pending** |

E-2 is, for now, a permission with little present use: the only Phase 0 series that need an IT Placer are D8 to D11, and those are deferred. It stays recorded so that it is not rediscovered later, and so that its limit (no review of his own work) is on the record.

### 3.2.8 Full personnel and role table (all assignments PROVISIONAL until written confirmation)

| Person | Roles (proposed) | Confirmation |
|---|---|---|
| Project Owner | Owner (approver); Independent Release Verifier (E-1, Phase 0 only) | **PROPOSED — AWAITING FORMAL CONFIRMATION** |
| Felix | Release Preparer; Phase 0 Test Operator (stand-ins only) | **PROPOSED — AWAITING FORMAL CONFIRMATION** |
| Nathaniel | Release Signer (holds the code-signing certificate C-AUTH); Key Custodian A (holds K-REL) | **PROPOSED — AWAITING FORMAL CONFIRMATION** |
| Michael | Independent Technical Reviewer (and ceremony observer, 3.2.10); IT Executable Placer (E-2, Phase 0, narrow) | **PROPOSED — AWAITING FORMAL CONFIRMATION**. Custodian B withdrawn under Option A |
| *Fifth person (not yet identified; existing PHD staff)* | Key Custodian B (holds K-CAT) | **NOT NOMINATED — no name recorded** |
| *Eligible reviewer for D8 to D11* | Independent Reviewer for D8 to D11 only | **UNFILLED** (D8 to D11 deferred) |
| *Deputy Independent Release Verifier* | Verifier when the Owner is unavailable | **UNFILLED** (no eligible person among those named) |
| *Backup passphrase holders (K-CAT, K-REL, C-AUTH)* | Signing document section 4, "second passphrase holder" | **UNFILLED** (GAP-8) |
| *Ceremony machine preparer; signing-use witness* | Signing document sections 4 and 5 | **UNASSIGNED** (GAP-7, GAP-9) |

### 3.2.9 Role matrix reassessed with the fifth-person proposal

Custodian is assessed as Signer-class. The fifth person is written F5. Candidate rules for F5 follow from the matrix; they are not a name.

| # | Check | Matrix entry | Result |
|---|---|---|---|
| 1 | F5 is not the Owner | Owner/Signer ✗ | Required of the nominee |
| 2 | F5 is not Felix (Preparer) | Preparer/Signer ✗; signing document: neither custodian is the Preparer | Required |
| 3 | F5 is not the Verifier or deputy Verifier | Signer/Verifier ✗ | Required |
| 4 | F5 is not an IT Placer | Placer/Signer ✗ | Required |
| 5 | F5 is not the Independent Reviewer, **and so cannot be the ceremony observer** | Reviewer/Signer ✗ | Required (see 3.2.10) |
| 6 | F5 is not Nathaniel or Michael | A≠B; Michael would again be Signer-class with Reviewer/Placer | Required |
| 7 | F5 is not the Operator, even for development keys | Signer/Operator `!` (development keys only) | Not requested; not approved |
| 8 | Michael without Custodian B | Reviewer/Placer `!` only (E-2) | **Pass** (the ✗ pairs of C-1 are gone) |
| 9 | Nathaniel (Custodian A, Signer) vs Preparer, Verifier, Placer, Reviewer, Owner | all ✗ | **Pass** (none held) |
| 10 | Felix (Preparer, Operator) vs Signer, Verifier, Placer, Reviewer | ✗, ✗, ✗, ✗; Operator ✓ stand-ins Phase 0 | **Pass** |
| 11 | Owner (Verifier) vs Preparer, Signer, Reviewer | Preparer/Verifier ✗ (Felix is not the Owner), Owner/Signer ✗, Owner/Reviewer ✗ | **Pass**; Owner/Verifier is E-1 |
| 12 | Reviewer is not the builder, runner or placer of what is reviewed | Extra rule, strengthened by E-2 | **Pass only if Michael is kept off D-series he places and every series he ran** |
| 13 | A, B different people; no one holds K-CAT and K-REL | Signing document | **Cannot be confirmed until F5 exists** |
| 14 | Deputy Verifier | Verifier/Preparer ✗, Verifier/Signer ✗; Verifier/Reviewer `!`; Verifier/Placer `!` | **No eligible person**: Felix, Nathaniel and F5 are ✗; Michael would need two exceptions that are not requested |
| 15 | Reviewer for D8 to D11 | Reviewer/Preparer ✗, Reviewer/Signer ✗ (incl. F5), Owner/Reviewer ✗, and Michael if he placed | **No eligible person among those named** (GAP-1) |

### 3.2.10 Can the fifth person serve as both Custodian B and ceremony observer?

**No, under the existing documents.** This is a procedural reading of PHD's own design documents, not legal advice.

1. **The observer is the Independent Reviewer.** Signing document section 4: "Two custodians present; the **Independent Reviewer observes and signs the Key Ceremony Record**." The record (section 5) has separate signature fields for Custodian A, Custodian B and the Independent Reviewer. One person cannot sign two of the three, and a participant is not an independent observer of their own ceremony.
2. **Custodian B holds K-CAT and signs catalogues, so Custodian B is Signer-class.** Reviewer/Signer is ✗ in the matrix with no exception available.
3. **So the fifth person may be Custodian B or an observer, not both.** F5 could be the observer only if F5 were the Independent Reviewer and not a custodian. That would put Michael back in the Custodian B seat, which fails C-1. Under Option A the observer is therefore **Michael**, who is not a custodian.
4. **Michael as observer is permitted, with conditions.** Observing is not placing, so E-2 is not needed for it. He must not have prepared the ceremony machine (GAP-7) and must not later review a use log he witnessed (GAP-9). He may not operate or hold either key, and observing does not make him a custodian.
5. **The observer never holds or operates a key.** Nothing in the documents lets the observer hold the passphrase, the key media or a backup.

### 3.2.11 Additional separation constraints and gaps found in the custody rules

| ID | Finding | Source | Needed |
|---|---|---|---|
| **GAP-4 (sharpened)** | No eligible deputy verifier (3.2.9 row 14). A sixth person who is also the D8 to D11 reviewer would need Verifier/Reviewer `!`, which is not requested. The deputy requirement is **kept**. If no deputy is named, verification waits for the Owner and no release proceeds; this fails safe | Procedure; E-1 controls | Name a deputy who is not Preparer, Signer-class or the same person as the Reviewer, or request a further exception (not recommended) |
| **GAP-6** | Checklist P0-17 (offline verification test, test keys) and **P0-18 (non-production signed catalogue)** also say "Named builder" and involve signing. Preparer/Signer ✗ applies equally | Matrix; P0-16 decision | Owner to decide whether the GAP-3 split extends to P0-17 and P0-18. **Proposed, not edited** (wording in 3.2.13) |
| **GAP-7** | The key ceremony needs a "freshly prepared" offline machine with preparation evidence. No one is assigned to prepare it. The observer cannot also be its preparer | Signing document sections 4, 5 | Assign a preparer who holds no key and is not the observer |
| **GAP-8** | Backup and recovery needs "a second passphrase holder" in a different location. A second holder of a key passphrase is Signer-class. Among those named only Nathaniel and F5 are eligible, and cross-holding (each holding the other's backup) conflicts with "no one person holds both K-CAT and K-REL" | Signing document section 4 | Owner decision before any production key; not needed for Phase 0 (no production key is created) |
| **GAP-9** | Each key use is logged with a "witness". None is assigned. The witness holds no key and should not later review a log he witnessed | Signing document section 4 | Assign a witness; Reviewer does not review logs he witnessed |
| **CON-1** | Nathaniel would hold K-REL (manifest key) **and** C-AUTH (executable signing certificate). The documents allow this, but one compromise would forge both anchors for one release. Moving C-AUTH to Custodian B would separate them, and is a design change | Signing document section 4 | **Observation only; no change proposed.** Owner may ask for a design review after F5 is named |

### 3.2.12 Information still needed from the Owner, and OA-72 status

1. The **name of the fifth person** (existing PHD staff; not the Owner, Felix, Nathaniel or Michael; with no Preparer, Verifier, Placer or Reviewer duty), and that person's written acceptance.
2. An **eligible independent reviewer for D8 to D11**, or a different Placer for those series so that Michael may review them (a sixth person either way, unless a new exception is requested).
3. A **deputy verifier**, or a decision to run Phase 0 without one (verification then waits for the Owner).
4. Who **prepares the ceremony machine**, who **witnesses key use**, and who holds **backup passphrases** (GAP-7 to GAP-9).
5. Whether the **P0-16 split also applies to P0-17 and P0-18** (GAP-6), and whether CON-1 needs a design review.
6. Whether **copying a stand-in into a test folder with ADMIN-TEST** is an Operator fixture action rather than an IT Placer action (carried over from 3.2.4).
7. **Written confirmations** from Felix, Nathaniel and Michael: role accepted, rules read, availability for the key lifetimes (OD-29), no conflicting duty, handover plan.
8. The **formal approval record** (signature and date) for the provisional decisions.

**OA-72 status: 2 Awaiting owner approval — OPEN, NOT complete.** Open because: Key Custodian B is unfilled; no deputy verifier; no D8 to D11 reviewer; no written confirmations; ceremony, witness and backup roles unassigned; the provisional decisions are not yet formally recorded. Phase 0, implementation and production remain **NO-GO**; expenditure remains **NOT AUTHORISED**.

### 3.2.13 Proposed wording (applied to P0-16 only; GAP-6 wording is a proposal)

- **P0-16 (applied):** X0-U built by the Release Preparer; X0-S produced by the Signer, who creates the development self-signed certificate on the isolated build machine (P0-29) and signs a copy of X0-U. The Preparer never holds or uses the certificate.
- **P0-17 / P0-18 (proposal, not applied):** the Preparer builds the unsigned test package or catalogue; the Signer-class holder of the **development** key signs it; the Preparer does not.

### 3.2.14 Resolution analysis of the outstanding role and custody conflicts (2026-11-24) — ANALYSIS AND PROPOSALS; nothing accepted

Sections 3.2.1 to 3.2.13 are preserved. Nothing below marks any person as having accepted a role. Positions that need a person who is not yet named are written **X1 to X5** (no name is implied). "Signer-class" means anyone who holds a private key or a key passphrase. No exception is invented: where an exception exists in the matrix but has not been requested or approved, it is listed as **not requested**.

**A. P0-17 and P0-18 (GAP-6).** The checklist gives no step list for either item. The steps below are taken from the offline procedure (prerequisites P2 to P5, Steps 5 and 6), acceptance tests AT-O1 to AT-O11 and readiness plan rows E1 to E3 and E7.

| Item | What the steps actually contain | Does the Felix-builds / Nathaniel-signs split apply? | Recommended separation |
|---|---|---|---|
| **P0-17** offline verification test | (1) Assemble sample files, unsigned manifest drafts and a harness; (2) **sign** every signed sample with development keys: the stand-in signed with a development certificate, test manifests, and the **wrong-signer (e)**, **expired-certificate (f)** and **revoked-certificate (g)** cases of AT-O11 (the Verifier "produces" the outcome records only; the signed inputs come from the Signer); (3) prepare the verifier workstation (P2) and mechanism (P3); (4) the Verifier **runs** the ten steps (P0-21, P0-25) | **Yes, for step 2 only.** Preparer/Signer is ✗ with no exception. Steps 1, 3, 4 are not signing | Preparer assembles; **Signer signs the signed samples (subject to the blind-fixture method proposed in RES-1; see 3.2.19)** (dev keys only, isolated build machine); the **Verifier builds and signs nothing** and prepares only their own workstation (or IT does; never the Preparer or Signer); the Reviewer checks the sample list and hashes **before** the rehearsal |
| **P0-18** non-production signed catalogue | (1) Prepare the catalogue content; (2) **sign** it with a development catalogue key | **Yes**, same reason | Preparer prepares unsigned; **a Signer-class holder of a development catalogue key signs** (the Signer until Custodian B exists); the Preparer never holds the dev key; test label; key pinned nowhere; Reviewer checks hashes |

Because Preparer/Signer is a ✗ rule rather than an exception, the checklist wording for both items is corrected (3.2.18). Two limits remain: the Phase 0 key set is K-DEV only and never touches a production signing machine (signing document section 3, rule 4); and **the two-custodian paper dry run AT-K8 cannot test real separation until Custodian B exists**, so it should not be counted as passed with one person playing both seats.

**B. Deputy verifier (GAP-4).** The deputy requirement comes from the OD-28 recommendation ("Name a deputy") and from your E-1 condition; the procedure itself does not mention a deputy. Eligibility from the full matrix (the Verifier holds no private key and is not the Preparer or Signer of the release):

| Candidate | Result | Matrix reason |
|---|---|---|
| Felix | **Not eligible** | Preparer/Verifier ✗ |
| Nathaniel | **Not eligible** | Signer/Verifier ✗ (holds keys) |
| Key Custodian B (X1) | **Not eligible** | Signer-class; Signer/Verifier ✗ |
| Michael | **Not eligible without new exceptions** | Verifier/Reviewer `!` and (if he places) Verifier/Placer `!`; **not requested**. It would also let the person who re-checks the file placed be the person who verified it |
| IT Placer (X3) | **Not eligible without a new exception** | Verifier/Placer `!`, not requested; defeats the post-placement re-check that E-1 relies on |
| The Owner | Is the primary Verifier (E-1), not a deputy for themself | n/a |
| **A person holding none of Preparer, Signer-class, Placer, Reviewer or Owner (X2)** | **Eligible**; may also be Operator (Verifier/Operator ✓) | n/a |

**No eligible deputy exists among the four named people.** Minimum: **one additional person (X2)**. If none is named the E-1 condition is not met; verification then simply waits for the Owner and no release proceeds (fails safe).

**C. D8 to D11 with a different IT Placer.** If a different person (X3) acts as IT Placer, **Michael becomes eligible as the independent reviewer** of D8 to D11, and E-2 is not used for those series. Checks: Michael is not Preparer, Signer-class, Operator, Verifier or Owner; he does not place, run or build any D8 to D11 step (Felix operates, X3 places, the Owner as Verifier issues the PASS record); he holds no key; the signing document gives the Reviewer only an observer role. X3 must be none of Preparer (Preparer/Placer ✗), Signer-class (Placer/Signer ✗), Verifier or deputy (Verifier/Placer `!`, not requested) or Owner (Owner/Placer `!`, not requested). Felix, Nathaniel, X1, the Owner and X2 therefore cannot be X3. **Recommended: appoint X3 as IT Placer and keep Michael as Reviewer only.** The alternative (Michael places, a new person reviews D8 to D11) also needs one more person, keeps an exception in use and leaves the production Placer/Reviewer conflict open, so it saves nothing. E-2 stays recorded, provisional and unused.

**D. Ceremony roles (signing document sections 4 and 5).** The document defines two custodians present and "the Independent Reviewer observes and signs the Key Ceremony Record". It does **not** assign the machine preparer, the witness for each key use, or backup holders. The combinations below follow from the matrix and the independence rule that nobody reviews or witnesses their own work.

| Role | Permitted holder | Not permitted |
|---|---|---|
| Two key custodians | Nathaniel (A) and X1 (B); different people; neither Preparer | Same person for both; Felix; Owner; Michael; X2; X3 |
| Independent ceremony observer | **Michael** (Reviewer; not a custodian) | Either custodian; Felix (Reviewer/Preparer ✗); Owner (Owner/Reviewer ✗); anyone who prepared the ceremony machine; any Operator (Reviewer/Operator ✗) |
| Ceremony machine preparer | **X3** (IT administrator; no key) preferred. Felix is a weaker fallback (the Preparer would control the key-generation machine) | The observer; either custodian; the Verifier or deputy |
| Signing-use witness | A keyless person who is not the Preparer of the item signed, not the Verifier of that release and not the Reviewer who will review that log: **X3** or **X2** (not for a release X2 verifies) | The custodian using the key; Michael for any log he will review; the Owner **counts as Approver, not witness**, when the Owner is also that release's Verifier |
| Backup passphrase holders | Signer-class persons outside A and B (section E) | Owner, Preparer, Verifier, Placer, Reviewer |

**E. Backup custody reconciled with the two-custodian model.** The signing document requires one backup on separate media in a different location "with a second passphrase holder", and says no one person holds both K-REL and K-CAT. The document does not say whether a passphrase holder can also reach the media. **Strict reading (the one that cannot violate the rule): a backup passphrase holder is a holder of that key.** Then: the K-REL second holder cannot be Custodian B (B would hold K-CAT and K-REL), the K-CAT second holder cannot be Custodian A, and one person cannot hold both second passphrases. So production needs **two further Signer-class people (X4 for K-REL, X5 for K-CAT)**, each not A or B and different from each other. A C-AUTH second holder is not covered by the rule and may be Custodian B or X4/X5. No workaround is adopted: splitting media from passphrase custody, secret-sharing or a single backup custodian are all changes to the design (ADR-3-38) and would need their own review; **none is proposed**. Phase 0 is not affected, because no production key exists and K-DEV keys are destroyed at Phase 0 end (P0-29).

**F. CON-1: Nathaniel holding K-REL and C-AUTH.** The offline procedure's Signer role signs both the executable (C-AUTH) and the manifest (K-REL). The Verifier checks both anchors, so one person holding both can alone produce a release that passes every step, needing only build access. If **C-AUTH is held by Custodian B** instead (B holds K-CAT and C-AUTH; A holds K-REL), producing a release that passes needs **both** custodians, because the manifest hash must match the signed exe. The signing document already says the "Signer role" holds C-AUTH and does not name one person, so this is an allocation choice. **Recommendation: separate them (C-AUTH to Custodian B in production). Cost: none.** It does not breach "no one person holds both K-CAT and K-REL". Residual: B alone could still sign a hostile catalogue, a risk the design already carries. For Phase 0 the development certificate is held by the Signer as already provisionally approved. **Awaiting Owner decision; the signing document's custody line is not changed.** A three-way split needs the extra Signer-class people already needed for backups (section E) and is not required.

**G. Copying a stand-in with ADMIN-TEST.** **Reading: an Operator test-fixture action, not an IT Placer action**, for D1 to D7 and the series that need X0 in the protected folder, **because** the existing design defines the Placer as a named person on the Owner's list acting under their own administrator identity, only after a PASS record, for a release (workflow section 2); ADMIN-TEST is a disposable shared test account (P0-10), X0 is a stand-in and not a release, and no PASS record applies. The placement workflow itself (PASS record, copy, re-check, record) is what **D8 to D11 test, and only there does the IT Placer act.** Required permissions: the Operator holds ADMIN-TEST **on test machines T1 to T4 snapshots only** (T4 only with IT agreement), write access to the protected folder of that test machine and to the restricted evidence store (P0-12); **no** production machine, real credential, key or release. Required audit record for each fixture copy (proposed, not yet in the checklist): series ID; date and time with source; machine and snapshot name; operator name; account used; source path; SHA-256 before and after; destination path; `icacls` before and after; the fixed marker **"TEST FIXTURE — not a placement; X0 is not a release; no PASS record applies"**; Reviewer sign-off; snapshot restore recorded. Effect: Felix performs the fixtures and Michael may review D1 to D7 evidence. **Open:** for D8 to D11 the Placer should act under their own identity, while P0-10 forbids real credentials on test machines; the proposal is a **disposable administrator account per named Placer** so the audit trail names the person. **Awaiting Owner confirmation of both points.** Further gap **GAP-10:** procedure Step 9 asks for a counter-signature by "the Owner's delegate", which is undefined; with the Owner as Verifier the counter-signer should be a second Verifier-class person (X2). The procedure is not changed here.

### 3.2.15 Consolidated OA-72 role and custody compatibility matrix (unresolved roles)

Provisional; no person has accepted any role. "More staff?" means a person beyond the four named.

| Role | Who may perform it | Who must not | Permitted exception | Required independent control | More staff? |
|---|---|---|---|---|---|
| **Key Custodian B** | X1: existing PHD staff, no other role in this table | Felix, Nathaniel, Michael, Owner, X2, X3, X4, X5 | None (the Operator `!` for dev keys is not requested) | Observer signs ceremony record; fingerprint copies held by both custodians | **Yes: X1** |
| **Deputy Verifier** | X2: none of Preparer, Signer-class, Placer, Reviewer, Owner; may also be Operator and countersigner | Felix, Nathaniel, X1, X3, Michael (without new exceptions), Owner (is primary) | None proposed. Not requested: Michael (Verifier/Reviewer `!`, Verifier/Placer `!`), X3 (Verifier/Placer `!`) | Verifier acts only on anchors already held; Reviewer reviews every record; handover recorded | **Yes: X2** |
| **IT Placer** (D8 to D11; production) | X3: a named administrator, own identity, none of Preparer, Signer-class, Verifier, Owner; may also prepare the ceremony machine before a ceremony only; not Operator, witness, observer or attendee (proposed, RES-2) | Felix, Nathaniel, X1, X2, Owner (`!` not requested) | None needed; **Michael as Placer only under E-2, not recommended** | PASS record before placement; post-copy re-check on the same record; Reviewer reviews | **Yes: X3** (for D8 to D11 and production) |
| **D8 to D11 reviewer** | **Michael**, if X3 places and Michael builds, runs or places nothing in the series | Felix, Nathaniel, X1, Owner, X3; Michael if he placed, ran or built any part | None | Reviewer signs the evidence; D8 to D11 stays deferred until X3 is confirmed | No, once X3 exists |
| **Ceremony machine preparer** | X3 (preferred); Felix (weaker fallback) | Observer; custodians; Verifier or deputy | None | Observer checks the preparation evidence on the record | No, once X3 exists |
| **Independent ceremony observer** | Michael | Custodians; Felix; Nathaniel; Owner; X1; any Operator; the machine preparer | None | Signs the Key Ceremony Record; must see the fingerprint cross-check | No |
| **Signing-use witness** | X2 (not for a release X2 verifies) or another keyless person; X3 is not a witness (proposed rule, RES-2) | The using custodian; Preparer of the item; the Verifier of that release; Michael for logs he will review | None | Log shows date, what was signed, hash, custodian, witness; Reviewer checks | No, once X2 and X3 exist |
| **Backup passphrase holders** (K-REL, K-CAT) | X4 (K-REL), X5 (K-CAT): Signer-class outside A and B, different from each other | Custodians A and B for the other key; Owner; Preparer; Verifier; Placer; Reviewer | None; **no workaround adopted** | Witnessed recovery, recorded like generation | **Yes: X4, X5, production only** |
| **C-AUTH holder** (production) | Recommended: Custodian B; development certificate: the Signer in Phase 0 | The Preparer; the Verifier | None | Release needs both keys (C-AUTH for Step 6, K-REL for Step 4); two people only when custody is separated and the signing log shows it | No |
| **Signer for P0-16, P0-17, P0-18** (dev keys) | Nathaniel (the Signer), isolated build machine | Felix; Owner; Verifier | None | Build log signed by both; Reviewer checks hashes and thumbprints | No |
| **Owner's delegate / counter-signer** (Step 9) | X2 (second Verifier-class person) | Preparer, Signer-class, the Reviewer of that record | None | Counter-signature on the Verification Result Record | No, once X2 exists |
| **Mapping of P0-20 roles** (tenant administrator; release manager (test)) | **Not mapped to the matrix** | n/a | n/a | n/a | Unknown: **GAP-11** |

### 3.2.16 Smallest viable staffing model that meets the existing rules

The four named people cover Owner/Verifier (E-1), Preparer/Operator, Signer/Custodian A and Reviewer/observer. **The exceptions already provisionally approved do not reduce the headcount further**: E-1 merges Owner and Verifier; E-2 would merge Reviewer and Placer but then needs a separate reviewer for D8 to D11, so it saves nobody.

| Stage | People | Additional beyond the four | Positions needed |
|---|---|---|---|
| **Phase 0 authorisation**, D8 to D11 still deferred | 6 | **2** | X1 Custodian B (P0-23 cannot be ticked without a second custodian); X2 deputy verifier (your E-1 condition) |
| **Phase 0 including D8 to D11** | 7 | **3** | adds X3 IT Placer (also ceremony machine preparer before a ceremony only) |
| **First production key ceremony** (strict backup reading) | 9 | **5** | adds X4 and X5, Signer-class backup passphrase holders |

**Mandatory separate roles:** Owner/Verifier (E-1) apart from Preparer; Preparer; Signer-class custodians A and B (two people); Reviewer/observer; Placer apart from Preparer, Signer-class and Verifier; deputy Verifier apart from Preparer, Signer-class and Placer. **Roles that may legitimately be combined:** Felix as Preparer and Operator (stand-ins, Phase 0); the Owner as Verifier (E-1, Phase 0 only); Michael as Reviewer and observer; X3 as Placer, Operator, machine preparer and witness; X2 as deputy Verifier, Operator, counter-signer and witness; Nathaniel as Custodian A and Signer; X1 as Custodian B and C-AUTH holder (if CON-1 is accepted). **Not proposed:** making Michael the deputy verifier would cut one person but needs two new exceptions and weakens the check on placement.

### 3.2.17 Resolution proposals for the Owner (individually; none approved) and status

| Ref | Proposal | Recommendation | State |
|---|---|---|---|
| RES-1 | P0-17 and P0-18 use the Preparer/Signer split (Preparer ✗ Signer is a rule, not an exception) | Confirm | **AWAITING OWNER DECISION** (checklist wording already corrected; execution not authorised) |
| RES-2 | IT Placer is a different person (X3); Michael is Reviewer only | Appoint X3 | **AWAITING OWNER DECISION** |
| RES-3 | Name a deputy verifier (X2) | Appoint | **AWAITING OWNER DECISION** |
| RES-4 | Backup custody: confirm the strict reading; plan X4 and X5 before any production ceremony | Confirm; no workaround | **AWAITING OWNER DECISION** (production only) |
| RES-5 | CON-1: hold C-AUTH with Custodian B, K-REL with Custodian A | Separate | **AWAITING OWNER DECISION** |
| RES-6 | Stand-in copy with ADMIN-TEST is an Operator fixture action; adopt the audit record; per-Placer disposable test account for D8 to D11 | Confirm | **AWAITING OWNER DECISION** |
| RES-7 | Define who counter-signs under procedure Step 9, and map the P0-20 roles (GAP-10, GAP-11) | Clarify | **AWAITING OWNER DECISION** |

**OA-72 status: 2 Awaiting owner approval — OPEN, NOT complete.** Still open: Custodian B (X1), deputy verifier (X2), IT Placer (X3), backup holders (X4, X5 for production), ceremony and witness assignments, RES-1 to RES-7, written confirmations from every named person, and the formal record of the provisional decisions. Phase 0, implementation and production remain **NO-GO**; expenditure **NOT AUTHORISED**.

### 3.2.18 Documents updated for this analysis

Checklist P0-17, P0-18 and the P0-23 note; signing document section 4.2; register section 11.3. No checklist item was added, because the readiness plan counts 22 prerequisites and P0-30 as the last.

### 3.2.19 Remediation design plan (OA-72 Rev 4, 2026-12-02) — PROPOSED, AWAITING OWNER DECISION

> **PARTLY OWNER-APPROVED 2026-12-02 (RES-1 to RES-12); the RES-4, RES-9 and RES-10 portions still await an Owner choice. Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-01 to CH-15.)

**Applied to the working tree (uncommitted) as proposal blocks in:** the offline verification procedure, signing document, release architecture, security architecture, schemas 7C, acceptance plan, risk register, traceability matrix, Phase 0 checklist, technician workflow, this summary and the approval register. Existing normative text is unchanged except the five corrections to this summary listed below.

**Corrections to earlier text in this summary:** (1) "Signer signs every signed sample" now defers to the blind-fixture method (RES-1); (2) "needs both custodians" now reads "needs both keys"; (3) X3 is no longer a witness or Operator; (4) the strict backup reading's X4 and X5 are a ceiling, not a requirement; (5) the X3 ceremony role is limited to preparing the machine beforehand.

| Staffing stage | Total people | Beyond the four named | Added positions |
|---|---|---|---|
| Phase 0, D8 to D11 deferred | 6 | 2 | X1, X2 |
| Phase 0 including D8 to D11 | 7 | 3 | adds X3 |
| First production ceremony, E-1 extended, strict backups | 9 | 5 | adds X4, X5 (ceiling) |
| Same, E-1 not extended | 10 | 6 | one more Verifier-class person |
| Same, split backup reading | 7 to 9 or 8 to 10 | 3 to 5 or 4 to 6 | depends on the Owner's choice |

**Still requiring the Owner (none approved):** RES-1 P0-17/P0-18 split with blind fixtures; RES-2 X3 as Placer and machine preparer only; RES-3 X2 as standing second Verifier-class person; RES-4 strict or split backups; RES-5 separate custody of K-REL and C-AUTH; RES-6 ADMIN-TEST fixture reading; RES-7 counter-signer, P0-20 mapping, tenant administrator; RES-8 Signing Request and witnessed Signing Log; RES-9 extend E-1 to production; RES-10 pre-signing content assurance; RES-11 record issuance by X2 alone (own exception); RES-12 witness and counter-signer as different people.

**Technical claims not establishable from documentation:** T-1 to T-10 (see the remediation plan). Notably T-1: no built-in tool is evidenced for computing the Authenticode digest.

**Later Owner choices (2026-12-02):** RES-4 strict backup reading; RES-9 E-1 extends to production. Resulting minimum for a first production ceremony: 9 people, 5 beyond the four named (X1 to X5; X4 and X5 are now required). RES-10 is still awaiting a clear answer.

**Names supplied later (2026-12-02):** X1 Remi, X2 Chibuike, X3 Amaka, X4 Adebayo, all PROPOSED — AWAITING FORMAL CONFIRMATION (register 11.6). X5 is unfilled. The names are not acceptances. OA-72 remains OPEN.

### 3.3 OA-76: protected-folder workflow (and its cost)

1. IT (or an authorised administrator named in OA-75) places the **verified** `PHD-Installer.exe` in `%ProgramFiles%\PHD\Installer\` after a **PASS** verification record. Standard users can read and run it there but **cannot change it** (to be proven in series D).
2. The technician receives the **IT Verification Record reference** by the separate channel (OA-74) and sees the release version in the window; this is a sanity check, not a security decision.
3. The technician launches from the IT-created shortcut. One window opens; Windows shows the consent prompt for the ADMIN credential; the app never sees it.
4. If the technician runs a **copy from Downloads**, the window opens but **provisioning is disabled** and no elevation is requested (OA-78).
5. A new release is verified offline, placed by IT under a temporary name, re-checked, swapped in; the previous verified release is kept for rollback.
6. Before every session the app checks its own path and integrity and refuses to start provisioning if any check fails.

**The trade-off, plainly.** *Benefit:* a standard user cannot swap in code that later runs with administrator rights. *Cost:* every release needs an IT action and a verification run per machine or image; technicians cannot just download and run; a local administrator can still replace the file, so this guards against standard users and mistakes, not against a rogue administrator. This is an **additional operational step**. Removing it would weaken the design, not simplify it.

### 3.4 OA-77: installer timeout

Proposed behaviour when an installer exceeds its time limit (Chrome, VLC and WinRAR 15 minutes; AnyDesk 20; HP Support Assistant 30; Microsoft 365 90):
1. The timeout is **detected and shown**.
2. The installer is **not assumed to have stopped** and is **never killed** by the app.
3. The **queue pauses**; nothing new starts.
4. The technician makes an **explicit decision**: wait more, stop the session, or continue.
5. **Continue is offered only after an independent verification of that application is recorded** and no installer process for it is detected running. Otherwise only wait or stop is offered.

**Why this is safer than proceeding automatically.** A timed-out installer may still be running or finishing; starting the next installer on top can hit installer locks, corrupt both installs, or leave a half-state nobody can attribute. A timeout is not proof of failure (Office can take long), so labelling it "failed" invites a repeat install. A human choice plus an independent check keeps the report truthful. **Trade-off:** a hung installer stops the session until someone acts; the app cannot tell a hang from a slow install. Series G facts and the Windows behaviour of orphaned installers still need evidence.

### 3.5 OD-28: independent release verification

Step 6 of the offline procedure needs two separate findings: (6a) the Authenticode signature is **cryptographically valid and the content unmodified, established without relying on certificate-chain trust**, and (6b) the signer thumbprint equals the independently recorded one. A self-signed certificate will normally show an untrusted-root status; that is expected and **is neither proof of validity nor of invalidity**. At present **no validated mechanism exists** to establish 6a (candidates are Windows's own status with its specific error detail, or a verification that checks signature and digest while ignoring chain trust; **requires technical validation**). Until Phase 0 evidence from the offline verification test (AT-O11 cases a to h) shows the mechanism separates a valid signature with an untrusted root from a modified or corrupted one, **OD-28 stays open** and any such release ends in **HOLD**.

### 3.6 OD-29: key lifecycle (recommendations only; no key is generated)

| Item | Proposal |
|---|---|
| Catalogue signing key | 12-month lifetime; next key prepared in advance |
| Release-manifest signing key | 24-month lifetime; next key prepared in advance |
| Self-signed code-signing certificate | 24-month validity; renewal starts 60 days before expiry; Windows evidence may change this |
| Backup and recovery | Encrypted backup on a second medium held by the other custodian in a different location; passphrases split; yearly recovery drill on a throwaway key |
| Rotation | New key made offline by the custodians; signed announcement from the old key; embedded verifier updated only by a new approved release |
| Revocation | Revoked list in a new signed release manifest; raised minimum app version in the catalogue; stop pinning the key; remove the file from the library; no CRL exists for a self-signed certificate |
| Timestamping | None external; the release manifest carries its own dates (baseline B plus C in register 6.2); a free external service only if later evidence and the DPO allow |
| Custody | Two custodians, one offline machine, no keys in Git, Netlify, Microsoft 365, e-mail or chat |

### 3.7 OD-30: existing infrastructure to confirm before Phase 0 (nothing to be bought)

| Need | To confirm (IT) |
|---|---|
| T1 clean Windows 11 64-bit machine (spare wiped device or virtual machine) | Which device; Windows edition; **licence source**; Smart App Control mode recorded as found |
| T2 Windows 11 with Smart App Control off as found | Which device; not switched off by us |
| T3 Windows 10 | Whether any exist in the fleet (otherwise RD-05 is "not applicable") |
| T4 representative managed laptop | Which device receives PHD policies; or "not available" |
| Virtualisation and snapshots | Whether Hyper-V (edition-dependent) or an existing alternative is available |
| Test accounts | Disposable `TECH-TEST`, `ADMIN-TEST`, `ADMIN2`, never real credentials |
| Isolation | Test machines cannot reach production shares or data |
| Evidence storage | A restricted folder; access list; capacity |
| Microsoft 365 | Tenant administrator; permission to create and later remove a test site and accounts with no policy exemption; endpoint-security monitor informed |
| Build machine for stand-ins | An existing isolated machine; no purchase |
| Removable media and a verifier workstation | Existing equipment for the offline rehearsal |

### 3.8 OD-32: proposed retention periods (proposals, not policy)

| Record | Proposed period |
|---|---|
| Installation logs | 12 months from run date |
| JSON and summary reports | 12 months from run date |
| Release verification records | 3 years from release withdrawn |
| Signed catalogue versions | 3 years from bundle expiry |
| Catalogue and release hash log (no personal data) | Life of the product |
| Security test evidence | 3 years from filing |
| Signing audit records | 5 years from key retired |
| Microsoft 365 audit data | Whatever PHD's licence provides; nothing bought to extend it |

The DPO should align these with PHD's retention schedule and the Nigeria Data Protection Act 2023 before you decide. Until you do, the **interim rule** applies: restricted storage, delete nothing, review within 90 days.
