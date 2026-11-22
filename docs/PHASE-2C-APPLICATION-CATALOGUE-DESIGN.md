# Application Catalogue, Department Profiles and Approval Workflow: Design

**Status: DESIGN ONLY. Nothing here changes the installer, the registry or the page.** Per your decision 5, Phase 2C implementation does not start until RD-01 to RD-07 are completed and reviewed. This document prepares that work without adding any application, any package ID or any code.

Constraints honoured: the six approved applications are preserved exactly; no unverified application is introduced; the one-file installer objective stays; no unnecessary complexity (every addition below is justified by a rule you have already set).

---

## 1. What exists today (Phase 2B registry 1.1)

Six approved entries, each with: `id`, `name`, `publisher`, `desc`, `method` (`winget` or `office`), `wingetId`, `tile`, `hue`, `verify` (`displayNameRegex`, `files`), `minFreeMB`, `timeoutMinutes`. Office settings and log policy sit beside the list. Approval is implicit: being in the file means approved, and the file is deeply frozen and changed only by reviewed commit.

## 2. Proposed catalogue entry (registry 1.2, for Phase 2C)

Only fields that a rule or the UI needs. Everything else stays out.

| Field | Why it earns its place |
|---|---|
| `id` | Existing. Pattern `^[a-z0-9-]{1,40}$` |
| `name`, `publisher`, `desc` | Existing |
| `category` | Groups the catalogue on the page. Fixed list: Productivity, Communication, Utilities, IT and support, Security and remote access, Data and analytics, Development |
| `method` | Existing: `winget`, `office`. `msi` and `exe` stay **rejected by the validator** until D3 controls exist and are tested |
| `wingetId` | Existing. Required for `winget`, forbidden otherwise |
| `scope` | `machine` or `user`. Recorded and checked against verification. Today everything is machine-wide (ADR-B10 is still open) |
| `arch` | Allowed architectures (`x64`). Preflight skips with a reason |
| `verify` | Existing shape. Plus `type` so each app names its check (`file-version`, `uninstall-entry`, `c2r`) |
| `version` | Version information, informational only (D5: no upgrades). `policy`: `latest-from-source` (what WinGet offers) or `pinned` (exact version, only with a recorded reason); `minimum` (optional, used by verification); `observed` (version seen during approval testing, with date) |
| `restart` | `never`, `maybe`, `required`. Improves status wording; informational |
| `security` | `standard`, `elevated-risk`, `restricted`. `restricted` apps (for example remote-access tools) need an extra approval note and show a warning on the page |
| `minFreeMB`, `timeoutMinutes` | Existing (decision 2) |
| `approval` | `status` (`approved`, `pending`, `rejected`), `by`, `date`, `evidence` (a reference to the evidence file, section 5) |
| `tile`, `hue` | Placeholders until the PHD brand assets exist (D8). Real icons replace them in Phase 2D |

**Validation rules (a test plus a check in the generator, nothing new at runtime):**
1. IDs unique and well formed; no unknown fields; categories from the fixed list.
2. `winget` entries have a `wingetId` matching `^[A-Za-z0-9._+-]+$`; no other method may carry one.
3. **Only `approved` entries can be selected, put in a profile or reach the installer.** `pending` entries may be displayed greyed out, labelled "pending approval", never tickable.
4. `msi` and `exe` entries fail validation (D3).
5. Every `approved` entry has `approval.by`, `approval.date` and an `approval.evidence` path that exists in `docs/approvals/`.
6. A `restricted` entry must also carry a non-empty `approval.note`.
7. The generator never writes or changes approval data. It only reads it.

**Why the approval data stays in the same frozen registry:** the registry is already reviewed by commit, already tested, and (after the signing design) already compiled into the signed engine. A separate database or admin screen would add a server, a login and a new attack surface that nothing requires.

## 3. Department profiles

Moved to its own document: **`DEPARTMENT-PROFILE-DESIGN.md`** (profile schema, the five starting profiles, mapping rules, validation rules, the information I need from PHD). The rule that matters here: **a profile lists IDs only and can never bypass approval**; only `approved` entries expand into a build.

