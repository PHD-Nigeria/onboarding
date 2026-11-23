# PHD Installer 3.0: Final Design Readiness Review

> **Design Review Remediation (2026-11-23):** Signing wording corrected; addendum added; verdict unchanged. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN AND VALIDATION PLANNING ONLY.** 2026-11-22, based on commit `30a192a` on `design/phd-installer-3.0`. Nothing was implemented, built, signed, uploaded, tested on Windows, purchased, pushed, merged or deployed. Phase 2B code, the CMD generator, the registry and the Netlify configuration are unchanged.

**Approval tracking superseded by `PHD-3.0-OWNER-APPROVAL-REGISTER.md` (2026-11-22), which holds every decision with state, evidence, role, dependencies, financial implication and what it blocks. Nothing in it is marked approved. Phase 0 authorisation: `PHD-3.0-PHASE-0-AUTHORISATION-CHECKLIST.md`.**

## 1. Recommendation (detail in section 9)

| Gate | Recommendation |
|---|---|
| **Architecture approval (G0)** | **GO, conditional.** Approve the design as the baseline, on condition that you confirm decisions 26 and 27 and accept that decisions 22 to 25 stay provisional |
| **Implementation authorisation (G2)** | **NO-GO.** No real-device or tenant evidence exists yet |
| **Pilot (G3) and fleet rollout (G4)** | **NO-GO** |

## 2. Evidence status: nothing has been run

| Evidence set | Items | Run | Passed |
|---|---|---|---|
| Phase 2B Windows checks RD-01 to RD-07 | 7 | 0 | 0 |
| Microsoft 365 checks V-M1 to V-M8 | 8 | 0 | 0 |
| Windows security series A to E (plus optional F) | 28 tests | 0 | 0 |
| Product acceptance tests AT-M, AT-D, AT-S | no product exists | 0 | 0 |

Every statement in the design that depends on Windows or tenant behaviour is described as **designed, not proven**.

## 3. The eight objectives

| # | Objective | Result | Where |
|---|---|---|---|
| 1 | Decisions 22 to 25 consistent across all documents | **Done after fixes.** Seven conflicts were found and corrected (section 4). Each decision now has one authoritative location and agreeing pointers (section 5) | This document; release architecture |
| 2 | Complete V-M1 to V-M8 | **Completed as procedures with evidence and pass criteria; not executed.** I have no tenant access, so no check has run and none is claimed to pass | `PHD-3.0-MICROSOFT365-DISTRIBUTION-VALIDATION.md` |
| 3 | Windows 11 Smart App Control and SmartScreen test procedures | **Defined** (series A, B; optional F), with no security setting weakened and "blocked" a valid result | `PHD-3.0-WINDOWS-SECURITY-VALIDATION-GUIDE.md` |
| 4 | Resolve decisions 26 and 27 with trade-offs | **Recommended resolutions written, awaiting your confirmation**: protected-location rule; policy for Windows trust | `PHD-3.0-OPEN-DECISIONS.md` section 2 |
| 5 | Integrity verification and helper protection | **Strengthened** (section 6) | Release architecture 3, 6, 8 |
| 6 | Single-window native EXE still mandatory | **Confirmed** (section 7) | System architecture 2A; acceptance AT-M, AT-D1 |
| 7 | Per-application states and durations | **Confirmed, with one correction** (duration is now measured by a monotonic stopwatch) | Technical design 3.2, 3.3 |
| 8 | Zero additional cost | **Confirmed for every proposed component, with named unverified items** (section 8) | Zero-cost register |

## 4. Conflicts found in this review and how each was resolved

