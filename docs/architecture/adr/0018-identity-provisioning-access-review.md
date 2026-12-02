# ADR-0018: Federate identity from authoritative sources, keep authorisation local

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Architecture lead, Security lead, Synapxe, Authority
- Source requirements: `MSI-A2.4-1` to `4`, `MSI-T3-1`, `LWBS-A2-2.2.1-5`, `LWBS-A2-2.2.1-12` to `21`, `SHR-FA7-6.3`, Q103, Q104, Q118, Q126
- Blocked by: OQ-MSI-10 (provisioning trigger, SLA, inactivity period), Q118 (how NGEMR determines SAF status)
- Drivers: all SAF users with NGEMR access get MSI access without a request; deactivation in NGEMR ends MSI access; LWBS uses Active Directory SSO; access review with auto-suspend; segregation of duty

## Context
MSI accounts follow the NGEMR user pool: SAF personnel with NGEMR access are given MSI access, and former SAF personnel who keep NGEMR access through public healthcare institutions must not. LWBS signs in through Active Directory and blocks accounts invalid there. FA 7.6.3 adds periodic access review, auto-suspension, de-provisioning from authoritative sources and password rules.

## Options considered
1. **Federate identity from the authoritative source** (NGEMR user pool for MSI, Active Directory for LWBS) and hold only roles, grants and reviews locally.
2. **Local account store synchronised from the source.**
3. **Hybrid per system** (federate for some, local for others).

## Trade-off analysis
| Criterion (weight) | 1 Federate plus local roles | 2 Local store, synced | 3 Hybrid |
|---|---|---|---|
| Reuses source decisions (SAF status, deactivation) (High) | ++ | - | + |
| De-provisioning timeliness (High) | ++ | - | + |
| Access review capability (High) | + | ++ | + |
| Independence during outages (LWBS vs NGEMR) (High) | ++ (LWBS uses AD) | ++ | + |
| Complexity (Medium) | + | - | - |

## Decision
Option 1. `access-admin-service` (MSI) and `lwbs-admin` treat the source as authoritative for identity and status, store roles, groups, grants and review decisions locally, run periodic reviews with alerts and auto-suspend, reconcile nightly against the source, and never keep an account the source has deactivated. Admin actions are logged and an administrator cannot review their own account (segregation of duty).

## Consequences
- Positive: leans on existing Authority logic; fast de-provisioning.
- Negative: the provisioning trigger is undefined, so event or poll must be agreed; dependency on source availability for sign-in.
- Risk: no break-glass defined for LWBS when Active Directory is unavailable (OQ-LWBS-03).

## Revisit trigger
The Authority provides an enterprise access-review tool, or the NGEMR user pool cannot be queried as assumed.

## Evidence needed
Provisioning trigger and SLA (Q103), inactivity period (Q104), how NGEMR exposes SAF status (Q118).

## Links
`05-sequences.md` F11, `06-data-models.md` E5 and E8, `07-state-models.md` S6.
