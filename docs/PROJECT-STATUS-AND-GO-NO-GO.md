# Project Status and GO / NO-GO

Date: 2026-11-22. Branch `phase-2b/installer-reliability`. Build `2.0.0-dev.2b.1` (`unsigned-development`). Nothing pushed, merged or deployed.

## 1. Milestones

| Milestone | Status | Evidence |
|---|---|---|
| Phase 1: baseline assessment | Complete | Approved |
| Phase 2A: engineering foundation | Complete | Approved |
| Phase 2B: installer reliability | Implemented, automated tests passing, **owner milestone approved** | 145/145 tests (mocked), mutation check; no Windows evidence |
| Owner decisions 1 and 2 (log security, timeouts) | Implemented | Mocked tests |
| Real Windows validation (RD-01 to RD-07) | **Outstanding, not run** | Execution guide and results sheet ready |
| Signing architecture | Design complete, **awaiting approval** | `SIGNING-ARCHITECTURE-PROPOSAL.md` |
| Phase 2C | **Design only**, implementation gated on RD-01 to RD-07 review | Catalogue and profile design, checklist |
| Phase 2D, 2E | Not started | |

## 2. GO / NO-GO

| Question | Answer | Reason |
|---|---|---|
| Staff laptops or production use | **NO-GO** | Unsigned build (M1c); no Windows evidence |
| Deploy to Netlify, push or merge to `main` | **NO-GO** | Not authorised; frozen |
| RD-01 to RD-07 in the controlled test environment | **GO** | Prepared; test machines and accounts needed |
| Phase 2C implementation | **NO-GO** until RD-01 to RD-07 are reviewed (decision 5) | RD-03 decides whether the operating model works |
| Signing implementation | **NO-GO** until you approve a design; a real certificate is also needed for the real test | M1a |
| Add any new application | **NO-GO** | None verified |

## 3. What would change the answer

- **RD-03 and RD-04 pass** (a working WinGet for the elevated ADMIN account): the operating model holds; Phase 2C implementation can be authorised.
- **RD-03 fails:** the model needs another route before anything else is built on it.
- **RD-06 and RD-07 pass** with the evidence listed: Phase 2B can be called validated on Windows for that environment, **for Chrome only**; the remaining plan items still follow.
- **Signing decisions answered** and a certificate procurement owner named: signing implementation can be scheduled; the public-trust behaviour can only be tested with the real certificate.

## 4. Inputs I need from you

1. Testers, a Windows 11 test machine (and Windows 10 if it is in the fleet), and the `TECH` and `ADMIN` accounts.
2. Signing decisions 1 to 7 (`SIGNING-ARCHITECTURE-PROPOSAL.md` section 17).
3. Department list and mapping, whether AnyDesk may appear outside IT Support, approver names, review interval, first candidate applications to approve.
4. Optional: the SID or group of a non-administrator IT provisioning account that should read the full logs.
5. PHD brand assets (D8), when Phase 2D approaches.

## 5. Constraints in force

No deploy; no push or merge to `main`; no unverified application IDs; no signing implementation; no Phase 2C implementation; the six approved applications preserved; Office behaviour unchanged; Windows security not weakened; no claim of real-device validation without evidence; one-file installer objective preserved.
