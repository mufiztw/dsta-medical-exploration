# 06. Data models

**Baseline:** `fbf111c`, 2026-12-02. **Status:** **Hypothesis**, logical models only. One diagram per bounded context. Cross-context links are plain `*_ref` attributes (external reference, no foreign key). Diagram syntax was **not machine-validated**.
**Common rules (all contexts):**
- Every aggregate root carries `id` (uuid), `version` (optimistic concurrency), `created_at`, `updated_at`.
- **Patient and serviceman references are tokens** (`patient_ref`), not the national ID. The national ID is held only where the requirement needs it (Patient List transfer, NGEMR interfaces, Datastore identity) and is encrypted at field level if the Authority's risk level requires it (ADR-0019, OQ-SHR-02).
- **Classification:** all contexts hold RESTRICTED (SENSITIVE-HIGH) data unless stated.
- **Retention:** audit and logs at least 12 months (`SHR-FA7-6.6j`); other retention per Authority policy (unknown).
- **Integration tables** (`OUTBOX_MESSAGE`, `INBOX_MESSAGE`, `IDEMPOTENCY_KEY`) exist in each context that publishes or consumes messages.

## E1. MSI forms configuration (msi-core)

```mermaid
erDiagram
  FORM_DEFINITION ||--o{ FORM_VERSION : "has"
  FORM_VERSION ||--o{ FORM_FIELD : "contains"
  FORM_FIELD ||--o{ FIELD_OPTION : "offers"
  FORM_VERSION ||--o{ FORM_CHANGE_LOG : "recorded in"

  FORM_DEFINITION {
    uuid id PK
    string module_code UK
    string name
    string status
  }
  FORM_VERSION {
    uuid id PK
    uuid definition_id FK
    int version_number
    string status
    timestamp published_at
    string published_by_ref "external reference, no foreign key"
  }
  FORM_FIELD {
    uuid id PK
    uuid form_version_id FK
    string code
    string label
    string data_type
    boolean mandatory
    boolean locked "CDS or NGEMR bound, not editable by admin"
    int display_order
    json layout
  }
  FIELD_OPTION {
    uuid id PK
    uuid field_id FK
    string code
    string label
    int display_order
  }
  FORM_CHANGE_LOG {
    uuid id PK
    uuid form_version_id FK
    string change_type
    string changed_by_ref
    timestamp changed_at
    json diff
  }
```

**Owner:** msi-core. **Lifecycle:** versions are immutable once published; records point to the version used. **Rule:** locked fields (CDS or NGEMR bound) cannot be hidden or altered by admin tools (`MSI-ST-7`, `MSI-ST-8`, `MSI-ST-10`). **Sources:** `MSI-T3-11`, `MSI-T3-12`, `MSI-ST-6` to `12`.

## E2. MSI records, outcomes and approvals (msi-core)

```mermaid
erDiagram
  MSI_RECORD ||--o{ RECORD_REVISION : "history"
  MSI_RECORD ||--o| DRAFT : "current draft"
  MSI_RECORD ||--o| EDIT_LEASE : "held by"
  MSI_RECORD ||--o| OUTCOME : "produces"
  OUTCOME ||--o{ EVALUATION : "evaluated by"
  OUTCOME ||--o{ APPROVAL_REQUEST : "routed in"
  APPROVAL_REQUEST ||--o{ APPROVAL_STEP : "has"
  APPROVAL_STEP ||--o| DECISION : "results in"
  ROUTING_RULE ||--o{ APPROVAL_REQUEST : "selects approver for"

  MSI_RECORD {
    uuid id PK
    string module_code
    string patient_ref "external reference, tokenised"
    string encounter_ref "external reference"
    uuid form_version_id "same context, version used"
    string status
    int version
    timestamp created_at
    string created_by_ref
  }
  RECORD_REVISION {
    uuid id PK
    uuid record_id FK
    int revision_number
    json field_values
    string author_ref
    timestamp saved_at
    string status_at_save
  }
  DRAFT {
    uuid id PK
    uuid record_id FK
    json field_values
    int version
    timestamp saved_at
  }
  EDIT_LEASE {
    uuid id PK
    uuid record_id FK
    string owner_ref
    timestamp expires_at
    timestamp last_heartbeat
  }
  OUTCOME {
    uuid id PK
    uuid record_id FK
    string outcome_type
    string proposed_value
    string final_value
    string state
    timestamp valid_until
    int version
  }
  EVALUATION {
    uuid id PK
    uuid outcome_id FK
    string rule_version
    string input_snapshot_hash
    string proposed_value
    timestamp evaluated_at
  }
  APPROVAL_REQUEST {
    uuid id PK
    uuid outcome_id FK
    string saga_id UK
    string status
    uuid routing_rule_id FK
    timestamp created_at
  }
  APPROVAL_STEP {
    uuid id PK
    uuid request_id FK
    int sequence
    string approver_role_ref "external reference, role or group"
    string status
    timestamp due_at
  }
  DECISION {
    uuid id PK
    uuid step_id FK
    string decision
    string reason_code
    string remarks
    string decided_by_ref
    timestamp decided_at
  }
  ROUTING_RULE {
    uuid id PK
    string criteria "FFI type, unit, vocation"
    string approver_role_ref
    int version
  }
```

