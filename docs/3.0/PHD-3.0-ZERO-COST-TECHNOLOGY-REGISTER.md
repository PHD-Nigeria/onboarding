# PHD Installer 3.0: Zero-Cost Technology Register

> **Design Review Remediation (2026-11-23):** Signing wording corrected; section 7 zero-cost review added. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY, PROPOSED.** No purchase, subscription or card is authorised or required by this design. "Verified" means I read the vendor source on 2026-11-22; "To confirm" means I am relying on general knowledge and the owner or IT should confirm before depending on it. A free trial is never treated as a free solution.

**Amendment A2, decision resolution (2026-11-22):** decisions 22 to 25 are recorded as provisional direction (Microsoft 365 for the executable, Netlify for the portal only; legacy generator in the repository only; signed data-only catalogue updates by HTTPS and import; separate catalogue and release signing identities). See `PHD-3.0-RELEASE-ARCHITECTURE.md` and `PHD-3.0-DECISION-REGISTER.md`.

**Final readiness review (2026-11-22):** the hash on a download page is **informational only**; trust comes from a signed release manifest verified independently (IT Verification Record). Decision 26 is resolved as a **protected-location rule**. Decision 27 is resolved as a **policy** (no security setting weakened, no public-trust claim). Catalogue rollback has no override. See `PHD-3.0-FINAL-DESIGN-READINESS.md`.

**Amendment A2 (2026-11-22, overriding):** `PHD-Installer.exe` is a genuine native Windows application and the only primary downloadable product; the portal gives access to that real executable, never a generated script; PowerShell is internal-only; the helper may be a separate signed executable behind the one window; the Phase 2B `.cmd` generator is legacy and not presented as 3.0. Zero cost unchanged. See `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md`.

## 1. Register

| Technology | Role | Licence or terms | Actual cost | Limits and conditions | Status |
|---|---|---|---|---|---|
| .NET 10 SDK and runtime | Desktop app | Open source (MIT for the runtime) | 0 | **.NET 8 and .NET 9 end support on 10 Nov 2026; .NET 10 is LTS to Nov 2028** | **Verified** (Microsoft .NET blog) |
| WPF | UI toolkit | Open source, part of .NET (MIT) | 0 | Windows only (acceptable) | To confirm licence text |
| VS Code | Editor | Microsoft product licence, free | 0 | Check terms for commercial use | To confirm |
| **C# Dev Kit extension** | Editor extension | Microsoft licence tied to Visual Studio terms (as I understand) | Not assumed free for PHD | **Do not rely on it**; use the base C# extension | To confirm |
| **Visual Studio Community** | IDE | Free for individuals and small teams; **an "enterprise" (more than 250 PCs or users, or revenue above US$1 million, including affiliates) may not use it to develop proprietary applications** | **Not assumed** | PHD operates within a larger network, so eligibility is doubtful. Use VS Code and the .NET SDK instead | **Verified** on Microsoft's Community licence terms page (the page I could read was the 2013 text; current terms may differ, so IT or legal should confirm) |
| xUnit | Unit tests | Apache 2.0 | 0 | | To confirm |
| Pester | PowerShell tests | Apache 2.0 | 0 | Windows PowerShell 5.1 ships an old version | To confirm |
| Windows PowerShell 5.1 | Phase 2B engine host | Part of Windows | 0 | | Existing |
| WinGet / App Installer | Package installs | Microsoft, free | 0 | Per-user registration issue (design handles it) | Existing; behaviour unproven |
| Office Deployment Tool | Microsoft 365 install | Microsoft, free | 0 (the Microsoft 365 licence already exists) | | Existing; unproven on device |
| Built-in .NET cryptography (ECDSA) | Catalogue signature | Part of .NET | 0 | Software key only | Existing |
| Windows built-in signing tools (self-signed code-signing certificate; no internal CA is evidenced) | Authenticode for tests and managed machines | Part of Windows | 0 | **Not publicly trusted** | Existing |
| Git and GitHub (existing) | Source, reviews, history | Existing account | 0 | **Plan not known to me.** Private-repo features such as branch protection and Actions minutes depend on the plan | To confirm plan |
| GitHub Actions | Optional CI | Allowance on the existing plan | 0 within allowance | Not required: tests run locally. Do not enable anything that needs a card | To confirm |
| Netlify (existing) | **Static portal and download page only** | Credit-based Free plan (**verified 2026-11-22**): 300 credits per month, no add-on credits on Free, production deploy 15 credits, bandwidth 20 credits per GB | 0 | **Sites pause when credits run out** (visitors see "Site not available"; no new production deploys) until the next billing cycle or an upgrade. Per-file size limit not stated on the pages I read. Not used for the binary (section 6, release architecture 9) | Verified |
| GitHub Releases (existing) | Alternative host for the executable | Existing account | 0 | **Verified:** each release file under 2 GiB, up to 1,000 assets, no total release size limit, no bandwidth limit stated. **Not verified:** whether a private repository's assets can be downloaded without a GitHub account (assume an account with read access is needed); plan features | Alternative; to confirm |
| Existing Microsoft 365 storage (SharePoint/OneDrive) | **Recommended host for `PHD-Installer.exe`** (provisional, gated) | Existing licence | 0 | **Verified:** 250 GB per file; storage 1 TB base plus 10 GB per licence on most plans; recycle bin counts toward storage; path limit 400 characters; administrators can block file types; sharing is limited by the most restrictive of tenant and site settings; "Anyone" links can be disabled. **Not verified (PHD IT must confirm, gates V-M1 to V-M8):** actual sharing settings, Conditional Access for new devices, `.exe` policy, download reliability, audit | Provisional |
| Windows Authenticode self-signed code-signing certificate (S1) | Zero-cost development and test signing of the exe | Built-in Windows or .NET tooling | 0 | **Not publicly trusted:** SmartScreen treats self-signed like unsigned (verified); Smart App Control's treatment of a self-signed certificate is not stated by Microsoft's page (test) | Existing; behaviour to test |
| App Control for Business / AppLocker | Possible fleet trust route **only if PHD already operates it** | Part of Windows | 0 if existing | Rules can trust publisher, publisher plus file name and version, or hash; organisation PKI is a listed certificate source; needs deployment to each managed endpoint; **not proposed for introduction** | Optional; to confirm |
| Mermaid | Diagrams in docs | MIT | 0 | | To confirm |
| Node.js and jsdom | Existing portal tests | Open source | 0 | | Existing |
| BitLocker To Go | Encrypting removable storage for the signing key | Part of some Windows editions | 0 | Not on every edition | To confirm; else another free strong encryption |
| Hyper-V | Test VMs | Part of Windows Pro and above | 0 | Not on Home edition | To confirm |

