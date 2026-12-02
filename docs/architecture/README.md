# PACES 4 architecture pack

**Purpose:** a reviewable architecture for MSI, LWBS, the Medical Datastore and Integration Component, Medical Analytics and data migration, derived from the requirements in `/requirements` and the microservice skills in `.claude/skills`.
**Baseline:** requirements at commit `fbf111c` (2,281 lines across six files), analysed **2026-12-02**. **Scope of this run:** all systems, all outputs.
**Status:** every element is a **Hypothesis** or **Assumption** unless a row cites a requirement as **Fact**. No ADR is accepted. The Authority has not reviewed any of it.

## How to read it
1. [01-drivers.md](01-drivers.md): constraints, quality scenarios, capacity model, assumptions, open questions.
2. [02-context-map.md](02-context-map.md): bounded contexts and how they relate.
3. [03-architecture.md](03-architecture.md): C4 context, containers, components, integration view.
4. [04-deployment.md](04-deployment.md): MCC topology, environments, recovery.
5. [05-sequences.md](05-sequences.md): 13 key flows with failure paths.
6. [06-data-models.md](06-data-models.md): entity diagrams per context, lineage.
7. [07-state-models.md](07-state-models.md): lifecycles of the stateful objects.
8. [adr/README.md](adr/README.md): 24 decision records.
9. [08-risks.md](08-risks.md), [09-traceability.md](09-traceability.md), [10-self-review.md](10-self-review.md).

## Artefact status

| Artefact | Scope | Last updated | Confidence | Why |
|---|---|---|---|---|
| 01 Drivers | All | 2026-12-02 | High for constraints, Medium overall | Constraints are Fact; capacity inputs are assumptions |
| 02 Context map | All | 2026-12-02 | Medium | Contexts need event storming and Authority review |
| 03 Architecture views | All | 2026-12-02 | Medium | Depends on open Epic, whitelist and continuity answers |
| 04 Deployment | All | 2026-12-02 | Low to Medium | Zones, databases and queues rest on assumptions A-02, A-04, A-05 |
| 05 Sequences | 13 flows | 2026-12-02 | Medium | Timeouts and some mechanisms are assumptions |
| 06 Data models | 11 diagrams, 9 contexts | 2026-12-02 | Low to Medium | Logical only; Analytics thin; naming open |
| 07 State models | 7 objects | 2026-12-02 | Medium | State names to confirm |
| ADRs | 24 | 2026-12-02 | Medium | All proposed; 14 blocked by open questions |
| 08 Risks | 29 risks | 2026-12-02 | Medium | Sourced from requirements and design |
| 09 Traceability | Grouped sample | 2026-12-02 | Medium | Not every clause listed; gaps stated |
| 10 Self-review | 14 findings | 2026-12-02 | Medium | Our own review; no independent reviewer yet |

**Counts:** 24 ADRs; 43 diagrams (12 flowcharts, 13 sequence, 11 entity relationship, 7 state); 13 flows; 29 risks; 33 open questions; 14 assumptions.

## Top five risks
1. **R-01** Epic and Synapxe specifications and access route may be late or unresolved.
2. **R-02** Epic clause 5.3 is still in the contract as issued while the waiver email is not filed.
3. **R-03** CDS algorithms may arrive late or change, with no stated effect on milestones.
4. **R-06** Datastore, integration, migration and landing zone effort is unsized, and Performance Metrics cover the whole squad fee including migration.
5. **R-09** LWBS depends on the Datastore, so continuity is not independent of it.

## Five decisions or answers most needed from the Authority
1. **Epic access route and specifications** (read-receipt schema, authentication framework, Hyperdrive version) and whether the Epic agreement clause stands (OQ-MSI-01, OQ-MSI-09, OQ-SHR-03).
2. **Data security risk level** and a **written applicability matrix** for FA chapters 4 and 7 on MCC-hosted systems (OQ-SHR-01, OQ-SHR-02).
3. **LWBS continuity**: freshness target, whether it must survive Datastore loss, and break-glass access when Active Directory is down (OQ-LWBS-01, OQ-LWBS-03).
4. **Delivery paths**: how Patient Lists reach NGEMR, how NGEMR data reaches the Datastore, and the SIDS and ES Medlog interface needs (OQ-MSI-06, OQ-MDS-01, R-27, R-28).
5. **Milestone rules**: Phase 2 and 3 durations, the "over 20% of backlog" measure, and the effect of late CDS delivery (OQ-MSI-02, OQ-MSI-03, OQ-MSI-04).

## Method and limits
- Requirements were read from this session's copies of the six files; their line counts match the committed versions (2,281 lines).
- **Diagrams are not machine-validated** (no Mermaid CLI in the environment). Each block was re-read for syntax; render them before relying on them (suggest adding the CLI to CI).
- The traceability index groups requirements; it is not a clause-by-clause copy.
- FA Annex A Appendices 3 to 6 and several FA chapters are not in the requirements set; some obligations may be missing.
- Seeds for decisions, flows and entities came from `.claude/skills/analyse/seed-decisions.md`; the pack adds the SIDS, print and ES Medlog gaps the seeds missed.

## Change log
| Date | Baseline | Change |
|---|---|---|
| 2026-12-02 | `fbf111c` | Initial pack |

## Re-running
Run `/analyse` (optionally with a scope, for example `/analyse msi sequence erd`). It reads this pack, updates it in place, keeps ADR numbers, supersedes rather than edits accepted ADRs, and records what changed in the change log.
