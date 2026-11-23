# PHD Installer 3.0: Architecture Decisions

> **Design Review Remediation (2026-11-23):** ADR-3-10 reworded; ADR-3-36 to ADR-3-45 added (proposed). Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Amendment A2 (2026-11-22, overriding):** `PHD-Installer.exe` is a genuine native Windows application and the **only primary downloadable product**; the portal's primary job is to give access to that real executable (never a generated script); PowerShell may be an internal, hidden component only; the elevated helper may be a separate signed executable behind the one window; the Phase 2B `.cmd` generator is legacy and is not presented as PHD Installer 3.0. Zero cost is unchanged. See `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md`. ADR-3-15 and ADR-3-18 are revised again; ADR-3-24 to ADR-3-27 are new; decisions 5 and 16 are replaced and 22 to 25 added.

**Amendment A2, decision resolution (2026-11-22):** decisions 22 to 25 are recorded as provisional direction (Microsoft 365 for the executable, Netlify for the portal only; legacy generator kept in the repository only; signed data-only catalogue updates by HTTPS and import; separate catalogue and release signing identities). See `PHD-3.0-RELEASE-ARCHITECTURE.md` and `PHD-3.0-DECISION-REGISTER.md`.

**Final readiness review (2026-11-22):** the hash on a download page is **informational only**; trust comes from a signed release manifest verified independently (IT Verification Record). Decision 26 is resolved as a **protected-location rule**. Decision 27 is resolved as a **policy** (no security setting weakened, no public-trust claim). Catalogue rollback has no override. See `PHD-3.0-FINAL-DESIGN-READINESS.md`.

**Amendment A1 (2026-11-22):** ADR-3-04, ADR-3-06 and ADR-3-15 are **revised**; ADR-3-17 to ADR-3-23 are **new**; decisions 2 and 3 in section 3 are replaced and 16 to 21 added.

**Status: DESIGN ONLY. Every ADR below is PROPOSED, not accepted.** Accepting means the owner approves it in writing. Carried-forward owner decisions (D1 to D8, M1a to M3a, decisions 1 to 5, restrictions) remain in force and are listed in `docs/DECISIONS.md`.

## 1. Proposed decisions

