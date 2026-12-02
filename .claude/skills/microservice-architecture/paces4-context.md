# PACES 4 context for architecture work

Read this when designing or reviewing anything in this repo. It lists constraints already fixed by the RFQ and where the detail lives. Source files are in [/requirements](../../../requirements). Items marked **Hypothesis** are starting points to validate in requirement workshops, not decisions.

## Fixed constraints (from the requirements files)

| Area | Constraint | Where |
|---|---|---|
| Style | Micro-frontend and microservices; **no iframes** unless approved; Single Page Application; **Domain Driven Design on REST microservices** following an Authority reference guide; responsive to at least 1920 x 1080; consume other Authority web resources; no client installs | shared-requirements.md section 3.1 (Annex C 4.3 S/N 2, 3) |
| Hosting | Build and run on **MCC (AWS)** with the approved tech stack and Common Services. **All traffic routes through MCC Common Services** (e.g. Transit Gateway), including traffic between Systems. NGEMR traffic enters via a **new medical landing zone VPC**. A third party runs the MCC platform; we run the VPC and what we build | shared-requirements.md section 2 |
| Environments | Dev, QA/SIT and production on MCC. Access to MCC from the **project office only** | shared-requirements.md section 2, 10 |
| Delivery | **Infrastructure as Code**, same config across environments, **blue/green** for changes. MCC tech stack changes with no fixed interval | shared-requirements.md section 3.1 |
| Service levels | MSI, Medical Datastore, Integration Component: **99.90%**, RTO 4 h, RPO 15 min. LWBS: **99.50%**, RTO 4 h, RPO 15 min. Analytics: **95.00%**. Severity 1 response 15 min. No SLA fault when MCC or its common services are down | shared-requirements.md section 4 |
| Scale | MSI **1,200 accounts, 600 concurrent** (peak burst, all camps). LWBS **650 users, 325 concurrent**. Patient List planning: under 1,000 lists, under 50 concurrent. **No RPS profile exists**: derive and state assumptions | msi.md 6.2, lwbs.md section 6 |
| Data class | **RESTRICTED (SENSITIVE-HIGH)**; PSDSRC applies; sensitive data stays in the Singapore region; NRIC identifies people, masking depends on use case; PDPA | shared-requirements.md section 3.2, 3.3 |
| Logging and audit | Logs kept **12 months or more**, persisted in a text file and a database table, piped to the Authority's central logging, retrieval in 1 day (up to 3 months old) or 5 days; audit "who, what, when, where"; AFE cyber monitoring onboarding with 6-month tuning | shared-requirements.md Appendix B (7.6.6, 7.6.7, 7.10) |
| Encryption | File-system storage encryption for all stored data; Authority-approved algorithms; Authority owns key and certificate systems | medical-datastore-integration.md 4.3; shared-requirements.md Appendix B 7.7 |
| Cyber response | Containment 2 h, interim containment 8 days, eradication 1 month | shared-requirements.md Appendix B 7.6.8 |

## Integration facts that shape service design

| Interface | Facts | Where |
|---|---|---|
| MSI and NGEMR | Context sync via **Epic Subspace (FHIRcast)**; data via **FHIR API**; sign-in via Interconnect (OAuth 2.0); **persistent WebSocket** to Hyperdrive even in non-NGEMR workflows; handle interrupted workflows on `OpenPatient`; read receipt and status update back to NGEMR via FHIR | msi.md section 7 |
| MSI and Medical Datastore | **File transfer** within MCC, Authority standards (e.g. HL7) | msi.md 7.1 |
| Medical Datastore and OSIT | API and SFTP; batch and real-time; **MCC and MINDEF Internal Network separated by a DMZ**; DMZ allows **hourly** batch files, structured text only (fixed format or XML), file name under 50 characters, no scripts, no binary types | medical-datastore-integration.md 4.5 |
| NGEMR to Datastore | **No FHIR** needed; no real-time streaming for now; unstructured data loaded as is; integration component stores a copy and forwards files as is | medical-datastore-integration.md section 3 |
| LWBS | Reads from the Datastore (via Integration Component or directly); SSO with Active Directory | lwbs.md section 5 |
| OneNS | Backend system-to-system API from the Datastore, no SSO | msi.md 7.1 |

## Consistency and concurrency rules already stated

| Rule | Where |
|---|---|
| NGEMR cannot close an encounter until MSI sends a **read receipt** that mandatory fields are complete (override must be justified) | msi.md section 1 |
| Draft MSI entries must **not** trigger a read receipt; submitted entries are not editable unless the Authority says so | msi.md 4 (items 16, 17) |
| **One editor at a time** per patient's MSI entry and per Patient List; many viewers allowed | msi.md 4 (items 15, 39) |
| Endorsement routing with push notification, route back to the initial provider to close the loop | msi.md 4 (items 19 to 23) |
| Patient List transfer is **not real-time**, only identifiers and Form ID leave MSI, with audit trail and status feedback | msi.md 4 (item 36), 7.3 |
| Two-way **ES Medlog stock** transactions stay synchronised | medical-datastore-integration.md section 3 |
| Migration has **no rollback** (new datastore); at least 5 conversion trials per batch and 2 loading trials; reconciliation reports | data-migration.md |

## Hypotheses for MSI decomposition (to validate)

These are candidate bounded contexts only. Validate with event storming and the Authority before committing.

| Candidate context | Core responsibility | Notes |
|---|---|---|
| Patient context and launch | FHIRcast subscription, session and patient context, launching the right module | Anti-corruption layer for Epic; strict resilience needs (WebSocket, reconnect) |
| MSI record and forms | Form definitions, drafts, submissions, history, per-module data | Single-editor lease; form customisation without code changes |
| Outcome decision support (CDS) | Authority-provided rules (FFI, PES, MCS, NUMC, aeromedical) | Rules arrive late and change; isolate behind a versioned interface and keep rule versions in each outcome |
| Approvals and routing | Endorsement, waiver, appeal workflow, notifications | Saga-like; timeouts and escalation; push through NGEMR In-Basket |
| Patient List | Filters, nominal roll upload, merge, export, ownership | Unit-based sensitive filters; file scan and audit trail; Form ID pool |
| Access and administration | Accounts, roles, access review, de-provisioning | FA 7.6.3 review and auto-suspend; ties to NGEMR user pool |
| Integration edge | Read receipts, datastore file feed, OneNS data API | Outbox plus reconciliation; manifests |
| Audit | Append-only audit records and retrieval | Separate from app logs; retention and retrieval times |

**Why these are hypotheses:** the RFQ says only the backlog approved after Phase 1 workshops is binding, there are 58 MSI stories in 12 epics, and several rules (CDS algorithms, form customisation, account provisioning) are still undefined. See the open questions in each requirements file.

## Using this with the other skills
- Boundaries and ownership: `microservice-boundaries-coupling-cohesion`.
- Read receipt, drafts, single editor, sagas, file feeds: `microservice-data-consistency`.
- 99.9% target, no RPS profile, DMZ hourly batches, WebSocket reconnect: `microservice-resilience-performance`.
- 12-month logs, audit, FA 7.6.6, requirement-to-story traceability: `microservice-observability-traceability`.
- FHIR, FHIRcast, DMZ file rules, OneNS API, versioning: `microservice-api-integration-contracts`.
- Record each choice, with the RFQ clause that drove it: `architecture-review-and-adr`.
