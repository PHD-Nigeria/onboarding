# PHD Installer 3.0: Security Architecture

> **Design Review Remediation (2026-11-23):** Internal-CA wording removed from section 6 and threat text; threats T22 to T27 added (section 10). Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY, PROPOSED.** Nothing here is implemented. No security shortcut is taken to satisfy the zero-cost rule; where zero cost cannot deliver a control, that is stated in section 9.

**Amendment A2 (2026-11-22, overriding):** `PHD-Installer.exe` is a genuine native Windows application and the only primary downloadable product; the portal gives access to that real executable, never a generated script; PowerShell is internal-only; the helper may be a separate signed executable behind the one window; the Phase 2B `.cmd` generator is legacy and not presented as 3.0. Zero cost unchanged. See `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md`.

**Amendment A2, decision resolution (2026-11-22):** decisions 22 to 25 are recorded as provisional direction (Microsoft 365 for the executable, Netlify for the portal only; legacy generator kept in the repository only; signed data-only catalogue updates by HTTPS and import; separate catalogue and release signing identities). See `PHD-3.0-RELEASE-ARCHITECTURE.md` and `PHD-3.0-DECISION-REGISTER.md`. Threats T18 to T21 are new.

**Final readiness review (2026-11-22):** the hash on a download page is **informational only**; trust comes from a signed release manifest verified independently (IT Verification Record). Decision 26 is resolved as a **protected-location rule**. Decision 27 is resolved as a **policy** (no security setting weakened, no public-trust claim). Catalogue rollback has no override. See `PHD-3.0-FINAL-DESIGN-READINESS.md`.

## 1. Assets and principals

| Asset | Why it matters |
|---|---|
| Catalogue and profiles | They decide what may be installed on staff machines |
| Catalogue signing key | Compromise lets an attacker approve anything |
| Elevated helper and its host process | Runs with administrator rights |
| ADMIN credentials | Typed only into the Windows UAC dialog; the app never sees them |
| Logs and reports | Contain computer names, user names, paths |
| Installed applications | Machine-wide software on staff laptops |

| Principal | Trust |
|---|---|
| IT administrator (approver) | Sole authority to approve applications; holds the signing key custody |
| Technician (TECH, standard user) | Operates the tool; can request only approved installs; cannot see full logs |
| ADMIN account | Supplies elevation through UAC; its credentials are never handled by the app |
| Portal and its host | Distributes static files; **not trusted** with authority |

## 2. Principles

1. The signed catalogue is the sole authority; everything else is a request.
2. The helper never trusts the UI, the portal, the pipe peer, command-line text or any file in a user-writable folder.
3. Every privileged operation is derived from catalogue values and validated by lookup, never by string assembly.
4. No private key is ever online, in the browser, in the repository or on Netlify.
5. Fail closed: an invalid, expired or lower-sequence bundle blocks the run. There is no override switch in a production build.
6. Logs and reports expose the minimum to the minimum audience.

## 3. Threat model

