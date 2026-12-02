# Seeds for /analyse

Starting points drawn from the requirements files, so the pack is consistent and nothing obvious is missed. **They are seeds, not conclusions.** Re-check each against the current requirements, drop what no longer holds, and add what you find. Every seed names where it comes from so you can verify it.

File shorthand: msi = `requirements/msi.md`, lwbs = `requirements/lwbs.md`, mds = `requirements/medical-datastore-integration.md`, ana = `requirements/medical-analytics.md`, mig = `requirements/data-migration.md`, shr = `requirements/shared-requirements.md`.

## A. Decision seeds (candidate ADRs)

Status of every one: `proposed`. "Blocked by" lists the open questions that could flip the choice.

| # | Decision | Key drivers and sources | Options to weigh | Blocked by |
|---|---|---|---|---|
| 1 | **Service granularity per system** | RFQ requires micro-frontends, microservices, DDD on REST (shr 3.1; Annex C 4.3 S/N 2). 58 MSI stories, 12 epics; small teams in co-development | Coarse bounded-context services; fine-grained services; modular monolith per system with module boundaries (check against the RFQ requirement) | Phase 1 backlog sign-off |
| 2 | **Epic and NGEMR integration edge (anti-corruption layer)** | FHIRcast context sync, FHIR API, Interconnect OAuth 2.0, persistent WebSocket, interrupted workflow handling (msi 7.2) | Dedicated adapter service; adapter module inside the MSI core; browser-side client only | Epic access route; Hyperdrive version; read-receipt spec (Q99, Q101, Q102) |
| 3 | **Closed-loop read receipt and status messaging** | NGEMR cannot close an encounter without the receipt; drafts must not trigger one (msi 1, 4 items 13, 16) | Transactional outbox plus relay; direct synchronous call after commit; scheduled sweeper | Receipt schema (Q101) |
| 4 | **Decision-support (CDS) rule hosting and versioning** | Authority provides algorithms by end Feb 2027, may change (Q96, Q108, Q120); outcomes must be reproducible | Externalised rules engine with versioned rule sets; compiled-in rules; separate CDS service with versioned API | Algorithm format and delivery date |
| 5 | **Form model and customisation without code changes** | msi 4 item 12; stories 6 to 12 (Form Customisation epic); Q97, Q124, Q222 non-tech-savvy admins | Schema-driven forms (metadata store plus renderer); low-code builder; code-defined forms with config overrides | Form customisation scope (Q97, Q124) |
| 6 | **Concurrency control: single editor** | One editor per patient MSI entry and per Patient List (msi 4 items 15, 39) | Lease with expiry and admin release; optimistic locking only; pessimistic DB lock | None, but define timeouts |
| 7 | **Approval and routing workflow** | Endorsement, waiver, appeal, push notification via NGEMR In-Basket, route back (msi 4 items 19 to 23; modules 2 to 6) | Orchestrated state machine in an approvals service; choreography via events; BPM engine | Routing criteria definition |
| 8 | **Audit and logging architecture** | Audit "who, what, when, where"; logs 12 months or more, text file plus DB table, central logging, retrieval 1 or 5 days; AFE cyber monitoring (shr Appendix B 7.6.6, 7.6.7, 7.10) | Append-only audit store separate from app logs; audit via event stream; logs only | AFE onboarding lead time |
| 9 | **Patient List pipeline and transfer** | NRIC-only payload, malware scan, audit trail, status feedback, not real-time (msi 4 items 31 to 37, 7.3) | Pluggable transport adapter (direct API, SFTP, EAI); single fixed transport | Delivery path (Q106) |
| 10 | **MSI to Medical Datastore feed** | File transfer within MCC, Authority standards (e.g. HL7), reconciliation (msi 7.1) | Event-driven export via outbox then file writer; scheduled batch export; direct DB replication (violates ownership) | File format and cadence |
| 11 | **Medical Datastore data architecture** | Unified longitudinal record, harmonise sources, lineage, unstructured as is, catalogue and metadata (mds 1, 4.3) | Layered raw/curated model; single canonical schema; lakehouse approach | Warehouse merge vs separate (Q147); lineage tool (Q127) |
| 12 | **Integration Component pipeline pattern** | About 200 interfaces, 6,000 UoW, per-direction; producer formats file, component copies and forwards as is; DMZ hourly batch rules (mds 3, 4.5, 6) | Metadata-driven generic pipeline with per-interface config; hand-coded pipeline per interface; commercial integration platform | Per-OSIT interface counts (OQ); two-way share |
| 13 | **LWBS read path and independence** | Reads from Medical Datastore, via Integration Component or direct; sync status and stale warnings; NGEMR may be down (lwbs 1, 5, 7) | Read directly from MDS; read via Integration Component; LWBS keeps its own read store replicated from MDS | Data freshness target; continuity design (OQ-LWBS) |
| 14 | **LWBS backup and recovery** | MCC has no central managed backup; use AWS managed database native features; RTO 4h, RPO 15 min (lwbs 5; shr 4) | Native snapshots plus PITR; cross-region copy (check residency); custom export | RTO/RPO per dataset not fully given |
| 15 | **Analytics platform placement** | Military-sensitive analytics on MCC; others on EPIC Cogito or HEALIX; data warehouse merge or separate (ana 1, 2, 5) | Warehouse inside the Datastore platform; separate analytics platform on MCC; extend HEALIX | HEALIX scope (Q158); AI/ML needs (Q159, Q165) |
| 16 | **AI/ML and decision-support tooling inside MCC** | Sensitive data stays in Singapore; Bedrock available in MCC (Q65); tools outside MCC see only OFFICIAL (CLOSED) (Q55, Q67) | Bedrock in MCC; self-hosted model in MCC; no AI beyond rules | Use cases not identified |
| 17 | **Data migration cut-over strategy** | New datastore, no rollback; at least 5 conversion trials per batch, 2 loading trials; reconciliation (mig 2, 6) | Big bang; phased by system or year; delta load with parallel run | Extract timeline (Q195); trial scale |
| 18 | **Identity, provisioning and access review** | SAF users from NGEMR user pool; AD SSO for LWBS; RBAC; review, auto-suspend, de-provisioning (msi 5; lwbs 3; shr Appendix B 7.6.3) | Federate from NGEMR/AD only; local account store with sync; hybrid | Provisioning trigger and SLA (Q103) |
| 19 | **Sensitive data protection** | RESTRICTED (SENSITIVE-HIGH); NRIC used with masking where needed; encryption at rest; risk-level-driven measures (shr 3.2; Appendix A 4.4) | Tokenise identifiers at ingest; field-level encryption; masking at the view layer only | Data security risk level not given |
| 20 | **MCC delivery platform: IaC, CI/CD, tooling** | IaC with blue/green, same config across envs; whitelisted tools; no existing GitLab; no e2e or visual test tool in whitelist (shr 2, 3.1, 10) | Whitelisted stack only; add approved tools (our cost); own CI/CD with extra line item | Tool approval lead time (OQ) |
| 21 | **Front-end architecture** | Micro-frontends, SPA, no iframes, Edge and HP Sure Click, 1920 x 1080, no internet hyperlinks, consume Authority resources via APIs (shr 3.1, 10.5) | Module federation shell; web components; single SPA with lazy modules | Design system choice |
| 22 | **Observability stack on MCC** | Trace across Citrix, Epic and MCC; central logging; AFE; MCC ITSM; whitelisted tools (shr Appendix B; 10) | MCC common services only; OpenTelemetry with whitelisted backend; add tools | Which APM and logging tools are whitelisted (Appendix A5) |
| 23 | **Capacity and performance assumptions** | 600 concurrent (MSI), 325 (LWBS), no RPS profile (msi 6.2; lwbs 6) | Derive from think-time model with burst factor; wait for data; over-provision | RPS never profiled |
| 24 | **Test strategy and data** | QA/SIT integration scope; synthetic or anonymised data; production data in non-production needs approval; contract tests with NGEMR and OSIT mocks (shr 10, 7.4.4) | Contract tests plus thin E2E; full E2E with NGEMR sandbox | NGEMR test environment date (Q59) |

