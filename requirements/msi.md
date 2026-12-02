# MSI (Military Specific Information) Requirements

**Status:** Preliminary. Annex C Appendix A1 is "preliminary and illustrative". Only the product backlog the Authority approves after post-award requirements workshops is the basis for development (A1 note to suppliers; Q24).

**Sources:** Annex C Appendix A1 (original text with Corrigendum 1 changes applied); Corrigendum 1 Attachment 1 (cited as Q numbers); tender brief Q&A, 13 May 2026; Annex C A6 (timeline).
**Tags:** **Fact** = stated in RFQ or Corrigendum 1. **Assumption** = our reading, to confirm with DSTA.

## Contents
1. What MSI is and scope
2. Modules
3. How MSI works with NGEMR
4. General functional requirements (Table 3)
5. Administration and user accounts
6. Non-functional and delivery requirements
7. Integration
8. Size, epics and user stories
9. Timeline and service levels
10. DSTA clarifications on how requirements get finalised
11. Open questions and discrepancies
- Appendix A: the 58 user stories

---

## 1. What MSI is and scope

- Application where SAF medical practitioners record military-specific medical outcomes (e.g. fitness for training). It supports SAF medical review of personnel: fitness for vocations, and suitability for deployment and military activities (A1 1.1).
- Opened from inside NGEMR (the patient record system, Synapxe/Epic) by **context switch**, so MSI opens on the patient being seen.
- Must integrate with NGEMR in a **closed-loop** manner. NGEMR cannot close a visit until MSI sends a read receipt that mandatory fields are in (the override must be justified, e.g. MSI downtime).
- Users: SAF medical practitioners. They read and write MSI data **in clear in MSI, not in NGEMR** (A1 1.1, 2.4; tender brief item 3). All SAF personnel with NGEMR access get MSI access without a separate request.
- MSI is the **single source of truth** for all MSI data elements (e.g. MCS, FFI outcomes) (A1 1.2.3.2).

### Visit flow
1. NGEMR (out of scope): pre-visit questions, consultation, investigations.
2. Context switch to MSI: decision support (CDS, using DSTA rules) suggests an outcome.
3. Clinician records the outcome; MSI holds the record.
4. Approvers endorse, waive or appeal in MSI. NGEMR In-Basket notifies the approver.
5. NGEMR dashboard shows outcome status.

### Scope (A1 1.2.2)
| In scope (co-develop) | Out of scope |
|---|---|
| a. Joint design, development, integration, testing, deployment and ongoing maintenance | NGEMR steps before MSI: pre-arrival (scheduling, pre-visit questionnaire, board listing), consultation (clinical notes, diagnosis, history reconciliation, orders and referrals), investigations and results |
| b. Provision environments (design, set up, maintain) in MCC | Servicemen's own view of MSI data in OneNS (Table 3 row 27) |
| c. Data transformation and loading to migrate MSI data from the legacy system | NGEMR step 3 of Patient List generation (receiving and sharing the list) |
| d. Plans/strategies to optimise processes and resources and reduce the Authority's operating cost | Italic items in Table 4 (NGEMR-side steps) |

**Who we work with:** DSTA application pods (two pods cover MSI and LWBS) and the NGEMR team at Synapxe, who agree account and sign-in design after award (**Assumption**; pre-award meeting notes, internal; tender brief item 4).

### Clinical Decision Support (CDS)
- Predefined-rule algorithms generate recommendations that inform MSI outcomes (e.g. FFI except Dental, MCS, PES grading, NUMC, aeromedical).
- The **Authority provides the algorithms** (Q108, Q120), aiming for **end Feb 2027** (Q96). They may be refined during development and finalised before deployment.
- Contractor works with the Authority on technical implementation. Authority medical officers join clinical validation and acceptance testing (Q111).
- Algorithm failure: depends on root cause and when it is found (QA vs production). The Contractor's quality KPI and/or user rating may be affected (Q109).

---

## 2. Modules (A1 Table 4)

The list is a reference, not exhaustive. The Authority may add modules. Italic Table 4 text is out of scope.

| # | Module | MSI scope (ours) | Stays in NGEMR |
|---|---|---|---|
| 1 | Medical Review / General Medical Consult | Default form for visits fitting no other module (reporting sick, follow-ups). No CDS, no data sent from NGEMR. | The visit |
| 2 | Fitness for Instruction (FFI) | See FFI detail below. | Servicemen's questionnaires and bookings, the FFI assessment, push notification to approver |
| 3 | Medical Board (NSF, NSman, Regular) | See Medical Board detail below. | Booking, Statement of Case, board scheduling, in-basket notifications |
| 4 | Medical Classification (Pre-Enlistee) | See detail below. | Clinical assessment, PULHEEMS scoring, routing of scores/excuses, notifications, endorser disagreement discussion |
| 5 | Naval Underwater Medicine (NUMC) | FFI flow with "Diver / Submariner Screening Outcome". Covers pre-enlistee screening (PEMSE) and annual recertification. | As FFI |
| 6 | Aeromedical Classification | FFI flow with "Aeromedical Screening Outcome". Covers pre-employment selection (PEMS) and annual certification exam (ACE) for Air Force. | As FFI |
| 7 | Service Injury Claims and Statement of Case | See detail below. | Case creation in SIDS, medical review, Disability Assessment Report (DAR), Statement of Case, board listing |
| 8 | Specialized Encounter Workflow | Read-write MSI data capture for visits outside the modules above (Psychological Care Centre, counsellors). Launched from Medical Review, tagged to a specific NGEMR visit. | The visit |
| 9 | Generation of Patient List | Create lists by filters or uploaded nominal roll; send only identifiers and Form ID; edit, view, duplicate, refresh. | Receiving the list and sharing it with NGEMR features |

