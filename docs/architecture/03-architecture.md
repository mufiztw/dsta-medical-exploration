# 03. Architecture views

**Baseline:** `fbf111c`, 2026-12-02. All views are **Hypothesis** unless marked Fact. Diagram syntax was **not machine-validated** (no Mermaid CLI); each block was re-read for syntax.
Colour legend used throughout: teal = built by us; orange = Authority or Synapxe provided; grey = external; blue = data store; purple = queue or bus.

## 1. System context (C4 level 1)

```mermaid
flowchart TB
  classDef person fill:#e8f1fb,stroke:#2b6cb0,color:#1a365d
  classDef ours fill:#e6fffa,stroke:#2c7a7b,color:#234e52
  classDef auth fill:#fffaf0,stroke:#c05621,color:#7b341e
  classDef ext fill:#f7fafc,stroke:#718096,color:#2d3748

  mo["SAF medical practitioner"]:::person
  appr["Higher approving authority"]:::person
  serv["Serviceman"]:::person
  admin["Administrators"]:::person
  analyst["Analyst"]:::person

  subgraph P4["PACES 4 systems on MCC"]
    msi["MSI"]:::ours
    lwbs["LWBS"]:::ours
    mds["Medical Datastore and Integration Component"]:::ours
    ana["Medical Analytics"]:::ours
    mig["Migration pipeline (temporary)"]:::ours
  end

  ngemr["NGEMR (Epic), Synapxe"]:::auth
  paces3["PACES 3 (incumbent)"]:::ext
  osit["OSIT systems (16)"]:::ext
  onens["OneNS"]:::ext
  hx["HEALIX and EPIC Cogito"]:::auth
  ad["Active Directory"]:::auth
  plat["MCC Common Services, central logging, AFE monitoring"]:::auth

  mo -->|"context switch, record outcomes"| msi
  appr -->|"endorse or waive"| msi
  mo -->|"read records during outage"| lwbs
  serv -->|"views own MSI data"| onens
  admin --> msi
  admin --> lwbs
  analyst --> ana
  msi <-->|"FHIRcast, FHIR API"| ngemr
  ngemr -->|"files and APIs"| mds
  msi -->|"records (file transfer)"| mds
  mds --> lwbs
  mds --> ana
  mds <-->|"API, SFTP, hourly batch via DMZ"| osit
  mds -->|"selected MSI data (API)"| onens
  paces3 -->|"encrypted flat files"| mig
  mig --> mds
  lwbs -->|"SSO"| ad
  ana -.->|"workload split"| hx
  msi -.-> plat
  lwbs -.-> plat
  mds -.-> plat
```

**Sources:** `MSI-A1-3.4`, `MDS-A3-2.3`, `LWBS-A2-2.1`, `ANA-A4-1.2`, `MIG-A7-1.2`, `SHR-C-2.2.4`. **Status:** Fact for the systems and flows; Hypothesis for the migration pipeline placement.

## 2. Container views (C4 level 2)

### 2.1 MSI

```mermaid
flowchart LR
  classDef svc fill:#e6fffa,stroke:#2c7a7b
  classDef store fill:#ebf8ff,stroke:#2b6cb0
  classDef bus fill:#faf5ff,stroke:#6b46c1
  classDef ext fill:#fffaf0,stroke:#c05621

  shell["Micro-frontend shell, SPA"]:::svc
  ctx["patient-context-service"]:::svc
  core["msi-core: forms, records, outcomes, approvals, CDS port"]:::svc
  plist["patient-list-service"]:::svc
  access["access-admin-service"]:::svc
  edge["msi-integration-edge"]:::svc
  audit["audit-service"]:::svc

  coredb[("msi-core database")]:::store
  listdb[("patient-list database")]:::store
  accdb[("access database")]:::store
  auddb[("append-only audit store")]:::store
  bus{{"event bus"}}:::bus

  epic["Epic Hyperdrive, Hub, Interconnect"]:::ext
  ngemr["NGEMR via landing zone"]:::ext
  mds["Medical Datastore"]:::ext
  onens["OneNS"]:::ext
  scan["Secure File Scanning tool"]:::ext

  shell --> ctx
  shell --> core
  shell --> plist
  shell --> access
  ctx <--> epic
  core --> coredb
  plist --> listdb
  access --> accdb
  core -->|"outbox events"| bus
  plist -->|"outbox events"| bus
  access -->|"outbox events"| bus
  bus --> edge
  bus --> audit
  bus -->|"outcome facts"| plist
  audit --> auddb
  edge --> ngemr
  edge --> mds
  edge --> onens
  plist --> scan
  access -->|"user pool"| ngemr
```

