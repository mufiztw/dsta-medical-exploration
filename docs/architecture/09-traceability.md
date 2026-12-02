# 09. Requirements traceability

**Baseline:** `fbf111c`, 2026-12-02. IDs follow the scheme in the `analyse` skill. This is a **sampled-by-group** index of the requirements most relevant to architecture, not a line-by-line copy of every clause (the user stories number 84 across MSI and LWBS). Status values: **Covered**, **Partially covered**, **Assumption only**, **Not addressed**, **Out of scope**. A "Covered" status means an architecture element handles it, not that it is built or validated.

## 1. MSI

| Requirement ID | Source clause | Element | Interface or event | ADR | Sequence, ERD or state | Status |
|---|---|---|---|---|---|---|
| MSI-T3-1 | Launch from NGEMR by context switch, SSO, role-based access | M1 patient-context, shell, M5 | I-01, I-02 | ADR-0002, 0018, 0021 | F1, E3 | Partially covered (Epic spec open) |
| MSI-T3-2 | Open module or form tagged to patient | Shell, msi-core | | ADR-0002 | F1, F2 | Covered |
| MSI-T3-4 to 7 | Header, data viewer, history, record metadata | msi-core records | | | E2 (`RECORD_REVISION`) | Covered |
| MSI-T3-8, 9 | Associate with encounter; capture time, user, encounter id | msi-core | | | E2 | Covered |
| MSI-T3-10 | CDS processing from NGEMR data | M3 CDS port, snapshot | | ADR-0004 | F2 | Covered (blocked) |
| MSI-T3-11, 12 | Structured and free text; forms without backend change | forms module | | ADR-0005 | E1 | Covered (blocked) |
| MSI-T3-13 | Closed-loop message to NGEMR | M6 edge, outbox | I-03 | ADR-0003 | F3, E2 | Covered (blocked) |
| MSI-T3-15 | Many viewers, one editor | Lease manager | | ADR-0006 | F4 | Covered |
| MSI-T3-16, 17 | Drafts, no receipt, edit until submit | Records, outcome | | ADR-0003, 0006 | F4, S1 | Covered |
| MSI-T3-18 | Prompt to edit MSI when NGEMR fields change | Snapshot refresh, msi-core | | ADR-0002 | F4 | Assumption only (detection mechanism A-07) |
| MSI-T3-19 to 21 | Routing, approver review, reasons | Approval module | | ADR-0007 | F2, F3, S2, E2 | Covered |
| MSI-T3-22, 23 | Push notification, route back to proposer | M6 edge | I-03 | ADR-0007 | F2, F3 | Partially covered (In-Basket interface spec open) |
| MSI-T3-25, 26 | Interface to Datastore; OneNS via Datastore | M6 edge, ic-ingestion, mds-api | I-05, I-09 | ADR-0010 | F7 | Covered |
| MSI-T3-27 | Servicemen view data in OneNS | OneNS | | | | Out of scope |
| MSI-T3-28 (first) | PDF of personal MSI data via OneNS or other platforms | mds-api | I-09 | | | Partially covered (format and platforms TBD) |
| MSI-T3-28 (second), 29 | Exit prompts; chart close and open sync | Shell | | ADR-0021 | F1, F4 | Covered |
| MSI-T3-30 | Form IDs created by admin | Patient List | | ADR-0009 | E4 (`FORM_ID_POOL`) | Covered |
| MSI-T3-31 | Upload nominal roll | Patient List, scanning | | ADR-0009 | F5 | Covered |
| MSI-T3-32, 44 | Multi-filter lists; sensitive filters by unit | Patient List read model | | ADR-0009 | F5 | Covered (rule source Q119 open) |
| MSI-T3-33, 34 | Combine lists; save, Form ID, validity | Patient List | | ADR-0009 | S3 | Covered |
| MSI-T3-36, 37 | Transfer identifiers and Form ID; status | M6 edge, transport adapter | I-04 | ADR-0009 | F5, S3 | Covered (blocked: Q106) |
| MSI-T3-38 to 42 | Edit, owner rights, duplicate, refresh | Patient List | | ADR-0006, 0009 | S3 | Covered |
| MSI-T3-43, 45 | View lists; admin functions | Patient List, M5 | | ADR-0018 | E4, E5 | Covered |
| MSI-T4-1 to 6, 8 | Modules: general, FFI, Medical Board, Classification, NUMC, Aeromedical, Specialized | msi-core forms and approval modules | | ADR-0005, 0007 | F2, F3 | Partially covered (module rules to workshops) |
| MSI-T4-7 | SIMAT launch and **SIDS interface** | msi-core (SIMAT form) | **SIDS interface not defined** | | | Partially covered (SIDS **not addressed**, R-27) |
| MSI-T4-9 | Patient List module | Patient List | | ADR-0009 | F5 | Covered |
| MSI-A1-3.4.1.1 | MSI to NGEMR FHIR, MSI to Datastore file transfer | M6 edge | I-03, I-05 | ADR-0003, 0010 | F3, F7 | Covered |
| MSI-A1-3.4.2.1 to 3 | FHIRcast, FHIR API, launch flow | M1 | I-01, I-02 | ADR-0002 | F1 | Covered (blocked) |
| MSI-A1-3.4.2.2 | Hyperdrive and Slingshot installed on workstations; we and the Authority test rollout | | | | | Not addressed (delivery plan item, R-29) |
| MSI-A1-3.4.2.4 | Persistent WebSocket; manage interrupted workflows | M1, shell | I-01 | ADR-0002 | F1 | Covered |
| MSI-A1-3.4.3.1 to 4 | NRIC-only, scan, audit trail, status feedback | Patient List, edge | I-04 | ADR-0009, 0008 | F5 | Covered |
| MSI-A1-3.2.1 | 1,200 accounts, 600 concurrent | All MSI services | | ADR-0023 | | Covered (assumed RPS) |
| MSI-A2.3 | Admin functions | M5 | | ADR-0018 | E5 | Covered |
| MSI-A2.4-1 to 4 | Provisioning, de-provisioning, inactivity | M5 | I-15 | ADR-0018 | F11, S6 | Covered (blocked) |
| MSI-ST-4 | Filter and sort records | msi-core | | | E2 | Covered |
| MSI-ST-5 | Print certificates (report export, complex) | Shell, msi-core | | | | Partially covered (print or report export component not drawn) |
| MSI-ST-6 to 12 | Form customisation | Forms module | | ADR-0005 | E1 | Covered (blocked) |
| MSI-ST-13, 14 | Admin: user management, module rights | M5 | | ADR-0018 | E5 | Covered |

