# ADR-0003: Send read receipts and statuses through a transactional outbox

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Architecture lead, Synapxe integration lead (to confirm)
- Source requirements: `MSI-T3-13`, `MSI-T3-16`, `MSI-A1-1.2.3.4`, `MSI-A1-3.4.1.1`, `MSI-A1-3.4.2.3`, Q101
- Blocked by: OQ-MSI-09 (receipt schema)
- Drivers: QAS-16 (NGEMR closes an encounter only after the receipt), QAS-01 (commit path must not depend on NGEMR), QAS-17

## Context
NGEMR will not let a clinician close an encounter until MSI sends a read receipt that mandatory fields are complete. Drafts must not trigger a receipt. If the receipt is lost the encounter stays open; if it is sent for a transaction that rolled back, NGEMR closes wrongly.

## Options considered
1. **Transactional outbox with a relay and a reconciliation sweeper.**
2. **Synchronous FHIR call after commit.**
3. **Scheduled sweeper only** (poll for unsent state, no outbox rows).

## Trade-off analysis
| Criterion (weight) | 1 Outbox | 2 Sync call | 3 Sweeper only |
|---|---|---|---|
| No lost or phantom receipts (High) | ++ | -- | + |
| Commit path independent of NGEMR (High) | ++ | -- | ++ |
| Receipt latency (Medium) | + (seconds) | ++ | - (poll interval) |
| Complexity (Medium) | 0 | ++ | + |

## Decision
Option 1. Write the receipt row in the same transaction as the state change, relay with retries and backoff, idempotent by receipt id, and run a sweeper that reconciles unsent or unacknowledged receipts. Drafts never write a receipt. An NGEMR override for downtime is audited.

## Consequences
- Positive: no dual write; receipts survive crashes and NGEMR outages.
- Negative: receipts are eventually consistent; a clinician may wait briefly (or a minute during an outage) before NGEMR lets the encounter close.
- Risk: unknown receipt schema. Mitigation: isolate the mapping in the edge and version it.
- Follow-up: alert on receipt backlog age and on parked receipts.

## Revisit trigger
Synapxe requires a synchronous acknowledgement as part of the commit, or receipt latency exceeds what clinicians accept.

## Evidence needed
Receipt schema and error semantics from Synapxe and Epic (Q101), measured latency in QA/SIT.

## Links
`05-sequences.md` F3, `06-data-models.md` E2, skill `microservice-data-consistency`.