| # | Threat | Attack | Controls | Residual risk |
|---|---|---|---|---|
| T1 | **Malicious catalogue change** | Attacker edits the catalogue in the repo, on Netlify, or in transit to add or alter an app | Detached ECDSA P-256 signature over the exact bundle bytes, verified by the app **and** the helper with a pinned public key; unsigned or invalid bundles refused; reviewed commits; two-person rule for signing | A compromised signing key (T11-style) defeats it. Key custody is software-based at zero cost |
| T2 | **Installer substitution** | Replace the app or helper executable with a malicious one | Distribution from an IT-controlled channel; published SHA-256 of each release, checked out of band; a signed build whose publisher is pinned in the helper's launcher check; on managed machines, publisher or hash rules (AppLocker/WDAC) | Public trust is not available at zero cost. A swapped file before first run is detectable only by the hash check a human performs |
| T3 | **Package tampering** | Tamper with what WinGet or ODT downloads | WinGet verifies manifest hashes; ODT is fetched through WinGet from the approved package; independent post-install verification; approval review per app; for any future vendor installer: SHA-256 and publisher signature checked on a held-open handle | A compromised upstream manifest with a consistent hash is outside our control; mitigated by review and the optional installed-publisher check |
| T4 | **Privilege escalation** | Use the helper to run arbitrary code as ADMIN | Helper accepts only a schema-limited request of approved IDs; no paths, commands, URLs or free text; every command and argument comes from the signed catalogue; pipe ACL plus client identity check; helper checks it is elevated and its own integrity; protected run folder | A malicious UI or malware running as TECH can still request approved installs (accepted: idempotent, approved-only) |
| T5 | **Unauthorised application installation** | Install something not approved, or AnyDesk outside IT Support | Approval flag, lifecycle state and profile eligibility are all checked inside the helper against the signed bundle; the portal is not consulted | An approved but wrong choice by an authorised technician is a process matter |
| T6 | **TECH/ADMIN context confusion** | Wrong account labelled or authorised; per-user registrations mistaken for machine-wide | Original user taken from the **pipe client identity**, elevated user from the helper's own token, never from arguments; modes `direct-admin`, `same-account-elevation`, `different-account-elevation`, `unknown-context` as in Phase 2B; machine-wide verification only (per-user installs do not count) | Needs RD-03/RD-07 evidence |
| T7 | **WinGet registration problems** | WinGet absent or not registered for ADMIN; wrong WinGet used | Candidate discovery in the elevated context, first one that runs wins, else apps are *Skipped (retryable)* with a remedy; the tool never installs WinGet itself; never assumes TECH's WinGet is ADMIN's | If no route works, installs stop; remedies listed in the elevation design |
| T8 | **Log disclosure** | A standard user reads full logs, or a sanitised report leaks identity | Phase 2B ACL model (admin-only logs), sanitised summary with allow-listed keys, read-back ACL verification, reparse-point and owner checks, no sensitive data in messages | ACL behaviour unverified on Windows (RD-07, RD-59) |
| T9 | **Replay** | Reuse an old bundle or request to force an outdated catalogue or app set | Bundle `sequence` must be at least the highest seen (stored in protected state); expiry; request carries bundle hash and sequence; requests carry no authority beyond the approved set | On a freshly imaged machine there is no stored highest sequence; expiry bounds the window. A truly single-use request across devices needs a backend (not provided) |
| T10 | **Manifest expiry** | Use a stale bundle to install a withdrawn app | `expiresAt` in the signed bundle (proposed 30 days), checked at app and helper; expired bundle blocks; the clock is the laptop clock | A user with admin rights can change the clock; hygiene control, not a boundary |
| T11 | **Time-of-check/time-of-use** | Swap a file between verification and execution | Protected run folder; held-open non-shareable handle during hash, signature check and launch; verify bundle bytes once in memory and pass the parsed object; helper image is in a location TECH cannot write where possible | Where the app is run from a user-writable folder, a malicious TECH could swap the helper between UAC start and elevation (section 5) |
| T12 | **Unauthorised updates** | Silent self-update or upgrade of installed apps pulls in unapproved code | The app has **no self-update**; new versions are distributed by IT; apps are never upgraded by default (D5); an approved version field controls what may be installed | Version policy choice (pinned versus minimum) is a decision |
| T13 | **Compromised signing key** | Attacker signs a hostile bundle | Offline key, encrypted at rest, two-person custody, audit record of each signing, 30-day expiry, key IDs and revocation by shipping a new app release with a new pin | Software key is weaker than hardware custody; files already distributed stay valid until expiry |
| T14 | **Compromised portal or GitHub** | Alter static files, request builder or page | Cannot produce a valid signature; bundle, not portal, is authority; branch protection and reviews; private repository | Portal can show misleading information; users must trust the app's own verification screen |
| T15 | **Dashboard misinformation** | A process running as TECH connects to the pipe first or injects events so the dashboard shows false success | Pipe DACL and client identity check; one client; the UI validates every event against the schema; the **admin log and sanitised summary written by the helper are the record of truth** and the final screen cross-checks against them, flagging any discrepancy | A malicious TECH process can still mislead the on-screen display until the cross-check |
| T16 | **Event flooding or oversized messages** | Exhaust the UI or helper | Size and rate caps both ways; bounded queues; helper ignores anything beyond the two permitted UI messages | Denial of the display only; installs are unaffected |
| T17 | **Portal serves a malicious executable** | Attacker with Netlify or hosting access replaces `PHD-Installer.exe` or the page | A hash on the page is **informational only**; the authority is the **signed release manifest, independently verified** by the Release Verifier, whose **IT Verification Record** (hash, signer thumbprint, version) reaches technicians through a channel independent of the portal and the library (release architecture 3); the executable on first run in a managed environment is subject to publisher or hash rules; hosting location may be an IT-controlled store rather than the portal; Netlify 2FA, deploys from the protected branch | A technician who skips the hash check on an unsigned (not publicly trusted) executable can be fooled. Zero cost cannot provide public trust |
| T18 | **Executable or embedded helper replaced or tampered before or during elevation** | Swap in a user-writable folder; planted DLL; copy-then-launch race; replay of an old vulnerable exe | One exe, two modes (no extraction); hash and Authenticode checks; write-denied open handle if a separate helper is used; restricted DLL search; `minAppVersion` and `revoked` for old builds (release architecture 6, 8) | For standard users, substitution is **prevented** by the protected-location rule (decision 26): provisioning is refused from a user-writable folder. Residual: a local administrator can still replace the file; IT placement must itself be verified against the IT Verification Record |
| T19 | **Release rollback or manifest replay** | Old release or old manifest presented as current | Monotonic `sequence`, `revoked`, IT archive, signed `purpose` (release architecture 8) | State reset on a re-imaged machine returns to the embedded floor |
| T20 | **Microsoft 365 release library mis-shared or compromised** | "Anyone" link left on; wrong write permissions | Dedicated library, release-manager-only writes, tenant sharing review (gates V-M1, V-M2, V-M8); the hash in the signed manifest does not depend on the library | A compromised release manager account can upload a file; the signed hash still exposes a mismatch if the offline signer is not also compromised |
| T21 | **Key confusion** between catalogue and release signatures | Catalogue signature replayed as a release manifest or the reverse | Separate keys, distinct `keyId` prefixes, signed `purpose` | None new |

