# PHD Installer 3.0: Catalogue and Manifest Schemas

> **Design Review Remediation (2026-11-23):** Release manifest 7C: channels, `notBefore`, `expiresAt`, `buildFlavour`, `signing.certificateType`; validation rows. Terms for signing and certificates follow `PHD-3.0-SIGNING-AND-KEY-MANAGEMENT.md`. Nothing in this document is approved, tested or implemented by this revision. See `PHD-3.0-DESIGN-REVIEW-REMEDIATION-REPORT.md`.

**Status: DESIGN ONLY, PROPOSED.**

**Amendment A2, decision resolution (2026-11-22):** decisions 22 to 25 are recorded as provisional direction; this document gains `purpose`, `minAppVersion` and release-manifest rollback fields (section 7B2). See `PHD-3.0-RELEASE-ARCHITECTURE.md` and `PHD-3.0-DECISION-REGISTER.md`.

**Final readiness review (2026-11-22):** the hash on a download page is **informational only**; trust comes from a signed release manifest verified independently (IT Verification Record). Decision 26 is resolved as a **protected-location rule**. Decision 27 is resolved as a **policy** (no security setting weakened, no public-trust claim). Catalogue rollback has no override. See `PHD-3.0-FINAL-DESIGN-READINESS.md`.

**Amendment A2 (2026-11-22, overriding):** `PHD-Installer.exe` is a genuine native Windows application and the **only primary downloadable product**; the portal's primary job is to give access to that real executable (never a generated script); PowerShell may be an internal, hidden component only; the elevated helper may be a separate signed executable behind the one window; the Phase 2B `.cmd` generator is legacy and is not presented as PHD Installer 3.0. Zero cost is unchanged. See `PHD-3.0-AMENDMENT-2-CHANGE-RECORD.md`.
 Examples use only the six approved applications and values already present in registry 1.1. **No package ID, installer URL, hash or version has been invented.** Fields that need evidence are `null` with an explicit status. Nothing here changes the Phase 2B registry.

## 1. Common rules

| Rule | Detail |
|---|---|
| Format | JSON, UTF-8, no BOM, LF line endings, signed as **exact bytes** (no canonicalisation step) |
| Versioning | Every document has `schemaVersion` (integer). A reader refuses a higher major version than it knows. Unknown fields are **rejected**, not ignored |
| Identifiers | `^[a-z0-9-]{1,40}$` |
| Times | ISO 8601 UTC with `Z` |
| Strings | Length-limited; no field is ever executed or concatenated into a command |
| Integrity | Bundle signature (section 6) verified before any field is trusted |

Four document types: **application definition** and **department profile** (both inside the signed *catalogue bundle*), the **provisioning request/manifest**, and the **installation result**.

## 2. Application definition (schema 1)

| Field | Type | Rule |
|---|---|---|
| `id` | string | unique, ID pattern |
| `name`, `publisher`, `description`, `category` | string | category from a fixed list |
| `lifecycle` | enum | `proposed`, `under-review`, `approved`, `deprecated`, `rejected`. **Only `approved` installs** |
| `approval` | object | `by`, `date`, `evidenceRef` (path to an approval record). Required when `approved` |
| `securityClass` | enum | `standard`, `elevated-risk`, `restricted` (AnyDesk is `restricted`) |
| `approvedVersion` | string or null | **Version policy is an open decision** (pinned versus minimum). `null` until decided |
| `versionPolicy` | enum | `unset`, `pinned`, `minimum` |
| `install` | object | `type`: `winget` \| `office-odt` \| `vendor-installer` (disabled); then type-specific fields |
| `install.packageId` | string | for `winget`; pattern `^[A-Za-z0-9._+-]+$`; must equal the approved identifier |
| `install.source` | object | for `vendor-installer` only: `host`, `pathPrefix` (HTTPS, approved host list); **absent for all six apps** |
| `install.sha256` | string or null | 64 hex. For `winget` the manifest hash is enforced by WinGet itself, so this stays `null` with `hashStatus: "enforced-by-winget"`; for `vendor-installer` it is **required** |
| `install.arguments` | array | fixed approved argument tokens only (`vendor-installer`); never user-supplied |
| `install.office` | object | for `office-odt`: `productId`, `edition`, `channel`, `language` (from the Phase 2B Office settings) |
| `publisherIdentity` | object | expected Authenticode subject/issuer for optional installed-file and `vendor-installer` checks; `null` until verified |
| `scope` | enum | `machine` (only value accepted today) |
| `arch` | array | `["x64"]` |
| `timeoutMinutes` | integer | 1 to 240 |
| `minFreeMB` | integer | disk threshold |
| `verify` | object | `displayNameRegex` (anchored), `files` (tokens `{PF}`, `{PF86}`), or for Office `type: "c2r"` |
| `retry` | object | `maxRounds` (Phase 2B value 3, may only be lowered per app) and `policy`: `engine-default` = the Phase 2B rules (an outcome is retryable or not as decided by the engine; not-found, manual-intervention and restart outcomes are never offered for retry; state is re-checked before any retry). A catalogue can restrict retry further, never widen it |
| `eligibility` | object | `profiles` list; `restrictedTo` list (AnyDesk: `it-support`) |
| `restart` | enum | `never`, `maybe`, `required` |
| `dependsOn` | array | IDs that must be verified before this one (default empty; none of the six declares any) |
| `installOrder` | integer or null | explicit order; `null` = catalogue order |
| `progress` | object | what the method can expose: `download`: `none`/`bytes`, `install`: `none`; used by the dashboard so it never invents numbers (`winget` is `none` until output parsing is tested; `office-odt` is `none`) |