Add any further decisions you find (e.g. notification delivery, multi-site user context, error budget policy).

## B. Key flow seeds (sequence diagrams)

| # | Flow | Source | Failure paths to show |
|---|---|---|---|
| F1 | Open a patient in NGEMR, context switch, MSI loads the right page | msi 3, 7.2 | WebSocket lost, stale context, NGEMR inactive, no patient (landing page), interrupted workflow on `OpenPatient` |
| F2 | FFI outcome with waiver and Authority-defined approver | msi 2 (FFI), 4 items 19 to 23 | Missing data (Pending), waiver rejected, approver unavailable, duplicate submit, notification failure |
| F3 | Medical classification with two endorsers and closed-loop read receipt | msi 2 (module 4), 3 | Endorser rejects and re-proposes loop, receipt send fails, NGEMR down, MSI downtime override |
| F4 | Draft, single editor lease, exit prompts, edit-on-NGEMR-change prompt | msi 4 items 15 to 18, 28 | Lease expiry, crashed client, concurrent open |
| F5 | Patient List: upload nominal roll, scan, create, merge, export to NGEMR, status | msi 4 items 30 to 45, 7.3 | Malware found, non-NRIC data, transfer rejected, retry, NGEMR error code |
| F6 | NGEMR file to Integration Component to Medical Datastore copy then forward to OSIT across the DMZ (hourly batch) | mds 3, 4.5 | Bad file format, name violates rule, DMZ window missed, partial processing, error file and reprocess |
| F7 | MSI records to Medical Datastore file transfer, then OneNS API retrieval | msi 7.1; mds 3 | Late file, checksum mismatch, reconciliation drift |
| F8 | LWBS search and record view during an NGEMR outage, with sync status warning | lwbs 2, Appendix A stories 24 to 26 | MDS slow or down, stale data warning, AD sign-in failure |
| F9 | Analytics ingestion from the Datastore and report run with RBAC and ring-fenced data | ana 4, 5, 6 | Access without approval, time-bound grant expiry, pipeline failure |
| F10 | Data migration batch: extract, decrypt, convert, load, reconcile, trial | mig 2, 3 | Reconciliation failure, trial rerun, load failure, staging cleanup |
| F11 | Account provisioning, access review with auto-suspend, de-provisioning | msi 5; shr Appendix B 7.6.3 | Authoritative source delay, reviewer absent, suspended account reactivation |
| F12 | Audit and log pipeline to central logging and cyber monitoring | shr Appendix B 7.6.6, 7.6.7, 7.10 | Sink unavailable (buffer and replay), log retrieval request within 1 or 5 days |
| F13 | Severity 1 incident and cyber incident response | shr 4, Appendix B 7.6.8 | Escalation, containment clocks (2 h, 8 days, 1 month), continuity activation |