### FFI detail (module 2)
- FFI is a health screening of whether a serviceman can join activities beyond normal duty (IPPT, special courses, deployments).
- Context switch launches the FFI form. MSI retrieves NGEMR fields, runs CDS and proposes "Fit for Instruction" or "Unfit for Instruction". **"Pending"** if structured fields are missing.
- User agrees: save and close. OneNS retrieves the outcome by API.
- User disagrees: "Submit for Waiver" with optional Remarks. The higher approving authority is set by FFI type and the serviceman's unit/vocation, from a predefined workflow.
- Approver gets an NGEMR push notification that opens the FFI encounter, then context-switches into MSI. Approver picks **Waived / Not Waived** with optional Remarks. Waived flips the outcome (Unfit to Fit and vice versa). Not Waived keeps it. The submitter gets an NGEMR push notification.
- **Automated FFIs** (e.g. Command School): questionnaire data from NGEMR goes through CDS and the outcome saves automatically with no clinician sign-off.

### Medical Board detail (module 3)
- Re-grades medical classification: **PES before 2028, MCS after 2028**.
- **Scenario 1 (PES change):** the Medical Officer amends PULHEEMS in NGEMR and sets the PES. Any change (up or down) is referred to the Medical Board. The user writes the Statement of Case (SOC) in NGEMR and fills a linked MSI form (recommended PES, validity). Board participants are notified in NGEMR. Medical information stays in NGEMR, MSI outcomes go in MSI. OneNS retrieves the PES and validity.
- **Scenario 2 (MCS 2.0 change):** the ten domain scores flow from NGEMR into CDS, which produces the **MCS 2.0 Disposition (Fit/Unfit for NS)**. Board scheduling follows Scenario 1. OneNS retrieves the disposition and validity.

### Medical Classification (Pre-Enlistee) detail (module 4)
- Grades PES (before 2028) or MCS 2.0 (after) to set vocation during National Service.
- **PES:** the MO scores PULHEEMS in NGEMR and routes the score and proposed Excuses/Statuses to Endorser 1. A linked MSI form (recommended PES, validity) is launched by context switch and routed to the same endorser, then Endorser 2.
- Disagreement on PULHEEMS or Excuses/Statuses is discussed in NGEMR. Both endorsers then review PES in MSI.
- Rejected PES: the initial user proposes a new one, routed to both endorsers again, **repeating until endorsed**.
- **MCS 2.0:** scores flow into CDS to produce the disposition, which auto-routes to Endorser 1, then 2. It is reviewed only after the domain scores are settled, since they drive it.
- OneNS retrieves the PES/disposition and validity.

### Service Injury detail (module 7)
- SAF departments decide whether a case is a Service Injury; a case is created in SIDS (Service Injury Digital Services).
- Medical review outcomes: no permanent disability (closed), follow-up review, or likely PD.
- Likely PD: the user initiates the DAR in NGEMR, raises a SOC via the Medical Board workflow, and the Permanent Disability (PD) Board reviews SOC and DAR. That information stays in NGEMR and interfaces with SIDS directly.
- Selecting PD Board in NGEMR launches the **Service Injury Medical Assessment Template (SIMAT)** in MSI, designed for documenting service injuries and able to hold MSI data (unit, vocation, PES). On submit, the PD Board is notified in NGEMR. The board must be able to view the SIMAT during proceedings. **SIMAT must interface with SIDS.**

---

## 3. How MSI works with NGEMR

### Opening a patient
Opening a patient in NGEMR opens the same patient in MSI automatically, in an adjacent window, with no extra log-in. What MSI shows depends on the NGEMR location:
- **Any patient profile page:** default read-only page (general military information, PES, MCS, deployment codes).
- **New encounter that may need MSI data:** blank note template for that workflow.
- **Existing encounter with MSI data:** the existing MSI note, linked to the encounter, allowing downstream steps such as endorsement.

### Medical classification, end to end (closed loop)
NGEMR keeps clinical work (investigations, notes, proposed PULHEEMS/MCS 2.0 domain scores, excuses, non-MSI decision support). MSI holds the classification decision (PES or MCS 2.0 disposition) and its CDS. Domain scores flow from NGEMR to MSI. NGEMR blocks encounter close until it gets the MSI read receipt.

### Endorsement
MSI routes. NGEMR notifies the endorser (a role such as CO MCC, or a group such as any MCC MO). The endorser acts within MSI. Clinicians are notified of endorsed/rejected outcomes and can track on a dashboard or Patient List.

### Patient Lists
- Filters narrow a list (e.g. FFI outcome, vocation, unit; several values per filter). Several lists combine into one. Individuals can be added or removed.
- MSI assigns a Form ID. The owner can share edit rights; one editor at a time.
- Sending to NGEMR: MSI strips military-specific fields. Only **patient ID (NRIC) and Form ID** go across. Not real-time (A1 1.2.4, 3.4.3, Figure 2).

---

## 4. General functional requirements (A1 Table 3)

Numbers follow the RFQ's S/N. The RFQ has **two items numbered 28** (OneNS PDF, then Exiting), so items after them are off by one against a clean sequence.

### Launching MSI
| # | Requirement |
|---|---|
| 1 | Access via context switch from NGEMR with **single sign-on** (no repeat login; see 7.2). MSI auto-launches when NGEMR launches, opens in a separate window shown seamlessly within the same NGEMR session, and supports single and dual monitors. If closed, a button in NGEMR relaunches it. Role-based authorisation (e.g. Medical Officer, Medics, HR practitioner). |
| 2 | Starting an MSI workflow in NGEMR opens the relevant module/form tagged to the patient identifier, showing the relevant MSI data (e.g. the FFI Outcome Entry form). |