## 4. Application verification checklist (ten candidates, all PENDING)

**None of these applications is approved or added.** No package ID is recorded anywhere in this project for them, because none has been verified. An ID enters the registry only after real `winget show --id <ID> --exact` output from a test machine exists. "To confirm" below means I have not verified it.

### 4.1 Checklist applied to every candidate (record the answer and evidence for each)

| # | Check | Evidence kept in `docs/approvals/<app-id>/` |
|---|---|---|
| C1 | Vendor identified; official download or catalogue page recorded | `publisher-check.md` |
| C2 | Install route chosen: WinGet, Office handler, or a D3-controlled MSI/EXE (blocked today) | `decision.md` |
| C3 | Exact package identifier read from real `winget search`/`winget show --exact` output (never typed from memory) | `winget-show.txt` |
| C4 | Publisher and manifest source confirmed; installer URL host, SHA-256 and Authenticode signer recorded | `publisher-check.md` |
| C5 | Licence terms and who owns licences; redistribution or enterprise-deployment terms; cost | `security-review.md` |
| C6 | Scope: machine-wide install possible under the elevated admin account; per-user behaviour; architecture (x64) | `test-record.md` |
| C7 | Security review: services, drivers, startup entries, network behaviour, remote-access or tunnelling capability, update mechanism, data-protection implications (DPO) | `security-review.md` |
| C8 | Clean-install test on the controlled Windows 11 (and 10 if in fleet): exit codes, restart behaviour, time taken | `test-record.md` |
| C9 | Already-installed test and standard-user usability test | `test-record.md` |
| C10 | Verification rules calibrated with `tools/Get-InstallState.ps1` before and after install (executable path, uninstall name) | `state-before.json`, `state-after.json` |
| C11 | Timeout and disk-space values proposed from observed install time | `test-record.md` |
| C12 | Uninstall and configuration behaviour noted (the tool never uninstalls, D4/D5) | `test-record.md` |
| C13 | Approver sign-off (D2); second approver where `security` is `restricted` | `decision.md` |

### 4.2 Application-specific flags

| Candidate | Likely route (to confirm) | Special licensing | Security review | Configuration needed | Installation-method concern |
|---|---|---|---|---|---|
| Microsoft Teams | WinGet or Microsoft's own bootstrapper | Needs a Microsoft 365 tenant licence that includes Teams | Standard; tenant and external-access policy | Tenant sign-in; machine-wide versus per-user behaviour of the current Teams client | **Which Teams product and installer is current must be confirmed**; Microsoft has changed Teams installers, so do not assume |
| Adobe Acrobat Reader | WinGet candidate | Free to use; **enterprise redistribution may require Adobe's distribution agreement** (confirm) | Standard; PDF handler change and bundled offers to check | Default PDF handler policy | Exact package and variant to confirm |
| 7-Zip | WinGet candidate | Open source licence; confirm terms for business use | Standard | None expected | Exact package, publisher and x64 variant to confirm. Overlaps WinRAR (already approved): confirm whether both are wanted |
| Microsoft OneDrive | WinGet or Windows component | Included with Microsoft 365 / Windows; no extra licence expected | Data protection: file sync of company data, **Known Folder Move** policy | Tenant sign-in, sync policy | Often already present; per-machine versus per-user installer must be confirmed. Verification must not mistake the per-user client for a machine-wide install |
| Microsoft PowerToys | WinGet candidate | Open source licence | Standard to elevated-risk (system-level utilities); review modules that change system behaviour | Default module set | Per-user versus machine-wide installer to confirm |
| Power BI Desktop | WinGet or Microsoft Store | Desktop is free; **publishing and sharing need Power BI licences** (confirm) | Data-protection review: connects to company data sources | Data-source and workspace policy | **Source (WinGet versus Store) must be confirmed**; Store apps behave differently under elevated or different accounts |
| Notepad++ | WinGet candidate | Open source licence | Standard; plug-in mechanism to review | None | Exact package and publisher to confirm |
| Visual Studio Code | WinGet candidate | Free for use; confirm Microsoft licence terms for business | Elevated-risk: extensions marketplace and arbitrary code execution; a policy on extensions is needed | Extension and telemetry policy | **System versus user installer** must be confirmed; only the machine-wide one fits D6 |
| FortiClient VPN | No verified WinGet route | **Needs Fortinet gateway; managed features need Fortinet licensing** (confirm) | **Restricted**: network and VPN client, drivers, certificates | **Gateway, profile and certificate configuration; the tool must not hold or configure secrets** | Likely a controlled MSI/EXE, which is **blocked until D3 controls exist and are tested** |
| Cisco Secure Client | No verified WinGet route | **Licensed distribution; Cisco account and licences needed** (confirm) | **Restricted**: VPN client, drivers, modules | **VPN profile and module selection; no secrets in the tool** | Likely a controlled MSI, **blocked until D3**; the installer file is not publicly redistributable (confirm) |