**Integration tables in this context:** `OUTBOX_MESSAGE` (id, aggregate type, aggregate id, event type, payload, trace id, created, sent), `INBOX_MESSAGE` (message id, handled at), `IDEMPOTENCY_KEY` (key, request hash, response, expires). Not drawn to keep the diagram readable.
**Owner:** msi-core. **Consistency:** strong inside (outcome, evaluation and approval change in one transaction); events leave through the outbox. **Immutability:** submitted revisions are never edited (`MSI-T3-17`). **Sources:** `MSI-T3-6` to `MSI-T3-9`, `MSI-T3-15` to `MSI-T3-23`, `MSI-T4-2` to `MSI-T4-6`.

## E3. Patient context (patient-context-service)

```mermaid
erDiagram
  CONTEXT_SESSION ||--o{ PATIENT_CONTEXT : "follows"
  PATIENT_CONTEXT ||--o| ENCOUNTER_SNAPSHOT : "caches"
  CONTEXT_SESSION ||--o{ LAUNCH_REQUEST : "started by"

  CONTEXT_SESSION {
    uuid id PK
    string user_ref "external reference"
    string state
    timestamp started_at
    timestamp last_seen_at
  }
  PATIENT_CONTEXT {
    uuid id PK
    uuid session_id FK
    string patient_ref "external reference, tokenised"
    string encounter_ref "external reference"
    timestamp became_current_at
  }
  ENCOUNTER_SNAPSHOT {
    uuid id PK
    uuid context_id FK
    int snapshot_version
    json ngemr_fields "only fields needed by the module"
    timestamp fetched_at
    timestamp expires_at
  }
  LAUNCH_REQUEST {
    uuid id PK
    uuid session_id FK
    string launch_token UK
    string status
    timestamp created_at
  }
```

**Owner:** patient-context-service. **Retention:** short (session life plus audit window). **Rule:** NGEMR fields are cached as a snapshot only for the fields a module needs, with a short expiry, so that Epic is not on the commit path. **Sources:** `MSI-A1-3.4.2`.

## E4. Patient List (patient-list-service)

```mermaid
erDiagram
  PATIENT_LIST ||--o{ PATIENT_LIST_ENTRY : "contains"
  PATIENT_LIST ||--o{ FILTER_DEFINITION : "built with"
  PATIENT_LIST ||--o{ LIST_SHARE : "shared via"
  PATIENT_LIST ||--o{ TRANSFER_ATTEMPT : "sent in"
  PATIENT_LIST ||--o| FILE_SCAN_RESULT : "uploaded as"
  FORM_ID_POOL ||--o| PATIENT_LIST : "assigns"

  PATIENT_LIST {
    uuid id PK
    string form_id UK
    string description
    string owner_ref "external reference"
    string status
    timestamp valid_until
    int version
  }
  PATIENT_LIST_ENTRY {
    uuid id PK
    uuid list_id FK
    string nric_token "identifier handling per ADR-0019"
    string source "filter, upload or manual"
  }
  FILTER_DEFINITION {
    uuid id PK
    uuid list_id FK
    string field_code
    json values
    boolean sensitive
  }
  LIST_SHARE {
    uuid id PK
    uuid list_id FK
    string grantee_ref
    string permission
    timestamp granted_at
  }
  TRANSFER_ATTEMPT {
    uuid id PK
    uuid list_id FK
    int attempt
    string status
    string error_code
    timestamp sent_at
    timestamp acknowledged_at
  }
  FILE_SCAN_RESULT {
    uuid id PK
    uuid list_id FK
    string file_name
    string result
    timestamp scanned_at
  }
  FORM_ID_POOL {
    string form_id PK
    string state
  }
```

