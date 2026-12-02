# Data Migration Requirements (PACES 3 to Medical Datastore)

**Status:** Preliminary. Annex C Appendix A7 is "preliminary and illustrative". Only requirements the Authority formally approves are the basis for development (A7 note to suppliers; Q24).

**Sources:** Annex C Appendix A7 and Attachment A7-1 (original text with Corrigendum 1 changes applied); Corrigendum 1 Attachment 1 (cited as Q numbers); tender brief Q&A, 13 May 2026; Annex C A6 (timeline).
**Tags:** **Fact** = stated in RFQ or Corrigendum 1. **Assumption** = our reading, to confirm with DSTA.
Related: [medical-datastore-integration.md](medical-datastore-integration.md) (the target; A3 1.1.3 and 2.2.7).

## Contents
1. What data migration is and scope
2. The eight steps (A7 3)
3. How data moves
4. Deliverables
5. Security requirements
6. How big the migration is
7. Timeline
8. DSTA clarifications by topic
9. Open questions and discrepancies

---

## 1. What data migration is and scope

- **Goal:** import extracted PACES 3 data into the System **accurately and securely, with minimal downtime and no disruption to operations**, keeping data integrity, accuracy and security (A7 1.1, 2.1).
- **The split of work:** the incumbent extracts, we convert, transform, load and reconcile, and a third party loads the same data into NGEMR.

| Step | Who | Source |
|---|---|---|
| Extract from PACES 3 | **Incumbent** (the PACES 3 team). Not us. | A7 1.2 |
| Convert, transform and load into the Medical Datastore | **Us**, with the Authority | A7 3.4 d |
| Import into NGEMR | **A third party** that manages the NGEMR scope. Not us. | A7 1.2; Q187 |

### Primary objectives (A7 2.1)
- a. Migrate all relevant data accurately.
- b. Ensure data quality, integrity and security throughout.
- c. Minimise downtime and avoid business disruption.
- d, e. Successful **validation** and **verification** of migrated data.
- f. Documentation of the migration plan and reports.
- g. **Knowledge transfer** to the Authority on the data transformation, for post-migration. (Not in the deliverables list in 5.1; see open questions.)

### Source systems (A7 3.1)
Six PACES 3 systems: (a) Electronic Medical Record, (b) Radiology Information, (c) ECG Management, (d) Document Management, (e) Military Medical, (f) eCase Management.

### Shape of the data
- Extracted as **flat files, pipe-delimited** (Q181, Q184).
- Estimated about **2 TB** in all, all years, and about **191.8 million records** (section 6; Q186 as cited in the summary page; that answer was not in the pasted text).
- **No full DICOM object migration** (Q185; tender brief item 1).
- **Unstructured data loads as is**, with no transformation or clinical-entity extraction, except where a military-specific system needs it on business grounds. No need to interface the migrated data to OSIT systems. Diagnosis codes are already in standard terminology (Q140; tender brief item 4).
- Production data classified **RESTRICTED (SENSITIVE-HIGH)** (Q201).

### Pricing basis
Migration has **no UoW estimate**. We quote manpower for it within the **squad fees** (Pricing Table A, S/N 1). **Performance Metrics apply to the full sum of squad fees payable under each phase, including the data migration squad**, because it may also work with other squads (Q9, Q93, Q129).

---

## 2. The eight steps (A7 3.1 to 3.8)

### 2.1 Discovery and assessment (3.1)
Understand PACES 3 and the target data structures. Work out extraction requirements with the incumbent. Hold stakeholder workshops to define migration requirements, **assess data quality and volume**, and identify sources, dependencies and challenges.

### 2.2 Mapping and transformation (3.2)
- Map data fields from the legacy systems, per agreed extraction specifications, to the target.
- Define transformation rules (cleaning, data type changes).
- Develop and test transformation scripts and processes.
- Support **DICOM, HL7 and other custom standards** (one example of a custom standard is XML, Q188) and **disease-coding systems** the Authority determines (e.g. SNOMED, ICD).
- "Conversion" in the RFQ means **transformation**. Transformation of structured data may be needed depending on our Datastore design (Q189).

### 2.3 Planning and strategy (3.3)
Subject to the Authority's approval:
- a. Choose the strategy: **big bang, phased or delta load**.
- b. Schedule with key milestones, aligned to the overall project schedule.
- c. Identify risks and mitigations (data loss, corruption, downtime).
- d. Identify in-scope and out-of-scope fields with the Authority.
- e. Estimate **resources needed from the Authority** for cleansing and verification.
- f. State any **impact or downtime on existing operations** (e.g. data-entry freeze for cut-over), subject to the Authority's agreement.
- g. Align and execute migration and conversion with the application migration, including specification, development and testing of programs.
- h. Engage the Authority's appointed contractors on extraction and migration support.
- i. Brief on the exercises and schedule, including durations for extraction, conversion and loading, and for generating reconciliation and verification reports.

