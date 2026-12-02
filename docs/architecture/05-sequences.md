# 05. Sequence diagrams

**Baseline:** `fbf111c`, 2026-12-02. All flows are **Hypothesis** built on **Fact** from the requirements (cited). Diagram syntax was **not machine-validated**; re-read for syntax.
**Conventions:** `trace id` is the W3C Trace Context carried on every call and message; `Idempotency-Key` is carried on every retryable write; every business change writes an audit event in the same transaction as the change (via the outbox); `NG` is NGEMR; `IC` is Epic Interconnect.
**Shared timing assumptions:** outcome and approval timeouts are not specified (A-08); the edit-lease period is A-11.

## F1. Open a patient in NGEMR and follow the context

```mermaid
sequenceDiagram
  autonumber
  participant MO as Medical officer
  participant HD as Hyperdrive in Citrix
  participant SH as MSI shell in browser
  participant HUB as Slingshot Hub
  participant CTX as patient-context-service
  participant IC as Epic Interconnect
  participant CORE as msi-core
  participant AUD as audit-service

  MO->>HD: Open patient chart
  HD->>SH: SMART on FHIR outgoing launch (launch context)
  SH->>CTX: Start session (trace id)
  CTX->>IC: Authenticate launch via Interconnect Auth (OAuth 2.0)
  IC-->>CTX: Access token
  SH->>HUB: Register and subscribe over WebSocket
  Note over SH,HUB: Persistent connection kept even in non-NGEMR workflows (MSI-A1-3.4.2.4)
  HUB-->>SH: OpenPatient event
  SH->>CTX: Update patient context (session id)
  CTX->>IC: Query patient data via FHIR API
  IC-->>CTX: Patient and encounter data
  CTX-->>SH: PatientContext (patient_ref, encounter_ref, snapshot version)
  SH->>CORE: Load default read-only page or form for the context
  CORE->>AUD: Audit event (record accessed)
  alt WebSocket lost
    SH-->>MO: Show inactive state and block edits (Q100)
    SH->>HUB: Reconnect with backoff and jitter
  else Context changes during an open workflow
    HUB-->>SH: OpenPatient for another patient
    SH-->>MO: Prompt to save or discard the draft (MSI-ST-3)
    SH->>CORE: Keep the draft, release the edit lease on confirm
  else No patient selected
    SH-->>MO: Landing page without patient details (Q100)
  end
```

**Sources:** `MSI-A1-3.4.2.3`, `MSI-A1-3.4.2.4`, `MSI-T3-1`, `MSI-T3-29`, Q100. **Idempotency:** launch is idempotent per launch token. **Audit:** record access written by msi-core.
**Assumptions:** the shell, not the server, holds the Hub subscription (Figure 3 shows the MSI client subscribing). **Open:** Hyperdrive version and Epic access route (OQ-MSI-01); reconnect strategy is largely defined by Synapxe and Epic (Q100).
**Failure coverage:** connection loss, concurrent context change, empty context. **Disproved if:** the Hub subscription must be server-side.

## F2. FFI outcome with waiver

