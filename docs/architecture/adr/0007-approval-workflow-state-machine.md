# ADR-0007: Run approvals as a state machine inside msi-core

- Status: proposed
- Date: 2026-12-02
- Deciders: Architecture lead, Product owner
- Source requirements: `MSI-T3-19` to `MSI-T3-24`, `MSI-T4-2` to `MSI-T4-6`, `MSI-ST-20`, `MSI-ST-21`, `MSI-ST-27`, `MSI-ST-28`, `MSI-ST-33`
- Blocked by: none (routing criteria and timeouts come from workshops, A-06, A-08)
- Drivers: strong consistency between outcome and approval, configurable routing (FFI type, unit, vocation), In-Basket notification, QAS-16

## Context
MSI routes proposed outcomes to a higher approving authority (provider or panel), selected manually or pre-filled by criteria. Approvers decide in MSI, notification goes through NGEMR In-Basket, and the result returns to the proposer. The outcome's final state depends on the approval, so they change together.

## Options considered
1. **State machine and routing rules inside `msi-core`** (approval module).
2. **External workflow engine (BPM)** hosted on MCC.
3. **Choreography** across services using events.

## Trade-off analysis
| Criterion (weight) | 1 In-core | 2 BPM engine | 3 Choreography |
|---|---|---|---|
| Consistent with the outcome (High) | ++ | - | - |
| Configurable routing (Medium) | + | ++ | - |
| Operational overhead and approval risk (Medium) | ++ | -- (new tool on MCC) | + |
| Visibility of the flow (Medium) | + (state model) | ++ | -- |

## Decision
Option 1. Model approval as explicit states (S2, 07-state-models) with **routing rules as versioned configuration**, per-step timeouts and escalation, saga id on every event, notification through the outbox. Keep the module boundary clean so it can extract.

## Consequences
- Positive: one transaction covers outcome plus approval, no distributed saga for a single business rule.
- Negative: msi-core grows; complex routing could outgrow configuration.
- Risk: timeout and escalation rules unknown (A-08). Mitigation: defaults flagged in workshops.

## Revisit trigger
Routing logic needs graphical editing by non-developers, or another system needs the same workflow capability (extract).

## Evidence needed
Routing criteria per module from workshops, a prototype of rule configuration.

## Links
`07-state-models.md` S1 and S2, `05-sequences.md` F2 and F3, `06-data-models.md` E2.
