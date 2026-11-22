# PHD Onboarding Tool

Internal tool for setting up new Windows laptops at PHD Nigeria, in the Ninite style:

1. An IT administrator opens the site and ticks the software the laptop needs.
2. The page builds **one** file, `PHD-Installer.cmd`, in the browser. Nothing is uploaded anywhere.
3. The administrator runs that file on the laptop and approves one Windows administrator prompt (a technician on a standard account enters separate IT administrator credentials). The installer runs preflight checks, installs only what is missing, **verifies** each application independently, offers a retry for retryable failures, and writes a log and a JSON report to `C:\ProgramData\PHD Onboarding\logs`.

Downloading the file installs nothing. The website can never confirm an install. Only the installer, on the laptop, knows the results.

**Status: work in progress on branch `phase-2b/installer-reliability`. Unsigned development build for isolated IT testing only. Not production ready. Not validated on a real Windows laptop.** Phase 2B behaviour is tested against fakes only. See `docs/PHASE-2B-REPORT.md`, `docs/UPDATED-TEST-EVIDENCE.md`, `docs/REAL-DEVICE-TEST-PLAN.md` and `docs/DECISIONS.md`.

## Layout

```
site/            the ONLY folder Netlify publishes (netlify.toml: publish = "site")
  index.html, styles.css, robots.txt
  js/registry.js     trusted application registry (data only, deeply frozen)
  js/generator.js    builds the installer text from registry IDs
  js/template.js     GENERATED from installer/ (do not edit by hand)
  js/ui.js           page behaviour only
installer/       sources of the generated file
  engine.ps1         the PowerShell engine (Windows PowerShell 5.1 compatible)
  header.cmd         the batch wrapper (passes the elevation context, returns the exit code)
tools/           commit-time and real-device tools (not run by Netlify)
  Test-ElevationContext.ps1, Get-InstallState.ps1   read-only diagnostics for real laptops
  mutation-check.js                                  proves the tests catch deliberate engine breakage
tests/           automated tests and golden installers
docs/            decisions, design decisions awaiting approval, test evidence
netlify.toml     publish folder and security headers
```

## Commands

```
npm install            # installs jsdom, a test-only dependency
npm test               # runs all tests (needs PowerShell 7 on PATH or PWSH_PATH for the MOCKED ones)
npm run inline         # after editing installer/engine.ps1 or installer/header.cmd
npm run inline:check   # fails if site/js/template.js is stale (a test runs this too)
npm run golden         # regenerate golden installers. Only for deliberate, reviewed output changes
```

Open `site/index.html` directly from disk, or deploy `site/` to Netlify. There is no build step. Keep the whole `site/` folder together.

If PowerShell 7 is missing, the PowerShell tests report **skipped**, not passed.

The tests named `MOCKED:` replace every Windows-touching function of the installer with a fake. They prove the decision logic, not Windows behaviour.

## Changing what the tool can install

Edit `site/js/registry.js` (and, for Office settings, the `OFFICE` block in the same file). Only applications in that registry can ever be installed. Nothing typed on the page, or in a URL, reaches the installer. Every addition needs publisher verification, an exact and verified WinGet ID (or an approved handler), a security review, testing and an approved registry change. See `docs/DECISIONS.md` (D2).

Do not add a package ID that has not printed real details from `winget show --id <ID> --exact`.

## Changing the installer engine

1. Edit `installer/engine.ps1` (ASCII only, LF line endings, keep the `/*...*/` placeholders). Anything that touches Windows belongs in the `Probe-*` section so it can be faked in tests.
2. Run `npm run inline`.
3. Run `npm test`. If generated output changed on purpose, review the diff and run `npm run golden`.

## Branch and deployment policy

- `main` holds the v1 baseline only. All work is on phase branches.
- Nothing is deployed. Do not merge into the production branch without owner approval.
- Keep the GitHub repository private. Anyone who can change `site/` can change what runs on laptops.

## Known limitations

- Not run on a real Windows laptop in its current form. Elevation with separate admin credentials, WinGet per-user availability, detection paths, ACLs and the mutex are all unproven on Windows.
- Office product ID, Office Deployment Tool acquisition and WinGet exit-code classification are unverified on real hardware.
- The page has not been opened in a real browser here. UI tests use jsdom, a simulated browser.
- The downloaded `.cmd` is unsigned. Windows and browsers may warn about it. A planned signed-PowerShell design (`docs/DESIGN-DECISIONS-FOR-APPROVAL.md`, M1) will not remove those warnings.
