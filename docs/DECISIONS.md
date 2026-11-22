# PHD Onboarding Tool: Architecture Decision Record

Owner and approver: Uche Obilom (IT administrator, Head of Technology, PHD Nigeria)
Recorded: 22 November 2026, with the Phase 2 approval.

Status values: **Accepted** (owner approved, direction fixed) / **Implemented** (code exists and tests pass) / **Open** (needs a further decision before building).

## Owner decisions

| ID | Decision | Status | Where it lands |
|---|---|---|---|
| D1 | Signed PowerShell payload with signature verification and integrity checks. This is **not** the same as signing the CMD wrapper. Evaluate a signed standalone executable as a longer-term option. **Do not claim this eliminates SmartScreen warnings.** | Accepted. Not yet implemented. Layout needs owner sign-off (see DESIGN-DECISIONS-FOR-APPROVAL M1) | Phase 2E |
| D2 | Application approval is by an IT administrator only. Every addition needs publisher verification, package/source validation, security review, testing and an approved registry change. | Accepted. Schema support comes in Phase 2C | Phase 2C |
| D3 | MSI and EXE handlers are approved with strict controls: approved HTTPS sources, SHA-256 verification, publisher signature verification where supported, controlled installation arguments, no arbitrary URLs or commands. | Accepted. Nothing built. Handlers stay blocked until the controls exist and are tested | Phase 2C and 2E |
| D4 | Never automatically uninstall, replace or overwrite an existing Office installation. Detect, verify and report. Flag incompatible or uncertain installations for manual intervention. | **Implemented in 2B (mocked tests only).** Existing Office is detected and verified, never changed. Other, MSI or uncertain Office gives *Requires manual intervention*. Real-device test needed | Phase 2B |
| D5 | Default is to install missing applications only. No automatic upgrades. Any future upgrade feature must be an explicit, administrator-controlled operation. | Accepted. Current behaviour already matches | Retain |
| D6 | Use an authorised IT administrator account for machine-wide installs. Resolve the WinGet per-user registration and execution-context issues explicitly. Distinguish original user, elevated administrator and installation target. | **Implemented in 2B (mocked tests only).** Identities are distinguished and logged; WinGet is resolved explicitly in the elevated context. **Not proven on Windows** | Phase 2B |
| D7 | Keep the no-build-step architecture. Separate the installer template from the application registry. The generated CMD must remain completely self-contained at runtime. | **Implemented in 2A** (ADR-A1, ADR-A2) | Done |
| D8 | Use official PHD branding assets. Do not invent brand colours or logos. | Accepted. **Blocked on assets.** No new brand colours or logos have been added. The current placeholder colours and letter tiles are not PHD branding | Phase 2D |

## Conditions on the work

1. Preserve the existing working architecture wherever possible.
2. Do not deploy to production. Do not merge into the production branch without owner approval.
3. Do not add unverified application IDs.
4. Do not report mocked tests as real Windows validation.
5. Document architectural changes and unresolved limitations.
6. Provide evidence for each completed phase.
7. Present any material design decision that could affect the one-file installer architecture before implementing it.

## Phase 2A engineering decisions

| ID | Decision | Reason | Status |
|---|---|---|---|
| ADR-A1 | The PowerShell engine is a real file, `installer/engine.ps1`, with the CMD header in `installer/header.cmd`. | It can be parsed, linted, diffed and, later, signed as a file. It was previously a string inside JavaScript. | Implemented |
| ADR-A2 | `tools/inline-template.js` copies those sources into `site/js/template.js` **at commit time**. A test fails if the two are out of step. Netlify does not run it. | A page opened from disk (`file://`) cannot `fetch()` other files, and the owner requires no build step. | Implemented |
| ADR-A3 | Only `site/` is published (`netlify.toml`: `publish = "site"`). Tests, golden installers, docs, sources and tools are not served. | Publishing the repository root would expose them as public URLs. | Implemented |
| ADR-A4 | Registry entries and Office settings are deeply frozen, not just the outer array. | The outer freeze alone let an entry be edited at runtime. | Implemented |
| ADR-A5 | Golden installers (`tests/golden/`) are the refactoring contract. Any change to generated output must be deliberate and regenerated with `npm run golden`. | Proves refactors do not change what laptops receive. | Implemented |
| ADR-A6 | Security headers and a strict CSP are set in `netlify.toml`. Google Fonts is allowed for now. | Hardening. Self-hosting the font is a Phase 2D item. | Implemented, **untested in a real browser** |
| ADR-A7 | Work happens on branch `phase-2a/foundation`. `main` holds only the v1 baseline. Nothing is pushed or deployed. | Owner condition on production. | Implemented |