**Also in this context:** a **filter read model** (`MSI_FILTER_VIEW`: patient token, unit, vocation, outcome fields) updated from msi-core events, plus the standard integration tables. **Owner:** patient-list-service. **Lifecycle:** lists are purged after the validity period (for example 1 year after last change, `MSI-T3-34`, `MSI-T3-38`). **Sources:** `MSI-T3-30` to `MSI-T3-45`.

## E5. Access and administration (access-admin-service)

```mermaid
erDiagram
  USER_ACCOUNT ||--o{ ACCESS_GRANT : "holds"
  ROLE ||--o{ ACCESS_GRANT : "granted as"
  USER_GROUP ||--o{ GROUP_MEMBER : "has"
  USER_ACCOUNT ||--o{ GROUP_MEMBER : "member of"
  ACCESS_REVIEW ||--o{ REVIEW_ITEM : "contains"
  USER_ACCOUNT ||--o{ REVIEW_ITEM : "reviewed in"
  USER_ACCOUNT ||--o{ DEPROVISION_EVENT : "ends with"

  USER_ACCOUNT {
    uuid id PK
    string source_user_ref UK "external reference to the authoritative source"
    string status
    timestamp last_login
    timestamp provisioned_at
  }
  ROLE {
    uuid id PK
    string code UK
    string description
  }
  ACCESS_GRANT {
    uuid id PK
    uuid account_id FK
    uuid role_id FK
    timestamp valid_from
    timestamp valid_until
    string granted_by_ref
  }
  USER_GROUP {
    uuid id PK
    string name
    string criteria "individual or unit, vocation, role"
  }
  GROUP_MEMBER {
    uuid id PK
    uuid group_id FK
    uuid account_id FK
  }
  ACCESS_REVIEW {
    uuid id PK
    timestamp due_at
    string reviewer_ref
    string status
  }
  REVIEW_ITEM {
    uuid id PK
    uuid review_id FK
    uuid account_id FK
    string decision
    timestamp decided_at
  }
  DEPROVISION_EVENT {
    uuid id PK
    uuid account_id FK
    string reason
    timestamp occurred_at
  }
```

**Owner:** access-admin-service (MSI) with the same shape in LWBS and Analytics governance. **Rules:** no shared account store across systems; each federates from its authoritative source (ADR-0018). **Sources:** `MSI-A2.3`, `MSI-A2.4`, `LWBS-A2-2.2.1-12` to `21`, `SHR-FA7-6.3`.

## E6. Audit (audit-service, one per system)

```mermaid
erDiagram
  AUDIT_EVENT ||--o| AUDIT_CHECKPOINT : "sealed by"

  AUDIT_EVENT {
    uuid id PK
    timestamp occurred_at
    string actor_ref "external reference"
    string actor_roles
    string action
    string target_type
    string target_ref
    json before_state
    json after_state
    string source "service and client address"
    string result
    string trace_id
    string prev_hash
    string hash
  }
  AUDIT_CHECKPOINT {
    uuid id PK
    timestamp sealed_at
    string last_event_hash
    string signature
  }
```

**Owner:** audit-service. **Rules:** append-only, no update or delete API, retention at least 12 months (`SHR-FA7-6.6j`), content answers who, what, when, where (`SHR-FA7-6.6e`). **Sources:** `SHR-FA7-6.6`.

## E7a. Medical Datastore: longitudinal record (curated zone)

```mermaid
erDiagram
  SERVICEMAN ||--o{ ENCOUNTER : "has"
  SERVICEMAN ||--o{ MILITARY_GRADE : "graded"
  SERVICEMAN ||--o{ CLINICAL_ALERT : "has"
  ENCOUNTER ||--o{ CLINICAL_ITEM : "contains"
  ENCOUNTER ||--o{ MEDICAL_CERTIFICATE : "issues"
  CLINICAL_ITEM }o--|| SOURCE_SYSTEM : "came from"

  SERVICEMAN {
    uuid id PK
    string nric_token "encrypted or tokenised per ADR-0019"
    string name
    date birth_date
    string unit
    string vocation
  }
  ENCOUNTER {
    uuid id PK
    uuid serviceman_id FK
    string source_encounter_ref
    string encounter_type
    timestamp occurred_at
    string facility
    boolean saf_attributed
  }
  CLINICAL_ITEM {
    uuid id PK
    uuid encounter_id FK
    string family "note, order, result, medication, allergy, vaccination, observation, referral, diagnosis"
    string source_item_ref
    json content
    string blob_ref "unstructured data in object storage, loaded as is"
    uuid source_system_id FK
    timestamp recorded_at
  }
  MEDICAL_CERTIFICATE {
    uuid id PK
    uuid encounter_id FK
    string nature
    date start_date
    date end_date
  }
  MILITARY_GRADE {
    uuid id PK
    uuid serviceman_id FK
    string scheme "PES or MCS"
    string value
    date valid_until
    string source_ref
  }
  CLINICAL_ALERT {
    uuid id PK
    uuid serviceman_id FK
    string alert_type
    timestamp updated_at
  }
  SOURCE_SYSTEM {
    uuid id PK
    string code UK "NGEMR, MSI, PACES3, OSIT"
    string kind
  }
```

