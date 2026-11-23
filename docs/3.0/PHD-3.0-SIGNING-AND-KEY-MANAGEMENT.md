# PHD Installer 3.0 — Signing, Certificate and Key Management Design

**Status:** Design only. Proposed. Nothing in this document is approved, generated, created, signed or tested.
**Branch:** `design/phd-installer-3.0` · **Added by:** Design Review Remediation (2026-11-23), Findings 1 and 4.
**Authority:** This document is the single reference for signing terminology. Where any other 3.0 document uses a signing or certificate term differently, this document wins and the other document is corrected (see the Final Design Consistency Report).

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. Replaces the loose phrases "self-signed or internal certificate", "PHD internal CA" and "internal certificate" used in earlier 3.0 documents. |

---

## 1. Is a PHD internal CA evidenced?

**No.** A search of every Phase 2B and 3.0 document found:

| Where the term appears | What it actually is |
|---|---|
| `docs/DESIGN-DECISIONS-FOR-APPROVAL.md` (M1b) | A *possible option* ("an internal CA or self-signed certificate works only if the signer's thumbprint is trusted"). Not a statement that one exists. |
| 3.0 documents (security architecture, release architecture, zero-cost register, readiness review, roadmap, elevation design, approval register) | Wording "self-signed or PHD internal CA/certificate" carried over from that option. **No document names a CA, a CA host, an Active Directory Certificate Services role, a certificate template, a CRL/OCSP location or an administrator of such a service.** |

**Conclusion recorded by this design:** no PHD internal certificate authority is evidenced. The design therefore **does not assume one exists** and no document may imply one. The phrase "PHD internal CA" is withdrawn. If PHD in fact operates an enterprise CA (for example Active Directory Certificate Services), that is a **new fact the owner must supply** with evidence (CA name, template, who administers it, whether employee laptops already trust its root). Until then, the enterprise-issued option below is **"not evidenced; conditional"**.

---

## 2. The five mechanisms (never interchangeable)

Two of the five are Windows code-signing certificates for the executable (the third is a variant). Two are application-level signing keys that Windows does not know about at all.

| # | Mechanism | What it signs | Who verifies it | Zero cost? | Status in this design |
|---|---|---|---|---|---|
| **S1** | **Self-signed code-signing certificate** | `PHD-Installer.exe` (Authenticode) | Windows (SmartScreen, Smart App Control, `Get-AuthenticodeSignature`), only if the thumbprint is trusted on that machine | Yes (built-in Windows or .NET tooling) | **Proposed baseline for test builds and, if the owner approves, production.** Not approved. |
| **S2** | **Enterprise-issued code-signing certificate** (issued by a CA that PHD itself operates) | `PHD-Installer.exe` | Windows, on machines that trust that CA's root | Only if PHD **already** operates the CA and its licences | **Not evidenced. Conditional.** Not part of the baseline until the owner supplies evidence. |
| **S3** | **Publicly trusted Authenticode certificate** (issued by a public CA) | `PHD-Installer.exe` | Windows, on any machine, without extra configuration | **No** (certificates are sold by public CAs) | **Outside the zero-cost baseline.** Requires separate owner authorisation to spend. Not authorised. (Phase 2B decision M1b remains subject to zero cost.) |
| **S4** | **Catalogue signing key** (ECDSA P-256, `keyId` prefix `phd-catalogue-key-N`) | The signed application catalogue (data only) | The installer's catalogue verifier, against an embedded public key | Yes | Proposed. No key exists. |
| **S5** | **Release-manifest signing key** (ECDSA P-256, `keyId` prefix `phd-release-key-N`) | The release manifest (version, SHA-256, size, expiry, signer thumbprint) | The independent Release Verifier, against a public key it already holds | Yes | Proposed. No key exists. |

### 2.1 What each provides and does not provide

