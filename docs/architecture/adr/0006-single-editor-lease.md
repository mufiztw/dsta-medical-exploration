# ADR-0006: Enforce the single-editor rule with an expiring lease

- Status: proposed
- Date: 2026-12-02
- Deciders: Architecture lead, Product owner
- Source requirements: `MSI-T3-15`, `MSI-T3-16`, `MSI-T3-17`, `MSI-T3-39`, `MSI-ST-2`, `MSI-ST-55`
- Blocked by: none (lease period is A-11, confirm in workshops)
- Drivers: C-16 (one editor at a time for a patient's MSI entry and for a Patient List), QAS-04, crash tolerance

## Context
Many users may view a patient's MSI entries, but only one may edit or start a workflow at a time. Others see saved or completed entries and cannot edit until the first user exits. Clients crash, connections drop, and users leave forms open.

## Options considered
1. **Lease with expiry and heartbeat**, plus an optimistic version check on every write.
2. **Optimistic locking only** (detect conflicts at save).
3. **Pessimistic database row lock.**

## Trade-off analysis
| Criterion (weight) | 1 Lease | 2 Optimistic only | 3 Row lock |
|---|---|---|---|
| Satisfies the single-editor rule (High) | ++ | -- | + |
| Tolerates crashes (High) | ++ | ++ | -- |
| User clarity (who holds it) (Medium) | ++ | - | + |
| Complexity (Medium) | 0 | ++ | + |

## Decision
Option 1. A lease record per MSI record and per Patient List: owner, expiry (about 15 minutes, A-11), renewed by heartbeat. Writes carry the version (`If-Match`) so a stale writer gets a conflict even if the lease logic fails. An administrator can force release (audited).

## Consequences
- Positive: rule enforced, no stuck locks, clear UI.
- Negative: heartbeat traffic and lease state to manage; a user may lose the lease if a connection drops (draft is preserved).
- Risk: lease too short or long for clinical use. Mitigation: configurable, validated in workshops.

## Revisit trigger
Clinicians often need to hand over a half-finished form within minutes, or lease contention causes complaints.

## Evidence needed
Workshop observation of typical edit durations and handover patterns.

## Links
`05-sequences.md` F4, `06-data-models.md` E2 (`EDIT_LEASE`), skill `microservice-data-consistency`.
