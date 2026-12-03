---
name: analyse
description: Analyse the requirements in /requirements and produce an architecture pack in docs/architecture, with ADRs, C4 architecture diagrams, sequence diagrams, entity relationship diagrams, state diagrams, a deployment view, quality-attribute scenarios, a risk register and a requirements traceability index. Applies the microservice architecture skills and cites the requirement clause behind every element. Only runs when the user types /analyse.
disable-model-invocation: true
argument-hint: "[scope: all | msi | lwbs | datastore | analytics | migration | shared] [outputs: adr | c4 | sequence | erd | state | deployment | risks]"
---

# /analyse

Turn the requirements into a reviewable architecture pack. You are the architect: be concrete, show trade-offs, trace everything to a requirement, and separate **fact** from **hypothesis**.

## Arguments
Read `$ARGUMENTS`. Default is **scope = all, outputs = everything**.
- Scope names map to files in `requirements/`: `msi` = msi.md, `lwbs` = lwbs.md, `datastore` = medical-datastore-integration.md, `analytics` = medical-analytics.md, `migration` = data-migration.md, `shared` = shared-requirements.md.
- Cross-system views (context map, overall C4, deployment, ADR numbering) are always produced or refreshed, even for a narrow scope, because they depend on every system.
- Outputs can be limited (e.g. `/analyse msi sequence erd`).

## Before you start (read, do not skim)
1. List `requirements/*.md`. If missing, stop and tell the user.
2. **Read every requirements file in scope in full**, plus `shared-requirements.md` always. Note each file's document status and its open questions.
3. **Read the architecture skills** and apply them: `microservice-architecture` (and its [paces4-context.md](../microservice-architecture/paces4-context.md)), `microservice-boundaries-coupling-cohesion`, `microservice-data-consistency`, `microservice-resilience-performance`, `microservice-observability-traceability`, `microservice-api-integration-contracts`, `architecture-review-and-adr`.
4. Read [seed-decisions.md](seed-decisions.md) (decision, flow and entity seeds drawn from the requirements) and [templates.md](templates.md) (diagram and document templates).
5. Check for an existing `docs/architecture/`. If it exists, **update it in place** (see "Re-running" below). Record the baseline: `git rev-parse --short HEAD` and today's date.

## Ground rules
- **Never invent requirements.** If the requirements are silent, record an **assumption** (A-nn) with an owner and a way to validate it. If they are ambiguous or conflict, record an **open question** and design so the answer is cheap to change.
- **Label every element** in every artefact as one of: **Fact** (stated in a requirement, with its reference), **Assumption**, or **Hypothesis** (our design proposal to validate). Hypotheses must say what would disprove them.
- **Cite sources** as requirement IDs (scheme below) and RFQ clause or Q numbers. Every ADR, diagram and flow has a "Sources" line.
- **Authority-provided inputs are interfaces, not our design.** Examples: decision-support (CDS) algorithms, Synapxe and Epic specifications, the Authority's lineage tool, the MCC platform. Abstract them behind versioned interfaces and design for late or changing delivery.
- **Respect fixed constraints** (MCC hosting, traffic via Common Services, DDD on REST microservices, no iframes, data classification and residency, SLAs). A design that violates one is a **finding**, not a choice.
- **Prefer the simplest design that meets the drivers.** Start with coarse-grained services. Justify every split with a driver. Say when a modular monolith would do.
- **Show failure paths** in every sequence diagram that crosses a boundary.
- **Flag unsized or unspecified work** you uncover (e.g. interfaces not in the UoW count) in the risk register.
- Do not claim performance or availability figures you cannot derive. Show the derivation and assumptions.

## Requirement ID scheme
Create stable IDs so traceability is machine-checkable:
`<SYS>-<source>-<ref>` where SYS is MSI, LWBS, MDS (Medical Datastore and Integration Component), ANA (Analytics), MIG (Data migration), SHR (shared).
Examples: `MSI-T3-15` (A1 Table 3 item 15), `MSI-A1-3.4.2.3`, `LWBS-A2-2.2.1-5`, `MDS-A3-2.4.2`, `MIG-A7-3.5h`, `SHR-C-4.3-2` (Annex C 4.3 S/N 2), `SHR-FA7-6.6`. DSTA clarifications keep their Q numbers (`Q96`). Open questions use `OQ-<SYS>-<n>`.

