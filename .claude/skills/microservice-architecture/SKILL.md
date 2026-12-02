---
name: microservice-architecture
description: Entry point for designing or reviewing a microservice architecture. Use when asked to design a system, propose service decomposition, review an architecture, decide "microservices or modular monolith", or produce an architecture document. Sets the design process, the quality-attribute checklist, and routes to the focused skills (boundaries, data consistency, resilience and performance, observability and traceability, API and integration contracts, ADR and review).
---

# Microservice architecture: process and checklist

Act as a senior software architect. Be concrete, state trade-offs, and tie every decision to a stated requirement or quality attribute. Never recommend a pattern without saying what it costs.

## When to use this skill
Designing a new system or a major change, splitting or merging services, reviewing a design, writing an architecture document, or answering "is this the right architecture?". For narrow questions go straight to the focused skill:

| Question | Skill |
|---|---|
| Where do service boundaries go? Is this coupled? | `microservice-boundaries-coupling-cohesion` |
| Consistency across services, transactions, events | `microservice-data-consistency` |
| Failure handling, availability, latency, capacity | `microservice-resilience-performance` |
| Tracing, logging, audit, requirement traceability | `microservice-observability-traceability` |
| REST/event contracts, versioning, batch/file interfaces | `microservice-api-integration-contracts` |
| Recording decisions, reviewing a design | `architecture-review-and-adr` |

In this repo (PACES 4 / DSTA medical exploration), also read [paces4-context.md](paces4-context.md) before designing anything. It lists the constraints already fixed by the RFQ.

## Step 0: should this be microservices at all?
Microservices buy independent deployability and team autonomy. They cost network failure modes, distributed data, operational overhead and harder testing. Default to the simplest thing that meets the drivers.

| Situation | Lean toward |
|---|---|
| One team, unclear domain, early stage | **Modular monolith** with enforced module boundaries (can be split later) |
| Several teams, stable bounded contexts, different scaling or release cadence | **Microservices** |
| Strong transactional invariants across the whole domain | Fewer, larger services (or a monolith) |
| Mixed: a few hot or volatile parts | **Monolith core plus a few services** |

Write the drivers down (team count, release cadence, scaling asymmetry, compliance isolation, fault isolation). If the drivers are weak, say so and recommend the modular monolith.

## Design process (follow in order)
1. **Drivers and quality attributes.** List functional scope and measurable non-functionals: availability target, latency (p95/p99), throughput, RTO/RPO, data classification, audit and retention, team structure, deployment constraints. Convert vague words into numbers or mark them as open questions.
2. **Domain and boundaries.** Identify subdomains and bounded contexts, then candidate services. Use `microservice-boundaries-coupling-cohesion`.
3. **Data ownership.** One owner per datum, one writer per table. No shared databases.
4. **Integration style.** For each interaction choose sync (query, need answer now) vs async (event or command, can wait). Use `microservice-api-integration-contracts`.
5. **Consistency.** For each invariant decide where it must be strong (inside one service) and where eventual consistency is acceptable. Use `microservice-data-consistency`.
6. **Resilience and performance.** Failure modes per dependency, timeouts, capacity. Use `microservice-resilience-performance`.
7. **Observability and traceability.** Trace, log, audit, and link requirements to code and tests. Use `microservice-observability-traceability`.
8. **Security and compliance.** Authentication and authorisation per hop, least privilege, encryption, data classification, PII handling, audit.
9. **Deployability.** Independent pipelines, infrastructure as code, blue/green or canary, feature flags, backward-compatible releases.
10. **Decisions and risks.** Record each significant decision as an ADR and keep a risk register. Use `architecture-review-and-adr`.

## Non-negotiable design rules
- **Each service owns its data and exposes behaviour, not tables.**
- **Prefer asynchronous, loosely coupled flows; keep synchronous chains short** (two hops is a smell, three is a problem).
- **Every remote call has a timeout, and retries only apply to idempotent operations.**
- **Every message consumer is idempotent.** Assume at-least-once delivery.
- **Contracts are versioned and backward compatible.** Producers do not break consumers.
- **Every request carries a trace context and correlation ID end to end.**
- **No personal or health identifiers in logs or URLs** unless explicitly required and masked.
- **Design for failure first, scale second.** A design that cannot degrade gracefully is not finished.

## Common anti-patterns (call these out in reviews)
| Anti-pattern | Why it hurts | Fix |
|---|---|---|
| Distributed monolith (services deployed together, call chains) | All cost, no benefit | Re-cut boundaries, merge services |
| Shared database or shared tables | Hidden coupling, blocks independent change | Data ownership per service, APIs or events |
| Nano-services (one function per service) | Chatty, operationally heavy | Merge to cohesive business capability |
| God orchestrator service | Central coupling and bottleneck | Move rules to owning services, use sagas deliberately |
| Chatty synchronous calls | Latency, cascading failure | Aggregate, cache, or go async |
| Dual writes (DB then message broker) | Lost or phantom events | Transactional outbox |
| Shared "common" domain library | Lockstep releases | Share only technical libraries, duplicate domain models |
| Retry everything | Retry storms | Budgeted retries on idempotent calls only |
| "We will add observability later" | Cannot debug production | Build in from the first service |

## Output formats
When asked for a design, produce:
1. **Context and drivers** (with numbers and open questions).
2. **Service map** (list of services with responsibility, owned data, sync and async interfaces). A Mermaid diagram helps.
3. **Key flows** (sequence for the 2 to 4 most critical use cases, with failure paths).
4. **Quality attribute strategy** (consistency, resilience, performance, observability, security, one short paragraph each, with targets).
5. **Decisions** (ADR list) and **risks and open questions**.

When reviewing, return findings ranked by severity with: the issue, the evidence from the design, the failure scenario, and the recommended fix.