| | Provides | Does **not** provide |
|---|---|---|
| **S1 self-signed** | Tamper evidence for the exe **after** a verifier has an out-of-band record of the expected thumbprint. A stable thumbprint to pin. Authenticode structure so `Get-AuthenticodeSignature` can report signer and status. | **Public publisher trust.** SmartScreen and Smart App Control do not treat a self-signed certificate as trusted (SmartScreen: verified; SAC: not stated by Microsoft; **requires technical validation**, test series A and B). Any proof of *who* PHD is to a stranger. A certificate chain Windows already trusts (an "untrusted root" status is the expected state). Revocation that Windows enforces. A trusted timestamp (no paid timestamping; see 5.3). |
| **S2 enterprise** | Trust on machines that already trust the issuing CA; central issuance and revocation **if** the CA runs those services. | Trust on machines outside that CA's reach. Public publisher trust. Anything at all unless the CA exists. |
| **S3 public** | Windows publisher trust without per-machine configuration; possible SmartScreen reputation over time (**reputation is not guaranteed by any certificate type**; requires technical validation). | Zero cost. Immunity from SmartScreen warnings on a new file. Any benefit for catalogue or manifest verification (Windows does not check S4/S5). |
| **S4 catalogue key** | Authenticity and integrity of catalogue **data** (signature, signed `purpose`, schema, expiry, sequence, `minAppVersion`). | Authenticity of the executable. Authority to change the app. Any Windows trust. |
| **S5 release-manifest key** | Authenticity and integrity of the **release record** against which the verifier compares the exe's SHA-256, size, version, expiry and signer thumbprint. | Windows trust. Protection if the verifier trusts a key delivered with the file (it must not; see offline procedure). Protection against a compromised custodian. |

**Rules (R-SIGN):**
0. **Validity, identity and trust are three separate findings** (procedure Step 6): (a) the signature is cryptographically valid and the signed content is unmodified, (b) the signer thumbprint equals the independently established C-AUTH thumbprint, (c) the chain is trusted or not. An untrusted chain does not invalidate a valid S1 signature, but is never proof of validity; a matching thumbprint never proves signature integrity.
1. **Self-signing never establishes public Windows publisher trust.** No window, page or document may say "trusted", "verified publisher", "safe" or "publicly signed" for an S1 build.
2. **S4, S5 and the Authenticode certificate are separate trust anchors.** A signature by one is never accepted as a signature by another. Catalogue verification must reject a signature whose signed `purpose` or `keyId` prefix is not catalogue; the release verifier must reject anything not signed by an S5 key.
3. **No paid certificate is assumed.** S3 is described only so the owner can see the option and its cost implication; it is outside the baseline.
4. **An Authenticode signature is not the authority for release approval.** The authority is the **signed release manifest verified independently (S5)** plus the IT Verification Record. The Authenticode signature adds a second, local check (signer identity and thumbprint) and Windows-level behaviour.
5. **Terms to use in every document:** "self-signed code-signing certificate", "enterprise-issued code-signing certificate", "publicly trusted Authenticode certificate", "catalogue signing key", "release-manifest signing key". The unqualified words "internal certificate" and "internal CA" are not used.

### 2.2 Evidence status of the Windows behaviour of S1

| Question | State |
|---|---|
| SmartScreen treats unsigned and self-signed files as unrecognised | Vendor-documented (verified in an earlier segment). |
| How Smart App Control treats a self-signed Authenticode signature | **Not stated by Microsoft's page. Requires technical validation** (Windows series A). |
| Whether adding the S1 thumbprint to Trusted Publishers changes SAC/SmartScreen outcomes | **Requires technical validation.** Also a Windows trust-policy change: **owner approval required (decision 27); not approved.** |
| Whether a self-signed exe can run on a SAC-enforced machine at all | **Unknown. NOT RUN.** "Blocked" is a valid and acceptable result; the design must then be revised, not the machine weakened. |

---

## 3. Key classes and their separation

