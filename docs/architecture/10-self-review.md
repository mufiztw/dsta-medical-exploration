# 10. Self-review

**Baseline:** `fbf111c`, 2026-12-02. Review of this architecture pack against the ten dimensions of `architecture-review-and-adr`. Findings are ranked. **Verdict: rework or confirm before acceptance**, because several load-bearing hypotheses are unvalidated and one required interface is missing.

## Findings

```
[Severity: high] SIDS interface is missing
Where: 03-architecture integration view, 09-traceability
Evidence: MSI-T4-7 and MSI-ST-44 require the Service Injury Medical Assessment Template to interface with Service Injury Digital Services; no interface I-nn, container or sizing covers it.
Failure scenario: SIMAT is built and accepted but cannot send data to SIDS; the Service Injury epic (1,273 UoW) is incomplete late in the project.
Recommendation: add the interface to the edge, confirm protocol, network and owner with the Authority, and estimate it. Trade-off: one more interface to maintain.
Owner / decision needed: MSI lead; Authority for SIDS specification
```

```
[Severity: high] "Epic is off the commit path" rests on an unvalidated snapshot mechanism
Where: ADR-0002, 05-sequences F1 and F2, 06-data-models E3
Evidence: the design caches an encounter snapshot so msi-core avoids calling Epic when submitting. No requirement says Epic data may be cached, how long, or how NGEMR changes are detected (A-07).
Failure scenario: Synapxe forbids caching or the snapshot goes stale; CDS evaluates stale inputs and proposes a wrong outcome, or every submit calls Epic and availability drops below 99.90% (01-drivers section 5).
Recommendation: get Synapxe's position on caching and change events early; store the snapshot version with every evaluation; add a stale-data check before CDS. Trade-off: extra latency when refreshing.
Owner / decision needed: Integration lead; Synapxe
```

```
[Severity: high] LWBS continuity is not independent of the Datastore
Where: ADR-0013, 02-context-map section 5
Evidence: lwbs-api calls mds-api synchronously; the RFQ says LWBS is the continuity system when NGEMR and its recovery tools are down, but says nothing about the Datastore failing in the same event.
Failure scenario: a cyber incident hits MCC services shared by the Datastore; LWBS is up but cannot show records, so the continuity purpose fails (risk R-09).
Recommendation: ask the Authority for continuity scenarios; if Datastore loss must be survivable, give LWBS its own replicated read store (ADR-0013 option 3). Trade-off: duplicate data and sync complexity.
Owner / decision needed: LWBS lead; Authority
```

```
[Severity: high] msi-core concentrates too much and could become the monolith the constraints forbid
Where: ADR-0001, 03-architecture 3.2
Evidence: one deployable holds forms, records, outcomes, approvals, leases, the CDS port and the outbox, with one database; it is the largest context (M2).
Failure scenario: a release for a CDS rule update redeploys approvals and records; a defect in the lease manager affects all modules; teams collide on the same code.
Recommendation: enforce module boundaries with dependency-rule fitness functions, per-module ownership, separate schemas inside the database, and track extraction triggers. Trade-off: some discipline cost now.
Owner / decision needed: Architecture lead
```

```
[Severity: medium] Availability target depends on unverified platform assumptions
Where: 01-drivers section 5, 04-deployment
Evidence: the serial path gives 99.80% at 99.95% per component; the design relies on multi-AZ and managed-database standby (A-02, A-04) that the MCC whitelist may not provide.
Failure scenario: only one zone is available or the managed database has no synchronous standby; 99.90% is unreachable by design and RTO relies on restore alone.
Recommendation: confirm region, zones and database capabilities with the MCC team before the deployment design freeze (R-24); test failover.
Owner / decision needed: Platform lead; MCC team
```

```
[Severity: medium] ES Medlog "synchronised" stock transactions are not designed
Where: 03-architecture 2.2, 05-sequences F6
Evidence: MDS-A3-2.3.8(b) says stock transactions must stay synchronised between the Datastore and ES Medlog; the design only has hourly batch files across the DMZ.
Failure scenario: two facilities consume stock between batches; local inventory views diverge and drugs run out or are over-ordered.
Recommendation: clarify the freshness need; consider an API for ES Medlog (tender brief says near real-time updates use APIs) and an idempotent transaction protocol. Trade-off: a different integration style for one interface.
Owner / decision needed: Datastore lead; Authority
```

```
[Severity: medium] No component for printing and report export
Where: 03-architecture container views
Evidence: MSI-ST-5 (MSI has 8 complex report exports, 400 UoW; LWBS has 10, 500 UoW) and LWBS-A2-2.2.1-11 require printouts of certificates and notes; no container or module handles rendering.
Failure scenario: the estimate has the effort but the architecture has no owner, so it lands inside the front end ad hoc, with inconsistent layouts and no audit of what was printed.
Recommendation: add a print and report-export module in each system, with audit events for printed documents and the personal data sensitivity marking required by FA 4.4. Trade-off: more scope drawn.
Owner / decision needed: MSI and LWBS leads
```

