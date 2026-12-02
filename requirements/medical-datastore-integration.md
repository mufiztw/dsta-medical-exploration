# Medical Datastore and Integration Component Requirements

**Status:** Preliminary. Annex C Appendix A3 is "preliminary and illustrative". Only requirements the Authority formally approves are the basis for development (A3 note to suppliers; Q24).
**Document status:** Complete (summary page plus the full requirement text, A3 sections 1 to 2.5 and Attachment A3-1).

**Sources:** Annex C Appendix A3 and Attachment A3-1 (original text with Corrigendum 1 changes applied); Corrigendum 1 Attachment 1 (cited as Q numbers); tender brief Q&A, 13 May 2026; Annex C A6 (timeline).
**Tags:** **Fact** = stated in RFQ or Corrigendum 1. **Assumption** = our reading, to confirm with DSTA.
Related: [msi.md](msi.md), [lwbs.md](lwbs.md). Both read and write through this component.

## Contents
1. What it is and scope
2. Data flow and NGEMR data
3. How it connects (interfaces)
4. Detailed requirements (A3 sections 1 to 2.5)
5. Non-functional rules at a glance
6. Size
7. Timeline and service levels
8. DSTA clarifications by topic
9. Open questions and discrepancies

---

## 1. What it is and scope

- **Medical Datastore (MDS):** central repository storing data from medical domain systems and the hub for data exchange with other Authority systems. It **harmonises data from every source into continuous, unified longitudinal records** over time, where applicable (A3 1.1.1, 1.1.2 d, 2.2.10). A proper data architecture and model must be defined and **data lineage maintained** (tender brief item 1).
- **Integration Component:** interfaces and pipelines that exchange data across the Datastore, NGEMR, MSI, LWBS, Analytics and the other SAF systems the RFQ calls **OSIT systems**, in real time and/or in batches. Must be robust, fault-tolerant, scalable and secure (A3 1.2.1).
- **Who depends on it:** MSI and LWBS retrieve, store, update and upload data through it. Medical Analytics reports from its data, in the Authority's environment. OSIT systems exchange files and data with it. NGEMR data lands in it.
- **Data sensitivity:** classified up to **RESTRICTED (SENSITIVE HIGH)**. Public Sector Data Security Review Committee (PSDSRC) compliance is required (Q29).

### What we co-develop
- The Datastore and its architecture design documentation (A3 2.1.2).
- About **200 interfaces** (50 NGEMR, 150 OSIT) (A3 2.3.7, 2.3.9).
- Data lineage mechanisms and job-status dashboards for every interface (A3 2.3.2, 2.3.3).
- **Mock runs** of the cut-over, a cut-over strategy and operating documentation (A3 2.1.3, 2.1.5, 2.5.1).
- **AWS Direct Connect** and a **new landing zone VPC for medical in MCC**, set up with the Authority (Q45, Q47, Q136).
- Data extraction and migration of historical PACES 3 data: the Contractor works with the Authority on extraction requirements, transformation (if required) and storage (A3 1.1.3, 2.2.7). Detail is Appendix A7 (not in this file).

### Out of scope
NGEMR itself, the OSIT systems themselves, and OneNS. No FHIR between NGEMR and the Datastore, no real-time streaming for now, and no CSV-upload front end (section 8).

---

## 2. Data flow and NGEMR data

- **In:** NGEMR (outside this RFQ), MSI records, migrated PACES 3 history.
- **Out:** LWBS (display), Medical Analytics (reporting), OneNS (selected MSI data), OSIT systems through the Integration Component.
- Tender brief item 4: MSI and LWBS must still **separately ingest NGEMR data** to meet their own business requirements. (Our reading: MSI's own FHIR calls to NGEMR and LWBS's reads from MDS are distinct from the NGEMR to MDS feed. Confirm.)

### Data from NGEMR (A3 2.3.6, "including but not limited to")
Both structured and unstructured data are in scope (Q130). Unstructured data loads **as is**.

