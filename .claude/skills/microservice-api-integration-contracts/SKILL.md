---
name: microservice-api-integration-contracts
description: Design and evolve service interfaces and integrations. Use when choosing between REST, events or batch files, designing APIs and event schemas, versioning and backward compatibility, error models, idempotent and asynchronous APIs, consumer-driven contract testing, anti-corruption layers for external or legacy systems, BFF and micro-frontend integration, or file/SFTP interface hygiene.
---

# API and integration contracts

A contract is a promise to unknown future consumers. Make it explicit, small, versioned, testable and owned.

## 1. Choose the interaction style
| Need | Style |
|---|---|
| Caller needs the answer now, simple query | **Synchronous request/response** (REST, or gRPC internally) |
| Caller can continue without the answer | **Async command** (queue) with status endpoint or callback |
| Tell others something happened | **Event** (pub/sub) |
| Bulk movement, legacy or cross-network partner, scheduled | **Batch file** (SFTP or object store) with manifest |
| Streaming or very high volume | Log-based streaming (only if truly needed) |

Prefer **events for facts, queries for reads, commands for requests**. Keep synchronous call depth short (see `microservice-boundaries-coupling-cohesion`).

## 2. REST API design
- **Resources and verbs:** nouns in paths, standard methods and status codes, consistent naming and casing, plural collections.
- **Contract first:** write the OpenAPI spec, review it, then generate stubs and docs. Store specs in a registry or repo with an owner.
- **Idempotency:** `PUT` and `DELETE` idempotent by definition; for `POST` that creates or triggers work, accept an `Idempotency-Key`.
- **Long operations:** return `202 Accepted` with a `Location` of a status resource; support polling, optionally callbacks.
- **Pagination:** cursor or keyset for large or changing sets; always cap page size.
- **Filtering and field selection** instead of many near-duplicate endpoints.
- **Concurrency:** `ETag` and `If-Match`, return `412` or `409` on conflicts.
- **Errors:** one error model across services, e.g. RFC 9457 `application/problem+json` with `type`, `title`, `status`, `detail`, and a stable machine-readable `code` plus the trace ID. Messages must be understandable to non-technical users where shown in the UI; never leak internals.
- **Validation:** validate at the edge (schema, ranges); reject unknown or malformed input; limit sizes.
- **Security:** authenticate every call (OAuth 2.0 or OIDC tokens, mTLS between services), authorise per resource and action, least privilege scopes, no sensitive data in URLs, rate limits.

## 3. Versioning and compatibility
**Default rule: only additive, backward-compatible changes in place.**
| Safe (non-breaking) | Breaking (needs a new version) |
|---|---|
| Add optional field or endpoint | Remove or rename a field |
| Add new enum value **only if consumers tolerate unknown values** | Change type, meaning or units |
| Loosen validation | Tighten validation |
| Add a new event type | Change an existing event's meaning |

- **Tolerant reader:** consumers ignore unknown fields and handle unknown enum values safely.
- **Expand then contract:** add the new, migrate consumers, remove the old after a published deprecation window.
- **Versions:** version in the path or media type for REST (`/v2/…`); version event schemas (`outcome.endorsed.v2`). Support at most **N and N-1**, with sunset dates and usage metrics before removal.
- **Never** change behaviour silently under the same version.

## 4. Events
- **Envelope (CloudEvents style):** `id`, `type`, `source`, `time`, `subject`, `specversion`, `dataschema`, plus trace and correlation attributes.
- **Naming:** past-tense domain facts (`OutcomeEndorsed`), not CRUD (`OutcomeUpdated`).
- **Content styles:**
  - **Notification** (ID only, consumer fetches): small and loosely coupled, but adds a callback and load on the owner.
  - **Event-carried state transfer** (needed data inside): removes callbacks and temporal coupling, but widens the contract.
  Pick per use case and document why.
- **Schema registry** with compatibility checks in CI (backward and forward compatible as required).
- **Do not leak internal data models**; publish a deliberate public event model.
- **Ordering and idempotency** guidance in the event docs (partition key, version field). See `microservice-data-consistency`.
- Maintain an **event catalog**: producer, schema, consumers, retention, owner.