Summary of what needs more than a normal WinGet approval: **FortiClient VPN and Cisco Secure Client** (D3-controlled methods, licensing, restricted classification); **Visual Studio Code** (extension policy, system installer); **Power BI Desktop** (source and licensing); **OneDrive** and **Teams** (tenant configuration, scope); **Adobe Acrobat Reader** (redistribution terms). 7-Zip, Notepad++ and PowerToys look simplest but still require the full checklist.

## 5. Approval workflow (D2: IT administrator only)

States: `proposed` → `under review` → `approved` or `rejected`. Later: `deprecated`.

Steps for every addition or change:
1. **Request** recorded (who, why, which departments, licence owner).
2. **Publisher verification:** the vendor's own site and signing identity; for WinGet, the package's publisher and the manifest source.
3. **Package and source validation:** `winget show --id <ID> --exact` output saved verbatim; installer URL host, hash and signature recorded; for any future `msi` or `exe`, the D3 controls (approved HTTPS host, SHA-256, publisher signature, fixed arguments).
4. **Security review:** scope, services created, startup entries, network behaviour, remote-access capability (sets `security`), licence and data-protection implications (the DPO role applies where personal data is involved).
5. **Test on the controlled Windows environment:** clean install, already-installed run, standard-user check, restart behaviour, verification rules calibrated with `tools/Get-InstallState.ps1`, uninstall behaviour noted. Evidence saved.
6. **Registry change by pull request:** adds the entry with `approval.status = approved`, `by`, `date` and the evidence path, plus tests. The PR template carries the checklist above.
7. **Approver sign-off** by the IT administrator named in D2. The author of the change cannot be the only approver.
8. **Release:** after the signing design is in force, a new signed engine is cut (the registry is compiled into it); until then, a new unsigned development build is cut for isolated testing only.
9. **Review cycle:** each approved app is re-reviewed on a set interval (proposed: every six months) and when its publisher announces a breaking or security change. Removal or `deprecated` status takes effect on the next release.

Evidence folder (proposed): `docs/approvals/<app-id>/` containing `winget-show.txt`, `publisher-check.md`, `security-review.md`, `test-record.md`, `decision.md`.

## 6. Migration plan (applies only after RD-01 to RD-07 are reviewed)

1. Add schema fields and the validator with the six existing entries migrated (no behaviour change; goldens regenerate deliberately).
2. Add the profile list with the table in 3.1 and the generator expansion rule.
3. Add the `approval` block to the six existing apps with their evidence references (the six were approved before this workflow existed, so their entries are marked as grandfathered and their real-device calibration records become their evidence).
4. Page changes (category grouping, profile picker, pending display) belong to Phase 2D and wait for brand assets.
5. Add candidates one at a time, only through section 5.

## 7. What I deliberately did not design

- A database, admin screen or login for approvals (the reviewed commit is the approval).
- Automatic discovery of packages or free-text package entry (violates D2 and D3).
- Upgrade management (D5: missing apps only).
- Per-user (non-machine) installs.

## 8. Decisions I need from you (only the ones that block 2C)

1. The department list and the department-to-profile mapping (3.2).
2. Whether AnyDesk may appear in any profile other than IT Support.
3. Approver name(s) for D2 and whether a second approver is required.
4. Review interval for approved applications.
5. The first candidates you actually want approved, in order, so verification effort is spent where it matters.
