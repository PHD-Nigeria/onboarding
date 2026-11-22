# Signing Architecture Proposal (for approval)

**Status: PROPOSAL ONLY. Nothing in this document is implemented.** No signing layout, bootstrap, certificate handling or release tooling exists in the repository. The current build remains `unsigned-development` (M1c). Implementation starts only after you approve a layout (section 12).

Inputs honoured: D1 (signed PowerShell payload, signature verification and integrity checks, evaluate a signed standalone executable later, do not claim SmartScreen warnings disappear), D7 (no build step on Netlify, self-contained at runtime), M1a (fixed signed engine plus separate selection list, engine validates every ID against its own trusted registry, protect against modification between verification and execution), M1b (publicly trusted organisational certificate, secure private key, not yet acquired), M1c (unsigned for development and isolated IT testing only), and your 2B conditions (keep the one-file objective, no unnecessary complexity).

---

## 1. The problem in one paragraph

A code signature covers exact bytes. The page builds a different file for every selection, so that file cannot be signed as a whole. The design therefore splits what is **fixed** (signed once, identical in every download) from what **varies** (the selection of application IDs, which is only data). The fixed part contains all the logic and the full trusted registry. The varying part can do nothing except choose among entries the signed part already approves.

## 2. What signing can and cannot give you (read before approving)

| Claim | True? |
|---|---|
| Tampering with the **engine** after signing is detected | **Yes**, provided the code that checks it is intact (see the next row) |
| The file as a whole is tamper-proof | **No.** A `.cmd` cannot carry an Authenticode signature. The small unsigned starter (header plus bootstrap, about 70 lines, identical in every build) is the trust anchor and could be edited by someone who can edit the file |
| Windows SmartScreen and "Unknown publisher" warnings disappear | **No. Do not claim this.** The downloaded `.cmd` stays unsigned, so those prompts remain. A signed engine inside it does not change how Windows treats the `.cmd` |
| A tampered **selection** can harm a laptop | **No.** The signed engine accepts only IDs in its own approved registry and ignores everything else. The worst a tampered selection can do is pick a different approved app |
| A fake site or fake file is detected automatically | **No.** A forged file brings its own starter. Detection depends on people downloading from the right place and, optionally, checking (section 9) |
| Stolen or misused signing key is contained | Only by key custody, revocation and engine expiry (sections 7 and 8) |

The honest value is: **a repository or hosting compromise cannot produce a new trusted engine without the private key, and the engine decides what can be installed.** It does not turn an unsigned wrapper into a trusted one.

## 3. Proposed layout (recommended: Option A, one physical file, two logical parts)

```
PHD-Installer.cmd                       one file, as today
 |
 +-- [1] Header           static, unsigned   7 lines: batch wrapper, passes context and exit code
 +-- [2] Bootstrap        static, unsigned   about 60 lines: read once, extract, verify, launch
 +-- [3] ENGINE block     static, SIGNED     the whole engine, including the full trusted registry,
 |                                           carrying its Authenticode signature block
 +-- [4] SELECTION block  VARIABLE, unsigned a short list of app IDs and two version strings
```

Parts 1 to 3 are **byte-identical in every download**. Only part 4 changes.

**Engine block.** Today's `installer/engine.ps1` with the registry values compiled in for **all** apps (not only the selected ones) and an `Approved` flag per app. It is signed once per release, offline (section 6). The signature is a standard PowerShell Authenticode block. The block is carried verbatim: the generator never edits, reflows or re-encodes it (ASCII, CRLF, fixed). A test proves the bytes in a generated file equal the signed release artefact.

**Selection block.** Plain text, strictly parsed:
```
#PHD-SELECTION-BEGIN
registry=1.2.0
engine=2.1.0
app=google-chrome
app=vlc
#PHD-SELECTION-END
```
Rules enforced **inside the signed engine**: each `app=` must match `^[a-z0-9-]{1,40}$`; at most 32 lines; no duplicates; no other keys; every ID must exist in the engine's own registry with `Approved = $true`; `registry=` must equal the engine's own registry version (a stale page cannot silently mean something different); anything else aborts before any change is made, with exit code 2. Order is preserved.

