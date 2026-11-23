# PHD Installer 3.0 — Offline Release Verification Procedure

**Status:** Design only. **Procedure is written but NOT RUN.** No release, manifest, key, certificate, fingerprint, signature or verification result exists. Every value shown in angle brackets is a placeholder to be filled from real evidence at execution time.
**Added by:** Design Review Remediation (2026-11-23), Finding 2 (and the placement part of Finding 3).

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. Replaces the high-level verification layers in Release Architecture section 3 with an exact, reproducible procedure. |

---

## 1. Purpose and rule R-HASH

Establish that the `PHD-Installer.exe` about to be placed in `%ProgramFiles%\PHD\Installer\` is exactly the release the owner approved, using **only offline checks and trust anchors that were established independently of the package being checked**.

**R-HASH:** a hash shown on the download page, in the package folder or in a chat message is **informational only**. Authority comes from the **signed release manifest verified independently** and the **IT Verification Record** delivered by a separate channel.

## 2. Roles and trust boundary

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

1. On the verifier workstation compute SHA-256 of `PHD-Installer.exe` (candidate method: `Get-FileHash -Algorithm SHA256`; **requires technical validation** on the verifier build) and its size in bytes.
2. Compare **three** values: computed hash; hash in the **signed manifest**; hash in the **IT Verification Record**. All three must be identical. Compare size likewise.
3. **Pass:** all identical. **Fail:** any difference (including case-insensitive-only matches that are not byte-for-byte identical after normalising hexadecimal case) → REJECT. A hash printed on the portal is **not** an input.

### Step 6 — Check signer identity and certificate information

1. Read the Authenticode signature of the exe (candidate: `Get-AuthenticodeSignature`; **requires technical validation**).
2. Check: a signature is present; the signer certificate's **thumbprint equals** the C-AUTH thumbprint in the Key Ceremony Record, the manifest and the IT Verification Record; the certificate is within its validity period; the thumbprint is not on the revocation list; the certificate subject matches the record.
3. Record the reported status **as Windows reports it**. A self-signed (S1) certificate will normally report an untrusted-root style status on a machine that does not trust it; that status is **expected and is not itself a failure**, **and it is not a pass** — the pass/fail comes from the thumbprint comparison. A *valid, trusted* status is not accepted as a substitute for the thumbprint comparison either.
4. **Pass:** thumbprint, validity and subject all match. **Fail:** unsigned, different thumbprint, expired, revoked, subject mismatch → REJECT.

### Step 7 — Check release version and expiry

1. Release `version` in the manifest equals the record and the exe's file/product version (the version-detection method **requires technical validation**).
2. `notBefore ≤ today ≤ expiresAt`, using the verifier's date source recorded in step 1 (the verifier confirms the workstation date against an independent source — a manual check; **not automated here**).
3. The version is **greater than** the highest version previously accepted (rollback floor) unless the record states an **Owner-approved, recorded rollback** (section 6 of the technician workflow). A downgrade without that approval is REJECT.
4. **Pass:** all true. **Fail:** expired, not yet valid, wrong version, unapproved downgrade → REJECT.

### Step 8 — Reject an invalid, expired, revoked or mismatched release

| Condition | Result | Action |
|---|---|---|
| Signature invalid; hash/size mismatch; thumbprint mismatch | **REJECTED — integrity or authenticity** | Do not place. Quarantine the package. Notify Owner and Release Manager. Preparer investigates (never the verifier). |
| Expired manifest or certificate | **REJECTED — expired** | Do not place. Owner decides on a new release. |
| `keyId`, certificate or version on the revocation list | **REJECTED — revoked** | Do not place. If already placed anywhere, the IT Placer removes it (workflow section 7). |
| No separate-channel record | **HOLD — unverifiable** | Do not place. Obtain the record. |
| Unapproved downgrade | **REJECTED — rollback** | Do not place. |

A rejected release is never "fixed" by the verifier (no re-hashing to match, no editing the manifest).

### Step 9 — Record the result

The Verifier completes the **Verification Result Record** (section 7): every step's observed value, the verdict (PASS / REJECT / HOLD), the verifier's identity, date/time, workstation ID, and a signature or counter-signature by the Owner's delegate. The record is stored per OD-32 retention (periods **proposed, not approved**) in the verifier's records, **never** on the portal or in Git if it contains personal data beyond names of roles. A **PASS** produces the **IT Verification Record** reference number that the IT Placer and technicians see. *(The actual values appear only when a real run is authorised. None exist now.)*

### Step 10 — Transfer the approved executable to the protected location

1. Only on **PASS**. The IT Placer (administrator) receives the **verified copy** from the Verifier (same removable media, **write-protected**, or a verified internal path) — not from the preparer, not from the library.
2. On the target machine the IT Placer, signed in with an authorised administrator identity, copies the exe to `%ProgramFiles%\PHD\Installer\`. **Immediately after copy** they repeat Step 5 and Step 6 on the placed file and record the result on the same Verification Result Record.
3. The placed file inherits the protected-folder permissions (workflow section 3). The IT Placer confirms ordinary users have **read and execute only** (requires technical validation, Windows series D).
4. The IT Placer records machine name, date/time, version, hash re-check result.
5. **Fail:** re-check mismatch → delete the placed file, REJECT, report as tampering.

## 5. Re-verification on the machine (every provisioning session)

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
| 6 | Signer thumbprint, validity, subject | | |
| 7 | Version, `notBefore`/`expiresAt`, rollback floor | | |
| 8 | Revocation list consulted (date of list) | | |
| 9 | Verdict: PASS / REJECT / HOLD | | |
| 10 | Placement and post-copy re-check (machine, time) | | |
| — | Verifier name / signature / date / workstation | | |

## 8. Cross-references

Signing terms: `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md` · Workflow: `PHD-3.0-TECHNICIAN-OPERATING-WORKFLOW.md` · Tests: AT-O1 to AT-O10 · Decisions: ADR-3-39 to ADR-3-40 · Risks: RK-05 to RK-07 · Approvals: OA-73 to OA-74.