```mermaid
sequenceDiagram
  autonumber
  participant MO as Medical officer
  participant SH as MSI shell
  participant CORE as msi-core
  participant CTX as patient-context-service
  participant CDS as CDS module
  participant EDGE as msi-integration-edge
  participant NG as NGEMR
  participant AP as Approving authority
  participant AUD as audit-service

  MO->>SH: Launch FFI workflow in NGEMR (context switch)
  SH->>CORE: Open FFI form for the encounter
  CORE->>CTX: Get encounter data snapshot
  alt Snapshot stale or missing
    CTX->>NG: Refresh fields via FHIR
  end
  CTX-->>CORE: Snapshot (version, fetched at)
  CORE->>CDS: Evaluate (snapshot version, rule version)
  CDS-->>CORE: Proposed FFI outcome or Pending
  alt Pending because fields are missing
    CORE-->>SH: Show Pending and list the missing fields
  else Officer agrees
    MO->>SH: Accept and save
    SH->>CORE: Submit (Idempotency-Key)
    CORE->>CORE: Outcome final, write outbox for receipt and OneNS data
  else Officer disagrees
    MO->>SH: Submit for waiver with remarks
    SH->>CORE: SubmitForWaiver (Idempotency-Key)
    CORE->>CORE: Resolve approver by FFI type, unit, vocation (A-06)
    CORE->>CORE: Create approval request with saga id and write outbox
    CORE->>EDGE: ApprovalRequested event
    EDGE->>NG: Notify approver in In-Basket
    NG-->>AP: Push notification
    AP->>NG: Open FFI encounter from the notification
    NG->>SH: Context switch into MSI
    AP->>SH: Waived or Not waived with remarks
    SH->>CORE: Decide (Idempotency-Key)
    alt Waived
      CORE->>CORE: Flip outcome (Unfit to Fit or the reverse)
    else Not waived
      CORE->>CORE: Keep the initial outcome
    end
    CORE->>EDGE: OutcomeDecided event
    EDGE->>NG: Notify submitter and send read receipt
  end
  CORE->>AUD: Audit event with before and after
  opt Approver cannot be resolved
    CORE-->>SH: Hold the request and alert the administrator
  end
  opt NGEMR notification fails
    EDGE->>EDGE: Retry with backoff then park for reconciliation
  end
```

**Note:** automated FFIs such as Command School skip clinician sign-off; the CDS result is saved as the outcome automatically (`MSI-T4-2`). **Sources:** `MSI-T4-2`, `MSI-T3-19` to `MSI-T3-23`, `MSI-ST-19` to `MSI-ST-22`.
**Idempotency:** both submit calls use `Idempotency-Key`; decisions are idempotent by approval step id. **Audit:** before and after state in the same transaction.
**Assumptions:** approver timeout and escalation (A-08); snapshot refresh before evaluation (A-07). **Open:** OQ-MSI-04 (CDS delivery), OQ-MSI-09 (receipt schema).
**Failure coverage:** missing data, unresolved approver, duplicate submission, notification failure. **Missing:** approver unavailable past timeout (shown in F3).

## F3. Medical classification with two endorsers and closed-loop read receipt

```mermaid
sequenceDiagram
  autonumber
  participant MO as Medical officer
  participant SH as MSI shell
  participant CORE as msi-core
  participant CDS as CDS module
  participant EDGE as msi-integration-edge
  participant NG as NGEMR
  participant E1 as Endorser 1
  participant E2 as Endorser 2
  participant AUD as audit-service

  MO->>NG: Score PULHEEMS or MCS domains and route scores in NGEMR
  MO->>SH: Open the linked Medical Classification note (context switch)
  MO->>SH: Enter MSI fields and save draft
  Note over CORE: Draft does not trigger a read receipt (MSI-T3-16)
  MO->>SH: Submit (Idempotency-Key)
  SH->>CORE: Submit proposed PES or MCS 2.0 inputs
  CORE->>CDS: Evaluate (rule version)
  CDS-->>CORE: Proposed disposition (rule version recorded)
  CORE->>CORE: Create approval request, step 1 for E1 then step 2 for E2 (saga id)
  CORE->>EDGE: ApprovalRequested event
  EDGE->>NG: Notify E1 in In-Basket
  E1->>SH: Review PES or disposition and decide
  alt E1 endorses
    CORE->>EDGE: ApprovalRequested for step 2
    EDGE->>NG: Notify E2
    E2->>SH: Review and decide
    alt E2 endorses
      CORE->>CORE: Outcome endorsed, write ReadReceipt in the same transaction
      CORE->>EDGE: ReadReceipt event
      EDGE->>NG: FHIR status update (read receipt)
    else E2 rejects
      CORE->>CORE: Return to proposer with reason
    end
  else E1 rejects
    CORE->>CORE: Return to proposer with reason
  end
  opt Proposer re-proposes after rejection
    MO->>SH: New proposal
    SH->>CORE: Resubmit (new version, same saga id)
    Note over CORE: Repeat steps for E1 and E2 until endorsed (MSI-T4-4)
  end
  opt Endorser does not act before the timeout
    CORE->>CORE: Escalate to the approver group and record the event
  end
  opt NGEMR unavailable when sending the receipt
    EDGE->>EDGE: Retry with backoff then park and reconcile
    Note over NG: NGEMR keeps the encounter open until the receipt arrives or a justified override is used (MSI-A1-1.2.3.4)
  end
  CORE->>AUD: Audit events for every decision and state change
```

