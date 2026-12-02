# Medical Analytics Requirements

**Status:** Preliminary. Annex C Appendix A4 is "preliminary and illustrative". Only requirements the Authority formally approves are the basis for development (A4 note to suppliers; Q24).

**Sources:** Annex C Appendix A4 and Attachment A4-1 (original text with Corrigendum 1 changes applied); Corrigendum 1 Attachment 1 (cited as Q numbers); tender brief Q&A and slide 37, 13 May 2026; Annex C A6 (timeline) and Figure 2-1.
**Tags:** **Fact** = stated in RFQ or Corrigendum 1. **Assumption** = our reading, to confirm with DSTA.
Related: [medical-datastore-integration.md](medical-datastore-integration.md) (the data source), [msi.md](msi.md) (data it analyses).

## Contents
1. What Medical Analytics is and scope
2. Platform landscape: what is built where
3. Phases and scope of work
4. General requirements for reports and dashboards
5. Data architecture, tooling and method
6. How it connects
7. Size
8. Timeline and service levels
9. DSTA clarifications by topic
10. Open questions and discrepancies

---

## 1. What Medical Analytics is and scope

- The dashboards, reports and data engineering behind SAF **clinical, operational and strategic decisions**. We **build it from scratch**: DSTA wants the existing platform (built about five years ago) overhauled and modernised, with **no migration of existing use cases** (Q148 to Q150, Q210).
- The Contractor **co-designs, co-develops, co-implements and co-operationalises** a comprehensive solution (A4 1.1):
  - **Frontend analytics:** operational dashboards, interactive reports, clinical performance indicators, self-service business intelligence.
  - **Backend data engineering:** ingestion pipelines, ETL/ELT, data quality, metadata management, and a **scalable enterprise data warehouse**.
  - **Advanced analytics:** AI, machine learning services, **agentic AI**. Modern AI/ML tools are "expected, and important" (Q148).
  - **Data governance and approval workflow** (where applicable) for data sharing and data requests.
- **Not clinical decision support:** Medical Analytics supports neither clinical decision-making nor decision automation (Q153).
- **Standalone system** for data and analytics (Q154; Figure 2-1).
- **Users are not fixed.** They depend on the use cases: a small group of medical users, or the wider MINDEF/SAF ground users (Q151). **Assumption.**

### Our scope vs others
| Part | Who | Notes |
|---|---|---|
| Analytics needing military-sensitive data | **Us**, on an internal platform on MCC using the MCC tech stack | Ingests from NGEMR, MSI and OSIT systems via the Medical Datastore (A4 1.2 iii) |
| Analytics without military data | EPIC Cogito (third party) or HEALIX (Synapxe) | We work with the Authority to identify these (A4 1.2 ii) |
| Heavy work inside HEALIX (building ML models, data engineering) | HEALIX team | Contractor and Authority build the front-end dashboards (Q163) |
| EPIC Cogito | Third party | Outside our scope |

### Out of scope
EPIC Cogito, and the heavy lifting inside HEALIX (Q163; tender brief slide 37). Migration of existing use cases and reports.

---

## 2. Platform landscape: what is built where (A4 1.2)

- NGEMR onboards in **Jul 2028 (estimated)** and has its own business intelligence platform, **EPIC Cogito** (A4 1.2 i). The Authority also onboards **HEALIX**, a standardised, secure environment for public healthcare entities and government agencies to run analytics.
- **EPIC Cogito:** NGEMR transactional data, RESTRICTED (SENSITIVE-HIGH). **No MSI data.**
- **HEALIX:** managed by Synapxe. Selected NGEMR, whole-of-government (WoG) and NEHR data. **No MSI data.** HEALIX team builds the Authority's data lake and up to **12 predictive models** (Q146). Any other work is done jointly by the Authority and the Contractor.
- **Medical Analytics (ours):** the only platform that uses MSI data. Sensitive-High data **stays in Singapore** (see section 4).
- A **joint analytics workgroup** with DSTA decides which use case is built on which platform, using the criteria in tender brief slide 37. Scope on HEALIX is confirmed after award (Q158). The Contractor and Authority run requirement workshops to identify use cases and choose the platform for each (Q146).

---

## 3. Phases and scope of work (A4 1.3, 2)

