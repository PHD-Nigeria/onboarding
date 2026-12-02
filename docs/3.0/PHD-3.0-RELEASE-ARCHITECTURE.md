# PHD Installer 3.0: Release Architecture

> **Design Review Remediation (2026-11-23):** Signing wording corrected; section 13 pointers added. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY, PROPOSED.** Nothing here is implemented, uploaded, published, deployed or purchased. "Verified" means I read the vendor page on 2026-11-22; "Not verified" means the vendor page I read did not say, or I am relying on general knowledge, and PHD IT must confirm it in PHD's own tenant or on a Windows test machine.

**Amendment A2, decision resolution (2026-11-22):** this document implements your provisional direction on decisions 22 to 25 and the six mandatory reviews. It sits beside `PHD-3.0-SYSTEM-ARCHITECTURE.md` (2B), `PHD-3.0-SECURITY-ARCHITECTURE.md` and `PHD-3.0-DECISION-REGISTER.md`.

## 1. The release chain at a glance

| Step | What happens | Where | Trust it provides |
|---|---|---|---|
| 1 | Build `PHD-Installer.exe` (development builds unsigned) | IT build machine | none yet |
| 2 | Sign the exe (Authenticode with a self-signed code-signing certificate, S1; no paid certificate) | Offline signing machine | Integrity; **no public publisher trust** |
| 3 | Write the **release manifest** (version, SHA-256, size, minimum catalogue sequence, revoked versions) and sign it with the **release key** | Offline signing machine | Authenticity of the hash |
| 4 | Upload the exe to the **release library** in PHD's existing Microsoft 365 storage (write access: release managers only) | Microsoft 365 | Access control by PHD sign-in |
| 5 | Publish the signed release manifest and the portal pages | Netlify (static, tiny) | Convenience; not a trust anchor |
| 6 | Sign and publish **catalogue bundles** with the **catalogue key** (data only) | Offline signing machine, then portal static files | Authenticity of catalogue data |
| 7 | The file is obtained (portal link, Microsoft 365 sign-in), compared with the **IT Verification Record**, and placed in the protected folder (decision 26) | ADMIN credential holder or imaging | Download integrity and authenticity |

No private key is in the repository, the portal, Microsoft 365 or the application.

## 2. Decision 22: executable hosting (provisional direction, recorded)

**Direction recorded:** Netlify hosts the static portal and download page; the executable itself is distributed from existing PHD Microsoft 365 storage, **provided verification gates V-M1 to V-M8 below pass**. If any gate fails the direction is not adopted and the owner chooses again; nothing assumes it works.

### 2.1 Comparison (free-tier facts as read on 2026-11-22)

| Aspect | Microsoft 365 storage (existing) | Netlify binary hosting (Free plan) | GitHub Releases (existing account) |
|---|---|---|---|
| Extra cost | 0: existing licences. Storage is 1 TB base plus 10 GB per licence for most plans; the exe is tiny against that (**verified**) | 0, but credit-limited: 300 credits/month, 20 credits per GB of bandwidth, 15 per production deploy, no add-on credits on Free (**verified**) | 0 on the existing account; plan features **not verified** |
| Per-file limit | 250 GB per file upload (**verified**); irrelevant | **Not stated** on the pages I read; unconfirmed | Each release file must be under 2 GiB; up to 1,000 assets; no total release limit (**verified**) |
| Bandwidth limit | Microsoft documents no download throttle thresholds on the limits page (**verified that none are listed**); reliability must be tested | Counted in credits; **hard limit** | None stated on the releases page (**verified that none are stated**) |
| Access control | Sign-in with PHD accounts; sharing rules set by the tenant and the site; **the most restrictive of organisation and site settings applies**; "Anyone" links can be turned off (**verified**) | **Public to anyone who has the URL**; no free login assumed | Public repository: public to everyone. Private repository: needs GitHub accounts with read access (access wording **not verified** on the page I read) |
| What happens at the limit | Tenant over storage goes read-only (adds/edits blocked); not relevant at this size (**verified**) | **The whole site pauses**: visitors see "Site not available" and **new production deploys are refused** until the next billing cycle or an upgrade (**verified**) | Not applicable |
| Audit trail | Microsoft 365 audit and version history (availability depends on licence; **not verified**) | Request logs on the plan: **not verified** | Release history and download counts for public assets (**not verified**) |
| Exposes the binary publicly | No, if sharing is restricted | **Yes** | Yes if public; no if private |
| Fit with technician workflow | Needs a signed-in PHD account on the machine that downloads (see 2.3) | Frictionless | Needs a GitHub account if private |

