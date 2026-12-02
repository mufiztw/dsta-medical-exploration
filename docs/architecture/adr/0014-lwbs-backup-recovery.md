# ADR-0014: Protect LWBS state with native point-in-time recovery and multi-AZ

- Status: proposed
- Date: 2026-12-02
- Deciders: Architecture lead, Platform lead
- Source requirements: tender brief LWBS item 3, Q142, `SHR-C-17.1` (RTO 4 h, RPO 15 min), `MDS-A3-2.5.2`
- Blocked by: none (recovery objectives are given; test cadence is A-12)
- Drivers: QAS-02, QAS-04, C-19 (no central managed backup on MCC), residency (A-02)

## Context
MCC has no centralised managed backup service; backups must use native features of AWS managed database services. LWBS owns little data (accounts, groups, audit); clinical data lives in the Datastore. RTO is 4 hours and RPO 15 minutes for Mission Critical systems.

## Options considered
1. **Native point-in-time recovery plus snapshots plus multi-AZ standby.**
2. **Multi-AZ standby only.**
3. **Custom export jobs to object storage.**

## Trade-off analysis
| Criterion (weight) | 1 PITR, snapshots, multi-AZ | 2 Multi-AZ only | 3 Custom export |
|---|---|---|---|
| Meets RPO 15 min (High) | ++ | + | -- |
| Restore test ease (Medium) | + | 0 | - |
| Fits Q142 policy (High) | ++ | + | 0 |
| Cost (Low) | 0 | + | - |

## Decision
Option 1. Enable point-in-time recovery and scheduled snapshots, add a synchronous standby in a second zone, keep daily full and monthly cold copies where policy needs them, and run restore drills (A-12). Rebuild infrastructure from IaC.

## Consequences
- Positive: native, auditable, policy-conformant protection.
- Negative: cold monthly archives may need custom lifecycle work (the concern raised in Q142).
- Risk: cross-region copies may be prohibited. Mitigation: confirm region and residency (A-02).

## Revisit trigger
The MCC team introduces a managed enterprise backup service, or residency rules allow cross-region copies.

## Evidence needed
Whitelisted database service capabilities (Appendix A5), a timed restore drill.

## Links
`04-deployment.md` section 5, `ADR-0011`.