| Group | Data |
|---|---|
| Patient and visit | Patient demographics, appointments, visits and encounters, task lists, patient lists, referrals, memos |
| Clinical | Allergies, clinical alerts and adverse drug reactions; clinical diagnoses; clinical observations (vitals, anthropometrics); vaccination history |
| Orders and care | Orders and results (radiology, laboratory, ECG); medication prescription and dispense; discharge summaries |
| Notes and certificates | Clinical notes, A&E notes, surgical notes; medical certificates and excuses |
| Logistics | Inventory material, movement and consumption (with ES Medlog) |

---

## 3. How it connects (interfaces)

NGEMR and the OSIT systems reach the Datastore **through the Integration Component**. The RFQ says NGEMR interfaces also "transit through Medical Datastore" (A3 2.3.9). Files arrive at the component, which keeps a copy in the Datastore and **forwards each file as is**. Systems on the MINDEF Internal Network connect through the **demilitarised zone (DMZ)** (A3 2.4.1). Hosted in the new medical landing zone in MCC. Source: A3 2.3.9, 2.4; tender brief item 2; Annex C Figure 3.

### How files flow
- **NGEMR, the data producer, produces each interface file in the format the destination OSIT system needs.** The same holds for files OSIT systems send to NGEMR.
- The Integration Component and MDS receive the file, store a copy in MDS, and forward it **as is** (tender brief item 2). **Only MSI data is shaped** for the destination OSIT system (Q139).
- Encryption and decryption of files is required so they can be scanned.
- For OSIT systems needing **near real-time** updates, the Contractor builds APIs with the Authority (tender brief item 3).

### Interfaces we build
The Authority estimates **50 NGEMR interfaces** (MCC) and **150 OSIT interfaces**. The RFQ gives **one total of 150 across all 16 OSIT systems**, not per system (Table A3-1).

| System | What it exchanges | Network | Source |
|---|---|---|---|
| NGEMR | Patient demographics and medical records (the groups above). 50 interfaces. | MCC | A3 2.3.6, 2.3.7 |
| E-Human Resource (e-HR) | **Source** of: patient demographics, patient military service information, external medical certificates, height/weight/BMI, military-specific catalogues. **Consumer** of: PES/MGS grade and deployment status code, FFI and HSP, medical certificates and excuses, height/weight/BMI, food allergies, blood group and G6PD, selected clinical diagnoses, medical appointments. Two-way. | MINDEF Internal Network / Authority-approved network | A3 2.3.8 a, 2.3.9; Q138 |
| Enterprise Systems Medical Logistics (ES Medlog) | **Source** of: material catalogue, inventory stock movement. **Consumer** of: stock consumption. Stock transactions must stay **synchronised** between the two systems so users can monitor each facility's local stock. Two-way. | MINDEF Internal Network / Authority-approved network | A3 2.3.8 b, 2.3.9; Q138 |
| Human Resource Medical Administration | Appointments, referrals, assessments and plans, orders, to track medical activities. | MINDEF Internal Network / Authority-approved network | A3 2.3.9 |
| Operation Manpower Planning System | Diagnosis codes. | MINDEF Internal Network / Authority-approved network | A3 2.3.9 |
| IPPT/Remedial Training (RT) Information System (Internal) | Appointment details, PES/MGS status, medical certificates and excuses, screening results. | MINDEF Internal Network / Authority-approved network | A3 2.3.9 |
| Training Management System | Demographics, medical certificate, blood group, weight, height, PES/MGS status and screening results, for training. | MINDEF Internal Network / Authority-approved network | A3 2.3.9 |
| Training Evaluation System | Same data as the Training Management System. | MINDEF Internal Network / Authority-approved network | A3 2.3.9 |
| Data Sharing Platform | Appointments, PES/MGS status and screening results. | MINDEF Internal Network / Authority-approved network | A3 2.3.9 |
| v-Central Manpower Base | PES/MGS status and screening results, to support enlistment. | MINDEF Internal Network / Authority-approved network | A3 2.3.9 |
| IPPT/Remedial Training (RT) Information System | Same data as the internal IPPT/RT system. | MCC / Authority-approved network | A3 2.3.9 |
| NS Registration System | Enlistee appointments and questionnaires. | MCC / Authority-approved network | A3 2.3.9 |
| SAF eMart | PES/MGS status, to determine eMart credit. | MCC / Authority-approved network | A3 2.3.9 |
| Automated In-processing-Out processing System | Appointment start and completion times, to compute NS allowance. | MCC / Authority-approved network | A3 2.3.9 |
| Pre-Enlistee IPPT | PES/MGS status. | MCC / Authority-approved network | A3 2.3.9 |
| OneNS Portal | PES/MGS status and screening results. | MCC / Authority-approved network | A3 2.3.9 |
| Notification System | Notifications to servicemen on medical appointments, e.g. by SMS. | MCC / Authority-approved network | A3 2.3.9 |