**Owner:** mds-store. **Rules:** unstructured data is stored as is with a reference (`MDS-A3-2.2`, Q140); records are tagged to the serviceman (`MDS-A3-1.1.2b`); the model carries both PES and MCS (terminology open: see open question 11 in `requirements/medical-datastore-integration.md`, "PES/MGS" versus "MCS"). **Sources:** `MDS-A3-2.2`, `MDS-A3-2.3.6`, LWBS Attachments A2-1 and A2-2. Not every NGEMR group is drawn; `CLINICAL_ITEM.family` covers the 19 groups generically, and families may become typed tables when profiling shows structure.

## E7b. Medical Datastore: interface operations and lineage

```mermaid
erDiagram
  INTERFACE_DEFINITION ||--o{ JOB_RUN : "executes as"
  JOB_RUN ||--o{ INGEST_FILE : "handles"
  INGEST_FILE ||--|| FILE_MANIFEST : "described by"
  INGEST_FILE ||--o{ LINEAGE_EVENT : "traced by"
  CATALOGUE_ENTRY ||--o{ LINEAGE_EVENT : "documented in"

  INTERFACE_DEFINITION {
    uuid id PK
    string code UK
    string direction
    string peer_system
    string network_zone
    string file_pattern
    string format
    string schedule
    int version
  }
  JOB_RUN {
    uuid id PK
    uuid interface_id FK
    timestamp started_at
    timestamp finished_at
    string status
  }
  INGEST_FILE {
    uuid id PK
    uuid job_id FK
    string file_name
    string status
    string reject_reason
    timestamp received_at
  }
  FILE_MANIFEST {
    uuid id PK
    uuid file_id FK
    string checksum
    int record_count
    string producer
    int sequence_number
  }
  LINEAGE_EVENT {
    uuid id PK
    uuid file_id FK
    string step
    string source
    string target
    timestamp occurred_at
  }
  CATALOGUE_ENTRY {
    uuid id PK
    string dataset
    string owner
    string description
    string classification
  }
```

**Owner:** ic-ops and mds-catalogue. **Rules:** one row of `INTERFACE_DEFINITION` per interface, so adding an interface is configuration (ADR-0012). **Sources:** `MDS-A3-2.2.11`, `MDS-A3-2.2.12`, `MDS-A3-2.3.2`, `MDS-A3-2.3.3`.

## E8. LWBS (lwbs-api)

```mermaid
erDiagram
  LWBS_ACCOUNT ||--o{ GROUP_MEMBER : "member of"
  USER_GROUP ||--o{ GROUP_MEMBER : "has"
  USER_GROUP ||--o{ GROUP_RIGHT : "grants"
  LWBS_ACCOUNT ||--o{ ADMIN_ACTION_LOG : "performed by"

  LWBS_ACCOUNT {
    uuid id PK
    string source_user_ref UK "external reference to Active Directory"
    string status
    timestamp last_login
  }
  USER_GROUP {
    uuid id PK
    string name
  }
  GROUP_MEMBER {
    uuid id PK
    uuid group_id FK
    uuid account_id FK
  }
  GROUP_RIGHT {
    uuid id PK
    uuid group_id FK
    string module_code
    string function_code
  }
  ADMIN_ACTION_LOG {
    uuid id PK
    uuid account_id FK
    string action
    string target_ref
    timestamp occurred_at
  }
```

**Also in this context (derived, not stored as master data):** `PATIENT_BANNER_VIEW`, `ENCOUNTER_TIMELINE_VIEW` and `SYNC_STATUS_VIEW` (source, last sync time, state) built from the Datastore serving views and manifests. **Owner:** lwbs-api. **Rule:** LWBS stores no clinical master data. **Sources:** `LWBS-A2-2.2.1`, `LWBS-ST-24` to `26`.

## E9. Analytics (ana-governance and warehouse metadata)

