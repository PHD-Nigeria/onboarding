# Design decisions that affect the one-file installer architecture

Status: **for owner approval. Nothing below is implemented.** Phase 2A changed no installer behaviour. It only made the PowerShell engine a separate file (`installer/engine.ps1`) so that these options become possible.

## M1. How a signed PowerShell payload fits inside one downloaded file (D1)

**The constraint.** A code signature covers exact bytes. Today the browser builds a different file for each selection, so a signature over the whole installer is impossible: every selection would need a fresh signature, and a static Netlify page cannot sign.

**Proposed layout.** The one `PHD-Installer.cmd` contains two parts.

| Part | Contents | Varies per download? | Signed? |
|---|---|---|---|
| Engine | `installer/engine.ps1` plus a snapshot of the trusted registry (apps, profiles, approval status, handler rules, hashes) | **No.** Identical for every download of a release | **Yes** (Authenticode, done at release time by IT) |
| Selection block | Profile label and list of application IDs, nothing else | Yes | No |

At run time the file extracts the engine to an administrator-only folder, verifies the signature and a pinned signer thumbprint, then runs it. The engine validates the selection block against **its own signed registry copy**. It rejects unknown, duplicate, unapproved or malformed IDs, so tampering with the unsigned block cannot add software or change a command. The file stays completely self-contained at runtime.

**What this does and does not give.**
- Gives: tamper evidence for the engine and registry, and the ability to detect a modified or substituted payload.
- Does not give: a signed CMD wrapper, or removal of SmartScreen or browser download warnings. The `.cmd` wrapper stays unsigned. Do not describe this as eliminating warnings.
- A compromised website could still generate a file whose wrapper or selection block is altered, but not one that carries an engine with a valid PHD signature unless the signing key is also compromised.

**What it costs.**
- A code-signing certificate and a signing step on a trusted machine.
- **Every registry change needs a re-signed engine.** This matches D2 (approved registry change by IT) but makes adding an app a release, not a one-line edit.
- The registry snapshot inside the engine is produced at commit time from `site/js/registry.js`, by the same kind of tool as `inline-template.js`. The website still uses `registry.js` for the catalogue display only. The installer trusts only the signed copy.

**Questions for you:**
- **M1a.** Do you approve this two-part layout?
- **M1b.** Certificate type. A public-CA code-signing certificate is trusted by Windows automatically. An internal CA or self-signed certificate works only if the signer's thumbprint is pinned in the engine and (optionally) the certificate is deployed to laptops. Which do you have or intend to obtain?
- **M1c.** Until a certificate exists, should the installer (i) be built only as an clearly labelled UNSIGNED development channel that refuses nothing but says so loudly, or (ii) not be released for staff laptops at all?

## M2. Execution policy

If M1 is adopted the engine becomes a file that PowerShell runs with `-File`. At that point an execution policy such as `AllSigned` can enforce the signature natively. With a self-signed or internal certificate that is not trusted on the laptop, `AllSigned` would refuse to run it. I would verify the signature myself with `Get-AuthenticodeSignature` and a pinned thumbprint instead, and drop `-ExecutionPolicy Bypass` if real-device testing shows it is not needed. This needs the M1b answer first.

## M3. Elevation account and WinGet (D6)

WinGet is registered per user. The file currently relaunches itself elevated through a UAC prompt. If the person approving UAC is a different administrator account from the logged-in user, the elevated session may not be able to run the original user's WinGet.

**Proposed handling.** The engine records three identities in the log and report: the original user, the elevated administrator, and the installation target (machine-wide). It resolves WinGet by PATH first, then by locating the installed App Installer package for all users. If it cannot find a usable WinGet in the elevated context it blocks the WinGet applications with a clear message, and does not guess.

**Question for you:**
- **M3a.** On a new laptop, does the technician normally sign in directly as the IT administrator account (no cross-account problem), or as a standard user and approve UAC with administrator credentials (the problematic case)?

Either way this must be tested on real Windows in both modes. It cannot be proven by mocks.

## M4. Retry and state inside one file

No external state. The installer verifies each application first and skips the ones already verified, so re-running the same file is a safe retry. It also offers "retry failed applications" in the same run. A small state file and the logs live in a protected folder under `C:\ProgramData\PHD Onboarding`. A named mutex prevents two runs at once. No change to the one-file concept. Needs no decision unless you object.

## M5. MSI and EXE handlers (D3)

Approved by you with strict controls. Inside the one-file design the controls live in the **signed registry snapshot** (M1), so a URL, hash, publisher thumbprint and silent arguments can only come from a reviewed, signed release.
- Download over HTTPS from a host on a fixed allow-list, pinned to a specific version.
- Verify SHA-256 and the Authenticode publisher before running.
- Run with fixed arguments from the registry only.

**Cost to accept:** vendor "latest" download links change content, so a pinned hash goes stale and the app must be re-reviewed and the engine re-signed for each new version. FortiClient and Cisco Secure Client are expected to need this route and stay pending approval.

## M6. File size

Eleven additional applications, preflight, verification handlers and logging will roughly triple the PowerShell, still well under a megabyte. No size issue expected. It will be re-measured in Phase 2B.

## Recommended next step

Answer M1a, M1b, M1c and M3a. Phases 2B (installation reliability) and 2C (catalogue and profiles) can proceed on branch work without M1 being implemented, because the engine is already a separate file, but I will not build the signing layout until you approve M1.