### Viewing existing MSI
| # | Requirement |
|---|---|
| 4 | Header shows patient identifiers (full name, NRIC) and latest MSI data (e.g. PES, unit, vocation). |
| 5 | Each module has an MSI data viewer showing most recent and past MSI data, in a set the Authority defines. "Most recent" means the latest submission of forms/MSI details for the selected patient (Q122). |
| 6 | Viewer gives a longitudinal history of all changes and updates. |
| 7 | Each record shows date/time, provider, status (pending endorsement, rejected, approved, etc.), linked NGEMR Visit/Encounter ID and free-text comments. |

### Entry of new MSI data
| # | Requirement |
|---|---|
| 8 | New MSI forms are associated with the active NGEMR Visit/Encounter and/or Clinical Note. |
| 9 | Capture time, user and NGEMR Visit/Encounter ID on every create or addendum. |
| 10 | Workflows needing CDS: MSI retrieves and processes NGEMR clinical data and generates recommendations. |
| 11 | Structured and/or free-text fields as the Authority defines (e.g. FFI outcome is structured; PCC notes are free text). Fields can be mandatory or not, with a marker beside mandatory labels. |
| 12 | **Customisable forms without backend code changes**, within Authority standards. |
| 13 | After mandatory fields are entered and submitted, MSI sends a closed-loop message to NGEMR. |

### Amendment
| # | Requirement |
|---|---|
| 15 | Many users may **view** entries on one note, but only one may **edit** a patient's MSI at a time. Others can view saved entries but cannot edit or start a workflow until the editor exits. |
| 16 | Drafts can be saved. Drafts do **not** trigger a read receipt. |
| 17 | Edits are allowed while draft. After submission, no edits unless the Authority specifies. |
| 18 | MSI prompts the user to edit MSI fields when the corresponding NGEMR fields were edited. |

### Endorsement and waiver
| # | Requirement |
|---|---|
| 19 | Route the proposed MSI Outcome to a higher approving authority (a provider, e.g. Chairman of Medical Corps, or a panel, e.g. Medical Board), chosen manually or pre-filled by Authority criteria. |
| 20 | Approvers review in MSI and select an outcome (Approved, Rejected, Waived). |
| 21 | Approvers record pre-specified reasons in structured (multiple-choice) and free-text form. |
| 22 | Routing sends a **push notification** to the approver's NGEMR account. |
| 23 | After the decision, route back to the initial provider to close the loop, with an NGEMR push notification. |

### Interfacing and OneNS
| # | Requirement |
|---|---|
| 25 | Interface MSI data to Medical Datastore for downstream use (training safety, HR admin). |
| 26 | MSI data is stored in Medical Datastore for MSI @ OneNS to retrieve by API. |
| 27 | Servicemen view their MSI data in OneNS (e.g. Fit/Unfit FFI, Upchit/Downchit). **Handled in OneNS, out of scope.** |
| 28 (first) | MSI caters for servicemen generating and downloading PDFs of personal MSI data in OneNS or other Authority-defined platforms. Data elements, format and method defined later. |

### Exiting
| # | Requirement |
|---|---|
| 28 (second) | If the user closes MSI or the NGEMR chart with mandatory fields empty, prompt to complete them. If fields are complete but unsubmitted, prompt to submit, where required. |
| 29 | When an NGEMR chart closes or a new one opens, MSI updates to the matching page automatically. |

### Patient Lists
| # | Requirement |
|---|---|
| 30 | Admin can create **Form IDs** as placeholders before lists are made. |
| 31 | Upload a nominal roll of NRICs: .csv, .xls, .xlsx, .txt (not limited to these). |
| 32 | Create lists with multiple filters on military-specific fields, several values per filter. **Sensitive filters** are restricted by the user's assigned unit. |
| 33 | Combine existing lists. Add/delete individuals before submit. |
| 34 | Save before submit. Saving assigns a Form ID. Submitted lists have a validity (e.g. 1 year) before purge. |
| 36 | On submit, MSI strips MSI fields and transfers to a prespecified NGEMR module (see 7.3). Payload is **patient identifiers + Form ID** only. |
| 37 | Notify the user of transfer status. On failure, show the error so the user can remediate. |
| 38 | Edit and resubmit. Edited lists get validity from last modification (e.g. 1 year), then purge. |
| 39 | Owner can transfer, grant and remove edit rights. Co-editing allowed, but **no concurrent editing**. |
| 40 | Users edit only lists they created, unless the owner grants rights. |
| 41 | Duplicate a list (same filters). On submit it gets a new Form ID. |
| 42 | Refresh with the same filters. Warn that the list may change and require confirmation. |
| 43 | View lists with details: Form ID, description, assigned to, last edited by, valid till, status (not limited to these). |
| 44 | Viewing lists with sensitive filters is restricted by the user's unit. |
| 45 | Admin: grant/revoke Patient List module access, edit "Assigned to", create Form ID, delete lists, set sensitive-filter access controls. |

---

## 5. Administration and user accounts

### Administrator functions (A1 2.3)
Authorised admins oversee the approval process of each case, with access to view/edit Authority-specified details (not limited to): add/remove users and roles, amend roles and access rights, update selected records from the front end, make backend configurations.

### User account provisioning (A1 2.4)
| # | Requirement |
|---|---|
| 1 | Support both manual and interface options to create, update and delete accounts. |
| 2 | All SAF personnel with NGEMR access automatically get MSI access, with no separate request. |
| 3 | Deactivating a SAF user in the NGEMR user pool ends MSI access. Former SAF personnel who keep NGEMR access via public healthcare institutions do **not** get MSI access. |
| 4 | Inactive MSI accounts expire after a fixed period per MINDEF/SAF audit and governance requirements. |