**Sources:** `MSI-A1-3.4.2`, `MSI-T3-13`, `MSI-T3-19`, `MSI-T3-31`, `MSI-T3-36`. **Decisions:** ADR-0001 to 0010, 0018. **Status:** Hypothesis.
**Disproved if:** the Authority's Epic access forces all Epic calls through a shared gateway outside MCC (collapse M1 and M6 into it), or Phase 1 shows approvals change independently of outcomes.

### 2.2 Medical Datastore and Integration Component

```mermaid
flowchart LR
  classDef svc fill:#e6fffa,stroke:#2c7a7b
  classDef store fill:#ebf8ff,stroke:#2b6cb0
  classDef bus fill:#faf5ff,stroke:#6b46c1
  classDef ext fill:#fffaf0,stroke:#c05621

  ngemr["NGEMR producer"]:::ext
  msi["MSI exporter"]:::ext
  osit["OSIT systems"]:::ext
  dmz["DMZ hourly window"]:::ext
  cfg[("interface registry and metadata")]:::store

  ing["ic-ingestion: receive, name check, decrypt, scan, validate"]:::svc
  route["ic-routing: copy, transform if MSI, queue"]:::svc
  del["ic-delivery: encrypt, send, acknowledge"]:::svc
  ops["ic-ops: job status, dashboards, alerts"]:::svc
  raw[("raw zone: immutable copy, unstructured as is")]:::store
  cur[("curated zone: longitudinal model")]:::store
  api["mds-api: versioned serving views"]:::svc
  cat["mds-catalogue and lineage emitter"]:::svc
  q{{"delivery queue"}}:::bus

  ngemr -->|"API or SFTP"| ing
  msi -->|"file transfer"| ing
  ing --> raw
  ing --> route
  route --> cur
  route --> q
  q --> del
  del --> dmz
  dmz --> osit
  osit -->|"files via DMZ"| ing
  cfg --> ing
  cfg --> route
  cfg --> del
  ing --> ops
  del --> ops
  cur --> api
  cur --> cat
```

**Sources:** `MDS-A3-1`, `MDS-A3-2.3`, `MDS-A3-2.4`, Q139, Q140. **Decisions:** ADR-0011, 0012. **Status:** Hypothesis.
**Disproved if:** the Authority mandates a commercial integration platform on the MCC whitelist, or OQ-MDS-05 shows unstructured data may not cross the DMZ at all.

### 2.3 LWBS

```mermaid
flowchart LR
  classDef svc fill:#e6fffa,stroke:#2c7a7b
  classDef store fill:#ebf8ff,stroke:#2b6cb0
  classDef ext fill:#fffaf0,stroke:#c05621

  web["lwbs-web, SPA"]:::svc
  api["lwbs-api: search, banner, modules, print, sync status, admin"]:::svc
  adb[("lwbs database: accounts, groups, audit")]:::store
  mdsapi["mds-api serving views"]:::ext
  ad["Active Directory"]:::ext
  logs["central logging"]:::ext

  web --> api
  api --> adb
  api -->|"read only, versioned"| mdsapi
  api -->|"SSO and validity check"| ad
  api -.-> logs
```

**Sources:** `LWBS-A2-2.1`, `LWBS-A2-2.2.1`. **Decisions:** ADR-0013, 0014. **Status:** Hypothesis. The simplest design: **one service** (lwbs-api) with internal modules, since the system is read-only plus a small admin surface at 325 concurrent users.

### 2.4 Medical Analytics

```mermaid
flowchart LR
  classDef svc fill:#e6fffa,stroke:#2c7a7b
  classDef store fill:#ebf8ff,stroke:#2b6cb0
  classDef ext fill:#fffaf0,stroke:#c05621

  mds["mds-api serving views"]:::ext
  pipe["ana-pipelines: ingest, transform, quality"]:::svc
  wh[("ana-warehouse")]:::store
  sem["semantic layer and dataset catalogue"]:::svc
  bi["BI and dashboard tool from MCC whitelist"]:::svc
  gov["ana-governance: access requests, time-bound grants"]:::svc
  self["self-service exploration (AI, in MCC)"]:::svc
  hx["HEALIX"]:::ext

  mds --> pipe
  pipe --> wh
  wh --> sem
  sem --> bi
  sem --> self
  gov -->|"entitlements"| sem
  hx -.->|"non-military use cases"| bi
```