```mermaid
erDiagram
  USE_CASE ||--o{ DATASET : "uses"
  USE_CASE ||--o{ REPORT : "delivers"
  REPORT ||--o{ REPORT_SHARE : "shared via"
  DATASET ||--o{ ACCESS_REQUEST : "requested for"
  ACCESS_REQUEST ||--o| ACCESS_GRANT : "results in"
  USE_CASE ||--o{ MODEL_VERSION : "scored by"

  USE_CASE {
    uuid id PK
    string name
    string status
    string approved_by_ref
  }
  DATASET {
    uuid id PK
    string name
    string classification
    boolean sensitive_high
    timestamp refreshed_at
  }
  REPORT {
    uuid id PK
    uuid use_case_id FK
    string owner_ref
    string template_ref
  }
  REPORT_SHARE {
    uuid id PK
    uuid report_id FK
    string grantee_ref
    string permission
  }
  ACCESS_REQUEST {
    uuid id PK
    uuid dataset_id FK
    string requester_ref
    string purpose
    string status
  }
  ACCESS_GRANT {
    uuid id PK
    uuid request_id FK
    string approver_ref
    timestamp valid_from
    timestamp valid_until
  }
  MODEL_VERSION {
    uuid id PK
    uuid use_case_id FK
    string version
    string status
    timestamp trained_at
  }
```

**Owner:** ana-governance. **Rule:** sensitive-high datasets are ring-fenced and access grants are time-bound and approved (`ANA-A4-3.3`). **Status:** thin because use cases are not identified (OQ-ANA-01).

## E10. Data migration (migration pipeline)

```mermaid
erDiagram
  MIGRATION_BATCH ||--o{ TRIAL_RUN : "tested by"
  MIGRATION_BATCH ||--o{ MAPPING_RULE_SET : "converted with"
  TRIAL_RUN ||--o| RECONCILIATION_REPORT : "reported in"
  RECONCILIATION_REPORT ||--o{ QUALITY_ISSUE : "records"

  MIGRATION_BATCH {
    uuid id PK
    string source_system
    string category
    string status
    int record_count_expected
    timestamp planned_for
  }
  MAPPING_RULE_SET {
    uuid id PK
    uuid batch_id FK
    string version
    json rules
    timestamp approved_at
  }
  TRIAL_RUN {
    uuid id PK
    uuid batch_id FK
    string trial_type "conversion or loading"
    int trial_number
    string status
  }
  RECONCILIATION_REPORT {
    uuid id PK
    uuid trial_id FK
    int source_count
    int target_count
    string checksum_result
    string sample_result
  }
  QUALITY_ISSUE {
    uuid id PK
    uuid report_id FK
    string category
    string severity
    string resolution
  }
```

**Owner:** migration pipeline (temporary; archive reports as deliverables). **Rule:** staging data deleted securely after acceptance. **Sources:** `MIG-A7-3.5`, `MIG-A7-3.6`, `MIG-A7-5.1`.

## Data flow and lineage across systems

```mermaid
flowchart LR
  classDef src fill:#fffaf0,stroke:#c05621
  classDef proc fill:#e6fffa,stroke:#2c7a7b
  classDef store fill:#ebf8ff,stroke:#2b6cb0
  classDef sink fill:#f7fafc,stroke:#718096

  ngemr["NGEMR"]:::src
  paces3["PACES 3 extracts"]:::src
  msi["MSI outcomes and records"]:::proc
  osit["OSIT systems"]:::sink
  ic["Integration Component"]:::proc
  mig["Migration pipeline"]:::proc
  raw[("raw zone, immutable")]:::store
  cur[("curated longitudinal model")]:::store
  srv["serving views and API"]:::proc
  lwbs["LWBS"]:::sink
  ana["Analytics warehouse"]:::sink
  onens["OneNS"]:::sink
  cat["catalogue and lineage"]:::proc

  ngemr -->|"files, API"| ic
  msi -->|"manifest file"| ic
  paces3 -->|"encrypted flat files"| mig
  mig --> raw
  ic --> raw
  raw --> cur
  cur --> srv
  srv --> lwbs
  srv --> ana
  srv --> onens
  ic -->|"forward as is, MSI reshaped"| osit
  ic -.-> cat
  cur -.-> cat
```

**Rules:** every hop emits a lineage event (source, target, step, time); manifests carry counts and checksums for reconciliation. **Sources:** `MDS-A3-2.3.2`, Q127 (the Authority's lineage tool is planned for end 2026).
