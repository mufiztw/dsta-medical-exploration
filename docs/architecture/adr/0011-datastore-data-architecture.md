# ADR-0011: Layer the Datastore as raw, curated and serving zones

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Architecture lead, Datastore lead, Authority data governance
- Source requirements: `MDS-A3-1.1`, `MDS-A3-2.2.1` to `2.2.13`, `MDS-A3-2.3.2`, Q127, Q130, Q140, Q147, tender brief Datastore item 1
- Blocked by: OQ-MDS-04 (lineage tool), OQ-ANA-03 (warehouse merged or separate)
- Drivers: unified longitudinal records, unstructured data loaded as is, replay for recovery (RPO 15 min), stable consumer contracts (LWBS, Analytics, OneNS), lineage

## Context
The Datastore must harmonise data from NGEMR, MSI and PACES 3 into continuous longitudinal records, store unstructured data as is, support analytics, and let consumers access selected data. It is the hub for several consumers, so its public contract must be stable.

## Options considered
1. **Layered zones**: immutable raw copy, curated longitudinal model, versioned serving views and API.
2. **Single canonical schema** loaded directly.
3. **Data lake first** with a query engine and no curated model.

## Trade-off analysis
| Criterion (weight) | 1 Layered | 2 Canonical only | 3 Lake only |
|---|---|---|---|
| Replay and recovery (High) | ++ | - | ++ |
| Longitudinal harmonisation (High) | ++ | ++ | 0 |
| Stable consumer contract (High) | ++ | - | - |
| Unstructured as is (Medium) | ++ | 0 | ++ |
| Time to build (Medium) | - | + | 0 |

## Decision
Option 1. Raw zone keeps every received file immutable with a manifest; curated zone holds the harmonised model (E7a); serving views and an API expose versioned shapes to LWBS, OneNS and Analytics. Lineage events are emitted at each hop and integrate with the Authority's lineage tool when available.

## Consequences
- Positive: rebuild curated data by replay; consumers insulated from internal changes.
- Negative: more storage and an extra transformation step; effort not sized in the UoW (manpower, Q129).
- Risk: the Authority expects a single schema. Mitigation: show the serving layer as that schema.

## Revisit trigger
Volumes or latency make the raw-to-curated step too slow, or the Authority mandates a specific platform.

## Evidence needed
Data profiling of NGEMR and PACES 3 samples, lineage tool interface (Q127).

## Links
`03-architecture.md` 2.2, `06-data-models.md` E7a and E7b.
