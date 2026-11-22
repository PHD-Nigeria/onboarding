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

A profile is a named list of catalogue IDs that pre-ticks the page. It is a convenience, never an authority.

Rules:
- A profile lists IDs only. At build time it expands to its **approved** members. Pending members appear as "not available yet" and are never included, so **a profile cannot override approval**.
- The admin picks a profile, sees the expanded list, can add or remove approved apps, reviews, then generates.
- The profile name that reaches the installer is a label copied from the registry; it is not free text.
- A profile can `extend` one other profile (single level, no cycles, validated).
- Profiles change only by reviewed commit, like apps.
- The report already has a `profile` field (null today) ready for the label.

### 3.1 Starting profiles and mapping to the six approved applications

Using only the six applications that exist today:

| Profile | Purpose | Approved members today | Waiting for approval (design only, no IDs) |
|---|---|---|---|
| Standard Employee | Default laptop | Google Chrome, Microsoft 365 Apps, VLC Media Player, WinRAR | PDF reader, an alternative archive tool, collaboration client |
| Management | Standard plus remote-support convenience | Standard Employee set | Collaboration client, cloud-file sync client |
| IT Support | Technician laptop | Standard Employee set plus AnyDesk and HP Support Assistant | Editors and developer utilities |
| Finance | Standard plus analytics | Standard Employee set | Analytics desktop client (only where licensed and approved) |
| Operations | Standard only | Standard Employee set | none |

AnyDesk is `security: restricted`. It is **not** in Standard Employee, Management, Finance or Operations in the table above. Its inclusion in a profile other than IT Support needs your explicit decision, and the install must be checked not to enable unattended access (an open verification item from the Phase 1 assessment).

### 3.2 Department-to-profile mapping (needs PHD input)

I do not know PHD's department list or which software each department is licensed for, and I will not guess. The table to complete:

| PHD department | Profile | Extra approved apps | Licence or policy owner | Confirmed by |
|---|---|---|---|---|
| (to be supplied) | | | | |

Questions for you: the department list; which departments get a non-standard profile; who owns licensing for each non-standard application; whether profiles are per department or per role.

## 4. Candidate applications (all PENDING, none approved, none added)

Taken from the Phase 1 assessment. **No package ID is recorded here, because none has been verified.** An ID enters the registry only after real `winget show --id <ID> --exact` output exists on a test machine.

| Candidate | Route to determine | Open questions before approval |
|---|---|---|
| Microsoft Teams | WinGet, or Microsoft's official bootstrapper | Which Teams product; machine-wide versus per-user behaviour; tenant policy |
| Adobe Acrobat Reader | WinGet candidate | Exact package and variant; machine scope |
| 7-Zip | WinGet candidate | Exact package; publisher; x64 |
| Microsoft OneDrive | WinGet or OS component | Often present already; per-machine versus per-user; Known Folder Move policy |
| Microsoft PowerToys | WinGet candidate | Scope |
| Power BI Desktop | WinGet or Store | Source; licensing; Finance approval |
| Notepad++ | WinGet candidate | Exact package; publisher |
| Visual Studio Code | WinGet candidate | System versus user installer |
| FortiClient VPN | No verified WinGet route | Controlled MSI/EXE (D3), source, signature, VPN policy. Do not configure |
| Cisco Secure Client | No verified WinGet route | Controlled MSI, licensed distribution, security approval. Do not configure |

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