**Sources:** `MSI-T4-4`, `MSI-T3-13`, `MSI-T3-16`, `MSI-T3-22`, `MSI-T3-23`, `MSI-A1-1.2.3.4`, `MSI-ST-29` to `MSI-ST-33`. **Idempotency:** receipt id, decision per step. **Audit:** every transition.
**Assumptions:** escalation and timeout (A-08). **Open:** receipt schema (OQ-MSI-09). **Disproved if:** routing for Medical Classification differs per vocation in a way that needs a workflow engine (ADR-0007).
**Failure coverage:** rejection loops, NGEMR outage, endorser unavailable.

## F4. Draft, single-editor lease, exit prompts

```mermaid
sequenceDiagram
  autonumber
  participant A as User A
  participant B as User B
  participant SH as MSI shell
  participant CORE as msi-core
  participant LS as Lease manager in msi-core
  participant AUD as audit-service

  A->>SH: Open the form for patient X
  SH->>CORE: Request edit
  CORE->>LS: Acquire lease (owner A, expires in about 15 minutes)
  LS-->>CORE: Granted (lease id, version)
  A->>SH: Edit fields
  SH->>CORE: Autosave draft (If-Match version)
  CORE-->>SH: Saved (new version)
  loop Every minute while the form is open
    SH->>LS: Heartbeat renews the lease
  end
  B->>SH: Open the form for patient X
  SH->>CORE: Request edit
  CORE->>LS: Acquire lease
  LS-->>CORE: Denied (held by A)
  CORE-->>SH: View only with saved entries and holder name
  A->>SH: Close with mandatory fields empty
  SH-->>A: Prompt to complete mandatory fields (MSI-T3-28)
  A->>SH: Submit
  SH->>CORE: Submit (Idempotency-Key)
  CORE->>LS: Release lease
  CORE->>AUD: Audit event (submitted)
  alt Client crashes or loses connection
    LS->>LS: Lease expires after missed heartbeats
    B->>SH: Retry edit
    CORE->>LS: Acquire lease
    LS-->>CORE: Granted to B
  else Save conflict
    SH->>CORE: Autosave with stale version
    CORE-->>SH: 409 conflict, reload latest
  else Administrator forces release
    CORE->>LS: Release by administrator
    CORE->>AUD: Audit event (forced release)
  end
  opt NGEMR fields changed since the snapshot
    CORE-->>SH: Prompt to review MSI fields (MSI-T3-18)
  end
```

**Sources:** `MSI-T3-15` to `MSI-T3-18`, `MSI-T3-28`, `MSI-ST-2`, `MSI-ST-3`. **Idempotency:** submit key; autosave by version. **Audit:** submit and forced release.
**Assumptions:** lease period and heartbeat (A-11); NGEMR change detection mechanism (A-07). **Disproved if:** clinicians routinely need to hand over a half-finished form within minutes (shorten the lease, add handover).

