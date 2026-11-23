# PHD Installer 3.0 — Single-Window Session Resilience Design

**Status:** Design only. Proposed. **No scenario has been tested (all NOT RUN).** Behaviours marked *requires technical validation* depend on Windows facts not yet evidenced.
**Added by:** Design Review Remediation (2026-11-23), Finding 5.

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. Eleven failure scenarios, four state layers, persisted records, no-silent-repeat rule. |

---

## 1. Principles

1. **No silent repeat.** After any interruption the app never re-runs an installer automatically. An application whose outcome is unknown is shown as **Interrupted – outcome unknown** until a **read-only re-check** (detection) establishes state; a re-install is offered only as an explicit per-application technician action and begins with a fresh state check.
2. **Cancel never kills an installer** (decision 2 from Phase 2B, retained). Cancel stops the *queue*; the running installer is left to finish and is then verified.
3. **No invented progress.** Elapsed time comes from a monotonic stopwatch; if the stopwatch was lost in a crash, the report says "duration unknown".
4. **No recovery is claimed that the architecture does not support.** There is **no reattachment** of a new UI to a still-running helper in this design (it would need a second named-pipe client protocol and has not been designed or validated). Recovery means: *read the persisted records, re-check actual machine state, and let the technician decide.*
5. **Single session.** A global single-session lock prevents two sessions (section 5, scenario 10).

## 2. Four state layers (never conflated)

| Layer | Owner | Examples | Survives a crash of… |
|---|---|---|---|
| **Dashboard state** (UI) | WPF process | What the window currently shows; selected apps; the eleven states displayed | Nothing; lost when the UI dies |
| **Helper process state** | Elevated helper | Queue position; current installer child; timeouts; heartbeat | Nothing; lost when the helper dies |
| **Installer process state** | WinGet / installer / Office setup | Running, exited with a code, killed by OS | Independent of both; may continue if its parent dies *(requires technical validation)* |
| **Persisted session records** | Files on disk | Session journal, per-app intent and result entries, final report | Everything except disk loss |

The truth of whether an application is installed comes **only** from independent detection of the machine (Application Verification Model), never from a UI label or a missing record.

## 3. Persisted records (proposed)

| Record | Written by | When | Contents | Survives |
|---|---|---|---|---|
| **Session journal** (append-only, one file per session) | Helper (elevated); UI writes a minimal "session opened/closed" entry | Before and after every state change; flushed after each append | Session ID, machine, technician (non-sensitive identifier), release version, catalogue sequence, queue, and per application: `intent-start` (before the installer is launched), `installer-started` (process ID, start time), `installer-exited` (exit code, time), `verification-result`, final status | Dashboard/helper crash, restart, power loss up to the last flushed write (flush guarantees **require technical validation**) |
| **Final report** (schema 3, proposed) | Helper/UI at end of session | End, or at the next launch for an interrupted session | Per-app fields (Application Verification Model, section 6) plus interruption cause | Same |
| **Single-session lock** | UI + helper | Session start | Session ID; holder process IDs; start time | Cleared at clean end; stale detection at next launch |