### Example (Google Chrome, from registry 1.1; nothing added)

```json
{
  "schemaVersion": 1,
  "id": "google-chrome",
  "name": "Google Chrome",
  "publisher": "Google",
  "description": "Web browser.",
  "category": "Productivity",
  "lifecycle": "approved",
  "approval": { "by": "IT administrator", "date": "grandfathered", "evidenceRef": "docs/approvals/google-chrome/decision.md" },
  "securityClass": "standard",
  "approvedVersion": null,
  "versionPolicy": "unset",
  "install": { "type": "winget", "packageId": "Google.Chrome", "sha256": null, "hashStatus": "enforced-by-winget" },
  "publisherIdentity": null,
  "scope": "machine",
  "arch": ["x64"],
  "timeoutMinutes": 15,
  "minFreeMB": 1024,
  "verify": {
    "displayNameRegex": "^Google Chrome$",
    "files": ["{PF}\\Google\\Chrome\\Application\\chrome.exe", "{PF86}\\Google\\Chrome\\Application\\chrome.exe"]
  },
  "retry": { "maxRounds": 3, "policy": "engine-default" },
  "eligibility": { "profiles": ["standard-employee", "management", "it-support", "finance", "operations"], "restrictedTo": [] },
  "restart": "maybe",
  "dependsOn": [],
  "installOrder": null,
  "progress": { "download": "none", "install": "none" }
}
```

### Example (Microsoft 365 Apps)

```json
{
  "schemaVersion": 1,
  "id": "microsoft-365",
  "name": "Microsoft 365 Apps",
  "publisher": "Microsoft",
  "description": "Word, Excel, PowerPoint, Outlook and the other desktop apps. Staff sign in with their work account to activate.",
  "category": "Productivity",
  "lifecycle": "approved",
  "approval": { "by": "IT administrator", "date": "grandfathered", "evidenceRef": "docs/approvals/microsoft-365/decision.md" },
  "securityClass": "standard",
  "approvedVersion": null,
  "versionPolicy": "unset",
  "install": {
    "type": "office-odt",
    "office": { "productId": "O365ProPlusRetail", "edition": "64", "channel": "Current", "language": "MatchOS" },
    "sha256": null,
    "hashStatus": "not-applicable-odt-managed"
  },
  "publisherIdentity": null,
  "scope": "machine",
  "arch": ["x64"],
  "timeoutMinutes": 90,
  "minFreeMB": 10240,
  "verify": { "type": "c2r" },
  "retry": { "maxRounds": 3, "policy": "engine-default" },
  "eligibility": { "profiles": ["standard-employee", "management", "it-support", "finance", "operations"], "restrictedTo": [] },
  "restart": "maybe",
  "dependsOn": [],
  "installOrder": null,
  "progress": { "download": "none", "install": "none" }
}
```

The `evidenceRef` paths are **future references**: the `docs/approvals/` records do not exist today and would be created in the catalogue phase. The remaining four apps follow the same shape from their registry 1.1 values. AnyDesk carries `securityClass: "restricted"` and `eligibility.restrictedTo: ["it-support"]`. **The Office rule is a code rule, not a field:** existing or uncertain Office is never uninstalled or replaced (D4).

