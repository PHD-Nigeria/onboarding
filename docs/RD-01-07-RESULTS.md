# RD-01 to RD-07 Results Record

## Status: NOT RUN. No results exist yet.

I cannot run these tests. They need real Windows machines, real accounts and a real UAC prompt, and the build I work in is a Linux sandbox. I have not run any of these on a Windows device and I am not presenting any Linux test as a substitute (your condition 3). This document is the prepared run sheet and results record, so that the people running the tests produce evidence I can review without ambiguity. Fill in the "Result" and "Evidence" columns and send the evidence folder back.

Build under test: **`2.0.0-dev.2b.1`, channel `unsigned-development`**. Use it only in the controlled environment below (M1c). Never on an employee's production laptop (decision 3).

## 1. Controlled test environment (decision 3)

**Primary: Windows 11, 64-bit** (virtual machine or a dedicated test laptop), clean image, snapshot taken before testing.
**Secondary: Windows 10, 64-bit**, only if Windows 10 is in PHD's actual fleet (please confirm; if it is not, skip it and record that).

| Item | Requirement |
|---|---|
| Accounts | `TECH`: standard user, not an administrator. `ADMIN`: a separate authorised administrator account (the one whose credentials are typed into UAC). Record whether each is local or domain, and whether `ADMIN` has ever signed in interactively |
| Network | Normal internet access to the WinGet CDN. Record any proxy |
| Software state | Clean: none of the six applications installed. Record Windows version and build (`winver`) |
| Snapshot | Take one before RD-01. Restore to it between RD-06 and RD-07 so each starts clean |
| Evidence folder | `C:\PHDTest\evidence\` created by `ADMIN`, plus a copy of the final folder sent back |
| Not allowed | An employee's production laptop, a machine holding real data, or any machine you cannot reset |

Files to place in `C:\PHDTest` (readable by both accounts): `PHD-Installer.cmd` built from the page with **Google Chrome only** (small, quick), `Test-ElevationContext.ps1`, `Get-InstallState.ps1`.

## 2. Run sheet

For each test: do the steps, then copy the listed evidence into `C:\PHDTest\evidence\RD-0x\`. Take a screenshot of every window that appears (including UAC prompts).

| ID | Account | Steps | Evidence to keep |
|---|---|---|---|
| **RD-01** Administrator login | Sign in as `ADMIN` | PowerShell as administrator: `powershell -NoProfile -ExecutionPolicy Bypass -File C:\PHDTest\Test-ElevationContext.ps1 -OutFile C:\PHDTest\evidence\RD-01\context.txt` | `context.txt`, screenshot |
| **RD-02** Standard user, not elevated | Sign in as `TECH` | Normal PowerShell (not elevated): same command, output to `RD-02\context.txt` (TECH may need a folder it can write to; note where) | `context.txt`, screenshot |
| **RD-03** Standard user with admin credentials | Sign in as `TECH` | Right-click PowerShell, Run as administrator, type `ADMIN` credentials. Run the same script. Output to `RD-03\context.txt` | `context.txt`, screenshot of the UAC credential prompt and the elevated window title |
| **RD-04** Fresh administrator profile | Create a **new** administrator account that has never signed in; use its credentials in the UAC prompt from `TECH` | Repeat RD-03 using that account | `context.txt`, note of the account creation steps |
| **RD-05** Windows 10 without App Installer | Windows 10 secondary machine, clean, no Store updates | Repeat RD-01 | `context.txt`. If Windows 10 is not in the fleet, write "not applicable" |
| **RD-06** Installer, same-account elevation | Sign in as `ADMIN` | Double-click `PHD-Installer.cmd`, approve the consent prompt. Let Chrome install. After: run `Get-InstallState.ps1 -OutFile ...`. From an **elevated** PowerShell copy `C:\ProgramData\PHD Onboarding` (logs are now administrator-only) to the evidence folder. Run `echo %ERRORLEVEL%` by starting the file from Command Prompt once more | Screenshots of every window, the full `PHD Onboarding` folder copy (log, report, summary), `Get-InstallState` output, the exit code |
| **RD-07** Installer, standard user with admin credentials | Restore snapshot, sign in as `TECH` | Double-click `PHD-Installer.cmd`, enter `ADMIN` credentials at the prompt. Let Chrome install. After: confirm Chrome is available to `TECH` (Start menu, `C:\Program Files`). Then as `TECH` try to open the full log (expected: denied) and the `summary\completion-*.json` file by full path (expected: opens). Collect evidence as `ADMIN` | Screenshots, folder copy, `Get-InstallState` output, note of what `TECH` could and could not open, and whether Chrome works for `TECH` |

## 3. What each result decides

| Test | Pass looks like | If it fails or differs |
|---|---|---|
| RD-01 | A working WinGet found for the administrator | Record exactly why (missing, not registered, access denied) |
| RD-02 | Shows what a standard technician has | Informational |
| **RD-03** | The elevated session (as `ADMIN`) finds a working WinGet | **The preferred operating model (M3a) needs another step or another route.** Phase 2B and any 2C built on it need rework |
| RD-04 | Same | If a never-signed-in admin has no WinGet, ADMIN accounts must be prepared first; this becomes a documented procedure |
| RD-05 | Records the Windows 10 starting point | Informational |
| RD-06 | Preflight `Mode: same-account-elevation`; Chrome *Installed and verified* (or *Already...* on re-run); exit code 0; report and summary written | Record exact messages. A launch failure is a Phase 2B defect |
| RD-07 | `Mode: different-account-elevation`; log shows original user TECH and running as ADMIN; Chrome installed and usable by TECH; logs denied to TECH, summary readable | Record exactly which step differed. The two likeliest problems are the elevation command's quoting and WinGet not existing for ADMIN |

## 4. Results record (to be completed)

| ID | Date | Tester | Windows build | Result (Pass / Fail / Differs / N/A) | Evidence folder | Notes |
|---|---|---|---|---|---|---|
| RD-01 | | | | | | |
| RD-02 | | | | | | |
| RD-03 | | | | | | |
| RD-04 | | | | | | |
| RD-05 | | | | | | |
| RD-06 | | | | | | |
| RD-07 | | | | | | |

## 5. Sending evidence back

Zip `C:\PHDTest\evidence` and send it. The full logs contain computer and user names; that is expected and fine to share internally. I will review every file and report: what passed, what differed from the design, which defects or design changes follow, and an updated GO/NO-GO. I will not describe any behaviour as proven until the evidence for it is in hand.

## 6. After the results

1. I review the evidence and update `docs/PHASE-2B-REPORT.md`, the decisions record and the registry's detection rules (RD-22 calibration comes from the `Get-InstallState` output).
2. If RD-03 or RD-04 fail, I propose the change to the operating model before any rework.
3. Only then does Phase 2C implementation start (decision 5). The signing implementation starts only after you approve a design in `docs/SIGNING-ARCHITECTURE-PROPOSAL.md`.
