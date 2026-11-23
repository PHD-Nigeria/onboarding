# PHD Installer 3.0: Amendment A2 Change Record

> **Design Review Remediation (2026-11-23):** Certificate wording corrected in one line; remains a historical record. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

*Historical record. Later documents supersede it where they differ: the generator is repository-only (decision 23), hosting is Microsoft 365 for the executable (decision 22, provisional), and the portal hash is informational only (final readiness review).*

**Status: DESIGN ONLY.** Date: 2026-11-22. Overrides conflicting earlier decisions. Nothing was implemented, pushed, merged, deployed, published or purchased. Zero additional cost is unchanged.

## 1. Requirement coverage

| Your requirement | Where it is addressed |
|---|---|
| `PHD-Installer.exe` is a genuine native Windows desktop application and the only primary downloadable product | System architecture 2A items 1-2; technical design 2A; ADR-3-24; AT-D1 |
| Must not download, generate or ask technicians to run `.cmd`, `.bat` or `.ps1` | System architecture 2A; technical design 2A rule; AT-D2; release manifest rule (no script in `locations`) |
| Own graphical interface; contains dashboard, catalogue, profiles, orchestration, live status, elapsed time, verification, reporting | Technical design 2A table; AT-D5 |
| PowerShell internal only, never technician-facing | Technical design 4.3 (baseline: none); ADR-3-26; AT-D7 |
| Portal provides access to the actual executable, not a script | System architecture 2B and portal rows; schemas 7C release manifest; roadmap Phase 4; ADR-3-24; AT-D3, AT-D4; threat T17 |
| Elevated helper may be a separate signed executable behind one window | Elevation design 2A (three forms compared); ADR-3-18 revised; AT-D8 |
| Phase 2B CMD generator is legacy, not presented as 3.0 | Migration rows 18, 32; ADR-3-15 revised; decision 23; AT-D4 |
| Zero additional cost | Register section 6 cost model; hosting decision 22; AT-D9 |
| Design only until approval | All documents keep DESIGN ONLY status |

## 2. Conflicts found and how they were resolved

| Earlier position | Conflict | Resolution |
|---|---|---|
| Keep the generator as a supported fallback until the pilot passes | Presents a script as part of the product | Legacy, not presented as 3.0, not offered from the 3.0 portal; remove, isolate or keep in the repository only (decision 23) |
| Do not host binaries on Netlify | Portal must give access to the exe | Cost model and a hosting decision (22): Netlify, an IT-controlled location, or both |
| Helper must be a mode of the one exe | Override allows a separate signed helper | Both forms allowed; one-exe recommended; second download rejected |
| Portal's only function today is the generator UI | Contradicts "access to the exe" | Replaced in the 3.0 portal path by a download page; generator removed or isolated (needs separate deployment approval) |
| Signed bundle expires in 30 days | An exe that stops working monthly is unusable | Embedded signed bundle plus data-only fetch or import; expiry blocks provisioning only when no valid bundle exists, never the exe |

## 3. Files changed (all in `docs/3.0/`)

System architecture (2A, new 2B, diagram, tables), technical design (2A, 4.3), elevation design (2A), migration matrix (rows 18, 32, 33), acceptance plan (new 4B AT-D1 to AT-D9, exit rule), roadmap (Phases 4 and 5), schemas (new 7C release manifest, validation row), security architecture (T17), ADR (ADR-3-15 and 3-18 revised; ADR-3-24 to 3-27 new; decisions 5 and 16 replaced; 22 to 25 added), zero-cost register (cost model section 6, two host options). Each document carries an A2 banner. No code, registry, engine or generator file changed.

## 4. New decisions needed from you

22. Hosting the executable (Netlify, IT-controlled location, or both).
23. Legacy generator: remove from the portal, isolate under a labelled legacy path, or repository only.
24. May the application fetch a newer bundle (data only), or is file import the only route?
25. Release manifest signing key: same as the catalogue key or separate.

## 5. Honest limits

- The executable's size is unmeasured, so Netlify credit figures (50, 100, 200 MB examples) are illustrative. Behaviour at the credit limit and any per-file size limit are unconfirmed.
- GitHub Releases and Microsoft 365 storage as hosts are "to confirm" against PHD's actual settings.
- With a self-signed code-signing certificate the executable is not publicly trusted; Windows SmartScreen or Smart App Control may warn or block. Hash verification against the signed manifest is the mitigation, and it depends on the technician or IT doing the check.
- A separate embedded helper does not remove the initial substitution risk.
- Single-file self-extraction, WinGet in the ADMIN context and progress measurability remain open and need Windows evidence. RD-01 to RD-07 are still not run.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Certificate wording corrected in one line; remains a historical record. |