## F5. Patient List: upload, scan, create, merge and transfer

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant SH as MSI shell
  participant PL as patient-list-service
  participant SFS as Secure File Scanning
  participant RM as MSI filter read model
  participant EDGE as msi-integration-edge
  participant NG as NGEMR
  participant AUD as audit-service

  U->>SH: Upload nominal roll (csv, xls, xlsx, txt)
  SH->>PL: Upload file (trace id)
  PL->>SFS: Scan file
  alt Malware or integrity failure
    SFS-->>PL: Failed
    PL-->>U: Reject and notify (MSI-A1-3.4.3.2)
    PL->>AUD: Audit event (rejected upload)
  else Clean
    SFS-->>PL: Passed
    PL->>PL: Validate NRIC type only and reject unexpected elements
    PL-->>U: Parsed identifiers
    U->>SH: Add filters and merge lists
    SH->>PL: Build list
    PL->>RM: Apply filters (unit-based access check for sensitive filters)
    RM-->>PL: Matching identifiers
    U->>SH: Save then submit
    SH->>PL: Submit (Idempotency-Key, list version)
    PL->>PL: Assign Form ID from the pool, strip MSI fields
    PL->>EDGE: TransferList command (identifiers and Form ID only)
    EDGE->>NG: Send list (transport TBD)
    NG-->>EDGE: Status or error code
    EDGE-->>PL: Delivery result
    PL->>AUD: Audit (status, user, upload time, receipt time, file name)
    PL-->>U: Show transfer status
  end
  opt Sensitive filter outside the user's unit
    PL-->>U: Deny filter (MSI-T3-32)
  end
  opt Transfer error
    EDGE->>EDGE: Retry with backoff
    EDGE-->>PL: Failed with code
    PL-->>U: Show error and remediation options (MSI-T3-37)
  end
```

**Sources:** `MSI-T3-30` to `MSI-T3-45`, `MSI-A1-3.4.3`, `MSI-ST-50` to `MSI-ST-58`. **Idempotency:** per list version and Form ID. **Audit:** every scan, transfer and denial.
**Assumptions:** the filter read model is event-fed from msi-core (ADR-0009). **Open:** delivery path to NGEMR (OQ-MSI-06), accepted file formats list (Q123).

## F6. NGEMR file through the Integration Component to the Datastore and OSIT (DMZ)

```mermaid
sequenceDiagram
  autonumber
  participant NG as NGEMR producer
  participant RCV as ic-ingestion
  participant SCAN as Secure File Scanning
  participant RAW as Raw zone
  participant RT as ic-routing
  participant CUR as Curated zone
  participant DEL as ic-delivery
  participant DMZ as DMZ hourly window
  participant OS as OSIT system
  participant OPS as ic-ops

  NG->>RCV: Deliver encrypted file by SFTP or API (trace id)
  RCV->>RCV: Validate name pattern, length under 50, no wildcard
  alt Name or format invalid
    RCV->>OPS: Record rejection and write error file
    RCV-->>NG: Rejection notice
  else Valid name
    RCV->>RCV: Decrypt
    RCV->>SCAN: Scan file
    alt Threat found
      SCAN-->>RCV: Failed
      RCV->>OPS: Quarantine and alert
    else Clean
      RCV->>RCV: Validate structure (fixed fields, atomic types, no scripts)
      RCV->>RAW: Store immutable copy and manifest (file id, checksum, counts)
      RCV->>RT: FileStored event
      RT->>CUR: Load curated records (idempotent by file id)
      RT->>DEL: Queue file for the destination (as is)
      DEL->>DEL: Wait for the next hourly DMZ window
      DEL->>DMZ: Re-encrypt and send
      DMZ->>OS: Deliver
      OS-->>DEL: Acknowledge or reject
      DEL->>OPS: Update job status
    end
  end
  opt Destination rejects or window missed
    DEL->>DEL: Retry in the next window with backoff
    DEL->>OPS: Alert after the retry limit and park for reprocess
  end
  opt Reconciliation
    OPS->>OPS: Compare sender and receiver counts and checksums
  end