| Class | Purpose | Algorithm (proposed) | May ever protect production? | `keyId` / label rule |
|---|---|---|---|---|
| **K-DEV** Development/test keys (catalogue and release) | Unit tests, Phase 0 rehearsal, CI-free local checks | ECDSA P-256 | **Never** | `phd-dev-*` / `phd-test-*` only |
| **K-CAT** Production catalogue signing key | Sign production catalogues | ECDSA P-256 | Yes, if approved | `phd-catalogue-key-N` |
| **K-REL** Production release-manifest signing key | Sign release manifests | ECDSA P-256 | Yes, if approved | `phd-release-key-N` |
| **C-AUTH** Windows code-signing certificate (S1, S2 or S3) | Authenticode on the exe | RSA or ECDSA, per Windows tooling (**requires technical validation**) | Yes, if approved | Subject/thumbprint recorded in the release manifest |

No K-CAT, K-REL or C-AUTH exists today. **No production key or certificate may be generated by this documentation exercise, and none has been.**

### 3.1 How test keys are prevented from becoming production trust anchors

1. **Different identifiers.** Test keys use the prefixes `phd-dev-` / `phd-test-`. The production verifier accepts only `phd-catalogue-key-N` and `phd-release-key-N`; any other `keyId` is rejected.
2. **Embedded trust list is build-flavoured.** A *development build* embeds only K-DEV public keys and shows a permanent **"DEVELOPMENT BUILD — not for provisioning"** banner; a *production build* embeds only production public keys. The two lists are never merged in one build. A production build that contains a K-DEV public key fails the release checklist.
3. **Manifest `channel` field.** The release manifest states `unsigned-development`, `test` or `production`. The Release Verifier refuses `production` on any manifest signed by a K-DEV key, and the exe refuses to provision (UI mode) when its own build flavour and the manifest channel disagree.
4. **Separate machines and media.** K-DEV never touches the offline signing machine; K-REL/K-CAT never touch a development machine.
5. **Public keys enter the build only through a recorded key ceremony** (section 5): the fingerprint of every embedded public key is written in the Key Ceremony Record, and the build checklist compares them.
6. **Test certificates are never installed into Trusted Publishers or Trusted Root on any machine except the isolated Phase 0 test machine**, and only after separate approval (decision 27). They are removed at test end.
7. **Pre-commit/CI-free check:** the repository carries a documented rule and a check (to be built only after authorisation) that rejects `*.pfx`, `*.p12`, `*.pem` private keys, `*.key`, `*.snk`, `*.pvk` and strings beginning `-----BEGIN PRIVATE KEY` or `-----BEGIN EC PRIVATE KEY`. **This check does not exist yet** and must be validated (AT-K3).

---

## 4. Lifecycle for K-CAT, K-REL and C-AUTH (all proposed)

Roles used (named by the owner; **none are named today**): **Key Custodian A**, **Key Custodian B** (two different people), **Release Preparer**, **Signer**, **Independent Release Verifier**, **Owner (Approver)**, **Independent Reviewer**.

| Stage | K-CAT / K-REL (software ECDSA keys) | C-AUTH (self-signed, S1) |
|---|---|---|
| **Generation** | Only at a documented **key ceremony**, on an **offline, non-networked, freshly prepared machine** at zero cost (built-in .NET/Windows cryptography; tool choice requires technical validation). Two custodians present; the Independent Reviewer observes and signs the Key Ceremony Record. **Not performed. Not authorised.** | Same ceremony, same machine, same people. Built-in Windows or .NET tooling. Certificate subject text and validity are an owner decision (OD-29). |
| **Custody** | Private key held by Custodian A (K-REL) and Custodian B (K-CAT): **no one person holds both.** Neither custodian is the Release Preparer. | Held by the Signer role (not the Release Preparer, not the Verifier). |
| **Storage** | Encrypted (password-protected key file or Windows-protected store) on offline media kept in a **locked location**; passphrase **not stored with the media**. **No private key on a networked machine, in Git, in Netlify, in Microsoft 365, in e-mail or in chat.** | Same. Exported certificate *without* private key is the only artefact that leaves the offline machine. |
| **Access** | Use requires the custodian physically present with the passphrase and the Owner-approved signing request. Each use is logged (date, what was signed, hash, custodian, witness). | Same. |
| **Backup and recovery** | One encrypted backup on separate offline media in a **different physical location**, with a second passphrase holder. Recovery is a witnessed procedure recorded like generation. **If both copies are lost, the key is treated as destroyed:** rotate (below); old releases signed by it remain verifiable by the old public key but no new release can be signed. | Same. |
| **Rotation** | Planned at a lifetime to be set by the owner (**OD-29; recommendation only, not approved**) and on any suspicion of exposure. New key = new `keyId` suffix; an **overlap catalogue/release** is signed by the old key announcing the new key; the verifier is updated through a **new, approved release** of the exe (embedded keys), not through catalogue data. | New certificate, new thumbprint; the next release manifest records it; the old thumbprint is retired. |
| **Revocation** | Catalogue: a catalogue `revoked` list and sequence floor (already designed). Release: the verifier holds a **signed or owner-recorded revocation list** of `keyId`s, thumbprints and release versions (held on the verifier machine; update channel is a human one). Revocation is **never silent**. | Retired thumbprint added to the verifier's revocation list; Windows revocation checking is **not** relied on (a self-signed certificate has no CRL). |
| **Separation of duties** | Custodian ≠ Preparer ≠ Verifier. Signer ≠ Verifier. The Owner approves a release for signing but never holds the key. The Independent Reviewer observes ceremonies. One person cannot create, sign **and** verify a release. | Same. |
| **Disposal** | Witnessed destruction of media; recorded. | Same. |