**Result.** Microsoft 365 for the binary is the only option that keeps the installer off the public internet, adds no hosting cost and keeps the portal safe from bandwidth abuse. Its weak points are access friction and tenant policy, which only PHD IT can confirm (2.2, 2.3). Netlify binary hosting is kept as a documented **alternative only** (section 11). GitHub Releases is kept as a **second alternative**, usable only if the repository is private and PHD accepts a GitHub account for every technician, or the exe is intentionally public.

### 2.2 Verification gates for the Microsoft 365 direction (all by PHD IT, in PHD's tenant)

| Gate | What must be confirmed | Why it is not assumed |
|---|---|---|
| **V-M1** | Which sharing options the tenant and the chosen site allow: "Anyone", organisation-only, specific people. Organisation-level and site-level settings differ in effect; the most restrictive wins | The Microsoft page says external sharing is on by default at tenant level but that sites can restrict it, and it does not tell me PHD's settings |
| **V-M2** | A **dedicated release library** whose edit rights are limited to the release managers and read rights to the technician group (or a specific-people link) | Library permissions are PHD's to set |
| **V-M3** | **Technician sign-in works on the machine doing the download**, including any multi-factor prompt and any Conditional Access rule that blocks unmanaged or newly imaged devices | The pages I read do not cover Conditional Access; a freshly imaged laptop may fail a device-compliance rule |
| **V-M4** | An `.exe` can be uploaded and downloaded: no tenant policy blocks the type. The Microsoft limits article does not list `.exe` as blocked but says administrators can block file types | Tenant policy and security scanning are PHD's |
| **V-M5** | Download reliability: repeated test downloads from several networks (office, home, mobile) complete with the right hash; no unexpected interstitial page, preview-only mode or browser block | Microsoft documents no throttle thresholds, so only testing can show it |
| **V-M6** | File name and path rules: `PHD-Installer.exe` and the library path are valid and under 400 characters (**verified** limit) | Simple but checked |
| **V-M7** | Version history and recycle-bin behaviour: who can restore or delete; deleted files count toward storage until purged (**verified** for recycle bin) | Needed for rollback (section 10) |
| **V-M8** | The audit trail: who downloaded, who uploaded, who changed permissions, and how long it is kept | Depends on PHD's licence; **not verified** |

### 2.3 Technician access: honest consequences

- A technician must be able to sign in with a **PHD account** wherever they download. Three workable routes, in order of simplicity: (a) download on the technician's own managed device and carry the file on removable media to the new laptop (compared with the IT Verification Record there); (b) sign in on the new laptop during setup if policy allows; (c) IT places the file on the new laptop during imaging. Which routes the tenant allows is **gate V-M3**, not a design assumption.
- The portal page is public (decision 12): it shows the version, the SHA-256 (informational only, section 3) and the release notes, **never** the file. The link leads to a Microsoft sign-in. A visitor without a PHD account learns the version number and hash, nothing more.
- If the library link breaks or the account is locked, technicians cannot obtain the exe. The **fallback is IT handing over the file** from the release library. This single point of dependency is accepted and recorded.
- The link target is listed in the signed release manifest `locations` and is not secret; access control is Microsoft 365's.

