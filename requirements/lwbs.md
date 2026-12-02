# LWBS (Lightweight Backup System) Requirements

**Status:** Preliminary. Annex C Appendix A2 is "preliminary and illustrative". Only the product backlog the Authority approves after post-award requirements workshops is the basis for development (A2 note to suppliers; Q24).

**Sources:** Annex C Appendix A2 (original text with Corrigendum 1 changes applied); Corrigendum 1 Attachment 1 (cited as Q numbers); tender brief Q&A, 13 May 2026; Annex C A6 (timeline).
**Tags:** **Fact** = stated in RFQ or Corrigendum 1. **Assumption** = our reading, to confirm with DSTA.
LWBS shares its milestones and backlog targets with MSI. See [msi.md](msi.md).

## Contents
1. What LWBS is and scope
2. What LWBS does (functional requirements)
3. Administration and user accounts
4. Data elements LWBS shows
5. How LWBS connects
6. Non-functional and operational requirements
7. Size, epics and user stories
8. Timeline and service levels
9. DSTA clarifications on how requirements get finalised
10. Open questions and discrepancies
- Appendix A: the 26 user stories

---

## 1. What LWBS is and scope

- The **Business Continuity System for the SAF**. If NGEMR and its Disaster Recovery (DR) and business continuity tools go offline (e.g. a major cybersecurity incident or wartime), healthcare staff still read patient records in LWBS (A2 1.1).
- It is **not a backup of the Medical Datastore** (tender brief item 1).
- It is a **read and display** system. Its data comes from the Medical Datastore (MDS), which holds data from NGEMR, MSI, migrated PACES 3 and data exchanged with OSIT systems (A2 2.1.1).
- Users: about **650** healthcare professionals and administrators across MINDEF/SAF, with about **325** concurrent (A2 2.2.2, Table A2-1).
- Hosted on **MINDEF Commercial Cloud (MCC)**, not the MINDEF Internal Network (A2 typo; tender brief item 4a).
- Available whenever NGEMR or its recovery tools are offline, and also when NGEMR is up so that it stays in everyday use. Only scheduled LWBS or MINDEF/SAF downtime and maintenance are exceptions (A2 2.2.1 items 1, 2).

### What we co-develop (A2 2.2.1 items 12 to 21)
The LWBS web application, its Administration Module, and the user groups and accounts (with access rights) needed for LWBS and Patient List at go-live.

### Out of scope or not stated
- How data reaches the Medical Datastore is covered by the Medical Datastore and Integration Component requirements (a separate page, not in this file).
- Whether LWBS reads through the Integration Component or directly from MDS is open (section 5).

---

## 2. What LWBS does (functional requirements, A2 2.1 and 2.2.1)

### Concept of operations (A2 2.1)
- **2.1.1** LWBS interoperates with the Integration Component to retrieve, store and display data elements from MDS.
- **2.1.2** The LWBS web application makes a **secure connection** to retrieve and display healthcare and MSI data of individual servicemen when NGEMR is unavailable.
- **2.1.3** It displays healthcare data stored in MDS.
- **2.1.4** Data is searchable by Authority-approved criteria, filterable by visit and other approved criteria, and **all records are shown in chronological order by date**.

### Access (A2 2.2.1 items 1 to 5)
| # | Requirement |
|---|---|
| 1 | Readily accessible when NGEMR or its DR / continuity tools are offline, except scheduled downtime or maintenance. |
| 2 | Also accessible when NGEMR is online (e.g. day-to-day operations). |
| 3 | Accessible from end-user devices that connect to **MCC**. (Corrigendum 1 changed "internal MINDEF/SAF networks" to MCC.) |
| 4 | Launched from a clickable **desktop icon** and/or application on end-user devices. |
| 5 | **Single sign-on** integrated with the Authority-approved Active Directory. |

### Viewing data (items 6 to 10)
| # | Requirement |
|---|---|
| 6 | Retrieve and view healthcare and MSI data tagged at **patient and encounter level** from the Medical Datastore (RFQ text says "Medical DGDS", an apparent typo). |
| 7 | **Search** by pre-determined criteria (not limited to): name, full NRIC, date of birth, visit ID. |
| 8 | **Patient Demographic Area** (banner) with pre-specified information (not limited to): name, full NRIC / patient ID, age / DOB, gender, blood group, drug allergies, medical tags and alerts, unit / vocation / deployment code, medical classification (PES, MCS 2.0 score). It shows the most up-to-date values and, where required, a **last-updated timestamp**. |
| 9 | **Modules** by data category (not limited to): clinical notes (with creation date, note type, provider), clinical measurements, patient information (alerts, allergies, diagnosis codes, classification grades), military information (unit, vocation, service type), investigation results, active medications, appointments, vision, dental. For relevant categories (e.g. clinical notes), **NGEMR and MSI data appear on the same screen**. |
| 10 | **Sort and filter** using front-end configurable parameters (not limited to): date, clinical note type (e.g. Report Sick, HSP, FFI), provider. |