## C. State model seeds

| Object | States to model (verify against requirements) | Source |
|---|---|---|
| MSI outcome | Draft, Submitted, Pending (data missing), Proposed, Awaiting endorsement, Endorsed, Rejected, Waived, Not waived, Closed; re-propose loop | msi 2, 4 |
| Approval request | Created, Notified, In review, Decided, Escalated or expired, Routed back | msi 4 items 19 to 23 |
| Patient List | Draft, Saved (Form ID assigned), Submitted, Transferred, Failed, Purged after validity, Locked by editor | msi 4 items 33 to 42 |
| File transfer (interface) | Received, Scanned, Validated, Stored, Forwarded, Rejected (error file), Reprocessed | mds 3, 4.5 |
| Migration batch | Planned, Extracted, Decrypted, Converted, Trial loaded, Reconciled, Accepted, Loaded, Validated, Signed off | mig 2 |
| Account | Requested or provisioned, Active, Under review, Suspended, Deleted, Reactivated | msi 5; shr Appendix B 7.6.3 |
| Saga (per cross-service process) | Started, Step n done, Compensating, Completed, Failed (manual) | `microservice-data-consistency` |

## D. Entity seeds per bounded context (logical, verify and trim)

Use `*_ref` for anything owned by another context, never a foreign key.