**Sources:** `ANA-A4-1.2`, `ANA-A4-3`, `ANA-A4-4`. **Decisions:** ADR-0015, 0016. **Status:** Hypothesis; blocked by OQ-ANA-01 and OQ-ANA-03.

### 2.5 Migration pipeline

```mermaid
flowchart LR
  classDef svc fill:#e6fffa,stroke:#2c7a7b
  classDef store fill:#ebf8ff,stroke:#2b6cb0
  classDef ext fill:#fffaf0,stroke:#c05621

  p3["PACES 3 team: encrypted flat files"]:::ext
  stg[("isolated staging zone")]:::store
  dec["decrypt with Authority"]:::svc
  conv["convert and transform: versioned mapping rules"]:::svc
  trial[("trial schema")]:::store
  rec["reconciliation: counts, checksums, samples"]:::svc
  mds[("Medical Datastore")]:::ext
  rep["reports: logs, validation, UAT"]:::svc

  p3 --> stg
  stg --> dec
  dec --> conv
  conv --> trial
  trial --> rec
  rec --> rep
  rec -->|"accepted batch"| mds
```

**Sources:** `MIG-A7-3.4`, `MIG-A7-3.5`, `MIG-A7-3.6`. **Decision:** ADR-0017. **Status:** Hypothesis. Staging is production-class data (Q201).

## 3. Component views (C4 level 3), the four riskiest containers

### 3.1 patient-context-service (Epic ACL)

```mermaid
flowchart TB
  classDef comp fill:#e6fffa,stroke:#2c7a7b
  classDef ext fill:#fffaf0,stroke:#c05621

  launch["launch handler: SMART on FHIR launch"]:::comp
  auth["token manager: Interconnect OAuth 2.0"]:::comp
  ctxapi["context API: current patient per session"]:::comp
  fhir["FHIR client: query patient data, status update"]:::comp
  health["session health: heartbeat, stale state"]:::comp
  map["mapper: Epic model to MSI patient reference"]:::comp
  ic["Epic Interconnect"]:::ext
  client["shell FHIRcast subscriber via Hub"]:::ext

  client -->|"OpenPatient event"| ctxapi
  launch --> auth
  auth --> ic
  ctxapi --> fhir
  fhir --> ic
  fhir --> map
  health --> ctxapi
```

Responsibility: **nothing Epic-specific leaks past this boundary**. Outputs a minimal `PatientContext { patient_ref, encounter_ref, session_id, state }`. **Sources:** `MSI-A1-3.4.2.3`, `MSI-A1-3.4.2.4`. **Decision:** ADR-0002.

### 3.2 msi-core internals

```mermaid
flowchart TB
  classDef comp fill:#e6fffa,stroke:#2c7a7b
  classDef store fill:#ebf8ff,stroke:#2b6cb0

  api["REST API: forms, records, outcomes, approvals"]:::comp
  forms["forms module: definitions, versions, validation"]:::comp
  rec["records module: drafts, submissions, history"]:::comp
  lease["lease manager: single editor"]:::comp
  out["outcome module: state machine"]:::comp
  appr["approval module: routing rules, steps, timers"]:::comp
  cdsport["CDS port: versioned rule bundle"]:::comp
  outbox["outbox writer"]:::comp
  db[("msi-core database")]:::store

  api --> forms
  api --> rec
  api --> lease
  rec --> out
  out --> cdsport
  out --> appr
  appr --> out
  rec --> db
  out --> db
  appr --> db
  lease --> db
  out --> outbox
  appr --> outbox
  outbox --> db
```

Module boundaries are enforced by package and dependency rules checked in CI (fitness function). **Extraction triggers:** CDS module extracts when rule delivery cadence or CPU isolation demands it; approval module extracts only if routing becomes a cross-system capability. **Sources:** `MSI-T3-8` to `MSI-T3-23`. **Decisions:** ADR-0004 to 0007.

### 3.3 Integration pipeline (ic-ingestion and ic-routing)