| # | Conflict | Resolution |
|---|---|---|
| 1 | The release architecture let a technician compare the downloaded file with the hash shown on the portal. Page and library could be altered together | **Rule R-HASH:** a hash on the page is informational only. Authority is a signed release manifest, verified independently by the Release Verifier; technicians compare with the **IT Verification Record**, delivered by a channel independent of both portal and library (ADR-3-34; AT-D19) |
| 2 | Substitution of the exe in a user-writable folder was only "detected", which does not meet "a standard user must not be able to replace privileged helper components" | **Protected-location rule** (decision 26, ADR-3-32): provisioning is refused from a user-writable location; the helper re-checks after elevation (AT-D18) |
| 3 | A wiped state folder could let an older catalogue bundle through, and nothing forbade an override | **No override for any role**; high-water mark in a protected folder and a protected registry value; embedded floor; residual after re-imaging stated and bounded by expiry (ADR-3-35; AT-D21) |
| 4 | Six documents still called the generator a "fallback" or "controlled fallback", contradicting decision 23 | Reworded: repository only, not operational, not in the 3.0 portal |
| 5 | The system architecture, roadmap, migration matrix and ADR-3-14 said the portal "stays as `site/`" or "extends `site/`". `site/` is the generator, and `netlify.toml` publishes it | The 3.0 portal gets its **own new folder**; `site/` stays untouched; **nothing of 3.0 may be published under today's configuration**; repointing is a separate approval (BL-11) |
| 6 | Elapsed time was "computed from timestamps in UTC", which a clock change can distort | Duration is measured by the helper with a monotonic stopwatch; start and end remain wall-clock UTC; the UI never computes duration from its own clock |
| 7 | The A2 change record still listed superseded options | Marked historical, pointing to the later documents |

**One consequence needs your attention.** The protected-location rule means the exe is placed by IT (at imaging) or by an ADMIN-credential holder, not run by a technician from their downloads. The portal still gives access to the real exe; the technician still uses one window. If you want technicians to self-install from Downloads, that conflicts with "a standard user must not replace privileged components", and the design would have to relax one of the two. I have not relaxed either.

## 5. Where each decision lives, and the documents that carry it

| Decision | Authoritative text | Also stated in |
|---|---|---|
| 22 Microsoft 365 for the exe; Netlify static portal only | Release architecture 2; Microsoft 365 validation | System architecture 2B; ADR-3-25; security (T20); schemas 7C; register; roadmap; decision register; open decisions |
| 23 Generator in the repository only | Release architecture 10 | System architecture; ADR-3-14, 3-15, 3-28; migration rows 18, 22, 32; roadmap Phase 4; acceptance AT-D4, AT-D16; open decisions |
| 24 Signed HTTPS retrieval and import | Release architecture 5 | Technical design 2B; schemas 7B2, 7C; security 4; ADR-3-29, 3-35; acceptance AT-D13, AT-D15, AT-D21 |
| 25 Separate signing identities | Release architecture 4 | Security 4, 6 and T21; schemas 7B2; ADR-3-30; acceptance AT-D14; open decisions |
| 26 Protected location | Open decisions 2.1; release architecture 6 | Technical design 2B; elevation design 2A; security T18 and section 9; ADR-3-32; AT-D18 |
| 27 Windows trust policy | Open decisions 2.2; release architecture 7 | Security; register; ADR-3-33; validation guide |

## 6. Executable integrity and elevated-helper review

| Requirement you set | How the design meets it | Residual (stated, not hidden) |
|---|---|---|
| Do not represent unsigned or self-signed builds as publicly trusted | Window text "Signed with a PHD self-signed code-signing certificate (not publicly trusted)"; portal says the same; never "verified publisher" | None by design |
| Do not permit a standard user to replace privileged helper components | Protected-location rule; helper re-check; one exe in two modes avoids any extraction or copy step; a separate embedded helper, if chosen, is copied to an admin-only folder and opened with writes denied | A local administrator can replace the file; single-file packaging behaviour must be proven (AT-M17, series A5, D6) |
| Do not trust a hash displayed on the same untrusted page | R-HASH; IT Verification Record; verify-release function in an already verified copy | The human channel carrying the record is the trust root; the **first** copy has nothing to verify it with except layers 2 to 4 |
| Do not allow catalogue rollback | Embedded floor, protected high-water mark, no override, `minAppVersion` | Re-imaged machine can accept a bundle between the floor and the latest until expiry |
| Do not allow catalogue updates to replace the executable silently | The bundle has no code field and no fetchable code URL; the app has no self-update; it only blocks old versions | None |
| Do not expose administrator credentials | Only the Windows consent dialog receives credentials; app, helper, logs, pipe, dumps are searched for them (AT-D20, series C3) | A user typing credentials into a non-Windows window |
| Do not weaken Windows security settings to make testing pass | Guide section 0 rules; "blocked" is a valid result; optional trust-store series needs separate approval and is labelled | None |
| Keep the CMD generator outside the 3.0 portal | Decision 23 and conflict 5 above; AT-D16 scan | None |

## 7. Mandatory requirements still in force