### Printing (item 11)
Print the relevant documents within patient record screens (e.g. clinical notes, medical certificates / excuses).

### Where records show
Patient list shows key demographics for potential matches. Search covers partial information (name, NRIC, DOB, visit ID). The encounter timeline lets users open a visit to see all notes, results and certificates from that day, with each visit labelled by type (e.g. Report Sick, Dental). See Appendix A.

---

## 3. Administration and user accounts (A2 2.2.1 items 12 to 21)

| # | Requirement |
|---|---|
| 12 | An **Administration Module** to add, remove, amend or audit user rights, considering Account and Access Management in **FA Annex A 7.6.3**. |
| 13 | Administrators create and manage **user groups** and their access rights to all LWBS modules and functions, and add or remove accounts to groups. |
| 14 | Administrators create, activate, deactivate and delete accounts per Authority account-provisioning policy. **No duplicate accounts.** |
| 15 | Accounts **expire and are disabled after a fixed period of inactivity**, per MINDEF/SAF audit and governance requirements. |
| 16 | Accounts no longer valid in the Authority's **Enterprise Active Directory** cannot access LWBS. |
| 17 | **Segregation of duty**: an administrator cannot review or manage their own account activities. |
| 18 | Each administrator's activities are **logged and stored** for the duration the Authority's logging, auditing and governance policy requires. |
| 19 | LWBS meets the Authority's logging, auditing and governance policy, considering **FA Annex A 7.6.6 and 7.6.7**. |
| 20 | The Administration Module scales to more modules, functions, groups and accounts. |
| 21 | **The Contractor sets up** the user groups and accounts, including access rights, for LWBS and Patient List at go-live. |

User scale (Table A2-1): internal users for LWBS, **325 estimated concurrent, 650 estimated user base**.

Q126: the MSI unit-level sensitive filter applies **only to Patient List functionality**, not to the rest of MSI or LWBS.

---

## 4. Data elements LWBS shows

Attachments A2-1 and A2-2 are **sample lists**. The final set comes from requirements workshops. Data is stored in the Medical Datastore and retrieved by LWBS for display.

### From NGEMR and PACES 3 (Attachment A2-1, 23 items)
"Transfer criteria" is **All** unless noted.

| # | Data | NGEMR / PACES 3 source | Transfer criteria and remarks |
|---|---|---|---|
| 1 | Patient demographics | Patient Information | Name, NRIC, DOB, contact number, NOK details |
| 2 | Allergies | Allergies | Includes drug allergies |
| 3 | Problem list, active | Ambulatory Problem List | All active diagnoses and structured diagnosis codes |
| 4 | Problem list, inactive | Ambulatory Problem List | All inactive diagnoses and codes |
| 5 | Future appointments / encounters | Future Appointments | By SAF and non-SAF providers; date, type, description |
| 6 | Visits / encounters | Historic Encounters | All visits tagged to SAF medical centres or facilities, including legacy PACES 3 visits and all historical NGEMR visit data; note creation date, provider, type, full content, addenda |
| 7 | Medication orders, active / in-flight inpatient and ED | Ambulatory Medication (EpicCare / Willow) | **Only SAF-attributed encounters**; name, dose, duration, quantity, date, prescriber |
| 8 | Outpatient prescriptions, discharge medication orders | Ambulatory Medication | SAF and non-SAF providers |
| 9 | Future orders (lab, rad, pathology, cardiac, etc.) | Future Orders | SAF and non-SAF; type, date, ordering physician |
| 10 | Lab results: anatomy, pathology, histology | Lab Results (Pathology) | SAF and non-SAF; result, normal range, abnormal flag, comments, dates, physician |
| 11 | Lab results: general lab, biochemistry, microbiology | Lab Results (General Chemistry, Microbiology) | As above |
| 12 | Imaging: radiology (XR, CT, MRI, ultrasound, PET, fluoro) | Imaging Results | Report, normal/abnormal marker, investigation and report dates, reporting and ordering physician |
| 13 | Imaging: ECG | Imaging Results | As above |
| 14 | Imaging: others (cardiac other than ECG, oncology, mammography) | Imaging Results | As above |
| 15 | Audiometry results | **To be provided** | Tests from SAF locations/providers and all results on NEHR |
| 16 | Lung function test results | **To be provided** | As above |
| 17 | Vaccinations / immunisation | Vaccinations | Type, date |
| 18 | Clinical alerts (blood group, G6PD, asthma, smoking, HIV, psychiatric diagnosis) | **To be provided** | Type, date last updated, initiating provider |
| 19 | Clinical observations incl. vitals and anthropometric data | Vitals | SAF and non-SAF; type, result, range, flags, comments |
| 20 | Clinical documentation (e.g. consultation notes) | Notes | **Only SAF-attributed encounters**, plus data available on NEHR (e.g. ED note); includes legacy PACES 3 encounters |
| 21 | Medical excuses / certificates | **To be provided** | Nature, start and end date, ordering physician |
| 22 | Other clinical notes (e.g. counselling notes) | Notes | Only SAF-attributed encounters and NEHR-available data |
| 23 | Referrals | Orders (TCU) | Type, reason, date, referring physician |