## 2. LWBS

| Requirement ID | Source clause | Element | Interface | ADR | Sequence or ERD | Status |
|---|---|---|---|---|---|---|
| LWBS-A2-2.2.1-1, 2 | Available when NGEMR is down and when up | lwbs-api, lwbs-web | | ADR-0013, 0014 | F8 | Partially covered (continuity design open) |
| LWBS-A2-2.2.1-3 | Reachable from devices connecting to MCC | lwbs-web | | | 04 | Covered |
| LWBS-A2-2.2.1-4 | Desktop icon or application | lwbs-web | | | | Assumption only (icon distribution by Authority device management) |
| LWBS-A2-2.2.1-5 | SSO with Active Directory | lwbs-api | I-11 | ADR-0018 | F8 | Covered (no break-glass, R-25) |
| LWBS-A2-2.2.1-6 | Retrieve healthcare and MSI data by patient and encounter | lwbs-api, mds-api | I-10 | ADR-0013 | F8, E7a | Covered |
| LWBS-A2-2.2.1-7 | Search by name, NRIC, DOB, visit ID | lwbs-api | I-10 | ADR-0013 | F8 | Covered |
| LWBS-A2-2.2.1-8, 9 | Banner and modules; NGEMR and MSI on one screen | lwbs-api, lwbs-web | | ADR-0013 | F8 | Covered |
| LWBS-A2-2.2.1-10 | Sort and filter with configurable parameters | lwbs-web | | | | Covered |
| LWBS-A2-2.2.1-11 | Print | lwbs-web | | | | Partially covered (print component not drawn) |
| LWBS-A2-2.2.1-12 to 21 | Admin module, groups, expiry, segregation of duty, logging, go-live setup | lwbs-api admin module | | ADR-0018, 0008 | E8, F11, S6 | Covered |
| LWBS-A2-2.2.2 | 650 users, 325 concurrent | lwbs-api | | ADR-0023 | | Covered (assumed RPS) |
| LWBS-ST-22 | MSI notes with NGEMR notes per visit | lwbs-api merge | | ADR-0013 | F8 | Covered |
| LWBS-ST-24 to 26 | System health, stale warning, last sync per source | Sync status module | | ADR-0013 | F8, E8 | Covered (thresholds open) |
| LWBS-A2-Attachments | 23 NGEMR and 2 MSI data elements (samples) | mds curated and serving | I-06 | ADR-0011 | E7a | Partially covered (4 elements "to be provided") |