### 3.1 Requirements review and gathering (A4 1.3)
- Review the existing solutions: **135 reports** built in Clinical Performance Management (CPM) and Sunrise Clinical Manager (SCM), and **12 use cases** built in QlikSense (visualisation), Informatica (ETL) and Python (AI/ML), hosted on premises. Purpose: identify which remain relevant and what enhancements are needed, **"for a full rebuild"** (RFQ wording; see open question 1).
- Identify **new** reporting requirements and use cases.
- Clarified: the review covers the **data fields in each report**, which users download as CSV or Excel. No migration (Q167). Assume nothing carries over; gather a full fresh set of requirements (Q160). The 12 use cases are examples only (Q210).

### 3.2 The 12 example use cases (Figure A4-2, Annex C PDF p.81)
Past analytics use cases, shown for reference and **not to be rebuilt or migrated**: monitoring tobacco use, chronic disease, clinical load optimisation, mosquito population tracking, suicidality risk, MSK injury management, analytics for DOV review, health of the SAF, RSN ops health, RSAF ops health, medical training, infectious diseases. The figure colour-codes them as policy, operations and surveillance use cases.

### 3.3 Phase 1: Pre-development (A4 2.1)
- Understand requirements, groom the backlog, user research and interviews, product conceptualisation, review existing use cases, identify new ones.
- Scope and scale depend on the use cases and reports the Authority approves. **Target: 12 use cases and 120 data reports at go-live** (Attachment A4-1).
- Finalise scope for approved use cases, estimate effort and team size, composition and structure for Phase 2, finalise the implementation plan with the Authority, and **ramp up manpower accordingly**.
- **Assume no use case is identified yet.** We work with the Authority to find use cases with a strong value proposition, and the Authority approves them. This is required **before we can scale up the team**, which is based on the equivalent UoW of the finalised requirements (Q154, Q155, Q162).
- Intensity of stakeholder engagement: for us to propose (Q162). Number of users or personas in research: after requirement gathering (Q168).

### 3.4 Phase 2: Development (A4 2.2)
Agile development. Go-live estimated **Jul 2028** (source date). Real-time vs batch, and production-grade ML (training, retraining, MLOps) vs lighter AI-assisted analytics, depend on the signed-off use cases (Q159, Q165).

### 3.5 Phase 3: After go-live (A4 2.3)
- Continue improving; **aim to identify and deliver 4 new use cases each year**.
- Run **day-to-day operations and support**.
- **Annual review** with the Authority for requirement forecasting, adjusting team size and composition.

---

## 4. General requirements for reports and dashboards (A4 3)

### 4.1 Report operating requirements (A4 3.1, subject to technical feasibility of the tech stack)
| # | Requirement |
|---|---|
| i | Authorised users create, modify and delete their **personal report templates**. |
| ii | Authorised users customise report elements: data fields, charts, other visualisations. |
| iii | Authorised users **share** a personal report to another user or user group, and remove the sharing. |
| iv | Developers create **User Groups** in the reporting tool to disseminate reports, defined by (a) individual identifiers (name, appointment, reporting tool User ID or NGEMR ADID) or (b) appointment-based identifiers (unit, vocation, role). |
| v | Authorised users **run reports on demand**, and filter and regenerate them using available filters. |
| vi | The Contractor complies with prevailing directives and policies on data protection and security. |

### 4.2 Data and analytics self-service (A4 3.2)
Authorised users can create a **data self-service function** to explore and analyse data they have access to, **preferably using AI**. It could be built on an Authority-furnished platform or tool. Natural-language query vs guided exploration: for us to propose, considering security requirements for processing SENSITIVE HIGH data in the local region (Q212).

### 4.3 Access control (A4 3.3, subject to technical feasibility of the tech stack)
| # | Requirement |
|---|---|
| i | **Role-based access control** limiting access to data streams, reports and features to what users' responsibilities need. |
| ii | **Unified role-based access** across reporting and dashboards. |
| iii | Access to sensitive-high information follows the Authority's data protection and security directives and policies. |
| iv | **Isolate / ring-fence** sensitive-high information from non-sensitive information where practicable. **Ad-hoc, time-bounded access** is defined and approved by the Authority (or its appointed party) before it is granted. |
| v | Collect **detailed logs** and **periodically review** actual access to sensitive-high reports and dashboards, and the users holding rights to them. |

