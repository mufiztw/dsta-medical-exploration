# ADR-0008: Keep a separate append-only audit store, fed by the outbox

- Status: proposed
- Date: 2026-12-02
- Deciders: Architecture lead, Security lead, Authority security (to confirm)
- Source requirements: `SHR-FA7-6.6`, `SHR-FA7-6.7`, `SHR-FA7-10.1`, `SHR-FA4-4.1.8`, `LWBS-A2-2.2.1-18`, `MSI-A1-3.4.3.3`
- Blocked by: A-13 (central logging and AFE formats), AFE onboarding lead time
- Drivers: C-10 (12-month retention, retrieval in 1 or 5 days, who-what-when-where), QAS-08, tamper evidence, C-20

## Context
The Authority requires logs of system and audit events for key transactions and data changes, retained at least 12 months, stored in a text file and a database table, piped to central logging, and retrievable within one calendar day (up to 3 months old) or five (older). Administrator actions must be logged. Cyber monitoring (AFE) must receive logs.

## Options considered
1. **Separate append-only audit service** with a hash chain, fed by the transactional outbox, alongside structured application logs forwarded to central logging.
2. **Audit tables inside each service database** only.
3. **Application logs only.**

## Trade-off analysis
| Criterion (weight) | 1 Audit service | 2 In-service tables | 3 Logs only |
|---|---|---|---|
| Tamper evidence (High) | ++ | - | -- |
| No lost records (High) | ++ (same transaction) | ++ | -- |
| Meets who, what, when, where (High) | ++ | + | - |
| Retrieval within 1 or 5 days (High) | + | + | + |
| Complexity (Medium) | - | + | ++ |

## Decision
Option 1. Business transactions write an audit event to the outbox in the same transaction. The audit service appends with a hash chain and periodic checkpoint seals, offers no update or delete, and supports retrieval by record or actor. Application logs are structured, redundant (file plus table per `SHR-FA7-6.6h`), correlated by trace id, and forwarded to central logging and AFE.

## Consequences
- Positive: provable history, separate retention and access control, simple investigation.
- Negative: another service and store per system; careful sizing for 12-month volume.
- Risk: the hash chain is our design, not a stated requirement (assumption). Mitigation: keep it optional behind the same API.
- Follow-up: Log Management Plan before the end of development (`SHR-FA7-6.6g`).

## Revisit trigger
The Authority mandates its own audit platform, or the volume makes per-system stores uneconomic (consolidate).

## Evidence needed
Central logging and AFE onboarding specifications; retrieval drills against the 1-day and 5-day targets.

## Links
`05-sequences.md` F12, `06-data-models.md` E6, skill `microservice-observability-traceability`.