```

**Sources:** `MDS-A3-2.4.2`, `MDS-A3-2.3.5`, Q139, Q140, Q132, `SHR-FA4-4.10`. **Idempotency:** by file id and manifest. **Audit:** every transition recorded as job events and lineage.
**Assumptions:** raw-then-curated load; encryption and decryption only for scanning (Q139). **Open:** OQ-MDS-05 (DMZ rules versus as-is unstructured data), OQ-MDS-01 (NGEMR feed mechanics). **Disproved if:** unstructured files may not cross the DMZ, then MCC-side delivery only.

## F7. MSI records to the Datastore, then OneNS retrieval

```mermaid
sequenceDiagram
  autonumber
  participant CORE as msi-core
  participant EDGE as msi-integration-edge
  participant ING as ic-ingestion
  participant CUR as Curated zone
  participant API as mds-api
  participant ON as OneNS
  participant OPS as ic-ops

  CORE->>EDGE: OutcomeFinal event (outbox, trace id)
  EDGE->>EDGE: Batch records into a file with manifest (counts, checksum)
  EDGE->>ING: Transfer file within MCC (agreed standard, e.g. HL7)
  ING->>ING: Verify checksum and counts
  alt Mismatch
    ING->>OPS: Quarantine and alert
    ING-->>EDGE: Request resend
  else Match
    ING->>CUR: Store raw and load curated (idempotent by file id)
    ING->>OPS: Reconcile counts with MSI
  end
  ON->>API: Request selected MSI data (service credential, no SSO)
  API->>API: Authorise caller and select permitted fields
  API-->>ON: PES, FFI outcome and validity
  opt File late or missing
    OPS->>OPS: Alert when the expected manifest has not arrived
  end
  opt Reconciliation drift
    OPS->>EDGE: Request re-export of the affected range
  end
```

**Sources:** `MSI-A1-3.4.1.1`, `MSI-T3-25` to `MSI-T3-28`, tender brief item 1, Q114. **Idempotency:** file id. **Audit:** file and API access logged.
**Open:** file format, cadence, selected fields (Authority decisions); OneNS call volume not profiled (Q113).

## F8. LWBS search and record view during an NGEMR outage

```mermaid
sequenceDiagram
  autonumber
  participant U as Medical officer
  participant WEB as lwbs-web
  participant API as lwbs-api
  participant AD as Active Directory
  participant MDS as mds-api
  participant SYNC as Sync status module

  U->>WEB: Open LWBS from the desktop icon
  WEB->>AD: Single sign-on
  AD-->>WEB: Identity
  WEB->>API: Start session (trace id)
  API->>API: Check account active, not expired, valid in AD (LWBS-A2-2.2.1-15, 16)
  U->>WEB: Search by name, NRIC, date of birth or visit ID
  WEB->>API: Search
  API->>MDS: Query serving view (deadline 2 seconds)
  MDS-->>API: Matching patients with key demographics
  API-->>WEB: Results
  U->>WEB: Select a patient
  par Banner
    API->>MDS: Demographics, allergies, alerts, classification
  and Modules
    API->>MDS: Notes, results, medications, appointments, vision, dental
  end
  MDS-->>API: Data with last-updated timestamps
  API->>SYNC: Get last sync per source (NGEMR, MSI)
  SYNC-->>API: Status and age
  API-->>WEB: Banner, modules, NGEMR and MSI notes merged by date
  alt Data older than the stale threshold
    WEB-->>U: Show stale-data warning (LWBS-ST-25)
  end
  alt Datastore slow or one module fails
    API-->>WEB: Partial page with error on the failed module and retry
  else Active Directory unavailable
    WEB-->>U: Cannot sign in, show message (break-glass is an open question)
  end
  U->>WEB: Print notes or certificates
  WEB->>API: Render print view