**Effect on today's design.** The `/*APPS*/` placeholder substitution disappears from the shipped engine. It is replaced by a single registry snapshot generated at release time. Adding or approving an app therefore requires a new signed engine, which is exactly the strong control D2 asks for.

## 4. Runtime sequence

1. `PHD-Installer.cmd` starts (header), then the bootstrap.
2. **Read the file once** into memory. Everything below uses that in-memory copy, so later changes to the file on disk do nothing.
3. Elevate if needed (as today). The unelevated process does nothing else.
4. Create a run folder `C:\ProgramData\PHD Onboarding\run\<GUID>` with the existing protected ACL (SYSTEM and Administrators only, inheritance off, link and owner checks as now).
5. Write the engine bytes (taken from the in-memory copy) to `engine.ps1` there.
6. **Verify**: `Get-AuthenticodeSignature` returns Valid; the signer's certificate thumbprint (or public-key hash) is in the pinned list; the chain is publicly trusted; the signature has a trusted timestamp; the engine's own embedded expiry date has not passed. Any failure stops the run with a plain message and exit code 2.
7. **Bind**: SHA-256 of the file on disk is checked equal to SHA-256 of the in-memory engine bytes, once before verification and once immediately before launch.
8. Launch `powershell.exe -File engine.ps1` with the selection passed through a second protected file (or stdin), never on a command line a user can edit.
9. The engine parses and validates the selection (section 3), then runs exactly as in Phase 2B.
10. After the run the run folder contents are removed; the log, report and summary stay (decision 1).

**Why launch from the verified file and not `Invoke-Expression` of the text.** Running a verified file keeps working where AppLocker or WDAC script enforcement is on (in-memory text is treated as untrusted and drops to Constrained Language Mode). The file lives in an admin-only folder in a process that is already elevated, so the only parties able to change it between steps 6 and 8 already hold full control of the machine. Step 7 narrows that window further. If you prefer maximum simplicity and accept the policy risk, the alternative (`Invoke-Expression` of the verified in-memory text, no second read at all) is listed in section 12 as a decision.

## 5. Integrity protection against change between verification and execution (M1a)

| Gap | Protection |
|---|---|
| File changed on disk after download, before running | Bootstrap reads it once; nothing reads it again |
| Engine file swapped after verification | Admin-only run folder, hash bound before verification and before launch, run in a process that is already elevated |
| Selection changed after parsing | Selection is parsed once from the in-memory copy and passed by a protected file |
| Old, vulnerable engine re-used | Embedded expiry date (section 8); registry version must match |
| Engine swapped for another valid-signed script | Pinned signer thumbprint list (section 6) |
| Signature valid but stripped or damaged | Status must be exactly Valid; `NotSigned`, `HashMismatch` and every other status abort |

Execution policy is **not** relied on. The starter launches with `-ExecutionPolicy Bypass` and performs its own verification, because `AllSigned` would prompt on first use of a new publisher and a group-policy `AllSigned` would need the publisher pre-trusted (section 10).

## 6. Certificate and key management (M1b)

**Certificate.** A publicly trusted organisational code-signing certificate issued to the registered legal entity. I have **not** verified current price, vendor eligibility or lead time for a Nigerian organisation. Procurement must confirm those with candidate certificate authorities. Whether Microsoft's managed signing service accepts PHD is a question to ask, not something I can assume.

**Private key.** Public code-signing keys must live on certified hardware (a hardware token or an HSM, including vendor-managed cloud HSM signing). That is a baseline requirement from the certificate authorities as I understand it; confirm with the issuer. A key must never sit on a developer laptop, in the repository, in a CI secret or in a file share.

**Custody options**

| Option | Strength | Cost and friction |
|---|---|---|
| Hardware token held by the IT head or a deputy | Simple, offline | Single point of failure, someone must be present to sign |
| Vendor cloud HSM signing service | No hardware to lose, auditable, can require approval | Subscription, depends on the vendor, network needed to sign |
| Both (token as break-glass) | Resilience | More to manage |

**Roles (two-person rule).** A *release engineer* prepares and signs; an *approver* reviews the release PR and the signed hash. Neither role may be a person who alone can also merge to the protected branch.

