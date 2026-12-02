# 02. Domain and context map

**Baseline:** `fbf111c`, 2026-12-02. All bounded contexts are **Hypothesis**: the RFQ says only the backlog approved after Phase 1 workshops is binding, and CDS rules, form customisation and account provisioning are still undefined. Validate with event storming and the Authority.
**Method:** boundaries, cohesion and coupling per `microservice-boundaries-coupling-cohesion`.

## 1. Event-storm summary

### MSI
| Actors | Commands | Domain events | Policies |
|---|---|---|---|
| Medical officer, medic, higher approving authority, board chair, endorser 1 and 2, admin, Patient List owner | OpenPatientContext, StartForm, SaveDraft, SubmitOutcome, SubmitForWaiver, EndorseOutcome, WaiveOutcome, RejectOutcome, CreatePatientList, MergeLists, SubmitPatientList, GrantListEdit, ReviewAccount | PatientContextChanged, DraftSaved, OutcomeProposed, OutcomeSubmitted, ApprovalRequested, OutcomeEndorsed, OutcomeRejected, OutcomeWaived, ReadReceiptSent, PatientListSubmitted, PatientListTransferred, PatientListTransferFailed, AccountSuspended | Draft never emits a receipt (`MSI-T3-16`); submitted entries are immutable unless the Authority allows (`MSI-T3-17`); one editor at a time (`MSI-T3-15`); route to approver by FFI type and unit or vocation (`MSI-T4-2`); rejected PES loops to endorsers 1 and 2 until endorsed (`MSI-T4-4`) |

### Medical Datastore and Integration Component
| Actors | Commands | Domain events | Policies |
|---|---|---|---|
| NGEMR (producer), OSIT systems, MSI, interface operator, data steward | ReceiveFile, ValidateFile, StoreCopy, ForwardFile, RegisterInterface, PublishMetadata | FileReceived, FileRejected, FileStored, FileForwarded, DeliveryFailed, LineageRecorded, CatalogueUpdated | Producer shapes the file, component copies and forwards as is (Q139); hourly DMZ window (`MDS-A3-2.4.2`); only MSI data is reshaped for an OSIT target |

### LWBS
| Actors | Commands | Domain events | Policies |
|---|---|---|---|
| Medical officer, medic, LWBS admin | SearchPatient, OpenRecord, FilterAndSort, PrintDocument, ManageUserGroup | RecordViewed, StaleDataWarningRaised, AccountExpired | Show NGEMR and MSI notes on one screen (`LWBS-A2-2.2.1-9`); expire inactive accounts (`LWBS-A2-2.2.1-15`); block accounts invalid in Active Directory (`LWBS-A2-2.2.1-16`) |

### Analytics
| Actors | Commands | Domain events | Policies |
|---|---|---|---|
| Analyst, report author, data steward, approver | RunReport, ShareReport, RequestDatasetAccess, ApproveAccess, ExploreData | DatasetRefreshed, AccessGranted, AccessExpired, ReportShared | Ad-hoc, time-bound access to Sensitive-High data approved by the Authority (`ANA-A4-3.3-iv`); sensitive data ring-fenced |

### Migration
| Actors | Commands | Domain events | Policies |
|---|---|---|---|
| PACES 3 team, migration engineer, Authority reviewer | ReceiveExtract, DecryptBatch, ConvertBatch, RunTrial, Reconcile, LoadBatch, SignOff | BatchReceived, TrialCompleted, ReconciliationFailed, BatchAccepted, BatchLoaded | At least 5 conversion trials per batch and 2 loading trials; no rollback; staging in isolated zones |

## 2. Bounded contexts

Subdomain: **Core** (differentiating, build with care), **Supporting** (needed, simpler), **Generic** (commodity, reuse or buy).