Clarifications:
- Q103: provisioning trigger and SLA (real-time vs batch vs manual) confirmed after requirements gathering.
- Q104: inactivity period aligns to MINDEF/SAF policy, **not IM8**. The period is not stated.
- Q118 and tender brief item 4: account creation, authentication and access are worked out after award by the Contractor, Authority and NGEMR team (Synapxe), including how NGEMR decides SAF status.

---

## 6. Non-functional and delivery requirements

This section takes precedence over contradictions in Chapter 10 of Section 3 (Non-Functional Requirements). Annex C chapters 3 to 11 and 16 defer to the matching chapter of Annex A to the Framework Agreement (FA).

### 6.1 General (A1 3.1)
- MSI follows the Authority's technical architecture, standards, guidelines, components and tools. Deviations need the Authority's approval.
- End-to-end encryption of data interfaces and transfers, per Authority-approved standards.

### 6.2 Scale and operations (A1 3.2)
- **3.2.1:** MSI (including Patient List) is built for **1,200 user accounts** and **600 concurrent users**.

| Source | Topic | Answer |
|---|---|---|
| Q105 | 600 concurrent | Peak-burst, across **all SAF camps**. Read/write mix: unable to confirm. |
| Q112 | Requests per second | No study done. (LWBS was quoted at 325 concurrent.) We must size without a stated RPS. |
| Q52 | Support coverage | Standard support Mon to Fri 0800 to 1800. **System operating hours 24/7.** Mission-critical systems (MSI, Medical Datastore, Interfaces and Integration Component, LWBS): **Severity 1 response 15 minutes, recovery within 4 hours.** Contractor provides on-site service out of hours when required and should pre-clear some staff for access. |
| Q71 | Working location | MCC connection is restricted to the **project office**. The Authority verifies hours for T&M payment. On-call is the default out of hours. 24/7 physical standby at each centre is not expected. Clearance lead time not answered. |
| Q117 | Vulnerability assessment | Per FA Annex A 7.5.1(c): an independent, penetration-test-certified team not involved in development. Who pays for the assessment and fixes is not stated. |

MSI is Mission Critical (High): 99.90% availability (Annex C 17.1, 19; Tables 18-1, 18-3, 18-4).

### 6.3 Web application development (A1 3.3)
- **3.3.1** Architecture uses the Authority's defined **AWS technology stack**, aligned with its cloud standards, security controls and deployment practices. The Authority reviews and endorses it **before implementation**.
- **3.3.2** Work is organised in team(s), each led by an appointed **development lead** responsible for technical oversight and delivery.
- **3.3.3** **Monthly review meetings** with the relevant Authority: progress updates, demos of prototypes or deliverables, whether changing requirements or constraints need a scope change, and user feedback and ideas.

---

## 7. Integration

MSI connects directly only to **NGEMR** and **Medical Datastore (MDS)**. Everything else reaches MSI data through MDS and the Integration Component. Hosted on MINDEF Commercial Cloud (MCC).

### 7.1 System interfaces (A1 3.4.1.1)
| From to | What moves | Mechanism | Network |
|---|---|---|---|
| MSI to NGEMR | (a) Read receipts that workflows are complete. (b) Patient List to a prespecified NGEMR module, per Authority standards. | FHIR API call | MCC to MOH Intranet |
| NGEMR to MSI | Patient context and non-MSI data (3.4.2.1) | Epic Subspace (FHIRcast) for context; FHIR API for data | Not stated |
| MSI to Medical Datastore | All SAF patient military medical records, in Authority standards (e.g. HL7) | File transfer | Within MCC |
| Medical Datastore to MSI @ OneNS | Selected military-specific health records, for servicemen's own view | API call | Within MCC |
| Medical Datastore to downstream systems (e.g. OSIT: HR, training) | MSI data for training safety and HR admin, via the Integration Component | Integration Component, then onward (AWS Direct Connect) | Not stated |

The last row is an **Assumption** from Figure 3 and Table 3 row 25. The RFQ's interface table lists only the first, third and fourth rows. A1 1.1 says MSI integrates with SAF internal systems through the Authority's EAI design, and 1.2.3.5 says MSI transfers data to MINDEF Data Centre "directly". We read both as going through MDS and the Integration Component.

| Source | Topic | Answer |
|---|---|---|
| Q113 | OneNS API frequency and throughput | No study done. |
| Tender brief item 1; Q114, Q121, Q123 | OneNS | Backend system-to-system, **no SSO**. No build inside OneNS. MSI provides the API and sends PDFs to other platforms. Data elements, format, platforms and nominal-roll upload formats defined in requirements gathering/implementation. |
| Q59 | NGEMR test environment | **Propose the required availability date in the RFQ response.** Connectivity, specs, test data and access before Feb 2027 not confirmed. |

### 7.2 NGEMR context synchronisation and data transfer (A1 3.4.2)
- **Context sync:** Epic Subspace, a framework implementing **FHIRcast**, for real-time context switching. **Data:** FHIR API calls.
- **Workstation prerequisite:** Epic **Hyperdrive and Hyperdrive Slingshot** installed on end-user workstations. Epic and Synapxe handle compatibility. The Synapxe infra team supplies installers for updates, and the Contractor and Authority test and confirm deployment.
- **Flow (3.4.2.3):**
  1. User logs in to Hyperdrive (Citrix-published), which starts a **SMART on FHIR outgoing context switch**.
  2. The context switch launches MSI in a browser on the workstation.
  3. MSI authenticates the request through **Interconnect (Auth)**.
  4. The MSI client registers with and subscribes to the **Hyperdrive Hub**.
  5. On a patient change, the Hub raises a context change event.
  6. The MSI client switches to that patient.
  7. MSI queries NGEMR data via FHIR API with the access token from authentication.
  8. On workflow completion, MSI sends a status update via FHIR API.