```

**Sources:** `LWBS-A2-2.1`, `LWBS-A2-2.2.1-5` to `LWBS-A2-2.2.1-11`, `LWBS-ST-7` to `LWBS-ST-26`. **Audit:** record views by user and patient, per Authority policy.
**Assumptions:** stale threshold and deadline budget (to set). **Open:** OQ-LWBS-01 (freshness), OQ-LWBS-02 (read path), OQ-LWBS-03 (break-glass).
**Failure coverage:** Datastore slow, partial failure, AD down, stale data. **Disproved if:** the Authority needs LWBS to survive Datastore failure too (then add a LWBS-owned read replica).

## F9. Analytics ingestion and governed report access

```mermaid
sequenceDiagram
  autonumber
  participant PIPE as ana-pipelines
  participant MDS as mds-api
  participant WH as ana-warehouse
  participant AN as Analyst
  participant GOV as ana-governance
  participant APR as Authority approver
  participant BI as BI tool
  participant AUD as audit-service

  PIPE->>MDS: Extract changed data (scheduled)
  MDS-->>PIPE: Batch with manifest
  PIPE->>PIPE: Quality checks and transformations
  alt Checks fail
    PIPE->>PIPE: Mark dataset stale and alert
  else Pass
    PIPE->>WH: Load and update freshness
  end
  AN->>GOV: Request access to a Sensitive-High dataset (purpose, duration)
  GOV->>APR: Approval request
  APR-->>GOV: Approve with expiry
  GOV->>WH: Write time-bound entitlement
  GOV->>AUD: Audit event (grant)
  AN->>BI: Run report
  BI->>WH: Query with entitlement
  WH-->>BI: Rows allowed by policy
  BI->>AUD: Audit event (access)
  alt Grant expires
    GOV->>WH: Revoke entitlement
    GOV->>AUD: Audit event (revoked)
  else Access without approval
    WH-->>BI: Denied
  end
  opt Periodic review
    GOV->>AUD: Review sensitive access logs and holders (ANA-A4-3.3-v)
  end
```

**Sources:** `ANA-A4-3.1`, `ANA-A4-3.3`, `ANA-A4-4`. **Open:** OQ-ANA-03 (warehouse placement), approval workflow definition (Q166). **Missing:** AI self-service path (ADR-0016).

## F10. Data migration batch with trials

```mermaid
sequenceDiagram
  autonumber
  participant P3 as PACES 3 team
  participant STG as Isolated staging zone
  participant DEC as Decrypt step
  participant CONV as Convert and transform
  participant TR as Trial schema
  participant REC as Reconciliation
  participant AU as Authority reviewer
  participant MDS as Medical Datastore

  P3->>STG: Encrypted pipe-delimited flat files with data dictionary
  STG->>DEC: Decrypt with the Authority
  DEC->>CONV: Profile and validate against the dictionary
  loop At least 5 conversion trials per batch
    CONV->>CONV: Apply versioned mapping rules
    CONV->>TR: Load trial data
    TR->>REC: Compare counts, checksums and samples
    REC-->>AU: Reconciliation report (quantity, quality, manual sample)
    alt Report fails the acceptance criteria
      AU-->>CONV: Fix rules or data and rerun
    end
  end
  loop At least 2 loading trials at production scale
    CONV->>TR: Simulate the actual load
    TR->>REC: Reconcile
  end
  AU-->>CONV: Accept batch
  CONV->>MDS: Load batch (idempotent by batch id, checkpoints)
  MDS->>REC: Post-load reconciliation
  REC-->>AU: Validation report and UAT scenarios
  opt Load fails midway
    CONV->>MDS: Resume from the last checkpoint (forward fix, no rollback)
  end
  STG->>STG: Securely delete staged and residual data
```

**Sources:** `MIG-A7-3.4` to `MIG-A7-3.7`, `MIG-A7-4.1`, Q179 to Q201. **Idempotency:** by batch id with checkpoints. **Audit:** logs and reports are deliverables (`MIG-A7-5.1`).
**Open:** OQ-MIG-01, OQ-GEN-01 (batch count). **Assumption:** trials share infrastructure with the Integration Component pipeline (A-14).

## F11. Account provisioning, access review and de-provisioning

```mermaid
sequenceDiagram
  autonumber
  participant SRC as User pool or Active Directory
  participant ADM as access-admin-service
  participant RV as Reviewer
  participant NTF as Notification
  participant AUD as audit-service

  SRC->>ADM: User active or changed (trigger to be agreed)
  ADM->>ADM: Create or update account and role (least privilege)
  ADM->>AUD: Audit event (provisioned)
  loop Review cycle per policy
    ADM->>ADM: Generate review list (account, rights, holder, last login)
    ADM->>NTF: Alert reviewer
    RV->>ADM: Retain, suspend or delete each account
    alt Review overdue
      ADM->>ADM: Auto-suspend accounts and inform the reviewer
      ADM->>AUD: Audit event (auto-suspended)
    end
  end
  SRC->>ADM: User deactivated
  ADM->>ADM: Terminate access promptly
  ADM->>AUD: Audit event (de-provisioned)
  opt Nightly reconciliation
    ADM->>SRC: Compare accounts with the source
    ADM->>ADM: Disable accounts no longer valid at source
  end
  opt Reactivation
    RV->>ADM: Request reactivation with approval
  end