## 3. Medical Datastore and Integration Component

| Requirement ID | Source clause | Element | Interface | ADR | Sequence or ERD | Status |
|---|---|---|---|---|---|---|
| MDS-A3-1.1.2 | Interoperate with MSI, LWBS, NGEMR, OSIT, Analytics; harmonise longitudinal records | D2, mds-api | I-05 to I-10, I-12 | ADR-0011 | E7a | Covered |
| MDS-A3-1.1.3, 2.2.7 | PACES 3 data via migration | G1 | I-14 | ADR-0017 | F10 | Covered |
| MDS-A3-1.2.1 | Integration components and pipelines across all systems | D1, D3 | I-05 to I-08 | ADR-0012 | F6 | Covered (Analytics link, interface count open) |
| MDS-A3-2.1.1 to 2.1.3 | Interface strategy, design documentation, cut-over strategy | Architecture pack | | ADR-0012, 0017 | | Partially covered (cut-over strategy per ADR-0017) |
| MDS-A3-2.1.5 | At least two mock runs of transition | G1 | | ADR-0017 | F10 | Covered |
| MDS-A3-2.1.6, 2.1.7 | Performance tuning; easy recovery from failure | D1, D2 | | ADR-0011, 0012 | F6 | Covered |
| MDS-A3-2.2.1, 2.2.3 | HA, monitoring; storage encryption | mds-store | | ADR-0011, 0019 | 04 | Covered |
| MDS-A3-2.2.2 | On-site datastore acceptance test | | | ADR-0024 | | Partially covered (not designed) |
| MDS-A3-2.2.8 | Structure supports Analytics | D2 | I-12 | ADR-0015 | | Covered |
| MDS-A3-2.2.11, 2.2.12 | Catalogue, metadata, Enterprise Data Portal | D4 | | ADR-0011 | E7b | Partially covered (format open, OQ-MDS-03) |
| MDS-A3-2.3.2, 2.3.3 | Lineage, interface dashboards | D4, ic-ops | | ADR-0011, 0012 | E7b | Covered |
| MDS-A3-2.3.4, 2.3.5 | Bidirectional flow; interface design criteria | D1, D3 | | ADR-0012 | F6 | Covered |
| MDS-A3-2.3.6, 2.3.7 | NGEMR data groups; 50 interfaces | D1 | I-06 | ADR-0012 | F6 | Covered (mechanics open) |
| MDS-A3-2.3.8, 2.3.9 | e-HR and ES Medlog two-way, OSIT interfaces (150) | D1, D3 | I-07, I-08 | ADR-0012 | F6 | Partially covered (ES Medlog stock synchronisation not designed, R-28) |
| MDS-A3-2.4.2 | DMZ hourly batch rules | ic-ingestion, ic-delivery | I-08 | ADR-0012 | F6, S4 | Covered |
| MDS-A3-2.4.3 | Real-time interfaces via DMZ: architecture agreed before design completes | | | | | Not addressed (no real-time requirement stated yet) |
| MDS-A3-2.5.1 to 2.5.3 | Handover documents, patching, backup, housekeeping, purge, archive | Operations | | ADR-0014 | 04 | Partially covered (scripts and documents are deliverables) |