### 2.4 Extraction and pre-migration (3.4)
- a. Work with the Authority's appointed contractors on extraction requirements, ensuring integrity.
- b. **Clean and normalise** data to meet the target's requirements.
- c. Initial data quality check for completeness and accuracy.
- d. Three process steps: extraction, **conversion and transformation**, **loading**. We own the second and third and work with the Authority's contractor on extraction. **We provide the transformation and loading tool for end-to-end migration.**

### 2.5 Execution (3.5)
- a. Migrate **in batches** (if applicable), minimising disruption.
- b. Monitor for issues and delays.
- c. Apply transformation rules and maintain integrity.
- d. In the Data Conversion Plan, state how to capture **additional data items for the same periods** that MINDEF/SAF requires, and supply the capture mechanisms (e.g. spreadsheets).
- e. Provide software programs and scripts for migration from legacy systems to PACES 4.
- f. Establish validation procedures so loaded data is clean, accurate and consistent.
- g. Provide **automated** verification of migrated data, including comparison with extracted data, as far as possible.
- h. **At least five Data Conversion and Transformation trials at each batch.** (Corrigendum 1 changed "at each phase" to "at each batch", Q179.)
- i. **At least two Data Loading trials** simulating actual migration. These are **in addition to** the conversion trials (Q180).

### 2.6 Validation and testing (3.6)
- a, b. Validation tests; compare target to source for completeness and accuracy.
- c. **End-to-end reconciliation** with the Authority during conversion trials and the actual migration.
- d. Scripts to automate validation and reconciliation; for manual reconciliation, support the Authority.
- e. Propose and support **sampling manual verification**.
- f. **End-to-end reconciliation reports** covering quantitative, qualitative and manual sampling verification.
- g. Address issues found. h. Meet the **acceptance criteria in the migration plan**.

### 2.7 User acceptance testing (3.7)
Coordinate with the Authority to validate migrated data in critical business scenarios through PACES 4 systems. Capture and resolve feedback. Produce a **UAT report** on outcomes, issues and resolutions.

### 2.8 Go-live and post go-live support (3.8)
Provide go-live and post-go-live support. Resolve issues the Authority reports on migrated data. Investigate for **systemic migration problems** and resolve them in a timely way. Recovery and re-run expectations follow the general stabilisation and Day 2 operations and support requirements (Q192).

---

## 3. How data moves

| From to | What moves | How | Source |
|---|---|---|---|
| PACES 3 team to us | Extracted data, with metadata and data dictionary but **no schema definition** | Flat files, pipe-delimited. The incumbent encrypts; we and the Authority decrypt, depending on the final team structure and roles | Q182, Q183, Q184 |
| Us to Medical Datastore | Converted and transformed data, loaded in batches | Our transformation and loading tool | A7 3.4 d, 3.5; A3 2.2.7 |
| PACES 3 data to NGEMR | The same data set, cleansed by the incumbent with the Authority and the NGEMR team (Synapxe) | A third party manages it. Outside our scope. | A7 1.2; Q187; tender brief item 3 |

- The incumbent, with the Authority and the NGEMR team, prepares the same data set for NGEMR. **Depending on our Datastore design, further transformation or cleansing may be required** (tender brief item 3; Q187, Q194, Q197).
- We are expected to work with the incumbent on understanding and mapping the legacy data to PACES 4 (Q183).
- All transfers use **only secure channels the Authority provides or approves** (A7 4.1 b).

---

## 4. Deliverables (A7 5.1)

a. Data mapping document (source-to-target field mapping).
b. Data transformation rules documentation.
c. Migration plan and timeline.
d. Migration execution logs and reports.
e. Post-migration validation report.
f. User Acceptance Testing (UAT) report.
g. Final migration report, with lessons learnt and best practices.

Also required elsewhere in A7: conversion and loading **tool**, scripts and programs (3.4 d, 3.5 e), reconciliation reports (3.6 f), and a Data Conversion Plan (3.5 d).

---

## 5. Security requirements (A7 4.1)