- 16 OSIT systems: **9 on the MINDEF Internal Network** (e-HR through v-Central Manpower Base) and **7 on MCC**. Attachment A3-1 calls the former "OSN".
- **Assumption:** A1 3.4.1 says the Datastore sends selected MSI records to OneNS by API within MCC, and A3 lists the OneNS Portal here. We read these as the **same connection** (see [msi.md](msi.md) section 7.1).
- **Terminology:** A3 says "PES/MGS". MSI text says "PES" (before 2028) and "MCS" (after 2028). We read them as the same classification concept under different names or eras. Confirm.

### Interface style (clarified)
| Source | Topic | Answer |
|---|---|---|
| Q131, Q141 | NGEMR to MDS | A combination of batch file and real-time API call, and of **API and SFTP**. Actual requirements worked out with the NGEMR team after PO award. (Push vs pull not answered.) |
| Q132 | MDS to OSIT | Data exchange can be via **API call as well as flat file**, depending on the requirement. |
| Tender brief items 6 and 7; Q135 | Not needed | **No FHIR** NGEMR to MDS. **No real-time streaming** for now. No data-import front end. |
| Q130, Q133, Q140 | Unstructured data | Included. MCC applications fetch it from MDS. Loaded as is. |

---

## 4. Detailed requirements (A3 sections 1 to 2.5)

### 4.1 Overview (A3 1.1, 1.2)
- **1.1.2 a** MDS interoperates with MSI and LWBS for retrieval, transformation (if required), storage, update and upload of servicemen healthcare data elements.
- **1.1.2 b** MDS interoperates with the integration component for extraction, transformation (if required), storage, update and upload of NGEMR healthcare data, and **tags healthcare data to the individual SAF serviceman**.
- **1.1.2 c** MDS interoperates with the integration component for data exchange with OSIT systems.
- **1.1.2 d** Harmonise data from all sources into continuous, unified longitudinal records, where applicable.
- **1.1.2 e** MDS interoperates with the Medical Analytics component for reporting and analysis.
- **1.1.3** Work with the Authority on data extraction requirements, transform (if required) and store historical PACES 3 data via data migration.
- **1.2.1** Build integration components and interface pipelines across MDS, NGEMR, MSI, LWBS, Analytics and OSIT systems: (a) robust, fault-tolerant, scalable, secured exchange in Authority-approved formats using real-time and/or batched methods; (b) design for interoperability with MDS for extraction, transformation (if required) and storage, for exchange with the **Authority's Datahub** and OSIT systems; (c) build system interfaces based on business workflow and data requirements.

### 4.2 General requirements (A3 2.1)
| # | Requirement |
|---|---|
| 2.1.1 | **Propose the overall Medical Datastore and system interface strategy**: a comprehensive review of existing medical data structures, interfaces, sharing and storage with data access controls, and a design for seamless cross-network exchange covering transactional systems, analytics, backup and archival. Subject to Authority approval. |
| 2.1.2 | Co-develop the architecture design documentation and implement the datastores and interfaces. The plan covers cross-network data availability, **failover strategies, replication mechanisms** and **prioritisation of critical datasets** for minimal disruption. |
| 2.1.3 | Elicit requirements with the Authority's project teams and co-develop the approach, principles and methods (including data exchange formats), using the Authority's enterprise platform and tools where applicable. **Datastore design documentation, each interface specification and the transition plans are submitted and accepted before the technical design phase completes.** Co-develop a **data strategy implementation plan with a detailed cut-over strategy** (system dependencies, data readiness, integration timelines). |
| 2.1.4 | End-to-end testing of the Datastore and interfaces with the project teams the Authority assigns. |
| 2.1.5 | **At least two mock runs** of the Datastore and interface transition. A detailed activity schedule goes to the Authority **at least three weeks before each**. The Contractor troubleshoots and isolates bugs during integration. |
| 2.1.6 | Tune read/write performance (indexing, partitioning, in-memory caching where necessary, load balancing). Support **peak load** and meet performance thresholds for concurrent access, and **log this information**. |
| 2.1.7 | Design for easy recovery from data and interface failure without a tedious recovery process, where possible. |
| 2.1.8 | Technical design conforms to Authority-approved architectural standards, including configuration control and testing processes for all deployments to the data processing and storage tools. |
| 2.1.9 | Robust, scalable, modular and extensible, to support future systems, higher data volumes and more analytical use cases. |