## 4. Medical Analytics

| Requirement ID | Source clause | Element | ADR | Sequence or ERD | Status |
|---|---|---|---|---|---|
| ANA-A4-1.1 | Frontend, backend, advanced analytics, governance | A1, A2, A3 | ADR-0015 | F9, E9 | Partially covered (use cases unknown) |
| ANA-A4-1.2 | Platform split: Cogito, HEALIX, our platform | A1 | ADR-0015 | | Partially covered (OQ-ANA-02) |
| ANA-A4-1.3 | Review 135 reports and 12 use cases | Process | | | Out of scope for architecture (workshop activity) |
| ANA-A4-2.1 to 2.3 | Phases, 12 use cases and 120 reports at go-live, 4 per year | Delivery plan | | | Not addressed (planning, not architecture) |
| ANA-A4-3.1 | Report operations: personal templates, sharing, user groups, on demand | BI tool | ADR-0015 | E9 | Partially covered (depends on whitelisted tool, "subject to technical feasibility") |
| ANA-A4-3.2 | Data self-service, preferably AI | A2 self-service | ADR-0016 | | Partially covered |
| ANA-A4-3.3 | RBAC, ring-fence sensitive-high, time-bound access, logs and review | A3 | ADR-0015, 0019 | F9, E9 | Covered |
| ANA-A4-3.4 | User training | Delivery | | | Not addressed (delivery activity) |
| ANA-A4-4 | Scalable data architecture and model; dictionary | A1 | ADR-0015 | | Partially covered |
| ANA-A4-5 | Agile framework proposal | Delivery | | | Not addressed (delivery activity) |

## 5. Data migration

| Requirement ID | Source clause | Element | ADR | Sequence or ERD | Status |
|---|---|---|---|---|---|
| MIG-A7-1.2 | Incumbent extracts, third party loads NGEMR | Boundary | | | Covered (boundary) |
| MIG-A7-3.1, 3.2 | Discovery, mapping, standards (DICOM, HL7, XML, SNOMED, ICD) | G1 | ADR-0017 | E10 | Partially covered (standards applicability open) |
| MIG-A7-3.3 | Strategy, schedule, risks, downtime | G1 | ADR-0017 | | Covered (blocked) |
| MIG-A7-3.4 | Extraction, cleansing, tool | G1 | ADR-0017 | F10 | Covered |
| MIG-A7-3.5 | Batches, 5 conversion and 2 loading trials, automation | G1 | ADR-0017 | F10, S5 | Covered |
| MIG-A7-3.6 | Validation and reconciliation | G1 | ADR-0017 | F10, E10 | Covered |
| MIG-A7-3.7, 3.8 | UAT; go-live and post-go-live support | G1 | ADR-0017 | F10 | Partially covered (support is a delivery activity) |
| MIG-A7-4.1 | PDPA, secure channels, least privilege, deletion | G1, staging zone | ADR-0019 | 04 | Covered |
| MIG-A7-5.1 | Deliverables (mapping, rules, plan, logs, reports) | G1 | | E10 | Covered |

## 6. Shared