- **Seamless integration (3.4.2.4):** MSI keeps a **persistent WebSocket** to Hyperdrive, even in non-NGEMR workflows (e.g. Patient List) and when launched with no patient. MSI listens for events such as **OpenPatient** and **manages interruptions to in-progress workflows** so user and patient context never go out of sync.
- MSI complies with the **authentication framework defined by Epic and Synapxe** (3.4.2.5).
- **Architecture (Figure 3, subject to change):** workstation (Hyperdrive in Citrix Workspace App, MSI client, Slingshot Hub) to Citrix VDA server (Hyperdrive/Hub, Hyperspace Web) to MCC (MSI application, Interconnect Auth via OAuth 2.0, Interconnect EDI, Chronicles database).

| Source | Topic | Answer |
|---|---|---|
| Q99 | Version, licensing, test environment, defect SLA | Version not confirmed. Synapxe/Epic provide licences and update cadence. Test environment and defect-resolution SLA to be discussed with Synapxe/Epic. |
| Q100 | Timeout and no-patient behaviour | Planned: MSI inactive when NGEMR is inactive (e.g. WebSocket to Hyperdrive lost). A default simple landing page with no patient details. Re-auth largely defined by Synapxe/Epic. Contractor assesses feasibility and proposes improvements. Final after requirements gathering. |
| Q101 | Read-receipt schema | Synapxe and Epic provide specs **after PO award**. (Resource type question not answered.) |
| Q102 | Authentication spec | Synapxe/Epic provide it, with possible Contractor input. Contractor may propose a deadline. No token exchange with MINDEF SingPass / RHBK expected. |

### 7.3 Patient List interfacing (A1 3.4.3)
- Only identifiers of type **NRIC** go to NGEMR. MSI **rejects** submissions containing non-NRIC types, and validates and scans uploaded files, rejecting unexpected data elements before interfacing.
- Every upload is scanned for the Authority's cybersecurity (e.g. **malware**) and **integrity** requirements. The user is notified on failure.
- **Audit trail** of each transfer (not limited to): delivery status, user account, upload time/date from MSI, receipt time/date in NGEMR, filename, upload status.
- MSI receives status feedback from NGEMR (error message or code).

| Source | Topic | Answer |
|---|---|---|
| Q106 | How the file reaches NGEMR | Direct deposit vs Authority SFTP (e.g. EAI): decided **after PO award** with the NGEMR team. |
| Q98 | Performance targets | Planning figures: fewer than 1,000 lists, fewer than 50 concurrent users. Contractor proposes p95 response time and caching vs regenerate design. |
| Q119 | Sensitive-filter handling | Solutioned with the Authority and NGEMR team, preferably automated from user profile data. |
| Q126 | Sensitive-filter scope | Patient List only, not the rest of MSI or LWBS. |

Other clarifications on form configurability (Q97, Q124): the level of front-end configurability (metadata-driven designer? who customises? approval gates?) and the Common Form Customisation module are confirmed only after requirements gathering.

---

## 8. Size, epics and user stories

58 preliminary stories in 12 epics (Attachment A1-1). UoW = Unit of Work.

| Epic | Stories | UoW |
|---|---|---|
| Medical Board Review | 6 | 1,512 |
| Medical Classification (Pre-Enlistee) | 5 | 1,469 |
| Service Injury Claims and Statement of Case | 5 | 1,273 |
| Aeromedical Classification | 4 | 996 |
| Fitness for Instruction (FFI) | 6 | 940 |
| Naval Underwater Medicine (NUMC) | 4 | 880 |
| Generation of Patient List | 9 | 789 |
| Common - Baseline Template | 5 | 687 |
| Specialized Encounter Workflow | 3 | 463 |
| Common - Form Customisation | 7 | 460 |
| Common - Admin module | 2 | 262 |
| Displaying of Military Data (Medical Review / General Medical Consult) | 2 | 121 |

Sizing by development object (Annex C 3.5 Table 3-2):

| Object | Count | UoW each | UoW |
|---|---|---|---|
| App UI Component (Widget) | 807 | 4 | 3,228 |
| Simple App Logic | 75 | 20 | 1,500 |
| Complex App Logic | 17 | 50 | 850 |
| Data Operation (CRUD) | 175 | 10 | 1,750 |
| Data Transformation | 804 | 1 | 804 |
| Interface | 44 | 30 | 1,320 |
| Report Export (Complex) | 8 | 50 | 400 |
| **Total** | **1,930** | | **9,852** (rounded up to 10,000) |

- MSI plus LWBS is about 14,000 UoW (10,000 + 4,000).
- Corrigendum 1 changed sub-totals from 802/74/17/173/796/44/8 (9,784 UoW) to the revised figures above, without saying which stories changed. The per-story counts in Appendix A are the original text and may not add up to the revised totals. I did not re-add them.
- Q110, Q115, Q116: no user story is missing. The total is rounded up to 10,000 UoW. Stories 56 and 58 "missing" was a numbering error.
- Q89: **Phase 2 is 6 months and Phase 3 is 4**. After backlog finalisation, squad size can be adjusted to deliver 100% in the timeline. Progress is measured as a **percentage**.
- Q91: the Project Steering Committee (chaired by key Authority stakeholders) decides squad size adjustments vs requirement trade-offs. First juncture is after requirement finalisation, then ad hoc.

