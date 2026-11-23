# PHD Installer 3.0: Decision Register

> **Design Review Remediation (2026-11-23):** Section 6 added (revised architecture decision register). Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Superseded in part by `PHD-3.0-OPEN-DECISIONS.md` (final readiness review), which holds the full blocker register with evidence and owners.**

**Status: DESIGN ONLY.** Updated 2026-11-22 after the Amendment A2 decision resolution. Nothing is implemented, pushed, merged, deployed or purchased. Detail lives in `PHD-3.0-RELEASE-ARCHITECTURE.md` and `PHD-3.0-ARCHITECTURE-DECISIONS.md`.

**Approval tracking superseded by `PHD-3.0-OWNER-APPROVAL-REGISTER.md` (2026-11-22), which holds every decision with state, evidence, role, dependencies, financial implication and what it blocks. Nothing in it is marked approved. Phase 0 authorisation: `PHD-3.0-PHASE-0-AUTHORISATION-CHECKLIST.md`.**

**How to read the status column.** *Provisional* means I recorded your direction as the design; it becomes final when you confirm it after the blockers are cleared. *Open* means still waiting for you. Nothing below is marked approved on your behalf.

## 1. Decisions 22 to 25 (this round)

| # | Decision | Recorded direction | Status | Remaining conditions (blockers) |
|---|---|---|---|---|
| 22 | Executable hosting | Netlify: static portal and download page only. Existing Microsoft 365 storage: the actual `PHD-Installer.exe`. Netlify binary hosting and GitHub Releases: documented alternatives | **Provisional, gated** | Gates V-M1 to V-M8 must pass in PHD's tenant (sharing policy, release-library permissions, technician sign-in on the download machine, `.exe` not blocked, download reliability, version history, audit). If a gate fails, you choose again |
| 23 | Legacy CMD generator | Stays in the repository for history and testing; excluded from the published 3.0 portal; never offered as a 3.0 download; nothing deleted; Netlify configuration untouched | **Provisional (design complete)** | Moving the publish directory to a new 3.0 portal folder is a deployment change needing your **separate approval**; not requested now |
| 24 | Catalogue updates | Signed data-only HTTPS retrieval **and** manual import, same verifier; signature, schema version, expiry, rollback protection; no silent executable update; `minAppVersion` blocks old executables | **Provisional (design complete)** | DPO note on the request address logged by the host; bundle lifetime (decision 9) |
| 25 | Signing identities | Separate logical identities for catalogue signatures and release manifests, with signed `purpose` and distinct `keyId` prefixes; private keys offline, outside repository, portal and application; Authenticode certificate is a third, separate mechanism; zero-cost development signing documented; self-signed certificates give no public publisher trust | **Provisional (design complete)** | Key custodians and offline machine (decision 8); permission to implement signing (still **not** granted) |

## 2. New decisions raised by the mandatory reviews

