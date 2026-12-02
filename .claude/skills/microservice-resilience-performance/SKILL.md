---
name: microservice-resilience-performance
description: Design microservices to survive failure and meet latency and capacity targets. Use when setting timeouts, retries, circuit breakers, bulkheads, rate limits, graceful degradation, health checks, redundancy, DR (RTO and RPO), caching, capacity planning, load testing, or when asked to estimate requests per second and availability from user numbers and SLAs.
---

# Resilience and performance

Design for failure first, then for load. Derive every number from a stated target (SLO) and measure before optimising.

## 1. Start with targets
Write them as measurable service level objectives (SLOs): availability, latency percentile (p95 and p99, not average), throughput, error rate, RTO and RPO. Tier dependencies:

| Tier | Meaning | Examples of treatment |
|---|---|---|
| **Critical path** | User cannot complete the task without it | Redundancy, tight timeouts, fallback, strict SLO |
| **Important** | Degraded experience without it | Circuit breaker plus fallback |
| **Optional** | Nice to have | Fail silently, load shed first |

### Availability arithmetic
- **Serial dependencies multiply**: `A_total = A1 × A2 × … × An`. Five 99.9% services in series give about 99.5%. Fewer synchronous hard dependencies means higher availability.
- **Redundant parallel** components: `A = 1 − (1 − A1)(1 − A2)`.
- Allowed downtime per 30 days: 99.9% is about 43 minutes, 99.5% about 3.6 hours, 99% about 7.2 hours, 95% about 1.5 days.
- A target is only real if the **dependencies you rely on** (platform, network, identity) also meet it. State exclusions explicitly.

## 2. Resilience patterns (apply in this order)
1. **Timeouts everywhere.** No call without one. Use a **deadline budget**: the edge sets the overall deadline, each hop gets what remains. Downstream timeout must be shorter than upstream.
2. **Retries, carefully.** Only for idempotent operations and transient errors. Use **exponential backoff with jitter**, a **small cap** (2 to 3 attempts), and a **retry budget** (e.g. retries at most 10% of traffic) to prevent retry storms. Never retry at every layer.
3. **Circuit breaker.** Open on error rate or latency threshold, half-open to probe, closed on recovery. Pair with a **fallback**.
4. **Bulkheads.** Separate thread pools, connection pools or queues per dependency or per tenant so one slow dependency cannot starve others.
5. **Load shedding and rate limiting.** Reject early with 429 or 503 plus `Retry-After` when saturated. Protect the critical path first (priority classes).
6. **Backpressure.** Bounded queues, consumer concurrency limits, and pause or scale when lag grows. **Never use unbounded queues.**
7. **Graceful degradation.** Define per dependency: serve cached or last-known data, hide the feature, or queue the work. Make "degraded" visible to users and operators.
8. **Async over sync** where the user does not need the answer now (queue plus status endpoint, 202 Accepted).
9. **Idempotency** on every retryable write (see `microservice-data-consistency`).
10. **Health checks.** Separate **liveness** (restart me), **readiness** (send traffic to me, includes critical dependencies), and **startup**. A readiness check that depends on every downstream causes cascading removal; check only what you cannot serve without.
11. **Statelessness and redundancy.** Stateless services, multiple instances across failure domains (zones), no single points of failure, rolling or blue/green deploys.
12. **Disaster recovery.** Map each datastore to **RTO and RPO**, choose backup and replication to meet them (e.g. RPO 15 minutes needs continuous or sub-15-minute replication or log shipping), and **test restores** on a schedule. Document runbooks.
13. **Chaos and game days.** Inject latency, dependency failure and zone loss in non-production first, then controlled production.

## 3. Failure-mode analysis (do this per interaction)
| Failure | Question | Typical answer |
|---|---|---|
| Dependency down | What does the user see? | Fallback or clear error, circuit open |
| Dependency slow | Does it exhaust threads or connections? | Timeout, bulkhead, shed |
| Partial or malformed response | Do we validate? | Schema validation, defaults, reject |
| Duplicate request | Is it safe? | Idempotency key |
| Message lost or late | Can state diverge? | Outbox, reconciliation |
| Network partition | Which side keeps working? | Decide consistency vs availability per invariant |
| Overload | Who is protected? | Priority and shedding |
| Bad deploy | How fast to revert? | Blue/green or canary, automated rollback |

