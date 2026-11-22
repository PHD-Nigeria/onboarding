# PHD Onboarding Tool (Ninite-style)

Open `index.html`, tick the apps, click **Download installer**. You get one file,
`PHD-Installer.cmd`, containing only the apps you ticked. Run it on the laptop:
double-click, approve the Windows prompt, wait for the results screen.

No launcher, no setup step, no registered links, no server. WinGet installs the five
normal apps. Microsoft 365 Apps goes through the Office Deployment Tool.

## Files
- `index.html`, `styles.css`: the page.
- `app.js`: the trusted app registry, the Office settings and the installer generator.

## Change something
- Add or fix an app: edit `REGISTRY` in `app.js` (the WinGet ID must be exact).
- Office product, 32/64-bit, channel, language: edit `OFFICE` in `app.js`.
- Nothing typed into the page ends up in the installer, so the page cannot be used to
  inject commands.

## Deploy (Cloudflare Pages)
Upload this folder as-is. There is no build step.

## What the installer does
- Asks for administrator permission once.
- WinGet apps: `winget install --id <ID> --exact --silent` with the agreement flags.
- Already-installed apps are reported, not reinstalled.
- Office: skipped if any Office is already installed. Otherwise installs the Office
  Deployment Tool through WinGet and runs it with the configuration from `OFFICE`.
  It never removes an existing Office.
- Shows a per-app result and saves a log and a JSON report in
  `C:\ProgramData\PHD Onboarding\logs`.

## Not yet tested on Windows
- The generated file was syntax-checked and run with a mocked WinGet. It has not been run
  on a real laptop.
- WinGet exit codes for "already installed" and "package not found" are from memory.
  The log always records the real code.
- `Microsoft.OfficeDeploymentTool` as a WinGet ID, where it installs, and the Office
  product ID `O365ProPlusRetail` are unverified. Check with
  `winget show --id Microsoft.OfficeDeploymentTool --exact`.
- Browsers or SmartScreen may warn about a downloaded .cmd file.