**Honest limits.** With only software keys and two people, a custodian who colludes with the preparer can sign a malicious release; the design reduces but does not remove that risk. A re-imaged technician laptop returns to the embedded catalogue floor. Zero cost cannot give public publisher trust.

---

## 5. Key ceremony and record (template only — blank)

A **Key Ceremony Record** is created at each ceremony. The template below is **blank**; **no fingerprint, certificate or signature is invented here.**

| Field | Value |
|---|---|
| Ceremony date/time | *(not performed)* |
| Purpose (K-CAT / K-REL / C-AUTH / rehearsal with K-DEV) | |
| Machine identity and preparation evidence | |
| Custodian A / Custodian B (names, signatures) | |
| Independent Reviewer (name, signature) | |
| Public key file name | |
| **SHA-256 fingerprint of the public key** | *(to be computed at the ceremony; not invented)* |
| `keyId` | |
| Certificate thumbprint (C-AUTH only) | *(to be recorded; not invented)* |
| Validity / expiry | |
| Backup media IDs and locations | |
| Owner acknowledgement | |

### 5.1 How verifiers get the public key authenticated

The fingerprint in the Key Ceremony Record is the trust anchor. It reaches each verifier **in person or by another channel independent of the release package, the portal and the library** (for example, printed and signed, handed over by the Owner). The verifier **computes the fingerprint of any public key file itself and compares it to the record**. A public key shipped beside an exe is **never** trusted on its own (offline procedure, Step 4).

### 5.2 Never in Git

Private keys, `.pfx`/`.p12`, passphrases, ceremony media and any production credential are **never committed**. The repository holds only: public key files **after** ceremony (optional), blank templates, and the documented fingerprints (public information). This design commit contains **no key material of any kind**.

### 5.3 Timestamping

No paid timestamping service is used. Without a trusted timestamp, an Authenticode signature is treated as **invalid after the certificate expires** by some checks; therefore the release manifest carries its own `expiry`, and certificate lifetime must outlast the supported release period (OD-29; **requires technical validation**). A free public timestamp authority, if one is considered, is an owner decision and is **not assumed**.

---

## 6. Cross-references

Release chain: `PHD-3.0-RELEASE-ARCHITECTURE.md` · Offline verification: `PHD-3.0-OFFLINE-RELEASE-VERIFICATION-PROCEDURE.md` · Threats T17–T21: `PHD-3.0-SECURITY-ARCHITECTURE.md` · Decisions: ADR-3-36 to ADR-3-38 · Tests: AT-K1 to AT-K8 · Risks: RK-01 to RK-04 · Approvals: OA-69 to OA-72.
| 2 | 2026-11-23 | Final Authenticode verification correction: Step 6 now separates cryptographic signature validity from chain trust and signer identity (see procedure Step 6, AT-O6, AT-O11, RK-29). |