### 4.3 Datastore retrieval, storage and update (A3 2.2)
| # | Requirement |
|---|---|
| 2.2.1 | High availability, scalability, manageability and robustness, with monitoring and alerts. **State the minimum system configuration** for the datastore software. |
| 2.2.2 | **On-site datastore acceptance test**, supporting user data verification, to verify the configuration and essential documentation are in place. |
| 2.2.3 | **Storage encryption at file-system level**, using Authority-approved standards, covering all stored data (datastores, scanned documents, etc.). Where required, include an impact analysis on: performance, backup and recovery, server architecture, encryption software and licences, risks and limitations. |
| 2.2.4 | Interoperable with MSI for retrieval, storage, update and upload of servicemen healthcare data. |
| 2.2.5 | Supports retrieval, storage and update of data elements for display in **LWBS**. |
| 2.2.6 | Supports retrieval, storage, update and upload of NGEMR healthcare data. |
| 2.2.7 | Supports retrieval and storage of data migrated from **PACES 3**. |
| 2.2.8 | Data structure supports **Medical Analytics** requirements, performed in the Authority's environment. |
| 2.2.9 | Interoperable with the integration component for data exchanged with OSIT systems. |
| 2.2.10 | Data from all sources (NGEMR, MSI, PACES 3, etc.) harmonised as continuous, unified longitudinal records. |
| 2.2.11 | Reference the Authority's **Datastore archetypes and guidelines** for sharing with OSIT systems and/or Datahub. Keep the **data catalogue up to date** for discovery, sharing and data requests. Core and commonly used datasets are documented and accessible to authorised users. |
| 2.2.12 | Generate **metadata** (data dictionary, business glossary, technical metadata, operations metadata) that integrates and publishes to the Authority's **Enterprise Data Portal**. Format, frequency and integration type: after PO award (Q134). |
| 2.2.13 | Designed for integration with the Authority's other interfacing systems. (Corrigendum 1 **removed** the original clause requiring a user import function for spreadsheet/CSV data, Q135.) |

