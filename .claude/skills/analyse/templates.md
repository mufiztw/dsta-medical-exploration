# Templates for /analyse

Copy and adapt. Replace the example names. Keep each diagram focused (about 20 nodes or fewer). Always add a title, a legend and a "Sources" line, and label elements Fact, Assumption or Hypothesis.

## Mermaid safety checklist
- Put labels in double quotes when they contain `(` `)` `/` `:` `,` `;` `&` or `<br/>`.
- Node IDs: letters, digits, underscores. Do not use lowercase `end`, `graph`, `subgraph` or `style` as IDs.
- In `sequenceDiagram`, participant aliases without spaces; use `participant A as Name with spaces` (no quotes).
- In `erDiagram`, entity names have no spaces; attribute types are a single word (`string`, `int`, `uuid`, `timestamp`); use `PK`, `FK`, `UK`.
- Avoid semicolons inside notes. Put long text in a note, not in a message.
- One diagram per fenced block. Test render if `mmdc` exists; otherwise re-read for syntax and say it was not validated.

## 1. C4 level 1: system context

**Title:** PACES 4 system context (Hypothesis)

```mermaid
flowchart TB
  classDef person fill:#e8f1fb,stroke:#2b6cb0,color:#1a365d
  classDef internal fill:#e6fffa,stroke:#2c7a7b,color:#234e52
  classDef external fill:#f7fafc,stroke:#718096,color:#2d3748
  classDef authority fill:#fffaf0,stroke:#c05621,color:#7b341e

  mo["SAF medical practitioner"]:::person
  approver["Higher approving authority"]:::person
  serviceman["Serviceman"]:::person
  admin["System administrator"]:::person

  subgraph paces4["PACES 4 co-developed systems on MCC"]
    msi["MSI"]:::internal
    lwbs["LWBS"]:::internal
    mdsic["Medical Datastore and Integration Component"]:::internal
    ana["Medical Analytics"]:::internal
  end

  ngemr["NGEMR (Epic) - Synapxe"]:::authority
  osit["OSIT systems"]:::external
  onens["OneNS"]:::external
  healix["HEALIX / EPIC Cogito"]:::authority
  ad["Active Directory"]:::authority

  mo -->|"context switch, record outcomes"| msi
  approver -->|"endorse or waive"| msi
  mo -->|"read records during outage"| lwbs
  serviceman -->|"views own MSI data"| onens
  admin --> msi
  msi <-->|"FHIRcast, FHIR API"| ngemr
  ngemr -->|"files, APIs"| mdsic
  msi -->|"records (file transfer)"| mdsic
  mdsic --> lwbs
  mdsic --> ana
  mdsic <-->|"API, SFTP, hourly batch"| osit
  mdsic -->|"selected MSI data (API)"| onens
  lwbs -->|"SSO"| ad
  ana -.->|"workload split"| healix
```

**Legend:** teal = built by us; orange = Authority or Synapxe provided; grey = external. **Sources:** `MSI-A1-3.4`, `MDS-A3-2.3`, `LWBS-A2-2.1`, `ANA-A4-1.2`.

## 2. C4 level 2: container view (per system)

**Title:** MSI containers (Hypothesis)

```mermaid
flowchart LR
  classDef svc fill:#e6fffa,stroke:#2c7a7b
  classDef store fill:#ebf8ff,stroke:#2b6cb0
  classDef queue fill:#faf5ff,stroke:#6b46c1
  classDef ext fill:#fffaf0,stroke:#c05621

  shell["Micro-frontend shell (SPA)"]:::svc
  ctx["Patient context service (Epic ACL)"]:::svc
  rec["MSI record and forms service"]:::svc
  cds["Decision-support service"]:::svc
  appr["Approvals and routing service"]:::svc
  plist["Patient List service"]:::svc
  edge["Integration edge (receipts, feeds)"]:::svc
  aud["Audit service"]:::svc

  recdb[("Records DB")]:::store
  apprdb[("Approvals DB")]:::store
  listdb[("Patient List DB")]:::store
  auddb[("Audit store")]:::store
  bus{{"Event bus"}}:::queue

  epic["Epic Hyperdrive, Hub, Interconnect"]:::ext
  mds["Medical Datastore"]:::ext

  shell --> ctx
  shell --> rec
  shell --> appr
  shell --> plist
  ctx <--> epic
  rec --> recdb
  rec --> cds
  appr --> apprdb
  plist --> listdb
  rec --> bus
  appr --> bus
  bus --> edge
  bus --> aud
  aud --> auddb
  edge --> epic
  edge --> mds
```