```mermaid
flowchart TB
  classDef comp fill:#e6fffa,stroke:#2c7a7b
  classDef store fill:#ebf8ff,stroke:#2b6cb0

  rcv["receiver: SFTP and API endpoints"]:::comp
  nm["name and format validator: under 50 chars, pattern, fixed or XML"]:::comp
  dec["decryptor"]:::comp
  scan["scan gateway: Secure File Scanning"]:::comp
  val["structure validator: fixed fields, atomic types, no scripts"]:::comp
  store["raw store writer and manifest"]:::comp
  xf["transformer: MSI data only"]:::comp
  rt["router: destination from interface registry"]:::comp
  err["error file writer and reprocess queue"]:::comp
  reg[("interface registry")]:::store

  rcv --> nm
  nm --> dec
  dec --> scan
  scan --> val
  val --> store
  store --> xf
  store --> rt
  xf --> rt
  nm -.-> err
  scan -.-> err
  val -.-> err
  reg --> nm
  reg --> rt
```

One generic pipeline configured per interface by the registry (ADR-0012), instead of 200 hand-built flows. **Sources:** `MDS-A3-2.4.2`, `MDS-A3-2.3.5`, `SHR-FA4-4.10`.

### 3.4 Approval workflow (inside msi-core)

Covered by the state diagram in `07-state-models.md` (S2) and flow F2 and F3 in `05-sequences.md`. Routing rules are configuration, not code (A-06).

## 4. Integration view

| ID | Interface | From to | Protocol | Sync or async | Network zone | Owner | Class | Source | Status |
|---|---|---|---|---|---|---|---|---|---|
| I-01 | Context sync | Epic Hub to MSI client to patient-context-service | FHIRcast over WebSocket (Epic Subspace) | Async | Citrix client to MCC | Synapxe, us | RESTRICTED | `MSI-A1-3.4.2.1` | Fact |
| I-02 | Sign-in and data query | patient-context-service to Epic Interconnect | OAuth 2.0, FHIR API | Sync | MCC via landing zone | Synapxe | RESTRICTED | `MSI-A1-3.4.2.3` | Fact |
| I-03 | Read receipt and status update | msi-integration-edge to NGEMR | FHIR API | Async via outbox | MCC to MOH Intranet | Synapxe spec | RESTRICTED | `MSI-A1-3.4.1.1` | Fact; schema open (Q101) |
| I-04 | Patient List transfer | msi-integration-edge to NGEMR | Transport TBD (API, SFTP or EAI) | Async | MCC to MOH Intranet | Authority | RESTRICTED (identifiers only) | `MSI-T3-36`, Q106 | Open |
| I-05 | MSI to Datastore | msi-integration-edge to ic-ingestion | File transfer, Authority standards (e.g. HL7) | Async batch | Within MCC | Us, Authority | RESTRICTED | `MSI-A1-3.4.1.1` | Fact |
| I-06 | NGEMR to Datastore | NGEMR to ic-ingestion | API and SFTP (no FHIR) | Batch and API | MCC | Synapxe | RESTRICTED | Q131, Q141 | Fact; mechanics open |
| I-07 | OSIT exchange (MCC side, 7 systems) | ic-delivery and ic-ingestion to OSIT | API or flat file | Batch or API | MCC | Authority | RESTRICTED | `MDS-A3-2.3.9`, Q132 | Fact |
| I-08 | OSIT exchange (MINDEF Internal Network, 9 systems) | ic-delivery and ic-ingestion to OSIT via DMZ | Hourly structured text files; API possible | Batch | DMZ | Authority | RESTRICTED | `MDS-A3-2.4.2` | Fact |
| I-09 | OneNS data | mds-api or msi edge to OneNS | API, backend only, no SSO | Sync | Within MCC | Us, OneNS team | RESTRICTED | tender brief item 1, Q114 | Fact |
| I-10 | LWBS reads | lwbs-api to mds-api | REST, read only | Sync | Within MCC | Us | RESTRICTED | tender brief item 2 | Hypothesis (OQ-LWBS-02) |
| I-11 | LWBS sign-in | lwbs-api to Active Directory | SSO | Sync | Authority | Authority | n/a | `LWBS-A2-2.2.1-5` | Fact |
| I-12 | Analytics ingestion | mds-api to ana-pipelines | Batch extract | Async batch | Within MCC | Us | RESTRICTED | `ANA-A4-1.2` | Hypothesis |
| I-13 | Logs and audit | Services to central logging and AFE monitoring | Forwarder | Async | MCC to Authority | Authority | RESTRICTED | `SHR-FA7-6.6`, `SHR-FA7-10.1` | Fact; format open |
| I-14 | Migration extract | PACES 3 team to staging | Encrypted pipe-delimited flat files | Batch | Controlled zone | Incumbent | RESTRICTED | Q182, Q184 | Fact |
| I-15 | User pool | access-admin-service to NGEMR user pool | Federation or interface (TBD) | Async | MCC | Synapxe | n/a | `MSI-A2.4-2`, `MSI-A2.4-3` | Open (Q103) |
| I-16 | Ad-hoc enterprise services | All to Common Services (ITSM, secrets, PIM) | Per service | Mixed | MCC | MCC team | n/a | Q169 | Fact |
| I-17 | SIMAT to SIDS (Service Injury Digital Services) | msi-integration-edge to SIDS | Not specified | Async (assumed) | Not specified | Authority | RESTRICTED | `MSI-T4-7`, `MSI-ST-44` | **Required, not specified** (R-27) |

