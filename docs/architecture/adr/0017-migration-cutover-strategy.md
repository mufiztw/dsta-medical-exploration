# ADR-0017: Migrate in phased batches with a delta catch-up and forward fix

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Migration lead, Authority, PACES 3 team
- Source requirements: `MIG-A7-3.3`, `MIG-A7-3.5`, `MIG-A7-3.6`, `MIG-A7-4.1`, Q179, Q180, Q193 to Q201
- Blocked by: OQ-MIG-01 (extract timeline, downtime and freeze rules, legacy read-only status, success metrics), OQ-GEN-01 (batch count)
- Drivers: C-17 (no rollback, at least 5 conversion trials per batch, 2 loading trials), minimal downtime, about 191.8 million records and 2 TB

## Context
The Datastore is new, so there is nothing to roll back to. The RFQ lists big bang, phased and delta load as strategies and leaves the choice to us, subject to the Authority's approval. Trials run per batch, so the number of batches drives effort. Migration is quoted as manpower, and Performance Metrics apply to the whole squad fee.

## Options considered
1. **Phased batches by data category and period, with trials per batch, a delta catch-up, and a final cut-over window.**
2. **Big bang** in one cut-over window.
3. **Parallel run** with both systems live for a period.

## Trade-off analysis
| Criterion (weight) | 1 Phased plus delta | 2 Big bang | 3 Parallel run |
|---|---|---|---|
| Risk with no rollback (High) | + | -- | ++ |
| Downtime and freeze window (High) | + | - | ++ |
| Effort and trial count (Medium) | 0 | + | -- |
| Reconciliation manageability (Medium) | ++ | - | + |

## Decision
Option 1. Batches follow the Attachment A7-1 categories (for example patients, visits, results, orders, legacy sets). Each batch runs conversion trials (at least five) and the loading trials (at least two overall) with reconciliation reports. A delta load catches changes before the final window. Failures are fixed forward from checkpoints.

## Consequences
- Positive: smaller blast radius, evidence per batch, shorter freeze window.
- Negative: more trials and coordination; trial count is open-ended until batches are fixed (R-12).
- Risk: PACES 3 data changes between batches. Mitigation: delta process and freeze rules agreed with the Authority.

## Revisit trigger
Extract volumes or dependencies show fewer, larger batches are cheaper, or the Authority requires a parallel-run period.

## Evidence needed
Extract timeline (Q195), data profiling, agreed acceptance metrics (Q193, Q199).

## Links
`05-sequences.md` F10, `07-state-models.md` S5, `06-data-models.md` E10.