### 4.4 Interface requirements (A3 2.3)
| # | Requirement |
|---|---|
| 2.3.1 | The integration component takes data from multiple sources with **semantic interoperability**, presented as continuous unified longitudinal records. Partner systems can access selected data through their local systems or existing solutions, securely, to cut workflow redundancy and human error. |
| 2.3.2 | Implement **data lineage tracking** for full visibility into data flows and transformations. (The Authority's lineage platform is planned for go-live towards end 2026, Q127.) |
| 2.3.3 | **Visualisation dashboards** showing job status and performance monitoring of every interface, for operations and support. |
| 2.3.4 | **Bi-directional** data flow across interfaced systems, real-time and/or batch. Exact data fields, any transformation and interface methods are set with the respective project teams and are **customisable by the Authority**. |
| 2.3.5 | Design covers data interface criteria, **exception handling, data validation, security encryption and data integrity checks**, documented. Includes: (a) interface format, (b) record size and header/trailer information, (c) data items and field structures, (d) exchange method and protocol, (e) data integrity checksum and verification. |
| 2.3.6 | NGEMR data groups (section 2). |
| 2.3.7 | Develop the NGEMR to MDS interfaces: **50, on MCC** (Table A3-1). |
| 2.3.8 | Interfaces with e-HR and ES Medlog (section 3). |
| 2.3.9 | Co-develop interfaces to the other OSIT systems, **including NGEMR interfaces that transit through MDS**: **150 in total** (Table A3-1). |

### 4.5 Architecture: crossing the DMZ (A3 2.4)
MCC and the MINDEF Internal Network are separated by the Authority's DMZ (2.4.1).

**Batch interfaces via the DMZ (2.4.2):**
- **Frequency:** the DMZ supports **hourly** batch file transfers.
- **File types:** only Authority-approved types, namely structured text such as fixed-format or XML files. Non-structured or non-text files need **security vetting and approval**.
- **File names:** predefined format, **no wildcards**, variable part limited in length and pattern, **total under 50 characters**.
- **Content:** no scripts (Java scripts, SQL, OS commands) inside files. Data is **system-generated**, structured, with fixed numbers of fields of specific data type and range, so it can be structurally and content validated.
- **Fixed-format files:** text, one record per line, fields delimited by a special character or character position.
- **XML files:** comments and annotation elements are not permitted. Only **non-binary atomic types** (duration, dateTime, time, date, gYearMonth, gYear, gDay, gMonth, string, boolean, float, decimal, double, anyURI, QName, NOTATION). **Binary types (base64Binary, hexBinary) are not allowed.**

**Real-time or near real-time interfaces via the DMZ (2.4.3):** capture the architectural requirements with the Authority and address them in the co-designed solution **before the technical design phase completes**.

### 4.6 Maintenance (A3 2.5)
- **2.5.1 Documentation before handover** of operations and datastore administration: general datastore information; backup and recovery strategy; security configuration and audit trail strategy; setup and implementation manual; operational manual; entity relationship diagrams / data dictionary (if applicable).
- **2.5.2 Setup and configuration:** (a) keep operating systems and datastore patched within a reasonable number of days of release; (b) a **backup and recovery policy and procedure meeting the Authority's RTO and RPO** (e.g. daily full hot backup, monthly full cold backup); (c) monitor and tune the datastore during initial launch; (d) harden to industry best practice or Authority security standards.
- **2.5.3 Operational efficiency:** (a) housekeeping scripts to truncate dynamic files and remove old files (trace files, core dumps, audit and error logs); (b) **data purging and archival jobs** at an Authority-approved frequency; (c) scripts for database exceptions and basic troubleshooting (e.g. resource locking).

---

## 5. Non-functional rules at a glance

Annex C chapters 3 to 11 and 16 point to the matching chapters of Annex A to the Framework Agreement (FA). See [shared-requirements.md](shared-requirements.md) for the FA chapters 4 and 7 text and the MCC, service level and AI rules.

| Rule | What it says | Source |
|---|---|---|
| Security classification | Up to RESTRICTED (SENSITIVE HIGH); PSDSRC compliance required | Q29 |
| Encryption at rest | File-system-level, Authority-approved standards, all stored data | A3 2.2.3 |
| Availability and performance | High availability, scalability, monitoring and alerts; tuned read/write; peak load; log performance | A3 2.2.1, 2.1.6 |
| Backup and recovery | Meet Authority RTO/RPO (e.g. daily full hot, monthly full cold). MCC has no central managed backup; use AWS managed database native features | A3 2.5.2 b; Q142 |
| DMZ batch | Hourly; structured text only; file name rules; no scripts; no binary types | A3 2.4.2 |
| DMZ real time | Agree architecture before technical design completes | A3 2.4.3 |
| Transition | At least two mock runs, schedule three weeks before each; end-to-end testing | A3 2.1.4, 2.1.5 |
| Design acceptance | Datastore design, interface specs and transition plans accepted before technical design completes | A3 2.1.3 |
| Handover | Documentation, housekeeping, purging and archival, hardening | A3 2.5 |

---

## 6. Size

The sized part is the **interfaces only**: 50 with NGEMR and 150 with OSIT systems, at 30 UoW each, counted **per direction** (Attachment A3-1; Q128). Attachment A3-1 labels the work "FHIR / API / SFTP Interface" and describes the 150 as interfaces to "other OSIT Applications on MCC and on OSN".

| Interfaces | Count | UoW each | UoW |
|---|---|---|---|
| NGEMR and Medical Datastore | 50 | 30 | 1,500 |
| Medical Datastore and OSIT systems | 150 | 30 | 4,500 |
| **Total** | **200** | | **6,000** |

- The 6,000 UoW does **not** cover the Datastore build, the Integration Component, data migration, AWS Direct Connect, the landing zone or non-functional requirements. For stable requirements the Authority does **not estimate UoW**, and **we quote manpower** (Q129; Annex C Table 3-1 points to Attachment A7-1 for the Datastore).
- Q128 (b): the Contractor works with the Authority to implement the necessary **error handling, retry and monitoring**. It is not stated whether this sits inside the 30 UoW per interface or is extra.
- Interfaces are one direction. Two-way exchanges (e-HR, ES Medlog, Q138) therefore consume two interfaces each. How many of the 200 are two-way is not stated.
- Compare: MSI about 10,000 UoW, LWBS 4,000 UoW.

---

## 7. Timeline and service levels

Annex C A6; 13.2 as revised. Each phase ends on a fixed date (Table A6-1). The Authority may set another date in writing at least 2 months ahead. **Assumed dates** move RFQ dates by 3 months for a Jan 2027 start (confirm after award). The Datastore and Integration Component carry the **NGEMR integration test**, the one milestone due at the end of Inception.

| Milestone | Assumed | RFQ date | Duration | Must be true |
|---|---|---|---|---|
| Before technical design completes | Not dated | Before technical design completes | n/a | Datastore design documentation, each interface specification and transition plans submitted and accepted (A3 2.1.3). DMZ real-time architecture agreed (A3 2.4.3). |
| Phase 1: Inception | May 2027 | Feb 2027 | 5 mo | MDS: architecture design and development approach defined. Integration Component: required interfaces and development approach defined. NGEMR: initial integration testing done for MSI and MDS through the Integration Component. Requirements signed off in workshops (Q143). |
| Data lineage tool | Towards end 2026 | Towards end 2026 | n/a | Authority's tool planned to go live. A calendar date; it does not move with our start (Q127). |
| Phase 2: Build | Sep 2027 | Jun 2027 | 4 mo per A6 (see note) | MDS: over 60% of structure, schema and objects. Integration Component: over 60% of interfaces and components. |
| Phase 3: Build | Mar 2028 | Dec 2027 | 6 mo per A6 (see note) | MDS: 100% of structure, schema and objects. Integration Component: **"more than 100%"** as the table prints it. |
| Before cut-over | Not dated | Before cut-over | n/a | At least two mock runs, schedule sent three weeks before each (A3 2.1.5) |
| Phase 4: Training, ready to deploy | Jul 2028 | Apr 2028 | 4 mo | On-site acceptance (including datastore acceptance test, A3 2.2.2), data migration, performance and security testing done |
| Phase 5: Go-live | Oct 2028 | Jul 2028 | 3 mo | Datastore and Integration Component live in production |
| Stabilisation ends | Jan 2029 | Oct 2028 | 3 mo | 3 months fixed-price stabilisation |

**Note on Phase 2/3:** Q89 (asked about MSI/LWBS) says Phase 2 is 6 months and Phase 3 is 4, which contradicts the A6 end dates. It may not apply to the Datastore and Integration Component. Not confirmed.

**Service level (Annex C 17.1, 19; Tables 18-1, 18-4):** Mission Critical (High): **99.90% availability**. Per Q52, mission-critical systems including the Datastore and Integration Component have **Severity 1 response in 15 minutes and recovery within 4 hours**. Standard support is Mon to Fri 0800 to 1800, with 24/7 operating hours and out-of-hours on-site service when required. MCC access is restricted to the project office (Q71). See [msi.md](msi.md) section 6.2.

---

## 8. DSTA clarifications by topic

| Topic | What DSTA said | Source |
|---|---|---|
| Final requirements | Contractor refines requirements with the Authority after award and develops from the approved version. Requirement workshops and sign-off happen in Phase 1. No detailed baseline requirement documents or review SLA were promised. | Q24, Q143 |
| How files flow | NGEMR produces each file in the format the destination OSIT system needs. Component receives, copies to MDS, forwards as is. Only MSI data is shaped. Files encrypted and decrypted for scanning. | Tender brief item 2; Q139 |
| Near real-time | For OSIT systems needing it, the Contractor builds APIs with the Authority. | Tender brief item 3 |
| Separate ingestion | MSI and LWBS still need NGEMR data ingested separately for their business requirements. | Tender brief item 4 |
| What is not needed | No FHIR NGEMR to MDS. No real-time streaming for now. No CSV-import function (A3 2.2.13 amended). | Tender brief items 6 to 8; Q135 |
| Interface style | API and SFTP; batch and real-time. Worked out with the NGEMR team after award. OSIT exchange can use API as well as flat files. | Q131, Q132, Q141 |
| Direction | Traffic between MDS and e-HR / ES Medlog is two-way. "Other systems" are also listed in 2.3.9. | Q138 |
| Unstructured data | Included. MCC applications fetch it from MDS. Load as is; no transformation or clinical-entity extraction, except where a military system needs it. Diagnosis codes are already stored in standard terminology. No need to interface migrated data to OSIT systems. | Q130, Q133, Q140 |
| Landing zone | The Contractor sets up and configures a **new landing zone VPC specifically for medical** in MCC, together with the Authority. Use MCC tech stack and common services (including infrastructure as code). | Q45, Q47, Q136, Q137 |
| Size | 6,000 UoW covers interfaces only, one direction each. Everything else is quoted as manpower. Contractor works with the Authority to implement error handling, retry and monitoring. | Q128, Q129 |
| Data lineage | Authority's lineage platform planned to go live towards end 2026. | Q127 |
| Enterprise Data Portal | Requirements worked out after PO award. | Q134 |
| Backups | No central managed backup service; architect from the AWS managed database native features. | Q142 |
| Mock runs and defects | Change requests are not applicable during implementation. Contractor may propose alternatives to secure the cut-over. Defects triaged jointly because both parties staff the squad. | Q144, Q145 |
| Compliance documents | The Authority will not hand over compliance manuals or standards before bid. Contractor proposes best practices, scored in proposal evaluation. | Q77 |
| Data sensitivity | RESTRICTED (SENSITIVE HIGH); PSDSRC applies. | Q29 |
| Support | 24/7 operation, Severity 1 response 15 minutes, recovery within 4 hours. On-call default. | Q52, Q71 |

---

## 9. Open questions and discrepancies

| # | Question | Why it matters | Source |
|---|---|---|---|
| 1 | **How does NGEMR data reach the Datastore?** Attachment A3-1 is headed "FHIR / API / SFTP", but DSTA says no FHIR is needed and the style is API and SFTP. Push vs pull and timing are decided after award. | Changes interface design and effort. | A3 2.3.7, Attachment A3-1; tender brief item 6; Q131, Q141 |
| 2 | **How will Epic-related access be provided?** Extracting NGEMR data may rely on Epic interfaces. DSTA decided we need not sign Epic agreements, so the route is unclear. | Same access question as MSI (msi.md open question 2). | DSTA email (not yet filed) |
| 3 | **How many interfaces does each OSIT system need?** A3 gives one total of 150 for 16 systems. | Per-system counts change effort and build order. | A3 2.3.9 |
| 4 | What are the format and frequency for the Enterprise Data Portal, and is "Datahub" (A3 1.2.1 b, 2.2.11) the same thing? | The Datastore publishes metadata to it. DSTA says after award. | A3 2.2.11, 2.2.12; Q134 |
| 5 | **Will the lineage tool be ready when we need it, and who builds what?** Go-live is planned towards end 2026 (today is 2 Dec 2026) and our start is assumed for Jan 2027. Q127 asked whether we only configure and integrate or also build lineage capability. The answer gave only the go-live date. | Dependency on an Authority tool with a fixed date, and an unclear responsibility split. | Q127; A3 2.3.2 |
| 6 | **Who operates MCC, and who approves the landing zone?** We build it with the Authority. The RFQ says "a third party" operates MCC; the project lead says DSTA. | Approval route for the landing zone and VPC. | Annex C 2.2.3; Q136 |
| 7 | What is in Corrigendum 2 Attachment 3 (latest Scope of Work, not in our set)? | Appendix A3 may have changed. | Revision register |
| 8 | **"More than 100%" in Phase 3** for Integration Component interfaces and components. | Probably a typo for 100%. Confirm. | A6 Table A6-1 |
| 9 | **How many of the 200 interfaces are two-way?** Count is per direction. | Two-way exchanges could push the count above the 6,000 UoW baseline. | A3 2.3.8; Q128, Q138 |
| 10 | **Datastore, integration, migration and landing zone effort is unsized.** We quote manpower, with no UoW basis from DSTA. | Needs our own estimate, and a commercial position on how it counts against the percentage milestones. | Q129 |
| 11 | **"PES/MGS" vs "MCS":** which term applies to the data the interfaces carry, and does the schema need both (before and after 2028)? | Schema design and downstream compatibility. | A3 2.3.9; A1 Table 4 |
| 12 | Does Q89's Phase 2/3 swap apply to the Datastore and Integration Component? | Phase 2 (60%) and Phase 3 (100%) targets. | Q89; A6 |
| 13 | Is the OneNS connection in A3 the same as the one in A1 3.4.1 (assumed yes)? | Avoids building two feeds to OneNS. | A1 3.4.1; A3 2.3.9 |
| 14 | Who decides when the encryption impact analysis is "required"? | Unplanned analysis effort. | A3 2.2.3 |
| 15 | **DMZ rules vs "forward as is":** the DMZ allows only structured, system-generated text (fixed format or XML, no binary types), while NGEMR data includes unstructured data and MCC applications fetch unstructured data from MDS. Unstructured or non-text files need security vetting. | Which flows cross the DMZ, and whether unstructured data can reach OSIT systems on the MINDEF Internal Network at all. NGEMR must produce DMZ-compliant files. Our reading: MCC-side OSIT systems and MCC applications avoid the DMZ. Confirm. | A3 2.4.2; Q133, Q139, Q140 |
| 16 | **Direction of the other OSIT systems.** Q138 says other systems are in 2.3.9 beyond e-HR and ES Medlog, without stating which send data to the Datastore. | Inbound interfaces need ingestion design, validation and security scanning. | Q138 |
| 17 | **Are error handling, retry and monitoring inside the 30 UoW per interface?** Q128 (b) says to implement them "with the Authority" but not whether they are separately sized. | Possible under-sizing of the 200 interfaces. | Q128 |
| 18 | **Clause references in clarifications point outside A3.** Q45, Q47 and Q136 cite "2.2.5" and "2.1.1 architecture diagram" for Direct Connect and the landing zone. A3 2.2.5 is about LWBS data, but Annex C 2.2.5 (NGEMR traffic through a Landing Zone, then MCC Common Services) matches, as does Annex C 4.3 S/N 4 (IaC) for Q137. See [shared-requirements.md](shared-requirements.md). The Direct Connect scope still rests on the Q answers, since the Annex C architecture diagram (Figure 2-1) was not in the pasted text. | Scope for Direct Connect and the landing zone sits in Annex C, not A3. | Q45, Q47, Q136, Q137 |
| 19 | **No compliance manuals before bid** (Q77), yet security, logging, encryption and DMZ specifications drive the work. | We must size security engineering on assumptions, and the proposal quality is scored. | Q77 |
| 20 | **No change requests during implementation** (Q144), and no SLA for the Authority's verification turnaround during mock runs. | Extra mock runs or delays on the Authority side are our risk unless we propose an alternative. | Q144, Q145 |
| 21 | **Backup design:** monthly full cold backup to immutable storage is not native in some managed database services (Q142 question). DSTA answered only that we architect it. RTO and RPO values are not given ("e.g. daily full hot, monthly full cold"). | Cost, design and test effort. | A3 2.5.2 b; Q142 |
| 22 | **Cut-over strategy and critical-dataset prioritisation** (A3 2.1.2, 2.1.3) are ours to propose, without a stated cut-over window or downtime tolerance. | Drives the mock run plan and migration design (Appendix A7). | A3 2.1.2, 2.1.3 |
