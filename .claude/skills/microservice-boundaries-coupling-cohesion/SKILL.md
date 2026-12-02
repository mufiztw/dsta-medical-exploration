---
name: microservice-boundaries-coupling-cohesion
description: Find and validate microservice boundaries for low coupling and high cohesion using domain-driven design. Use when deciding how to split or merge services, defining bounded contexts and aggregates, reviewing whether services are too coupled or too fine-grained, planning a decomposition from a monolith, or assessing change coupling and dependency direction.
---

# Boundaries, coupling and cohesion

Goal: services that change for one reason (high cohesion) and rarely force changes elsewhere (low coupling). Boundaries follow the business domain, not the technology layers.

## 1. Find the boundaries
1. **Event storm or workshop the domain.** List domain events (past tense, e.g. "Outcome Endorsed"), commands, actors and policies. Cluster around business language.
2. **Classify subdomains.** Core (competitive advantage, invest and build), supporting (necessary, simple), generic (buy or reuse: identity, notifications).
3. **Draw bounded contexts.** A context is where one term has one meaning. If "Patient" or "Outcome" means different things to two teams, that is a boundary.
4. **Pick aggregates.** An aggregate is a consistency boundary (see `microservice-data-consistency`). A service owns one or more aggregates, never half of one.
5. **Propose services** as one context (or a closely related few) per service. Start coarser; split when evidence appears.

## 2. Cohesion tests (all should be "yes")
- Does the service **map to one business capability** that a domain expert recognises?
- Do its parts **change together** (check git history or the backlog)?
- Does **one team** own it end to end (code, data, run)?
- Can it be explained in **one sentence without "and"**?
- Does it **own the data it needs to enforce its invariants**?
- Is most of the logic **inside** the service instead of orchestrating calls to others?

If a business change usually needs edits in 3+ services, cohesion is wrong. If a service is mostly pass-through, it is probably not a service.

## 3. Coupling: types and how to reduce each
| Coupling | Meaning | Reduce by |
|---|---|---|
| **Deployment** | Must release together | Backward compatible contracts, expand then contract migrations |
| **Temporal** | Caller blocks on callee being up | Async messaging, caching, local replicas of reference data |
| **Data / schema** | Reads another service's tables or a shared schema | Data ownership, APIs or events, no shared DB |
| **Domain** | Knows another context's internal model | Anti-corruption layer, published language, narrow contracts |
| **Contract** | Breaks when payloads change | Tolerant reader, additive changes, consumer-driven contracts |
| **Platform** | Shares frameworks forcing lockstep upgrades | Share only stable technical libraries, version independently |

Use connascence as a lens: prefer weaker forms (name, type) over stronger ones (timing, execution order, value), and keep strong connascence **inside** a service.

## 4. Context mapping: how contexts relate
| Pattern | Use when |
|---|---|
| **Anti-corruption layer (ACL)** | Integrating with a legacy or external model (e.g. an external EMR). Translate at the edge so your model stays clean. |
| **Open host service plus published language** | You serve many consumers. Provide a stable, documented API or event schema. |
| **Customer / supplier** | Downstream needs influence upstream's roadmap; agree contracts and tests. |
| **Conformist** | You must accept the upstream model as is (low leverage). Isolate it. |
| **Shared kernel** | Avoid. If unavoidable, keep tiny, jointly owned, and versioned. |
| **Separate ways** | No integration needed. Prefer this when value is low. |

## 5. Rules of thumb
- **Dependencies point one way** from volatile to stable, and **acyclic**. Cycles between services mean merge them or extract the shared concept.
- **No shared database.** Reads across services go through an API, an event-fed local read model, or a replicated reference copy.
- **Do not share domain entities or DTO libraries** across services. Duplicate the small model each context needs.
- **Events state facts** ("OutcomeEndorsed"), commands request work ("EndorseOutcome"). Do not disguise commands as events.
- **Avoid synchronous call depth beyond 2.** Aggregate in one place or use async.
- **Orchestrators own process, not business rules.** Rules live in the service that owns the data.
- **Cross-cutting needs** (auth, logging, tracing) go in platform or sidecar layers, not copied domain code.
- **Right-size by team and change rate**, not by lines of code. A team owning many tiny services is a warning.

## 6. Measure it (do not guess)
| Signal | How | Healthy |
|---|---|---|
| **Change coupling** | Files or services changed together in the same commits or PRs | Low across services |
| **Fan-out** | Number of services a service calls | Small (about 5 or fewer) |
| **Fan-in** | Number of callers | High is fine for stable platform services only |
| **Call depth** | Longest sync chain from a user request (use traces) | 2 hops |
| **Release dependency** | Services that must deploy together | None |
| **Shared data access** | Services touching the same tables | None |
| **API churn** | Breaking changes per quarter | Near zero |

## 7. Splitting a monolith or an oversized service
- **Strangler fig:** route one capability at a time to the new service behind a facade, retire the old path.
- **Seams first:** make boundaries explicit inside the monolith (modules, interfaces) before extracting.
- **Data last:** split code, then replicate data, then cut writes over, then drop the old tables. Avoid dual writes (use outbox).
- **Split on proven pain** (independent scaling, release cadence, team conflict, fault isolation), not fashion.
- **Merge when** two services always change and deploy together or share an invariant.

## 8. Smell table
| Smell | Likely cause | Remedy |
|---|---|---|
| Every change touches several services | Wrong cut | Re-cut around the business capability |
| Service A calls B, C, D on each request | Missing aggregation or wrong ownership | Move data or build a read model |
| "Utility" or "common" service everyone depends on | Hidden shared kernel | Push logic to owners, keep only generic technical bits |
| Two services need each other to complete one rule | One boundary split in two | Merge or redesign the invariant as a saga |
| Frequent lockstep deploys | Contract or schema coupling | Versioned, backward compatible contracts |
| Anemic service (CRUD only) | Rules live elsewhere | Move rules in, or fold it into its owner |

## 9. Review checklist
- [ ] Each service has a one-sentence responsibility and a named owning team.
- [ ] Each datum has exactly one owner; no table is shared.
- [ ] Service dependency graph is acyclic and mostly asynchronous.
- [ ] No sync chain longer than 2 hops on critical paths.
- [ ] Context mapping pattern chosen for each relationship; ACL at every external or legacy boundary.
- [ ] Contracts are explicit, versioned, and tested with consumer-driven contracts.
- [ ] No shared domain library; shared code is technical only.
- [ ] Evidence (change history, traces, or workshop output) supports each boundary.