## 3. Authenticity of the downloaded executable (review 2, revised in the final readiness review)

> **OWNER-APPROVED 2026-12-02 (RES-8). Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-04.)
> Proposed addition to layer 3: the IT Verification Record's content is bound to the Owner's pre-signing **Signing Request** and to the witnessed **Signing Log**. This is a human record, not a cryptographic control. The unsigned hash B cannot be compared with the signed file's hash H; see procedure 7.0.

**Rule R-HASH.** A hash shown on the download page, or anywhere delivered by the **same system as the file**, is **informational only and is never trusted by itself**. A hash becomes authoritative only when it comes from a **release manifest whose signature has been independently verified** against the pinned release public key, by a party or tool that does not depend on the download page or the library. If the portal and the library were both altered, an attacker could change the file **and** the displayed hash; only the signature (and a human channel) stands outside that.

| Layer | Checks | Defeats | Does not defeat |
|---|---|---|---|
| **1. TLS and Microsoft sign-in** | Connection to Microsoft 365 is encrypted; the library is PHD's | Network tampering; anonymous access | A compromised PHD account or library |
| **2. Signed release manifest, verified by the Release Verifier** | An IT role verifies the manifest signature with the pinned release key (offline verification step; designed, not built) and the file's SHA-256 against it, then issues the **IT Verification Record** | A swapped file; a swapped page; a replayed old manifest (`sequence`) | Compromise of the release key or of the Release Verifier |
| **3. IT Verification Record** (hash, size, version, signer thumbprint, date, verifier) | Delivered through an IT channel **independent of the portal and the library** (PHD's existing IT messaging or a signed IT notice); the person placing the file compares its SHA-256 and signer thumbprint with the record | Single-system compromise of portal or library | A fake IT notice (a human-channel risk; stated) |
| **4. Authenticode signature** (zero-cost certificate) | Windows' own Digital Signatures dialog shows the signer thumbprint; a `HashMismatch` status shows tampering after signing | Tampering after signing | Public trust: a self-signed certificate is not publicly trusted (section 4) |
| **5. Verify-release function inside a previously verified copy** | A trusted copy reads the signed manifest with the pinned release key and reports match or mismatch for another exe; never runs it | Unattended trust in a downloaded manifest | The **first** copy ever (there is nothing to verify it with: layers 2 to 4 cover it) |

**What the person placing the file does:** compare with the **IT Verification Record**, not with the portal page. If the record is missing or does not match, the file is not placed and not run; IT is told. The record is the human trust root, and the design says so plainly. **What the app shows:** never "verified publisher" or "trusted by Windows" while the certificate is self-signed; it shows "Signed by the PHD internal certificate (not publicly trusted)".

## 4. Signing identities (decision 25)

Three independent identities, never sharing a private key. The first two are the ones you named; the third is the Windows mechanism and is listed so nothing is ambiguous.

| Identity | Signs | Algorithm and form | Pinned where | Domain separation |
|---|---|---|---|---|
| **Catalogue signing identity** | Catalogue bundles | ECDSA P-256 / SHA-256, `keyId` `phd-catalogue-key-N`, .NET cryptography | Up to two public keys in the app and helper | Signed content includes `purpose: "phd-catalogue-bundle"` |
| **Release-manifest signing identity** | Release manifests | ECDSA P-256 / SHA-256, `keyId` `phd-release-key-N` | Up to two public keys in the app (for the verify function), in the verification procedure, never in the portal as authority | Signed content includes `purpose: "phd-release-manifest"` |
| **Authenticode code-signing certificate** | `PHD-Installer.exe` | X.509 certificate: **self-signed code-signing certificate (S1)** at zero cost. An enterprise-issued certificate (S2) is **not evidenced**; a publicly trusted certificate (S3) is **outside the zero-cost baseline** | Thumbprint published out of band; thumbprint also held in the release manifest | Windows mechanism; unrelated to the two ECDSA keys |

**Why the `purpose` field matters.** Both ECDSA schemes use the same algorithm. Without a signed `purpose`, a valid signature for a catalogue could be replayed as a release manifest or the reverse. The verifier rejects a file whose signed `purpose` or `keyId` prefix does not match the role. A catalogue key can therefore never authorise an executable hash, and a release key can never change what may be installed.

**Key handling (all zero cost):** private keys are generated and kept **offline**, **outside the repository, portal, Microsoft 365 and application**; two custodians (decision 8); encrypted removable storage (BitLocker To Go if the edition supports it, else another strong free encryption); signing only on the offline machine; append-only signing record; no key in Netlify settings, CI or any file in the repository. The existing key-ceremony proposal (`../SIGNING-ARCHITECTURE-PROPOSAL.md`) already follows these rules and is still **not** an authorisation to implement signing.

**Zero-cost development signing arrangement:**

| Stage | Authenticode | Manifest and catalogue signatures |
|---|---|---|
| Development | Unsigned, labelled `unsigned-development`; isolated test machines only | Test keys, clearly labelled, never reused in production |
| Controlled test (Windows 11 VM) | Self-signed certificate made with built-in Windows or .NET tooling, imported **only on the test machine** | Test keys |
| Production, if approved | Self-signed code-signing certificate (S1), if approved; **trust distribution to employee machines is an owner decision (decision 27), not approved** | Production keys under custody |

**Limitation, stated plainly.** A self-signed code-signing certificate is **not** trusted by Windows publishers' trust and gives no public publisher identity. Microsoft's SmartScreen table treats a self-signed file like an unsigned one: "Windows protected your PC" with a "Run anyway" step (**verified**). EV certificates no longer bypass SmartScreen either (**verified**), so even paid certificates would not remove the warning immediately, and a paid certificate is **not authorised** in any case.

## 5. Catalogue updates (decision 24)

Two routes feed the same verifier. Both carry **data only**.

| Route | How | Notes |
|---|---|---|
| **HTTPS retrieval** | The app makes a plain HTTPS GET to the portal's static bundle files (bundle and detached signature), with a short timeout; no identifier, token or device data is sent | Netlify logs the request address; the DPO should note it. Transport security is **not** the trust: authenticity comes only from the signature |
| **Manual import** | A technician or IT selects a signed bundle file and signature from disk | Works with no network; the same checks |

**Checks, in order, all mandatory:**
1. Signature valid under a pinned catalogue key; `purpose` is `phd-catalogue-bundle`; `keyId` known.
2. `schemaVersion` within the supported range; a higher major version is refused; unknown fields are refused.
3. `expiresAt` in the future (proposed 30 days; decision 9).
4. **Rollback protection, no override:** `sequence` is never lower than the highest stored. The high-water mark lives in the protected state folder (SYSTEM and Administrators) and in a registry value with the same ACL. The **floor** is the embedded bundle's sequence and the release's `minBundleSequence`, so no accepted bundle can ever be below it. **No switch, option or manual-import path accepts a lower sequence**, even with ADMIN rights and a valid signature. A standard user cannot lower the stored value. Residual, stated: a freshly re-imaged machine returns to the embedded floor and could accept a bundle between the floor and the latest, until it expires (30 days proposed); raising the embedded floor in every release and the short lifetime bound this.
5. Semantic rules (unique IDs, lifecycle, profiles, approved apps only).
6. **`minAppVersion`:** if the running executable is older than the bundle's `minAppVersion`, the app **blocks provisioning** and shows "Get the current PHD Installer from the portal". It never downloads or starts anything.

**Not allowed, by construction:** the catalogue mechanism cannot replace, patch, download, launch or schedule the executable. The bundle schema has no URL that the app fetches code from and no executable field; the app has no self-update. "Update the executable" means IT publishes a new release and technicians download it through the portal as before.

## 6. Helper tampering and replacement (review 3)

The security-critical fact: **the first elevated stage is the file the technician launched**, from wherever it sits. Everything after depends on that.

| Threat | Mechanism | Design response | Residual |
|---|---|---|---|
| H1 Exe replaced before launch (user-writable Downloads folder) | Malware or a hostile user swaps the file | Hash check (section 3); Authenticode; UAC shows the publisher name | Technician skips the check; with a self-signed certificate UAC cannot show a trusted publisher (**not verified, to test**) |
| H2 Helper extracted to a user-writable folder then elevated | Classic swap between check and use | **Baseline: no extraction.** The helper is a **mode of the same exe** (`--elevated-helper`). Windows keeps a running image locked, so it cannot be overwritten while it runs | Single-file self-contained WPF may extract native files at start-up (open issue AT-M17) |
| H3 Separate embedded helper copied to an admin-only folder | Copy under elevation | Allowed only if: the first stage (still the downloaded exe) copies to an admin-only folder, checks the SHA-256 recorded at build time and the Authenticode signature, opens the file with a **share mode that denies writes and keeps the handle open** for the life of the helper, launches that exact file | The first stage still runs from the user-writable location, so **the substitution risk is not removed**, only the second stage is hardened |
| H4 DLL or resource planted next to the exe | Elevated process loads a file from the Downloads folder | Helper mode uses restricted DLL search and loads nothing from the application folder; self-contained build; test with a planted file | Native loader behaviour must be proven on Windows (AT-S11) |
| H5 Request injected into the helper | Technician-level process talks to the helper | ACL-restricted named pipe; helper re-validates every request against the signed bundle (request is a record, not authority) | None new |
| H6 Fake UAC look-alike | Spoofed prompt | Windows' own secure desktop prompt is used; the app never asks for or sees credentials | A user who types credentials into a non-Windows window; training only |
| H7 Old exe reused after a fix | Rollback to a vulnerable release | `minAppVersion` and the revoked list (section 8) | Works only while the technician fetches a valid bundle or the embedded one is newer |

**Protected-location rule (decision 26, resolved):** privileged helper components may run **only from a location a standard user cannot modify**. Before asking for elevation, the UI mode checks its own path; the helper checks it again after elevation and exits if the check fails. A path is protected only if the file and every parent folder are owned by Administrators, SYSTEM or TrustedInstaller, grant no write, delete or ACL-change right to Users, Authenticated Users or Everyone, and contain no junction or symbolic link. The default is `%ProgramFiles%\PHD\Installer\`. From a user-writable folder (Downloads, Desktop, the user profile, a temp folder, a user-writable share) the application **opens, but provisioning is disabled** with the message "This copy is in a location a standard user can modify. Ask IT to place it in the protected folder." Zero cost cannot make a standard-user-writable launch safe, so the design refuses it rather than detect it afterwards.

**Recommended form:** the same exe in two modes (ADR-3-18). It removes the extraction and copy step (H2, H3) at no cost. The separate-helper form stays allowed by your direction and keeps H3's controls.

## 7. Smart App Control and Windows security behaviour (review 4)

| Item | What I verified | What remains unknown |
|---|---|---|
| **Smart App Control (SAC)** | Blocks unknown, unsigned code by default in enforcement mode. In enforcement mode apps run only if recognised by Microsoft's app intelligence **or signed by a certificate issued by a CA in the Trusted Root Program**. SAC has an **evaluation mode** and turns itself **off** for devices it judges a poor fit, including corporate and developer machines (**verified**) | The page does not say how SAC treats **self-signed or enterprise-internal** certificates, and does not say whether it can be re-enabled after being turned off. I must not assume either way: **test on a clean Windows 11 image (decision 14, AT-0.2)** |
| **SmartScreen** | Unsigned or self-signed files get "Windows protected your PC" with "Run anyway". Signing with a trusted certificate lets reputation build, but a **new** binary can still warn until reputation accumulates. Each new unsigned version starts with zero reputation (**verified**) | Mark-of-the-Web handling for a file downloaded from Microsoft 365: the page does not cover it; expect the warning for downloaded files and **test it (AT-D10)** |
| **Managed environments** | The ability to bypass a SmartScreen warning may be disabled by policy; files from Trusted Intranet locations may not be subject to review; IT may submit files to Microsoft's security intelligence portal to speed trust (**verified**) | Whether PHD's machines have these policies |
| **App Control for Business (WDAC) / AppLocker** | Rules can trust a publisher, a publisher plus file name and minimum version, or a file hash; **organisation PKI is a listed certificate source for enterprise signing**; signer rules support RSA keys up to 4,096 bits; catalogues need deployment to each managed endpoint; policies can be signed against local tampering (**verified**) | Whether PHD already uses it and has the deployment channel at no new cost; I do not propose introducing it |
| **Antivirus and EDR** | Unsigned, freshly built, self-extracting installers are a classic false-positive profile | PHD's endpoint product is not known to me |

**Design consequences:** (1) pilot only on devices where the behaviour has been **tested**; (2) a Windows 11 machine with SAC in enforcement mode may refuse a non-public certificate outright, in which case the only zero-cost route is IT policy (App Control for Business by publisher or hash, if PHD already operates it) or a different launch route, which is an **owner decision** (decision 27); (3) no document may say "verified publisher" or "trusted by Windows" for a self-signed build.

## 8. Download integrity and release rollback (review 5)

**Integrity chain:** Microsoft 365 over TLS → SHA-256 checked against the signed manifest → Authenticode signature → optional verify function. A mismatch means do not run.

**Release manifest fields added by this resolution** (format in schemas 7C): `purpose`, `keyId`, `sequence` (monotonic), `minBundleSequence`, `revoked` (list of withdrawn versions with their SHA-256), `previous` (version and hash of the prior release).

| Situation | Response |
|---|---|
| A new release is faulty | Publish a **new** version number (never reuse one) built from the known-good source, move the previous file to an IT-only archive folder, update the manifest with a higher `sequence` and the faulty hash in `revoked` |
| A release is compromised | Publish a catalogue bundle whose `minAppVersion` is above the bad version: every older exe blocks provisioning on its next catalogue check; also add the hash to `revoked`; remove the file from the library; rotate keys if a key may be exposed |
| Someone replays an old manifest | Lower `sequence` than the verifier has seen is refused by the verify function and the IT procedure |
| The library shows an older file under the current name | The SHA-256 will not match the current manifest |
| Everything is stale | Bundle expiry (30 days) blocks provisioning until a fresh signed bundle is supplied; the exe itself is never disabled by expiry |

**Archive:** IT keeps the last releases, each with hash, size, signing date, signer and approver, in the library archive and in an append-only text log in the repository (hashes and metadata only, **never the binaries and never keys**). Retention length is for the DPO and IT.

**Limits:** `minAppVersion` and `revoked` work only when a technician runs a version that checks a bundle; an exe that never receives a newer bundle still enforces its **embedded** floor and expiry. Anti-rollback state on a re-imaged machine resets to the embedded floor.

## 9. Netlify as a hosting alternative: cost exposure (review 6)

Facts (**verified**): Free plan, 300 credits per month, no purchase of add-on credits, **sites pause when credits run out**, paused sites serve "Site not available" and **cannot receive new production deploys**; each production deploy costs 15 credits; bandwidth costs 20 credits per GB. Per-file size limit **not stated** on the pages I read.

| Scenario | Credits per use | What can go wrong |
|---|---|---|
| Portal page view and catalogue bundle fetch (tens of KB) | about 0.001 for 50 KB (size in GB times 20) | Negligible. 300,000 such fetches would be needed to exhaust a month |
| Download of a 100 MB exe (illustrative; size unmeasured) | about 2 | About 125 downloads in a month with three deploys spent |
| Anyone with the URL repeating the download | same, **unauthenticated** | A person or script can drain the month's credits with a few hundred requests and **pause the whole portal and block every deploy, including a revocation notice** |

**Conclusion:** serving the executable from Netlify is possible at zero cost only while traffic is small and trusted, but it has a **single point of failure for the entire release system** and cannot be protected by a login on the free tier. If it ever becomes the route, require: measured exe size; a monthly credit budget with an alert owner; a deploy freeze plan; and decision 22 reopened. In the recommended arrangement the portal serves only kilobytes, so the exposure is small.

## 10. Legacy CMD generator (decision 23)

- **Stays in the repository** for historical reference and testing (`site/`, `installer/`, `tests/`, `tools/` unchanged).
- **Excluded from the published 3.0 portal.** The 3.0 portal is built from its own source folder; the Phase 2B `site/` files, `installer/engine.ps1`, `installer/header.cmd` and the generator scripts are not part of that folder.
- **Never presented as a PHD 3.0 download or alternative.** No link, button or text on the 3.0 pages offers it.
- **Nothing deleted and the Netlify publishing configuration unchanged** by this design. Moving the publish directory to a new 3.0 portal folder is a deployment change that needs your separate approval; this design only states the requirement. No action by me has deployed anything.
- **Guard (acceptance AT-D4, extended):** a static scan of the 3.0 portal folder fails the build if it finds the generator or engine files, any `.cmd`, `.bat` or `.ps1`, or a link to them.

## 11. Release procedure (design)

> **PARTLY OWNER-APPROVED 2026-12-02 (RES-8, RES-10); the RES-4, RES-9 and RES-10 portions still await an Owner choice. Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-04, CH-06.)
> Proposed insertion: before signing, the Owner recomputes B (and D) from the same unsigned file and issues the Signing Request. At signing, the witness confirms the file's B equals the SR; after signing the witness records H, S and D in the Signing Log. A pre-signing content assurance step (an independent rebuild or source review) is a **candidate only (RES-10)**; byte-reproducibility of a single-file build is unknown (T-3).

1. Build and test (all tests, including AT-D series). 2. Record version, SHA-256, size. 3. Sign the exe offline. 4. Write and sign the release manifest. 5. Upload the exe to the Microsoft 365 release library; confirm the hash of the uploaded file by downloading it. 6. Publish the manifest and portal pages (separate deployment approval, not given). 7. Announce the version and hash on a second channel. 8. Update the archive log. 9. Keep the previous release in the archive. A release without every step is not released.

## 12. What stays unverified until PHD IT or a Windows test confirms it

V-M1 to V-M8 (tenant behaviour); Smart App Control treatment of a non-public certificate; whether UAC shows a trusted publisher for the dev certificate; Mark-of-the-Web warning on a Microsoft 365 download; exe size; Netlify per-file limit; GitHub private-release access and plan; audit retention; whether PHD already operates App Control for Business or AppLocker.

## 13. Design review remediation pointers (2026-11-23)

- **Signing terminology:** the five mechanisms S1 to S5, what each provides and does not provide, and the withdrawal of the "PHD internal CA" wording are in `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Where this document says "Authenticode certificate" it means S1 unless stated; S2 is not evidenced and S3 is outside zero cost.
- **Section 3 verification layers** are made exact and reproducible in `PHD-3.0-OFFLINE-RELEASE-VERIFICATION-PROCEDURE.md` (ten steps, role boundary, blank records). The verifier never trusts a public key or hash supplied with the executable.
- **Placement, update and rollback** at the protected location are in `PHD-3.0-TECHNICIAN-OPERATING-WORKFLOW.md`; the IT placement step is an acknowledged additional operational cost.
- **Release manifest fields** (`notBefore`, `expiresAt`, `buildFlavour`, `signing.certificateType`, channels `unsigned-development`, `test`, `production`) are defined in the schemas document 7C.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Signing wording corrected; section 13 pointers added. |