## 3. Department profile (schema 1)

```json
{
  "schemaVersion": 1,
  "id": "it-support",
  "name": "IT Support",
  "extends": "standard-employee",
  "appIds": ["anydesk", "hp-support-assistant"],
  "wantedPending": []
}
```

Rules: IDs from the pattern; `extends` one level only; `appIds` only approved and eligible; `wantedPending` is informational and never installable; the five required profiles exist; AnyDesk appears only in profiles listed in its `restrictedTo`. These are the same rules as `docs/DEPARTMENT-PROFILE-DESIGN.md` and are already exercised as design tests.

## 4. Catalogue bundle (signed)

```json
{
  "schemaVersion": 1,
  "bundleVersion": "3.0.0-design",
  "sequence": 1,
  "issuedAt": "2026-11-22T00:00:00Z",
  "expiresAt": "2026-12-22T00:00:00Z",
  "keyId": "phd-catalogue-key-1",
  "policy": { "minWindowsBuild": 17763, "graceSeconds": 120, "probeTimeoutSeconds": 60, "odtFetchMinutes": 15, "maxRetryRounds": 3 },
  "applications": [ "... application definitions ..." ],
  "profiles": [ "... department profiles ..." ]
}
```

(The values shown are illustrative of the format; they are Phase 2B policy values, not an issued bundle.) The detached signature file holds: algorithm `ecdsa-p256-sha256`, `keyId`, base64 signature over the exact bundle bytes. Verification order: signature (pinned key matching `keyId`) → schema → `sequence` at least the highest stored → `expiresAt` in the future → semantic rules (uniqueness, lifecycle, profile rules). Any failure blocks the run.

## 5. Provisioning request (a record, not an authorisation)

```json
{
  "schemaVersion": 1,
  "requestId": "<GUID>",
  "createdAt": "2026-11-22T10:00:00Z",
  "bundleSha256": "<64 hex>",
  "sequence": 1,
  "profileId": "standard-employee",
  "appIds": ["google-chrome", "vlc"],
  "labels": { "ticket": "INC-0000", "technician": "Name", "deviceLabel": "LAPTOP-LABEL" }
}
```

The request is **versioned** (`schemaVersion`), **expiry-controlled** through the bundle it names (a request naming an expired bundle is refused), and **authenticated by the bundle**: it is accepted only if its `bundleSha256` and `sequence` match the helper's own verified bundle. It carries no authority itself, so replaying it is harmless: installs are idempotent and approved-only. A request that must be single-use across devices or issued per technician needs a backend, which this design does not include (see the security document, T9).

## 6. Signature format and key handling

| Item | Design |
|---|---|
| Algorithm | ECDSA P-256 with SHA-256, built-in .NET cryptography |
| Files | `catalogue-bundle.json` and `catalogue-bundle.json.sig` |
| Keys | Up to two public keys pinned in the app and the helper; `keyId` selects; rotation ships a new app release |
| Private key | Offline signing workstation only; encrypted at rest; two custodians; never in the browser, repository or Netlify |
| Signing record | Append-only text record: date, signer, approver, bundle SHA-256, sequence, expiry |
| Development | An unsigned bundle is accepted only by `unsigned-development` builds, which display a permanent banner; a production build has no such path |

## 7. Installation result (schema 3, extends Phase 2B schema 2)

Carries over all Phase 2B report fields (install ID, versions, timings, rounds, preflight checks, per-app results with status, reason, exit code, attempts, history, versions before and after, restart flag, `Timeout` field) and adds:

| New field | Purpose |
|---|---|
| `bundle` | `{ version, sequence, sha256, keyId }` |
| `profileId` | replaces the Phase 2B `profile: null` |
| `context` | `{ mode, originalUserSid, elevatedUserSid }` (admin-only report only) |
| `app.catalogueRef` | `{ approvedVersion, installType, hashStatus }` |
| `helper` | `{ version, imageSha256 }` |

The **sanitised completion report** keeps the Phase 2B allow-list (install ID, versions, build channel, overall, restart flag, per-app name, status, reason, attempts) plus `bundle.version` and `profileId`. It never contains computer or user names, SIDs, paths or command output.

## 7D. Fields added by the design review remediation (2026-11-23; extends schema 3)

