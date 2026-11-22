# Windows RD-01 to RD-07 Execution Guide

**Status: no RD test has been run. Every result below is blank on purpose.** I work in a Linux sandbox and cannot run Windows tests; nothing in this project proves Windows behaviour yet. This guide tells your testers exactly what to run, what to expect, what counts as PASS or FAIL, and what to send back. Results go in `docs/RD-01-07-RESULTS.md`.

Build under test: `2.0.0-dev.2b.1`, channel `unsigned-development`. **Controlled test machines only.** Never an employee's production laptop.

## 1. Test environment

| Item | Requirement |
|---|---|
| Primary | Windows 11 64-bit, virtual machine or dedicated test laptop, clean image, snapshot taken before RD-01 |
| Secondary | Windows 10 64-bit, **only if PHD's fleet has Windows 10** (please confirm). If not, write "not applicable" for RD-05 |
| Accounts | `TECH`: standard user. `ADMIN`: separate authorised administrator. Record local or domain for each |
| Network | Normal internet access (WinGet CDN). Record any proxy |
| Software | None of the six applications installed. Record `winver` output |
| Files in `C:\PHDTest` | `PHD-Installer.cmd` built with **Google Chrome only**, `Test-ElevationContext.ps1`, `Get-InstallState.ps1` (from `tools/`) |

One-time preparation as `ADMIN`, in an elevated PowerShell:

```powershell
New-Item -ItemType Directory -Force -Path C:\PHDTest\evidence\RD-01,C:\PHDTest\evidence\RD-02,C:\PHDTest\evidence\RD-03,C:\PHDTest\evidence\RD-04,C:\PHDTest\evidence\RD-05,C:\PHDTest\evidence\RD-06,C:\PHDTest\evidence\RD-07 | Out-Null
icacls C:\PHDTest /grant "TECH:(OI)(CI)RX" | Out-Null
icacls C:\PHDTest\evidence /grant "TECH:(OI)(CI)M" | Out-Null
```

(Use `COMPUTERNAME\TECH` if the account is local. This lets `TECH` read the files and write its own evidence. It is acceptable only because this is a disposable test machine.)

## 2. Review of the two scripts (read both before running)

| | `Test-ElevationContext.ps1` | `Get-InstallState.ps1` |
|---|---|---|
| What it does | Reports who Windows says you are (user, SID, administrator or not, integrity level), Windows and PowerShell version, finds every WinGet it can in **this** account's context, runs `winget --version` on each, runs `winget source list` on the first working one, checks TCP 443 reachability to two Microsoft hosts | Lists what Windows records for the six applications: uninstall-registry matches (HKLM 64 and 32 bit, HKCU), whether the expected executables exist and their versions, the Office Click-to-Run record, whether the Office Deployment Tool exists. Used to calibrate the verification rules |
| Changes anything? | **No.** Reads only. Writes only the optional `-OutFile` | **No.** Reads only. Writes only the optional `-OutFile` |
| Runs other programs | `whoami.exe /groups`; `winget.exe --version` and `source list` (both read-only queries) | None |
| Network | Opens a TCP connection to `cdn.winget.microsoft.com:443` and `officecdn.microsoft.com:443` and closes it; sends no data | None |
| Privacy | Output contains computer name, user name, SID. Fine to share inside PHD; treat as internal | Output contains computer name and user name |
| Elevation | Run it in each context, that is the point | Run **elevated** so every location is readable |

**Safety review result.** I read both scripts in full. I found no write, install, delete, registry-write, network-download or code-execution action beyond the read-only queries above. Points to be aware of, none of which is a defect:

1. The output folder must already exist, or saving fails (the on-screen output is still shown). Step 1 creates the folders.
2. In `Get-InstallState.ps1`, `CurrentUser` means the account running it. Under RD-07 (TECH supplies ADMIN credentials) that is **ADMIN's** profile, not TECH's.
3. `Get-ChildItem` in `Get-InstallState.ps1` searches Program Files for the Office Deployment Tool and may take a few seconds.
4. The WinGet source query's behaviour on a brand-new profile is not confirmed (it could pause for a source agreement). If a window waits for input, record that and screenshot it; that is itself a finding (RD-04).
5. A standard user cannot list `C:\Program Files\WindowsApps`; the script handles that silently, which is expected.

## 3. Exact commands

Run each in the account and elevation named. Substitute the evidence folder.

**RD-01 (sign in as `ADMIN`, PowerShell run as administrator)**
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\PHDTest\Test-ElevationContext.ps1 -OutFile C:\PHDTest\evidence\RD-01\context.txt
```

**RD-02 (sign in as `TECH`, normal PowerShell, not elevated)**
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\PHDTest\Test-ElevationContext.ps1 -OutFile C:\PHDTest\evidence\RD-02\context.txt
```

**RD-03 (sign in as `TECH`; right-click PowerShell, Run as administrator; type the `ADMIN` credentials in the UAC prompt; screenshot the prompt and the elevated window title)**
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\PHDTest\Test-ElevationContext.ps1 -OutFile C:\PHDTest\evidence\RD-03\context.txt
```

**RD-04 (create a brand-new administrator account `ADMIN2` that has never signed in; write down the creation steps; repeat RD-03 using `ADMIN2` credentials)**
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\PHDTest\Test-ElevationContext.ps1 -OutFile C:\PHDTest\evidence\RD-04\context.txt
```

