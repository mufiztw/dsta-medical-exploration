---
name: microservice-observability-traceability
description: Make a microservice system observable and traceable end to end. Use when designing distributed tracing, correlation IDs, structured logging, metrics and SLO alerting, audit trails, data lineage, or requirement-to-code-to-test traceability; also when asked how to prove who did what, debug a cross-service failure, or link user stories to services, APIs, events and tests.
---

# Observability and traceability

Two meanings of traceability, and both matter:
1. **Runtime traceability:** follow one request or business transaction across services, queues and databases.
2. **Delivery traceability:** link each requirement to the design, code, tests, deployment and operation that satisfy it.

## 1. Runtime: telemetry design

### Signals
| Signal | Purpose | Notes |
|---|---|---|
| **Traces** | Where did time go, which hop failed | Use OpenTelemetry. Propagate **W3C Trace Context** (`traceparent`, `tracestate`) over HTTP and in message headers. |
| **Metrics** | Trends, SLOs, alerts | RED for services (Rate, Errors, Duration); USE for resources (Utilisation, Saturation, Errors). Add queue depth, consumer lag, DLQ size, pool saturation. |
| **Logs** | Detail for a specific event | Structured JSON, one event per line, consistent field names. |
| **Events** (deploys, config changes, flag flips) | Correlate change with behaviour | Emit deployment markers with version. |

### Correlation rules
- **Every inbound request** gets a trace ID if missing; **every outbound call and message** carries it. Never drop context at an async boundary (put it in message headers and restore it in the consumer).
- **Business correlation IDs** in addition to trace IDs: e.g. `saga_id`, `case_id`, `visit_id`, `batch_id`, `file_name`. These survive across traces (a saga spans many traces) and are what support teams search by.
- **Do not put personal or health identifiers in trace attributes, URLs, or log messages.** Use opaque internal IDs and mask any identifier that must appear.
- **Sampling:** head-sample for volume, **tail-sample to always keep errors and slow traces**. Keep 100% of traces for rare critical flows.

### Structured log schema (minimum)
```json
{
  "timestamp": "2026-12-02T08:15:30.123Z",
  "level": "INFO",
  "service": "outcome-service",
  "version": "1.8.3+ab12cd3",
  "env": "prod",
  "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
  "span_id": "00f067aa0ba902b7",
  "correlation": { "saga_id": "…", "case_id": "…" },
  "actor": { "user_ref": "opaque-id", "roles": ["…"] },
  "event": "outcome.endorsed",
  "outcome": "success",
  "duration_ms": 41,
  "message": "…"
}
```
Rules: UTC timestamps, stable event names (`noun.verb`), log **success and failure**, levels used consistently, no secrets, no free-text dumps of payloads.

### Audit trail is not an application log
| | Application log | Audit record |
|---|---|---|
| Purpose | Debug and operate | Prove who did what, when, from where |
| Content | Technical detail | Actor, action, target, before and after, time, source, result |
| Integrity | Best effort | **Append-only, tamper-evident**, access controlled |
| Retention | Short | **Per policy** (set a minimum and a retrieval time) |
Write audit records in the **same transaction** as the change (or via the outbox) so none is lost. Answer the "who, what, when, where" for every sensitive read, change, delete and privileged action. Design retrieval for investigation, with a stated time to retrieve.

### SLOs and alerting
- Define **SLIs** (good events ÷ total events) and **SLOs** for each user journey, not each server.
- Alert on **symptoms** (SLO burn rate, error ratio, latency) not causes (CPU). Use multi-window burn-rate alerts. Every alert has an owner and a **runbook link**.
- Dashboards per service: golden signals, dependencies, queue and DLQ health, recent deploys.
- **Async health:** consumer lag, age of oldest message, DLQ depth, outbox backlog, saga stuck count.
- **Synthetic probes** for critical journeys, from outside the service.
- **Business metrics** (e.g. items awaiting approval, transfers failed) alongside technical ones.

### Debuggability
- Service catalog with owner, on-call, runbook, SLOs and dependencies.
- Dependency map generated from traces, not hand-drawn.
- Health endpoints and a **version endpoint** (build, git SHA).
- Correlate every incident to a trace, a log query and a recent change in minutes.

### Data lineage
Record how data moves and transforms: source, transformation, target, timestamp, owner. For batch and file interfaces keep a **manifest** (file name, size, checksum, record counts, producer, time, status). Use a lineage tool where one is mandated; otherwise emit lineage events from the pipeline.

## 2. Delivery traceability: requirement to running system

### The chain
`Requirement ID → Epic/Story → Design element (service, API, event) → Code (PR, commit) → Test (unit, contract, integration, E2E) → Build and deploy (version) → Operational evidence (SLO, dashboard, audit)`

### How to keep it cheap and real
- **Stable IDs everywhere.** Requirement or story ID in branch names, commit messages, PR titles, test names and ADRs. Reference RFQ clause numbers where they are the source.
- **Machine-checkable links:** a CI rule that rejects PRs with no story ID; tests tagged with the requirement IDs they cover; OpenAPI and event schemas carry `x-requirement` or description references.
- **Traceability matrix** generated from tags, not maintained by hand:

| Requirement | Story | Service | Interface (API / event) | Tests | Release | Evidence |
|---|---|---|---|---|---|---|
| REQ-… | ST-… | outcome-service | `POST /outcomes`, `outcome.endorsed.v1` | contract, integration | 1.8.3 | dashboard link |

- **Coverage questions to answer on demand:** which requirements have no test? which services implement no requirement? which events have no consumer? which APIs have no owner?
- **Change traceability:** every release has a changelog mapped to story IDs; every ADR links to the requirements and quality attributes that drove it.
- **Contract tests as evidence** that interfaces still honour what the requirement promised.
- **Decision log:** ADRs numbered and linked (see `architecture-review-and-adr`).

## 3. Anti-patterns
| Anti-pattern | Consequence | Fix |
|---|---|---|
| Trace context lost at the queue | Cannot follow async flows | Propagate in message headers |
| Logs with personal identifiers | Privacy breach, cannot share logs | Opaque IDs, masking |
| Audit data stored only in app logs | Not tamper-evident, short retention | Separate audit store |
| Alerting on CPU, not user impact | Noise, missed incidents | SLO burn-rate alerts |
| Traceability matrix kept in a spreadsheet by hand | Stale within a sprint | Generate from tags in CI |
| Free-text log messages | Cannot query or alert | Structured events |
| One giant dashboard | Nobody uses it | Per-service and per-journey views |

## 4. Checklist
- [ ] Trace context propagated across HTTP, queues, batch and file hand-offs.
- [ ] Business correlation IDs defined for each key flow.
- [ ] Structured log schema agreed and enforced; no personal data in telemetry.
- [ ] Audit records are append-only, transactional with the change, with a retention and retrieval target.
- [ ] SLIs, SLOs, burn-rate alerts and runbooks exist for each critical journey.
- [ ] Queue lag, DLQ, outbox backlog and stuck sagas are monitored.
- [ ] Version and deploy markers appear in telemetry.
- [ ] Requirement IDs link to stories, services, interfaces, tests and releases, generated from tags.
- [ ] Each interface has an owner, a schema in a registry, and consumers listed.
- [ ] Lineage or manifests exist for every batch and file interface.