## 5. Consumer-driven contract testing
- Each consumer publishes the expectations it relies on (e.g. Pact). The provider's CI runs them before release.
- Replace brittle end-to-end tests for interface compatibility with contract tests plus a thin set of E2E journeys.
- Contract test results are **traceability evidence** (see `microservice-observability-traceability`).

## 6. Edges: gateway, BFF, micro-frontends
- **API gateway** for cross-cutting concerns only (authentication, rate limiting, routing, TLS), **not business logic**.
- **Backend for Frontend (BFF)** per client type to aggregate and shape responses, so services stay generic and the UI avoids chatty calls.
- **Micro-frontends:** integrate by composition (module federation, web components, routing), share design tokens not code, agree a thin shell contract. **Avoid iframes** unless approved. Consume other systems' data through **APIs, not by embedding their screens**.
- Keep UI and service **versions independent**: the UI tolerates missing optional fields.

## 7. Integrating external and legacy systems
- Put an **anti-corruption layer** (adapter service or module) at the boundary. Translate external models and protocols into your language; keep external types out of your core.
- **Isolate failure:** timeouts, circuit breaker, bulkhead and fallback per external system (see `microservice-resilience-performance`).
- **Standards:** use industry standards where they exist (e.g. HL7 FHIR for health data, HL7 v2 messages, OAuth 2.0, CloudEvents). Pin the version and profile you support.
- **Mock and contract-test** external systems; keep a recorded sandbox. Track their availability separately.
- **Context synchronisation protocols** (e.g. patient or session context sharing between applications) need explicit handling of reconnect, stale context and interrupted work.

## 8. File and batch interfaces
Common with legacy and cross-network integration. Treat them as first-class contracts.
- **Defined format** (fixed width, delimited or XML), a **schema or specification**, a **naming convention** (pattern, no wildcards, length limit), and an **encoding**.
- **Manifest or control record:** record counts, checksum, file ID, producer, timestamp, sequence number.
- **Integrity and security:** encrypt in transit and at rest, scan for malware, validate structure before processing, reject unexpected elements, never execute content.
- **Processing:** idempotent by file ID, atomic move (write to temp name, rename when complete), **error file** for rejected records, **reprocess** path, checkpoint and resume for large files.
- **Observability:** per-file status (received, validated, loaded, failed), timings, counts, and an audit trail; alert on missing or late files.
- **Reconciliation** between sender and receiver counts and checksums.
- **Frequency and size limits** of the transport (e.g. hourly windows) are architectural constraints: design batch size and failure recovery around them.

## 9. Anti-patterns
| Anti-pattern | Consequence | Fix |
|---|---|---|
| Exposing the database schema as the API | Every internal change breaks consumers | Deliberate public model |
| Breaking change under the same version | Production incidents | Expand then contract, new version |
| Events named after CRUD or carrying entire internal entity | Tight coupling | Domain facts, minimal public model |
| Business logic in the gateway | Hidden coupling, bottleneck | Put it in services or BFF |
| Embedding other systems' UI in iframes | Security, UX, coupling | APIs and composition |
| Every consumer integrates directly with the legacy system | Legacy model leaks everywhere | One ACL |
| No consumers listed for an event or API | Cannot assess change impact | Catalog with owners and consumers |
| File drops with no manifest or reconciliation | Silent data loss | Manifest, checksums, counts |

## 10. Checklist
- [ ] Style chosen per interaction with a stated reason.
- [ ] OpenAPI or schema written first, owned, and stored in a registry.
- [ ] One error model, trace ID included, no internals leaked.
- [ ] Idempotency, pagination, concurrency control specified.
- [ ] Compatibility rules and deprecation policy published; consumers tolerate unknowns.
- [ ] Events are domain facts with schema registry and compatibility checks.
- [ ] Consumer-driven contract tests run in provider CI.
- [ ] ACL at every external or legacy boundary; failure isolation applied.
- [ ] Batch and file interfaces have manifest, validation, error and reprocess paths, reconciliation.
- [ ] Gateway has no business logic; BFF and micro-frontend contracts defined.
