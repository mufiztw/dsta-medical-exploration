# 01. Drivers, constraints and quality attributes

**Baseline:** requirements at commit `fbf111c`, analysed 2026-12-02. **Status:** Hypothesis unless a row says Fact.
**IDs:** see the scheme in the `analyse` skill. `MSI-T3-15` is A1 Table 3 item 15, `MSI-ST-n` is MSI user story n, `Qn` is a DSTA clarification, `OQ-*` is an open question, `A-nn` is an assumption.

## 1. Functional scope per system

| System | Scope (Fact, from the requirements) |
|---|---|
| **MSI** | SAF medical practitioners record military-specific outcomes (fitness, classification, board, injury claims) in clear inside MSI, opened from NGEMR by context switch. Nine modules, 58 preliminary stories in 12 epics, about 10,000 UoW. MSI is the single source of truth for MSI data and sends a closed-loop read receipt to NGEMR. Endorsement and waiver workflows route to higher authorities. Patient Lists are built in MSI and sent to NGEMR with NRIC and Form ID only. (`MSI-A1-1.1`, `MSI-T3`, `MSI-T4`) |
| **LWBS** | The SAF business continuity system. When NGEMR and its recovery tools are offline, about 650 users (325 concurrent) search patients and read records, with NGEMR and MSI notes together, from the Medical Datastore. Not a backup of the Datastore. About 4,000 UoW across 26 stories. (`LWBS-A2-1.1`, `LWBS-A2-2.2.2`) |
| **Medical Datastore and Integration Component (MDS)** | The Datastore holds harmonised, longitudinal servicemen data from NGEMR, MSI and migrated PACES 3. The Integration Component moves data between the Datastore, NGEMR, MSI, LWBS, Analytics and 16 OSIT systems (about 200 interfaces, 6,000 UoW for interfaces only). (`MDS-A3-1`, `MDS-A3-2.3`) |
| **Medical Analytics (ANA)** | New dashboards, reports, data engineering and advanced analytics for military-sensitive use cases, built from scratch on MCC. About 11,000 UoW estimated, depends on use cases signed off in Phase 1. Not clinical decision support. (`ANA-A4-1`, Q153, Q154) |
| **Data migration (MIG)** | The incumbent extracts PACES 3 (about 191.8 million records, about 2 TB, pipe-delimited flat files). We convert, transform, load and reconcile into the Datastore. No rollback. Quoted as manpower, not UoW. (`MIG-A7-1`, `MIG-A7-3`) |
| **Shared (SHR)** | MCC hosting, security and non-functional rules, AI, service levels, stabilisation, contract terms in co-development. (`SHR-C-2.2`, `SHR-FA4`, `SHR-FA7`) |

## 2. Hard constraints (Fact)

Violating one of these is a **finding**, not a design choice.