| # | Decision | Why it is needed | Options | Recommendation |
|---|---|---|---|---|
| 26 | **Where the executable runs** | A standard user must not be able to replace privileged components | See open decisions doc | **Recommended resolution: protected-location rule** (default `%ProgramFiles%\PHD\Installer\`; provisioning disabled elsewhere). Awaiting your confirmation |
| 27 | **Windows trust for the zero-cost certificate** | Self-signed certificates are not publicly trusted; Smart App Control behaviour unverified | See open decisions doc | **Recommended resolution as policy:** no security setting weakened, no trust claim, fleet trust change only by separate approval; mechanism waits for validation evidence |

## 3. Earlier decisions still open (1 to 21)

| # | Subject | Status |
|---|---|---|
| 1 | Overall architecture | Open |
| 2 | Engine strategy (port orchestration, PowerShell frozen) | Open |
| 3 | Live event channel (named pipe) and sanitised snapshot | Open |
| 4 | Visual Studio and editor licence confirmation | Open |
| 5 | Legacy generator | **Closed by decision 23** (provisional) |
| 6 | Product and folder names | Open |
| 7 | Version policy (exact pin or minimum) | Open |
| 8 | Signing custody (two custodians, offline machine, existing token) | Open; also needed for decision 25 |
| 9 | Bundle lifetime (30 days proposed) | Open; affects decision 24 |
| 10 | Distribution channel for the app | **Narrowed by decision 22** (Microsoft 365 provisional) |
| 11 | Report collection and retention | Open |
| 12 | Portal visibility (catalogue and hashes publicly readable) | Open; the download page shows hash and version, never the file |
| 13 | GitHub plan and Netlify facts | **Partly answered:** Netlify pause behaviour, credit costs and GitHub 2 GiB asset limit verified; GitHub plan features and Netlify per-file limit still unconfirmed |
| 14 | Smart App Control test on a clean Windows 11 image | Open; **blocks decision 27** |
| 15 | IT reader SID, department list, brand assets | Open |
| 16 | Helper form | **Provisional:** one exe, two modes recommended; separate embedded helper allowed with the controls in release architecture 6 |
| 17 | Office setup window visible or hidden | Open |
| 18 | Sequential installs by default | Open |
| 19 | Application icons | Open |
| 20 | Single-file packaging | Open |
| 21 | UI stall threshold and heartbeat | Open |

## 4. Remaining blockers that need your approval or action

| # | Blocker | Who | Blocks |
|---|---|---|---|
| B1 | Confirm gates V-M1 to V-M8 in PHD's Microsoft 365 tenant, or tell me to treat the direction as rejected | PHD IT | Final decision 22 |
| B2 | Approve (or refuse) a clean Windows 11 test of Smart App Control and SmartScreen with a self-signed build, on a controlled test machine only | You | Decision 27; pilot feasibility |
| B3 | Confirm the protected-location rule (decision 26) | You | Distribution procedure |
| B4 | Name two key custodians and the offline machine (decision 8) | You | Signing design; decision 25 final |
| B5 | Approve the deployment change that points Netlify at a 3.0 portal folder, when the time comes | You | Any publication of the 3.0 portal |
| B6 | Run RD-01 to RD-07 on controlled Windows machines | PHD IT | Any 3.0 implementation authorisation |
| B7 | Architecture approval and implementation authorisation | You | Everything |
| B8 | Measure the executable's size once a build exists | After implementation | Netlify alternative cost check (AT-D9) |

## 5. What this round did not change

Phase 2B engine, CMD generator, registry and site files; Netlify configuration; any hosting or certificate purchase (none authorised); the six approved apps; the TECH/ADMIN model. No signing, implementation, Phase 2C, push, merge or deployment was done.

## 6. Revised architecture decision register: design review remediation (2026-11-23)

Ten new architecture decisions **proposed** (none approved). Detail in `PHD-3.0-ARCHITECTURE-DECISIONS.md`. "Owner item" is the row in `PHD-3.0-OWNER-APPROVAL-REGISTER.md`.

| ADR | Decision | Finding | Owner item | State |
|---|---|---|---|---|
| ADR-3-36 | Five-mechanism signing taxonomy; internal-CA wording withdrawn | 1 | OA-69, OA-71 | Awaiting owner approval |
| ADR-3-37 | Separate key classes; test keys never production | 4 | OA-70 | Awaiting owner approval |
| ADR-3-38 | Key lifecycle, ceremony, two custodians, offline storage | 4 | OA-70, OA-72 | Awaiting owner approval |
| ADR-3-39 | Offline verification against pre-established anchors | 2 | OA-73, OA-74 | Awaiting owner approval |
| ADR-3-40 | Role separation | 2 | OA-72, OA-73 | Awaiting owner approval |
| ADR-3-41 | Protected-folder workflow; extra IT step acknowledged | 3 | OA-75, OA-76, OA-78 | Awaiting owner approval |
| ADR-3-42 | Write-ahead journal; no silent repeat | 5 | OA-77 | Awaiting owner approval |
| ADR-3-43 | Interruption behaviour; single-session lock; no reattachment | 5 | OA-77 | Awaiting owner approval |
| ADR-3-44 | Exit code is not success; nine facts | 6 | OA-79 | Awaiting owner approval |
| ADR-3-45 | No invented detection; HP by registration only; schema 3 | 6 | OA-79, OA-80 | Awaiting owner approval |

Decisions 22 to 27, OD-28 to OD-32 and every earlier decision keep the state shown above; **none was marked approved by this round**. Decision 26 now carries the workflow detail in ADR-3-41 and decision 25 the lifecycle detail in ADR-3-37 and ADR-3-38 (clarifications, not approvals).

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Section 6 added (revised architecture decision register). |
