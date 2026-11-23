# PHD Installer 3.0 — Owner Decision Summary

**Status:** Planning document. **No decision below is approved, closed or authorised.** Each decision is presented individually; please answer by ID (in `PHD-3.0-OWNER-APPROVAL-REGISTER.md`, "Owner response" column). Nothing here asks for a blanket approval.
**Baseline examined:** branch `design/phd-installer-3.0`, commit `ee1862e` (see the proposed baseline designation in the approval register, section 10).
**Standing position:** Phase 0 **NO-GO** · Implementation **NO-GO** · Production deployment **NO-GO** · Additional expenditure **NOT AUTHORISED**.

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. Consolidates the outstanding items of the approval register for the owner. Changes no status. |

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
| **OA-72** | Name the people for the release and test roles (section 3.2) | Name them; keep roles separate | Separation of duties needs distinct people | Names on file | P0-23 and P0-20 cannot be ticked | Names | None | **P0**, PROD |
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
