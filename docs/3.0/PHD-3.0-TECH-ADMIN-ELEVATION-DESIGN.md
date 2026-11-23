# PHD Installer 3.0: TECH/ADMIN Elevation Design

> **Design Review Remediation (2026-11-23):** Signing wording corrected; resilience and placement pointers added. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY, PROPOSED. Nothing has been tested on Windows.** The Phase 2B evidence for this area is mocks only; RD-03, RD-04 and RD-07 are not run.

**Amendment A1 (2026-11-22):** the desktop dashboard must keep showing live per-application status for the whole session, so the **structured live event channel is now mandatory** (the earlier "file or none first, pipe later" path is withdrawn). The helper is a mode of `PHD-Installer.exe`. Cancellation, safe shutdown, heartbeat and re-attach are specified (sections 4, 5 and 5A).

**Amendment A2 (2026-11-22, overriding):** `PHD-Installer.exe` is a genuine native Windows application and the **only primary downloadable product**; the portal's primary job is to give access to that real executable (never a generated script); PowerShell may be an internal, hidden component only; the elevated helper may be a separate signed executable behind the one window; the Phase 2B `.cmd` generator is legacy and is not presented as PHD Installer 3.0. Zero cost is unchanged. See `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md`.

**Final readiness review (2026-11-22):** the hash on a download page is **informational only**; trust comes from a signed release manifest verified independently (IT Verification Record). Decision 26 is resolved as a **protected-location rule**. Decision 27 is resolved as a **policy** (no security setting weakened, no public-trust claim). Catalogue rollback has no override. See `PHD-3.0-FINAL-DESIGN-READINESS.md`.

## 1. The model

A technician signs in as **TECH** (standard user). A separate **ADMIN** account supplies credentials through the Windows UAC dialog. The installs are **machine-wide**. Three identities must always be kept apart in code, logs and reports:

| Identity | Meaning | Where it comes from |
|---|---|---|
| Original user | TECH, who started the app | The **pipe client identity** seen by the helper (not an argument) |
| Elevated principal | ADMIN, whose token the helper runs under | The helper's own `WindowsIdentity` |
| Install target | The machine (machine-wide scope) | Fixed by design; per-user installs never count |

## 2. Evaluation of the options requested

| Option | Verdict |
|---|---|
| **Separate elevated helper** | **Recommended**, delivered as a **mode of the same `PHD-Installer.exe`** (`--elevated-helper`, started through UAC, loads no UI code) so the product stays one executable; a second executable is the alternative (decision). Smallest privileged surface either way; the UI stays unprivileged |
| Windows UAC (`runas` through the shell) | **Required.** The only way ADMIN credentials are entered without the app seeing them. The app starts the helper with the shell "runas" verb; for a standard user Windows asks for administrator credentials |
| Named pipe with restrictive ACL | **Required** for the live dashboard (see 4) |
| Strict message schemas | **Required** (section 5) |
| Validation of every privileged operation | **Required**: the helper re-derives everything from the signed bundle |
| Secure temporary storage | **Required**: protected run folder, not TECH's temp |
| Process and execution identity verification | **Required, best effort** (section 6) |
| Signed helper | Desired. Zero cost allows only a self-signed code-signing certificate (S1); see the signing document for the limits |

## 2A. One executable with a helper mode, or a separate signed helper? (Amendment A2)

Your override allows a separate signed helper executable operating behind the main window, provided technicians interact with one window and download one product, `PHD-Installer.exe`.

| Form | How it works | Security effect | Verdict |
|---|---|---|---|
| **One executable, two modes** | UI mode and `--elevated-helper` mode in `PHD-Installer.exe`; UAC starts the same file in helper mode (no UI loaded) | One file, one hash, one signature to publish | **Recommended** (simplest) |
| **Separate signed helper embedded in the exe** | `PHD-Installer.exe` carries the helper; at elevation, a first elevated stage (still `PHD-Installer.exe`) copies the helper to an admin-only folder, verifies its SHA-256 and signature, and launches it from there | The long-running privileged work runs from a protected path, **but the first elevated stage is still started from the file the technician launched**, so the initial substitution risk (security design section 5) is removed for standard users **only** by the protected-location rule (decision 26: the file must sit in a folder a standard user cannot modify) | Acceptable if you want a distinct, separately signed privileged component; adds a stage and a file copy |
| **Helper shipped as a second download** | Technician obtains two files | Contradicts "primary downloadable product is `PHD-Installer.exe`" | **Rejected** |