### From MSI (Attachment A2-2, 2 items)
| # | Data | MSI source | Remarks |
|---|---|---|---|
| 1 | Patient identifier | Patient Information | Name, NRIC, date |
| 2 | Military information (e.g. PES, FFI outcome) | **To be provided** | All military demographic information: PES status, "MGS" grade (RFQ text; likely MCS), FFI outcome, unit/vocation, PEMS/ACE, NUMC board |

Note: 4 of the 23 NGEMR items (15, 16, 18, 21) have the source data element still "to be provided".

---

## 5. How LWBS connects

LWBS connects to two things: the **Medical Datastore** for data and the Authority's **Active Directory** for sign-in. It does not read from NGEMR or MSI directly.

| From to | What moves | How | Source |
|---|---|---|---|
| LWBS to Medical Datastore | Healthcare and MSI data tagged to patient and encounter, retrieved and displayed | Through the **Integration Component**, or **read directly from the Datastore**. The Authority is open to either, depending on our proposal. | A2 2.1.1; tender brief item 2 |
| LWBS to Active Directory | Sign-in and validity checks (invalid accounts blocked) | Single sign-on with the Authority-approved AD | A2 2.2.1 items 5, 16 |
| Users to LWBS | Searches, record views, printouts | From devices that connect to MCC | A2 2.2.1 item 3 |

| Source | Topic | Answer |
|---|---|---|
| Tender brief item 2 | Read path | Depending on the Contractor's proposal, the Authority is open to LWBS **reading directly from the Medical Datastore**. |
| Tender brief item 3 | Backups | MCC has **no centralised managed enterprise backup service**. Backups must be built from the **native backup features of AWS Managed Database Services**. |
| Q42 | Other web resources to integrate | Refer to Appendices A1 and A2 for the actual MSI and LWBS requirements. |

---

## 6. Non-functional and operational requirements

Annex C chapters 3 to 11 and 16 point to the matching chapters of Annex A to the Framework Agreement (FA). See [shared-requirements.md](shared-requirements.md). The FA clauses LWBS A2 cites are FA 7.6.3 (account and access management, including access review and de-provisioning), 7.6.6 (security and audit log, 12-month minimum retention) and 7.6.7 (log retrieval within 1 or 5 calendar days).

| Rule | What it says | Source |
|---|---|---|
| Availability | Readily accessible when NGEMR or recovery tools are offline, and when NGEMR is up, except scheduled downtime | A2 2.2.1 items 1, 2 |
| Sign-in | SSO through Authority-approved AD. Invalid enterprise AD accounts denied | A2 2.2.1 items 5, 16 |
| Account management | Admin-managed groups and accounts, no duplicates, inactivity expiry, segregation of duty, admin actions logged | A2 2.2.1 items 12 to 18 |
| Logging and audit | Authority's logging, auditing and governance policy, incl. FA Annex A 7.6.3, 7.6.6, 7.6.7 | A2 2.2.1 items 12, 19 |
| Scale | Administration Module scales to more modules, functions, groups and accounts | A2 2.2.1 item 20 |
| Go-live set-up | Contractor sets up user groups and accounts with rights for LWBS and Patient List | A2 2.2.1 item 21 |
| Users and load | 650 users, 325 concurrent | Table A2-1 |