Proposed location: a folder under `%ProgramData%\PHD\Installer\` with an ACL that lets the helper write and standard users read only (**path and ACL require technical validation, series D**). Records contain **no credentials** (R-CRED), no secrets and no personal data beyond a technician identifier chosen by the owner (OD-32 retention periods **proposed, not approved**).

**Write-ahead rule:** `intent-start` is journalled **before** the installer is launched, so a crash between launch and result is *visible* at the next launch as "intent without result" — the key to refusing silent repeats.

## 4. Next-launch recovery behaviour (applies to every interruption)

At launch the UI reads the journal and the lock:

1. If a stale lock and a session without a clean end exist → show **"Previous session was interrupted"** with a per-application table: *journal state* and *current detected state* side by side.
2. The app runs **read-only detection** for every application that has `intent-start` without a verified result (no install, no uninstall, no change).
3. Each application is labelled using the model below; **none is re-run automatically**:

| Journal says | Detection says | Label shown | Allowed technician action |
|---|---|---|---|
| intent-start, no exit | Detected + verified | *Interrupted — found installed and verified; session did not finish* | Accept (adds to the report) or re-check |
| intent-start, no exit | Not detected | *Interrupted — not installed* | **Retry** (new explicit action; fresh state check first) |
| intent-start, no exit | Detected, not verified / partial | *Interrupted — partial; requires manual attention* | Manual attention; Retry only after technician confirms |
| installer-exited(code), no verification | Detected + verified | *Exited with code N; independent verification passed* | None needed |
| installer-exited(code), no verification | Not detected | *Exited with code N; independent verification failed* | Retry per rules |
| queued, never started | — | *Not started* | Resume the remaining queue by starting a **new session** (not a continuation of the old one) |

4. A **new session** is created for any resumption; the old session's report stays as it was, marked **Interrupted** with the cause (if known) or **cause unknown**.

## 5. The eleven scenarios

Notation: **D** = dashboard, **H** = helper, **I** = installer process, **P** = persisted records. "Technician next" assumes the app is relaunched from the protected folder. All behaviours below are **proposed and NOT RUN**.

| # | Scenario | 1. Expected behaviour | 2. Running installer | 3. Queue | 4. Session recoverable? | 5. Records that survive | 6. Final report wording | 7. Technician next |
|---|---|---|---|---|---|---|---|---|
| **1** | **Technician closes the dashboard during installation** | UI intercepts the close: *"Installation is running. Closing stops the queue after the current application finishes. Close anyway?"* Default **No**. On **Yes** the UI tells H to "finish current, then stop", writes `ui-closed-by-technician`, and exits. | Left to finish (never killed). H waits for it (bounded by its timeout), verifies, journals. | **Stops** after the current app. Remaining apps stay *Not started*. | **Partly.** No reattachment. The technician relaunches and reads P; the in-flight app is detected/verified by H before H exits. | Journal complete for current app; remaining apps queued | *"Session ended by the technician at app K. Completed: …; Not started: …."* | Relaunch; review; start a **new session** for the remainder. |
| **2** | **Dashboard crashes** (UI process dies) | H sees the pipe close (see 4). H applies the same "finish current, then stop" rule; it does not wait for a new UI. | Left to finish; verified by H | **Stops** after current | Same as 1 (no reattachment) | Journal up to the crash; UI's displayed state lost | *"Dashboard stopped unexpectedly. Session ended after app K."* | Relaunch; follow next-launch recovery (section 4). |
| **3** | **Elevated helper crashes** | UI detects heartbeat loss after N missed beats (proposed: 3 × 5 s = 15 s; **requires validation**). UI shows **"Helper stopped. Installer status unknown."** and **does not restart the helper automatically.** | May **still be running** (child of a dead helper is not auto-killed unless a Job Object requires it; the design does **not** use kill-on-close, so an orphan is possible — *requires technical validation*) | **Stops** (nothing orchestrates) | **Partly.** Technician waits or relaunches; recovery by detection only | Journal to the last flushed entry (`intent-start` likely without exit) | *"Helper stopped during app K; outcome unknown until re-checked."* | **Wait** (suggested 5 min; bounded by the app's timeout) then relaunch; detection decides. Never start another install while the orphan may run. |
| **4** | **Named pipe drops** (without either process dying) | Both sides detect a broken pipe. H: finish current app, then stop (as 2). UI: *"Connection to the installer helper was lost."* with a **Reconnect** *not offered* (no reattach protocol designed). | Left to finish | **Stops** after current | As 2/3 (no reattach) | Journal intact | *"Connection lost at app K."* | Close and relaunch; recovery by detection. |
| **5** | **Windows restarts unexpectedly** (non-planned) | All processes end. Nothing resumes automatically (**no auto-start entry**; a technician-facing auto-run is a risk). | Terminated by Windows mid-run; outcome depends on the installer (an MSI may roll back; Office may leave partial state — *requires technical validation*) | **Stops** | **No continuation.** Records only. | Journal to the last flush | *"Session ended by a Windows restart at app K; outcome unknown."* If the restart was *requested* by an installer (exit codes 3010/1641) the status is **Requires restart** (a different, expected state). | Relaunch; section 4 recovery; detection decides; retry only by explicit action. |
| **6** | **Power loss** | As 5, plus possible incomplete last journal write. | Terminated abruptly; filesystem state uncertain | **Stops** | **Records only**; the last entry may be missing | Journal up to last durable flush (**requires technical validation**); `intent-start` may be absent if it was not flushed → the app is *Not started* in P but **detection** is still run for **all** apps in the previous queue, so an unrecorded install is still found | *"Session ended unexpectedly (probable power loss); records may be incomplete."* Wording is **probable**, not asserted | Relaunch; detection; manual attention for partials. |
| **7** | **Installer hangs** (process alive, no exit, within its timeout) | H keeps the app *Installing* with the **elapsed time** only (no fake percentage); at 50 % and 90 % of the timeout shows *"Running longer than usual"*. The app **cannot tell a hang from a long install** (limit stated). | Not killed | **Waits** (sequential) | Yes, if the UI and H are alive | Journal: `installer-started`, no exit | While running: "Running — N minutes". | Wait; contact IT after the timeout (case 8); never kill from the app. |
| **8** | **Installer times out** (per-app timeout: Chrome/VLC/WinRAR 15 min; AnyDesk 20; HP Support Assistant 30; Microsoft 365 90) | H stops *waiting*, **does not kill** the installer, runs detection, marks **Requires manual attention — timed out** (or *Installed but verification failed*/*Installed and verified* if detection shows so). | Continues running unless it exits by itself | **Pauses** at this app: the installer is **not assumed to have stopped**, and the next installer is **not** started while the previous may still hold installer locks. The technician makes an **explicit** choice: *Wait more*, *Stop session*, or *Continue*. **Continue is offered only after an independent verification of this application has been recorded and no installer process for it is detected running**; otherwise only *Wait more* and *Stop session* are offered. | Yes (UI and H alive) | Journal: timeout event, detection result | *"Timed out after N min; installer left running; independent detection: …"* | Choose an action; check the machine manually; do not retry until detection is clean. |
| **9** | **Technician attempts cancellation** (Cancel button) | Confirmation: *"Cancel stops remaining applications. The one running now will not be stopped."* | Not killed; finishes and is verified | **Stops** after the current app; others *Not started*; marked **Cancelled by technician** (not *Failed*) | Yes, within the same session until it ends; then via new session | Full journal | *"Cancelled by technician after app K. In-flight app K completed with: …; independent verification: …."* | Review; start a new session for the rest if wanted. |
| **10** | **Technician tries to start a second provisioning session** | A **global** single-session lock (named mutex plus lock record) refuses it. Second instance of the UI shows *"A provisioning session is already active on this computer"* (with started time, technician) and offers **Bring existing window to front** (same user) or **Close**; a different signed-in user sees only the notice. No second helper is started. | Unaffected | Unaffected | Yes (first session) | Journal: `second-session-refused` | Noted in the first session's report as an event only | Use the existing window; if it is gone (crash), relaunch → section 4 recovery clears the stale lock after detection. |
| **11** | **Partially completed installation encountered at next launch** | Section 4: journal-versus-detection table. Nothing re-runs. | None running (or the app notes a still-running installer found by process detection *(requires technical validation)* and blocks Start until it exits) | New session only | Via a **new session**, not continuation | Old journal, old report (Interrupted) | *"Previous session interrupted. Current machine state: …."* | Decide per app: accept, manual attention, or explicit Retry (fresh state check first). |

## 6. Statuses added by this design

| Status | Meaning |
|---|---|
| **Interrupted — outcome unknown** | Journal shows `intent-start` with no result and detection has not yet run or is inconclusive |
| **Interrupted — found installed and verified** | Detection after the fact |
| **Cancelled by technician** | Queue stopped by technician; not an error |
| **Requires manual attention — timed out** | Timeout reached; installer left running |

These extend (and do not replace) the eleven dashboard states and the Phase 2B status list. Mapping is in the Application Verification Model, section 7.

## 7. What is not supported (stated plainly)

- Reattaching a new dashboard to a running helper.
- Resuming a half-finished installer where it stopped.
- Rolling back an installation.
- Guaranteeing an accurate journal after power loss.
- Distinguishing a hung installer from a slow one.
- Killing installers (never done).
- Surviving a user logging off during a session (helper behaviour on logoff **requires technical validation**; treat as scenario 2).

## 8. Cross-references

`PHD-3.0-APPLICATION-VERIFICATION-MODEL.md` · `PHD-3.0-TECHNICAL-DESIGN.md` section 4.0.11 · Tests AT-R1 to AT-R14 · Decisions ADR-3-42 to ADR-3-43 · Risks RK-11 to RK-14 · Approvals OA-77 to OA-78.

## Revision history (Phase 0 readiness preparation)

| Date | Change |
|---|---|
| 2026-11-23 | Scenario 8 (installer timeout) tightened to match the owner-facing proposal for OA-77: the queue pauses, the installer is not assumed stopped, and *Continue* requires a recorded independent verification and no running installer. Still proposed; OA-77 is not approved. |