| Rule | What it says | Source |
|---|---|---|
| Personal data law | All migration involving patient or clinical information complies with the **PDPA** and the Authority's data protection requirements | A7 4.1 a |
| Transfer channels | Only secure channels provided or approved by the Authority. No alternative or third-party mechanisms | A7 4.1 b |
| Access | Follows the Authority's workflow process and the **principle of least privilege** | A7 4.1 c |
| Clean-up | Securely delete temporary or residual data on completion, upholding confidentiality, integrity and availability | A7 4.1 d |
| Staging | Temporary staging data stays within specific network zones or isolated environments, since it is production RESTRICTED (SENSITIVE-HIGH) data | Q201 |
| Data model and sensitive fields | Remodel may be needed depending on our Datastore design. We work with the Authority to meet policy compliance for SENSITIVE-HIGH data. (Whether field-level encryption or masking is needed and who owns PDPA controls was asked; not answered directly.) | Q196 |
| Acceptance | Meet migration plan acceptance criteria, incl. reconciliation on quantity, quality and manual samples | A7 3.6 f, h |

---

## 6. How big the migration is

The RFQ sizes migration by **records**, not UoW (Attachment A7-1). I re-added the lines: **51 lines in 20 categories, 191,816,690 records**. Category totals match the summary page.

| Category | Lines (description: records) | Total |
|---|---|---|
| Results | LABIN/LABMAN 21,948,000; NHCS 194,000; POCT 3,521,000; RAD 582,000; EMR 731,000 | 26,976,000 |
| Orders | Diagnostic 10,336,000; Medication 7,795,000; Other 4,465,000 | 22,596,000 |
| Health Issues | Codes/Tags 1,853,000; Blood Group 1,582,000; Chief Complaint 1,528,000; Complaint 543,000; Dental Dx 239,000; Family History 3,000; Historical Dx 3,927,000; Medical Alerts 630,000; Medical/Surg Hx 4,000; Military Medical Grade 3,357,000; Military Medical Grading Dx 4,613,000; Secondary Dx 500; Visit Dx 2,340,000 | 20,619,500 |
| Legacy Results | Results | 19,412,694 |
| Legacy Orders | Orders | 19,215,887 |
| Allergies (as printed) | Active 486,000; Inactive 19,000; Fit-For-Instructions 775,000; Health Screening Programme 356,000; Pre-enlistment 2,653,000; Report Sick 1,554,000; All Others 10,621,000 | 16,464,000 |
| Legacy Visits | Visits | 15,713,994 |
| Medical Certificate | Medical Certificates | 10,655,000 |
| Visits | Observation 15,000; Outpatient 8,676,000; Phone Note 490,000; Virtual Enc 26,000 | 9,207,000 |
| Military Sensitive Info | Military Sensitive Info | 6,633,000 |
| Medical Excuses | Medical Excuses | 5,393,830 |
| Fit-For-Instructions Outcome | FFI Outcome | 3,269,000 |
| Patients | Patients | 2,595,000 |
| Appointments | Active 847,000; Complete 1,021,000; Cancelled 690,000; Waitlist 10,000 | 2,568,000 |
| Medical Board Military Grading Form | Military Grading Form 1,603,210; Health Screening Programme Outcome 418,500 | 2,021,710 |
| Legacy Military Grading | Military Grading | 2,012,655 |
| Medical Classification Centre (MCC) Military Grading Form | Military Grading Form | 1,915,420 |
| Medical Codes | Codes | 1,800,000 |
| Digital Records | Documents | 1,648,000 |
| Counselling Records | Counselling related data (appointments, notes, referrals) | 1,100,000 |
| **Total** | | **191,816,690** |

Observations (ours, from the table):
- **The four "Legacy" categories total 56,355,230 records, about 29%** of the whole. The RFQ does not define "legacy" (likely older PACES 3 data, possibly from before earlier systems).
- **Five lines sit under the "Allergies" heading** that are not allergies: Fit-For-Instructions, Health Screening Programme, Pre-enlistment, Report Sick, All Others (15,959,000 records). That leaves 505,000 true allergy records. It looks like a heading error. **"All Others" at 10,621,000 is the largest single line and is not described.**
- **Medical Certificates plus Medical Excuses** are 16 million records, and Digital Records are 1.6 million documents (unstructured, loaded as is).
- The category list is **not mapped to the six source systems** in A7 3.1.
- No UoW is given. Stable requirements are quoted as manpower (Q129, Q9, Q93).

---

## 7. Timeline