## Phase 2B owner decisions

| ID | Decision | Status |
|---|---|---|
| M1a | Two-part installer approved: a fixed signed PowerShell engine plus a separate application selection list. The engine validates every selected ID against its internal trusted registry. Integrity verification must protect against modification between verification and execution. | Accepted. **The final signing layout is NOT implemented.** The detailed design must be presented and approved first. Phase 2B only keeps the engine and the selection data in separate, clearly marked blocks so the split stays possible |
| M1b | Pursue a publicly trusted organisational code-signing certificate. Protect the private key with an appropriately secure signing arrangement. Do not assume the certificate exists. | Accepted. No certificate has been acquired. Nothing assumes one |
| M1c | Unsigned builds are allowed only for development and isolated IT testing. They must not be distributed to staff laptops or treated as production releases. | Accepted and enforced in the product: the build channel is `unsigned-development`, shown on the page, on the installer screen, in the log and in the JSON report |
| M3a | Preferred operating model: a technician on a standard authorised account supplies separate IT administrator credentials when UAC asks. WinGet's per-user registration and execution context must be resolved explicitly. Do not assume WinGet exists under the elevated account. Test both administrator-login and standard-user-with-elevation. | Accepted. Implemented and tested **with fakes only**. Both scenarios are in `docs/REAL-DEVICE-TEST-PLAN.md` and must be run on real Windows |

## Phase 2B engineering decisions

| ID | Decision | Reason | Status |
|---|---|---|---|
| ADR-B1 | The engine has three marked sections: data, **Probes** (every function that touches Windows, named `Probe-*`), **Logic**, **Run**. Tests replace the probes with fakes. No test hook exists inside the shipped installer. | Lets the real decision logic be tested on Linux without weakening the shipped file. It also shows exactly which code can only be proven on Windows. | Implemented |
| ADR-B2 | The unelevated process passes the original user's name and SID to the elevated process as a base64url token in a command-line argument (`PHD_CTX`). It is validated by regex and used for labels in the log and report only. No decision depends on it. | Environment variables do not reliably survive elevation with different credentials; an argument does. A forged token can only change a label. | Implemented, **real-device check needed** |
| ADR-B3 | "Verified" means the executable exists **or** a machine-wide (HKLM) uninstall registration matches. The report records which (`both`, `executable`, `registration`). Per-user installs are not counted. | The task is a machine-wide install for all users. Two independent signals reduce false positives, and either alone avoids false failures from one wrong guess. | Implemented. **Paths and name patterns are planned values, not confirmed on a device** |
| ADR-B4 | Statuses: *Installed and verified*, *Already installed and verified*, *Installed but verification failed*, *Failed*, *Skipped*, *Requires restart*, *Requires manual intervention*. `Ok` is true only for the first two. | Success must mean verified. This changes v1: an Office skip is no longer counted as OK, and WinGet exit 0 alone is no longer success. | Implemented |
| ADR-B5 | Retry is offered only for retryable results, only after a full pass, at most 3 rounds, and every round re-checks the machine first so a verified app is never reinstalled. WinGet is re-resolved each round. | Prevents loops, protects D5, and lets a technician fix WinGet or disk space between rounds. | Implemented |
| ADR-B6 | One installer at a time via the named mutex `Global\PHDOnboardingInstaller`, taken after elevation and before any log is created. An abandoned mutex counts as free. | Two parallel WinGet or Office runs corrupt each other. | Implemented. Tested with real processes on Linux .NET. **Windows behaviour unverified** |
| ADR-B7 | `C:\ProgramData\PHD Onboarding` is owned by Administrators, inheritance off, SYSTEM and Administrators full, Users read and execute. A link (reparse point), a file, an untrusted existing owner, or an ACL failure aborts the run with exit code 2. Office configuration goes in the protected `state` subfolder. | Stops a standard user planting a link or file where an administrator process writes. | Implemented. **ACL calls cannot run on Linux; real-device check needed** |
| ADR-B8 | The JSON report is now schema 2: an object, not an array. The four v1 per-app fields are kept. | The report needs run, machine, context and preflight data. Anything reading v1 reports must change. | Implemented (breaking) |
| ADR-B9 | Exit codes: 0 all verified; 1 something needs attention; 2 blocked or not run (another installer running, unsafe log folder, unsupported Windows); 3 administrator permission not obtained. | Lets a wrapper or ticket automation react. | Implemented |
| ADR-B10 | `--scope machine` is **not** added to WinGet commands yet. Verification detects whether the result is machine-wide. | The effect of the flag differs per package and is untested here. Decide after real-device results. | Open |
| ADR-B11 | A Click-to-Run Office record that lists no product is treated as *uncertain* and flagged, not as "no Office". | D4 says uncertain installs go to manual intervention. This may flag leftovers that are harmless. Review after device tests. | Implemented |
| ADR-B12 | `--source winget` is not added to the WinGet command. Preflight reports whether the winget source is configured. | Changing the command line without a device test would add an untested variable. | Open |