Either acceptable form keeps the technician in **one window**: the helper never shows UI; its only visible element is the Windows UAC dialog. "Signed" at zero cost means signed with a self-signed code-signing certificate, not publicly trusted (security design 6).

## 3. Flow

```mermaid
sequenceDiagram
  participant T as TECH (App, standard)
  participant W as Windows UAC
  participant H as Helper (ADMIN, elevated)
  participant G as WinGet / ODT
  T->>T: verify bundle (signature, expiry, sequence)
  T->>W: start helper with runas
  W-->>T: credential prompt (ADMIN typed here; app never sees it)
  W->>H: helper starts elevated
  H->>H: elevated? image check? mutex? protected folders
  H->>H: verify bundle again (own copy), pipe created with ACL
  T->>H: connect to pipe
  H->>H: client SID, client image check
  T->>H: request {bundleHash, sequence, profileId, appIds[]}
  H->>H: schema + lookup validation against signed bundle
  H-->>T: accepted / refused (reason code only)
  H->>H: resolve WinGet in THIS context
  H->>G: install (timeout), verify independently
  H-->>T: structured events (state, operation, timestamps, heartbeat)
  T->>H: cancel (optional, never kills an install)
  H->>H: full log (admin-only), report, sanitised summary
  H-->>T: completion event, then exit
```

Failure paths: UAC declined (error 1223) is shown as a normal outcome, nothing runs; the helper started without elevation exits with code 3; two runs at once use the same global mutex as Phase 2B (exit 2); a non-administrator helper never loops.

## 4. Live event channel (mandatory)

The dashboard needs ordered, per-application events for the whole session, plus a way to cancel safely.

| Option | Verdict |
|---|---|
| **A. Named pipe, helper is server, ACL-restricted** | **Chosen.** Pipe DACL grants only SYSTEM, Administrators and the TECH SID the UI claimed; the helper checks the real client SID by impersonation and the client image; one client at a time; size and rate limits both ways; events are sanitised |
| B. Sanitised file polled by the UI | Not sufficient on its own (latency, no cancel, no heartbeat). **Kept as a supplement:** the helper also writes a sanitised **session snapshot** to the readable summary folder so a restarted UI can re-attach and so the UI can cross-check its event-built view against the helper's own final summary |
| C. No live channel | **Rejected.** Cannot meet the single-window live-monitoring requirement |

Because the channel carries data from an elevated process to a standard-user process, it is one-way for results (helper to UI) with exactly two UI-to-helper messages: the install request and cancel. The UI validates every incoming event against the schema and a rate cap; the helper's admin log and sanitised summary, not the event stream, are the record of truth.

## 5. Strict message schema

**Request (UI to helper), version 1:**

| Field | Rule |
|---|---|
| `v` | integer, must equal 1 |
| `type` | the constant `install` |
| `bundleSha256` | 64 lowercase hex; must equal the helper's own verified bundle |
| `sequence` | integer; must equal the verified bundle's sequence |
| `profileId` | optional; must exist in the bundle |
| `appIds` | array, 1 to 16 items; each matches `^[a-z0-9-]{1,40}$`, exists, is `approved`, is eligible (profile, restricted rules) |
| `labels` | optional object: `ticket`, `technician`, `deviceLabel`; strings of at most 64 characters from a safe character set; **stored only as audit labels** |

Anything else (unknown fields, extra array items, wrong types, over 16 KB, duplicate IDs) is refused with a reason code. **There is no field for a path, command, argument, URL or version.**

**Events (helper to UI)**, each with `seq`, UTC time and, where relevant, `appId`: `accepted`, `refused{reason}`, `session{state}`, `preflight{check,state}`, `appState{appId,state,operation,reason?}`, `measure{appId,kind,done,total}` (**only when both numbers come from the source**), `verification{appId,method,strength,found}`, `appResult{appId,status,reason,startedAt,finishedAt,durationSeconds,attempt}`, `retryOffer{appIds}`, `heartbeat`, `complete{overall,summaryFile}`. No computer name, user name, path or command output. Full definition in the schemas document.

**Cancel message (UI to helper):** `{ v:1, type:"cancel" }` and nothing else.

## 5A. Cancellation, safe shutdown, heartbeat and re-attach