| ID | Decision | Rationale | Alternatives rejected | Status |
|---|---|---|---|---|
| ADR-3-01 | Target **.NET 10 LTS** | .NET 8 and 9 end support 10 Nov 2026 (verified); 10 supported to Nov 2028 | .NET 8, .NET 9 | Proposed |
| ADR-3-02 | **WPF**, self-contained win-x64 | Mature, free, Windows-only is acceptable, no runtime needed on fresh laptops | WinUI 3 (packaging and signing demands), MAUI (not needed), Electron (size, another runtime) | Proposed |
| ADR-3-03 | Build with **VS Code and the .NET SDK**; do not assume Visual Studio Community or C# Dev Kit | Community licence restricts enterprise-size organisations (verified); Dev Kit licence to confirm | Visual Studio Community | Proposed, **needs licence confirmation** |
| ADR-3-04 | **Revised A1: port the orchestration first; Phase 2B PowerShell stays frozen in the repository as reference and conformance oracle (not an operational fallback).** Phase 0 Windows validation still precedes porting | The live dashboard needs per-app states, timestamps, structured events, cancellation and timeouts that the PowerShell engine does not emit and must not be changed to emit; parsing its console text is fragile | Embed-then-port (withdrawn: cannot deliver live states honestly); keep PowerShell forever | Proposed |
| ADR-3-05 | **Separate elevated helper** started through UAC `runas`; helper revalidates every request | Smallest privileged surface; app never sees credentials | In-process elevation of the whole UI; credential prompt inside the app (rejected permanently) | Proposed |
| ADR-3-06 | **Revised A1: named pipe with ACL carrying structured live events is mandatory**; plus a sanitised session snapshot for re-attach and cross-check | Single-window live monitoring cannot be met by files or a final report alone | "Pipe later" (withdrawn); no live channel (rejected) | Proposed |
| ADR-3-07 | **Static portal, no backend** | Nothing in the first release needs one; avoids storing personal data and running a service | Next.js with a database; serverless audit collection | Proposed |
| ADR-3-08 | **Signed catalogue bundle**: ECDSA P-256 detached signature over exact bytes, pinned keys (two), `keyId`, `sequence`, `expiresAt` | Zero cost, built-in crypto, no canonicalisation | Unsigned JSON on Netlify; JWS with extra libraries | Proposed |
| ADR-3-09 | The **request is not an authorisation**; authority is the signed catalogue | A static portal cannot sign per request; replay is harmless because installs are idempotent and approved-only | Per-request signatures (needs backend or online key) | Proposed |
| ADR-3-10 | **No public-trust claim**; self-signed code-signing certificate (S1) for tests and, if approved, production; limits documented; no internal CA assumed (ADR-3-36) | No free public trust exists for a private tool (SignPath Foundation is open-source only, verified) | Buying a certificate (not authorised), claiming trust | Proposed |
| ADR-3-11 | **Local audit** (protected logs, sanitised report) with a **client-side viewer** | No data leaves the device unless a person moves a file | Central collection backend | Proposed |
| ADR-3-12 | **No self-update** in the app | Unauthorised-update threat; distribution is IT's job | Auto-update | Proposed |
| ADR-3-13 | `vendor-installer` method **defined but disabled** | Needed as a fallback for WinGet gaps, but D3 controls and per-app evidence are missing; no URL or hash exists for any current app | Enabling generic URL installs (violates D3) | Proposed |
| ADR-3-14 | **Additive repository structure**, nothing moved or deleted. The 3.0 portal gets its **own new source folder** (proposed `apps/portal/`, not yet created). `site/` (the Phase 2B generator) stays untouched and stays what `netlify.toml` publishes today, so **the current configuration must not be used to publish any 3.0 content**; repointing the publish directory needs your separate approval (decision 23, blocker BL-11) | Keeps the generator out of the published 3.0 portal without deleting it or changing deployment configuration | Extend `site/` (would publish the generator); reorganise now | Proposed |
| ADR-3-15 | **Revised A2:** the Phase 2B generator is **legacy**, **not presented as PHD Installer 3.0** and **not offered from the 3.0 portal**; it is **kept in the repository only** for history and testing (decision 23) | Owner requirement and direction | Ship it as a fallback; delete it | Provisional |
| ADR-3-16 | Carry forward: AnyDesk restricted to IT Support; IT administrator sole approver; install missing apps only; Office never uninstalled or replaced; the six applications unchanged | Owner rules | n/a | Carried forward |
| ADR-3-17 | **Product experience: native `PHD-Installer.exe`, one window, live per-application dashboard** is a mandatory acceptance requirement (AT-M) | Owner's critical requirement | CMD or PowerShell as the primary experience | Proposed (owner requirement) |
| ADR-3-18 | **Revised A2:** helper is either a **mode of `PHD-Installer.exe`** (recommended) or a **separate signed helper embedded in it** operating behind the one window; shipping a second download is rejected. The embedded-helper form does not remove the initial substitution risk | Matches "distributed as PHD-Installer.exe"; one hash to publish | Two executables | Proposed (needs decision) |
| ADR-3-19 | **Sequential install queue by default**; only read-only preparation may overlap, and only after Windows evidence | Windows Installer one-transaction limit, ordering, machine-wide state | Parallel installs | Proposed (D-SEQ) |
| ADR-3-20 | **No invented progress**: percentages and byte counts only when both values come from the source; otherwise operation and elapsed time | Owner requirement; honesty | Estimated progress bars | Proposed |
| ADR-3-21 | **Cancel never kills an installer**: stop new work, finish or time out the running install, verify, report | Phase 2B never-kill rule | Terminate on cancel | Proposed |
| ADR-3-22 | **Eleven UI states** map from the Phase 2B statuses and reasons; retryable results become *Retry pending* until the technician retries or finishes | Required states list | New status model | Proposed |
| ADR-3-23 | **Dashboard is not the record of truth**: helper's admin log and sanitised summary are; the final screen cross-checks | Event stream can be spoofed by a TECH process | Trust events | Proposed |
| ADR-3-24 | **The portal's primary function is access to the real `PHD-Installer.exe`** (download page driven by a signed release manifest); it generates and offers no scripts | Owner override | Portal as script generator | Proposed (owner requirement) |
| ADR-3-25 | **Revised (decision 22, provisional):** the **executable is distributed from existing Microsoft 365 storage** (release library, restricted permissions); **Netlify hosts the static portal and download page only**; Netlify binary hosting and GitHub Releases are documented alternatives. Adopted only after gates V-M1 to V-M8 pass in PHD's tenant | Keeps the installer off the public internet; Netlify Free pauses the whole site at its credit limit and then refuses deploys; no extra cost | Netlify binary hosting (single point of failure, unauthenticated bandwidth); GitHub Releases (account friction or public exposure) | Provisional, gated |
| ADR-3-26 | **PowerShell is internal only**: none in the baseline; if ever used, fixed, embedded, hidden, never technician-facing | Owner override | PowerShell as the application | Proposed |
| ADR-3-27 | **Executable works offline from an embedded signed bundle; newer bundles are data-only fetches or imports; expiry of a bundle never disables the executable** | Keeps the 30-day bundle expiry control without forcing a new exe monthly | Embedding a bundle only; self-updating exe (rejected, no self-update) | Proposed |
| ADR-3-28 | **Legacy generator stays in the repository** for history and testing; **excluded from the published 3.0 portal**; never offered as a 3.0 download; no deletion; Netlify publishing configuration unchanged without separate approval | Owner direction (decision 23) | Delete it; ship it under a legacy path | Provisional |
| ADR-3-29 | **Catalogue updates: HTTPS retrieval of signed data-only bundles and manual import**, one verifier (signature, schema version, expiry, rollback sequence, `minAppVersion`); **no silent executable update** | Owner direction (decision 24) | Import only; self-updating exe | Provisional |
| ADR-3-30 | **Separate logical signing identities** for catalogue and release manifests, domain-separated by a signed `purpose`; Authenticode certificate is a third mechanism; private keys offline and outside repository, portal and application | Owner direction (decision 25) | One shared key | Provisional |
| ADR-3-31 | **Release rollback and revocation:** monotonic manifest `sequence`, `revoked` list, new version numbers only, `minAppVersion` enforcement, IT-only archive | Download integrity review | Reusing version numbers; deleting history | Proposed |
| ADR-3-32 | **Decision 26 (recommended resolution): protected-location rule.** Privileged helper components run only from a folder a standard user cannot modify (default `%ProgramFiles%\PHD\Installer\`); provisioning is disabled elsewhere | A standard user must not be able to replace privileged components | Run from Downloads with a hash check (rejected for production); self-installing bootstrap elevated from Downloads (rejected) | Recommended, awaiting owner |
| ADR-3-33 | **Decision 27 (recommended resolution): policy.** No Windows security setting is weakened; no public-trust claim for unsigned or self-signed builds; fleet trust changes only by separate security approval; mechanism chosen after the Windows validation evidence | Smart App Control behaviour for non-public certificates is unverified | Disabling SAC, SmartScreen or Defender; adding exclusions; adding a root CA to the fleet | Recommended, awaiting owner |
| ADR-3-34 | **Hash trust rule (R-HASH):** a hash on the download page is informational; authority is a signed release manifest independently verified (IT Verification Record) | Page and library can be altered together | Trusting the page hash | Proposed |
| ADR-3-35 | **Catalogue rollback has no override:** a lower sequence is refused by retrieval and by import, for every role | Owner requirement | An admin override switch | Proposed |
| ADR-3-36 | **Five-mechanism signing taxonomy; "PHD internal CA" withdrawn.** Self-signed code-signing certificate (S1), enterprise-issued code-signing certificate (S2, not evidenced), publicly trusted Authenticode certificate (S3, outside zero cost), catalogue signing key (S4), release-manifest signing key (S5); never interchangeable; no claim of public trust for S1 | No document evidences an internal CA; unqualified words hid three different trust models | Keeping "self-signed or internal"; assuming an enterprise CA; assuming a paid certificate | Proposed |
| ADR-3-37 | **Key classes K-DEV, K-CAT, K-REL, C-AUTH are separate**; test keys use `phd-dev-`/`phd-test-` identifiers, are never embedded in a production build and cannot sign a `production` channel manifest | Stops test keys becoming production trust anchors | One key for all purposes; shared trust list | Proposed |
| ADR-3-38 | **Key lifecycle:** generation only at a witnessed offline ceremony (not yet performed), two custodians, encrypted offline storage, second-location backup, rotation, revocation list, destruction record; no key in Git, Netlify, Microsoft 365, e-mail or chat | Zero cost without an HSM; honest limit: collusion not prevented | Cloud key service (cost, trust); keys on a build machine | Proposed |
| ADR-3-39 | **Offline release verification** by an Independent Release Verifier against **pre-established anchors** (Key Ceremony Record fingerprint, C-AUTH thumbprint, revocation list) and an IT Verification Record received through a separate channel; a key or hash shipped with the exe is never an anchor | Completes R-HASH with an exact procedure | Trusting the portal hash; trusting a bundled key | Proposed |
| ADR-3-40 | **Role separation:** preparer, signer, verifier, IT placer and technician are distinct trust roles; no person prepares, signs and verifies the same release | Small-team collusion risk is reduced, not removed | One release engineer | Proposed |
| ADR-3-41 | **Protected-folder workflow** (decision 26 detail): IT placement after a PASS record, versioned swap, previous release kept for owner-approved rollback, Downloads copy cannot provision, no bypass, no self-update; **the extra IT step is acknowledged** | Prevents a standard user replacing privileged code | Running from Downloads; letting the technician place the file | Proposed |
| ADR-3-42 | **Write-ahead session journal and no silent repeat:** intent is recorded before an installer launches; after any interruption nothing re-runs automatically; retry is an explicit per-application technician action after a fresh state check | Makes crashes visible and stops duplicate installs | Auto-resume; no journal | Proposed |
| ADR-3-43 | **Interruption behaviour:** UI close, UI crash or pipe loss means finish the current app then stop; helper crash means no automatic restart; timeout pauses the queue; a global single-session lock; **no reattachment of a new UI to a running helper**; installers are never killed | Smallest honest behaviour; reattachment is not designed or validated | Reattach protocol (later, if ever); kill on timeout | Proposed |
| ADR-3-44 | **Exit code is not success:** nine reported facts F1 to F9 per application; "Installed" only when independent verification passed; disagreement is shown, never hidden | Generalises the Phase 2B rule | Treating exit 0 as success | Proposed |
| ADR-3-45 | **No invented detection:** only Phase 2B registry and Click-to-Run evidence is used; everything else is marked requires technical validation; HP Support Assistant is verified by registration only until a path is evidenced; schema 3 extended (schemas 7D) | Owner rule: no invented identifiers, paths or methods | Guessing paths; service checks | Proposed |


## 2. Assumptions the design rests on

1. A usable machine-wide route to install exists for the ADMIN context (RD-03/RD-04 will show; routes R1 to R3 exist if not).
2. PHD can distribute the app and publish a fingerprint through a channel it controls.
3. The Netlify free allowance covers a small static portal and rare deploys.
4. Smart App Control will not block the app on the machines in scope (**untested**).

## 3. Decisions requiring your approval

**Blocking Phase 1 sign-off:**

1. Approve the overall architecture (static portal, native app, helper, signed bundle, no backend)?
2. **Engine strategy (revised A1):** port the orchestration first with the PowerShell engine frozen in the repository as reference and conformance oracle (recommended), or another route? Embed-then-port is withdrawn.
3. **Live event channel (revised A1):** the ACL-protected named pipe is required for the dashboard; confirm, and confirm the sanitised session snapshot for re-attach.
4. **Visual Studio:** confirm PHD may not rely on Visual Studio Community; confirm VS Code and base C# extension are acceptable (IT or legal to check terms).
5. **Legacy generator (revised A2):** it is legacy and not presented as 3.0; see decision 23 for what happens to it.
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

**Added by Amendment A1:**

16. **Helper form (revised A2):** helper as a mode of `PHD-Installer.exe` (recommended), or a separate signed helper embedded in it (acceptable, see elevation design 2A)?
17. **Office setup window (D-ODT):** keep Microsoft's setup window visible (current Phase 2B setting, honest about the one exception to "one window") or hide it and show elapsed time only (changes Phase 2B Office behaviour, so needs your decision)?
18. **Sequential installs by default (D-SEQ):** confirm; allow overlap of read-only preparation after Windows evidence?
19. **Application icons:** will IT supply permitted icon files, or keep the neutral monogram tiles until brand assets (D8) arrive?
20. **Single-file packaging:** if self-extraction at start-up proves unsafe for the elevated process, accept a protected side-file layout launched through `PHD-Installer.exe`?
21. **UI stall threshold** for AT-M6 (proposed 250 ms) and the heartbeat interval (proposed 5 seconds).

**Added by Amendment A2:**

22. **Hosting the executable: RECORDED PROVISIONAL (gated).** Microsoft 365 for the exe, Netlify for the static portal only; alternatives documented. Gates V-M1 to V-M8 outstanding.
23. **Legacy generator: RECORDED PROVISIONAL.** Repository only, excluded from the 3.0 portal; publishing configuration change needs separate approval.
24. **Catalogue updates: RECORDED PROVISIONAL.** HTTPS retrieval and manual import, signed, data only.
25. **Signing identities: RECORDED PROVISIONAL.** Separate catalogue and release identities, offline keys.

**Raised by the A2 decision resolution:**

26. **First-run location: RECOMMENDED RESOLUTION.** Protected-location rule (ADR-3-32); see `PHD-3.0-OPEN-DECISIONS.md`. Awaiting your confirmation.
27. **Windows trust: RECOMMENDED RESOLUTION AS POLICY** (ADR-3-33); the mechanism waits for the Windows validation evidence; see `PHD-3.0-OPEN-DECISIONS.md`.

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
| Smart App Control and SmartScreen behaviour for a non-public certificate (Microsoft's page does not say how SAC treats self-signed certificates, nor whether SAC can be re-enabled once off) | Pilot feasibility | AT-0.2, AT-S9, AT-D10 |
| Microsoft 365 tenant behaviour for the release library (gates V-M1 to V-M8) | Decision 22 | PHD IT verification |
| UAC publisher display for a self-signed certificate; Mark-of-the-Web warning for a Microsoft 365 download | Technician experience and trust | AT-D10, AT-D11 |
| Single-file self-contained WPF publish may extract native files at start-up | Elevated process must not load user-writable files | AT-M17, Phase 2 |
| What WinGet output reliably exposes (phases, byte counts) when redirected | Whether any download progress can be shown | Windows tests before any parsing |
| Installers that ignore silent switches or show windows (HP Support Assistant, Office setup window) | "One window" cannot be promised without evidence | AT-M10 |
| UI responsiveness under heavy event rates and slow machines | Mandatory acceptance gate | AT-M6 |
| Sequence rollback on freshly imaged machines | Replay protection | Documented limit; expiry |

## 5. Review triggers

Revisit these ADRs when RD evidence arrives, when a Smart App Control result is known, when licence questions are answered, and before each phase gate.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | ADR-3-10 reworded; ADR-3-36 to ADR-3-45 added (proposed). |