---

## 9. Timeline and service levels

Annex C A6; 13.2 as revised. Each phase ends on a fixed date (Table A6-1). The Authority may set another date in writing at least 2 months ahead. **Assumed dates** move RFQ dates by 3 months for a Jan 2027 start (confirm after award). MSI shares milestones with LWBS.

| Milestone | Assumed | RFQ date | Duration | Must be true |
|---|---|---|---|---|
| Phase 1: Inception | May 2027 | Feb 2027 | 5 mo | Workshops done, backlog signed off. MSI/LWBS: journeys, personas, workflow maps; **over 20% of backlog done**. NGEMR: initial integration testing with MSI and MDS through the Integration Component. |
| CDS rules due | May 2027 | Feb 2027 | n/a | Authority aims to hand over rules (Q96, Q120). |
| Epic/Synapxe specs | After award | After award | n/a | Read-receipt spec and authentication framework. We may propose a deadline (Q101, Q102). |
| Phase 2: Build | Sep 2027 | Jun 2027 | 4 mo per A6; **6 mo per Q89** | MSI/LWBS over 60% of backlog done |
| Phase 3: Build | Mar 2028 | Dec 2027 | 6 mo per A6; **4 mo per Q89** | MSI/LWBS 100% of backlog done |
| Phase 4: Training, ready to deploy | Jul 2028 | Apr 2028 | 4 mo | User training; on-site acceptance, data migration, performance and security testing done |
| Phase 5: Go-live | Oct 2028 | Jul 2028 | 3 mo | MSI live in production with launch event; follows NGEMR go-live |
| Stabilisation ends | Jan 2029 | Oct 2028 | 3 mo | 3 months fixed-price stabilisation, then maintenance |

Service levels: see 6.2 (24/7 operation, 99.90% availability, Severity 1 response 15 minutes, recovery within 4 hours).

---

## 10. DSTA clarifications on how requirements get finalised

- **Q24:** Contractor refines user stories and requirements with the Authority after award and develops from the finalised version the Authority approves (quoting SoW 3.2).
- **Q107:** The nature of the application is described by all of Appendix A1.
- **Q122:** "Most recent" MSI data means the latest submission of forms/MSI details for the patient.
- CDS, sizing, integration and account clarifications are in the sections they explain (1, 5, 6, 7, 8).

---

## 11. Open questions and discrepancies

| # | Question | Why it matters | Source |
|---|---|---|---|
| 1 | How is "over 20% of backlog done" measured (items or UoW), and who accepts it? About 2,800 UoW in 5 months if UoW-based (our calculation). A 148 UoW gap sits between 9,852 and the rounded 10,000. | Due in the same phase as backlog sign-off. Q89 says percentage but not the basis. | A6; Q89 |
| 2 | How do we get Epic access for context sync and FHIR APIs? | DSTA decided we need not sign Epic agreements, so the route is unclear. Licences and specs come after award. | A1 3.4.2; Q99, Q101; DSTA email (not yet filed) |
| 3 | **Phase 2/3 durations:** Q89 says 6 and 4 months, but the A6 end dates make them 4 and 6. | The 60% and 100% targets depend on it. Get revised dates in writing. | A6; Q89 |
| 4 | What happens if CDS rules arrive late? | Aim is end Feb 2027, the end of Phase 1. Impact on milestones and productivity KPI 1 was not answered. | Q96 |
| 5 | When is an NGEMR test environment available? | Initial integration testing due end Feb 2027. DSTA asked us to propose the date. | Q59, Q99; A 13.2 |
| 6 | How does the Patient List file reach NGEMR (direct, or Authority SFTP/EAI)? | Changes the interface we build. Decided after award. | Q106 |
| 7 | Does MSI connect to SAF systems and MINDEF Data Centre itself? A1 1.2.3.5 says "directly"; the interface table lists only NGEMR, MDS and OneNS (via MDS). | Changes how many interfaces MSI owns. | A1 1.1, 1.2.3.5, 3.4.1.1; Table 3 row 25 |
| 8 | Who owns the MCC to MOH Intranet path? | MSI's FHIR calls and read receipts cross it. | A1 3.4.1.1 |
| 9 | What is in Corrigendum 2 Attachment 3 (latest Scope of Work, not in our set)? | Appendix A1 may have changed. | Revision register |
| 10 | Duplicate S/N 28 in Table 3; typos "MGS 2.0" (Q122), "MCSS 2.0" (module 4), "PEMSE" in NUMC and aeromedical stories, "ACES" vs "ACE". | Cite items by text. Fix terminology in workshops. | Table 3, Table 4, stories 5, 36, 40 |
| 11 | Inactivity expiry period and provisioning SLA are undefined. | Needed for design, test and NFR sizing. | Q103, Q104 |
| 12 | Form customisation scope (metadata-driven designer? who? approval?) is mostly deferred to requirements gathering. Q222 adds only that we propose something meeting the Scope of Work "for non-tech-savvy users". | Drives effort in the Form Customisation epic (460 UoW). | Q97, Q124, Q222 |
| 13 | No RPS or OneNS throughput profile. 600 concurrent is a peak-burst figure with unknown read/write mix. | We must state sizing assumptions. They affect serverless vs EC2 choices. | Q105, Q112, Q113 |
| 14 | Project-office-only MCC access, no WFH, hours verified for T&M, on-site for out-of-hours Sev 1. Clearance lead time unanswered. | Staffing and cost model. | Q52, Q71 |
| 15 | Vulnerability assessment: independent certified team required, but cost of the test and fixes is not allocated. | Budget and scope boundary. | Q117 |
| 16 | Hyperdrive/Slingshot are workstation prerequisites, updated by Synapxe. Contractor and Authority own testing and rollout. | Test and rollout effort on infrastructure we don't control. | A1 3.4.2.2 |
| 17 | MSI goes inactive when NGEMR does (including Patient List users). | A Patient List user could lose work. Needs a draft-handling rule. | Q100 |
| 18 | Per-story counts are pre-corrigendum. | Ask DSTA for the revised story-level table before estimating from it. | Q110 |
| 19 | Stories 28 and 46 have identical chairman-approval text. Story 44 is flagged by the RFQ as an assumption. | Likely scope overlap to confirm in workshops. | Attachment A1-1 |
| 20 | Story 56 gives admins field-level access control, while Table 3 items 32 and 44 define unit-based sensitive filters. | Approach to unit-based access is undecided. | Q119; Attachment A1-1 |
| 21 | CDS (Complex App Logic) is only 17 objects, yet the rules arrive late and may change. | If the rules are more complex than assumed, size could rise. This is our inference, not stated by DSTA. | Attachment A1-1; Q96, Q120 |

