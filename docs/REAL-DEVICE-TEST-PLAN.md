# PHD Onboarding Tool: Real-Device Test Plan (Phase 2B)

**Status: NOT YET RUN.** Nothing in Phase 2B has been proven on Windows. Every automated test so far uses fakes on Linux PowerShell 7. This plan lists what must be proven on real Windows 10 and Windows 11 laptops before the installer can be called reliable. Phase 2B must not be described as validated until the "Result" column is filled in with evidence.

The build under test is **unsigned** (`unsigned-development`). Run it only on isolated IT test laptops (decision M1c), never on staff laptops.

## 0. Set-up

**Machines.** At least one Windows 10 (22H2) and one Windows 11 (23H2 or 24H2), ideally virtual machines or laptops you can reset. Take a snapshot or image of each clean state so you can return to it.

**Accounts on each machine.**

| Label | Account | Purpose |
|---|---|---|
| ADMIN | A local or domain account in the Administrators group (the "IT administrator") | Administrator-login scenario, and the credentials typed into UAC |
| TECH | A **standard** account (not an administrator) | The technician's everyday account |

**Files to copy to the machine:** `PHD-Installer.cmd` (built from the page for the apps under test), `tools\Test-ElevationContext.ps1`, `tools\Get-InstallState.ps1`. Put them in a folder **both** accounts can read, for example `C:\PHDTest`. Also test once with the file in TECH's own Downloads folder (see RD-12).

**Recording.** For every test keep: the screenshot of the window, `C:\ProgramData\PHD Onboarding\logs\install-*.log`, `report-*.json`, and the output of the two diagnostic scripts where stated. Name them with the test ID.

**Two diagnostic scripts (read-only, change nothing).**
- `Test-ElevationContext.ps1` shows who Windows thinks you are and whether WinGet can be found and run in that context.
- `Get-InstallState.ps1` lists what Windows records for the six apps, so the planned detection rules can be confirmed or corrected.

## 1. Context and WinGet (the M3a question)

| ID | Scenario | Steps | What to check | Pass when | Result |
|---|---|---|---|---|---|
| RD-01 | Administrator login | Sign in as ADMIN. Right-click PowerShell, Run as administrator. Run `Test-ElevationContext.ps1 -OutFile rd01.txt`. | Is administrator, integrity level High, WinGet candidates and `--version` results, `winget source list`. | A working WinGet is found, or the failure is recorded precisely. | |
| RD-02 | Standard user, not elevated | Sign in as TECH. Run the script without elevation. | Is administrator = False. Which WinGet candidates exist for this user. | Output saved. This shows whether TECH has WinGet at all. | |
| RD-03 | Standard user, admin credentials via UAC | Sign in as TECH. Right-click PowerShell, Run as administrator, type ADMIN's credentials. Run the script. | The user shown is ADMIN, not TECH. `Get-Command winget.exe` result. `Get-AppxPackage` (this user) versus `-AllUsers`. WinGet `--version` exit code. | Recorded. **This is the decisive test**: if WinGet is missing or fails here, ADMIN's profile lacks App Installer and the installer will skip WinGet apps. | |
| RD-04 | Fresh admin profile | Create a brand-new administrator account that has never signed in. Repeat RD-03 using it. | Same as RD-03. | Recorded. App Installer registers per user at first sign-in, so a new account may not have it yet. | |
| RD-05 | Win10 without App Installer | On a clean Windows 10 image that has never been updated through the Store, run RD-01. | Whether WinGet exists at all. | Recorded. | |

**Decision these feed:** whether the supported operating model needs ADMIN accounts prepared in advance (App Installer registered), or whether another route to machine-wide installs is needed. Do not guess; use the evidence.

## 2. Elevation and launch