| Requirement | Status | Evidence in the design |
|---|---|---|
| Actual `PHD-Installer.exe` is the primary download | Confirmed | System architecture 2A items 1 and 2; AT-D1 to AT-D3 |
| One graphical window; helper never technician-facing | Confirmed | System architecture 2A; elevation 2A; AT-M1 to AT-M10, AT-D8 |
| Eleven individual installation states per application | Confirmed | Technical design 3.2 |
| Actual start, completion and duration per application | Confirmed (duration now monotonic) | Technical design 3.3; AT-M series |
| No invented progress | Confirmed | Technical design 4.0.10; AT-M11 |
| No technician-facing CMD, BAT or PS1; PowerShell internal only | Confirmed | Technical design 4.3; AT-D2, AT-D7 |
| Protected elevated operations | Strengthened | Section 6 |
| Zero additional expenditure | Confirmed | Section 8 |

## 8. Zero-cost confirmation

| Component | Cost | Notes |
|---|---|---|
| .NET 10, WPF, built-in cryptography | 0 | Open source or part of Windows/.NET |
| VS Code and base C# extension | 0 | Licence terms to confirm (BL-13); **Visual Studio Community and C# Dev Kit are not used** |
| xUnit, Pester, Node, jsdom | 0 | Open source |
| WinGet, Office Deployment Tool | 0 | Existing Microsoft tools; Office licence already owned |
| Authenticode self-signed code-signing certificate; ECDSA keys | 0 | Built-in tooling; **not publicly trusted** |
| Microsoft 365 release library | 0 | Existing licence; features such as audit retention depend on PHD's licence and **nothing is bought** if missing (V-M8) |
| Netlify Free (portal only) | 0 | 300 credits per month, pauses at the limit; the binary is kept off it |
| GitHub existing account | 0 | Alternative only |
| Test machines and Windows licences | 0 | Existing devices only (OD-30); **to be confirmed** |
| Free public timestamp service for signatures | 0 | Optional, an external dependency (OD-29); **to confirm terms** |
| BitLocker To Go, Hyper-V | 0 | Edition-dependent; **to confirm**; another free tool if absent |
| Public publisher trust, hardware signing token, paid hosting, paid monitoring | **Not used, not authorised** | Listed as limitations, not hidden |

No component in the design requires a purchase. Where a feature depends on a licence PHD may not have, the check records a failure and the design falls back.

## 9. Architecture GO / NO-GO

**Recommendation: architecture GO (conditional); implementation NO-GO.**

*Why GO for the architecture.* The design is now internally consistent on the contested points (portal, hosting, generator, signing, rollback, hash trust, protected location, no silent updates, no credential exposure, one window, per-app states and durations, zero cost). Its largest unknowns are **gated rather than assumed**, and each has a stated fallback. Approving the baseline commits you to nothing beyond design.

*Conditions for the architecture approval.* (1) You confirm decision 26, accepting that IT or an ADMIN-credential holder places the exe. (2) You confirm decision 27 as policy. (3) You acknowledge decisions 22 to 25 as provisional.

*Why NO-GO for implementation.* No evidence exists: RD-01 to RD-07, V-M1 to V-M8 and Windows series A to E are all unrun. Any of these could force a redesign:
- Smart App Control or policy blocks a self-signed exe and no zero-cost fleet route exists → the signing and distribution route would need a different answer, possibly a funded one outside this design.
- The Microsoft 365 gates fail → decision 22 returns to you (alternatives documented).
- WinGet does not work for the ADMIN account → the engine approach changes (R1, R2, R3 in the earlier Phase 2B report).
- Single-file self-extraction is unsafe for the elevated process → side-file layout in a protected folder.

*What moves this to a GO for implementation.* Evidence for BL-01, BL-02 and BL-03 filed and independently reviewed; your confirmations (BL-04, BL-05, BL-09); named key custodians and Release Verifier (BL-07, BL-08); DPO notes (BL-12); then your written authorisation (BL-10). The full list with evidence and owners is in `PHD-3.0-OPEN-DECISIONS.md`.

**Not a production-readiness claim.** Nothing here says the system is ready for production use.

## Addendum (2026-11-23): design review remediation

The GO/NO-GO above is unchanged by this addendum. **Phase 0, implementation and production remain NO-GO** until the owner authorises each gate. Six review findings were addressed in documentation (see `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`) and twelve new owner items OA-69 to OA-80 were raised. Nothing was tested; every validation result remains NOT RUN.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Signing wording corrected; addendum added; verdict unchanged. |