| Source | Topic | Answer |
|---|---|---|
| Q112 | Requests per second | DSTA has **not profiled RPS**. (Supplier asked about LWBS at 325 concurrent.) We must size without a stated figure. |
| Q52 | Support coverage | Standard support Mon to Fri 0800 to 1800. **System operating hours 24/7.** Mission-critical systems (including LWBS): **Severity 1 response 15 minutes, recovery within 4 hours.** Contractor provides on-site service out of hours when required and should pre-clear some staff for access. |
| Q71 | Working location | MCC connection is restricted to the **project office**. The Authority verifies hours for T&M payment. On-call is the default out of hours. 24/7 physical standby at each centre is not expected. |

---

## 7. Size, epics and user stories

26 preliminary stories in 11 epics (Attachment A2-3). UoW = Unit of Work. I re-added the per-story counts in Appendix A and they match the sub-totals, the total and each epic's UoW below.

| Epic | Stories | UoW |
|---|---|---|
| Clinical Data Modules | 7 | 938 |
| MSI | 1 | 509 |
| Encounters & Visit Timeline | 4 | 432 |
| Common - Report and Certificate Printouts | 1 | 408 |
| Common - Admin module | 2 | 360 |
| System Health & Sync Status | 3 | 156 |
| Dynamic Patient Banner | 2 | 147 |
| Data Ingestion & Transformation | 2 | 146 |
| Multi-Criteria Patient Search | 2 | 94 |
| Common - Baseline Template | 1 | 70 |
| Filter & Sort Engine | 1 | 53 |

Sizing by development object (Annex C 3.5 Table 3-2):

| Object | Count | UoW each | UoW |
|---|---|---|---|
| App UI Component (Widget) | 276 | 4 | 1,104 |
| Simple App Logic | 57 | 20 | 1,140 |
| Complex App Logic | 0 | 50 | 0 |
| Data Operation (CRUD) | 43 | 10 | 430 |
| Data Transformation | 139 | 1 | 139 |
| Interface | 0 | 30 | 0 |
| Report Export (Complex) | 10 | 50 | 500 |
| **Total** | **525** | | **3,313** (rounded up to 4,000) |

- **Corrigendum 1 changed the Data Transformation multiplier from 5 to 1** (Q125; tender brief item 4b). Its sub-total moved from 695 to 139 and the total from 3,869 to 3,313. The rounded **4,000 UoW stays**.
- LWBS has **no Complex App Logic and no Interface objects**, even though it reads from MDS and Active Directory. The story table counts those integrations as data operations and transformations, not interfaces. (Our observation.)
- MSI plus LWBS is about 14,000 UoW (10,000 + 4,000).
- Q89: **Phase 2 is 6 months and Phase 3 is 4**. After backlog finalisation, squad size can be adjusted to deliver 100% in the timeline. Progress is measured as a **percentage**, to hold the Contractor to the adjusted squad.

---

## 8. Timeline and service levels

Annex C A6; 13.2 as revised. Each phase ends on a fixed date (Table A6-1). The Authority may set another date in writing at least 2 months ahead. **Assumed dates** move RFQ dates by 3 months for a Jan 2027 start (confirm after award).

| Milestone | Assumed | RFQ date | Duration | Must be true |
|---|---|---|---|---|
| Phase 1: Inception | May 2027 | Feb 2027 | 5 mo | Workshops done, backlog signed off. MSI/LWBS: user journeys, personas, workflow maps; **over 20% of backlog items done**. |
| Phase 2: Build | Sep 2027 | Jun 2027 | 4 mo per A6; **6 mo per Q89** | MSI/LWBS over 60% of backlog done |
| Phase 3: Build | Mar 2028 | Dec 2027 | 6 mo per A6; **4 mo per Q89** | MSI/LWBS 100% of backlog done |
| Phase 4: Training, ready to deploy | Jul 2028 | Apr 2028 | 4 mo | User training; on-site acceptance, data migration, performance and security testing done |
| Phase 5: Go-live | Oct 2028 | Jul 2028 | 3 mo | LWBS live in production with launch event (Annex C 13.1) |
| Stabilisation ends | Jan 2029 | Oct 2028 | 3 mo | 3 months fixed-price stabilisation |

**Service level (Annex C 17.1, 19; Tables 18-1, 18-3, 18-4, 18-6):** LWBS is **Mission Critical (Medium)**: **99.50% availability**, Severity 1 response in 15 minutes, recovery in 4 hours. (MSI is Mission Critical (High) at 99.90%.)

