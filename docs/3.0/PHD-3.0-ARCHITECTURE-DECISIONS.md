# PHD Installer 3.0: Architecture Decisions

**Status: DESIGN ONLY. Every ADR below is PROPOSED, not accepted.** Accepting means the owner approves it in writing. Carried-forward owner decisions (D1 to D8, M1a to M3a, decisions 1 to 5, restrictions) remain in force and are listed in `docs/DECISIONS.md`.

## 1. Proposed decisions

| ID | Decision | Rationale | Alternatives rejected | Status |
|---|---|---|---|---|
| ADR-3-01 | Target **.NET 10 LTS** | .NET 8 and 9 end support 10 Nov 2026 (verified); 10 supported to Nov 2028 | .NET 8, .NET 9 | Proposed |
| ADR-3-02 | **WPF**, self-contained win-x64 | Mature, free, Windows-only is acceptable, no runtime needed on fresh laptops | WinUI 3 (packaging and signing demands), MAUI (not needed), Electron (size, another runtime) | Proposed |
| ADR-3-03 | Build with **VS Code and the .NET SDK**; do not assume Visual Studio Community or C# Dev Kit | Community licence restricts enterprise-size organisations (verified); Dev Kit licence to confirm | Visual Studio Community | Proposed, **needs licence confirmation** |
| ADR-3-04 | **Embed-then-port** engine strategy | Windows behaviour of Phase 2B is unproven; avoid rewriting on assumptions; keep one authority per capability | Rewrite immediately in C#; keep PowerShell forever | Proposed |
| ADR-3-05 | **Separate elevated helper** started through UAC `runas`; helper revalidates every request | Smallest privileged surface; app never sees credentials | In-process elevation of the whole UI; credential prompt inside the app (rejected permanently) | Proposed |
| ADR-3-06 | **Named pipe** with ACL for sanitised progress, built after a simpler channel proves out | Better experience; complexity added only with Windows evidence | Pipe from day one; no live channel | Proposed (needs decision) |
| ADR-3-07 | **Static portal, no backend** | Nothing in the first release needs one; avoids storing personal data and running a service | Next.js with a database; serverless audit collection | Proposed |
| ADR-3-08 | **Signed catalogue bundle**: ECDSA P-256 detached signature over exact bytes, pinned keys (two), `keyId`, `sequence`, `expiresAt` | Zero cost, built-in crypto, no canonicalisation | Unsigned JSON on Netlify; JWS with extra libraries | Proposed |
| ADR-3-09 | The **request is not an authorisation**; authority is the signed catalogue | A static portal cannot sign per request; replay is harmless because installs are idempotent and approved-only | Per-request signatures (needs backend or online key) | Proposed |
| ADR-3-10 | **No public-trust claim**; self-signed or internal certificate for tests and managed machines; limits documented | No free public trust exists for a private tool (SignPath Foundation is open-source only, verified) | Buying a certificate (not authorised), claiming trust | Proposed |
| ADR-3-11 | **Local audit** (protected logs, sanitised report) with a **client-side viewer** | No data leaves the device unless a person moves a file | Central collection backend | Proposed |
| ADR-3-12 | **No self-update** in the app | Unauthorised-update threat; distribution is IT's job | Auto-update | Proposed |
| ADR-3-13 | `vendor-installer` method **defined but disabled** | Needed as a fallback for WinGet gaps, but D3 controls and per-app evidence are missing; no URL or hash exists for any current app | Enabling generic URL installs (violates D3) | Proposed |
| ADR-3-14 | **Additive repository structure**, nothing moved yet; `site/` stays the Netlify publish folder | Moving it changes deployment configuration | Reorganise now | Proposed |
| ADR-3-15 | Keep the Phase 2B generator working until the desktop pilot passes | One-file `.cmd` is the fallback and the validation vehicle | Remove it at once | Proposed |
| ADR-3-16 | Carry forward: AnyDesk restricted to IT Support; IT administrator sole approver; install missing apps only; Office never uninstalled or replaced; the six applications unchanged | Owner rules | n/a | Carried forward |

## 2. Assumptions the design rests on

1. A usable machine-wide route to install exists for the ADMIN context (RD-03/RD-04 will show; routes R1 to R3 exist if not).
2. PHD can distribute the app and publish a fingerprint through a channel it controls.
3. The Netlify free allowance covers a small static portal and rare deploys.
4. Smart App Control will not block the app on the machines in scope (**untested**).

## 3. Decisions requiring your approval

**Blocking Phase 1 sign-off:**

1. Approve the overall architecture (static portal, native app, helper, signed bundle, no backend)?
2. **Engine strategy:** embed-then-port (recommended) or immediate C# rewrite?
3. **Progress channel:** file or none first, pipe later (recommended), or pipe from the start?
4. **Visual Studio:** confirm PHD may not rely on Visual Studio Community; confirm VS Code and base C# extension are acceptable (IT or legal to check terms).
5. **Fallback:** keep the Phase 2B `.cmd` generator as a supported fallback until the pilot passes?
6. **Product and folder names:** keep `PHD Onboarding` paths and mutex names or move to `PHD Installer`?

**Blocking Phase 2 or later:**

7. **Version policy:** pin an approved exact version per app, or set a minimum version? (Affects the `approvedVersion` field and the "no upgrades" rule.)
8. **Signing custody (zero cost):** who are the two key custodians; does PHD already own a hardware token; where is the offline signing machine?
9. **Bundle lifetime:** 30 days proposed; accept?
10. **Distribution channel** for the app zip and its hash (internal share, removable media, existing Microsoft 365 storage).
11. **Report collection:** how do technicians pass sanitised reports to IT (existing channel)? Retention period (DPO).
12. **Portal visibility:** is it acceptable that the catalogue (application names, publishers, hashes) is readable by anyone who finds the portal address, given no free login exists? Otherwise keep the portal local or internal only.
13. **GitHub plan and Netlify facts:** confirm the current GitHub plan features and Netlify behaviour at the credit limit.
14. **Smart App Control:** authorise a clean Windows 11 test to learn whether a self-signed app is blocked (part of Phase 0).
15. **IT provisioning reader SID** (carried from Phase 2B), department list and mapping, brand assets (D8).

## 4. Unresolved technical issues (not decisions, but open)

| Issue | Why it matters | Resolved by |
|---|---|---|
| WinGet availability for the elevated ADMIN account | Core of the operating model | RD-03/RD-04 |
| `Start-Process -PassThru` and redirected output on Windows PowerShell 5.1 | Timeout design depends on it | RD-47/RD-48 |
| Summary-folder access for standard users and log denial | Log security design | RD-07, RD-59 |
| WinGet exit-code table | Status interpretation | Device evidence |
| Detection paths and name patterns | Verification accuracy | `Get-InstallState.ps1` runs |
| Office product ID, C2R fields, ODT package ID | Microsoft 365 install | Device evidence |
| Helper substitution when run from user-writable folders | Elevation integrity | Distribution procedure; AT-S8 |
| Self-contained app size and startup time | Distribution | Phase 2 measurement |
| Smart App Control and SmartScreen behaviour for a non-public certificate | Pilot feasibility | AT-0.2, AT-S9 |
| Sequence rollback on freshly imaged machines | Replay protection | Documented limit; expiry |

## 5. Review triggers

Revisit these ADRs when RD evidence arrives, when a Smart App Control result is known, when licence questions are answered, and before each phase gate.