## Phase 2B review decisions (owner, 2026-11-22)

| ID | Decision | Status |
|---|---|---|
| R1 | **Log permissions.** Restrict central logs to SYSTEM and authorised local Administrators, with appropriate access for the IT provisioning account. Standard users must not have unrestricted access to the full logs. Consider a separate sanitised completion report. | **Implemented (mocked tests only).** Root, `logs` and `state` have no Users entry. Optional extra read access is configured in `LOG_POLICY.readerSids` in the registry (empty now: the IT provisioning account is an administrator, so it already has access; **a named group is needed only if a non-administrator provisioning account must read logs**). A separate `summary` folder holds a sanitised completion file that Users may read. ACL behaviour unproven on Windows (RD-53, RD-59) |
| R2 | **Timeouts.** Per-application, configurable in the trusted registry: Chrome 15, VLC 15, WinRAR 15, AnyDesk 20, HP Support Assistant 30, Microsoft 365 90 minutes. Do not blindly terminate an installer that may still be completing. Check actual state before offering a retry. | **Implemented (mocked tests only).** `timeoutMinutes` in the registry. On timeout the tool never stops an installer: it waits a 120 second grace period, then reports *Requires manual intervention* (`timeout-still-running`) without a retry, or judges a late finish by its real exit code and state. State is re-checked before any retry is offered. The ODT download uses 15 minutes. Read-only queries (WinGet version and source list) are the only runs the tool may stop |
| R3 | **Windows testing.** Controlled environment: Windows 11 64-bit primary with TECH standard and separate ADMIN; Windows 10 64-bit secondary if in the fleet. No employee production laptops. Provide RD-01 to RD-07 results. | **Prepared, not run.** `docs/RD-01-07-RESULTS.md`. Results require people with Windows machines |
| R4 | **Signing architecture.** Present the detailed design now. Do not implement it before approval. | **Presented** in `docs/SIGNING-ARCHITECTURE-PROPOSAL.md`. Awaiting decisions |
| R5 | **Phase 2C.** No implementation until RD-01 to RD-07 are completed and reviewed. Preparation allowed: catalogue design, profile mapping, approval workflow, without changing the installer or adding unverified apps. | **Preparation delivered** in `docs/PHASE-2C-APPLICATION-CATALOGUE-DESIGN.md`. No installer or registry app changes |

Standing conditions restated: preserve the six approved applications; production deployment and `main` frozen; Linux tests are not Windows evidence; keep a clear record of all changes (`docs/CHANGE-RECORD-2B-REVIEW.md`); keep the one-file installer objective; no unnecessary complexity.

## Phase 2B review engineering decisions

| ID | Decision | Reason | Status |
|---|---|---|---|
| ADR-B13 | The full log root is not readable by Users. A `summary` subfolder, protected separately, holds the only user-readable output. | Decision R1. Users reach the summary by its full path through the ordinary "bypass traverse checking" right; they cannot list the root | Implemented. **Traverse assumption unverified** (RD-59) |
| ADR-B14 | Timed-out installers are left running. `Probe-WinGetRun` and `Probe-RunOdt` return the live process; the logic waits a grace period and then checks state. Only the read-only version and source queries pass `KillOnTimeout`. | A killed installer can leave a half-installed product and a locked Windows Installer | Implemented. `Start-Process -PassThru` exit-code retrieval needs the process handle touched first; that is done (`$p.Handle`) but is a **Windows PowerShell 5.1 detail to confirm** |
| ADR-B15 | A still-running installer is *Requires manual intervention* and not retryable in the same run. | A second concurrent install of the same product can corrupt both | Implemented |
| ADR-B16 | Tool version is `2.0.0-dev.2b.1`. | So test evidence names the exact build | Implemented |

## Known limitations carried forward

- Nothing in this project has been run on a real Windows laptop in its current form.
- Office product ID, Office Deployment Tool acquisition and WinGet exit-code mapping remain unverified on real hardware.
- The page has not been opened in a real browser. UI tests use jsdom.
- The CSP in `netlify.toml` has not been exercised against a real browser download.
- Phase 2B behaviour (elevation, WinGet resolution, verification, ACLs, mutex, Office) is proven only against fakes. See `docs/PHASE-2B-REPORT.md` and `docs/REAL-DEVICE-TEST-PLAN.md`.
- The generated installer is unsigned. No signing layout exists yet (M1a).