**Dependency:** LWBS reads from the Medical Datastore, so the Datastore milestones gate LWBS. They are not in this file.

---

## 9. DSTA clarifications on how requirements get finalised

- **Q24:** Contractor refines user stories and requirements with the Authority after award and develops from the finalised version the Authority approves (quoting SoW 3.2).
- **Q42:** Refer to Appendices A1 and A2 for the actual MSI and LWBS requirements.
- **Tender brief item 4** (typographic corrections): (a) LWBS is hosted on MCC, not the MINDEF Internal Network. (b) Data Transformation multiplier is 1, not 5; total stays 4,000 UoW. (c) The MSI story table has no S/N 56 and 58, a numbering error.
- Other clarifications are in the sections they explain (5, 6, 7).

---

## 10. Open questions and discrepancies

| # | Question | Why it matters | Source |
|---|---|---|---|
| 1 | How is "over 20% of backlog items done" measured (items or UoW), and who accepts it? | Due in the same phase as backlog sign-off. Q89 says percentage but not the basis. | A6; Q89 |
| 2 | Does LWBS read through the Integration Component or directly from the Datastore? | Changes the interfaces we build and the load on the Datastore. DSTA is open to either. | A2 2.1.1; tender brief item 2 |
| 3 | **How fresh must LWBS data be?** Stories 24 to 26 show sync status and warn when stale, but A2 gives no refresh interval, recovery point or recovery target. | We cannot size the sync design yet. | Attachment A2-3 stories 24 to 26 |
| 4 | **How does LWBS stay up when NGEMR is down?** It is hosted on MCC, and A2 names cyber incidents and wartime. The RFQ gives only the general Severity 1 recovery time. | Resilience design (e.g. whether MCC itself or the Datastore could be affected) is undefined. | A2 1.1; Q52 |
| 5 | Which data elements exactly? Attachments A2-1 and A2-2 are samples; four NGEMR rows and the MSI military-information row have source elements "to be provided". | Scope of ingestion and transformation depends on it. | A2 Attachments A2-1, A2-2 |
| 6 | What is in Corrigendum 2 Attachment 3 (latest Scope of Work, not in our set)? | Appendix A2 may have changed. | Revision register |
| 7 | **Phase 2/3 durations:** Q89 says 6 and 4 months, but the A6 end dates make them 4 and 6. | The 60% and 100% targets depend on it. Get revised dates in writing. | A6; Q89 |
| 8 | **Backup design:** MCC has no central managed backup, so backups use AWS managed database native features. Recovery time, retention and testing are not defined. | Contractor must build and own the backup approach. | Tender brief item 3 |
| 9 | **No RPS profile** for 325 concurrent users, and no read pattern (search vs record view vs print). | We must state sizing assumptions. They affect compute choices. | Q112 |
| 10 | Project-office-only MCC access, no WFH, hours verified for T&M, on-site for out-of-hours Sev 1. Clearance lead time unanswered. | Staffing and cost model. | Q52, Q71 |
| 11 | **Data access rules:** items 7, 20 and 22 carry the criterion "only SAF-attributed encounters", but item 20 also includes anything available on NEHR. LWBS has no unit-level filter (Q126). | Who may see which encounters in LWBS needs defining, including how non-SAF data is flagged. | Attachment A2-1; Q126 |
| 12 | RFQ typos: "Medical DGDS" (item 6), "MGS grade" (A2-2), "Investsigations" (A2-1 item 14). | Confirm terminology in the workshops. | A2 2.2.1, Attachments A2-1, A2-2 |
| 13 | LWBS has no Interface objects in its sizing (0 of 30 UoW), though it integrates with MDS and Active Directory. | Possible under-sizing if interfaces must be built (e.g. direct MDS read, AD SSO). This is our inference, not stated by DSTA. | Attachment A2-3 |
| 14 | Story 2 mentions printing user group and access rights reports (2 complex report exports), while A2 item 11 covers printing only of clinical documents. | Confirm the admin report scope. | Attachment A2-3 story 2 |
| 15 | Story 22 (MSI notes alongside NGEMR notes) is the largest single story: 509 UoW, including 10 CRUD and 11 simple logic objects. | One story carries 15% of LWBS size, and it covers every MSI module's note type. Break it down in the workshops. | Attachment A2-3 story 22 |

---

## Appendix A: Preliminary user stories (Attachment A2-3)

