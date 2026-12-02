# ADR-0009: Build Patient Lists on an event-fed read model with a pluggable transfer

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Architecture lead, Synapxe integration lead (to confirm)
- Source requirements: `MSI-T3-30` to `MSI-T3-45`, `MSI-A1-3.4.3`, `MSI-A1-1.2.4`, Q98, Q106, Q119, Q123, `SHR-C-4.3-1`
- Blocked by: OQ-MSI-06 (how the file reaches NGEMR)
- Drivers: undecided delivery path, sensitive-filter access by unit, malware scanning, identifiers only leave MSI, audit trail, under 50 concurrent users and under 1,000 lists

## Context
Users build lists with filters on military-specific fields or an uploaded nominal roll, merge lists, then send only patient identifiers (NRIC) and a Form ID to NGEMR. Uploaded files must be scanned. The delivery path to NGEMR (direct, SFTP, EAI) is decided after award.

## Options considered
1. **Event-fed filter read model in `patient-list-service`**, with a **pluggable transport adapter** in the integration edge.
2. **Fixed SFTP transport and query `msi-core` on demand** for filters.
3. **Direct API only** and on-demand queries.

## Trade-off analysis
| Criterion (weight) | 1 Read model plus adapter | 2 Fixed SFTP and queries | 3 Direct API only |
|---|---|---|---|
| Copes with the undecided delivery path (High) | ++ | - | -- |
| Filters without loading msi-core (Medium) | ++ | - | - |
| Data duplication and consistency cost (Medium) | - | ++ | ++ |
| Only identifiers leave MSI (High) | ++ | + | + |

## Decision
Option 1. Patient List subscribes to outcome and classification events to maintain a minimal filter view (patient token, unit, vocation, outcome fields); sensitive filters check the user's unit; uploads go through Secure File Scanning and type validation (NRIC only); transfer is a command to the edge with a transport adapter chosen by configuration. Audit records delivery status, user, upload and receipt times, file name and status.

## Consequences
- Positive: independent scaling and failure from msi-core; delivery choice deferred cheaply.
- Negative: a small amount of replicated, eventually consistent data (staleness of seconds).
- Risk: filter freshness expectations. Mitigation: show "as of" time; offer Refresh with confirmation (`MSI-T3-42`).

## Revisit trigger
The delivery path turns out to be a single fixed channel, or volume stays so small that on-demand queries are simpler.

## Evidence needed
Delivery path decision (Q106), accepted file formats (Q123), measured filter latency.

## Links
`05-sequences.md` F5, `06-data-models.md` E4, `07-state-models.md` S3.