| Context | Entities to consider |
|---|---|
| Patient context and launch | `ContextSession`, `PatientContextEvent`, `LaunchRequest` |
| MSI record and forms | `FormDefinition`, `FormVersion`, `FormField`, `MsiRecord`, `Submission`, `Draft`, `EditLease`, `RecordHistory` (status, provider, linked encounter ref) |
| Decision support (CDS) | `RuleSet`, `RuleVersion`, `Evaluation` (inputs reference, rule version, proposed outcome), `AlgorithmInputSnapshot` |
| Approvals and routing | `ApprovalRequest`, `ApprovalStep`, `ApproverAssignment` (role or group), `Decision` (reason codes plus free text), `NotificationRequest` |
| Patient List | `PatientList`, `PatientListEntry` (NRIC token), `FilterDefinition`, `ListShare`, `FormIdPool`, `TransferAttempt`, `FileScanResult` |
| Access and administration | `UserAccount`, `Role`, `Group`, `AccessGrant`, `AccessReview`, `ReviewItem`, `DeprovisioningEvent` |
| Integration edge | `OutboxMessage`, `InboxMessage`, `ReadReceipt`, `FileManifest`, `InterfaceJobRun` |
| Audit | `AuditEvent` (actor, action, target, before, after, time, source, result) |
| Medical Datastore | `Serviceman`, `Encounter`, `ClinicalNote`, `Order`, `Result`, `Allergy`, `MedicalCertificate`, `MilitaryGrade`, `SourceSystem`, `IngestFile`, `LineageEvent`, `CatalogEntry` |
| LWBS | `PatientBannerView`, `EncounterTimelineView`, `SyncStatus` (per source, last sync, state) |
| Analytics | `DataSet`, `UseCase`, `Report`, `UserGroup`, `AccessGrant` (time-bound), `ModelVersion` |
| Data migration | `MigrationBatch`, `TrialRun`, `MappingRule`, `ReconciliationReport`, `QualityIssue` |

## E. Quality scenario seeds (replace assumptions with real data when it arrives)

| ID | Attribute | Scenario (abridged) | Measure | Source |
|---|---|---|---|---|
| QAS-01 | Availability | Mission Critical (High) systems in normal operation | 99.90% over 30 days (about 43 min unplanned downtime) | shr 4 |
| QAS-02 | Availability | LWBS in normal operation or NGEMR outage | 99.50% (about 3.6 h per 30 days) | shr 4 |
| QAS-03 | Availability | Medical Analytics | 95.00% (about 1.5 days) | shr 4 |
| QAS-04 | Recoverability | Disaster on a Mission Critical system | RTO 4 h, RPO 15 min | shr 4 |
| QAS-05 | Responsiveness (ops) | Severity 1 incident | Response in 15 min, status every 60 min, recovery in 4 h | shr 4 |
| QAS-06 | Capacity | 600 concurrent MSI users at peak burst across camps | Derive RPS (assumption); p95 target to be set | msi 6.2 |
| QAS-07 | Capacity | 325 concurrent LWBS users | Derive RPS (assumption) | lwbs 6 |
| QAS-08 | Auditability | Investigator requests logs | Up to 3 months old in 1 calendar day; older in 5; 12-month minimum retention | shr Appendix B 7.6.6, 7.6.7 |
| QAS-09 | Security | Cyber incident | Immediate containment 2 h, interim 8 days, eradication 1 month | shr Appendix B 7.6.8 |
| QAS-10 | Modifiability | Admin changes a form field | No backend code change; logic and CDS inputs unaffected | msi 4 item 12; stories 6 to 12 |
| QAS-11 | Interoperability | Patient changes in NGEMR | MSI context updates without a second login; interrupted workflows handled | msi 7.2 |
| QAS-12 | Deployability | Infrastructure or platform change | Blue/green deployment with identical configuration across environments | shr 3.1 |
| QAS-13 | Data residency | Sensitive-High data processed | Stays in the Singapore region; no cross-region LLM | shr 3.3 |
| QAS-14 | Batch | OSIT file crosses the DMZ | Hourly transfer, structured text, file name under 50 characters | mds 4.5 |

## F. Risks that must appear in the register (seed list)

Verify each in the source files, then add your own from the design.
- Epic and Synapxe specifications arrive after award; Epic access route unclear; contract clause 5.3 still as issued (shr 9).
- CDS algorithms due end Feb 2027 and may change; effect of late delivery is unanswered (msi 11).
- Phase 2 and 3 duration conflict (6 and 4 months per Q89 vs 4 and 6 per A6).
- 200 interfaces counted per direction; two-way flows and error-handling effort may exceed 6,000 UoW (mds 6).
- Datastore, integration, migration and landing zone effort is unsized; Performance Metrics apply to the whole squad fee including migration (mig 9).
- No RPS profile; availability measured with exclusions that are hard to prove (shr 9).
- Production data in non-production needs approval; migration trials use production-class data (shr 9).
- Account review module and logging obligations may be unsized (shr 9).
- Analytics scope unknown; possible overlap of ML models with HEALIX; AI model line at 0 UoW (ana 10).
- DMZ rules versus forwarding unstructured data as is (mds 9).
- Indemnity for security breaches stated without a cap in the supplied text (shr 9).
- LWBS has no Interface objects in its sizing even though it integrates with the Datastore and Active Directory (lwbs 10).
