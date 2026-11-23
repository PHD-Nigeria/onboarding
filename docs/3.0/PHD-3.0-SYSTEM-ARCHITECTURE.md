# PHD Installer 3.0: System Architecture

> **Design Review Remediation (2026-11-23):** Signing wording corrected (no internal CA); remediation note added. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY. PROPOSED, not approved.** Nothing in this document has been implemented. No code, registry, installer behaviour, deployment or Netlify setting was changed. Phase 2B Windows validation (RD-01 to RD-07) has **not** been run; nothing here assumes it has passed. Not production-ready.

Date: 2026-11-22. Design branch `design/phd-installer-3.0` (from `phase-2b/installer-reliability` at `78f6d89`).

**Amendment A1 (2026-11-22):** the product is a native **`PHD-Installer.exe`** with a **single-window live installation dashboard** (section 2A). The CMD generator is Phase 2B legacy, kept in the repository only (superseded by decision 23). This amendment also changes two earlier proposals: the live progress channel is now mandatory (it was "later"), and the engine strategy no longer starts by embedding the PowerShell engine (see the migration matrix). Full list: `PHD-3.0-AMENDMENT-1-CHANGE-RECORD.md`.

**Amendment A2 (2026-11-22, overriding):** `PHD-Installer.exe` is a genuine native Windows application and the **only primary downloadable product**; the portal's primary job is to give access to that real executable (never a generated script); PowerShell may be an internal, hidden component only; the elevated helper may be a separate signed executable behind the one window; the Phase 2B `.cmd` generator is legacy and is not presented as PHD Installer 3.0. Zero cost is unchanged. See `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md`.

**Final readiness review (2026-11-22):** the hash on a download page is **informational only**; trust comes from a signed release manifest verified independently (IT Verification Record). Decision 26 is resolved as a **protected-location rule**. Decision 27 is resolved as a **policy** (no security setting weakened, no public-trust claim). Catalogue rollback has no override. See `PHD-3.0-FINAL-DESIGN-READINESS.md`.

## 1. Objective and hard constraints

A Ninite-style corporate provisioning platform for PHD Nigeria: a **native Windows desktop application** ("PHD Installer") plus a **web management portal**. Technicians pick a department profile, review approved applications, authorise with a separate ADMIN account through UAC, and get verified installs, protected logs and structured reports.

Constraints that shaped every choice: **zero additional cost** (no purchase, no subscription, no credit card, no paid cloud or certificate); the six approved applications and their identifiers unchanged; install missing apps only; IT administrator is the sole approver; AnyDesk restricted to IT Support; TECH never gets permanent admin rights; admin credentials never stored or transmitted; Phase 2B reliability behaviour preserved.

## 2. Recommended architecture in one page

| Layer | Recommendation | Cost |
|---|---|---|
| Desktop UI | C#, **.NET 10 LTS**, WPF, self-contained, delivered as **`PHD-Installer.exe`**; one window is the installation dashboard (per-application rows, live states, timings, summary) | 0 |
| Installation engine | C# **session orchestrator** in the elevated helper process: per-application state machines, sequential install queue by default, structured events, timeouts, retry, independent verification. Phase 2B **logic and rules are ported** into it (the PowerShell engine stays as reference, conformance oracle and fallback), with the Phase 2B scenarios as conformance tests | 0 |
| Elevation | Elevated **helper mode of the same `PHD-Installer.exe`** (decision: or a second executable) started through Windows UAC (`runas`); the helper **re-validates every request itself** against a signed catalogue; a **named pipe** with restrictive ACL carries **structured live events** to the dashboard (mandatory) | 0 |
| Catalogue and manifests | **Static, versioned JSON** bundle (catalogue + profiles) signed **offline** (ECDSA P-256, detached signature, pinned public keys, expiry, sequence number) | 0 |
| Portal | **Static**, existing HTML/CSS/JS on existing Netlify; **no backend**. Primary job: **access to the real `PHD-Installer.exe`** (download page with version, SHA-256, release notes). Also catalogue and profile view, optional request file, and an audit viewer that reads local report files in the browser only. **It generates no scripts** | 0 within the free allowance; serving the binary has a cost model (section 2B, register) |
| Audit | Local protected logs and JSON; sanitised completion reports; technicians hand reports to IT through an existing channel; the portal can *view* them locally | 0 |
| Signing | Unsigned builds for development; **self-signed code-signing certificate (S1) for isolated testing and, if the owner approves, for PHD-managed machines only; no PHD internal CA is evidenced**; **no claim of public trust** | 0 |

Two statements the rest depends on:

1. **The signed catalogue is the only authority.** The desktop app and the helper accept an install request only if every application ID exists, is `approved` and is eligible in the signed catalogue. A compromised UI, portal or request file can therefore only ask for things IT has already approved.
2. **Zero cost cannot buy public publisher trust.** The executable will show as "unknown publisher" outside machines that trust PHD's own certificate. That is documented as a limitation, not hidden (see `PHD-3.0-SECURITY-ARCHITECTURE.md` and the zero-cost register).

## 2A. Mandatory product experience (Amendment A1)

1. **Deliverable.** `PHD-Installer.exe` is a genuine native Windows desktop application, and the only primary downloadable product. The technician downloads and launches it; its own graphical window opens. Nothing in the 3.0 flow downloads, generates or asks a technician to run a `.cmd`, `.bat` or `.ps1`. The Phase 2B `.cmd` generator is legacy: it is **not presented as PHD Installer 3.0**, is not offered from the 3.0 portal, and may survive only as a separately labelled, IT-controlled fallback during migration (decision 23).
2. **Everything lives in the executable.** The dashboard, application catalogue, department profiles, installation orchestration, live per-application status, elapsed-time tracking, verification and final reporting are all inside the application, which works offline from an embedded signed bundle (section 2B).
3. **One window.** Every selected application appears as a row in the single installation dashboard. The technician never needs to open command windows, run installers by hand, watch PowerShell sessions, download or run a script, or track results elsewhere.
4. **Live and independent per application.** Each row has its own state, timings, verification result and outcome (eleven states, in the technical design). Progress percentages appear **only** when the installer exposes measurable progress; otherwise the row shows the current operation and elapsed time.
5. **Responsive.** The installation runs in a separate process (the elevated helper); the UI thread never waits on an install, and a heartbeat shows whether the helper is alive.
6. **Honest limits imposed by Windows (not hidden):** the **UAC credential dialog** is a Windows secure-desktop prompt outside the window and cannot be embedded; **Microsoft's own Office setup window** appears if the Phase 2B Office setting `showSetupWindow` is kept (decision D-ODT); some installers may ignore silent switches and show their own window (tested and recorded, not promised away).
7. **Data path.** Engine (helper, ADMIN) → structured events → ACL-protected pipe → dashboard (TECH). Credentials never travel on it.

## 2B. Distribution, bundle freshness and offline use (Amendment A2)

**Getting the executable.** The portal's download page presents `PHD-Installer.exe` with its version, SHA-256, size, release date, signature status and release notes, from a **signed release manifest** (schemas 7C). Where the file is hosted (decision 22, provisional and gated): **the executable is distributed from existing Microsoft 365 storage; Netlify hosts only the static portal and download page.** Netlify binary hosting and GitHub Releases remain documented alternatives (release architecture 2 and 9). The Phase 2B generator stays in the repository only and is excluded from the published portal (decision 23). The page is a convenience; **a hash shown on it is informational only**. The trust anchor is the signed release manifest, verified independently of the page (release architecture 3).

**Releases:** the full release chain, signing identities (separate catalogue and release-manifest keys), rollback and revocation are in `PHD-3.0-RELEASE-ARCHITECTURE.md`.

**Bundle freshness without making the exe expire.** The signed catalogue bundle expires (proposed 30 days) but the executable must not become useless with it. So:
1. The exe carries an **embedded signed bundle** (valid at build time) and works offline.
2. At start-up it may fetch a **newer bundle (data only, a few KB)** from the portal's static files over HTTPS, or accept one **imported from a file**; it accepts a bundle only if the signature, key, schema, expiry and sequence checks pass.
3. If no valid unexpired bundle exists, the app starts but blocks provisioning with plain instructions (get a fresh bundle). It never downloads or runs code.
Fetching a bundle is a data request and does not conflict with "no download of engine code".

