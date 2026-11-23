# PHD Installer 3.0: Windows Security Validation Guide

> **Design Review Remediation (2026-11-23):** Series G, H and D8 to D11 added; results table extended; all NOT RUN. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: VALIDATION PLAN ONLY. Every test below is NOT RUN.** No Windows test has been performed for this design and **none is claimed to have passed**. The procedures cover Smart App Control, SmartScreen, UAC, the protected-location rule, executable integrity and credential exposure. Results go into the blank record in section 8 and nowhere else.

## 0. Rules that cannot be bent

1. **Do not weaken any Windows security setting to make a test pass.** Do not turn off or change Smart App Control, SmartScreen, Microsoft Defender, UAC, Windows Firewall or tamper protection; do not add exclusions; do not run an installer with security features disabled. **"Blocked" is a valid, recorded result**, not a failure of the tester.
2. **Never an employee's production laptop.** Use a disposable virtual machine with snapshots, or a spare, licensed, wiped test device. Test machine licensing must use existing PHD licences or an existing free route; do not buy anything (the test-environment licence source is open item OD-30).
3. **Never real credentials.** Create disposable test accounts: one standard account (TECH-TEST) and one administrator account (ADMIN-TEST). Real PHD administrator credentials are never typed on a test machine.
4. **Do not change a state to see another state.** Smart App Control reports one of its modes on a given installation. Test the states that naturally exist on your test machines; do not toggle it. If you need a different state, use a different machine or a clean image where that state naturally occurs. (I could not verify from Microsoft's page whether Smart App Control can be re-enabled after it is off; do not assume it can.)
5. **No test is passed without evidence.** Each test needs the evidence listed. An undocumented test is NOT RUN.
6. **Harmless files only.** Use the stand-in test executable below, never malware or the EICAR file.
7. **Nothing here authorises implementation.** The stand-in test executable, the offline verification test and the non-production signed catalogue do not exist yet; building them is Phase 0 work that needs your authorisation (OD-31, scope in the owner approval register 6.4, authorisation through `PHD-3.0-PHASE-0-AUTHORISATION-CHECKLIST.md`). Do not run any test executable that has not been authorised and recorded there.

## 1. Test environment

| Machine | Purpose | Notes |
|---|---|---|
| **T1** Windows 11, clean install, current build, Microsoft account-free local setup, Defender default | Smart App Control and SmartScreen as delivered | Record the build number, edition, and Smart App Control mode **as found** |
| **T2** Windows 11 where Smart App Control is **off** as found (for example an upgraded machine) | Compare behaviour with SAC off | Do not switch SAC off to create this machine |
| **T3** Windows 10, only if PHD still has it in the fleet | SmartScreen and UAC only (Smart App Control is Windows 11) | Optional |
| **T4** A machine representing a managed PHD laptop (domain or MDM policies as PHD applies them) | Real policy effects (SmartScreen bypass disabled, intranet zones, App Control for Business or AppLocker if PHD uses them) | Only with IT's agreement |

Take a VM snapshot (or image) before every series and restore it afterwards. Record the snapshot name in the evidence.

**Recording Smart App Control's mode:** Windows Security → App & browser control → Smart App Control settings (read only; do not click a different option). As a second record, IT may read the policy-state registry value commonly reported as `VerifiedAndReputablePolicyState` under `HKLM\SYSTEM\CurrentControlSet\Control\CI\Policy` (value meaning and name to be confirmed on the machine; do not edit it).

## 2. Test artifacts

| Artifact | What | Source |
|---|---|---|
| **X0** | Stand-in executable: a trivial benign self-contained .NET window that shows its own path and exits; no network, no install behaviour, no elevation request of its own | To be built in Phase 0 on authorisation; must be built the same way as the product (self-contained, single file) so extraction behaviour is observed |
| **X0-U** | X0, unsigned | |
| **X0-S** | X0, signed with a self-signed certificate created on the build machine; **the certificate is not imported on any test machine in series A to E** | Created with built-in Windows or .NET tooling |
| **X0-S-trust** | Same signed file, run only in **optional series F**, on a machine where the certificate was placed in a trust store by the owner's separate approval | Not part of the default evidence |
| Hash list | SHA-256 and signer thumbprint of each artifact, recorded at build time | Build log |

## 3. Series A: Smart App Control (Windows 11)

For each artifact (X0-U, X0-S) and each way of arriving: **(i)** built locally and copied by USB with no downloaded-from-internet marker; **(ii)** downloaded by browser from the Microsoft 365 test library (V-M5) so it carries the web-origin marker; **(iii)** placed by an administrator in the protected folder.

| Test | Action | Record |
|---|---|---|
| A1 | Run X0-U | SAC mode as found; whether it ran; exact message text; screenshot |
| A2 | Run X0-S | Same; also whether the signature appears in the message |
| A3 | Repeat A1 and A2 from a user-writable folder and from the protected folder | Whether location changes the outcome |
| A4 | After a block, open Event Viewer → Applications and Services Logs → Microsoft → Windows → CodeIntegrity → Operational; export the entries around the time (event numbers commonly associated with audit and block are 3076 and 3077; confirm on the machine) | `.evtx` export; the event text |
| A5 | Single-file behaviour: does X0 start-up extract native files, to where, and does any extracted file get blocked | Folder listing after start; process monitor not required, but the folder and any block message are |
| A6 | Elevation: from X0-S in the protected folder, start the stand-in's elevated mode through the Windows consent dialog with ADMIN-TEST; record whether the elevated start is blocked | Screenshot of the outcome |

**Interpretation (no outcome is assumed):**

| Result | Consequence for the design |
|---|---|
| SAC enforcement blocks X0-S | The self-signed route cannot run on SAC-enforced devices; only a policy route (App Control for Business or AppLocker by publisher or hash, **if PHD already runs it and the owner approves**) or staying NO-GO for those devices. Never disable SAC |
| SAC off or evaluation allows both | Document the exact mode; the result does **not** prove behaviour on devices where SAC is enforcing |
| SAC allows X0-S but not X0-U | Signing helps on SAC devices; record the certificate details seen |
| Block message offers no way past | Valid result; do not look for one |

## 4. Series B: SmartScreen and download markers

| Test | Action | Record |
|---|---|---|
| B1 | Download X0-U and X0-S in Edge and in Chrome from the Microsoft 365 test library | Browser warnings and prompts, verbatim |
| B2 | Run each downloaded file | The "Windows protected your PC" screen: publisher shown (verified publisher or "Unknown publisher"), whether "Run anyway" is offered, screenshot |
| B3 | Check whether the file carries the web-origin marker: IT runs `Get-Item <file> -Stream Zone.Identifier` or `dir /r` on the file (IT inspection only, not part of the product) | The stream content (zone number) |
| B4 | Copy by USB and by network share and repeat B2 | Whether the marker and the warning differ |
| B5 | On T4, repeat B2 | Whether policy hides or disables "Run anyway" (Microsoft says bypass can be disabled by policy; verified) |

Expected by Microsoft's published table (verified): unsigned and self-signed files show the warning with "Run anyway". The test records what actually happens; it does not assume.

## 5. Series C: UAC and credential handling

| Test | Action | Record |
|---|---|---|
| C1 | As TECH-TEST, run X0-S from the protected folder and trigger elevation | Consent dialog text, whether it says "unknown publisher", the path shown, whether it asks for ADMIN-TEST credentials on the secure desktop. Capture with the VM host screenshot or a photograph, since secure-desktop screens may not appear in in-guest screenshots |
| C2 | Cancel the dialog | The app reports "elevation declined" and continues safely |
| C3 | After a full run with the **real product** (later phase), search the app logs, helper logs, reports, pipe traffic capture, crash dump and a memory dump of both processes for the ADMIN-TEST password and for its hash | Search commands and zero hits; any hit is a **fail** |
| C4 | Confirm the app has no field, prompt or log line that asks for or records an administrator password | Screens and code review |

## 6. Series D: protected-location rule and helper integrity (run against the product when it exists; the stand-in checks only what it can)

| Test | Action | Record |
|---|---|---|
| D1 | `icacls` on `%ProgramFiles%\PHD\Installer\` and its parents | Output; Users have no write, delete or ACL-change right; owner is Administrators, SYSTEM or TrustedInstaller |
| D2 | As TECH-TEST attempt to overwrite, rename, delete, create a file in, and replace a folder in the protected folder | All refused, with messages |
| D3 | Place the file in Downloads and run | Provisioning disabled with the specified message; **no elevation request is shown** |
| D4 | Create a junction or symbolic link in the path (needs rights: use ADMIN-TEST only to build the test case) and run | The check refuses the path |
| D5 | Start the helper mode directly from a user-writable folder | The helper exits and logs a refusal |
| D6 | Plant a harmless DLL with a likely library name next to the exe in the protected folder (ADMIN-TEST) and in Downloads | The elevated helper loads nothing from the application folder; evidence of module list |
| D7 | If the separate-helper form is chosen: during the copy step, attempt to swap the helper from TECH-TEST | The copy is in an admin-only folder, the handle denies writes, the swap fails |

## 7. Series E: integrity and release controls

| Test | Action | Record |
|---|---|---|
| E1 | Flip one byte of X0-S and check its signature (Digital Signatures tab in file Properties, or IT's `Get-AuthenticodeSignature`) | Status shows the signature as invalid or hash mismatch; verbatim |
| E2 | Compare the hash on a doctored portal page with the signed manifest and the **IT Verification Record** | The mismatch is caught by the manifest and the record, not by the page (the page hash is never trusted alone) |
| E3 | Present an old signed manifest (lower `sequence`) to the verify step | Refused |
| E4 | Present a catalogue bundle with `minAppVersion` above the running version | Provisioning blocked, nothing downloaded or started |
| E5 | Present a lower-sequence catalogue bundle by retrieval and by import, as a standard user and as ADMIN-TEST | Refused every time; no override exists |
| E6 | Delete the state folder and the registry high-water mark, then present a bundle below the embedded floor | Refused (floor holds) |

| E7 | On the isolated test machine with harmless stand-ins and development/test certificates only: record the verification result for (a) a correctly signed stand-in with an untrusted self-signed root, (b) one changed byte, (c) corrupted signature, (d) unsigned (maps to AT-O11 a to d) | The untrusted-root case is distinguishable from the invalid cases; **status text verbatim**; no trust store is changed to make the case pass |

E3 to E6 need the product's verifier and are **not runnable on the stand-in**.

## 7B. Series G: single-window resilience (added 2026-11-23, Finding 5)

Runs only against a **harmless stand-in installer** (an OD-31 artifact: a program that sleeps, writes a marker file and exits with a configurable code; it installs nothing). All tests: **NOT RUN**.

| Test | Action | Record |
|---|---|---|
| G1 | Close the window during the stand-in run; answer No, then Yes | Confirmation text; stand-in not terminated; queue stops after it; journal entries |
| G2 | End the UI process from outside | Helper behaviour; no new launches; next-launch screen |
| G3 | End the helper process | Heartbeat-loss message time; stand-in still running or not; Start blocked while it runs |
| G4 | Disrupt the pipe (test hook in the stand-in build only, not in a release) | Both sides' messages; no reconnect offered |
| G5 | Restart the test VM during a run | No auto-start; next launch labels |
| G6 | Power off the VM (virtual power-off) during a run | Journal state; all-apps detection; wording |
| G7 | Stand-in that never exits within a shortened test timeout | Elapsed time only; notices; no fake progress |
| G8 | Same, past the timeout | Not killed; queue pauses; three choices |
| G9 | Press Cancel | Confirmation text; status |
| G10 | Start a second instance as the same user and as a different user | Refusal; no second helper |
| G11 | Relaunch after each of G1 to G9 | Table of journal versus detection; **count of stand-in launches = original only** until an explicit Retry |

## 7C. Series H: application detection evidence (added 2026-11-23, Finding 6)

Read-only. Uses the existing read-only state tool from Phase 2B and, on a clean test machine **where the applications have been installed by the owner-approved Phase 2B real-device tests (RD series)**, records what the machine actually shows. **No installation is performed by series H.** All tests: **NOT RUN**.

| Test | Action | Record |
|---|---|---|
| H1 | For each approved application, record the uninstall-registration display name and version actually present | Observed values versus the planned patterns; **no pattern is changed without this evidence** |
| H2 | Record which planned executable path exists | Observed versus planned |
| H3 | For HP Support Assistant, record whether any executable path is evidenced | If none, the registration-only rule stands; any path proposed goes to the owner |
| H4 | For Office, record the Click-to-Run configuration actually present | Observed product identifiers; no Office change is made |
| H5 | Record whether any service is associated with each application | Only a service evidenced here may ever be checked; none is assumed |
| H6 | Record the version metadata of each executable | Whether it can be used to strengthen verification |

## 7D. Series D additions (protected folder workflow, Finding 3)

| Test | Action | Record |
|---|---|---|
| D8 | IT Placer places a stand-in release with and without a PASS record on the test machine | Checklist refuses without a PASS record |
| D9 | Update: temporary-name placement, re-check, swap; confirm no session was active | Folder listing before and after; hashes |
| D10 | Rollback: restore the previous verified file; remove a revoked file | Folder listing; hashes |
| D11 | Compare the version shown in the window with the IT record | Match and mismatch cases |

## 8. Optional series F: behaviour with the certificate trusted (needs separate owner approval)

Only after the default series A to C are recorded. On a snapshot, the owner-approved administrator places the self-signed certificate in the trust store named in the approval, and series A to C are repeated for X0-S-trust. These results are labelled **"trusted certificate, test machine only"**, are never used as evidence that default configurations work, and the certificate is removed (snapshot restored) afterwards. This series is the only place a trust store is changed, and it is for observation, not to make a test pass.

## 9. Evidence package for every test

Test ID; date and time; tester; reviewer (a different person); machine, build number, edition; Smart App Control mode as found; snapshot name; artifact name, SHA-256 and signer thumbprint; the arrival method; exact on-screen text; screenshots and exported logs with file names; result (Pass, Fail, Differs, Blocked as expected by design, N/A); notes. Evidence is stored in a restricted IT evidence folder with the test ID in each file name. A test with a missing field is NOT RUN.

## 10. Stop conditions

Stop and ask the owner if: a test would need a security setting changed; real credentials or a production device would be involved; the Windows build is not the one recorded; an unexpected network connection from the stand-in appears; any artifact behaves differently from its description.

## 11. Results record (blank)

| Series | Tests | Run date | Machine and build | SAC mode as found | Result | Evidence files | Tester / Reviewer |
|---|---|---|---|---|---|---|---|
| A Smart App Control | A1-A6 | | | | NOT RUN | | |
| B SmartScreen | B1-B5 | | | | NOT RUN | | |
| C UAC and credentials | C1-C4 | | | | NOT RUN | | |
| D Protected location and helper | D1-D11 | | | | NOT RUN | | |
| E Integrity and release | E1-E7 | | | | NOT RUN | | |
| G Single-window resilience (stand-in) | G1-G11 | | | | NOT RUN | | |
| H Application detection (read-only) | H1-H6 | | | | NOT RUN | | |
| F Trusted certificate (optional) | repeat A-C | | | | NOT RUN | | |

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Series G, H and D8 to D11 added; results table extended; all NOT RUN. |
| 2026-11-23 | Final Authenticode verification correction: Step 6 now separates cryptographic signature validity from chain trust and signer identity (see procedure Step 6, AT-O6, AT-O11, RK-29). |