| ID | Constraint | Source |
|---|---|---|
| C-01 | Micro-frontends and microservices; Single Page Application; Domain Driven Design on REST microservices; **no iframes** unless approved; no client installs | `SHR-C-4.3-2`, `SHR-C-4.3-3` |
| C-02 | Build and host on **MCC (AWS)** using the approved tech stack and Common Services; deviations need written agreement | `SHR-C-2.2.1` |
| C-03 | **All traffic, including between Systems, routes through MCC Common Services** (e.g. Transit Gateway); NGEMR traffic enters via a **new medical landing zone VPC** | `SHR-C-2.2.4` to `2.2.6`, Q136 |
| C-04 | MCC access only from the **project office** with Approved Equipment; on-call is the default out of hours | `SHR-C-2.2.7`, Q71 |
| C-05 | **Infrastructure as Code**, same configuration across dev, test, prod, **blue/green** for changes | `SHR-C-4.3-4` |
| C-06 | Service levels: MSI, Datastore and Integration Component **99.90%**, RTO 4 h, RPO 15 min; LWBS **99.50%**, RTO 4 h, RPO 15 min; Analytics **95.00%**; Severity 1 response 15 min | `SHR-C-17.1` |
| C-07 | Data classified up to **RESTRICTED (SENSITIVE-HIGH)**; PSDSRC measures apply | Q29 |
| C-08 | Sensitive-High data **stays in the Singapore region**; any LLM for RESTRICTED data hosted locally on MCC; external tools only OFFICIAL (CLOSED) | tender brief slide 37, Q64, Q67 |
| C-09 | **NRIC identifies people**; masking depends on system and use case; PDPA applies | Q44, `SHR-FA4-4.4` |
| C-10 | Logs kept **12 months or more**, persisted in a text file and a database table, piped to central logging; retrieval **1 calendar day (up to 3 months old) or 5 (older)**; audit "who, what, when, where" | `SHR-FA7-6.6`, `SHR-FA7-6.7` |
| C-11 | Every file uploaded to MCC scanned with the **Secure File Scanning** tool | `SHR-C-4.3-1` |
| C-12 | Batch files across the DMZ: **hourly**, structured text only (fixed format or XML), file name under 50 characters, no wildcards, no scripts, no binary types | `MDS-A3-2.4.2` |
| C-13 | **No FHIR** between NGEMR and the Datastore; **no real-time streaming** for now; unstructured data loaded as is | tender brief items 6, 7, Q130, Q140 |
| C-14 | MSI to NGEMR: **Epic Subspace (FHIRcast)** for context, **FHIR API** for data, Interconnect (OAuth 2.0) for sign-in; persistent WebSocket; manage interrupted workflows | `MSI-A1-3.4.2` |
| C-15 | Browsers: **Microsoft Edge and HP Sure Click Enterprise Secure Browser**, at least 1920 x 1080; **no external hyperlinks**; external web resources via APIs, not UI | Q39, Q43, Q70, Q72, Q78 |
| C-16 | **One editor at a time** for a patient's MSI entry and for a Patient List; many viewers allowed | `MSI-T3-15`, `MSI-T3-39` |
| C-17 | Migration: **no rollback** (new datastore); at least **5 conversion trials per batch** and **2 loading trials**; staging in controlled zones | `MIG-A7-3.5h`, `MIG-A7-3.5i`, Q198, Q200, Q201 |
| C-18 | **CDS algorithms are supplied by the Authority**, aimed for end Feb 2027, may be refined during development | Q96, Q108, Q120 |
| C-19 | MCC has **no central managed backup**; build backups from AWS managed database native features | Q142, tender brief |
| C-20 | Onboard to the Authority's **AFE Cyber Monitoring**; cyber incident clocks: containment 2 h, interim 8 days, eradication 1 month | `SHR-FA7-10.1`, `SHR-FA7-6.8` |
| C-21 | Production data in non-production needs **explicit Authority approval** | `SHR-FA7-4.4`, `SHR-FA7-5.1(d)` |
| C-22 | Systems may not contain external hyperlinks to the internet; English (Standard Singapore English) only | Q78, Q221 |

## 3. Quality-attribute scenarios

Format: source, stimulus, artefact, environment, response, measure. Numbers come from the requirements unless marked Assumption.