| ID | Scenario | Steps | Pass when | Result |
|---|---|---|---|---|
| RD-06 | Same account elevation | Sign in as ADMIN (UAC on). Double-click `PHD-Installer.cmd`, approve the consent prompt. | A new window opens, banner says unsigned development build, preflight shows `Mode: same-account-elevation`, report `context.mode` matches. | |
| RD-07 | Standard user, separate admin credentials | Sign in as TECH. Double-click `PHD-Installer.cmd`. When the credential prompt appears, enter ADMIN credentials. | Elevated window opens. Preflight shows `Mode: different-account-elevation`. Log shows running as ADMIN, original user claimed TECH. **Confirm the file is readable by ADMIN** (RD-12). | |
| RD-08 | UAC declined | Double-click, then Cancel or No. | Message says nothing was installed. Exit code 3 (`echo %ERRORLEVEL%` from a Command Prompt run). No `PHD Onboarding` folder created. | |
| RD-09 | Already elevated | Run from an elevated Command Prompt: `PHD-Installer.cmd`. | `Mode: direct-admin`. No second UAC prompt. | |
| RD-10 | Token argument survives | In RD-07, check the log line `Context: ...original user claimed`. | Shows TECH's name. If blank, the argument did not arrive: record exactly how the prompt was answered. | |
| RD-11 | Path with spaces and unusual characters | Copy the file to `C:\PHD Test (copy)\` and to a path containing `&` and `'`. Run RD-06. | Launches correctly, or fails safely with a clear message. Record any path that breaks. | |
| RD-12 | Per-user file location | Put the file in TECH's `Downloads`, run via RD-07. | ADMIN's elevated process can read and run the file. If not, record the error (this is likely for some profile ACLs). | |
| RD-13 | PowerShell and policy | Run on a machine with a Group Policy that sets execution policy, Constrained Language Mode, or AppLocker/WDAC. | Record whether `Invoke-Expression` of the embedded script is allowed. If blocked, the design needs revisiting (feeds the signing design). | |
| RD-14 | Windows PowerShell 5.1 | Confirm the elevated window is `powershell.exe` 5.1 (preflight and report show the PowerShell version). | Reports 5.1.x. **All automated tests ran on PowerShell 7, not 5.1.** | |

## 3. Installation on a clean laptop

Build the installer with **all six** apps. Run Get-InstallState before and after.

| ID | Scenario | Pass when | Result |
|---|---|---|---|
| RD-20 | Clean laptop, all six, administrator login | Each app ends *Installed and verified*; report matches reality; exit code 0 (Office may need activation). | |
| RD-21 | Clean laptop, standard user with admin credentials | Same, and the apps are visible to **TECH** (Start menu, `Program Files`), not only to ADMIN. If an app installed only under ADMIN's profile, record it. | |
| RD-22 | Verification rules calibration | Compare `Get-InstallState` before and after. For each app confirm the Uninstall display name matches the planned pattern and the executable path matches. **Fix `site/js/registry.js` for any mismatch** (HP Support Assistant has no file path yet). | |
| RD-23 | WinGet exit codes | For one app, confirm WinGet exit codes seen match `docs` and the engine's table. Record the real numbers. | |
| RD-24 | Idempotence | Run the same installer again. | Every app *Already installed and verified*, **zero** `winget install` lines in the log. | |
| RD-25 | Machine-wide proof | After install as ADMIN, sign in as a different standard user. | The apps work for that user. | |
| RD-26 | Time and size | Record durations from the report. | Office takes many minutes; note actual time and disk used. | |

## 4. Office (decision D4)

| ID | Scenario | Pass when | Result |
|---|---|---|---|
| RD-30 | Clean machine | *Installed and verified*. Confirm WinGet package `Microsoft.OfficeDeploymentTool` exists and where `setup.exe` lands (the engine searches `Program Files\OfficeDeploymentTool*`). If not found, record the real path. | |
| RD-31 | Product ID | After install, confirm `O365ProPlusRetail` is the right product for PHD's licence and that staff can activate with their `@omc.com` account. | |
| RD-32 | Target Office already installed | *Already installed and verified*; nothing changed. | |
| RD-33 | Office 2021 / other Click-to-Run | *Requires manual intervention*; nothing removed or changed. Check Office still opens. | |
| RD-34 | MSI Office (2016/2019 volume) | *Requires manual intervention*. | |
| RD-35 | 32-bit Office on 64-bit Windows | Record what the registry shows (`Platform`) and what the tool reports. | |
| RD-36 | Interrupt Office | Disconnect the network during the Office download. | *Failed*, retryable, retry works after reconnecting, and no half-state is reported as success. | |

## 5. Failure handling and retry

