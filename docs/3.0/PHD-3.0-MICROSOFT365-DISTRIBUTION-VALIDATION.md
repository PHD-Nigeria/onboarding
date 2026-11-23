# PHD Installer 3.0: Microsoft 365 Distribution Validation (V-M1 to V-M8)

> **Design Review Remediation (2026-11-23):** No content change; reviewed for consistency (V-M1 to V-M8 remain NOT RUN). Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN AND VALIDATION PLAN ONLY. Every check below is NOT RUN.** This environment has no access to PHD's Microsoft 365 tenant, so I cannot execute any check and **none is claimed to have passed**. This document completes the eight checks as procedures, evidence requirements, pass criteria and consequences, so that PHD IT can run them and file the evidence. Decision 22 stays provisional until they are run.

**Ground rules**
1. **Zero additional cost.** If a check fails because a licence feature is missing (audit retention, Conditional Access, Safe Attachments), record **Fail**. Do not buy a licence, add-on or storage to make it pass; the design falls back (section 4).
2. **Do not weaken tenant security to make a check pass.** No Conditional Access exclusion, sharing relaxation or policy exemption may be created for the test. If the secure configuration fails, that is the result.
3. **Test files only.** Use harmless test files (a benign, self-built test executable and random-content files of 100 MB and 200 MB, sizes illustrative because the real exe is unmeasured). Do not use malware samples or the EICAR file. Do not upload the real installer, keys or any credential.
4. Microsoft admin-centre menu names change; follow the control named, find its current location in the tenant, and **screenshot the page with the date and the administrator's name visible**.
5. Facts I verified from Microsoft's pages (2026-11-22): 250 GB per-file upload limit; 400-character path limit; storage is 1 TB base plus 10 GB per licence for most plans, and the recycle bin counts toward it; the most restrictive of organisation and site sharing settings applies; "Anyone" links can be disabled per site and existing links deleted; administrators can block file types; Microsoft's limits page documents no download throttle thresholds. **Everything about PHD's actual settings is unverified.**

**Roles.** *Tenant administrator* (PHD IT administrator with SharePoint and Entra rights). *Release manager* (uploads releases). *Technician test user* (an ordinary technician account, not an administrator). *Independent reviewer* (a different person from the tester, signs off evidence). Where one person holds more than one role, the reviewer must still be a different person from the tester.

## 1. The eight checks

### V-M1 Sharing scope
| | |
|---|---|
| Objective | Prove the release library cannot be shared anonymously or beyond PHD |
| Role | Tenant administrator; reviewer |
| Steps | (1) Record the tenant-level SharePoint and OneDrive sharing setting (Anyone / new and existing guests / existing guests / only people in the organisation). (2) Create or choose the dedicated release site (V-M2) and record its site-level sharing setting. (3) Record the **effective** setting (the more restrictive of the two). (4) Confirm "Anyone" links are disabled for the site and list any existing sharing links on the library. (5) Try to create an "Anyone" link as a release manager and record that it is refused |
| Evidence | Screenshots of tenant and site settings; list of sharing links (empty or explained); screenshot of the refused link attempt; date, tester, reviewer |
| Pass | Effective setting is organisation-only or specific people; no "Anyone" link can exist on the release library; no unexplained existing link |
| On fail | Do not distribute from this site. Choose a restricted site or reopen decision 22 (alternatives: GitHub Releases private repository; Netlify only if the credit exposure in release architecture 9 is accepted) |
| Status | **NOT RUN** |

### V-M2 Release-library permissions
| | |
|---|---|
| Objective | Only release managers can write; technicians and others cannot add, replace, rename or delete the executable |
| Role | Tenant administrator; independent reviewer |
| Steps | (1) Create the dedicated library (suggested name `PHD Installer Releases`) with unique permissions, removing broad groups. (2) Grant edit to release managers only; grant read to the technician group. (3) With three accounts (release manager, technician test user, an unrelated PHD user) attempt: view, download, upload, overwrite, rename, delete, change permissions. Record each result. (4) Confirm no sharing link allows editing |
| Evidence | Permission screenshots; a table of account x action x result; reviewer's signature |
| Pass | Release manager can upload and replace; technician can view and download only; unrelated user is refused entirely (or read-only if policy allows, recorded); no standard user can modify a file |
| On fail | Fix permissions; if the tenant cannot restrict writes, do not distribute from it. A technician able to replace the file is a supply-chain hole, independent of every other control |
| Status | **NOT RUN** |

### V-M3 Technician sign-in on the machine that downloads
| | |
|---|---|
| Objective | Learn which access routes work without lowering security |
| Role | Technician test user; tenant administrator reads the sign-in logs |
| Steps | Attempt to open the library and download the test file from: (a) a managed technician workstation; (b) a freshly imaged, not-yet-enrolled laptop using the technician's account; (c) a mobile hotspot connection. For each: record the multi-factor prompts, any Conditional Access block, and the result. The administrator records the matching sign-in log entries and which policy applied. **Do not create an exclusion to make route (b) work** |
| Evidence | Screenshots of each outcome; sign-in log entries (time, device state, result, policy) |
| Pass | At least one route is practical for the intended workflow. Record which. If only (a) works, the workflow is "download on a managed device, then bring the file on removable media" and the file is checked against the IT Verification Record at the point of placement |
| On fail | If no route works, use IT-placed distribution at imaging (decision 26 route B), or reopen decision 22 |
| Status | **NOT RUN** |