## 4. Signed catalogue and manifest design (summary; formats in the schemas document)

- The bundle is one JSON file (`catalogue-bundle.json`) with a detached signature file. The signature is over the **exact bytes** of the file, so no canonicalisation ambiguity exists.
- ECDSA P-256 with SHA-256, using .NET's built-in cryptography (no package dependency, no cost). Up to two pinned public keys in the app and helper (current and next); each signature names a `keyId`.
- The bundle carries `schemaVersion`, `bundleVersion`, `sequence` (monotonic integer), `issuedAt`, `expiresAt`, the catalogue, the profiles and policy values.
- **Two signing identities (decision 25):** catalogue key (`phd-catalogue-key-N`, `purpose: phd-catalogue-bundle`) and release-manifest key (`phd-release-key-N`, `purpose: phd-release-manifest`). A verifier refuses a file whose signed `purpose` or `keyId` prefix does not match its role. Private keys stay offline and outside the repository, portal, Microsoft 365 and application. Full detail: `PHD-3.0-RELEASE-ARCHITECTURE.md` sections 4 and 5.
- The provisioning **request** (technician, device label, profile, selected IDs, bundle hash and sequence) is a record for audit and for the helper to validate. It is not an authorisation. Authority comes only from the signed bundle.

## 5. TECH/ADMIN trust boundary and the launch problem

> **PROPOSED — AWAITING OWNER DECISION (technical validation T-8). Not adopted. Design only; nothing executed, signed or tested. OA-72 remains OPEN; Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-15.)
> Proposed replacement for control 3: "A running helper cannot establish its own integrity. Any runtime comparison is defence in depth against a release manifest signed by K-REL and supplied as data; feasibility requires technical validation. The catalogue key never authorises an executable hash." The current wording ("image hash against the signed bundle's expected hash") stands until the Owner decides.

When the technician starts the helper through UAC, Windows launches whatever file is at the helper path. If that file sits in a folder TECH can write, a malicious TECH could replace it between the click and the elevation and receive code execution as ADMIN. This matters only if the person who types the ADMIN credentials is not the person who controls the file (if the technician knows the ADMIN password anyway, no new power is gained).

