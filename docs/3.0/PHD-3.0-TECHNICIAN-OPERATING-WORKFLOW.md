# PHD Installer 3.0 — Technician Operating Workflow and Protected Folder

**Status:** Design only. Nothing here is approved or tested. Protected-folder behaviour is **NOT RUN** (Windows series D).
**Added by:** Design Review Remediation (2026-11-23), Finding 3.

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026-11-23 | New. Consolidates decision 26 (protected location, proposed) into a complete workflow for placement, update, rollback, launch and integrity checking. |

---

## 1. Acknowledged operational cost

**IT placement of the executable into `%ProgramFiles%\PHD\Installer\` is an additional operational step.** A technician cannot simply download the exe and run it. This is a deliberate trade: the privileged helper is a mode of the same exe, and if a standard user could replace that file, they could run arbitrary code with ADMIN rights when the UAC prompt appears. The protected folder is what prevents that. **The requirement is not weakened to allow running from Downloads.** The cost is: one IT action per release per machine (or per image), one verification run per release, and a short wait for technicians when a new release arrives. A fleet-wide distribution mechanism (for example Intune) is **not assumed**; it would be a separate, owner-approved arrangement.

This is decision 26, **proposed, not approved** (OA register).

## 2. Who may do what

| Action | Permitted | Not permitted |
|---|---|---|
| Place the exe in `%ProgramFiles%\PHD\Installer\` | **IT Placer** (authorised administrator), only after a PASS Verification Result Record, at imaging or per release | Technician (TECH standard account), Release Preparer, Signer, anyone without a PASS record |
| Replace/update the exe | IT Placer, same rule; new release verified first | Technician; the app itself (**no self-update**); catalogue data (never replaces the exe) |
| Delete or roll back the exe | IT Placer, per section 7 | Technician |
| Launch the app | Technician, from the protected path (shortcut placed by IT) | — |
| Receive the IT Verification Record | Technician **reads the reference** (section 4) | Technician does not verify or approve |

**"Authorised administrator" means a named person on the Owner's list (OA register), acting under their own administrator identity — not a shared account, and not the TECH technician account.** (The ADMIN identity the technician types into the UAC dialog during a session is a separate matter: it authorises the helper for that session; it does **not** authorise placement of a release, which requires a PASS record.)

## 3. How standard users are prevented from modifying the privileged component

Designed controls (all **require technical validation**, series D; none proven):

1. **Location.** Under `%ProgramFiles%`, whose default Windows permissions give standard users read/execute but not write/modify. **Whether PHD's images keep that default is unverified**; IT must confirm and fix any folder ACL that grants write to Users/Authenticated Users on `...\PHD\Installer\`.
2. **UI pre-elevation check.** Before any UAC prompt, the UI confirms its own path is exactly the protected path (no junction/reparse points in the path), else it refuses to provision.
3. **Helper re-check.** The elevated helper re-checks the path of the running exe and rejects if it differs.
4. **Directory not writable by TECH.** A planned test (D-series) tries to create, overwrite and rename files as the TECH account and **must fail**.
5. **No junctions/symlinks in the path** and the folder is not user-redirectable.
6. **Single file.** The helper mode is the same file as the UI; no sidecar DLL or script in a user-writable location is loaded (single-file packaging behaviour **requires technical validation**).
7. **Limit stated.** A **local administrator can always replace a protected file.** Controls are for standard users and for accidents; administrators are governed by role separation and the verification record, not by the file system.

## 4. How the technician gets the IT Verification Record

> **OWNER-APPROVED 2026-12-02 (RES-3, RES-7, RES-12). Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-09, CH-11.)
> Proposed wording: the Release Manager (uploader) never issues the IT Verification Record for a release that person uploaded. The record is issued by the Owner, or carries a counter-signature from an eligible counter-signer where the Owner is also the Verifier. The technician's role is unchanged: reads the reference only.

The record's **reference and release version** reach the technician via: (a) the signed copy kept at the IT desk or shared drive of IT's choosing, and (b) the app's **About / Session** panel showing the exe's own version and the **reference of the record the exe was placed under** (the reference is written into the machine's installer folder by the IT Placer as a read-only text file **proposed**; mechanism requires validation). The technician **compares the version in the window against the version on the IT record**. The comparison is a sanity check, not a security decision. The portal page may show a hash and version for convenience; it is **informational only** (R-HASH).

*This step provides assurance only that IT followed the procedure; it does not make a technician a verifier.*

## 5. How the technician launches the application

1. Use the desktop/start-menu shortcut created by the IT Placer, pointing to `%ProgramFiles%\PHD\Installer\PHD-Installer.exe`.
2. The window opens (one window). The app shows the protected-location check, the release version, the record reference, the catalogue state and the machine checks.
3. The technician selects the profile and applications and presses Start. Windows shows the **UAC consent dialog** (the only other visible element); the technician enters the ADMIN credential in **Windows**, never in the app.
4. All progress is in the one window (eleven per-app states, start/finish times, durations).

## 6. What happens if the technician launches a copy from Downloads

| Aspect | Behaviour (proposed; requires validation) |
|---|---|
| Window | The app opens normally (so the technician can read why). |
| Provisioning | **Disabled.** Start is greyed out. Banner: *"This copy is not in the protected PHD Installer folder. It cannot install software. Ask IT to place the approved release."* |
| UAC prompt | Not shown (the UI never requests elevation from an unprotected path). |
| Read-only functions | A pre-flight view (machine checks, app inventory read-only) **may** be allowed; this is an owner choice (**not decided**). Default: none beyond the banner and About. |
| Record | A local event "unprotected launch" is written to the session journal (path in Resilience design). |
| Technician's next step | Close it, delete the Downloads copy, use the IT-provided shortcut, or request placement from IT. |
| Hash/portal shown | Not trusted; the Downloads copy is never promoted by being run. |

Also: copying the exe into `%ProgramFiles%` by a technician is not possible (no rights). If IT *wrongly* places an **unverified** file, the offline procedure (step 10) and the runtime checks are the only barriers — see risk RK-08.

## 7. Installing a new approved release

1. Release Preparer builds; Signer signs; **Verifier completes the offline procedure → PASS** with a new IT Verification Record reference (procedure sections 4.1–4.9).
2. IT Placer schedules placement (per machine or into the image); announces a **no-session window** so no provisioning session is active.
3. IT Placer confirms no session is open (the app's single-session lock, resilience design). If one is open, wait or end it properly; never replace the exe during a session.
4. IT Placer copies the verified file to the protected folder **under a new, versioned file name in the same folder first** (candidate: `PHD-Installer.exe.new`; **requires validation**), re-hashes and re-checks the signature, then swaps names so the shortcut still points to `PHD-Installer.exe`; the previous release is kept as `PHD-Installer.previous.exe` for rollback until IT removes it. *(Name conventions are a proposal; Windows behaviour requires validation.)*
5. IT updates the machine's record-reference file and tells technicians the new version.
6. IT Placer records the placement on the Verification Result Record (procedure step 10).

## 8. Rollback

| Trigger | Action |
|---|---|
| A new release fails the post-placement re-check | Delete the new file, keep/restore the previous verified file, report to Owner. |
| A defect is found in a released version | **Owner-approved rollback**: Owner issues a rollback IT Verification Record naming the older **previously verified** release; Verifier confirms that release is not revoked/expired (procedure step 7 allows a recorded downgrade only with this approval). IT Placer swaps files per section 7 step 4. |
| A release is revoked | Verifier adds it to the revocation list; IT Placer removes it from all machines; technicians cannot provision with it (the embedded list is updated only via a new approved release — so removal by IT is the control). |
| Catalogue problem | Catalogues are data; rollback of a catalogue is **never allowed** (sequence floor). Fix forward with a higher-sequence catalogue. |

The app itself **never** downgrades or updates itself.

## 9. Integrity check before provisioning

Every session, before Start is enabled, the UI performs:

1. Path is the protected path (no reparse points).
2. Embedded release identity equals the version on the IT record (display only).
3. Signature/hash self-check against the reference embedded at build (a self-check by a potentially compromised file is weak — stated in procedure section 5).
4. Catalogue verification (signature, `purpose`, schema, expiry, sequence floor, `minAppVersion`).
5. Single-session lock acquired (resilience design).
6. Helper started via UAC; helper re-checks path/signature; named pipe established with ACL; heartbeat running.

If any check fails, **Start stays disabled** and the window explains in plain words. No check is bypassed by a switch, key combination or command-line option.

## 10. One-window guarantee

The workflow adds **no technician-facing CMD/BAT/PS1**, no second window, and no console. The only additional visible element is the Windows UAC dialog (already part of the design). IT placement happens outside the technician's session.

## 11. Cross-references

`PHD-3.0-OFFLINE-RELEASE-VERIFICATION-PROCEDURE.md` · `PHD-3.0-SESSION-RESILIENCE-DESIGN.md` · `PHD-3.0-WINDOWS-SECURITY-VALIDATION-GUIDE.md` (series D, E, G) · Tests AT-P1 to AT-P10 · Decisions ADR-3-41 · Risks RK-08 to RK-10 · Approvals OA-75 to OA-76.