## 2. Explicitly not used

Paid cloud hosting, Azure or AWS paid services, paid databases or APIs, paid CI, commercial UI frameworks, **paid code-signing certificates and managed signing services**, WiX-style installer authoring tools (licence and fee terms unclear to me, and unnecessary: distribution is a zip with a checksum), and any service that needs a credit card.

## 3. Free alternatives chosen and what they cost in capability

| Normally paid feature | Free alternative | Limitation |
|---|---|---|
| Publicly trusted code signing | Self-signed code-signing certificate (S1) with a pinned thumbprint held by the Release Verifier; any fleet trust is a separate owner approval | Warnings and possible Smart App Control block outside managed machines. **SignPath Foundation free signing is for open-source, OSI-licensed projects with no proprietary components (verified) and is not available for this internal tool** |
| Hardware key custody | Offline machine, encrypted key file, two custodians (or an already-owned token) | Weaker than an HSM |
| Backend database and dashboard | Local JSON reports, client-side audit viewer | No automatic central collection or live dashboard |
| Authenticated portal | Portal contains nothing secret; audit data never reaches it | No per-user access control |
| Cloud CI | Local test runs; optional existing GitHub allowance | Manual discipline |

## 4. Could a backend be free? (evaluated, not recommended now)

A small serverless function on the existing Netlify account fits within the credit model for light use (functions cost 10 credits per GB-hour) and form submissions are not metered, but it would require authentication design, would hold personal data about staff and devices (DPO review, retention, breach handling), and the limit behaviour on the free plan is unconfirmed. **No backend is proposed.** If one is ever needed it should start as a decision with a written data-protection assessment.

## 5. Ongoing cost watch

Two things can quietly stop being free: the Netlify allowance (a deploy costs 15 credits; do not auto-deploy on every commit) and the GitHub plan features. The register should be re-checked at each phase exit.

## 6. Cost model for serving `PHD-Installer.exe` from Netlify (alternative only; Amendment A2)

The executable's size has **not been measured** (no build exists), so the numbers below are a formula and an illustration, not a forecast. Netlify Free plan facts (verified from Netlify's docs): 300 credits per month, hard limit, no recharge; 20 credits per GB of bandwidth; 15 credits per production deployment.

`credits per download = size in GB x 20`. Credits left for downloads = 300 - (15 x deploys in the month) - other traffic.

| Illustrative size | Credits per download | Downloads with 3 deploys in the month (255 credits left, other traffic ignored) |
|---|---|---|
| 50 MB | about 1.0 | about 250 |
| 100 MB | about 2.0 | about 125 |
| 200 MB | about 3.9 | about 65 |

What Netlify does when credits run out and any per-file size limit are **not confirmed**. If the technician pool is small this may fit; if not, the recommended Microsoft 365 route (decision 22) applies. Re-check once a real size exists (acceptance test AT-D9). Nothing is deployed or purchased by this design.

### 6.1 Exposure, not just average cost (A2 decision resolution)

On the Free plan the real risk is not the monthly average but **who can spend the credits**. A public download URL on Netlify can be requested by anyone and repeatedly: about 125 downloads of an illustrative 100 MB file would use the month's credits, and the whole portal then **pauses and cannot be redeployed** until the next cycle, so a revocation notice could not be published. The recommended arrangement keeps the binary in Microsoft 365 (sign-in required) so that Netlify serves only kilobytes: about 0.001 credit for a 50 KB catalogue fetch (size in GB times 20). Cost to PHD stays zero in both arrangements; the difference is blast radius. See release architecture section 9.

## 7. Zero-cost review of the remediation (2026-11-23)

| Item | Cost | Note |
|---|---|---|
| Key ceremony machine, offline media, locked storage | 0 | Existing hardware and storage only; if none exists the owner decides (not assumed) |
| Self-signed code-signing certificate (S1), software ECDSA keys | 0 | Built-in tooling; no HSM, no paid timestamping |
| Enterprise-issued certificate (S2) | 0 only if PHD already operates the CA | **Not evidenced** |
| Publicly trusted Authenticode certificate (S3) | **Not zero** | Outside the baseline; no spending authorised; M1b remains blocked on SC-4 |
| Verifier workstation, hard copy records, removable media | 0 | Existing equipment |
| Test machines, stand-in installer | 0 | Existing hardware and licences (OD-30, OD-31) |

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Signing wording corrected; section 7 zero-cost review added. |