| ID | Context | System | Subdomain | Responsibility (one sentence) | Owns | Deployable (initial) | Team |
|---|---|---|---|---|---|---|---|
| M1 | Patient context and launch | MSI | Supporting | Follow the patient open in NGEMR and deliver the right MSI page, protecting MSI from Epic details | Context sessions, launch requests | patient-context-service plus client subscriber in the shell | TBD |
| M2 | MSI records, outcomes and approvals | MSI | **Core** | Hold MSI data, enforce form and outcome rules, run approval workflows, emit facts | Forms, records, drafts, leases, outcomes, approvals | msi-core | TBD |
| M3 | Decision support | MSI | Core (rules supplied by Authority) | Evaluate Authority rules and return a proposed outcome with a rule version | Rule bundles, evaluations | **Module inside msi-core** behind a port (ADR-0004) | TBD |
| M4 | Patient List | MSI | Supporting | Build, share, scan and transfer lists of identifiers | Lists, entries, shares, Form ID pool, transfers | patient-list-service | TBD |
| M5 | Access and administration (MSI) | MSI | Generic | Manage accounts, roles, reviews and de-provisioning from authoritative sources | Role assignments, reviews | access-admin-service | TBD |
| M6 | Integration edge (MSI) | MSI | Supporting | Send receipts, lists and exports; expose data to OneNS; hold the only NGEMR gateway for MSI | Outbox, inbox, delivery state | msi-integration-edge | TBD |
| M7 | Audit | All | Generic | Keep append-only, tamper-evident audit records and serve retrieval | Audit events | audit-service (one per system, same pattern) | Platform |
| D1 | Ingestion and interface operations | MDS | Supporting | Receive, validate, scan and route files and API feeds; show job status | Interface definitions, job runs, manifests | ic-ingestion plus ic-ops | TBD |
| D2 | Datastore (raw, curated, serving) | MDS | **Core** | Hold harmonised longitudinal records and serve them through versioned views | Raw, curated and serving data | mds-store plus mds-api | TBD |
| D3 | Outbound delivery | MDS | Supporting | Deliver files and API calls to OSIT systems across the DMZ | Delivery queue, acknowledgements | ic-delivery | TBD |
| D4 | Catalogue and lineage | MDS | Supporting | Publish metadata and record lineage | Catalogue entries, lineage events | mds-catalogue (integrates with Authority tools) | TBD |
| L1 | Clinical read views | LWBS | Supporting | Search and present records and banner from the Datastore | Presentation models only | lwbs-api plus lwbs-web | TBD |
| L2 | LWBS administration | LWBS | Generic | Groups, accounts, rights, expiry | Accounts, groups | lwbs-admin (module in lwbs-api initially) | TBD |
| L3 | Sync status | LWBS | Supporting | Show data currency per source and warn when stale | Status views derived from manifests | module in lwbs-api | TBD |
| A1 | Analytics data platform | ANA | Core | Ingest, model and store analytical data | Warehouse, pipelines | ana-pipelines plus ana-warehouse | TBD |
| A2 | Reporting and self-service | ANA | Supporting | Dashboards, reports, data exploration | Reports, templates | BI tool from whitelist plus ana-api | TBD |
| A3 | Data governance and access | ANA | Supporting | Approval workflow, ring-fencing, access logging | Access grants, requests | ana-governance | TBD |
| G1 | Migration pipeline | MIG | Supporting (temporary) | Convert, load, reconcile PACES 3 data | Batches, mapping rules, reports | migration tool on shared pipeline framework (A-14) | TBD |

**Cohesion evidence** (change history does not exist yet; this rests on the requirements):
- **M2 is one context** because outcome, approval and read receipt change together and share invariants (an outcome is not final until its approval path ends). Splitting approvals from outcomes would force a distributed saga for a single business rule.
- **M3 is a port, not a service**, because it has a different supplier and cadence but no independent scaling need. Extraction triggers are in ADR-0004.
- **M1 is separate** because its failure mode (persistent WebSocket, reconnect, stale context) and sign-in concerns differ from the rest of MSI.
- **M4 is separate** because it has a different audience, a heavy file-scanning path, distinct sensitive-filter rules and its own scale (under 50 concurrent users).
- **M5 and M7 are generic**; keep them replaceable by platform services.

## 3. Context map

