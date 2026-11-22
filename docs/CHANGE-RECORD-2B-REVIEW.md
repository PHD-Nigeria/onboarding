# Change Record: Phase 2B review round (2026-11-22)

Baseline: commit `4321d6b` (Phase 2B milestone you reviewed). This record lists everything changed since, so nothing is hidden. Branch `phase-2b/installer-reliability`. Nothing pushed, merged into `main` or deployed.

## 1. Summary

| Area | Changed? |
|---|---|
| Shipped installer behaviour (what laptops receive) | **Yes.** Log permissions, sanitised summary, per-app timeouts, state check before retry, version string |
| Registry | **Yes.** `timeoutMinutes` on the six apps, `LOG_POLICY`, tool version `2.0.0-dev.2b.1`. The six application definitions (IDs, names, methods, WinGet IDs, verification rules, disk thresholds) are **unchanged** |
| Page | No change (the page already passes the build time) |
| Signing | **Nothing implemented.** Design document only |
| Phase 2C | **Nothing implemented.** Design document only. No application or package ID added |
| `main`, GitHub, Netlify | Untouched |

## 2. Commits since the milestone

| Commit | What |
|---|---|
| `5e9aa3f` | Decisions 1 and 2: restricted logs, sanitised summary, per-app timeouts, state check before retry, version bump, regenerated goldens |
| (this change set) | Design documents, run sheet, decision log, report update, this record, final evidence |

## 3. Behaviour changes in the installer

| # | Change | Reason |
|---|---|---|
| 1 | The log root, `logs` and `state` no longer give Users any access. Access: SYSTEM, Administrators, plus `LOG_POLICY.readerSids` (empty) | Decision 1 |
| 2 | New `summary` folder, protected separately (Users read and execute). It receives `completion-<time>.json`, a sanitised result: install ID, versions, build channel, overall result, restart flag, per app: name, status, reason, attempts. No computer or user names, paths, command output or free text | Decision 1 |
| 3 | Console message: full logs and detailed report are administrator-only; prints the summary path | Decision 1 |
| 4 | Every install runs with the app's time limit (Chrome, VLC, WinRAR 15 min; AnyDesk 20; HP Support Assistant 30; Microsoft 365 90; ODT download 15) | Decision 2 |
| 5 | **No installer is ever terminated on timeout.** 120 second grace wait, then: finished late means judged by real exit code and state (`Timeout: finished-late`); still running means *Requires manual intervention* (`timeout-still-running`), no retry, no second install | Decision 2 |
| 6 | Office setup still running leaves its configuration file in place | Decision 2 (the running setup may still read it) |
| 7 | State is re-checked before a retry is offered; an app now present becomes *Already installed and verified* (`verified-before-retry`) and drops off the retry list | Decision 2 |
| 8 | Only WinGet's read-only `--version` and `source list` queries may be stopped on timeout (60 seconds) | Safe to stop, no install in progress |
| 9 | Installer output is now captured through redirected files (needed for timeouts) instead of a pipe | Mechanism for 4 and 5. **Windows PowerShell 5.1 behaviour to confirm** |
| 10 | Result objects gain a `Timeout` field (`null`, `finished-late`, `still-running`) | Report completeness |
| 11 | Tool version `2.0.0-dev.2b.1` | Evidence names the exact build |

## 4. Files

| File | Change |
|---|---|
| `installer/engine.ps1` | Probes `Probe-WinGetRun` (timeout, no-kill), `Probe-ReadShared`, `Probe-WaitProcess`, `Probe-RunOdt` (timeout); `Complete-TimedRun`, `Update-StateBeforeRetry`, `New-Summary`; ACL specs; summary writing |
| `site/js/registry.js` | `timeoutMinutes`, `LOG_POLICY`, version |
| `site/js/generator.js` | Embeds `TimeoutMin` and `$LogReaders`; rejects invalid timeouts and invalid reader SIDs |
| `site/js/template.js` | Regenerated |
| `tests/golden/*` | Regenerated deliberately (hashes changed) |
| `tests/helpers/mock-run.ps1` | Mock probes updated for timeouts |
| `tests/installer-2b.test.js`, `registry.test.js`, `generator.test.js` | Updated and extended |
| `tools/mutation-check.js` | 7 more mutations |
| `docs/*` | New: `SIGNING-ARCHITECTURE-PROPOSAL.md`, `PHASE-2C-APPLICATION-CATALOGUE-DESIGN.md`, `RD-01-07-RESULTS.md`, this record. Updated: `DECISIONS.md`, `PHASE-2B-REPORT.md`, `REAL-DEVICE-TEST-PLAN.md` (RD-47, RD-48, RD-53, RD-58, RD-59), `UPDATED-TEST-EVIDENCE.md` |

## 5. Test results

See `docs/UPDATED-TEST-EVIDENCE.md` (updated). All results are Linux, PowerShell 7, fakes. **No Windows evidence exists.**

## 6. Not done, and why

| Item | Why |
|---|---|
| RD-01 to RD-07 results | Need real Windows machines and accounts. Run sheet prepared |
| Signing implementation | Awaiting your approval of a layout (decision 4) |
| Phase 2C implementation | Gated on RD-01 to RD-07 review (decision 5) |
| Any new application or WinGet ID | None verified; none added |
| Naming the IT provisioning account for log access | It is an administrator today, so it already has access. A non-administrator group needs its SID from you |