| ID | Attribute | Scenario | Measure | Basis |
|---|---|---|---|---|
| QAS-01 | Availability | Users reach MSI, Datastore, Integration Component in normal operation | 99.90% over 30 days (about 43 min unplanned downtime), MCC outages excluded | Fact `SHR-C-17.1`, Q69 |
| QAS-02 | Availability | Clinician opens LWBS during an NGEMR outage | 99.50% (about 3.6 h per 30 days) | Fact |
| QAS-03 | Availability | Analyst opens Analytics | 95.00% (about 1.5 days); full outage is Severity 3 | Fact |
| QAS-04 | Recoverability | Datastore or MSI database lost | RTO 4 h, RPO 15 min, restore tested on a schedule | Fact; test cadence Assumption A-12 |
| QAS-05 | Operability | Severity 1 incident | Response 15 min, first update within 30 min then hourly, recovery within 4 h | Fact `SHR-C-17.1` |
| QAS-06 | Capacity | 600 concurrent MSI users at peak burst across camps | See capacity model: about 117 API RPS steady and 234 peak (Assumption); p95 target to set | Fact (users); RPS Assumption A-03 |
| QAS-07 | Capacity | 325 concurrent LWBS users | About 63 API RPS steady, 127 peak (Assumption) | A-03 |
| QAS-08 | Auditability | Investigator requests logs | Up to 3 months old in 1 calendar day, older in 5; 12-month minimum retention | Fact |
| QAS-09 | Security | Cyber incident | Immediate containment 2 h, interim 8 calendar days, eradication 1 month | Fact |
| QAS-10 | Modifiability | Admin changes a non-CDS form field | No backend code change; CDS and NGEMR-bound logic unaffected; change tracked and previewed | Fact `MSI-T3-12`, `MSI-ST-6` to `12` |
| QAS-11 | Interoperability | Clinician changes patient in NGEMR | MSI context follows without second login; in-progress work is prompted, not lost | Fact `MSI-A1-3.4.2.4`, `MSI-ST-3` |
| QAS-12 | Deployability | Platform or service change | Blue/green with identical configuration; rollback within the Severity 1 recovery window | Fact `SHR-C-4.3-4`; window Assumption |
| QAS-13 | Data residency | Sensitive-High data processed, including by AI | Stays in the Singapore region; no cross-region LLM | Fact |
| QAS-14 | Batch | OSIT file crosses the DMZ | Hourly; structured text; name under 50 characters; failures to an error file and reprocess | Fact `MDS-A3-2.4.2`; error file Fact `SHR-FA4-4.10` |
| QAS-15 | Observability | Cross-service failure in production | Trace, correlation ID and a recent-change marker identify the failing hop in minutes | Hypothesis, validate in pilot |
| QAS-16 | Integrity | NGEMR asks to close an encounter | Close allowed only after the MSI read receipt, override justified and audited | Fact `MSI-A1-1.2.3.4` |
| QAS-17 | Resilience | Epic or NGEMR unavailable while a clinician works in MSI | Drafts preserved, receipts retried, no data loss, clear user message | Hypothesis |
| QAS-18 | Continuity | NGEMR down during cyber incident or wartime | LWBS serves patient search and records from the Datastore without NGEMR | Fact `LWBS-A2-1.1` (design open) |

## 4. Capacity model (derivation shown; not a Fact)

The RFQ gives user numbers only (Q112: no requests-per-second study). Method: `interactions per second = concurrent users ÷ (think time + response time)`, then `API RPS = interactions per second × API calls per interaction`, then a peak factor. Little's Law gives in-flight requests: `in-flight = RPS × average API latency`.

**Assumptions (A-03):** response time 0.5 s per interaction, 4 API calls per interaction, peak factor 2, average API latency 0.3 s. Think time is the main unknown, so three cases:

| System | Concurrent users | Think time | Interactions/s | API RPS steady | API RPS peak (×2) |
|---|---|---|---|---|---|
| MSI | 600 | 10 s | 57.1 | 229 | 457 |
| MSI | 600 | **20 s (base)** | 29.3 | **117** | **234** |
| MSI | 600 | 30 s | 19.7 | 79 | 157 |
| LWBS | 325 | 10 s | 31.0 | 124 | 248 |
| LWBS | 325 | **20 s (base)** | 15.9 | **63** | **127** |
| LWBS | 325 | 30 s | 10.7 | 43 | 85 |

