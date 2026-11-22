# PHD Installer 3.0: Zero-Cost Technology Register

**Status: DESIGN ONLY, PROPOSED.** No purchase, subscription or card is authorised or required by this design. "Verified" means I read the vendor source on 2026-11-22; "To confirm" means I am relying on general knowledge and the owner or IT should confirm before depending on it. A free trial is never treated as a free solution.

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
| Windows built-in signing tools (self-signed or internal CA) | Authenticode for tests and managed machines | Part of Windows | 0 | **Not publicly trusted** | Existing |
| Git and GitHub (existing) | Source, reviews, history | Existing account | 0 | **Plan not known to me.** Private-repo features such as branch protection and Actions minutes depend on the plan | To confirm plan |
| GitHub Actions | Optional CI | Allowance on the existing plan | 0 within allowance | Not required: tests run locally. Do not enable anything that needs a card | To confirm |
| Netlify (existing) | Static portal | Credit-based **Free plan: 300 credits per month, hard limit, no auto-recharge**; production deploy 15 credits; web bandwidth 20 credits per GB; form submissions not metered | 0 | When credits run out the page does not say what happens to sites (check the billing FAQ); **serving `PHD-Installer.exe` from here has a cost model in section 6** (bandwidth is 20 credits per GB); no confirmed site password or login on the free plan | **Verified** (Netlify credit-based plan docs); behaviour at limit and card requirement **to confirm** |
| GitHub Releases (existing) | Possible host for the executable | Existing account | 0 | Private-repository release downloads need a GitHub login and plan features are unknown to me; per-file size limits to confirm | To confirm |
| Existing Microsoft 365 storage (SharePoint/OneDrive) | Possible host for the executable | Existing licence | 0 | Sharing rules and external access depend on PHD's tenant settings | To confirm |
| Mermaid | Diagrams in docs | MIT | 0 | | To confirm |
| Node.js and jsdom | Existing portal tests | Open source | 0 | | Existing |
| BitLocker To Go | Encrypting removable storage for the signing key | Part of some Windows editions | 0 | Not on every edition | To confirm; else another free strong encryption |
| Hyper-V | Test VMs | Part of Windows Pro and above | 0 | Not on Home edition | To confirm |

## 2. Explicitly not used

Paid cloud hosting, Azure or AWS paid services, paid databases or APIs, paid CI, commercial UI frameworks, **paid code-signing certificates and managed signing services**, WiX-style installer authoring tools (licence and fee terms unclear to me, and unnecessary: distribution is a zip with a checksum), and any service that needs a credit card.

## 3. Free alternatives chosen and what they cost in capability

| Normally paid feature | Free alternative | Limitation |
|---|---|---|
| Publicly trusted code signing | Self-signed or internal certificate, pinned thumbprint, managed-machine trust | Warnings and possible Smart App Control block outside managed machines. **SignPath Foundation free signing is for open-source, OSI-licensed projects with no proprietary components (verified) and is not available for this internal tool** |
| Hardware key custody | Offline machine, encrypted key file, two custodians (or an already-owned token) | Weaker than an HSM |
| Backend database and dashboard | Local JSON reports, client-side audit viewer | No automatic central collection or live dashboard |
| Authenticated portal | Portal contains nothing secret; audit data never reaches it | No per-user access control |
| Cloud CI | Local test runs; optional existing GitHub allowance | Manual discipline |

## 4. Could a backend be free? (evaluated, not recommended now)

A small serverless function on the existing Netlify account fits within the credit model for light use (functions cost 10 credits per GB-hour) and form submissions are not metered, but it would require authentication design, would hold personal data about staff and devices (DPO review, retention, breach handling), and the limit behaviour on the free plan is unconfirmed. **No backend is proposed.** If one is ever needed it should start as a decision with a written data-protection assessment.

## 5. Ongoing cost watch

Two things can quietly stop being free: the Netlify allowance (a deploy costs 15 credits; do not auto-deploy on every commit) and the GitHub plan features. The register should be re-checked at each phase exit.

## 6. Cost model for serving `PHD-Installer.exe` (Amendment A2)

The executable's size has **not been measured** (no build exists), so the numbers below are a formula and an illustration, not a forecast. Netlify Free plan facts (verified from Netlify's docs): 300 credits per month, hard limit, no recharge; 20 credits per GB of bandwidth; 15 credits per production deployment.

`credits per download = size in GB x 20`. Credits left for downloads = 300 - (15 x deploys in the month) - other traffic.

| Illustrative size | Credits per download | Downloads with 3 deploys in the month (255 credits left, other traffic ignored) |
|---|---|---|
| 50 MB | about 1.0 | about 250 |
| 100 MB | about 2.0 | about 125 |
| 200 MB | about 3.9 | about 65 |

What Netlify does when credits run out and any per-file size limit are **not confirmed**. If the technician pool is small this may fit; if not, link to an IT-controlled host instead (decision 22). Re-check once a real size exists (acceptance test AT-D9). Nothing is deployed or purchased by this design.