## Steps and outputs
Write everything under `docs/architecture/`.

### 1. Drivers and quality attributes -> `01-drivers.md`
- Functional scope per system (one paragraph each) and the **hard constraints** table (fixed by the RFQ).
- **Quality-attribute scenarios** (source, stimulus, artefact, environment, response, measure) for availability, capacity, recoverability, security, auditability, modifiability, interoperability, deployability, observability. Take numbers from the requirements; where absent, use an assumption and mark it.
- **Capacity model**: derive RPS from concurrent users with stated think-time assumptions and a burst factor (the RFQ gives no RPS profile).
- **Assumption log** (A-nn) and **open questions** carried from the requirements files (deduplicated, with who can answer).

### 2. Domain and context map -> `02-context-map.md`
- Event-storm summary per system: actors, key commands, domain events, policies.
- **Bounded contexts** (hypotheses), classified core/supporting/generic, with a one-line responsibility, owned data and owning team placeholder.
- A **context map diagram** with relationship patterns (anti-corruption layer, open host service, customer/supplier, conformist). Put an ACL at every Epic, NGEMR, OSIT and legacy boundary.
- **Cohesion and coupling check** per context using the boundaries skill. Record the evidence, and flag any sync chain deeper than two hops.

### 3. Architecture views (C4, Mermaid) -> `03-architecture.md`
Produce, each as its own focused diagram with a legend and a Sources line:
1. **System context** (C4 level 1): people, the four systems, NGEMR, OSIT systems, HEALIX, EPIC Cogito, OneNS, MCC.
2. **Container view** per system (C4 level 2): services, data stores, queues, front ends (micro-frontend shell), integration adapters.
3. **Component view** (C4 level 3) only for the 2 to 4 most complex or risky containers (e.g. patient-context and Epic adapter, approvals and routing, integration pipeline, decision-support rules host).
4. **Integration view**: every interface with protocol, direction, sync or async, network zone, owner, and data classification. Include the DMZ batch constraints.
Add a **decision-to-diagram table** linking each major element to its ADR.

### 4. Deployment view -> `04-deployment.md`
MCC (AWS) accounts and VPCs, the new medical landing zone, Common Services (Transit Gateway), the DMZ and MINDEF Internal Network, Citrix and workstations, Direct Connect, environments (dev, QA/SIT, prod), multi-AZ placement, backup and DR against RTO and RPO, and where each system's availability class applies. Mark anything not specified as an assumption.

### 5. Sequence diagrams -> `05-sequences.md`
One per key flow from [seed-decisions.md](seed-decisions.md) (extend with any flow the requirements imply). Each diagram:
- Uses `autonumber`, named participants, and notes with requirement IDs.
- Shows the **happy path and at least the main failure paths** (timeout, duplicate, partial failure, dependency down) with `alt`, `opt` or `par`.
- States idempotency keys, correlation IDs, and where the audit record is written.
- Lists **assumptions and open questions** underneath.

### 6. Data models -> `06-data-models.md`
Logical entity relationship diagrams, **one per bounded context**, never one global model:
- Entities, keys, key attributes, and relationships **inside** the context only.
- Cross-context references drawn as plain attributes named `*_ref`, marked "external reference, no foreign key".
- Annotate the **owner**, **data classification** (e.g. RESTRICTED), **retention**, and **PII or identifier handling** (e.g. national ID tokenised or masked).
- Include outbox, inbox, audit and idempotency tables where the design needs them.
- Add a short **lifecycle and consistency** note per context (strong inside, eventual across, which events carry changes).
- A **data flow and lineage** diagram showing sources, transformations and sinks across systems.

### 7. State diagrams -> `07-state-models.md`
For stateful objects named in the requirements (e.g. MSI outcome and approval, Patient List, file transfer, migration batch, account and access review). Show **terminal and failure states**, timeouts, and who may trigger each transition.