Controls, in order of preference (none needs money):
1. Run from read-only or IT-controlled media or a protected path where TECH cannot modify the files.
2. Sign the helper and pin the publisher; the UAC prompt then names the publisher for machines that trust PHD's certificate (managed machines). On an unenrolled laptop it shows "unknown publisher"; the technician is trained to confirm the release hash instead.
3. Helper self-checks (image hash against the signed bundle's expected hash for the release) as a **defence in depth only**: by the time the helper checks itself it is already running, so this detects tampering but cannot prevent a swapped file from executing.

This is a **documented limitation**, not a solved problem, at zero cost. With a single `PHD-Installer.exe` the helper is the same file as the UI, so the same limits apply, and the single-file self-extraction question (open issue in the technical design) must be checked for the same reason: an elevated process must never load files a standard user can modify.

## 6. Zero-cost signing: development, test, and the limit of production trust

| Item | Approach | Limit |
|---|---|---|
| Development builds | Unsigned, marked `unsigned-development` everywhere | Isolated test machines only (M1c) |
| Isolated test and managed fleet | **Self-signed code-signing certificate (S1)** created with built-in Windows or .NET tooling at zero cost; its thumbprint is held by the Release Verifier and recorded in the Key Ceremony Record and release manifest, never trusted because it is shipped with the file. **No PHD internal CA is evidenced** (see `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`). Adding it to Trusted Publishers is a Windows trust change that needs separate owner approval (decision 27) and a management mechanism that has not been evidenced | **Not publicly trusted.** SmartScreen warnings and "unknown publisher" remain on unmanaged machines. **Windows 11 Smart App Control may block it entirely** (to be tested on a clean image) |
| Catalogue signing | ECDSA key independent of the Authenticode certificate and of the release-manifest key | Software key |
| Release-manifest signing | Separate ECDSA key (`phd-release-key-N`), offline | Software key; verifies the hash of the executable, not publisher trust |
| Public trust | **Not available at zero cost.** Free signing offered by SignPath Foundation is limited to open-source projects with an OSI licence and no proprietary components (verified on its terms page), so it does not fit a private internal tool | Accepted limitation; document, do not hide |

**Key protection without paying:** generate the key on an offline Windows machine; store it as a password-protected key file on encrypted removable storage (BitLocker To Go if the edition supports it, else another strong free encryption); two custodians (IT head and a named deputy), sealed copy of the passphrase; sign only on the offline machine; keep an append-only signing record (date, who, bundle hash, sequence). If PHD **already owns** a hardware token that can store a non-exportable key, use it. **Do not buy one.** The browser and repository never receive the key.

## 7. Logging and privacy

Phase 2B's four-folder model carries over. Because logs include personal data (names, device identifiers), the DPO should confirm retention and who may read them. The portal never receives logs.

## 8. Security testing (design)

Hostile inputs for pipe messages and bundle files (oversize, unknown fields, wrong types, injection strings, path characters); signature tamper, wrong key, expired, lower sequence; ACL read-back; reparse-point and owner checks; two concurrent runs; helper started without elevation; UI client identity mismatch; declined UAC. See the acceptance test plan.

## 9. What cannot be delivered securely at zero cost

1. **Publicly trusted publisher identity** (no SmartScreen or Smart App Control reputation).
2. **Hardware-protected signing key**, unless PHD already owns suitable hardware.
3. **Automatic central audit collection and real-time dashboards** (needs a backend that holds personal data, authentication and uptime).
4. **Portal login and per-user access control** on the free hosting tier (not verified as available; assume not).
5. **Cross-device single-use request tracking.**
6. **A safe launch from a user-writable folder** is not possible at zero cost; the design refuses to provision from there (decision 26) rather than relying on detection.

7. **Windows publisher trust for the executable:** Smart App Control and SmartScreen treat a self-signed certificate as untrusted (SmartScreen table verified; Smart App Control's treatment of a self-signed certificate is not stated by Microsoft's page and must be tested).
8. **Login-protected download on the free portal:** the executable is therefore kept in Microsoft 365, not on Netlify.

Each is documented with the free alternative used and its limitation; none is replaced by a weaker silent shortcut.

## 9A. Threats proposed by OA-72 Rev 4 (not adopted)

> **PARTLY OWNER-APPROVED 2026-12-02 (RES-8, RES-10); the RES-4, RES-9 and RES-10 portions still await an Owner choice. Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-04, CH-06.)

| ID | Threat | Proposed mitigation | Tests |
|---|---|---|---|
| T28 (proposed) | The record's hash and size come from a single person or from the package, so a change outside the signed bytes passes | Witnessed Signing Log as the source of H and S; Step 5 three-way comparison | AT-O12, AT-O13 |
| T29 (proposed) | What was signed is not what the source should produce (change before signing) | Owner Signing Request; candidate independent rebuild or review (RES-10); stated limit | AT-O13 |

## 10. Threats added by the design review remediation (2026-11-23)

| ID | Threat | Design response | Tests |
|---|---|---|---|
| T22 | Reviewers or the owner rely on a PHD internal CA that is not evidenced | Five-mechanism taxonomy; wording withdrawn | AT-K1 |
| T23 | A development or test key or certificate becomes a production trust anchor | Key classes, key identifiers, build-flavour trust lists, `channel` rules | AT-K4, AT-K5 |
| T24 | Verifier trusts a public key or hash delivered with the executable | Pre-established anchors; separate-channel record | AT-O3, AT-O5 |
| T25 | An unverified file is placed in the protected folder | PASS record gate; post-copy re-check; role separation | AT-O10, AT-P2 |
| T26 | Crash or restart leads to a silent repeat installation | Write-ahead journal; no auto-resume; fresh state check | AT-R12, AT-R13 |
| T27 | Exit code 0 is reported as a successful installation | Independent verification; nine facts | AT-V1 to AT-V4 |

Section 6 of this document is read together with `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`, which prevails on signing terms.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Internal-CA wording removed from section 6 and threat text; threats T22 to T27 added (section 10). |