Governance and security resourcing: dedicated role or embedded in architecture roles is for us to propose, with terms of reference and how a person can cover multiple roles without quality loss (Q161).

### 4.4 User training (A4 3.4)
Structured, **role-tailored** training covering report creation, customisation, report generation, access control and troubleshooting. Detailed user manuals, quick-start guides, FAQs and video tutorials (if applicable) for self-learning. Number of trainees, roles and sessions depend on the finalised use cases. We propose training methods to hit success metrics (Q151).

### 4.5 Data governance approval workflow (A4 1.1 iv, Q166)
Whether existing approval workflow systems or patterns can be reused for data request and sharing, and whether one monitoring dashboard per use case suffices, will be defined with the Authority during requirement gathering (Q166).

---

## 5. Data architecture, tooling and method (A4 4, 5, 1.2 iii)

- **Data architecture (A4 4):** (a) a sustainable, scalable data architecture and model, future-proofed, handling data growth and requirement growth **without affecting loading speed**; (b) maintain a **schematic diagram and data dictionary**.
- **Data warehouse (Q147):** whether to **merge with or separate from the Medical Datastore** is for us to propose. (The Medical Datastore must also support Analytics, A3 2.2.8.)
- **Tech stack (A4 1.2 iii):** MCC tech stack, unless the Authority agrees otherwise in writing.
- **Agile framework (A4 5):** we propose and agree the most suitable agile framework with the Authority and adopt its industry best practices.
- **Data residency:** Sensitive-High data **cannot be sent or stored outside the Singapore region**. For example, cross-region LLM models cannot be used (tender brief slide 37).

---

## 6. How it connects

Medical Analytics reads from the **Medical Datastore**, not from NGEMR or MSI directly. EPIC Cogito and HEALIX are separate platforms with their own data. Source: A4 1.2; Q158, Q163; Figure 2-1.

| From to | What moves | How | Source |
|---|---|---|---|
| Medical Datastore to Medical Analytics | NGEMR, MSI and OSIT data for reporting and analysis | Interface co-developed with the Authority | A4 1.2 iii; A3 1.1.2 e, 2.2.8; Q153 |
| NGEMR to EPIC Cogito | NGEMR transactional data, RESTRICTED (SENSITIVE-HIGH). No MSI data. | NGEMR's own analytics, built by a third party | Tender brief slide 37 |
| Selected NGEMR, WoG and NEHR data to HEALIX | Selected data for public-healthcare analytics. No MSI data. | HEALIX is standalone; Synapxe manages it | Tender brief slide 37; Q163 |

---

## 7. Size

Attachment A4-1 assumes **12 use cases and 120 data reports**: per use case 8 dashboards, 400 data transformations and 1 ML model, plus **120 simple reports in total** (not per use case). The RFQ states the total as 10,920 UoW, **rounded up to 11,000**. I re-added the counts and they match.

| Development object | Per use case | Count (12 use cases) | UoW each | UoW |
|---|---|---|---|---|
| Analytics Dashboard | 8 | 96 | 20 | 1,920 |
| Data Transformation | 400 | 4,800 | 1 | 4,800 |
| AI Model | 0 | 0 | 100 | 0 |
| ML Model | 1 | 12 | 150 | 1,800 |
| Report Export (Simple) | 120 in total | 120 | 20 | 2,400 |
| **Total** | | | | **10,920** (rounded up to 11,000) |

- The sizing is an **estimate**. DSTA says assume no use case is identified yet, so the real size comes from the use cases signed off in Phase 1 (Q154, Q155). The team scales on the effective UoW of the finalised requirements.
- The AI Model line is **0**, although the RFQ lists agentic AI and AI-assisted self-service, and DSTA says modern AI tools are expected and important.
- Q160 asked about the complexity mix of the 120 reports. DSTA gave no mix; we gather requirements fresh. The sizing treats them as flat "Simple" report exports (Q152 asked whether they are flat tables; the answer says reports, fields and platform are finalised in workshops).
- Compare: MSI about 10,000 UoW, LWBS 4,000, Datastore interfaces 6,000.

---

## 8. Timeline and service levels