### V-M4 Executables are accepted and not blocked or quarantined
| | |
|---|---|
| Objective | Confirm an `.exe` can be uploaded, stored and downloaded intact |
| Role | Release manager; tenant administrator |
| Steps | (1) Check the tenant for any blocked-file-type setting and record it. (2) Upload the benign test executable named like the real file. (3) Download it in two browsers. (4) Record any warning, quarantine, rename, "preview only" mode or malware-scanning message, and the SHA-256 before and after (`certutil -hashfile <file> SHA256`) |
| Evidence | Screenshots; both hashes; admin setting capture |
| Pass | Upload and download succeed, hashes identical, no quarantine or block |
| On fail | Ask the administrator whether a policy exemption for this one library is acceptable **as a security decision**; otherwise the route fails and decision 22 is reopened. Do not purchase a licence tier to change scanning |
| Status | **NOT RUN** |

### V-M5 Download reliability
| | |
|---|---|
| Objective | Show downloads complete correctly across the networks technicians use |
| Role | Technician test user |
| Steps | Upload a 100 MB and a 200 MB random-content test file. Download each at least 10 times in total from at least three networks (office, home, mobile), including three simultaneous downloads once. Record completion, duration, any interruption, any error or throttling message, and the SHA-256 of every download |
| Evidence | A table of every attempt with network, size, duration, result and hash |
| Pass | Every completed download has the correct hash; no corrupted file; any interrupted download is explained and a retry succeeds. The exact acceptable failure rate is PHD IT's call and must be written before testing (suggestion: no corrupted files and no more than one retry in ten) |
| On fail | Reopen decision 22; record the pattern (size, network, time of day) |
| Status | **NOT RUN** |

### V-M6 Name and path rules
| | |
|---|---|
| Objective | Prove the file name and path are valid |
| Role | Release manager |
| Steps | Write the full intended path (site, library, folder, file) and count characters (limit 400 for the decoded path, verified). Check the name `PHD-Installer.exe` and the folder names against Microsoft's reserved-name rules (reserved: `.lock`, `CON`, `PRN`, `AUX`, `NUL`, `COM0-9`, `LPT0-9`, `_vti_`, `desktop.ini`, names beginning `~$`; forbidden characters `" * : < > ? / \ \|`; no leading or trailing spaces; no `forms` at library root; verified). Upload under that path |
| Evidence | The path string and its length; screenshot of the successful upload |
| Pass | Length well under 400 and upload succeeds |
| On fail | Shorten the path |
| Status | **NOT RUN** |

### V-M7 Version history, recycle bin and rollback
| | |
|---|---|
| Objective | Prove an earlier release can be restored and only release managers can destroy history |
| Role | Release manager; tenant administrator |
| Steps | (1) Turn on version history for the library. (2) Upload release A, replace with release B, restore A; compare the restored file's SHA-256 with A's. (3) Delete a test file, find it in the recycle bin, restore it. (4) Record who can delete versions and empty the recycle bin, and the retention settings. (5) Note that deleted content counts toward storage until purged (verified) and record current free storage |
| Evidence | Screenshots; the three hashes; settings capture |
| Pass | Restore returns the identical bytes; a technician cannot delete versions or purge the recycle bin; retention is recorded |
| On fail | Maintain the IT-only archive folder and the repository hash log as the rollback record (release architecture 8); do not rely on version history |
| Status | **NOT RUN** |

### V-M8 Audit trail
| | |
|---|---|
| Objective | Prove uploads, downloads, permission changes and deletions are attributable and kept long enough |
| Role | Tenant administrator; DPO consulted on retention |
| Steps | Confirm auditing is on. Perform one upload, download, permission change and deletion with named test accounts. Search the audit log for each event and record user, time, file and action, and how long after the action it appeared. Record the retention period the tenant provides |
| Evidence | Audit search results (screenshot or export, test events only); retention statement |
| Pass | All four event types appear, attributable to the right account; retention meets the period the DPO and IT set (the period is a decision not yet made; I propose treating less than 90 days as insufficient, to be confirmed) |
| On fail | Record the gap. Do not buy a higher tier. The design then relies on release-manager sign-off logs and the repository hash log, and the owner decides whether that is acceptable for distribution |
| Status | **NOT RUN** |

## 2. Results record (blank; fill from evidence only)

| Check | Run date | Tester | Reviewer | Result (Pass / Fail / Differs / N/A) | Evidence file names | Notes |
|---|---|---|---|---|---|---|
| V-M1 | | | | NOT RUN | | |
| V-M2 | | | | NOT RUN | | |
| V-M3 | | | | NOT RUN | | |
| V-M4 | | | | NOT RUN | | |
| V-M5 | | | | NOT RUN | | |
| V-M6 | | | | NOT RUN | | |
| V-M7 | | | | NOT RUN | | |
| V-M8 | | | | NOT RUN | | |

## 3. Decision rule for decision 22

Decision 22 can move from **provisional** to **final** only when **V-M1, V-M2, V-M3 (at least one practical route), V-M4, V-M5 and V-M6** are Pass, and V-M7 and V-M8 are Pass or their fallback is accepted in writing by the owner. Any other outcome returns decision 22 to the owner with the evidence.

## 4. Fallbacks if the route fails (no purchases)

| Failure | Fallback |
|---|---|
| V-M1, V-M2 or V-M4 | GitHub Releases in a **private** repository (2 GiB per file, no bandwidth limit stated; every technician needs a GitHub account with read access: not verified) or IT-placed distribution at imaging |
| V-M3 | Download on a managed device, carry on removable media, or IT-placed at imaging |
| V-M5 | Hand over by IT from the library; re-test on other networks |
| Netlify binary hosting | Only if the exposure in release architecture 9 is accepted in writing and the real exe size is known; never the default |

## 5. What this plan does not do

It does not upload anything real, change any tenant setting, create any policy exemption, buy any licence or assert any result. It does not replace the Windows validation guide: Microsoft 365 controls access and delivery, not what Windows does with the file once downloaded.

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | No content change; reviewed for consistency (V-M1 to V-M8 remain NOT RUN). |