| Requirement ID | Source clause | Element | ADR | Sequence or ERD | Status |
|---|---|---|---|---|---|
| SHR-C-2.2.1 to 2.2.7 | MCC hosting, Common Services routing, landing zone, project-office access | Deployment | ADR-0020 | 04 | Covered |
| SHR-C-4.3-1 | Secure File Scanning | ic-ingestion, patient-list | ADR-0009, 0012 | F5, F6 | Covered |
| SHR-C-4.3-2, 3 | Micro-frontends, microservices, SPA, DDD, no iframes, browsers | Shell and services | ADR-0001, 0021 | | Covered |
| SHR-C-4.3-4 | IaC, blue/green | Platform | ADR-0020 | 04 | Covered |
| SHR-C-10.2, 10.3 | Launch event, continuing training | Delivery | | | Not addressed (delivery activity) |
| SHR-C-11.1 to 11.3 | AI where applicable, supportable without it, guardrails | AI features | ADR-0016 | | Covered (blocked) |
| SHR-C-17.1 | Availability, RTO, RPO, severity, response | All | ADR-0014, 0023 | F13, 04 | Covered |
| SHR-C-19 | Stabilisation exit criteria | Operations | | | Partially covered (process) |
| SHR-FA4-4.1.2 | UX obligations (design thinking, research, UX lead, audit) | Front end | ADR-0021 | | Not addressed (process activities) |
| SHR-FA4-4.4 | Personal data protection measures by risk level | All stores | ADR-0019 | | Partially covered (level unknown) |
| SHR-FA4-4.10 | Error file, rollback, error statistics | Integration, msi-core | ADR-0012 | S4 | Covered |
| SHR-FA4-4.11, 4.12 | Data possession and export; import and export | Datastore | ADR-0011 | | Partially covered (export on termination not designed) |
| SHR-FA4-4.13 | Backup, recovery tests | Operations | ADR-0014 | 04 | Covered |
| SHR-FA7-6.2 | No remote management software without written consent | Operations access | | | Not addressed (operations access method undefined) |
| SHR-FA7-6.3 | Account and access management, review, de-provisioning | M5, L2 | ADR-0018 | F11, S6 | Covered |
| SHR-FA7-6.6, 6.7 | Security and audit log, retention, retrieval | M7, logging | ADR-0008 | F12, E6 | Covered |
| SHR-FA7-6.8 | Cyber incident response clocks | Operations | | F13 | Covered (process) |
| SHR-FA7-6.9 to 6.12 | Client machine hardening, MFA | Client devices | | | Not addressed (OQ-SHR-01) |
| SHR-FA7-7.7 | Encryption, key management owned by the Authority | All | ADR-0019 | | Partially covered |
| SHR-FA7-10.1 | AFE cyber sensor onboarding | Logging | ADR-0008, 0022 | F12 | Covered (formats open) |

## 7. Gaps

**Requirements with no architecture element or only partial coverage (to resolve):**
- **SIDS interface** for the SIMAT (`MSI-T4-7`, `MSI-ST-44`): not in the integration view or sizing (R-27).
- **Print and report export** for certificates (`MSI-ST-5`, `LWBS-A2-2.2.1-11`, `LWBS-ST-4`): no component drawn.
- **ES Medlog stock synchronisation** semantics (`MDS-A3-2.3.8(b)`) (R-28).
- **Workstation rollout** of Hyperdrive and Slingshot (`MSI-A1-3.4.2.2`) (R-29).
- **Real-time interfaces via the DMZ** (`MDS-A3-2.4.3`): no real-time requirement is stated yet.
- **Operations access method** versus the ban on remote management software (`SHR-FA7-6.2`).
- **Client machine hardening and MFA** (`SHR-FA7-6.9` to `6.12`) pending an applicability matrix.
- **Delivery activities** (training, launch event, UX process, agile framework, ANA reviews): process, not architecture.

**Elements with no direct requirement (design choices, each justified by a driver):**
- Audit hash chain and checkpoint seals (ADR-0008), encounter snapshot cache (ADR-0002), Patient List filter read model (ADR-0009), interface registry (ADR-0012), raw zone immutability (ADR-0011).
