# PHD Installer 3.0: Amendment A1 Change Record

> **Design Review Remediation (2026-11-23):** No content change; historical record, reviewed for consistency. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Design only.** Branch `design/phd-installer-3.0`. No code, Phase 2B engine, CMD generator, registry, test or deployment file was changed. Nothing pushed, merged or deployed. No paid tool, service, hosting or certificate introduced.

## 1. Requirement coverage

| Your requirement | Where it is now designed |
|---|---|
| 1. Final product is a native `PHD-Installer.exe`; not a CMD as the experience; generator is legacy fallback | System architecture 2A and component table; ADR-3-15 (revised), ADR-3-17; roadmap cross-phase rule; migration row 18 |
| 2. All apps in ONE window; no separate command windows, manual installers, PowerShell sessions, script downloads | System architecture 2A; technical design 3.1; AT-M1, M2, M10 |
| 3. Live per-application rows with 11 states, download and install progress where measurable, verification, start, completion, elapsed, outcome, reason, retry; no invented percentages | Technical design 3.2 (states and mapping from Phase 2B statuses), 3.3 (row content), 4.0.10 (what is measurable per method); schemas 7A; ADR-3-20, 3-22; AT-M3, M11 |
| 4. Overall dashboard (totals, completed, installing, waiting, failed, overall progress, session and individual durations) and final summary | Technical design 3.1, 3.4, 3.5; schemas 7B; AT-M5, M9 |
| 5. Engine: background execution, async orchestration, per-app state, structured events, cancellation and safe shutdown, timeouts, retry, independent verification, dependencies and machine-wide requirements | Technical design 4.0.1 to 4.0.10; elevation 5A; schemas (`dependsOn`, `installOrder`, `progress`, events); ADR-3-19, 3-21 |
| 6. TECH/ADMIN: UI in TECH, UAC, helper returns structured progress, dashboard keeps showing status, no credentials exposed | Elevation design (amended) sections 2, 3, 4, 5, 5A; security T15, T16 |
| 7. Update affected documents; single-window experience a mandatory acceptance requirement | The seven named documents, plus security and schemas; acceptance plan 4A |
| 8. Acceptance criteria | AT-M1 to AT-M10 map one to one; AT-M11 to M17 added |
| 9. Design only; no engine or generator change; no push, merge, deploy; no paid items | Confirmed; see section 4 |

## 2. What changed, by document

| Document | Change |
|---|---|
| `PHD-3.0-SYSTEM-ARCHITECTURE.md` | Amendment banner; new **section 2A** (mandatory product experience, honest Windows limits); rewrote the Desktop UI, Installation engine and Elevation rows; diagram labels (helper is a mode of `PHD-Installer.exe`, live per-app events); data flow 2; two new risks (single-file self-extraction, what WinGet and ODT expose); generator noted as legacy |
| `PHD-3.0-TECHNICAL-DESIGN.md` | Amendment banner; project table (helper mode, orchestrator, event contracts); packaging now `PHD-Installer.exe` with the self-extraction issue stated; screens 8 to 10 rewritten; **new 3.1 to 3.6** (dashboard layout, eleven states and mapping, row content, summary metrics, final summary, icons); **new 4.0** (process model, async orchestration, sequential default, dependencies, state tracking, events, timeouts, retry, cancellation, per-method progress rule) |
| `PHD-3.0-TECH-ADMIN-ELEVATION-DESIGN.md` | Amendment banner; helper as mode of the same exe; pipe now **required**; section 4 rewritten (live event channel, snapshot kept as supplement, "no live channel" rejected); events and cancel message defined; **new 5A** (cancel, UI closed, re-attach, heartbeat loss, helper crash, declined UAC, restart); sequence diagram and test list extended |
| `PHD-3.0-PHASE-2B-MIGRATION-MATRIX.md` | **Strategy replaced**: embed-then-port withdrawn, port orchestration first, PowerShell frozen as reference, oracle and fallback; rows 9, 17, 18 amended; **new rows 27 to 31** (live states, cancellation, heartbeat and snapshot, separate verification result, measurable progress); porting order rewritten |
| `PHD-3.0-ACCEPTANCE-TEST-PLAN.md` | Banner; **new section 4A, AT-M1 to AT-M17**; AT-E10 and the exit rule amended; acceptance of 3.0 requires AT-M1 to AT-M10 on Windows |
| `PHD-3.0-IMPLEMENTATION-ROADMAP.md` | Banner; Phase 2 gains the dashboard on a simulated engine; Phase 3 tasks and criteria rewritten; Phase 6 includes AT-M; Phase 7 delivers `PHD-Installer.exe`; cross-phase rule |
| `PHD-3.0-ARCHITECTURE-DECISIONS.md` | ADR-3-04, 3-06, 3-15 revised; **ADR-3-17 to 3-23 added**; decisions 2 and 3 replaced; **decisions 16 to 21 added**; four unresolved technical issues added |
| `PHD-3.0-CATALOGUE-AND-MANIFEST-SCHEMAS.md` | Application fields `dependsOn`, `installOrder`, `progress` (both examples updated); **new 7A event schema** with two illustrative examples; **7B** per-app timing and separate verification result; validation matrix rows for events and one report entry per selected app |
| `PHD-3.0-SECURITY-ARCHITECTURE.md` | Threats T15 (dashboard misinformation) and T16 (event flooding); single-executable note on the launch problem |
| Not changed | Zero-cost register (no new technology), `docs/` Phase 2B files, all code |

## 3. Earlier proposals this amendment withdrew or changed

1. **"Embed the PowerShell engine first"**: withdrawn. It cannot supply honest per-application live state without changing the frozen engine or parsing its console text.
2. **"Progress channel: file or none first, pipe later"**: withdrawn. The live channel is mandatory.
3. **Separate helper executable**: now a mode of `PHD-Installer.exe` (recommended), with the second-executable alternative left as a decision.
4. **Distribution as a zip**: replaced by `PHD-Installer.exe` plus a published SHA-256.

## 4. Honest limits and open items this amendment surfaces

- **One window is not absolute.** The UAC dialog is a Windows secure-desktop prompt and cannot be embedded. Microsoft's Office setup window appears if the Phase 2B setting stays on (decision D-ODT). Some installers may ignore silent switches. These are tested and recorded (AT-M10), not promised away.
- **Progress honesty.** WinGet's redirected output has not been examined, so no download progress can be promised. Office exposes none. Rows show operation and elapsed time unless real numbers exist.
- **Sequential installs by default**, so "installing now" is normally one app. Parallel installs are not proposed without evidence (D-SEQ).
- **Single-file packaging risk:** a self-contained single-file WPF publish may extract files at start-up; whether an elevated process would load files a standard user can modify must be tested (AT-M17). A protected side-file layout is the fallback.
- **Cost of the strategy change:** more porting effort than embed-first. It is the price of the mandatory experience.
- **Everything remains unproven on Windows.** RD-01 to RD-07 are not run; none of this is production-ready.

## 5. New decisions for you

Decisions 16 to 21 in `PHD-3.0-ARCHITECTURE-DECISIONS.md`: one executable or two; Office setup window; sequential installs; icons; single-file fallback; stall threshold and heartbeat interval. Decisions 2 and 3 are re-stated (engine strategy and live channel).

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | No content change; historical record, reviewed for consistency. |