| Situation | Behaviour |
|---|---|
| Technician presses Cancel | Helper starts nothing new; queued apps become *Skipped* (`cancelled-by-technician`); the app currently installing continues to its end or time limit (**never killed**), is then verified; the session finishes normally with logs, report and summary |
| UI window closed mid-session | The UI warns first. If it exits anyway, the helper keeps going to a safe end |
| UI restarted during or after a session | It finds the sanitised session snapshot and re-attaches (or shows the finished summary) |
| UI cannot reach the helper | Heartbeat missed: row banner "helper not responding"; the UI does not kill or restart anything. The TECH user cannot terminate the ADMIN-owned helper |
| Helper crashes | The mutex is released (abandoned lock reusable, as Phase 2B); the UI shows the last known states as "interrupted" and points to the admin log; no installer is assumed complete without state re-check on the next run |
| UAC declined | No helper, no change; dashboard shows the session as not started |
| Windows restart needed | Reported as Requires manual attention; **never initiated by the tool** |

## 6. Identity and integrity checks in the helper

1. `WindowsPrincipal.IsInRole(Administrator)` must be true, else exit 3.
2. Mutex `Global\PHDInstaller` taken after elevation, before logs (Phase 2B order).
3. The helper's own image: located in its expected folder; hash compared with the value published in the verified bundle for this release (**detection only**, see the security document section 5).
4. The pipe: created by the helper with a DACL; one connection accepted; the helper impersonates the client briefly to read its SID and compares with the claimed TECH SID; it resolves the client process image and compares the path (and hash where available) with the expected UI image. Mismatch: refuse, log, exit.
5. All validation uses the helper's own verified copy of the bundle. It never reads a catalogue or manifest supplied by the UI.

## 7. WinGet per-user registration: how machine-wide install works

**Facts to keep in mind (not assumed solved):** WinGet ships in the App Installer package, which is registered per user. A WinGet visible to TECH is not automatically visible or runnable under ADMIN, and a never-signed-in ADMIN profile may have none registered. Phase 2B resolves WinGet *inside the elevated context* and never uses TECH's copy. RD-03 and RD-04 test this.

Resolution in the helper (as Phase 2B): `Get-Command`-equivalent search, the all-users package location, the App Installer folder; the first candidate that runs `--version` wins; else WinGet apps are *Skipped (retryable)* with a remedy and the tool never installs WinGet.

**If RD-03/RD-04 show that ADMIN has no usable WinGet, the options are (all to be evaluated with evidence, none chosen or assumed):**

| Route | How | Costs and limits |
|---|---|---|
| R1. Prepare the ADMIN profile once | Sign in once as ADMIN so App Installer registers; document as a procedure | Free; needs the registration to happen at first sign-in on that Windows build |
| R2. Provision App Installer for all users in the image | A one-time IT image step using Microsoft's package (obtained and approved by IT) | Free; requires an approved source for the package and testing |
| R3. Controlled vendor installers (D3) | Schema supports `vendor-installer` with approved HTTPS source, SHA-256, signature, fixed arguments; **disabled and empty** until you approve specific apps; **no URL or hash is recorded for any current app** | Free; each app needs verified evidence before enabling |
| R4. WinGet COM or PowerShell client modules | Considered; they rely on the same per-user package registration, so they do not remove the problem | Rejected for now |
| R5. Prompt for ADMIN credentials inside the app and start a process as ADMIN | **Rejected permanently.** Violates the rule that the app never handles administrator credentials | Rejected |

## 8. Machine-wide installation specifics

- Install scope is `machine`. Per-user installs do not satisfy verification.
- Office is machine-wide through ODT; existing or uncertain Office is never changed (D4).
- Verification looks for machine-wide evidence only (executable under Program Files or HKLM uninstall registration), as in Phase 2B.

## 9. Credential handling rules (non-negotiable)

The app has no password field, never calls credential APIs, never writes credentials anywhere, and never sends anything about credentials to the portal. Command lines and logs contain no secrets. The portal receives no data at all.

## 10. Evidence needed before this design can be called validated

RD-01 to RD-07 (WinGet in ADMIN context, elevation quoting and identity labelling, log ACL, summary access) plus new tests (including event-stream flood handling, cancel semantics, UI-closed re-attach and heartbeat loss): pipe ACL and client identity, helper started non-elevated, hostile messages, declined UAC, Smart App Control on a clean Windows 11 image, and signed-helper UAC publisher display on managed and unmanaged machines.

## Design review remediation note (2026-11-23)

Helper crash, pipe loss and cancellation behaviour are fixed in `PHD-3.0-SESSION-RESILIENCE-DESIGN.md` (no automatic helper restart; installers never killed; no reattachment). The helper's integrity at the protected location is governed by `PHD-3.0-TECHNICIAN-OPERATING-WORKFLOW.md` and `PHD-3.0-OFFLINE-RELEASE-VERIFICATION-PROCEDURE.md`. Signing terms follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Signing wording corrected; resilience and placement pointers added. |