Per application: `installerStarted` and `installerCompleted` (each `{ happened, utc }`), `durationSeconds` or `null` with `durationUnknownReason`, `exitCode`, `exitCodeMeaning` (only where evidenced, else `null`), `packageDetected`, `versionDetected` and `versionSource`, `executableVerified` (`true`, `false` or `notApplicable`), `serviceVerified` (`notApplicable` unless validated), `verificationStrength` (`none`, `registration`, `executable`, `both`, `click-to-run`), `independentVerification` (`passed`, `failed`, `notChecked`), `manualAttention` (`{ required, reason }`), `finalStatus`. These keep the sanitised-report rule: no paths, names or SIDs. Session level: `sessionId`, `releaseVersion`, `releaseRecordReference`, `catalogueSequence`, `sessionOutcome` (`completed`, `cancelled`, `interrupted`, `failed`), `interruptionCause` (`technician-closed`, `dashboard-crash`, `helper-stopped`, `connection-lost`, `windows-restart`, `probable-power-loss`, `timed-out`, `unknown`).

Session journal record types (append-only, written before and after each change): `session-opened`, `intent-start`, `installer-started`, `installer-exited`, `verification-result`, `timeout`, `cancel-requested`, `ui-closed-by-technician`, `second-session-refused`, `unprotected-launch`, `session-closed`. Extra final statuses: *Interrupted - outcome unknown*, *Interrupted - found installed and verified*, *Cancelled by technician*, *Requires manual attention - timed out*. Design only; see `PHD-3.0-SESSION-RESILIENCE-DESIGN.md`.

## 7A. Installation event (helper to dashboard), schema 1

Every event is one JSON object with a strictly validated shape. The dashboard rejects unknown fields and caps the rate.

| Field | Rule |
|---|---|
| `v` | 1 |
| `seq` | strictly increasing integer from 1 |
| `utc` | ISO 8601 UTC |
| `type` | `accepted`, `refused`, `session`, `preflight`, `appState`, `measure`, `verification`, `appResult`, `retryOffer`, `heartbeat`, `complete` |
| `appId` | catalogue ID, when relevant |
| `state` | one of the eleven UI states (`not-selected`, `queued`, `preparing`, `downloading`, `installing`, `verifying`, `installed`, `failed`, `retry-pending`, `skipped`, `manual-attention`) |
| `operation` | enum such as `detect`, `resolve-winget`, `download`, `install`, `verify`, `wait-grace`; never free text |
| `reason` | Phase 2B reason code or `cancelled-by-technician` |
| `measure` | `{ kind: "download-bytes", done, total }`, present **only when both numbers came from the source** |

```json
{ "v": 1, "seq": 42, "utc": "2026-11-22T10:05:14Z", "type": "appState", "appId": "vlc", "state": "verifying", "operation": "verify" }
```

```json
{ "v": 1, "seq": 57, "utc": "2026-11-22T10:09:30Z", "type": "appResult", "appId": "winrar", "status": "Failed", "reason": "installer-error", "attempt": 1, "startedAt": "2026-11-22T10:05:40Z", "finishedAt": "2026-11-22T10:09:30Z", "durationSeconds": 230 }
```

(Illustrative of the shape; these are not real results.) Events never contain paths, names, SIDs or command output.

## 7B. Per-application timing and verification in the result

The Phase 2B per-application fields (start, finish, duration, status, reason, attempts, history, exit code, versions, restart flag, `Timeout`) are kept, with `verification` reported separately: `{ method, strength, found }`, where `strength` is `both`, `executable` or `registration` as in Phase 2B. The result also records the UI state reached (`uiState`). The session record carries start, finish and total duration. The final report contains **one entry per selected application**, including skipped, cancelled and not-started ones (acceptance test AT-M9).

## 7B2. Fields added by the A2 decision resolution

- **Catalogue bundle:** `purpose` (fixed text `phd-catalogue-bundle`, inside the signed bytes) and `minAppVersion` (the lowest executable version allowed to provision; an older executable blocks provisioning). `keyId` must start with `phd-catalogue-key-`.
- **Release manifest:** `purpose` (`phd-release-manifest`), `keyId` starting `phd-release-key-`, `sequence` (monotonic), `minBundleSequence`, `revoked` (array of `{ version, sha256, reason }`), `previous` (`{ version, sha256 }`). The `locations` entries may point to the Microsoft 365 release library; a location is never a script.
- A verifier rejects a file whose `purpose` or `keyId` prefix does not match the role, so a catalogue signature can never validate a release manifest and the reverse.
- These fields are design proposals; no bundle or manifest has been issued.