```

**Sources:** `MSI-A2.4`, `LWBS-A2-2.2.1-12` to `16`, `SHR-FA7-6.3`. **Open:** OQ-MSI-10 (trigger, SLA, inactivity period). **Disproved if:** the Authority mandates its own enterprise review tooling.

## F12. Audit and log pipeline

```mermaid
sequenceDiagram
  autonumber
  participant SVC as Service
  participant OBX as Outbox relay
  participant AUS as audit-service
  participant STO as Append-only audit store
  participant COL as Telemetry collector
  participant CL as Central logging
  participant AFE as AFE cyber monitoring
  participant INV as Investigator

  SVC->>SVC: Business change and audit event in one transaction
  SVC->>OBX: Outbox row
  OBX->>AUS: Publish audit event (idempotent by event id)
  AUS->>STO: Append with hash chain
  SVC->>COL: Structured logs and traces (trace id, correlation ids)
  Note over SVC: Event logs persisted to a text file and a database table (SHR-FA7-6.6h)
  COL->>CL: Forward logs
  CL->>AFE: Feed cyber monitoring
  INV->>CL: Request logs for an incident
  alt Up to 3 months old
    CL-->>INV: Retrieve within 1 calendar day
  else Older than 3 months
    CL-->>INV: Retrieve from archive within 5 calendar days
  end
  INV->>AUS: Request audit trail for a record
  AUS-->>INV: Events with chain verification
  opt Sink unavailable
    COL->>COL: Buffer locally and replay when restored
  end
  opt Log volume or bandwidth estimate
    SVC->>AFE: Provide volume estimate and onboard, parse, verify (SHR-FA7-10.1)
  end
```

**Sources:** `SHR-FA7-6.6`, `SHR-FA7-6.7`, `SHR-FA7-10.1`. **Open:** central logging and AFE formats (A-13). **Assumptions:** hash chain for tamper evidence is a design choice, not a stated requirement.

## F13. Severity 1 and cyber incident response

```mermaid
sequenceDiagram
  autonumber
  participant MON as Monitoring
  participant OC as On-call engineer
  participant LEAD as Our incident lead
  participant AUTH as Authority
  participant MCC as MCC team
  participant SYS as Affected system

  MON->>OC: Page on SLO burn or health alert
  OC->>LEAD: Acknowledge within 15 minutes
  LEAD->>AUTH: Propose severity and inform immediately (SHR-C-11.6.10)
  AUTH-->>LEAD: Approve or reclassify severity (11.6.8)
  LEAD->>AUTH: Initial notice within 30 minutes then hourly updates
  alt Service defect
    LEAD->>SYS: Roll back with blue/green or fail over
    SYS-->>LEAD: Recovered within 4 hours
  else MCC or common service fault
    LEAD->>MCC: Raise platform incident
    Note over LEAD,MCC: No SLA fault for MCC unavailability (Q69)
  else Cyber incident
    LEAD->>AUTH: Immediate containment within 2 hours
    AUTH-->>LEAD: Approve business continuity plan (LWBS)
    LEAD->>SYS: Interim containment within 8 calendar days
    LEAD->>SYS: Eradication within 1 month
  end
  LEAD->>AUTH: Preliminary report next working day
  LEAD->>AUTH: Post-incident review within 5 working days
```

**Sources:** `SHR-C-17.1`, `SHR-FA7-6.8`, Q23, Q52, Q69. **Open:** heightened-cyber-tension standby hours (not defined).
