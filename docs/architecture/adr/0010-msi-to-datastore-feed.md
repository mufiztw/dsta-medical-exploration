# ADR-0010: Export MSI records to the Datastore as manifest-controlled files

- Status: proposed
- Date: 2026-12-02
- Deciders: Architecture lead, Datastore lead, Authority (format and cadence)
- Source requirements: `MSI-A1-3.4.1.1`, `MSI-T3-25`, `MSI-T3-26`, `MDS-A3-2.2.4`, `MDS-A3-2.3.5`
- Blocked by: file format, cadence and selected fields (Authority decisions)
- Drivers: MSI to Datastore is file transfer within MCC in Authority standards (e.g. HL7), data ownership, reconciliation, QAS-08

## Context
MSI sends all SAF patient military medical records to the Medical Datastore by file transfer within MCC, conforming to the Authority's standards. OneNS and downstream systems read MSI data from the Datastore, not from MSI.

## Options considered
1. **Outbox-driven export writer** producing files with a manifest (record count, checksum, sequence).
2. **Scheduled batch query** of the msi-core database.
3. **Direct database replication or change data capture** into the Datastore.

## Trade-off analysis
| Criterion (weight) | 1 Outbox export | 2 Scheduled query | 3 Replication |
|---|---|---|---|
| Respects data ownership (High) | ++ | + | -- |
| Completeness and reconciliation (High) | ++ | + | + |
| Conforms to the file and standards requirement (High) | ++ | ++ | -- |
| Latency (Low) | + | - | ++ |

## Decision
Option 1. Facts leave msi-core as events; the edge batches them into files per the agreed standard, with a manifest, and transfers them within MCC. The Integration Component verifies checksum and counts, and a reconciliation job compares MSI and Datastore counts. Drift triggers a re-export of the affected range.

## Consequences
- Positive: no schema coupling, repeatable and auditable feed, replayable.
- Negative: batch latency; the exporter needs ordering and de-duplication logic.
- Risk: format and fields not yet defined. Mitigation: version the export format and keep a mapping module.

## Revisit trigger
Consumers need sub-minute freshness of MSI data (consider events), or the Authority prescribes another transfer pattern.

## Evidence needed
Format specification and cadence, volume estimate per day.

## Links
`05-sequences.md` F7, `03-architecture.md` 2.1 and 2.2.