```
[Severity: medium] Patient List read model duplicates identifier-level data
Where: ADR-0009, 06-data-models E4
Evidence: the filter view holds patient tokens, unit, vocation and outcome fields in a second store, with eventual consistency.
Failure scenario: the copy is stale after a classification change, so a list includes or omits a serviceman; a second store widens the exposure surface for sensitive military data.
Recommendation: weigh against on-demand queries at under 50 concurrent users; if kept, show "as of" time and exclude fields not needed by filters. Trade-off: performance versus exposure.
Owner / decision needed: MSI lead; Security lead
```

```
[Severity: medium] Hash-chained audit is our design, not a requirement
Where: ADR-0008, 06-data-models E6
Evidence: FA 7.6.6 requires logs, retention and who-what-when-where; tamper-evident chaining is an extra.
Failure scenario: the Authority's logging policy conflicts with a separate store, or per-system audit stores multiply retention and retrieval work.
Recommendation: keep the chain optional behind the same API; check the Authority's Logging Policy; consider a shared audit platform service. Trade-off: less tamper evidence if dropped.
Owner / decision needed: Security lead
```

```
[Severity: medium] FA chapter 7 hardware clauses are not reflected in the deployment view
Where: 04-deployment, 09-traceability section 6
Evidence: clauses on BIOS, boot, ports, MFA tokens, racks, firewalls and remote management were not applied; our developer laptops are covered by them (Q33, Q40).
Failure scenario: acceptance or audit finds non-compliance on our supplied machines, or operations tooling uses banned remote management.
Recommendation: request a written applicability matrix (OQ-SHR-01) and add a client-machine standard and an operations access design. Trade-off: delay if the matrix is slow.
Owner / decision needed: Security lead; Authority
```

```
[Severity: medium] Reuse of the pipeline engine for migration couples a temporary tool to a production component
Where: Assumption A-14, 03-architecture 2.5
Evidence: the migration pipeline is assumed to reuse the Integration Component framework.
Failure scenario: migration-driven changes destabilise the production engine, or production hardening slows migration.
Recommendation: reuse libraries and patterns, not the deployed engine; keep migration on isolated infrastructure. Trade-off: some duplication.
Owner / decision needed: Migration lead
```

```
[Severity: medium] Observability across Citrix and Epic launch is untested
Where: ADR-0022, 05-sequences F1
Evidence: trace context cannot be assumed to pass through the Hyperdrive launch or Citrix virtual channel.
Failure scenario: traces break at the launch, so cross-system incidents need log correlation by hand and Severity 1 diagnosis exceeds 15 minutes.
Recommendation: spike trace propagation with launch parameters; fall back to a launch correlation id logged on both sides.
Owner / decision needed: Platform lead; Synapxe
```

```
[Severity: low] Capacity model, diagrams and some names are unvalidated
Where: 01-drivers section 4, all diagrams, 06-data-models E7a
Evidence: think time, calls per interaction and peak factor are assumptions (A-03); diagrams were not machine-validated; "PES/MGS" versus "MCS" naming is unresolved.
Failure scenario: sizing is off; a diagram fails to render; schema carries inconsistent terms.
Recommendation: first load test, render diagrams in CI (add Mermaid CLI), settle terminology in workshops.
Owner / decision needed: Architecture lead
```

```
[Severity: low] Every ADR is proposed and none has Authority review
Where: adr/README.md
Evidence: 10 proposed, 14 proposed (blocked).
Failure scenario: decisions drift into code before they are confirmed, then get reversed at cost.
Recommendation: hold a decision workshop with the Authority and Synapxe in Phase 1; convert unblocked ADRs to accepted first.
Owner / decision needed: Architecture lead; Authority
```

## Dimension summary

| Dimension | Verdict | Note |
|---|---|---|
| Fit to drivers | OK | Every ADR traces to constraints and scenarios |
| Boundaries | Concern | M2 is large (finding 4); extraction triggers defined |
| Data and consistency | OK | Outbox, idempotency, lease, reconciliation; ES Medlog sync open |
| Resilience and performance | Concern | Availability depends on unverified platform assumptions |
| Integration and contracts | Concern | SIDS missing; DMZ versus unstructured data open |
| Observability and traceability | OK | Pipeline and traceability designed; launch propagation untested |
| Security and compliance | Concern | Risk level unknown; FA chapter 7 applicability open |
| Deployability and operability | OK | IaC, blue/green, whitelisted stack; tool gaps tracked |
| Evolvability | OK | Hypotheses state what would change them |
| Simplicity | OK | Coarse services, one pipeline, one LWBS service; AI optional |