## 4. Performance engineering

### Capacity from user numbers
When requests per second (RPS) are not given, **derive and state assumptions**:
- `RPS ≈ concurrent users ÷ (think time + response time)` for steady load. Example: 600 concurrent users, 10 s think time, 0.5 s response gives about 57 RPS. Burst factor 2 to 3 for peaks.
- **Little's Law**: `concurrent in-flight requests = arrival rate × average latency`. Use it to size thread and connection pools.
- Size for peak plus headroom (e.g. 30 to 50%), then confirm by load test. Record assumptions in an ADR so they can be revisited when real data arrives.

### Tactics (measure, then apply the cheapest effective one)
| Area | Tactic |
|---|---|
| **Chattiness** | Batch or bulk endpoints, GraphQL or BFF aggregation, avoid N+1 calls |
| **Caching** | Cache-aside with TTL; plan invalidation; prevent **stampede** (request coalescing, jittered TTL); never cache authorised data without keying by authorisation scope |
| **Database** | Right indexes, avoid N+1 queries, pagination (prefer keyset over offset for large sets), partitioning for large tables, read replicas for read-heavy, connection pool sizing |
| **Payload** | Field selection, compression, avoid over-fetching, async export for large files |
| **Concurrency** | Async I/O, bounded worker pools, avoid shared locks |
| **Network** | Keep calls in the same region or zone, reuse connections (HTTP keep-alive), consider gRPC for internal high-volume calls |
| **Front end** | Micro-frontend bundle budgets, lazy loading, CDN for static assets |
| **Batch and file** | Chunking, streaming, parallel by key, checkpoint and resume |

### Test it
- **Load** (expected peak), **stress** (find the break point), **soak** (hours, find leaks), **spike** (sudden burst), **failover** (kill instances and zones).
- Test with **realistic data volume and shape**, not empty databases.
- Fail the build on performance budgets for critical endpoints (p95 latency, error rate).
- Record results as evidence for the SLO.

## 5. Anti-patterns
| Anti-pattern | Consequence | Fix |
|---|---|---|
| Default or infinite timeouts | Hung threads, cascading outage | Explicit timeouts with budget |
| Retries at every layer | Multiplicative retry storm | Retry at one layer with budget |
| Unbounded queues or thread pools | Memory exhaustion, long latencies | Bounded plus backpressure |
| Readiness probe checks all dependencies | Whole fleet drops during one outage | Check only essentials |
| Shared pool for all downstreams | One slow service starves all | Bulkheads |
| Averages as SLOs | Hides tail latency | p95 and p99 |
| Caching without invalidation plan | Stale or leaked data | TTL plus event invalidation, key by scope |
| Sync call chains | Availability multiplies down | Async, aggregate, or merge |
| Scaling before measuring | Cost without benefit | Profile and load test first |
| Untested backups | RTO and RPO are fiction | Scheduled restore drills |

## 6. Checklist
- [ ] SLOs with percentiles, RTO and RPO stated; dependency exclusions listed.
- [ ] Availability arithmetic done for the critical path.
- [ ] Every remote call has a timeout inside a deadline budget.
- [ ] Retries are idempotent-only, backed off with jitter, and budgeted.
- [ ] Circuit breakers and fallbacks defined per non-critical dependency.
- [ ] Bulkheads separate dependencies; queues are bounded; shedding order is defined.
- [ ] Liveness, readiness and startup probes designed correctly.
- [ ] No single point of failure; failure domains identified.
- [ ] DR per datastore matches RTO and RPO and is tested.
- [ ] Capacity model with assumptions, headroom and a load test plan.
- [ ] Degraded modes are defined, visible, and tested.