---

## Appendix A: Preliminary user stories (Attachment A1-1)

Story text is summarised, not verbatim. **Column key:** W = App UI Component (Widget), SL = Simple App Logic, CL = Complex App Logic, CRUD = Data Operation, DT = Data Transformation, IF = Interface, RE = Report Export (Complex).

### Common - Baseline Template (1 to 5)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 1 | Common page template so all epics are consistent, scalable and maintainable | 8 | 1 | 0 | 2 | 8 | 0 | 0 |
| 2 | Save work as draft and resume. Others can view saved/completed entries but not edit or start the same workflow for that patient until the first user exits | 2 | 1 | 1 | 2 | 8 | 0 | 0 |
| 3 | Prompt to save or discard incomplete work when the NGEMR patient context switches or the MSI window closes | 2 | 3 | 0 | 0 | 0 | 0 | 0 |
| 4 | Filter and sort a patient's military medical records (e.g. historical FFI outcomes, PES grading) | 3 | 0 | 0 | 2 | 8 | 0 | 0 |
| 5 | Printouts of military medical certificates (FFI, ACES, PEMS, NUMC, Upchit/downchit) | 2 | 0 | 0 | 2 | 15 | 0 | 7 |

### Common - Form Customisation (6 to 12), system administrator
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 6 | Re-order and resize form screen elements | 9 | 1 | 0 | 3 | 8 | 0 | 0 |
| 7 | Toggle hide/show non-mandatory, non-CDS, non-NGEMR data elements | 3 | 1 | 0 | 3 | 8 | 0 | 0 |
| 8 | Change attributes of non-CDS, non-NGEMR elements (e.g. extra dropdown option) | 3 | 1 | 0 | 5 | 8 | 0 | 0 |
| 9 | Add new data elements (new or existing fields) | 3 | 1 | 0 | 5 | 8 | 0 | 0 |
| 10 | System keeps intended logic (e.g. CDS) and field types intact when forms are customised | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| 11 | Track and display previous form changes | 2 | 0 | 0 | 2 | 8 | 0 | 0 |
| 12 | Preview of the customised form | 8 | 0 | 0 | 2 | 8 | 0 | 0 |

### Common - Admin module (13, 14)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 13 | User management to control access to MSI | 17 | 1 | 0 | 2 | 8 | 0 | 1 |
| 14 | Manage module access rights at user-role level | 12 | 1 | 0 | 2 | 8 | 0 | 0 |

### Displaying of Military Data, Medical Review / General Medical Consult (15, 16)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 15 | Sync the same patient context as NGEMR | 2 | 1 | 0 | 0 | 0 | 1 | 0 |
| 16 | On first selecting a patient in NGEMR, show all patient-level military data fields on one screen | 2 | 1 | 0 | 2 | 15 | 0 | 0 |

### Fitness for Instruction (17 to 22)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 17 | Chronological full list of a patient's FFI outcomes, including changes | 9 | 0 | 0 | 2 | 8 | 0 | 0 |
| 18 | Show the FFI record triggered from NGEMR (ClinDoc completion or in-basket notification) | 8 | 0 | 0 | 2 | 8 | 1 | 0 |
| 19 | Retrieve NGEMR fields (including self-administered questionnaires), run CDS and propose an FFI outcome | 2 | 0 | 4 | 0 | 8 | 1 | 0 |
| 20 | MO submission: agree, or submit for waiver, with mandatory structured fields and optional remarks. Auto-route to the higher authority by FFI type and unit/vocation | 12 | 3 | 0 | 5 | 8 | 1 | 0 |
| 21 | Approver gets NGEMR push notification, opens the FFI encounter, enters Waived/Not Waived with remarks. Outcome updates | 12 | 3 | 0 | 5 | 8 | 1 | 0 |
| 22 | "Automated" FFIs: HealthHub questionnaire via NGEMR runs through CDS and the outcome saves with no MO sign-off, for display in OneNS | 5 | 1 | 1 | 2 | 8 | 1 | 0 |