**Sources:** `MSI-A1-3.4.2`, `MSI-T3-13`, `MSI-T3-19`. Add a decision-to-element table: element, ADR, requirement IDs, status.

## 3. Integration view (table plus diagram)

| Interface | From to | Protocol | Sync or async | Network zone | Owner | Data class | Source | Status |
|---|---|---|---|---|---|---|---|---|
| Context sync | NGEMR to MSI | FHIRcast over WebSocket | Async | MCC via Common Services | Synapxe and us | RESTRICTED | `MSI-A1-3.4.2.1` | Fact |
| Read receipt | MSI to NGEMR | FHIR API | Async via outbox | MCC to MOH Intranet | Synapxe spec | RESTRICTED | `MSI-A1-3.4.1.1` | Fact |

## 4. Deployment view

**Title:** MCC deployment (Hypothesis, many items are Assumptions)

```mermaid
flowchart TB
  subgraph ws["Clinician workstation"]
    hd["Hyperdrive in Citrix workspace app"]
    msic["MSI client in browser"]
  end
  subgraph mcc["MCC (AWS)"]
    subgraph cs["Common Services (Transit Gateway)"]
      tgw["Routing"]
    end
    subgraph lz["Medical landing zone VPC"]
      subgraph az1["Zone A"]
        app1["Service instances"]
        db1[("Primary DB")]
      end
      subgraph az2["Zone B"]
        app2["Service instances"]
        db2[("Replica DB")]
      end
    end
  end
  subgraph mi["MINDEF Internal Network"]
    dmz["DMZ (hourly batch)"]
    osn["OSIT systems"]
  end
  hd --> tgw
  msic --> tgw
  tgw --> app1
  tgw --> app2
  db1 --> db2
  tgw --> dmz
  dmz --> osn
```

State for each node: environment (dev, QA/SIT, prod), availability class, backup and DR approach, and who operates it.

## 5. Sequence diagram

**Title:** F3 Medical classification with endorsement and read receipt (Hypothesis)

```mermaid
sequenceDiagram
  autonumber
  participant MO as Medical Officer
  participant NG as NGEMR
  participant CTX as Patient context service
  participant REC as MSI record service
  participant CDS as Decision support
  participant APR as Approvals service
  participant OBX as Outbox relay
  participant AUD as Audit

  MO->>NG: Open encounter
  NG-->>CTX: FHIRcast OpenPatient (trace id)
  CTX->>REC: Load note template for patient and encounter
  MO->>REC: Enter MSI fields, save draft
  Note over REC: Draft does not trigger a read receipt (MSI-T3-16)
  MO->>REC: Submit (Idempotency-Key)
  REC->>CDS: Evaluate (inputs, rule version)
  CDS-->>REC: Proposed outcome (rule version recorded)
  REC->>APR: Create approval request (saga id)
  APR-->>NG: Notify endorser via In-Basket
  alt Endorsed
    APR->>REC: Outcome endorsed
    REC->>OBX: Write ReadReceipt (same transaction)
    OBX->>NG: FHIR status update
  else Rejected
    APR->>REC: Rejected with reason
    REC-->>MO: Propose again (loop)
  else Endorser unavailable past timeout
    APR->>APR: Escalate to group, record event
  end
  opt NGEMR unavailable
    OBX-->>OBX: Retry with backoff, then park for reconciliation
  end
  REC->>AUD: Audit event (actor, action, target, before, after)
```

**Assumptions:** timeout and escalation values are not specified. **Open questions:** read-receipt schema (Q101). **Sources:** `MSI-T3-13`, `MSI-T3-19`, `MSI-T3-22`, `MSI-A1-3.4.2.3`.

## 6. Entity relationship diagram (one per context)

**Title:** Approvals context (logical, Hypothesis)