**RD-05 (Windows 10 machine, clean, no Store updates; as its administrator, same as RD-01)**
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\PHDTest\Test-ElevationContext.ps1 -OutFile C:\PHDTest\evidence\RD-05\context.txt
```

**RD-06 (sign in as `ADMIN`; this test INSTALLS Chrome)**
1. Elevated PowerShell, before: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\PHDTest\Get-InstallState.ps1 -OutFile C:\PHDTest\evidence\RD-06\state-before.json`
2. Open Command Prompt, run `C:\PHDTest\PHD-Installer.cmd`, approve the prompt, let Chrome install. Screenshot every window.
3. When it finishes: `echo %ERRORLEVEL%` and screenshot.
4. Elevated PowerShell, after: same command to `state-after.json`.
5. Copy the whole folder: `Copy-Item -Recurse "C:\ProgramData\PHD Onboarding" C:\PHDTest\evidence\RD-06\PHD-Onboarding`
6. Run the installer a second time from Command Prompt; record the on-screen result and `echo %ERRORLEVEL%`.

**RD-07 (restore the snapshot; sign in as `TECH`; this test INSTALLS Chrome)**
1. Double-click `C:\PHDTest\PHD-Installer.cmd`, enter the `ADMIN` credentials at the prompt, let Chrome install, screenshot every window.
2. As `TECH` (not elevated) test: open Chrome; try to open any file in `C:\ProgramData\PHD Onboarding\logs` (expected: access denied); open `C:\ProgramData\PHD Onboarding\summary\completion-*.json` by typing the full path (expected: opens). Screenshot each, and write down exactly what happened.
3. As `ADMIN`: run `Get-InstallState.ps1` elevated to `state-after.json`, and copy the `PHD Onboarding` folder into `RD-07\`.

## 4. Expected output, PASS and FAIL

"Expected" is my prediction from the design. It is not confirmed on any device.

| Test | Needs an actual application install? | Expected on-screen output | PASS | FAIL or "Differs" |
|---|---|---|---|---|
| RD-01 | No | `Is administrator : True`; integrity `High Mandatory Level`; at least one WinGet candidate; `--version exit 0`; `FIRST WORKING WinGet: <path>`; `winget source list` shows sources; both hosts `reachable`; `Nothing was installed or changed.` | A working WinGet is found for the administrator | WinGet not usable (`RESULT: WinGet is NOT usable in this context`) or no output file: record the exact lines |
| RD-02 | No | `Is administrator : False`; integrity `Medium Mandatory Level`; `Get-AppxPackage -AllUsers : skipped (needs administrator)` | **Informational.** Records what a standard technician has. Pass means the script ran and produced `context.txt` | Script errors (record text) |
| **RD-03** | No | `User` shows **`...\ADMIN`**, not `TECH`; `Is administrator : True`; profile folder is ADMIN's; WinGet found | **The elevated ADMIN session finds a working WinGet.** This is the test the preferred operating model (M3a) depends on | `WinGet is NOT usable` here means the model needs another step or route, and Phase 2B and anything built on it need rework. Report immediately |
| RD-04 | No | As RD-03 for a never-signed-in administrator | Working WinGet found | No WinGet for a fresh admin profile: the procedure to prepare admin accounts becomes mandatory. Record any prompts shown |
| RD-05 | No | Windows 10 build; WinGet may legitimately be missing | **Informational** (starting point). If Windows 10 is not in the fleet: "not applicable" | none, record what is found |
| RD-06 | **Yes, installs Google Chrome via WinGet** | Preflight shows `Mode: same-account-elevation`; Chrome `Installed and verified`; second run `Already installed and verified`; `echo %ERRORLEVEL%` is `0`; files appear under `C:\ProgramData\PHD Onboarding\logs` (`install-<time>.log`, `report-<time>.json`), `state`, `summary\completion-<time>.json`; `state-after.json` shows Chrome registration and the executable | All of: mode as stated, Chrome verified, exit code 0, log, report and summary all present, second run recognises Chrome | Any launch failure, wrong mode, `Installed but verification failed`, missing files or non-zero exit: record exact messages. A launch failure is a Phase 2B defect |
| **RD-07** | **Yes, installs Google Chrome via WinGet** | Preflight shows `Mode: different-account-elevation`; log shows original user `TECH` and elevated user `ADMIN`; Chrome installed machine-wide and starts for `TECH`; `TECH` is denied the full log; `TECH` can open the summary by full path | All of: mode as stated, correct user labels, Chrome verified and usable by `TECH`, logs denied, summary readable | Record which step differed. Likeliest causes: the elevation command's quoting, no WinGet for ADMIN, or the summary file not being reachable by a standard user (RD-59) |

Anything that does not match is reported as **Differs** with the screenshot, not rounded to pass or fail by the tester.

## 5. Evidence to send back

Zip `C:\PHDTest\evidence` and send it with: Windows version and build for each machine, whether each account is local or domain, account creation notes for RD-04, and the filled results table in `docs/RD-01-07-RESULTS.md`. I review every file and report what passed, what differed, which defects or design changes follow, and an updated GO/NO-GO. **I will not describe any behaviour as proven until the evidence for it is in hand.**

## 6. Known unknowns these tests resolve

WinGet in the ADMIN context (RD-03/04); the elevation command quoting (RD-07); Windows PowerShell 5.1 handling of redirected installer output and `Start-Process -PassThru` exit codes (RD-06); Chrome's real uninstall name and path for the verification rules (RD-06/07, from `Get-InstallState`); log ACL and summary access for a standard user (RD-07). The remaining plan items (RD-08 to RD-62 in `docs/REAL-DEVICE-TEST-PLAN.md`) follow only after these seven are reviewed.