Annex C A6; A4 2. Each phase ends on a fixed date (Table A6-1). The Authority may set another date in writing at least 2 months ahead. **Assumed dates** move RFQ dates by 3 months for a Jan 2027 start (confirm after award). Analytics has its own backlog targets, lower than MSI and LWBS early on, and finishes in Phase 4.

| Milestone | Assumed | RFQ date | Duration | Must be true |
|---|---|---|---|---|
| Phase 1: Inception | May 2027 | Feb 2027 | 5 mo | Workshops done, backlog signed off. Analytics: user journeys, personas, workflow maps. Pre-development covers reviewing existing reports, finding use cases, finalising scope and sizing the team. |
| Phase 2: Build | Sep 2027 | Jun 2027 | 4 mo per A6 | Analytics: **over 25%** of backlog items done |
| Phase 3: Build | Mar 2028 | Dec 2027 | 6 mo per A6 | Analytics: **over 75%** of backlog items done |
| Phase 4: Training, ready to deploy | Jul 2028 | Apr 2028 | 4 mo | Analytics: **100%** of backlog items done. All workstreams: on-site acceptance, data migration, performance and security testing |
| Phase 5: Go-live | Oct 2028 | Jul 2028 | 3 mo | Go-live, target **12 use cases and 120 data reports** (A4 2.1, 2.2) |
| After go-live | Every year | Every year | n/a | Aim for 4 new use cases a year, run operations and support, annual requirement review (A4 2.3) |

- **Phase 1 quality KPI excludes Analytics** (Q81).
- **Service level:** Analytics is a **Standard** system after go-live: **95.00% availability**. It is not on the mission-critical list in Q52 (MSI, Medical Datastore, Interfaces and Integration Component, LWBS), so the 15-minute Severity 1 and 4-hour recovery terms do not apply to it by that list. Under Annex C Tables 18-2 and 18-3, an entire Standard System outage is **Severity 3** (4-hour response, 72-hour recovery). See [shared-requirements.md](shared-requirements.md).
- **Dependency:** Analytics reads from the Medical Datastore, so Datastore milestones gate it.
- Q89 (Phase 2 is 6 months, Phase 3 is 4) was asked about MSI and LWBS. Whether it applies to Analytics is not stated.

---

## 9. DSTA clarifications by topic

| Topic | What DSTA said | Source |
|---|---|---|
| Final requirements | Contractor refines requirements with the Authority after award and develops from the approved version. | Q24 |
| No migration | Overhaul and modernise the platform built about five years ago. No existing use case is migrated. Start afresh with modern tools. The 12 use cases are for reference only. Modern AI and ML tools are expected and important. | Q148, Q149, Q150, Q210; tender brief slide 37 |
| Use cases from scratch | Assume no use case is identified. Find ones with a strong value case, the Authority approves. The team scales on the effective UoW of finalised requirements. | Q154, Q155, Q162 |
| Not clinical decision support | No clinical decisions, no decision automation. Depending on the use cases, we determine and implement guardrails to mitigate data error and misuse. | Q153, Q154 |
| HEALIX split | Managed by Synapxe. Its team builds the data lake and up to 12 predictive models and most heavy work. We and the Authority build front-end dashboards. A joint workgroup decides what is built where. | Q146, Q158, Q163 |
| Reports | Reports, fields and platform set in requirement workshops. Data mainly from NGEMR and MSI, may need transformation. Assume nothing carries over. Existing-report review concerns data fields, not migration. | Q152, Q160, Q167 |
| AI and ML | Depends on each signed-off use case. We propose how to keep model quality over its lifecycle. Self-service AI must respect Sensitive-High processing in the local region. | Q156, Q157, Q159, Q164, Q211, Q212 |
| Real time or batch | Depends on finalised use cases, known after the requirement workshop. | Q165 |
| Data warehouse | We propose whether it merges with the Medical Datastore or stays separate. | Q147 |
| Users and training | Number of users depends on use cases. We propose training methods. | Q151 |
| Governance resourcing | We propose the role, its terms of reference and how it avoids quality loss. | Q161 |
| Approval workflow | Defined with the Authority during requirement gathering. | Q166 |
| Phase 1 quality KPI | Excludes Analytics. | Q81 |

---

## 10. Open questions and discrepancies