```mermaid
flowchart LR
  classDef ours fill:#e6fffa,stroke:#2c7a7b,color:#234e52
  classDef auth fill:#fffaf0,stroke:#c05621,color:#7b341e
  classDef ext fill:#f7fafc,stroke:#718096,color:#2d3748

  epic["Epic and NGEMR (Synapxe)"]:::auth
  ad["Active Directory"]:::auth
  osit["OSIT systems"]:::ext
  onens["OneNS"]:::ext
  hx["HEALIX and EPIC Cogito"]:::auth
  logs["Central logging and AFE monitoring"]:::auth

  subgraph MSI["MSI"]
    M1["M1 Patient context"]:::ours
    M2["M2 Records, outcomes, approvals"]:::ours
    M3["M3 Decision support port"]:::ours
    M4["M4 Patient List"]:::ours
    M5["M5 Access and admin"]:::ours
    M6["M6 Integration edge"]:::ours
    M7["M7 Audit"]:::ours
  end
  subgraph MDS["Datastore and Integration Component"]
    D1["D1 Ingestion and operations"]:::ours
    D2["D2 Datastore"]:::ours
    D3["D3 Outbound delivery"]:::ours
    D4["D4 Catalogue and lineage"]:::ours
  end
  subgraph LW["LWBS"]
    L1["L1 Clinical read views"]:::ours
    L2["L2 Administration"]:::ours
  end
  subgraph AN["Analytics"]
    A1["A1 Data platform"]:::ours
    A2["A2 Reporting"]:::ours
    A3["A3 Governance"]:::ours
  end
  G1["G1 Migration pipeline"]:::ours

  M1 -->|"ACL: FHIRcast, Interconnect"| epic
  M6 -->|"ACL: FHIR status and receipts"| epic
  M5 -->|"ACL: user pool"| epic
  M1 -->|"OHS: context API"| M2
  M2 -->|"port"| M3
  M2 -->|"published language: events"| M4
  M2 -->|"published language: events"| M6
  M4 -->|"commands: transfer list"| M6
  M2 -.->|"audit events"| M7
  M6 -->|"customer-supplier: file manifest"| D1
  M6 -->|"OHS: selected data API"| onens
  epic -->|"files and API"| D1
  osit <-->|"ACL per interface"| D1
  D1 --> D2
  D2 -->|"OHS: serving API"| L1
  D2 -->|"customer-supplier"| A1
  D2 -->|"OHS: selected data"| onens
  D2 --> D3
  D3 -->|"ACL per interface"| osit
  D4 -.-> D2
  L2 -->|"ACL: SSO"| ad
  A3 -->|"governs"| A2
  A1 --> A2
  A1 -.->|"workload split"| hx
  G1 -->|"ingestion contract"| D2
  M7 -.-> logs
```

**Legend:** teal = built by us; orange = Authority or Synapxe provided; grey = external. **Sources:** `MSI-A1-3.4`, `MDS-A3-2.3`, `LWBS-A2-2.1`, `ANA-A4-1.2`, `MIG-A7-1.2`. **Status:** Hypothesis.
**Disproved if:** event storming shows approvals change independently of outcomes (then split M2), or the Authority supplies Epic access only through a shared integration platform (then M1 and M6 collapse into it).

## 4. Relationship patterns used

| Relationship | Pattern | Why |
|---|---|---|
| M1, M5, M6 to Epic and NGEMR | **Anti-corruption layer** | Epic types and flows stay at the edge; MSI domain model stays clean |
| D1, D3 to each OSIT system | **Anti-corruption layer** per interface (config-driven) | 16 external formats and two networks |
| D2 to L1, OneNS | **Open host service** with versioned serving API | Several consumers, avoid shared tables |
| M2 to M4, M6 | **Published language** (domain events) | Event-fed read model and delivery without calls into M2 |
| M6 to D1 | **Customer-supplier** (manifest and format contract) | Authority standards (e.g. HL7) govern the contract |
| Authority-supplied CDS rules to M3 | **Conformist with isolation** | We cannot change the rules, so isolate and version them |
| LWBS L2 to Active Directory | **Anti-corruption layer** | SSO only; accounts validated at the source |

## 5. Coupling and call-depth check

| Flow | Longest synchronous chain | Verdict | Note |
|---|---|---|---|
| Open patient (F1) | Browser to patient-context-service to Epic Interconnect (2 hops) | OK | Epic is outside our availability measure |
| Submit outcome (F3) | Browser to msi-core (1 hop); CDS in-process; receipt async | OK | Outbox avoids a sync call to NGEMR |
| Patient List create (F5) | Browser to patient-list-service to msi read model (local) | OK | Read model fed by events (ADR-0009) |
| LWBS record view (F8) | Browser to lwbs-api to mds-api (2 hops) | Borderline | MDS becomes a hard dependency of the continuity system; see ADR-0013 and risk R-09 |
| Analytics report (F9) | Browser to BI tool to warehouse (2 hops) | OK | Warehouse separate from MDS (ADR-0015) |

**No shared databases, no cycles** in the map above. The one sensitive dependency is **D2 as a shared upstream** for LWBS, Analytics, OneNS and OSIT delivery. That is deliberate (the Datastore is the hub, `MDS-A3-1.1.1`), so the serving API must be stable, versioned and consumer-contract-tested (ADR-0013).