- **Base-case in-flight requests (Little's Law):** MSI 117 × 0.3 ≈ 35 steady, about 70 at peak. LWBS 63 × 0.3 ≈ 19, about 38 at peak.
- **Patient List:** fewer than 50 concurrent users and fewer than 1,000 lists (Q98), negligible against the above; file scanning and transfer are the cost, not request rate.
- **Interfaces:** about 200 interfaces with hourly DMZ windows; volume is driven by file size, not request rate. File volumes are unknown (OQ-MDS-02).
- **Use:** size for the **peak at 10 s think time** (MSI about 460 API RPS, LWBS about 250) as the upper planning bound, and confirm with a load test (ADR-0023). Replace with measured data as soon as it exists.

## 5. Availability arithmetic (MSI critical path)

Serial hard dependencies multiply. Critical path for a clinician: micro-frontend shell, patient-context service, msi-core, database. With each at **99.95%** the product is `0.9995⁴ = 99.80%`, **below the 99.90% target**. To reach 99.90% the four components must average **99.975%** (`0.99975⁴ = 99.90%`), or the design must reduce serial hard dependencies or add redundancy.
Implications (Hypothesis, see ADR-0001, ADR-0003): multi-AZ for every tier, no synchronous call from msi-core to the integration edge (async via outbox), CDS in-process, static assets served without a service dependency, and a clear exclusion list (MCC, Common Services, Epic/NGEMR, Authority third party per Q23, Q69). Epic and NGEMR sit **outside** our measured availability but inside the clinician's experience, so degraded modes matter (QAS-17).

## 6. Assumption log

| ID | Assumption | Owner | How to validate |
|---|---|---|---|
| A-01 | Start in Jan 2027 and RFQ dates shift three months (Oct 2026 start estimated by DSTA) | Project lead | Contract award notice |
| A-02 | MCC runs in a Singapore AWS region with at least two availability zones; cross-region DR may be unavailable because of residency | Platform lead | Appendix A5, MCC team |
| A-03 | Capacity model inputs: 0.5 s response, 4 API calls per interaction, 10 to 30 s think time, peak factor 2, 0.3 s average API latency | Architecture | Workshop with MOs; early load test |
| A-04 | A managed relational database from the MCC whitelist is available per service | Platform lead | Appendix A5 |
| A-05 | The MCC whitelist includes an APM, central logging forwarder and message queue or event bus | Platform lead | Appendix A5 |
| A-06 | Approvers are resolved by routing rules (FFI type, unit, vocation) held as configuration | Product owner | Phase 1 workshops |
| A-07 | NGEMR can raise an event or be polled when NGEMR data behind an MSI form changes (`MSI-T3-18`) | Synapxe | Q101 spec |
| A-08 | Timeouts and escalation periods for approvals are not specified; defaults are a proposal | Product owner | Workshops |
| A-09 | The Authority-supplied CDS rules can be packaged as a versioned artefact (data or code) | Authority | CDS delivery by end Feb 2027 |
| A-10 | The MCC tech stack includes object storage for unstructured data and manifests | Platform lead | Appendix A5 |
| A-11 | Edit-lease timeout of about 15 minutes with heartbeat is acceptable to clinicians | Product owner | Workshops |
| A-12 | Backup restore tests run quarterly and after major changes | Operations | Agreement with Authority (`SHR-FA4-4.13`) |
| A-13 | The Authority's central logging facility accepts forwarded structured logs and audit events | Authority | Log onboarding spec |
| A-14 | The same pipeline framework can serve Integration Component and Migration (reuse) | Architecture | Spike |

## 7. Open questions (deduplicated, with who can answer)

| ID | Question | Can answer | Source |
|---|---|---|---|
| OQ-SHR-01 | Which FA chapter 7, 8 and 4 clauses apply to MCC-hosted systems? Need a written applicability matrix | DSTA | `SHR-FA7` |
| OQ-SHR-02 | What is the System Data Security Risk Level (drives field-level encryption, masking, partitioning)? | DSTA | `SHR-FA4-4.4.1` |
| OQ-SHR-03 | How does Epic clause 5.3 stand contractually given the DSTA email waiver (not filed)? | DSTA, legal | `SHR-C-5.3` |
| OQ-SHR-04 | Approval route for production data in non-production (migration trials, testing) | DSTA | `SHR-FA7-4.4` |
| OQ-SHR-05 | Which APM, logging, test and scanner tools are whitelisted (Appendix A5)? | MCC team | Q172, Q176 |
| OQ-SHR-06 | What does the revised Section F (Corrigendum 2) say; what is in Corrigendum 2 Attachment 3? | DSTA | Corr. 2 Q1 to Q7 |
| OQ-MSI-01 | Epic access route without signing Epic agreements; Hyperdrive version | DSTA, Synapxe | Q99, DSTA email |
| OQ-MSI-02 | How is "over 20% of backlog done" measured (items or UoW), and who accepts it? | DSTA | A6, Q89 |
| OQ-MSI-03 | Phase 2/3 durations: 4 and 6 months (A6) or 6 and 4 (Q89)? | DSTA | A6, Q89 |
| OQ-MSI-04 | Effect of late CDS delivery on milestones and KPI 1 | DSTA | Q96 |
| OQ-MSI-05 | NGEMR test environment availability date | Synapxe | Q59, Q99 |
| OQ-MSI-06 | How does the Patient List file reach NGEMR? | DSTA, Synapxe | Q106 |
| OQ-MSI-07 | Does MSI integrate directly with SAF systems and MINDEF Data Centre ("directly" in A1 1.2.3.5)? | DSTA | `MSI-A1-1.2.3.5` |
| OQ-MSI-08 | Who owns the MCC to MOH Intranet path? | DSTA | `MSI-A1-3.4.1.1` |
| OQ-MSI-09 | Read-receipt FHIR resource and schema; authentication framework deadline | Synapxe, Epic | Q101, Q102 |
| OQ-MSI-10 | Provisioning trigger and SLA; inactivity period; how NGEMR determines SAF status | DSTA, Synapxe | Q103, Q104, Q118 |
| OQ-MSI-11 | Form customisation scope: metadata designer? who? approval gates? | Workshops | Q97, Q124, Q222 |
| OQ-MSI-12 | SIDS interface for the SIMAT: protocol, network, owner, data. Not in the interface lists or sizing (our finding) | DSTA | `MSI-T4-7`, `MSI-ST-44` |
| OQ-LWBS-01 | Data freshness target; how LWBS stays up when NGEMR is down | DSTA | `LWBS-A2-1.1`, stories 24 to 26 |
| OQ-LWBS-02 | Read via Integration Component or directly from the Datastore? | DSTA | tender brief item 2 |
| OQ-LWBS-03 | Break-glass access when Active Directory is unavailable during a continuity event (our question) | DSTA | `LWBS-A2-2.2.1-5` |
| OQ-MDS-01 | How and when does NGEMR data reach the Datastore (push or pull, API or SFTP)? | Synapxe | Q131, Q141 |
| OQ-MDS-02 | Interfaces per OSIT system; how many are two-way; are error handling, retry, monitoring inside the 30 UoW? File volumes | DSTA | `MDS-A3-2.3.9`, Q128 |
| OQ-MDS-03 | Enterprise Data Portal format and frequency; is "Datahub" the same thing? | DSTA | Q134 |
| OQ-MDS-04 | Will the lineage tool be ready; who builds what? | DSTA | Q127 |
| OQ-MDS-05 | DMZ rules versus forwarding unstructured data as is | DSTA | `MDS-A3-2.4.2`, Q133, Q139 |
| OQ-MDS-06 | Who operates MCC and approves the landing zone? | DSTA | `SHR-C-2.2.3`, Q136 |
| OQ-ANA-01 | Real use cases and scope; "rebuild" wording versus Q150, Q210 | DSTA | `ANA-A4-1.3` |
| OQ-ANA-02 | HEALIX scope and split; overlap of our 12 ML models with HEALIX's 12 | DSTA, Synapxe | Q146, Q158 |
| OQ-ANA-03 | Warehouse merged with the Datastore or separate? | Us (propose) | Q147 |
| OQ-ANA-04 | Real-time versus batch; MLOps depth | Workshops | Q159, Q165 |
| OQ-MIG-01 | Extract timeline, success metrics, cleansing ownership, legacy read-only status, cut-over downtime | DSTA, PACES 3 team | Q193, Q195, Q199, Q200 |
| OQ-GEN-01 | Number of batches per migration (trial count is open-ended) | Us, DSTA | Q179 |
