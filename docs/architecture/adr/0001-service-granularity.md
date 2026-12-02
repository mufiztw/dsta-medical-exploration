# ADR-0001: Start with coarse-grained bounded-context services

- Status: proposed
- Date: 2026-12-02
- Deciders: Architecture lead, Authority architect (to confirm)
- Source requirements: `SHR-C-4.3-2`, `SHR-C-4.3-3`, `MSI-A1-Attachment-A1-1`, Q91, Q92
- Blocked by: none for the principle; OQ-SHR-01 (does coarse granularity satisfy the "microservices" requirement)
- Drivers: C-01 (microservices, DDD on REST), QAS-01 (99.90% with serial hops), co-development squads that flex in size, 10,000 UoW MSI, unknown team count

## Context
The RFQ requires micro-frontends and microservices with DDD on REST, following an Authority reference guide. It does not say how fine the services must be. Availability multiplies down with every serial hop (01-drivers, section 5), squads change size after Phase 1 (Q91), and no change history exists yet to prove boundaries. Splitting later is cheaper than merging.

## Options considered
1. **Coarse-grained services, one per bounded context** (MSI: shell plus six backend services; LWBS: one; Datastore and Integration Component: five units; Analytics: four).
2. **Fine-grained services per module or epic** (nine MSI modules, around a dozen or more services per system).
3. **Do the simplest thing: a modular monolith per system** with enforced module boundaries.

## Trade-off analysis
Legend: ++ strong, + good, 0 neutral, - weak, -- poor.

| Criterion (weight) | 1 Coarse | 2 Fine | 3 Modular monolith |
|---|---|---|---|
| Satisfies the fixed microservices constraint (High) | ++ | ++ | -- (needs Authority agreement) |
| Delivery speed with small squads (High) | + | - | ++ |
| Availability (fewer serial hops) (High) | + | - | ++ |
| Independent deploy and scale where needed (Medium) | + | ++ | -- |
| Operability and cost (Medium) | + | -- | ++ |
| Reversibility (Medium) | + (split later) | - (merging is hard) | + (extract later) |

## Decision
Adopt **option 1**. Draw boundaries by bounded context (02-context-map), enforce module boundaries inside larger services with dependency rules in CI, and define explicit **extraction triggers** per module. Ask the Authority to confirm that coarse-grained services meet the microservices requirement (OQ-SHR-01).

## Consequences
- Positive: fewer hops and moving parts, lower run cost, boundaries follow the domain.
- Negative: `msi-core` is large and could decay into a monolith. Mitigation: package rules as fitness functions, extraction triggers in ADR-0004 and ADR-0007.
- Risk: the Authority expects finer services. Mitigation: keep module boundaries extractable and document them.
- Follow-up: record change coupling from the first three sprints to validate cuts.

## Revisit trigger
More than three teams change `msi-core` in the same sprint, two modules need different scaling or release cadence, or the Authority reference guide prescribes finer granularity.

## Evidence needed
Event-storming workshop output, the Authority's microservice reference guide, change-coupling data from early sprints.

## Links
`02-context-map.md`, `03-architecture.md` sections 2 and 5, skill `microservice-boundaries-coupling-cohesion`.
