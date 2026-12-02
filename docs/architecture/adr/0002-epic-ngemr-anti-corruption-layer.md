# ADR-0002: Isolate Epic and NGEMR behind a patient-context service

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Architecture lead, Synapxe integration lead (to confirm)
- Source requirements: `MSI-A1-3.4.2`, `MSI-A1-3.4.2.3`, `MSI-A1-3.4.2.4`, `MSI-T3-1`, `MSI-T3-29`, Q99 to Q102
- Blocked by: OQ-MSI-01 (Epic access route, Hyperdrive version), OQ-MSI-09 (read-receipt schema, authentication framework)
- Drivers: C-14 (FHIRcast, FHIR, Interconnect OAuth 2.0), QAS-11 (context follows the patient), QAS-17 (Epic outage tolerance), anti-corruption rule at every external boundary

## Context
Context sync arrives through Epic Subspace (FHIRcast) and the Hyperdrive Hub, with a persistent WebSocket. Sign-in and data queries go through Interconnect with OAuth 2.0. Epic specifications, version and authentication framework arrive after award and may change. Epic must not shape the MSI domain model, and an Epic hiccup must not block saved work.

## Options considered
1. **Dedicated `patient-context-service` as the anti-corruption layer**, plus a thin FHIRcast subscriber in the shell.
2. **Adapter module inside `msi-core`.**
3. **Use an Authority-provided integration gateway** for all Epic calls, if one is offered.

## Trade-off analysis
| Criterion (weight) | 1 Service | 2 Module in core | 3 Authority gateway |
|---|---|---|---|
| Isolation of the Epic model (High) | ++ | + | ++ |
| Failure and session isolation (WebSocket, tokens) (High) | ++ | - | 0 |
| Simplicity (Medium) | 0 | + | + |
| Dependency on Authority delivery (Medium) | + | + | -- |
| Availability (extra hop) (High) | + (snapshot cached) | ++ | 0 |

## Decision
Option 1. `patient-context-service` owns launch, tokens, the Interconnect client and a **short-lived encounter snapshot** (only fields a module needs), so `msi-core` reads local snapshots and Epic is not on the commit path. It outputs a minimal `PatientContext`. Revisit if the Authority provides option 3.

## Consequences
- Positive: Epic specification changes stay in one place; resilience logic (reconnect, stale state) is concentrated.
- Negative: one more service and a snapshot cache with expiry; staleness must be shown or refreshed before evaluation.
- Risk: Epic access route unresolved (no agreement signature, OQ-MSI-01). Mitigation: contract-test against a mock built from the specification.
- Follow-up: define the snapshot refresh rules per module.

## Revisit trigger
The Authority supplies a shared Epic gateway, or the Epic specification forces frequent releases of this service.

## Evidence needed
Read-receipt and authentication specifications (Q101, Q102), Hyperdrive version (Q99), a spike of FHIRcast reconnect behaviour.

## Links
`03-architecture.md` 3.1, `05-sequences.md` F1, `06-data-models.md` E3, skill `microservice-api-integration-contracts`.
