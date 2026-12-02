---
name: architecture-review-and-adr
description: Record architecture decisions and review a design rigorously. Use when writing an Architecture Decision Record (ADR), doing a trade-off analysis between options, running a structured architecture or design review, writing quality-attribute scenarios, defining fitness functions, or producing a risk register and review findings for a microservice design.
---

# Architecture decisions and reviews

Decisions without recorded reasons get re-litigated or silently reversed. Reviews without evidence turn into opinion. Keep both short, specific and traceable.

## 1. Architecture Decision Record (ADR)
One decision per file, numbered, never edited after acceptance (supersede instead). Store in the repo, e.g. `docs/adr/0007-use-outbox-for-events.md`.

```markdown
# ADR-0007: <decision as a short imperative>

- Status: proposed | accepted | superseded by ADR-00XX | rejected
- Date: YYYY-MM-DD
- Deciders: <names or roles>
- Drivers: <requirement IDs, quality attributes, constraints>

## Context
<The forces: what problem, which constraints (technical, regulatory, team), what we know and do not know>

## Options considered
1. <Option A>: <1-2 lines>
2. <Option B>: <1-2 lines>
3. <Do nothing / simplest option>

## Decision
<What we chose, in one or two sentences>

## Consequences
- Positive: …
- Negative / costs: …
- Risks and mitigations: …
- Follow-ups: <tasks, reviews, metrics to watch>

## Evidence and links
<Benchmarks, spikes, requirement clauses, diagrams, related ADRs>
```

Write an ADR when a decision is **hard to reverse, affects several teams, trades one quality attribute against another, or deviates from a standard**. Always include the option "do the simplest thing" and a **revisit trigger** (the metric or event that would reopen it).

## 2. Trade-off analysis
Compare options against the **weighted quality attributes** that matter for this system, not generic merits.

| Criterion (weight) | Option A | Option B | Option C |
|---|---|---|---|
| Consistency needs (High) | | | |
| Latency / throughput (Med) | | | |
| Availability / resilience (High) | | | |
| Operability and observability (Med) | | | |
| Security and compliance (High) | | | |
| Delivery cost and team fit (Med) | | | |
| Reversibility (Med) | | | |

Rules: score with evidence (spike result, benchmark, precedent), call out **sensitivity points** (small change flips the outcome) and **risks**, and state what you would measure to validate the choice. A recommendation names the winner **and what you give up**.

## 3. Quality-attribute scenarios (make non-functionals testable)
Format: **Source, Stimulus, Artifact, Environment, Response, Response measure.**

> *Source:* 600 concurrent clinicians. *Stimulus:* peak burst of search requests. *Artifact:* search API. *Environment:* normal operation. *Response:* requests served. *Measure:* p95 under 800 ms and error rate under 0.1% for 15 minutes.

Write one per important attribute (availability, latency, throughput, recoverability, security, auditability, modifiability, deployability). If a number is missing, record it as an **open question with an assumption and an owner**, not as silence.

## 4. Fitness functions (keep the architecture honest)
Automated checks that fail the build when design rules break:
- No service depends on another service's database or on a shared domain library.
- Dependency graph is acyclic; maximum sync call depth in traces.
- API compatibility check against the previous version; schema registry compatibility.
- Contract tests pass for every consumer.
- Performance budget for critical endpoints; startup and image size limits.
- Required telemetry present (trace propagation, health endpoints, version endpoint).
- No personal identifiers in log fixtures; secret scanning.
- Infrastructure as code drift check.

## 5. Structured design review

### Inputs to request
Context and drivers with numbers, service map, data ownership, key sequence diagrams (including failure paths), NFR targets, threat model or security approach, deployment topology, open risks. If something is missing, **list it as a finding**, do not assume.

### Review dimensions (score each: OK / concern / blocker)
1. **Fit to drivers:** does each decision trace to a requirement or attribute?
2. **Boundaries:** cohesion and coupling (see `microservice-boundaries-coupling-cohesion`).
3. **Data and consistency:** ownership, invariants, sagas, idempotency (see `microservice-data-consistency`).
4. **Resilience and performance:** timeouts, retries, degradation, capacity, DR (see `microservice-resilience-performance`).
5. **Integration and contracts:** versioning, ACLs, batch hygiene (see `microservice-api-integration-contracts`).
6. **Observability and traceability** (see `microservice-observability-traceability`).
7. **Security and compliance:** authentication and authorisation per hop, least privilege, encryption in transit and at rest, data classification and residency, secrets, audit, supply chain.
8. **Deployability and operability:** independent pipelines, infrastructure as code, blue/green or canary, rollback, runbooks, on-call, cost.
9. **Evolvability:** can the riskiest assumption change cheaply? Are decisions reversible?
10. **Simplicity:** could a simpler design meet the drivers? Is any service or pattern unjustified?

### Finding format
```
[Severity: blocker | high | medium | low] <short title>
Where: <component, flow or document section>
Evidence: <what in the design shows this>
Failure scenario: <concrete input or event, and what goes wrong>
Recommendation: <specific change, with trade-off>
Owner / decision needed: <who>
```
Rank by severity. Separate **facts** (shown in the design) from **assumptions** (inferred). Do not pad with generic advice.

### Risk register (keep alive)
| ID | Risk | Likelihood | Impact | Mitigation | Owner | Trigger / review date |
|---|---|---|---|---|---|---|

## 6. Review outputs
1. Summary verdict (approve, approve with conditions, rework) in two sentences.
2. Findings ranked by severity.
3. Decisions needed (becomes ADR list).
4. Open questions and missing inputs.
5. Follow-up checks (fitness functions, load tests, spikes) with owners.

## 7. Behaviours for a good architect
- State trade-offs and costs, never only benefits.
- Prefer reversible decisions, delay irreversible ones until the last responsible moment, and spike the riskiest assumption early.
- Challenge scope: the cheapest component is the one you do not build.
- Write for the reader who joins in a year: context, reasons, alternatives rejected.
- Distinguish what the requirements **state** from what you are **assuming**; flag unsized or unspecified work.