| ID | Scenario | Pass when | Result |
|---|---|---|---|
| RD-40 | Network lost during an app install | App *Failed* (or verification failed), retry offered, works after reconnect, verified apps untouched. | |
| RD-41 | Low disk space | Fill the system drive; app *Skipped (low-disk)* with the figures; retry works after freeing space. | |
| RD-42 | Pending restart | Create a pending restart (install a Windows update, do not restart). Preflight shows WARN and installs continue. | |
| RD-43 | Restart-needed exit codes | Find or simulate a package that returns 3010. Status *Requires restart*, **Windows is not restarted by the tool**. Also see whether any package really returns 1641 or 0x8A15010B. | |
| RD-44 | Proxy / blocked CDN | On a network that blocks the WinGet CDN, preflight shows WARN, then installs fail clearly. | |
| RD-45 | winget source broken | Run `winget source reset` problems: remove the source, check preflight warning. | |
| RD-47 | Time limit, installer still running | Build a **lab-only** installer with a 1-minute limit for one app (never for a real registry), start a slow install (for example throttle the network). | After 1 minute plus the 2-minute grace the tool says the installer is still running, **does not stop it** (confirm in Task Manager that it keeps running), reports *Requires manual intervention* (`timeout-still-running`), does not offer a retry, and does not start a second install of the same app. | |
| RD-48 | After a time limit, state check | Let the still-running installer finish, then run the same file again. | The tool verifies first and reports *Already installed and verified* with zero `winget install` lines; or installs only what is still missing. | |
| RD-46 | Unknown package error | Use a lab-only build with a wrong package ID (never in a real registry). Expect *Failed*, not retryable. | |

## 6. Concurrency and the log folder

| ID | Scenario | Pass when | Result |
|---|---|---|---|
| RD-50 | Two installers at once | Start a long Office install, start a second installer. | Second says another installer is running, exits 2, installs nothing. | |
| RD-51 | Mutex namespace | As TECH (standard), try `New-Object System.Threading.Mutex($false,'Global\PHDOnboardingInstaller')`. | Record whether a standard user can create or squat that name. If yes, a standard user could block the installer (denial of service); decide whether that matters. | |
| RD-52 | Abandoned lock | Kill the elevated PowerShell during an install, then run again. | Second run proceeds. | |
| RD-53 | ACLs after a run | `icacls "C:\ProgramData\PHD Onboarding"` and the same for `logs`, `state`, `summary`. Also `(Get-Acl ...).Owner`. | Owner Administrators; SYSTEM and Administrators full; **no Users entry** on the root, `logs` or `state` (decision 1); `summary` gives Users read and execute only; no inherited entries from `ProgramData`. | |
| RD-54 | Planted link | Before the first run, as TECH: `mklink /J "C:\ProgramData\PHD Onboarding" C:\Temp\x`. Run the installer. | Refuses: "Could not prepare a safe log folder... link". Nothing installed. | |
| RD-55 | Pre-made folder owned by a standard user | As TECH create `C:\ProgramData\PHD Onboarding`. Run the installer. | Refuses (untrusted owner). | |
| RD-56 | Folder left from v1 | Run on a machine that already has the v1 `logs` folder. | Either proceeds safely or refuses with a clear reason. Record which. | |
| RD-57 | Office XML | During an Office install, look in `state`. After it ends the XML is gone. | | |
| RD-58 | Log contents | Read a full log and report as ADMIN. | No passwords, tokens or file contents. Usernames and computer names are expected. | |
| RD-59 | Standard-user access (decision 1) | Sign in as TECH after a run. Try to open the full log and `report-*.json` by full path, list `C:\ProgramData\PHD Onboarding`, and open the `summary\completion-*.json` file **by its full path**. | TECH is denied the logs, report and folder listing. TECH can open the summary file by full path (folder listing is not expected to work). Summary contains no computer name, user name, path or command output. If TECH cannot open the summary at all, record it (the parent-folder traverse assumption failed). | |

## 7. Report and output

| ID | Scenario | Pass when | Result |
|---|---|---|---|
| RD-60 | JSON validity | `Get-Content report-*.json -Raw | ConvertFrom-Json` works on 5.1. File has no byte-order mark. Single-app runs still give arrays. | |
| RD-61 | Console | Colours readable on a standard console, window stays open until Enter, Y/Enter prompt works in the elevated window. | |
| RD-62 | Exit code from the CMD | `PHD-Installer.cmd` from Command Prompt returns the codes 0/1/2/3 in `%ERRORLEVEL%`. | |

## 8. Not covered here

- Signing, certificate, SmartScreen and Defender behaviour (Phase 2E; design awaits approval).
- Browser download of the page from Netlify and the CSP (Phase 2E; nothing is deployed).
- Applications beyond the six, and department profiles (Phase 2C).

## 9. Exit criteria for Phase 2B real-device validation

All of RD-01 to RD-07, RD-20 to RD-25, RD-30 to RD-34, RD-40, RD-41, RD-50, RD-53 to RD-55 and RD-60 to RD-62 recorded with evidence, and every mismatch either fixed in the registry or engine (and retested) or logged as an accepted limitation by the owner.