**DMZ constraints (Fact, `MDS-A3-2.4.2`):** hourly window; structured, system-generated text (fixed format or XML); name under 50 characters with a fixed pattern and no wildcards; no scripts; only non-binary atomic types; non-text files need security vetting.

## 5. Decision-to-diagram table

| Element | Diagram | ADR | Requirement IDs | Status |
|---|---|---|---|---|
| Service granularity | 2.1 to 2.5 | ADR-0001 | `SHR-C-4.3-2` | Proposed |
| patient-context-service (Epic ACL) | 2.1, 3.1 | ADR-0002 | `MSI-A1-3.4.2` | Proposed (blocked) |
| Outbox and read receipt | 2.1, 3.2 | ADR-0003 | `MSI-T3-13`, `MSI-T3-16` | Proposed (blocked) |
| CDS port and rule bundles | 3.2 | ADR-0004 | Q96, Q120 | Proposed (blocked) |
| Schema-driven forms | 3.2 | ADR-0005 | `MSI-T3-12` | Proposed (blocked) |
| Edit lease | 3.2 | ADR-0006 | `MSI-T3-15`, `MSI-T3-39` | Proposed |
| Approval state machine | 3.2 | ADR-0007 | `MSI-T3-19` to `23` | Proposed |
| Audit service | 2.1 | ADR-0008 | `SHR-FA7-6.6` | Proposed |
| Patient List pipeline | 2.1 | ADR-0009 | `MSI-T3-31` to `37` | Proposed (blocked) |
| MSI to Datastore feed | 2.1, 2.2 | ADR-0010 | `MSI-A1-3.4.1.1` | Proposed |
| Datastore zones | 2.2 | ADR-0011 | `MDS-A3-2.2` | Proposed (blocked) |
| Generic pipeline | 2.2, 3.3 | ADR-0012 | `MDS-A3-2.3`, Q128 | Proposed |
| LWBS read path | 2.3 | ADR-0013 | `LWBS-A2-2.1` | Proposed (blocked) |
| LWBS backup and recovery | 2.3 | ADR-0014 | Q142 | Proposed |
| Analytics placement | 2.4 | ADR-0015 | `ANA-A4-1.2` | Proposed (blocked) |
| AI in MCC | 2.4 | ADR-0016 | Q64, Q65, Q67 | Proposed (blocked) |
| Migration pipeline | 2.5 | ADR-0017 | `MIG-A7-3` | Proposed (blocked) |
| Identity and access review | 2.1, 2.3 | ADR-0018 | `SHR-FA7-6.3` | Proposed (blocked) |
| Sensitive data protection | all | ADR-0019 | Q44, `SHR-FA4-4.4` | Proposed (blocked) |
| MCC delivery platform | 04 | ADR-0020 | `SHR-C-4.3-4` | Proposed |
| Micro-frontends | 2.1, 2.3 | ADR-0021 | `SHR-C-4.3-2` | Proposed |
| Observability | all | ADR-0022 | `SHR-FA7-6.6`, `SHR-FA7-10.1` | Proposed (blocked) |
| Capacity | 01 | ADR-0023 | Q112 | Proposed |
| Test strategy | all | ADR-0024 | Q177, Q178 | Proposed (blocked) |