### Medical Board Review (23 to 28)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 23 | Chronological full list of medical board reviews with PES grading and MCS scores | 17 | 0 | 0 | 2 | 23 | 0 | 0 |
| 24 | Show the board record triggered from NGEMR | 15 | 0 | 0 | 2 | 23 | 1 | 0 |
| 25 | PES re-grading: after SOC in NGEMR, display the SOC form, capture mandatory MSI fields, route to higher authorities and request a Medical Board | 20 | 4 | 1 | 5 | 23 | 1 | 0 |
| 26 | MCS re-evaluation: auto-generate MCS scores and MCS 2.0 disposition from NGEMR data and CDS. Revised scores follow the SOC route | 20 | 4 | 1 | 5 | 23 | 1 | 0 |
| 27 | Higher authority notified in NGEMR of an SOC, opens the encounter and sees the SOC note in MSI to endorse/approve | 23 | 3 | 0 | 5 | 23 | 3 | 0 |
| 28 | Board chairman notified when the board date is scheduled. Sees the chairman note pre-filled from the SOC and enters accepted/rejected/referred to specialist board, with remarks | 26 | 3 | 0 | 5 | 23 | 3 | 0 |

### Medical Classification, Pre-Enlistee (29 to 33)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 29 | Full historical list of Medical Classification records | 29 | 0 | 0 | 2 | 23 | 0 | 0 |
| 30 | Show the record triggered from NGEMR | 27 | 0 | 0 | 2 | 23 | 1 | 0 |
| 31 | PES grading: route to higher authority to endorse or reject, with mandatory structured/unstructured fields | 32 | 4 | 1 | 5 | 23 | 1 | 0 |
| 32 | MCS disposition: pull MCS scores and the CDS-recommended disposition from NGEMR, accept, and route for endorsement | 35 | 4 | 1 | 5 | 23 | 1 | 0 |
| 33 | Higher authority endorses or denies the PES status or MCS disposition | 38 | 4 | 0 | 5 | 23 | 3 | 0 |

### Naval Underwater Medicine, NUMC (34 to 37)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 34 | Full list of NUMC records | 17 | 0 | 0 | 2 | 15 | 0 | 0 |
| 35 | Show the NUMC record triggered from NGEMR | 15 | 0 | 0 | 2 | 15 | 1 | 0 |
| 36 | Auto-generate the Diver/Submariner Screening Outcome from PEMSE and annual recertification data via CDS, then route for approval | 20 | 3 | 3 | 5 | 15 | 1 | 0 |
| 37 | Higher authority approves or denies | 23 | 1 | 0 | 5 | 15 | 3 | 0 |

### Aeromedical Classification (38 to 41)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 38 | Full list of aeromedical classification records | 24 | 0 | 0 | 2 | 15 | 0 | 0 |
| 39 | Show the ACES/PEMS record triggered from NGEMR | 23 | 0 | 0 | 2 | 15 | 1 | 0 |
| 40 | Auto-generate the Aeromedical Screening Outcome via CDS, then route for approval | 27 | 3 | 3 | 5 | 15 | 1 | 0 |
| 41 | Higher authority approves or denies | 30 | 1 | 0 | 5 | 15 | 3 | 0 |

### Service Injury Claims and Statement of Case (42 to 46)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 42 | Chronological full list of service injury claim records (similar to Medical Board Review) | 21 | 0 | 0 | 2 | 23 | 0 | 0 |
| 43 | Show the Service Injury SOC record triggered from NGEMR | 20 | 0 | 0 | 2 | 23 | 1 | 0 |
| 44 | Selecting PD Board in NGEMR shows the SIMAT. Capture mandatory fields, route for a board and send to SIDS (assumes Medical Board Review fields are needed in addition to SIMAT) | 23 | 3 | 1 | 5 | 30 | 3 | 0 |
| 45 | PD Board member notified in NGEMR once SOC is submitted and an appointment is scheduled. Sees the SOC note in MSI to endorse/approve | 26 | 1 | 0 | 5 | 30 | 3 | 0 |
| 46 | Board chairman notified of the scheduled date and sees the pre-filled chairman note (text matches story 28) | 26 | 3 | 0 | 5 | 23 | 3 | 0 |

### Specialized Encounter Workflow (47 to 49)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 47 | Chronological full list of a patient's encounter records | 17 | 0 | 0 | 2 | 15 | 0 | 0 |
| 48 | Show the record triggered from NGEMR | 15 | 0 | 0 | 2 | 15 | 1 | 0 |
| 49 | Launch from NGEMR via a button to document MSI data for e.g. PCC or counsellor visits, tagged to the encounter | 20 | 3 | 0 | 5 | 15 | 1 | 0 |

### Generation of Patient List (50 to 58)
| # | Story | W | SL | CL | CRUD | DT | IF | RE |
|---|---|---|---|---|---|---|---|---|
| 50 | Overview of Patient Lists created | 5 | 0 | 0 | 2 | 8 | 0 | 0 |
| 51 | Create/update with multiple filters on military or medical fields; import nominal files of varying types; duplicate; create from scratch; add/delete individuals before submit | 9 | 3 | 0 | 3 | 15 | 0 | 0 |
| 52 | Merge existing lists | 9 | 1 | 0 | 3 | 15 | 0 | 0 |
| 53 | Refresh with the same filters | 2 | 1 | 0 | 2 | 15 | 0 | 0 |
| 54 | Export the list to NGEMR with military-sensitive information removed | 3 | 1 | 0 | 2 | 0 | 1 | 0 |
| 55 | Owner shares for view or edit and can transfer ownership. No concurrent editing | 9 | 1 | 0 | 5 | 15 | 0 | 0 |
| 56 | Admin: field-level access control, and grant/revoke Patient List module access | 5 | 1 | 0 | 5 | 15 | 0 | 0 |
| 57 | Admin: configure validity duration (e.g. 1 year) before purge, and delete lists regardless of validity | 5 | 1 | 0 | 2 | 0 | 0 | 0 |
| 58 | Admin: transfer list ownership to another user | 5 | 1 | 0 | 2 | 8 | 0 | 0 |