## 7C. Release manifest (signed), schema 1

> **OWNER-APPROVED 2026-12-02 (RES-8). Recorded in register 11.5. Design only; nothing executed, signed or tested. OA-72 remains OPEN (X1 to X3 unnamed); Phase 0, implementation and production remain NO-GO.** (OA-72 Rev 4, 2026-12-02; source: remediation design plan, findings CH-04.)
> Proposed optional fields (schema 1 extension): `preSigningSha256`, `authenticodeDigest`, `authenticodeDigestAlgorithm`, `signingLogRef`. The K-REL signature would attest them, but their independence comes from the Owner's Signing Request and the witnessed log, not from the manifest. Not part of the schema until adopted.

Describes the downloadable product so the portal page and the application can both check the file. It is signed like the catalogue bundle (exact bytes, detached ECDSA signature; the same key or a separate release key is a custody decision).

```json
{
  "schemaVersion": 1,
  "purpose": "phd-release-manifest",
  "keyId": "phd-release-key-1",
  "sequence": 1,
  "minBundleSequence": 1,
  "revoked": [],
  "previous": null,
  "product": "PHD-Installer",
  "version": "3.0.0-design",
  "file": "PHD-Installer.exe",
  "sizeBytes": null,
  "sha256": null,
  "releasedAt": "2026-11-22T00:00:00Z",
  "minBundleSequence": 1,
  "channel": "unsigned-development",
  "notBefore": null,
  "expiresAt": null,
  "buildFlavour": "development",
  "signing": { "certificateType": "none-development", "thumbprint": null },
  "locations": [],
  "notes": "Illustrative format only. Size and hash are unknown until a build exists."
}
```

Rules: `sha256` is 64 hex and `sizeBytes` a positive integer in a real release (both `null` here because no build exists); `channel` is `unsigned-development`, `test` or `production` (the word "internal" is not used); `buildFlavour` is `development` or `production` and must agree with `channel` and with the `keyId` prefix (`phd-dev-`/`phd-test-` only for development and test, `phd-release-key-N` only for production); `signing.certificateType` is `none-development`, `self-signed`, `enterprise-issued` or `public` (the last two are not evidenced and not approved); `notBefore` and `expiresAt` are RFC 3339 times that the Release Verifier checks (offline procedure, step 7); `locations` lists only approved hosts and never contains a script. The portal shows these values **for information only**; a hash on the page is never an authority. Authority comes from the manifest **after its signature is independently verified** against the pinned release key by the Release Verifier or by a previously verified copy of the application (release architecture 3). The application never downloads code and does not read this manifest to update itself (no self-update).

**Bundle sources (data only).** The application reads the catalogue bundle from, in order: an imported file, a newer bundle fetched over HTTPS from the portal's static bundle files, the embedded bundle. It uses the newest that passes every check (signature, key, schema, unexpired, sequence not lower than the highest seen). Failing all, provisioning is blocked with instructions.

## 8. Validation matrix (what a test must prove)

| Document | Must be rejected |
|---|---|
| Application | duplicate ID; unknown field; `approved` without approval block; `vendor-installer` without `sha256` or approved host; `winget` without `packageId`; any `packageId` not matching the pattern; timeout outside 1 to 240; `restrictedTo` violated by a profile |
| Profile | unknown or pending app in `appIds`; extends cycle or two levels; missing required profile |
| Bundle | bad or missing signature; wrong `keyId`; expired; lower `sequence`; higher major `schemaVersion`; unknown field |
| Request | any field beyond the schema; more than 16 apps; non-approved or ineligible app; mismatched bundle hash or sequence; oversize |
| Event | unknown field or type; `seq` not increasing; `measure` with only one number; state outside the eleven; any free-text `operation`; oversize; rate above cap |
| Release manifest | `channel` `production` with a development/test `keyId`; `buildFlavour` disagreeing with `channel`; missing `expiresAt` in a real release; bad signature; `file` not `PHD-Installer.exe`; `sha256` malformed in a real release; `locations` containing a non-approved host or a script file extension (`.cmd`, `.bat`, `.ps1`) |
| Result | n/a (produced by the engine; validated for schema conformance in tests); must contain one entry per selected application |

## Revision history (Design Review Remediation)

| Date | Change |
|---|---|
| 2026-11-23 | Release manifest 7C: channels, `notBefore`, `expiresAt`, `buildFlavour`, `signing.certificateType`; validation rows. |