Story text is summarised, not verbatim. **Column key:** W = App UI Component (Widget), SL = Simple App Logic, CL = Complex App Logic, CRUD = Data Operation, DT = Data Transformation, IF = Interface, RE = Report Export (Complex). Counts use the corrected Data Transformation multiplier of 1.

### Common - Baseline Template (1)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 1 | Common page template so all epics are consistent, scalable and maintainable | 5 | 2 | 0 | 1 | 0 | 0 | 0 |

### Common - Admin module (2, 3)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 2 | LWBS user management: add/disable users, optionally print user group and access rights report | 18 | 3 | 0 | 1 | 0 | 0 | 2 |
| 3 | Create user groups and set rights, so permissions are assigned by group | 12 | 3 | 0 | 1 | 0 | 0 | 0 |

### Common - Report and Certificate Printouts (4)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 4 | Print clinical data, Medical Certs, visits or military-specific information to issue to the patient | 2 | 0 | 0 | 0 | 0 | 0 | 8 |

### Data Ingestion & Transformation (5, 6)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 5 | Clinical data correctly linked to patient identity and specific visits | 0 | 2 | 0 | 1 | 23 | 0 | 0 |
| 6 | Source data from NGEMR and MSI converted to a standard format for consistent search and filter | 0 | 2 | 0 | 1 | 23 | 0 | 0 |

### Multi-Criteria Patient Search (7, 8)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 7 | Search by name, NRIC, DOB or visit ID, including partial information | 11 | 0 | 0 | 1 | 3 | 0 | 0 |
| 8 | List of potential matches with key demographics when identifiers are non-unique | 6 | 0 | 0 | 1 | 3 | 0 | 0 |

### Dynamic Patient Banner (9, 10)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 9 | Banner with basic information (name, NRIC, DOB, gender), highlighted critical alerts and drug allergies, and military data (PES, MCS 2.0, deployment codes) | 2 | 3 | 0 | 1 | 9 | 0 | 0 |
| 10 | "Last Updated" timestamp for clinical data so users know if it is stale | 2 | 2 | 0 | 1 | 2 | 0 | 0 |

### Clinical Data Modules (11 to 17)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 11 | Active and past medications | 5 | 2 | 0 | 1 | 2 | 0 | 0 |
| 12 | Laboratory and radiology results, to trend progress | 24 | 3 | 0 | 3 | 3 | 0 | 0 |
| 13 | Specialised records: vision and dental history | 27 | 3 | 0 | 3 | 3 | 0 | 0 |
| 14 | Vaccination history with validity status | 18 | 2 | 0 | 1 | 3 | 0 | 0 |
| 15 | Various order types (radiology, laboratory, vision, dental, vitals) | 12 | 2 | 0 | 1 | 8 | 0 | 0 |
| 16 | Referrals within SAF or other public healthcare institutions | 12 | 2 | 0 | 1 | 6 | 0 | 0 |
| 17 | Unified view of clinical notes, measurements and referrals with creation date and time | 12 | 3 | 0 | 3 | 3 | 0 | 0 |

### Encounters & Visit Timeline (18 to 21)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 18 | Overview of all past medical encounters | 18 | 2 | 0 | 1 | 2 | 0 | 0 |
| 19 | Click a visit to see all notes, results and certificates from that day | 18 | 2 | 0 | 1 | 5 | 0 | 0 |
| 20 | Click a visit to see all medical certificates / excuses from the encounter | 18 | 2 | 0 | 1 | 3 | 0 | 0 |
| 21 | Each visit labelled by type (e.g. Report Sick, Dental) | 0 | 2 | 0 | 1 | 6 | 0 | 0 |

### MSI (22)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 22 | MSI notes shown together with the matching visit's NGEMR notes (FFI outcome, Medical Board notes, MCC, NUMC, ARMC, SOC/service injury, specialised encounter such as PCC) | 42 | 11 | 0 | 10 | 21 | 0 | 0 |

### Filter & Sort Engine (23)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 23 | Sort and filter at minimum by note type, date range, attending provider and visit/encounter | 2 | 0 | 0 | 4 | 5 | 0 | 0 |

### System Health & Sync Status (24 to 26)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 24 | Clear indicator of system health so users trust the backup data is updating | 2 | 0 | 0 | 1 | 2 | 0 | 0 |
| 25 | Visual warning if data has not synced for a long time | 2 | 2 | 0 | 1 | 2 | 0 | 0 |
| 26 | Admin view of last sync time per source (NGEMR, MSI) to troubleshoot lagging streams | 6 | 2 | 0 | 1 | 2 | 0 | 0 |