### 8. ADRs -> `adr/NNNN-<slug>.md` and `adr/README.md`
- Derive the ADR list from [seed-decisions.md](seed-decisions.md) plus any decision you find in the requirements. Keep each ADR to one decision.
- Use the ADR template in `architecture-review-and-adr`, plus two extra fields: **Source requirements** (IDs) and **Blocked by** (open questions). Status is `proposed` by default. Use `proposed (blocked)` where an open question would flip the choice.
- Always list at least **three options including "do the simplest thing"**, a weighted trade-off table against the drivers, the consequences and costs, a **revisit trigger**, and the **evidence or spike** needed.
- Number sequentially from 0001. Never reuse or renumber. Never edit an accepted ADR (supersede it).
- `adr/README.md` is an index: number, title, status, drivers, blocked by, supersedes.

### 9. Risks, assumptions and traceability
- `08-risks.md`: risk register (likelihood, impact, mitigation, owner, trigger) including unsized work, schedule dependencies on Authority deliveries, commercial exposures that the requirements flag, and technical risks from the design.
- `09-traceability.md`: **generated from your IDs**, not hand-wavy. Columns: requirement ID, source clause, architecture element (context/container), interface or event, ADR, sequence or ERD reference, status (covered, partially covered, assumption only, not addressed). End with **gaps**: requirements with no element, and elements with no requirement.

### 10. Review pass and index
- Run the **design review** from `architecture-review-and-adr` against your own output across all ten dimensions. Write `10-self-review.md` with ranked findings in the standard format. Be critical: include coupling risks, missing failure handling, unsized work, and anywhere the design depends on an unanswered question.
- Write `docs/architecture/README.md`: purpose, baseline (commit hash, date), how to read, an artefact status table (artefact, scope, last updated, confidence), top 5 risks, top decisions needing Authority input, and how to re-run `/analyse`.

## Diagram quality rules
- **Mermaid only**, in fenced `mermaid` blocks, so they render in GitHub and VS Code. Use `flowchart` for C4-style views (the Mermaid C4 syntax is experimental), `sequenceDiagram`, `erDiagram`, `stateDiagram-v2`.
- **One idea per diagram.** If it passes about 20 nodes or 15 participants, split it.
- Every diagram has a title, a legend (colours for internal, external, Authority-provided, data store), and a "Sources" line beneath it.
- **Syntax safety:** quote labels containing parentheses, slashes, colons or commas; never use lowercase `end` as a node ID; avoid reserved words as IDs; entity names without spaces; keep ER attribute types to one word. See [templates.md](templates.md).
- **Validate if you can:** try `npx --no-install mmdc --version`. If the CLI is available, render each diagram to check syntax. If not, say that diagrams were **not machine-validated** and re-read each block for syntax errors.
- Do not embed secrets, real identifiers, or real patient data in any example.

## Re-running (idempotent updates)
- Read existing files first. Update changed sections; keep stable IDs and ADR numbers.
- A changed decision gets a **new ADR that supersedes** the old one. Do not rewrite accepted ADRs.
- Update the baseline in README, and add a short **change log** (what changed since the previous baseline and why).
- If a requirements file changed, list affected artefacts explicitly.
- If `docs/architecture/interactive/` exists, rebuild its data with `python3 docs/architecture/interactive/tools/build_data.py` and run `python3 docs/architecture/interactive/tools/smoke_test.py`. The build fails when the parsed counts no longer match the documents, which tells you a document changed shape.

## Quality gate (check before finishing)
- [ ] Every artefact in scope exists and is linked from the README.
- [ ] Every diagram has title, legend, Sources, and renders (or is flagged as not validated).
- [ ] Every ADR has 3+ options, trade-offs, consequences, revisit trigger, source IDs and any blocking questions.
- [ ] Every Fact has a source; every Assumption has an owner; every Hypothesis says how to validate it.
- [ ] Context map shows an ACL at each external or legacy boundary; no shared databases; no cycles.
- [ ] Sequences include failure paths, idempotency and audit points.
- [ ] ERDs are per context with ownership and classification, with no cross-context foreign keys.
- [ ] Capacity, availability and recovery numbers show their derivation.
- [ ] Traceability lists gaps honestly.
- [ ] Self-review lists real findings, not praise.

## Final report to the user (short)
1. Where the pack is (`docs/architecture/README.md`) and the baseline commit.
2. Counts: ADRs, diagrams by type, flows, risks, open questions.
3. The **five decisions or questions that most need the Authority's answer**.
4. The **biggest risks** and any **unsized or contradictory requirements** you found.
5. What you did **not** cover, and whether diagrams were machine-validated.
Do not commit anything. The user stages and runs `/commit` when ready.
