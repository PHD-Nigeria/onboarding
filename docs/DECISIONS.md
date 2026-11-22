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
| D4 | Never automatically uninstall, replace or overwrite an existing Office installation. Detect, verify and report. Flag incompatible or uncertain installations for manual intervention. | Accepted. Current behaviour (skip existing Office) is retained. Verification and the manual-intervention status come in Phase 2B | Phase 2B |
| D5 | Default is to install missing applications only. No automatic upgrades. Any future upgrade feature must be an explicit, administrator-controlled operation. | Accepted. Current behaviour already matches | Retain |
| D6 | Use an authorised IT administrator account for machine-wide installs. Resolve the WinGet per-user registration and execution-context issues explicitly. Distinguish original user, elevated administrator and installation target. | Accepted. Not yet implemented. Needs one answer from the owner (M3) and a real-device test | Phase 2B |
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

## Known limitations carried forward

- Nothing in this project has been run on a real Windows laptop in its current form.
- Office product ID, Office Deployment Tool acquisition and WinGet exit-code mapping remain unverified on real hardware.
- The page has not been opened in a real browser. UI tests use jsdom.
- The CSP in `netlify.toml` has not been exercised against a real browser download.