**The RFQ dates one thing for migration: it is complete by the end of Phase 4** (Annex C A6). It sets **no dates for the eight steps**. The step placement below is **our assumption**: each step sits in the phase where its inputs exist. The Datastore design is defined by the end of Phase 1, more than 60% built by the end of Phase 2, and complete by the end of Phase 3 (A6), so mapping can start early, but transformation and trials finish only as the target takes shape. Confirm with DSTA and the PACES 3 team after award.

Each phase ends on a fixed date (Table A6-1). The Authority may set another date in writing at least 2 months ahead. **Assumed dates** move RFQ dates by 3 months for a Jan 2027 start (confirm after award).

| Milestone | Assumed | RFQ date | Duration | What must be true (our assumption unless stated) |
|---|---|---|---|---|
| Phase 1: Inception | May 2027 | Feb 2027 | 5 mo | **Step 1:** PACES 3 structure and six source systems understood, extraction requirements agreed with the PACES 3 team, data quality and volume assessed. Agreed with the Authority and the PACES 3 team: the extract timeline (Q195) and an early outline of the migration strategy. |
| Phase 2: Build | Sep 2027 | Jun 2027 | 4 mo per A6 | **Step 3:** migration plan approved (strategy, schedule, risks, in/out of scope, downtime). **Step 2:** source-to-target mapping document done. **Step 4:** first extract received and profiled. **Step 5:** first conversion trial, once the Datastore has over 60% of its structure. |
| Phase 3: Build | Mar 2028 | Dec 2027 | 6 mo per A6 | **Step 2:** transformation rules documented, scripts built and tested. **Step 5:** conversion trials under way (at least five per batch), each with a reconciliation report. **Step 4:** cleansing agreed; later extracts received. |
| Phase 4: Training, ready to deploy | Jul 2028 | Apr 2028 | 4 mo | **Stated by the RFQ: data migration complete.** At least two loading trials done, then the migration. **Step 6:** end-to-end reconciliation and validation report. **Step 7:** UAT on migrated data, UAT report, run with on-site acceptance testing. |
| Phase 5: Go-live | Oct 2028 | Jul 2028 | 3 mo | **Step 8:** go-live support; issues on migrated data resolved. |
| Stabilisation ends | Jan 2029 | Oct 2028 | 3 mo | Step 8 continues: systemic migration problems resolved. Final migration report with lessons learnt. |

Notes:
- Q89 (Phase 2 is 6 months, Phase 3 is 4) was asked about MSI and LWBS. Whether it applies here is not stated.
- Q195: we agree the extract timeline with the Authority and the PACES 3 team, and make sure migration completes before the required date. No committed incumbent delivery date.
- The migration schedule must also line up with the NGEMR load of the same data by a third party.

---

## 8. DSTA clarifications by topic

| Topic | What DSTA said | Source |
|---|---|---|
| Final requirements | Contractor refines requirements with the Authority after award and develops from the approved version. | Q24 |
| Pricing | Quote manpower for all of Part B (Implementation), including data migration, under S/N 1 of Pricing Table A (squad fees). Performance Metrics apply to the full squad fees per phase, including the data migration squad. | Q9, Q93 |
| Source files | PACES 3 team extracts flat files, pipe-delimited, and provides metadata and data dictionary but not the schema. We work with them to map the legacy data. | Q181, Q183, Q184 |
| Cleansing | The incumbent works with the Authority and the NGEMR team to cleanse and prepare the same data set. Our Datastore design may need further transformation or cleansing. No data quality assessment results, cleansing proportion or profiling scope were given. | Q187, Q194, Q197; tender brief item 3 |
| Encryption | The incumbent encrypts. We and the Authority decrypt, depending on team structure. | Q182 |
| Trials | Five conversion trials **per batch**, not per phase. At least two loading trials **in addition**. We propose the scale, data subset and Authority resources per trial. | Q179, Q180 |
| Success metrics | We propose reconciliation metrics, tolerances and thresholds for agreement after award. Duplicate resolution and retention/purge rules are ours to propose, depending on our solution. | Q190, Q191, Q193, Q199 |
| No rollback | The Datastore is new, so there is no previous version to roll back to. We propose how to switch over. Legacy read-only status and maximum downtime not stated. | Q198, Q200 |
| Recovery | Follows the general stabilisation and Day 2 O&S requirements. | Q192 |
| Timeline | We agree the extract timeline with the Authority and the PACES 3 team and complete migration before the required date. | Q195 |
| Scope limits | No full DICOM object migration. Unstructured data loads as is. Conversion means transformation. Custom standards example: XML. | Q140, Q185, Q188, Q189; tender brief items 1 and 4 |
| Data model | May need remodelling depending on our Datastore design, and must meet policy for SENSITIVE-HIGH data. Staging stays in controlled network zones. | Q196, Q201 |

