---
name: microservice-data-consistency
description: Design data ownership and consistency across microservices. Use when handling distributed transactions, sagas, the transactional outbox, idempotency, event ordering and duplication, eventual consistency, CQRS read models, concurrency control (optimistic locking, single-editor rules), reconciliation, or any "how do we keep these services in sync" question.
---

# Data ownership and consistency

Principle: **strong consistency inside a service boundary, eventual consistency across boundaries, with explicit compensation.** If an invariant needs strong consistency across two services, the boundary is probably wrong: merge them.

## 1. Decide the consistency level per invariant
For each business rule write down: what must be true, how fast, and what happens if briefly false.

| Need | Approach |
|---|---|
| Invariant within one aggregate | One local ACID transaction in the owning service |
| Invariant across services, can lag seconds | Saga or event-driven reaction with compensation |
| Read-heavy view across services | Read model (CQRS) fed by events, eventual |
| Must never be stale (safety-critical) | Read from the owner synchronously, or merge services |
| Reference data (codes, catalogues) | Replicate with versioning and a refresh policy |

Ask: **what is the cost of being wrong for N seconds?** Many "must be consistent" rules tolerate delay once the compensation path is clear.

## 2. Core patterns

### Transactional outbox (no dual writes)
Writing to the database and publishing to a broker in two steps will lose or invent events. Instead:
1. In one local transaction, write state **and** an outbox row.
2. A relay (poller or change-data-capture) publishes outbox rows to the broker and marks them sent.
3. Consumers are idempotent (below).
Delivery is **at least once**. Order is per key, not global.

### Idempotent consumer and inbox
Brokers redeliver. Make handlers safe to run twice:
- Store processed message IDs (inbox table) in the **same transaction** as the state change, or use natural idempotency (upsert by key, set-state not increment).
- Idempotency keys on write APIs (`Idempotency-Key` header): store key, request hash and response, return the stored response on repeat.
- Never rely on "exactly once". Build **at-least-once plus idempotency**.

### Saga (long-running business transaction)
A sequence of local transactions with **compensating actions** instead of a distributed lock.
| Style | Use when | Watch for |
|---|---|---|
| **Orchestration** (a coordinator drives steps) | Complex flows, clear owner, need visibility | Coordinator must not hold business rules; persist saga state; timeouts |
| **Choreography** (services react to events) | Few steps, loosely related | Hard to see the whole flow, cyclic event chains |
Design each saga with: steps, compensation per step, **timeout per step**, **idempotent steps and compensations**, a **saga ID** carried in every message, and a **terminal failure state** plus manual intervention path. Compensation is a business action ("withdraw proposal"), not always a technical rollback.

### CQRS and read models
Separate the write model (rules, invariants) from query models (shaped for screens or reports) fed by events. Accept staleness; show "last updated" where it matters. Rebuildable from the event or change stream.

### Event sourcing (use sparingly)
Store events as the source of truth. Good for audit-heavy domains and temporal queries. Costs: schema evolution, replay, snapshotting, harder ad hoc queries. Do **not** adopt it just for messaging. An outbox plus normal state is usually enough.

### Concurrency control
- **Optimistic locking** (version column or ETag): `If-Match` on updates, return 409 or 412 on conflict. Default choice.
- **Pessimistic or lease-based lock** only for scarce, human-edited resources (e.g. "one editor at a time"). Implement as a **lease with expiry and renew**, owned by the data owner. Beware crashed holders; always have expiry and an admin release.
- Avoid distributed locks across services for business rules.

### Ordering, duplication, poison messages
- Order only matters per entity: **partition by entity key**. Include a version or sequence number so consumers can drop stale or out-of-order events.
- **Dead-letter queue** after bounded retries; alert on depth; provide a replay tool.
- Make events **versioned and additive** (see `microservice-api-integration-contracts`).

### Reference data and replication
Replicate small, slowly changing data locally. Version it, refresh on event or schedule, and define behaviour when stale (fail, use last known, or degrade).

### Reconciliation (always include)
Eventual consistency needs a safety net: periodic jobs compare source and target (counts, checksums, sampled records), report drift, and repair. Required for migrations and for any file or batch interface. Record reconciliation reports as evidence.

## 3. Avoid
| Anti-pattern | Problem | Instead |
|---|---|---|
| **Dual write** (DB then broker) | Lost or phantom messages | Outbox |
| **Two-phase commit across services** | Blocking, poor availability | Saga |
| **Synchronous chain of writes with no compensation** | Half-done state on failure | Saga with compensations |
| **Retry without idempotency** | Double side effects | Idempotency keys, inbox |
| **Shared database for "consistency"** | Coupling, no independent change | Merge services or use events |
| **Global ordering assumption** | Does not scale, breaks on retry | Per-key ordering plus version checks |
| **Last write wins by default** | Silent data loss | Versioned updates and conflict handling |
| **Hidden "read your own write" gap** | User sees stale data after saving | Return the written state, or read from the owner for that session |

## 4. Design checklist
- [ ] Each datum has one owning service and one writer.
- [ ] Every cross-service invariant is classified (strong via merge, or eventual via saga with compensation).
- [ ] Events are published through an outbox, never dual-written.
- [ ] Every consumer and write API is idempotent; keys and inbox are specified.
- [ ] Sagas define compensation, timeout, terminal state and a saga ID.
- [ ] Ordering strategy per entity; stale or duplicate events are dropped safely.
- [ ] DLQ, replay and alerting exist for every consumer.
- [ ] Concurrency control chosen (optimistic by default); locks have leases and an admin override.
- [ ] Reconciliation job and report defined for each replicated or migrated dataset.
- [ ] RPO is stated and backup, replication and replay design meet it.
- [ ] Read models show freshness where users depend on it.

## 5. Safety-critical and regulated data (health, audit)
- Prefer **fail closed** for operations that gate care or compliance (e.g. block an action until a required receipt exists, with a justified, audited override).
- **Never silently drop** a message. Failed items go to a DLQ with alerting and a documented runbook.
- Keep an **append-only audit record** of changes (who, what, when, from where, before and after) separate from application logs.
- Treat identity data (e.g. national ID) as sensitive: minimise copies, mask in read models, and log access.
- Document **RPO and RTO per dataset** and test restore, not just backup.