**Signing procedure (offline, not on Netlify, no new build step for the site)**
1. Release PR merged to the protected branch after review and a passing test run.
2. On a controlled Windows signing workstation the release script (to be written after approval) produces the engine with the full registry snapshot, signs it with an RFC 3161 timestamp, verifies it with `Get-AuthenticodeSignature` checks, and writes the signed engine into the repository as a data file embedded by the existing `inline-template` step.
3. A second PR carries the signed artefact. A test proves the generated installer's engine bytes equal the artefact.
4. The approver verifies the signer thumbprint and artefact SHA-256 against the release record, then merges.

**Pinning and rotation.** The bootstrap holds a short list of acceptable signer thumbprints (current and next). Public certificates are short-lived (plan for roughly annual renewal; confirm the issuer's maximum validity), so each renewal means a new bootstrap hash. Rotation steps: publish the new thumbprint in the next bootstrap before the old certificate expires; keep both for one overlap release; retire the old.

**Revocation and compromise.** Revoke through the issuer, release a new engine and bootstrap with the new pin, and remove the old pin. Because offline files cannot check revocation reliably, two further measures apply: engine expiry (below) and an incident procedure that tells IT to delete old downloads.

## 7. Engine expiry ("kill switch by calendar")

The signed engine embeds a build date and a validity period (proposed 60 days). Past that, it refuses to run and tells the technician to download a fresh installer from the site. This limits how long a flawed or superseded engine, or one signed with a compromised key, stays usable. Cost: a technician cannot reuse a months-old file. For a Ninite-style "download then run" workflow that is a small cost. The comparison uses the laptop clock, so an administrator can defeat it; it is a hygiene control, not a security boundary.

## 8. Unsigned development builds (M1c)

- Two bootstrap variants are built from one source: **production** (no code path that skips verification) and **development** (skips verification, shows the unsigned-development banner everywhere, as today).
- The production bootstrap has no dev branch. A test fails if the string that enables it appears in a production build.
- A production starter given an unsigned or tampered engine **refuses**; it does not fall back.
- Unsigned builds stay marked `unsigned-development` in the page, installer, log and report, and remain for isolated IT testing only.

## 9. Optional integrity aids (small, cheap)

- **Selection fingerprint:** the page shows a short SHA-256 of the selection block; the installer prints the same value at the start. A technician can confirm the file matches the ticket.
- **Verify-before-run tool:** `tools/Verify-Installer.ps1` extracts the four parts of a downloaded file, prints the bootstrap hash (compare with the release record), validates the engine signature, and lists the selection. It changes nothing and lets IT review a file before running it.
- **Release record:** each release publishes bootstrap SHA-256, engine SHA-256, signer thumbprint and signing date in `docs/`.

## 10. Environment and policy interactions (to test on Windows)

| Topic | Expectation | Verify |
|---|---|---|
| SmartScreen and Mark-of-the-Web on the downloaded `.cmd` | Warnings remain (file is unsigned) | Phase 2E, real browser and laptop |
| AppLocker / WDAC script rules | A publisher rule for PHD's certificate can allow the signed engine file. Running from a file keeps full language mode | Test on a policy-enforced VM |
| Group Policy `AllSigned` | The publisher must be added to Trusted Publishers on test and production machines | Test and document the one-off step |
| Antivirus | Self-extracting script behaviour can trigger heuristics; signed engine helps but is not a guarantee | Test with the fleet's AV |
| Timestamp service reachability | Needed at signing, not at run time (the timestamp is inside the signature) | Signing workstation test |
| Verification offline | Chain building may need revocation checks; define the behaviour when offline (proposed: signature plus pin plus timestamp still pass; revocation check is best effort) | Test with network disabled |

## 11. Netlify and repository implications

- **No new build step on Netlify.** Signing is an offline release activity. Netlify keeps serving the static `site/` folder, so D7 holds.
- `site/js/template.js` (generated and committed) grows to include the signed engine, about 200 KB at most; the page still works from `file://`.
- **Compromise of GitHub or Netlify:** an attacker can no longer substitute a *working signed engine*. They could still alter the unsigned starter or the page. Defences: private repository, branch protection with required reviews and no force pushes, signed commits for release PRs, Netlify deploy only from the protected branch, Netlify two-factor and restricted members, and the published bootstrap hash that `Verify-Installer.ps1` checks.
- CSP headers in `netlify.toml` need no change for this design.
- A page and engine version drift is handled by the `registry=` match rule: the page may be newer than the engine only if the engine is released in the same deploy. A test enforces that the committed engine's registry version equals `site/js/registry.js`.

## 12. Alternatives considered

| Option | Verdict |
|---|---|
| **A. One file, two logical parts (this proposal)** | Recommended. Keeps the one-file objective, no server, works offline |
| B. Two physical files (signed `engine.ps1` plus `selection.txt`, or a ZIP) | Cleaner signature story, but breaks "one file", is easier to separate or lose, and a `.ps1` does not double-click |
| C. Signed standalone EXE that embeds the engine | Strongest long-term (a signed container, normal publisher display). Needs a compile and signing pipeline, and SmartScreen reputation builds over time rather than instantly. Keep as the D1 longer-term evaluation |
| D. Sign the `.cmd` | Not possible with Authenticode |
| E. Stay unsigned | Only acceptable for isolated testing (M1c) |

## 13. Complexity and what I would build (after approval)

| Step | Work | Risk |
|---|---|---|
| S1 | Release script: compile full registry into the engine, sign, verify, write artefact | Medium, needs the certificate |
| S2 | Bootstrap (production and development variants) with verification, pinning and launch | Medium, needs real-device tests |
| S3 | Selection parser and validator inside the engine | Low, fully testable on Linux |
| S4 | Generator: assemble header, bootstrap, engine bytes, selection; byte-binding tests | Low |
| S5 | `Verify-Installer.ps1` and release record | Low |
| S6 | Windows validation: signature validity, chain, pin, expiry, AppLocker/WDAC, `AllSigned`, offline behaviour | Needs a test machine and a real certificate |

Until a real certificate exists, S1 to S5 can only be exercised with a **test certificate** that is not publicly trusted. That proves the mechanism, not the public-trust behaviour. S6 cannot be completed without the real certificate.

## 14. Threat model

Honest summary: **the signature protects the engine and the registry, not the wrapper.** The unsigned starter and the page remain the trust anchor, so the residual risk concentrates there.

| Threat | What the attacker can do | What stops or limits it | Residual risk |
|---|---|---|---|
| **Compromised website** (Netlify account, DNS, deploy) | Serve a modified page, a modified starter, or a different file entirely | A modified or unsigned engine is refused by the production starter. Attacker cannot make a trusted engine without the private key | A modified **starter** can skip verification. Mitigations: published starter SHA-256 in the release record, `Verify-Installer.ps1`, Netlify 2FA and restricted members, deploy from the protected branch only, and (recommended for production) IT obtains the installer from the site and checks the published hash before distribution |
| **Compromised GitHub account** | Push or merge changes to starter, page, registry or tests | Branch protection, required reviews, signed commits for release PRs, no force pushes. A registry or engine change needs a **new signature**, which needs the offline key | Same starter and page exposure as above. A reviewer who approves a malicious starter is a process failure, so the two-person rule applies to starter changes too |
| **Modified application selection** | Edit the selection block in a downloaded file | Selection is parsed inside the signed engine: each ID must match `^[a-z0-9-]{1,40}$`, exist in the engine's own registry and be `approved`; unknown, duplicate or malformed entries stop the run (exit 2); `registry=` must equal the engine's version | The attacker can choose among **already approved** applications only. The selection fingerprint lets IT compare against the ticket |
| **Command injection through the selection** | Smuggle quotes, separators or commands | IDs are looked up, never interpolated; every command and argument comes from the signed registry; selection text is never executed or passed through a shell | Must be re-tested on Windows with hostile selection files (added to the S6 test list) |
| **Modified installer (engine)** | Edit the engine text | Authenticode status must be exactly `Valid`; signer thumbprint pinned; hash bound before verification and before launch | None beyond the key-compromise row |
| **Modified installer (starter)** | Edit the starter text | Nothing inside the file can detect it (the starter is the verifier) | Detected only by hash comparison against the release record. This is the inherent limit of an unsigned `.cmd`, and why option C (signed EXE) stays on the roadmap |
| **Compromised signing certificate or key** | Sign a hostile engine that passes verification | Hardware or HSM custody (key not exportable), two-person signing, audit records, **engine expiry (60 days)**, revocation plus a new pin in a new starter | Files already distributed stay valid until expiry or until IT deletes them. Offline verification cannot rely on revocation checks |
| **Malicious package substitution** | Replace the package WinGet installs | Package ID and source are fixed in the signed registry; no arbitrary URL, command or package ID can be added at run time; WinGet checks the manifest's installer hash (confirm on device); approval workflow includes publisher and manifest review per application | A compromised upstream WinGet manifest with a consistent hash is outside this tool's control. Future hardening (needs evidence first): record and check the Authenticode publisher of the installed main executable during verification |
| **Rollback to an older signed engine** | Re-supply a past, valid engine with a known flaw | Engine expiry; registry version must match; pinned thumbprint list retires old certificates | Up to the validity window |
| **Local user tampering at run time** | Replace files between verification and launch | Admin-only run folder in an already elevated process; bind hash twice (section 5) | Anyone able to do this already has full control of the machine |

## 15. Operational implications

**Developer workflow.** Work on a branch; run the full suite (`npm test`), the template check and the mutation check; open a PR. Developers never hold the signing key, never sign, and never push to the protected branch. Development builds are unsigned and marked `unsigned-development` (M1c).

**Release workflow.**
1. Release PR (registry or engine change) reviewed by the approver and merged to the protected branch with tests passing.
2. The release engineer signs the engine on the controlled Windows signing workstation, using the hardware or HSM key, with an RFC 3161 timestamp.
3. The release script verifies the signature, thumbprint, timestamp and expiry and writes a **signing audit record** to `docs/releases/<version>.md`: date, release engineer, approver, commit hash, registry version, tool version, engine SHA-256, starter SHA-256, signer thumbprint, timestamp authority, and the HSM or token log reference.
4. A second PR carries the signed artefact; a test proves the generated installer's engine bytes equal the artefact; the approver checks the thumbprint and hashes against the record; merge; Netlify deploys the static site.
5. Quarterly: review the audit records against the HSM or token log, check certificate expiry (renewal begins at least 60 days before expiry) and review the pin list.

**IT distribution.** Technicians generate the installer from the page for a specific ticket, run it from a local folder (not a shared folder others can write to), and approve UAC. Production use requires the signed engine and the released starter; unsigned builds go to isolated IT test machines only.

**Verification procedure (before running a file).** Run `Verify-Installer.ps1` (to be written after approval): it prints the starter hash (compare with `docs/releases/`), validates the engine signature and thumbprint, shows the engine expiry and lists the selection with its fingerprint. It changes nothing. A mismatch means do not run the file and report to IT.

**Incident procedure (compromised key or site).** Revoke the certificate with the issuer, release a new engine and starter with a new pin, take the old pin out, tell IT to delete downloaded installers, review audit records for unexpected signing events, and record the incident.

## 16. How this design meets the instruction checklist

| Requirement | Where |
|---|---|
| Signed engine, separate selection, internal trusted registry | Sections 3, 5 |
| Authenticode, publisher validation, SHA-256, verification-to-execution window, selection validation, command injection | Sections 4, 5, 14 |
| Certificate, key storage, signing permissions, expiry and renewal, revocation, timestamping, audit records | Sections 6, 7, 15 |
| Self-contained CMD, no companion files, no download of the engine at run time, Windows PowerShell 5.1 | Sections 3, 4; the engine never fetches code (a test enforces this today); 5.1 compatibility is already tested for syntax and must be proven on Windows |
| Netlify: static, no build step, public/private separation, release signing flow | Section 11, 15. Public: `site/` only. Private: signing key (never in the repo), signing workstation, release record |
| Threat model and operations | Sections 14, 15 |

## 17. Decisions I need from you

1. Approve **Option A** (one file, two logical parts)?
2. Launch the engine from the **verified file** (recommended) or run it **in memory** (simpler, loses AppLocker/WDAC compatibility)?
3. **Engine expiry**: use it? Proposed 60 days.
4. **Certificate custody**: hardware token, vendor cloud HSM, or both? Who are the release engineer and the approver?
5. **Pinning**: thumbprint list in the bootstrap (proposed), accepting that each renewal changes the bootstrap hash.
6. **Selection fingerprint and `Verify-Installer.ps1`**: include in the first signed release?
7. Who in procurement obtains quotes and confirms eligibility with certificate authorities?

Nothing will be implemented until you answer these.
