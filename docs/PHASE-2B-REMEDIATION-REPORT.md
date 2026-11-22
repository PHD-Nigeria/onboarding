# Phase 2B Remediation Report

Branch `phase-2b/installer-reliability`. Base for this round: commit `9eedc3d` (the branch tip when this round started; I inspected the repository and the working tree was clean). The commit that carries this round is the current branch tip (`git log -1`). Nothing is pushed, merged into `main` or deployed. Build `2.0.0-dev.2b.1`, channel `unsigned-development`, registry `1.1.0`.

This round **changed no shipped code** (`installer/`, `site/`). It added the documents you listed, one execution guide, a profile design with example data, and 18 design-rule tests. The installer changes from your two earlier decisions (log security, timeouts) were committed before this round (`5e9aa3f`) and are reported below with their evidence so this report stands alone.

## 1. Approved change A: log security (implemented in `5e9aa3f`)

| Requirement | Implementation | Evidence level |
|---|---|---|
| Restrictive ACLs | Root, `logs` and `state`: owner Administrators, inheritance off, SYSTEM and Administrators full control; no Users access. Optional extra readers by SID (`LOG_POLICY.readerSids`, empty today) | Mocked (ACL calls faked) |
| Validate after creation | The installer reads back the ACL and aborts (exit 2) if it differs from the specification | Mocked |
| Detect insecure inheritance | Inheritance must be off and no unexpected principal present, else abort | Mocked |
| Symbolic links, directory replacement | Refuses reparse points, files in place of folders, and an untrusted owner (exit 2) | Mocked |
| No sensitive data in errors | Error messages carry reason codes, not paths or account names | Mocked, partial |
| Sanitised completion report | `summary\completion-<time>.json`: schema 1, allow-listed keys only (no computer or user names, paths or command output); the folder gives standard users read access | Mocked. Standard-user access needs RD-07/RD-59 |

"Do not weaken permissions to make logging work": if the protected folder cannot be created or verified, the run stops.

## 2. Approved change B: timeouts (implemented in `5e9aa3f`)

Chrome, VLC, WinRAR 15 minutes; AnyDesk 20; HP Support Assistant 30; Microsoft 365 90; Office Deployment Tool download 15. Values live in the trusted registry (`timeoutMinutes`), validated 1 to 240 by the generator. On timeout the tool waits a further 120 seconds and then checks reality: **finished late** is judged by its real exit code and machine state; **still running** becomes *Requires manual intervention* (`timeout-still-running`), is never retried and never killed. Only WinGet's read-only `--version` and `source list` queries may be stopped (60 s). Retry offers are preceded by a state check, so an app that is now present is verified and dropped. The tool never restarts Windows. Results and reports carry a `Timeout` field. Tests: normal completion, timeout, late completion, still-running, retry after timeout (all mocked).

## 3. Real Windows testing (RD-01 to RD-07)

Prepared, **not run**. `docs/WINDOWS-RD-01-TO-RD-07-EXECUTION-GUIDE.md` has the script safety review (both scripts read-only; findings listed), exact commands, expected output, PASS/FAIL rules and the two tests that install software (RD-06, RD-07, Chrome only). `docs/RD-01-07-RESULTS.md` is the blank results record. No result has been invented.

## 4. Signing architecture (design only)

`docs/SIGNING-ARCHITECTURE-PROPOSAL.md` (updated this round) now covers every item in your list: two-part layout, Authenticode and publisher pinning, SHA-256 binding, verification-to-execution protection, selection validation and command-injection defence, certificate and key custody, signing permissions, expiry and renewal, revocation, timestamping, **signing audit records** (new), runtime properties, Netlify and public/private separation, a **threat model** (new: website, GitHub account, selection, installer, certificate, package substitution, rollback, local tampering), and **operational workflows** (new: developer, release, IT distribution, verification procedure, incident). **Recommendation: Option A** (one file, two logical parts, signed engine with the full registry inside, offline signing, no Netlify build step), launched from a verified file, with engine expiry. Nothing is implemented. Seven decisions are listed in section 17.

## 5. Phase 2C (design only)

`docs/PHASE-2C-APPLICATION-CATALOGUE-DESIGN.md` (schema with all fifteen requested fields, including a new version-information field; validation rules; approval workflow; migration plan; a thirteen-point verification checklist and per-application flags for the ten candidates). `docs/DEPARTMENT-PROFILE-DESIGN.md` (five profiles, eight rules, example data `docs/design/profiles.example.json`). No application was added, no package ID recorded, the registry is untouched. Special handling identified: FortiClient VPN and Cisco Secure Client (controlled MSI/EXE under D3, which is blocked; licensing; restricted classification), Visual Studio Code (extension policy; machine-wide installer), Power BI Desktop (source and licensing), OneDrive and Teams (tenant configuration, scope), Acrobat Reader (redistribution terms).

## 6. Tests

See `docs/UPDATED-TEST-EVIDENCE.md`. **Linux, PowerShell 7 and mocks only. Not Windows evidence.**

| Run | Total | Pass | Fail | Skipped |
|---|---|---|---|---|
| With PowerShell 7 | 145 | 145 | 0 | 0 |
| Without PowerShell | 145 | 69 | 0 | 76 (reported as skipped) |
| Mutation check | 25 | 25 caught, 0 survived | | |

Regressions: none. The 127 existing tests are unchanged and pass; the golden installers did not change (shipped code is untouched this round).

## 7. Security findings

1. **The unsigned `.cmd` starter remains the trust anchor, even after signing the engine.** A modified starter can skip verification. Only a hash comparison or a signed EXE (option C) closes this. SmartScreen warnings also remain.
2. **The current build is unsigned.** Acceptable only for isolated IT testing (M1c).
3. **ACL, summary-access, mutex and elevation behaviour are verified only against fakes.** Each is a Windows detail.
4. **Captured installer output** goes to files in the protected `state` folder (admin-only). Whether those temporary files are removed afterwards, and that `Start-Process` redirection behaves on Windows PowerShell 5.1, need confirming in RD-06.
5. **AnyDesk** may enable unattended access depending on its installer defaults (open since Phase 1); it stays restricted to the IT Support profile in the design.
6. **WinGet community source:** a compromised upstream manifest is outside this tool's control; the approval workflow reviews each package.
7. **Engine expiry** (proposed) uses the laptop clock, so it is hygiene, not a boundary.
8. **Detection rules and WinGet exit codes are planned values**, not observed on a device.

## 8. Known limitations

No Windows evidence. No certificate. No PHD brand assets (D8). No named IT provisioning reader SID. No department list. WinGet exit-code table from a third-party copy of Microsoft's list. Detection paths unconfirmed. The six applications are exactly as approved.

## 9. Outstanding

RD-01 to RD-07 on real Windows; then the wider plan (RD-08 to RD-62). Your answers to the signing decisions (`SIGNING-ARCHITECTURE-PROPOSAL.md` section 17) and the catalogue and profile questions.

## 10. Recommendation

See `docs/PROJECT-STATUS-AND-GO-NO-GO.md`. Short form: **NO-GO** for staff laptops, production, deploy or `main`; **GO** for RD-01 to RD-07 in the controlled environment; **NO-GO** for Phase 2C implementation and for the signing implementation until the respective gates are passed.

**Stopping here for your approval before any signing implementation or Phase 2C work.**
