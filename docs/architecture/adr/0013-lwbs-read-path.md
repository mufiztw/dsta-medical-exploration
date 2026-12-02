# ADR-0013: LWBS reads through the Datastore serving API

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Architecture lead, Authority (tender brief says it is open to either)
- Source requirements: `LWBS-A2-2.1.1`, `LWBS-A2-2.1.2`, `LWBS-A2-2.2.1-6`, tender brief LWBS item 2, `LWBS-ST-24` to `26`
- Blocked by: OQ-LWBS-01 (freshness target, continuity design), OQ-LWBS-02 (path)
- Drivers: QAS-02 (99.50%), QAS-18 (works when NGEMR is down), simplicity (one service, 325 concurrent users), no table-level coupling

## Context
LWBS retrieves and displays data held in the Datastore, which holds NGEMR, MSI and PACES 3 data. The RFQ says LWBS interoperates with the integration component, and DSTA says it is open to LWBS reading directly from the Datastore depending on our proposal. LWBS must stay up when NGEMR and its recovery tools are down; the RFQ does not say what happens if the Datastore is down.

## Options considered
1. **Read through the Datastore's versioned serving views and API** (direct, read only, no table access).
2. **Read through the Integration Component.**
3. **LWBS-owned replicated read store**, fed from the Datastore.

## Trade-off analysis
| Criterion (weight) | 1 Serving API | 2 Via Integration Component | 3 Own read store |
|---|---|---|---|
| Simplicity (High) | ++ | - | -- |
| Freshness and consistency (High) | ++ | + | - |
| Independence from Datastore availability (Medium) | - | - | ++ |
| Latency (Medium) | + | - | ++ |
| Ownership respected, no shared tables (High) | ++ | ++ | + |

## Decision
Option 1. `lwbs-api` calls `mds-api` serving views with a strict deadline, per-module bulkheads and read-only credentials. Sync status comes from Datastore manifests, so LWBS can warn when a source is stale. LWBS stores only accounts, groups and its own audit.

## Consequences
- Positive: one service, no copy to keep in sync, simple recovery.
- Negative: the Datastore becomes a hard dependency of the continuity system (risk R-09). Datastore availability (99.90%) exceeds LWBS (99.50%), so the target is plausible but not independent.
- Risk: continuity scenarios (cyber incident, wartime) may require LWBS to run when the Datastore is degraded.

## Revisit trigger
The Authority states continuity must survive Datastore loss (move to option 3), or Datastore latency harms record views.

## Evidence needed
Freshness target and continuity scenarios, a latency test of serving views at peak.

## Links
`03-architecture.md` 2.3, `05-sequences.md` F8, `06-data-models.md` E8.