| # | Question | Why it matters | Source |
|---|---|---|---|
| 1 | **Are the 12 use cases rebuilt or not?** The tender brief says existing reports and use cases "will be fully reviewed (and rebuilt)", and RFQ 1.3 i says "for a full rebuild". DSTA's answers say the 12 use cases are not rebuilt and nothing migrates. We follow the answers. | Scope and size. | Tender brief slide 37; A4 1.3; Q150, Q210 |
| 2 | **What is built on HEALIX and what on our platform?** A joint workgroup decides; scope on HEALIX confirmed after award. | Sets our scope and team. | Q158; tender brief slide 37 |
| 3 | **How big is the real scope?** No use case is identified, so 11,000 UoW is an estimate. Use cases and reports are fixed in Phase 1, and the team scales to match. | Staffing, cost and the 25%/75%/100% milestones all follow from it. | A4 2.1; Q154, Q155 |
| 4 | **Which data warehouse design?** Merge into the Medical Datastore or keep separate. | Architecture, cost, and Datastore design (A3). | Q147 |
| 5 | **Real-time or batch, and how much MLOps?** | Changes platform and run cost. | Q159, Q164, Q165 |
| 6 | What is in Corrigendum 2 Attachment 3 (latest Scope of Work, not in our set)? | Appendix A4 may have changed. | Revision register |
| 7 | **Team ramp is gated on Authority approval of use cases.** We cannot scale until use cases are approved, yet Phase 2 needs over 25% done by the RFQ date of Jun 2027 (about 4 months after Inception ends). | A slow approval compresses the build window. No SLA for approval is stated. | Q154, Q155; A6 |
| 8 | **Possible double count of ML models.** The sizing includes 12 ML models (1,800 UoW), while the HEALIX team builds up to 12 predictive models (Q146). Whether any of our 12 are HEALIX's is not stated. | Size and scope boundary. This is our inference. | Attachment A4-1; Q146 |
| 9 | **AI Model line is 0 UoW**, but agentic AI, AI-assisted self-service and "important" modern AI/ML are in scope. | Possible under-sizing of AI work. This is our inference. | A4 1.1, 3.2; Q148; Attachment A4-1 |
| 10 | **Data residency limits AI tooling.** Sensitive-High data cannot leave the Singapore region (no cross-region LLMs). | Constrains model and service choices on MCC. The MCC-approved AI service list is not given. | Tender brief slide 37; Q212 |
| 11 | **Guardrails against data error and misuse** are ours to define per use case (Q154), even though DSTA says Analytics is not clinical decision support. Some example use cases (suicidality risk, infectious diseases) are sensitive. | Quality KPI and risk exposure if an analytic is misread. | Q153, Q154; Figure A4-2 |
| 12 | **Is the Datastore to Analytics link inside the 200 interfaces?** A3 1.2.1 lists Analytics among the systems to interface, but Table A3-1 lists none. | Possible unsized interface work. | A3 1.2.1, 2.3.7, 2.3.9 |
| 13 | **Number of dashboards per use case.** Attachment A4-1 assumes 8. Q166 asked whether one monitoring dashboard per use case suffices; DSTA deferred to requirements gathering. | Sizing assumption. | Attachment A4-1; Q166 |
| 14 | **Legacy tech stack and data quality unanswered.** Q167 asked about CPM and SCM tech stacks, reconciliation, user counts, data ownership and quality. DSTA answered only that the review concerns report data fields. | Limits how much we can learn from the existing reports. | Q167 |
| 15 | **Proportion of military-sensitive vs non-sensitive analytics** was asked (Q146) and not answered. | Drives how much lands on our platform vs EPIC Cogito and HEALIX. | Q146 |
| 16 | **Service level.** Standard (95.00%) per the RFQ summary, and Analytics is absent from the mission-critical list. Support model and out-of-hours terms for Analytics are not stated. | Staffing and on-call. | Annex C 17.1, 19; Q52 |
| 17 | **"Subject to technical feasibility of the tech stack"** qualifies A4 3.1 and 3.3 (report operations and access control). The MCC tech stack and its BI tool are not named. | Which of the report and access features are firm depends on the tool we propose. | A4 3.1, 3.3 |
| 18 | **Phase 2/3 durations** (Q89 swap) may or may not apply to Analytics. | The 25% and 75% targets depend on it. | Q89; A6 |