**Hidden internal PowerShell.** The baseline design needs none (C# calls WinGet and the Office Deployment Tool directly and uses .NET for ACLs). If any PowerShell is ever used it must be a fixed-content, hidden component with no window, never technician-facing (technical design 4.3).

## 3. Components and boundaries

```mermaid
flowchart LR
  subgraph TECH["TECH session (standard user)"]
    UI["PHD.Installer.App (WPF UI)"]
    CAT["PHD.Installer.Catalogue (verify signed bundle)"]
    REP["PHD.Installer.Reporting (sanitised reports)"]
  end
  subgraph ADMINCTX["Elevated process (ADMIN, via UAC)"]
    HELP["Helper mode of PHD-Installer.exe (elevated)"]
    ENG["PHD.Installer.Engine (preflight, install, verify)"]
  end
  subgraph MACHINE["Machine"]
    WG["WinGet / App Installer"]
    ODT["Office Deployment Tool"]
    LOGS["C:\\ProgramData\\PHD Installer (protected)"]
  end
  subgraph WEB["Static web (Netlify)"]
    PORTAL["Portal: PHD-Installer.exe download, catalogue, profiles, audit viewer (no scripts)"]
    BUNDLE["signed catalogue bundle + signed release manifest (static files)"]
  end
  OFFLINE["Offline signing workstation (IT)\nprivate key never online"]
  UI -- "UAC prompt (ADMIN credentials typed in Windows, never seen by app)" --> HELP
  UI <-- "named pipe, ACL, schema-validated: requests down, live per-app events up" --> HELP
  HELP --> ENG --> WG
  ENG --> ODT
  ENG --> LOGS
  HELP --> LOGS
  PORTAL --- BUNDLE
  OFFLINE -- "signs bundle" --> BUNDLE
  BUNDLE -- "download, then verify with pinned public key" --> CAT
  CAT --> UI
  CAT --> HELP
  LOGS -- "sanitised completion report (readable)" --> REP
```

ASCII equivalent for the key flow:

```
 IT (offline)        Netlify (static)         TECH laptop session            ADMIN (UAC)
 sign bundle ----->  bundle + .sig  ----->   App verifies bundle
 (private key        (public, no secrets)    UI: profile, apps, review
  stays offline)                                  |  runas (UAC, ADMIN typed in Windows)
                                                  v
                                             Helper (elevated, ADMIN context)
                                              1 re-verifies bundle + expiry + sequence
                                              2 re-validates request vs catalogue
                                              3 protected folders, mutex
                                              4 resolves WinGet in THIS context
                                              5 install -> verify -> retry rules
                                              6 full logs (admin only) + summary
                                                  | sanitised events over pipe
                                             UI shows progress, results, report
```

| Component | Runs as | Trusts | Must never |
|---|---|---|---|
| `PHD.Installer.App` | TECH | Nothing from the portal without signature check | Hold admin rights, see credentials, execute installs itself |
| `PHD.Installer.Elevation` | ADMIN (elevated) | Only the signed bundle and its own checks, never the UI | Accept a path, command, URL or free text from the UI |
| `PHD.Installer.Engine` | Inside the helper | Catalogue values | Run anything not derived from a verified catalogue entry |
| `PHD.Installer.Catalogue` | Both | The pinned public key(s) | Fetch code, follow redirects to unknown hosts, accept an expired or lower-sequence bundle |
| `PHD.Installer.Reporting` | Both | | Include computer or user names in the user-readable report |
| Portal | Browser | | Hold any private key, any secret or any audit data it receives from a server; generate, host or recommend a `.cmd`, `.bat` or `.ps1` as the product |

## 4. Security boundaries

1. **Network to machine:** everything downloaded (bundle, WinGet packages, Office via ODT) is verified before use; the catalogue is verified by signature; WinGet verifies its own manifest hashes.
2. **TECH to ADMIN:** the UAC boundary. Only validated, schema-limited requests cross it.
3. **Machine-wide state:** `C:\ProgramData\PHD Installer` with the Phase 2B protected ACL model (SYSTEM and Administrators only; a separate sanitised summary folder readable by users).
4. **Offline to online:** the signing key exists only on an offline workstation. The browser, the repository and Netlify never hold it.

## 5. What is static and what needs a backend

| Feature | Static (zero cost) | Needs a backend |
|---|---|---|
| **Access to `PHD-Installer.exe`**: download page, version, SHA-256, release notes | Yes (static page plus a hosted or linked file; see 2B) | |
| Browse catalogue, profiles, publishers, versions, hashes, verification methods | Yes (reads the signed bundle) | |
| Department profiles | Yes (part of the bundle) | |
| Application approvals and change history | Yes: approvals are reviewed commits plus a signed release; history is Git history and release records | A workflow UI with approver login would need a backend; not recommended |
| Application lifecycle (proposed, approved, deprecated) | Yes (a field in the signed catalogue) | |
| Provisioning request builder (department, apps, machine label) | Yes: produces a request file locally in the browser | Online approval of each request |
| Audit history and dashboard | **Local only:** an audit viewer loads report files chosen by the user and aggregates them in the browser. Nothing is uploaded | Automatic central collection, real-time dashboard, cross-device queries |
| Device inventory and single-use request tracking across devices | No | Yes |
| Portal login and role-based access | Not on the free tier as far as I could verify (see register) | Yes |

**Recommendation: no backend now.** A backend would hold audit data about people and devices (a data-protection question for the DPO), would need authentication, uptime and maintenance, and nothing in the first release requires it. If the need is proven later, a free-tier option is discussed in the register with its limits.

## 6. Data flows

1. **Release:** IT edits the catalogue by reviewed commit; an approver signs the bundle offline; the signed bundle is committed as static files; the portal and the app both read it.
2. **Provision:** the app loads the bundle (bundled at build time and/or downloaded), verifies signature, key ID, expiry and sequence; the technician selects a profile and apps; the app asks for elevation; the helper repeats verification and validation, then runs the session orchestrator; for every application the helper emits ordered structured events (state, operation, timestamps, measurable progress only when real) that the dashboard renders live in its single window; the helper writes protected logs, a JSON report and a sanitised summary, and a sanitised session snapshot that lets a restarted UI re-attach.
3. **Audit:** the sanitised completion report goes to IT by the channel PHD already uses (decision needed); the portal's audit viewer reads such files locally.

## 7. Assumptions (not verified)

- Windows 11 64-bit primary, Windows 10 64-bit secondary if in the fleet; Windows PowerShell 5.1 present.
- WinGet works for an elevated ADMIN account in some supported way. **This is the open question RD-03 and RD-04 answer, and the 3.0 design has alternatives if it fails** (`PHD-3.0-TECH-ADMIN-ELEVATION-DESIGN.md`).
- PHD can distribute the app by a channel IT controls (USB, internal share or existing Microsoft 365 storage) and can publish its signing public-key fingerprint out of band.
- New laptops may not be enrolled in any management system when the tool runs; therefore the tool does not rely on pre-installed trust.
- Windows 11 **Smart App Control** (if enabled on a fresh image) may block an app signed with a non-public certificate. **Not verified; must be tested on a clean Windows 11 image before any pilot.**

## 8. Principal risks

| Risk | Impact | Treatment |
|---|---|---|
| Phase 2B behaviour on Windows is unproven | The 3.0 engine would inherit untested assumptions | Phase 0 gate: RD-01 to RD-07 reviewed first |
| WinGet unavailable to the ADMIN context | Machine-wide installs fail | Elevation design: provisioning for all users, profile preparation, controlled vendor installers (D3), none assumed |
| No public code-signing trust | Warnings, possible Smart App Control block | Documented limitation; managed-machine trust; test early |
| Software private key (no HSM) | Weaker key protection than hardware custody | Offline workstation, encrypted storage, two-person custody; use an already-owned hardware token if one exists; do not purchase |
| Scope growth ("enterprise-grade") | Cost and complexity | Static portal, no backend, small helper, incremental porting |
| Single-file `PHD-Installer.exe` may extract native files to a user-writable folder at start | An elevated process loading files a standard user can modify | **Open technical issue**: test self-extraction behaviour of a self-contained single-file WPF publish in Phase 2; if unacceptable, choose between side files in a protected folder and a different packaging (decision) |
| Live monitoring depends on what WinGet and ODT expose | Some progress cannot be measured | Honest display rule: operation and elapsed time, never invented percentages; measurability tested per method |
| .NET lifecycle | .NET 8 and 9 reached end of support on 10 November 2026 | Target .NET 10 LTS (supported to November 2028) |

## 9. Repository structure (evaluation of the proposal)

The proposed layout is sound as a **target**. Recommendation: adopt it **additively** and **do not move anything yet**:

- `apps/desktop/*` and `shared/*` are new folders added in the later phases.
- `apps/portal` is a **new folder** for the 3.0 portal (not yet created). `site/` is the Phase 2B generator and is **not** the 3.0 portal; `netlify.toml` still publishes `site/`, so nothing of 3.0 may be published under today's configuration. Repointing the publish directory is a deployment change that needs your separate approval.
- The Phase 2B `.cmd` generator is legacy, kept in the repository only (decision 23), **never the primary experience and never in the 3.0 portal**; its retirement needs approval.
- `installer/phase-2b-reference/` is the proposed home for the current `installer/`; moving it is deferred; the generator stays in the repository only (decision 23).
- `tests/{unit,integration,security,windows}` is adopted for new tests; existing tests stay where they are until a move is approved.
- `docs/{architecture,security,migration,release}` is adopted; the ten 3.0 documents live in `docs/3.0/` for now and are filed into those folders when the structure is approved.

## 10. Unresolved decisions

Listed in `PHD-3.0-ARCHITECTURE-DECISIONS.md` (section 3). The ones that block Phase 1 are the engine strategy, the approach to hosting the app download, and whether the Phase 2B generator stays as a fallback.

## Design review remediation note (2026-11-23)

Six review findings are resolved in the new documents listed in `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`. Architecture consequences: five signing mechanisms (S1 to S5) with no assumed internal CA; an offline verification procedure with role separation; an acknowledged extra IT placement step; a write-ahead session journal with no silent repeat; and a verification model in which an exit code never equals success.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Signing wording corrected (no internal CA); remediation note added. |
