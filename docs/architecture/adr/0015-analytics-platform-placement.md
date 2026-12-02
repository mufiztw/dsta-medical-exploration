# ADR-0015: Place military-sensitive analytics on a separate warehouse in MCC

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Architecture lead, Analytics lead, Authority (joint analytics workgroup)
- Source requirements: `ANA-A4-1.2`, `ANA-A4-4`, Q146, Q147, Q158, Q163, tender brief slide 37
- Blocked by: OQ-ANA-03 (merge or separate), OQ-ANA-02 (HEALIX split), OQ-ANA-01 (use cases)
- Drivers: only Medical Analytics uses MSI data (HEALIX and Cogito do not), isolate analytic load from the operational Datastore, residency, QAS-03 (95.00%)

## Context
Analytics needing military-sensitive data cannot run on EPIC Cogito or HEALIX for security reasons, so we build an internal platform on MCC. DSTA left the choice of merging the warehouse into the Datastore or keeping it separate to us (Q147). Use cases are not yet identified.

## Options considered
1. **Separate warehouse on MCC**, fed from the Datastore serving views, with BI and self-service on top.
2. **Warehouse inside the Datastore platform.**
3. **Use HEALIX only.**

## Trade-off analysis
| Criterion (weight) | 1 Separate | 2 Inside the Datastore | 3 HEALIX only |
|---|---|---|---|
| Isolation of analytic load (High) | ++ | - | ++ |
| Can use MSI data (High) | ++ | ++ | -- |
| Residency and sensitivity fit (High) | ++ | ++ | -- |
| Cost and complexity (Medium) | - | + | ++ |

## Decision
Option 1 for military-sensitive use cases, with non-military use cases routed to Cogito or HEALIX by the joint workgroup. Ingest through the Datastore serving API, never directly from NGEMR or MSI.

## Consequences
- Positive: analytic queries cannot degrade the Datastore; clear sensitivity boundary.
- Negative: duplicate storage and a second pipeline; the serving API must offer bulk extraction.
- Risk: scope unknown; sizing assumptions weak (11,000 UoW estimate). Mitigation: size after Phase 1 use-case sign-off.

## Revisit trigger
Use cases prove small enough to run as views in the Datastore, or the workgroup moves most work to HEALIX.

## Evidence needed
Signed-off use cases, HEALIX scope, a volume estimate of datasets.

## Links
`03-architecture.md` 2.4, `05-sequences.md` F9, `06-data-models.md` E9.
