# ADR-0012: Run about 200 interfaces on one metadata-driven pipeline

- Status: proposed
- Date: 2026-12-02
- Deciders: Architecture lead, Datastore lead
- Source requirements: `MDS-A3-1.2.1`, `MDS-A3-2.3.4`, `MDS-A3-2.3.5`, `MDS-A3-2.3.7` to `2.3.9`, `MDS-A3-2.4.2`, Q128, Q129, Q139
- Blocked by: OQ-MDS-02 (per-OSIT interface counts, two-way share, error handling inside the 30 UoW)
- Drivers: 200 interfaces at 6,000 UoW, per-direction counting, error handling, retry and monitoring to implement (Q128b), DMZ file rules, QAS-14

## Context
Fifty NGEMR and 150 OSIT interfaces across 16 systems and two networks. NGEMR produces the file in the destination's format; the component copies it to the Datastore and forwards it as is, reshaping only MSI data. Every interface needs name and format checks, decrypt, scan, validate, store, route, deliver, acknowledge and monitor.

## Options considered
1. **Metadata-driven generic pipeline**: one engine, one interface registry entry per interface, plug-in handlers for exceptions.
2. **Hand-coded pipeline per interface.**
3. **Commercial integration platform** (if approved).

## Trade-off analysis
| Criterion (weight) | 1 Metadata-driven | 2 Hand-coded | 3 Commercial platform |
|---|---|---|---|
| Cost across 200 interfaces (High) | ++ | -- | + |
| Error, retry, monitoring built once (High) | ++ | - | ++ |
| Fit to MCC whitelist and approval (High) | ++ | ++ | -- |
| Flexibility for OSIT oddities (Medium) | + | ++ | ++ |
| Skills and lock-in (Medium) | + | ++ | -- |

## Decision
Option 1. An **interface registry** defines direction, peer, network zone, file pattern, format, schedule and handlers. The engine implements validation, scanning, raw storage, routing, delivery, error files, reprocess, reconciliation and job status once. Per-interface custom handlers are the escape hatch.

## Consequences
- Positive: adding an interface is mostly configuration; cross-cutting concerns are consistent; directly addresses the unsized error-handling concern (Q128b).
- Negative: the engine is a critical shared component; mistakes affect every interface.
- Risk: some OSIT interfaces are not file-like. Mitigation: API adapters in the same registry model.

## Revisit trigger
More than a fifth of interfaces need custom handlers, or the Authority approves a platform that fits.

## Evidence needed
Sample of OSIT interface specifications; a spike of three representative interfaces end to end.

## Links
`03-architecture.md` 2.2 and 3.3, `06-data-models.md` E7b, `05-sequences.md` F6, `07-state-models.md` S4.