---

## 9. Open questions and discrepancies

| # | Question | Why it matters | Source |
|---|---|---|---|
| 1 | **Is our assumed migration schedule right?** The RFQ dates only the end of Phase 4. | Placement of the eight steps, especially first extract arrival and trial start, needs DSTA and PACES 3 team confirmation. | A6; A7 3; our assumption |
| 2 | **When will the PACES 3 extracts arrive?** No committed delivery date. | Migration, trials and cut-over all wait on them. | Q195 |
| 3 | **What are the success metrics?** We propose reconciliation metrics and tolerances; DSTA agrees after award. | Without them we cannot plan trial exit criteria or acceptance. | Q193, Q199 |
| 4 | **How do we cut over with no rollback?** Big bang vs phased vs delta changes risk and downtime. Legacy read-only status, freeze windows and maximum downtime are unstated. | Cut-over design, with A7 3.3 f needing the Authority's agreement. | Q198, Q200; A7 3.3 a, f |
| 5 | **How does the NGEMR load line up with ours?** A third party loads the same data into NGEMR after cleansing. Dates and data versions must match. | Risk of the two loads diverging. | A7 1.2; Q187 |
| 6 | **Which Authority resources do the trials need, and how many batches?** The effort per trial and the data subset are for us to propose, and "five trials per batch" is open-ended because the number of batches is not set. | Total trial count, MCC consumption cost and squad size. | Q179, Q180 |
| 7 | **Who cleanses?** A7 3.4 b makes us clean and normalise. Q187 says the incumbent, Authority and NGEMR team cleanse the NGEMR data set, with further work possible for our design. Q194 (data quality assessment, share of records needing cleansing, acceptance threshold) was not answered. | Effort and who bears data-quality risk. | A7 3.3 e, 3.4 b; Q187, Q194, Q197 |
| 8 | **Commercial exposure:** migration is manpower with no UoW basis, yet **Performance Metrics apply to the whole squad fee including the migration squad**. | Migration delays could cut payment across squads. | Q9, Q93 |
| 9 | **"See Attachment A5-1" in A7 3.1 looks like a typo.** The sizing is in A7-1; A5-1 is the MCC tech stack. | Reference error. | A7 3.1 |
| 10 | **Five non-allergy lines sit under "Allergies"** in Attachment A7-1, and "All Others" (10.6M) is undefined. | Heading error; mapping and effort for the largest line. | A7-1 |
| 11 | **What does "Legacy" mean?** Four "Legacy" categories total 56.4M records (about 29%). | Whether they are a separate source, older schema, or separate load. | A7-1 |
| 12 | **Records are not mapped to the six source systems.** | Mapping effort per system and extract planning. | A7 3.1; A7-1 |
| 13 | **Which standards actually apply?** A7 3.2 requires DICOM, HL7 and custom standards (e.g. XML) and SNOMED/ICD coding, yet the extract is pipe-delimited flat files, DICOM objects are out of scope, and diagnosis codes are already standardised. | Possible over-specification, or unstated inputs. Confirm what is truly needed. | A7 3.2; Q184, Q185, Q188, Q140 |
| 14 | **Where do radiology images live?** No full DICOM migration, but A7 covers a Radiology Information System, and the question about linking reports to DICOM studies was not answered. | Whether report-to-image links must be preserved or dropped. | Q185 |
| 15 | **Knowledge transfer** (A7 2.1 g) and the **Data Conversion Plan** (3.5 d) are not in the deliverables list in 5.1. | Hidden deliverables to plan for. | A7 2.1 g, 3.5 d, 5.1 |
| 16 | **Delta load and incremental ingestion.** A7 3.3 a lists delta load as a strategy, but Q198 (daily incremental volume) was answered only with "the datastore is new". Whether PACES 3 keeps running until cut-over and so produces deltas is not stated. | Strategy choice and cut-over window. | A7 3.3 a; Q198 |
| 17 | **Sensitive-field controls:** Q196 asked about field-level encryption, tokenisation, masking and PDPA control ownership. The answer was general. | Design and compliance effort. | Q196; A7 4.1 a |
| 18 | **Q186 (2 TB, all years) is cited on the summary page but was not in the pasted text.** | Source for the volume figure to verify. | Summary page; Q186 |
| 19 | What is in Corrigendum 2 Attachment 3 (latest Scope of Work, not in our set)? | Appendix A7 may have changed. | Revision register |
