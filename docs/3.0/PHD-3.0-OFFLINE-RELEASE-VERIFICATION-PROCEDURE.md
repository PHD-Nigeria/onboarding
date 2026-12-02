# PHD Installer 3.0 — Offline Release Verification Procedure

**Status:** Design only. **Procedure is written but NOT RUN.** No release, manifest, key, certificate, fingerprint, signature or verification result exists. Every value shown in angle brackets is a placeholder to be filled from real evidence at execution time.
**Added by:** Design Review Remediation (2026-11-23), Finding 2 (and the placement part of Finding 3).

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. Replaces the high-level verification layers in Release Architecture section 3 with an exact, reproducible procedure. |
| 2 | 2026-11-23 | Final Authenticode verification correction: Step 6 now separates cryptographic signature validity from chain trust and signer identity (see procedure Step 6, AT-O6, AT-O11, RK-29). |
| 3 | 2026-12-02 | **OA-72 Rev 4 (proposed, not adopted):** proposal blocks added under section 2, Steps 2, 5, 6, 9, section 5 and new 7.0, 7.1A, 7.3, 7.4. Existing normative text unchanged. |

---

## 1. Purpose and rule R-HASH

Establish that the `PHD-Installer.exe` about to be placed in `%ProgramFiles%\PHD\Installer\` is exactly the release the owner approved, using **only offline checks and trust anchors that were established independently of the package being checked**.

**R-HASH:** a hash shown on the download page, in the package folder or in a chat message is **informational only**. Authority comes from the **signed release manifest verified independently** and the **IT Verification Record** delivered by a separate channel.

## 2. Roles and trust boundary

> **OWNER-APPROVED 2026-12-02 (RES-2, RES-3, RES-7, RES-8, RES-12). Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-07, CH-09, CH-11.)
> Proposed role wording (not yet part of the table above):
> - **Release Preparer:** builds the unsigned file; records B (and D where a validated mechanism exists) and size; assembles the package. May not hold any key or certificate, sign, verify, place, issue the IT Verification Record, or act as witness.
> - **Signing custodians:** the K-REL custodian signs the release manifest; the C-AUTH custodian signs the executable. In production these are two different people unless the Owner has recorded a different allocation. Each signs only for an Owner-approved Signing Request, in a session with an independent witness.
> - **Witness:** holds no key; is not the Preparer, the Verifier, the Placer or the Reviewer of that log; signs the Signing Log.
> - **Release Manager (uploader):** uploads the signed package. May not issue the IT Verification Record for a release that person uploaded.
> - **Counter-signer:** not the Verifier, Preparer, Signer-class person, Placer or Reviewer of that record.

| Role | May | May not | Trusted for |
|---|---|---|---|
| **Release Preparer** | Build the exe (after authorisation); assemble the package; write the unsigned manifest draft | Hold K-REL or C-AUTH; verify; place on any machine | Nothing. Their output is the thing being checked. |
| **Signer** (with Custodian) | Sign the exe (C-AUTH) and the manifest (K-REL) on the **offline signing machine**, only for an Owner-approved signing request | Build, verify, or place | Holding keys; **not** the content of what they sign beyond the approved request |
| **Independent Release Verifier** | Verify the package, record the result, issue the IT Verification Record | Build, sign, hold any private key, be the preparer or signer of the same release | Judging a release **using trust anchors they already hold** |
| **IT Placer** (administrator) | Copy the approved exe to the protected folder after a **PASS** record | Change the exe, skip verification | Executing placement correctly |
| **Technician** | Launch from the protected path; read the IT Verification Record reference shown for the release | Place, replace or alter the exe; run copies from elsewhere | Nothing about authenticity (they get a PASS status, not the decision) |
| **Owner** | Approve a release for signing; approve rejection/revocation | Hold keys | Final approval |

**Boundary rule:** *the person who prepares, the person who signs and the person who verifies are three different people.* A package is judged only against anchors the verifier **already has**: (a) the K-REL public-key fingerprint from the Key Ceremony Record, (b) the C-AUTH thumbprint from the same record, (c) the verifier's revocation list, and (d) the IT Verification Record reference received separately. **Anything arriving with the package is evidence to be checked, never a trust anchor.**

## 3. Prerequisites (must exist before the first run — none exist today)

| # | Prerequisite | Source | State |
|---|---|---|---|
| P1 | Approved Key Ceremony Record with K-REL public-key SHA-256 fingerprint and C-AUTH thumbprint | Owner, key ceremony | **Does not exist** |
| P2 | Verifier workstation: offline, clean, no preparer or signer tooling, no network during verification | IT | **Not prepared** |
| P3 | A Release Verifier mechanism that can verify an ECDSA P-256 signature, compute SHA-256, and read Authenticode signer data (OD-28: form not decided; built-in `Get-FileHash`, `Get-AuthenticodeSignature` and .NET `ECDsa` are the candidates; **requires technical validation**) | OD-28 | **Not decided** |
| P4 | Verifier's revocation list (initially empty and dated) | Owner/Verifier | **Not created** |
| P5 | Verifier rehearsal on sample files with K-DEV keys only (checklist P0-21) | Phase 0 | **NOT RUN** |

## 4. The procedure

Each step has an **input**, an **action**, a **pass condition** and a **fail action**. Any failure stops the procedure at that step; the release is **REJECTED** (step 8) and never placed. Times are recorded in the verifier's own clock plus the date source stated in the record.

### Step 1 — Receive the release package

1. The Release Preparer hands the **package** to the Verifier on **removable media** or by the agreed internal transfer; the package contains: `PHD-Installer.exe`, `release-manifest.json` and `release-manifest.sig` (signature), and *optionally* a public-key file and a readme.
2. The Verifier copies the package **unchanged** to a new, empty folder on the offline workstation (read-only afterwards). The Verifier does **not run, open or double-click** the exe.
3. Record: package source, date/time received, media ID, preparer name.
- **Pass:** package present, exe not executed. **Fail:** anything run → quarantine the workstation per IT procedure; REJECT.

### Step 2 — Receive the IT Verification Record through a separate trusted channel

> **OWNER-APPROVED 2026-12-02 (RES-3, RES-8, RES-11, RES-12). Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-04, CH-09.)
> Proposed addition: the IT Verification Record is issued by the Owner. Where the Owner is also the Verifier for the release (exception E-1, Phase 0 only), the record carries a second signature from an eligible counter-signer. The Release Manager never issues the record for a release that person uploaded. The record is built from the Owner's **Signing Request** (version, B, D, thumbprint, `keyId`, expiry) and from the witnessed **Signing Log** (H, S, log entry IDs). A hash "from the approved build" is B, the unsigned file's hash; it cannot equal the signed file's H (see 7.0).

1. The Owner or Release Manager issues an **IT Verification Record** (blank template, section 7) for the release **before** or independent of the package, by a channel that is **not** the Netlify portal, not the Microsoft 365 library that carries the exe, and not the preparer's package. Acceptable channels are a signed hard copy, hand-delivery, or a message the verifier confirms by voice with the Owner (the channel decision is OD-29/OA item; **not decided**).
2. The record states: release version, intended exe SHA-256, expected file size, signer thumbprint (C-AUTH), release-manifest `keyId`, `notBefore`/`expiresAt`, and the Owner's approval reference.
3. **Pass:** record received through the separate channel, from a person the Verifier can identify. **Fail:** record missing, or arrived only inside the package or via the same channel as the package → REJECT (or HOLD until a proper record arrives).

### Step 3 — Authenticate the public verification key (before using it)

1. The Verifier does **not** use any key file delivered with the package as a trust anchor.
2. The Verifier uses **their own pre-established anchor**: the K-REL public-key fingerprint from the Key Ceremony Record (P1).
3. If a public-key file is supplied in the package, the Verifier **computes its SHA-256 fingerprint on the verifier workstation** and compares it character for character with the fingerprint in the Key Ceremony Record.
4. **Pass:** fingerprints identical; `keyId` is `phd-release-key-N` and is not on the revocation list. **Fail:** mismatch, unknown `keyId`, a `phd-dev-`/`phd-test-` `keyId`, or revoked → REJECT.

### Step 4 — Verify the release manifest

1. Using the authenticated public key and the Release Verifier mechanism, verify the ECDSA P-256 signature `release-manifest.sig` over the exact bytes of `release-manifest.json`. No re-formatting, no editing.
2. Confirm the signed manifest's `purpose` is `phd-release-manifest`, `buildFlavour` agrees with `channel`, and the `channel` is `production` (or `test` for a rehearsal with K-DEV keys, in which case the whole run is labelled **REHEARSAL — not a release**).
3. **Pass:** signature valid, purpose and channel correct. **Fail:** any other result → REJECT. *(The exact verification invocation requires technical validation; this procedure fixes the checks, not the tool.)*

### Step 5 — Calculate and compare the executable hash and size

> **OWNER-APPROVED 2026-12-02 (RES-8). Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-04, CH-06.)
> Proposed addition: the record's H and S come from the witnessed Signing Log. H and S are never taken from the package, from the manifest alone or from the portal. Changes outside the authenticated bytes (checksum field, certificate-table entry, certificate table) leave Step 6a valid and are detected only here.

1. On the verifier workstation compute SHA-256 of `PHD-Installer.exe` (candidate method: `Get-FileHash -Algorithm SHA256`; **requires technical validation** on the verifier build) and its size in bytes.
2. Compare **three** values: computed hash; hash in the **signed manifest**; hash in the **IT Verification Record**. All three must be identical. Compare size likewise.
3. **Pass:** all identical. **Fail:** any difference (including case-insensitive-only matches that are not byte-for-byte identical after normalising hexadecimal case) → REJECT. A hash printed on the portal is **not** an input.

### Step 6 — Establish the signature's validity and the signer's identity (two separate findings)

> **OWNER-APPROVED 2026-12-02 (RES-8). Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-04, CH-06.)
> Proposed addition to 6a: where a validated mechanism exists, the Verifier recomputes the Authenticode digest D and compares it with D in the Owner's Signing Request. **Where no mechanism exists, this comparison is HOLD, not PASS.** No built-in tool is evidenced for computing D (claim T-1, requires technical validation).

Step 6 produces **two independent findings**. Both must be established, and neither substitutes for the other. A third observation (chain trust) is recorded but is **not** evidence of validity.

**6a. Cryptographic validity of the Authenticode signature.** The Verifier establishes that (i) the executable carries an Authenticode signature, (ii) the signature verifies mathematically against the public key of the signer certificate embedded in it, and (iii) the Authenticode digest recomputed over the executable's current content equals the digest the signature covers, so **the signed content has not been modified**. This finding is made **without relying on chain trust**. The mechanism **requires technical validation** and is part of OD-28: Windows's own signature status is one input but is not sufficient by itself, because an "untrusted root" outcome and some other failures can be reported under the same general status; the Verifier must read the specific underlying result (for example the status message or error code, to be confirmed on the verifier build) or use a verification that checks the signature and digest while ignoring chain trust. Until a validated mechanism exists, 6a cannot be completed and the result is **HOLD**.

**6b. Signer identity.** The Verifier extracts the signer certificate **from the signature that 6a verified**, computes its thumbprint itself, and compares it with the C-AUTH thumbprint in **all three** independent sources: the Key Ceremony Record, the signed release manifest and the IT Verification Record. They must be identical. The Verifier also checks that the certificate is inside its validity period on the verified date (no timestamp service is used, so expiry is judged on the verification date), that its subject matches the record, that neither thumbprint nor certificate is on the revocation list, and that there is no additional, unexpected signature. **A matching thumbprint alone does not show signature integrity**: a modified or re-attached signature can carry the right certificate. 6b is meaningful only together with 6a on the same file.

**6c. Chain trust (recorded, not decisive).** The Verifier records whether the chain is trusted on the verifier workstation. For the approved self-signed policy (S1) an **untrusted chain is the expected state** and does **not** by itself invalidate an otherwise valid signature. **"Untrusted root" is never proof that the signature is valid** and never a substitute for 6a. A *trusted* chain for an S1 certificate on the verifier workstation is unexpected (it means a trust store was changed) and is a HOLD.

#### Step 6 outcomes

| # | Observed outcome | Verdict | Reason and action |
|---|---|---|---|
| 6-1 | 6a valid, 6b all matches, chain **untrusted** (self-signed root) | **PASS for Step 6** | The expected S1 case. Untrusted status is recorded, not penalised. Other steps still apply |
| 6-2 | 6a valid, 6b all matches, chain **trusted**, certificate type S2 or S3 (only if the owner has approved that type) | **PASS for Step 6** | Not expected in the zero-cost baseline |
| 6-3 | 6a valid, 6b matches, chain trusted, certificate type S1 | **HOLD** | The verifier workstation trust store appears altered; investigate before any use; no trust change is authorised (decision 27) |
| 6-4 | Chain untrusted but 6a **could not be established** (mechanism unvalidated, ambiguous status, or the specific error not readable) | **HOLD** | "Untrusted root" cannot be told apart from an invalid signature. Do not place. Resolve the mechanism (OD-28) and repeat |
| 6-5 | **Unsigned** executable | **REJECT** | No signature present |
| 6-6 | **Invalid or corrupted signature** (does not verify against the embedded certificate, malformed structure) | **REJECT** | Integrity or tampering |
| 6-7 | **Hash mismatch** (the recomputed Authenticode digest differs from the signed digest: content modified after signing) | **REJECT** | Tampering. Distinct from the Step 5 file-hash mismatch, which is also REJECT |
| 6-8 | **Expired certificate** on the verified date | **REJECT** | New release and certificate needed; no override |
| 6-9 | **Revoked certificate** (on the verifier's revocation list, or revoked by an authority where that information is available) | **REJECT** | Offline, Windows revocation information is normally unavailable; **absence of revocation information is not a pass**, and the PHD revocation list is the authority for S1 |
| 6-10 | **Unexpected signer or thumbprint mismatch** (different from any of the three sources, or the sources disagree with one another) | **REJECT** | If the three sources disagree among themselves, REJECT and notify the Owner; the Verifier never chooses which to believe |
| 6-11 | Additional, unexpected signature or nested signature | **HOLD** | Owner decides; not expected |
| 6-12 | 6a valid, 6b matches, but 6b's other checks (subject, validity period) cannot be confirmed | **HOLD** | Obtain missing record data |

Any single REJECT row ends the procedure at Step 6. A HOLD is not a pass; the executable is not placed. The Verifier records which row applied, the underlying status text exactly as reported, and the three thumbprints compared.

### Step 7 — Check release version and expiry

1. Release `version` in the manifest equals the record and the exe's file/product version (the version-detection method **requires technical validation**).
2. `notBefore ≤ today ≤ expiresAt`, using the verifier's date source recorded in step 1 (the verifier confirms the workstation date against an independent source — a manual check; **not automated here**).
3. The version is **greater than** the highest version previously accepted (rollback floor) unless the record states an **Owner-approved, recorded rollback** (section 6 of the technician workflow). A downgrade without that approval is REJECT.
4. **Pass:** all true. **Fail:** expired, not yet valid, wrong version, unapproved downgrade → REJECT.

### Step 8 — Reject an invalid, expired, revoked or mismatched release

| Condition | Result | Action |
|---|---|---|
| Signature invalid or unsigned; Authenticode digest or file hash/size mismatch; thumbprint mismatch | **REJECTED — integrity or authenticity** | Do not place. Quarantine the package. Notify Owner and Release Manager. Preparer investigates (never the verifier). |
| Expired manifest or certificate | **REJECTED — expired** | Do not place. Owner decides on a new release. |
| `keyId`, certificate or version on the revocation list | **REJECTED — revoked** | Do not place. If already placed anywhere, the IT Placer removes it (workflow section 7). |
| No separate-channel record; signature validity not establishable (6-4); trusted chain on an S1 certificate (6-3) | **HOLD — unverifiable** | Do not place. Obtain the record. |
| Unapproved downgrade | **REJECTED — rollback** | Do not place. |

A rejected release is never "fixed" by the verifier (no re-hashing to match, no editing the manifest).

### Step 9 — Record the result

> **OWNER-APPROVED 2026-12-02 (RES-7, RES-12). Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-11.)
> Proposed correction: "a counter-signature by the Owner's delegate" is undefined. Replace by "a counter-signature by an eligible counter-signer (not the Verifier of this release)". Until the Owner decides, the existing wording stands and the delegate remains **undefined**.

The Verifier completes the **Verification Result Record** (section 7): every step's observed value, the verdict (PASS / REJECT / HOLD), the verifier's identity, date/time, workstation ID, and a signature or counter-signature by the Owner's delegate. The record is stored per OD-32 retention (periods **proposed, not approved**) in the verifier's records, **never** on the portal or in Git if it contains personal data beyond names of roles. A **PASS** produces the **IT Verification Record** reference number that the IT Placer and technicians see. *(The actual values appear only when a real run is authorised. None exist now.)*

### Step 10 — Transfer the approved executable to the protected location

1. Only on **PASS**. The IT Placer (administrator) receives the **verified copy** from the Verifier (same removable media, **write-protected**, or a verified internal path) — not from the preparer, not from the library.
2. On the target machine the IT Placer, signed in with an authorised administrator identity, copies the exe to `%ProgramFiles%\PHD\Installer\`. **Immediately after copy** they repeat Step 5 and Step 6 on the placed file and record the result on the same Verification Result Record.
3. The placed file inherits the protected-folder permissions (workflow section 3). The IT Placer confirms ordinary users have **read and execute only** (requires technical validation, Windows series D).
4. The IT Placer records machine name, date/time, version, hash re-check result.
5. **Fail:** re-check mismatch → delete the placed file, REJECT, report as tampering.

## 5. Re-verification on the machine (every provisioning session)

> **PROPOSED — AWAITING OWNER DECISION (technical validation T-8). Not adopted. Design only; nothing executed, signed or tested. OA-72 remains OPEN; Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-15.)
> Proposed correction: an executable cannot contain its own final hash, and a catalogue key can never authorise an executable hash (Release Architecture section 4). A running helper cannot establish its own integrity. Any runtime comparison is defence in depth against a release manifest signed by K-REL and supplied as data; feasibility is unproven. The statement that a manifest is "embedded at build" is therefore **unconfirmed**.

Independent of the offline procedure, each session performs the **runtime integrity checks** in the Technical Design (UI checks its own path; helper re-checks path and its own signature/hash against the verifier-issued reference carried in the manifest embedded at build). **A runtime self-check cannot protect against a fully compromised exe**; that is why placement is gated by the offline procedure. The IT Verification Record reference shown in the window is **informational**; it is not a security decision made by the technician.

## 6. What this procedure does not give

- Protection if the Owner, a custodian and the preparer collude.
- Proof of who PHD is to a third party (no public publisher trust).
- Assurance that the first copy of the verifier's own anchors is genuine — that depends on the **key ceremony and the human channel** (honest limit).
- Anything if it is not executed. **It has not been executed.**

## 7. Blank records (templates; contain no invented data)

### 7.1 IT Verification Record (issued by Owner/Release Manager)

| Field | Value |
|---|---|
| Record reference | *(to be assigned)* |
| Release version | |
| Intended SHA-256 of `PHD-Installer.exe` | *(from the approved build; not invented)* |
| Intended size (bytes) | |
| C-AUTH thumbprint | |
| Release-manifest `keyId` | |
| `notBefore` / `expiry` | |
| Channel (`production`/`test`) | |
| Owner approval reference | |
| Issued by / date / channel used | |

### 7.2 Verification Result Record (completed by Verifier)

| Step | Check | Observed value | Pass / Fail |
|---|---|---|---|
| 1 | Package received, exe not run | | |
| 2 | Record via separate channel | | |
| 3 | Public-key fingerprint equals Key Ceremony Record | | |
| 4 | Manifest signature valid; purpose, channel | | |
| 5 | SHA-256 and size: computed = manifest = record | | |
| 6a | Signature cryptographically valid; signed content unmodified (method and exact status text) | | |
| 6b | Signer thumbprint = Key Ceremony Record = manifest = IT record; validity; subject; revocation list; no extra signature | | |
| 6c | Chain trust observed (expected untrusted for S1) — recorded, not decisive | | |
| 7 | Version, `notBefore`/`expiresAt`, rollback floor | | |
| 8 | Revocation list consulted (date of list) | | |
| 9 | Verdict: PASS / REJECT / HOLD | | |
| 10 | Placement and post-copy re-check (machine, time) | | |
| — | Verifier name / signature / date / workstation | | |

### 7.0 B, D, H, S: how the four values relate (PROPOSED; technical validation required)

> **OWNER-APPROVED 2026-12-02 (RES-8). Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-04, CH-06.)

| Value | Meaning | Known when | Changed by signing? |
|---|---|---|---|
| **B** | SHA-256 of the unsigned file as built | At build | Yes: signing adds bytes, so B is not the signed file's hash |
| **D** | Authenticode digest (PE image hash) | At build and after signing | Unchanged by design, because Authenticode excludes the checksum field, certificate-table entry and certificate table (claim T-2; algorithm must be SHA-256 and the tool setting is unvalidated) |
| **H** | SHA-256 of the whole signed file | Only after signing | It is the signed file's own hash |
| **S** | Size in bytes of the signed file | Only after signing | Yes |

B cannot be compared with H. The record cannot carry H "before" the package exists; H arrives from the witnessed signing session.

### 7.1A Fields proposed for the IT Verification Record

B, D (if computable), H, S, Signing Request reference, Signing Log entry IDs. Blank until a release exists; no value is invented.

### 7.3 Signing Request (blank template; PROPOSED)

| Field | Value |
|---|---|
| SR reference | *(to be assigned)* |
| Release version, channel | |
| B (unsigned SHA-256) and unsigned size | |
| D (Authenticode digest) and algorithm, or "no validated mechanism" | |
| Expected C-AUTH thumbprint; K-REL `keyId` | |
| Issued by (Owner), date, how B was recomputed on the Owner's workstation | |

### 7.4 Signing Log (blank template; PROPOSED; one entry per key use)

| Field | Value |
|---|---|
| Entry ID; date and time; date source | |
| Key class and identifier (K-REL `keyId`, C-AUTH thumbprint, K-CAT `keyId`, or K-DEV label) | |
| Purpose (`phd-release-manifest`, executable, catalogue) | |
| Input (SR reference, B, D, or manifest hash) and output (H, S) | |
| Custodian name and own signature or initials | |
| Witness name and signature | |
| Machine ID; note that the passphrase was not observed | |

**Limit:** the Verifier can cross-check the log but cannot prove it is genuine; that rests on the human channel. Nothing here is a cryptographic control, and it gives no protection if a custodian, the witness and the Owner collude.

## 8. Cross-references

Signing terms: `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md` · Workflow: `PHD-3.0-TECHNICIAN-OPERATING-WORKFLOW.md` · Tests: AT-O1 to AT-O11 · Decisions: ADR-3-39 to ADR-3-40 · Risks: RK-05 to RK-07 · Approvals: OA-73 to OA-74.
