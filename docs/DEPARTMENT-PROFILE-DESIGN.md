# Department Profile Design

**Status: DESIGN ONLY.** Nothing here changes the installer, the registry, the generator or the page. Phase 2C implementation has not started (decision 5). The example data in `docs/design/profiles.example.json` is read only by design-rule tests (`tests/design-rules.test.js`), never by shipped code.

## 1. What a profile is

A named list of application IDs that pre-ticks the page for a kind of laptop. It is a convenience. It is never an authority.

## 2. Rules (each one is tested against the example data)

| # | Rule | Why |
|---|---|---|
| P1 | Profile IDs are unique and match `^[a-z0-9-]{1,40}$`; the five required profiles exist | Stable labels |
| P2 | `apps` may contain only IDs that are **approved** in the registry | A profile cannot bypass approval (your requirement) |
| P3 | Candidates still awaiting approval appear only in `wantedPending`, which the generator ignores and the page shows as "not available yet". The same ID can never be in both lists | Pending apps are visible as intent but never installable |
| P4 | `extends` names one existing profile; one level only (a parent cannot itself extend); no self-reference | No cycles, easy to reason about |
| P5 | An application classified `restricted` appears only in the profiles listed for it in `restrictedAllowedIn` | AnyDesk stays in IT Support unless you decide otherwise |
| P6 | No unknown fields; no free text reaches the installer; only the profile ID and registry-defined name are recorded in the report | No injection route |
| P7 | The expansion (parent apps, then own apps, de-duplicated, stable order) must be a valid selection for the unchanged generator | Profiles add nothing the generator would reject |
| P8 | Profiles change only by reviewed commit, like applications | Same control as the registry |

The admin picks a profile, sees the expanded list, may add or remove **approved** apps, then generates. The generated file records the profile label in the report's existing `profile` field (today `null`).

## 3. The five starting profiles (using only the six approved applications)

| Profile | Purpose | Approved members today | Waiting for approval (no package IDs exist) |
|---|---|---|---|
| Standard Employee | Default laptop | Google Chrome, Microsoft 365 Apps, VLC Media Player, WinRAR | Adobe Acrobat Reader, Microsoft Teams, Microsoft OneDrive |
| Management | Standard plus whatever management needs | Standard Employee set | none proposed yet |
| IT Support | Technician laptop | Standard set plus AnyDesk and HP Support Assistant | Notepad++, Visual Studio Code, PowerToys, 7-Zip |
| Finance | Standard plus analytics | Standard Employee set | Power BI Desktop (only where licensed and approved) |
| Operations | Standard only | Standard Employee set | none |

The "waiting" column is **my suggestion for you to confirm or change**, not a requirement and not an approval. FortiClient VPN and Cisco Secure Client are not placed in any profile, because they need controlled MSI/EXE handling (D3), which is blocked.

AnyDesk is `restricted`. It is in **IT Support only**. Putting it anywhere else needs your decision, and the install must first be checked not to enable unattended access (open item from Phase 1).

## 4. Mapping PHD departments to profiles (needs your input)

I do not know PHD's department list or which software each department is licensed for, and I will not guess.

| PHD department | Profile | Extra approved apps | Licence or policy owner | Confirmed by |
|---|---|---|---|---|
| (to be supplied) | | | | |

Questions: the department list; whether profiles are per department or per role; which departments get a non-standard profile; who owns licences for each non-standard application.

## 5. How a profile interacts with the approval workflow

1. A new application goes through the workflow in `PHASE-2C-APPLICATION-CATALOGUE-DESIGN.md` section 5.
2. Only when its registry entry says `approved` can it be added to a profile's `apps`.
3. Removing or deprecating an application drops it from every profile on the next release, and the validator (P2) fails the build if a profile still lists it.

## 6. Not designed (deliberately)

Per-user profiles, dynamic profile editing on the page, free-text app lists, and any profile that installs something without the admin seeing the final list.
