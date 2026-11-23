# PHD Installer 3.0: Amendment A2 Decision Resolution Record

> **Design Review Remediation (2026-11-23):** No content change; historical record, reviewed for consistency. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY.** 2026-11-22. No implementation, signing, purchase, push, merge, deployment or publication. Phase 2B engine, generator, registry, site files and Netlify configuration unchanged.

## 1. What was decided (recorded as provisional direction)

| # | Direction recorded | Status |
|---|---|---|
| 22 | Netlify for the static portal and download page; existing Microsoft 365 storage for `PHD-Installer.exe`, gated by V-M1 to V-M8; Netlify binary hosting and GitHub Releases documented as alternatives | Provisional, gated |
| 23 | Generator stays in the repository only; excluded from the 3.0 portal; not offered as a 3.0 download; nothing deleted; publishing configuration untouched | Provisional |
| 24 | Signed data-only catalogue updates by HTTPS and manual import; signature, schema, expiry, rollback checks; no silent executable update | Provisional |
| 25 | Separate catalogue and release-manifest signing identities; keys offline and outside repository, portal and app; zero-cost signing and its limits documented | Provisional |

## 2. Mandatory reviews: where answered

| Review | Answer in |
|---|---|
| 1 Microsoft 365 distribution and technician access | Release architecture 2.1 to 2.3 |
| 2 Authenticity of the download | Release architecture 3 |
| 3 Helper tampering and replacement | Release architecture 6; threat T18 |
| 4 Smart App Control and Windows behaviour | Release architecture 7 |
| 5 Download integrity and rollback | Release architecture 8; threat T19 |
| 6 Netlify free-tier exposure | Release architecture 9; register 6.1 |

## 3. Findings that matter

- **Netlify Free pauses the whole site when credits run out and refuses new production deploys** (verified). Hosting the exe there lets anyone with the URL exhaust the month and block even a revocation notice. This is the main reason the binary is kept in Microsoft 365.
- **Smart App Control:** Microsoft's page confirms it allows apps recognised by Microsoft's intelligence or signed by a CA in the Trusted Root Program, and turns itself off for devices judged a poor fit. It does **not** say how internal or self-signed certificates are treated or whether it can be re-enabled. Not assumed; to be tested.
- **SmartScreen:** a self-signed file is treated like an unsigned one; EV certificates no longer bypass it (verified).
- **GitHub Releases:** 2 GiB per file, no stated bandwidth or total limit (verified); private-repository download access not verified.
- **Microsoft 365:** 250 GB per file, 1 TB base storage plus 10 GB per licence, administrators may block file types, the most restrictive sharing setting wins (verified). PHD's actual settings, Conditional Access, download reliability and audit are not known.
- **Substitution before first elevation cannot be prevented at zero cost** when the exe runs from a user-writable folder; it is detected, and the second stage can be hardened.

## 4. Files

New: `PHD-3.0-RELEASE-ARCHITECTURE.md`, `PHD-3.0-DECISION-REGISTER.md`, this record. Updated: architecture decisions (ADR-3-25 revised; ADR-3-28 to 3-32; decisions 22 to 25 recorded, 26 and 27 raised), security architecture (T18 to T21, signing identities), technical design (2B), schemas (7B2, release manifest fields), acceptance plan (AT-D10 to AT-D17), zero-cost register (verified rows, 6.1), system architecture (2B pointer).

## 5. Blockers requiring you

B1 Microsoft 365 gate checks; B2 approval of a clean Windows 11 Smart App Control test; B3 first-run location (decision 26); B4 key custodians and offline machine; B5 later approval to repoint Netlify at a 3.0 portal folder; B6 RD-01 to RD-07 on Windows; B7 architecture approval and implementation authorisation; B8 exe size once built. Decision 27 (Windows trust for the zero-cost certificate) waits on B2.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | No content change; historical record, reviewed for consistency. |