```mermaid
erDiagram
  APPROVAL_REQUEST ||--o{ APPROVAL_STEP : "has"
  APPROVAL_STEP ||--o| DECISION : "results in"
  APPROVAL_REQUEST ||--o{ NOTIFICATION_REQUEST : "triggers"

  APPROVAL_REQUEST {
    uuid id PK
    string saga_id UK
    string outcome_ref "external reference, no foreign key"
    string patient_ref "external reference, tokenised"
    string status
    timestamp created_at
    int version
  }
  APPROVAL_STEP {
    uuid id PK
    uuid request_id FK
    int sequence
    string approver_role
    string status
    timestamp due_at
  }
  DECISION {
    uuid id PK
    uuid step_id FK
    string outcome
    string reason_code
    string remarks
    timestamp decided_at
  }
  NOTIFICATION_REQUEST {
    uuid id PK
    uuid request_id FK
    string channel
    string status
  }
```

**Owner:** approvals service. **Classification:** RESTRICTED. **Retention:** per audit policy. **Identifiers:** patient reference is a token, not the national ID. **Consistency:** strong inside this context; changes emitted as events through the outbox.

## 7. State diagram

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Submitted: submit
  Submitted --> Proposed: decision support evaluated
  Proposed --> AwaitingEndorsement: route
  AwaitingEndorsement --> Endorsed: approve
  AwaitingEndorsement --> Rejected: reject
  Rejected --> Proposed: re-propose
  AwaitingEndorsement --> Escalated: timeout
  Escalated --> AwaitingEndorsement: reassign
  Endorsed --> Closed: receipt sent
  Closed --> [*]
```

List who may trigger each transition, and the terminal and failure states.

## 8. Data flow and lineage diagram

```mermaid
flowchart LR
  ngemr["NGEMR"] -->|"files and APIs"| ic["Integration Component"]
  msi["MSI"] -->|"file transfer"| ic
  paces3["PACES 3 (one-time)"] -->|"migration"| mds[("Medical Datastore")]
  ic -->|"copy"| mds
  ic -->|"forward as is"| osit["OSIT systems"]
  mds --> lwbs["LWBS read model"]
  mds --> ana["Analytics"]
  mds -->|"API"| onens["OneNS"]
```

## 9. ADR file

Use the ADR template in `architecture-review-and-adr`, with these extra fields. File name `docs/architecture/adr/0007-short-slug.md`.

```markdown
# ADR-0007: <imperative decision>

- Status: proposed | proposed (blocked) | accepted | superseded by ADR-00XX | rejected
- Date: YYYY-MM-DD
- Deciders: <roles>
- Source requirements: MSI-T3-16, MSI-A1-3.4.1.1, Q101
- Blocked by: OQ-MSI-03 (read-receipt schema)
- Drivers: <quality attributes with numbers>

## Context
## Options considered
1. <Option A>
2. <Option B>
3. Do the simplest thing: <describe>
## Trade-off analysis
| Criterion (weight) | A | B | C |
## Decision
## Consequences
## Revisit trigger
## Evidence needed (spike, benchmark, Authority answer)
## Links (diagrams, flows, related ADRs)
```

`adr/README.md` index columns: number, title, status, drivers, blocked by, supersedes, date.

## 10. Traceability index

| Requirement ID | Source clause | Architecture element | Interface or event | ADR | Sequence or ERD | Status | Notes |
|---|---|---|---|---|---|---|---|
| MSI-T3-16 | A1 Table 3 item 16 | MSI record service | `Draft` state, no receipt | ADR-0003 | F3, ERD Records | Covered | |

Statuses: Covered, Partially covered, Assumption only, Not addressed. End the file with **Gaps**: requirements with no element, elements with no requirement.

## 11. Risk register

| ID | Risk | Likelihood | Impact | Mitigation | Owner | Trigger or review date | Source |
|---|---|---|---|---|---|---|---|

## 12. Self-review finding format

```
[Severity: blocker | high | medium | low] <title>
Where: <artefact, diagram or ADR>
Evidence: <what the pack shows>
Failure scenario: <concrete input or event, and what goes wrong>
Recommendation: <specific change and its trade-off>
Owner / decision needed: <who>
```

## 13. README for docs/architecture

Sections: purpose, baseline (commit hash and date), how to read (order of files), artefact status table (artefact, scope, last updated, confidence), top five risks, decisions needing Authority input, change log, how to re-run `/analyse`.
