# Shared Requirements (apply to every System)

**Status:** Preliminary. Part of the RFQ's Annex C, plus the Framework Agreement (FA) Annex A chapters Annex C points to.
**Document status:** Built from all four parts: the summary page, the Annex C full text (hosting on MCC, chapters 4 to 11, and 16 to 19), FA Annex A chapter 4 in full (Appendix A), FA Annex A chapter 7 in full from 7.1 to 7.10.1 (Appendix B), and the "other clarifications" from Corrigendum 1 and Corrigendum 2 (section 10). FA Annex A Appendices 3 to 6 and FA chapters 3, 5, 6, 8, 9, 10, 11 and 12.3 are not reproduced; they apply by reference.

**Sources:** Annex C 2 to 11 and 16 to 19 (with Corrigendum 1 and 2 changes applied); FA Annex A; Corrigendum 1 Attachment 1 (cited as Q numbers); tender brief slide 37; Annex C A6.
**Tags:** **Fact** = stated in RFQ or Corrigendum 1. **Assumption** = our reading, to confirm with DSTA.
Applies to: [msi.md](msi.md), [lwbs.md](lwbs.md), [medical-datastore-integration.md](medical-datastore-integration.md), [medical-analytics.md](medical-analytics.md), [data-migration.md](data-migration.md).

**Source note:** all clarifications cited here now have their full text, except Q172 and Q81 (Phase 1 quality KPI), which are referenced on the summary page only. Answers on performance measurement, retention and the incentive fee (Annex C 15) are held for a Commercial section that is not captured here.

## Contents
1. What applies to every System
2. Hosting on MCC
3. Security, non-functional and AI rules
4. Service levels after go-live
5. Stabilisation and performance measurement
6. Timeline
7. Where the detail sits
8. DSTA clarifications by topic
9. Open questions and discrepancies
10. Other clarifications (Corrigendum 1 and 2) and contract terms in co-development
- Appendix A: FA Annex A chapter 4 (non-functional requirements)
- Appendix B: FA Annex A chapter 7 (security requirements), 7.1 to 7.10

---

## 1. What applies to every System

Some requirements apply to all four Systems. Annex C sets a few itself (hosting on MCC, secure file upload, AI). For most chapters it says the matching chapter of **Annex A to the FA** applies.

| Annex C chapter | What it covers | FA Annex A chapter |
|---|---|---|
| 2.2 MCC | Build and host everything on MCC with the approved tech stack and Common Services. Route all traffic through Common Services. Access MCC only from the project office. | Appendix 1 (what is Commercial Cloud) |
| 3 Functional | FA chapter 3 applies, plus each System's appendix. Unit of Work sizes the requirements. | 3 Functional requirements |
| 4 Non-functional | FA chapter 4 applies, plus secure file upload, web application design and Infrastructure as Code (4.3). | 4 Non-functional requirements |
| 5 General | FA chapter 5 applies. The Authority may require agreements with third parties. **5.3 on Epic** (see section 9). | 5 General requirements |
| 6 Manpower | FA chapter 6 applies. | 6 Manpower and associated resources |
| 7 Security | FA chapter 7 applies. | 7 Security requirements |
| 8 Acceptance and testing | FA chapter 8 applies. | 8 Acceptance and testing |
| 9 Documentation | FA chapter 9 applies. | 9 Documentation |
| 10 Training and change | FA chapter 10 applies. Also a launch event before go-live and continuing training after. | 10 Training and change management |
| 11 Artificial intelligence | Use AI where it helps, keep the System supportable without it, propose guardrails. | 15.8 (proposal content) |
| 16 to 19 Maintenance | FA chapter 11 applies with Annex C changes: three-month stabilisation, severity levels, availability, RTO and RPO. FA 12.3 applies to performance measurement with changes. | 11 Warranty and maintenance support; 12.3 |

Operating model for maintenance: **fully outsourced** (Annex C 16.1).

---

## 2. Hosting on MCC (Annex C 2.2)

The Systems are built and hosted on **MINDEF Commercial Cloud (MCC)**, based on AWS.

| # | Requirement |
|---|---|
| 2.2.1 | Build and host the Systems on MCC using the **approved MCC technology stack and Common Services** (Appendix A5). Any deviation needs the Authority's agreement. |
| 2.2.2 | Work with the Authority to set up and configure infrastructure, facilities and services on MCC, with measures for **observability, security, compliance, reporting and monitoring**. |
| 2.2.3 | Development, QA/testing and production environments are all on MCC (FA Annex A Appendix 1). **The Contractor does not set up or maintain the MCC platform itself; "a third party" does.** (The project lead says DSTA; **Assumption**.) |
| 2.2.4 | **All interfaces and communications** with external systems (outside MCC) and internal systems (within MCC) are routed through the Authority's **MCC Common Services** (e.g. AWS Transit Gateway). |
| 2.2.5 | Traffic from **NGEMR** goes through a **Landing Zone**, then MCC Common Services. |
| 2.2.6 | Traffic **within MCC across different systems** goes through MCC Common Services. |
| 2.2.7 | Access to MCC is restricted to **on-premise access at the Authority's designated PACES 4 project office** (Connection One Tower 1, 168 Jalan Bukit Merah, Singapore 150168) via the Authority's **Approved Equipment**. |

### Clarifications on hosting
| Source | Topic | Answer |
|---|---|---|
| Q71 | Working location | MCC connection is restricted to the project office; the Authority verifies hours worked for T&M payment. For mission-critical systems, Severity 1 response is 15 minutes and recovery within 4 hours, so on-site service out of hours is required when needed. **On-call is the default.** 24/7 physical standby is not expected. Pre-clear some staff across all or selected sites. Clearance lead time not answered. |
| Q136 | Landing zone | The Contractor sets up and configures a **new landing zone VPC specifically for medical** in MCC. (See [medical-datastore-integration.md](medical-datastore-integration.md).) |
| Q137 | Infrastructure as Code | Use the Tech Stack and Common Services on MCC. |
| Q170 | CI/CD and DevSecOps | Contractor proposes the implementation plan. (Whether to onboard to "Greenlane" was asked and not answered.) |
| Q169 | Authority common services (AFE: privileged ID management, vulnerability management, configuration compliance, log management) | The Authority onboards these with us. **The Authority bears the cost** of using MCC common services. Brands not given. |
| Q173 | Licensing and tool changes | Cost of MCC **whitelisted** services and tools is covered by the Authority. For **non-whitelisted** tools we bring in, licensing, implementation and maintenance cost and effort are **fully ours**. There is **no fixed update interval** for the MCC tech stack. |
| Q174 | GitLab | New project on MCC. **No existing GitLab to reuse.** |
| Q176 | New tools | No general timeline. Subject to cyber security assessment and review, varying tool by tool. No end-to-end or visual test tool is in the whitelist. This is a risk we must examine and mitigate when proposing new tools. |
| Q19 | MCC pricing | MCC tech stack is provided and paid for by the Authority. |

---

## 3. Security, non-functional and AI rules

### 3.1 Additional non-functional requirements (Annex C 4.3)
| S/N | Area | Requirement |
|---|---|---|
| 1 | **Secure file upload** | Scan **every file uploaded to MCC** with the **Secure File Scanning (SFS)** tool on MCC. Corrigendum 1 **removed** the rules for files uploaded to the MINDEF Intranet Network (Symantec Endpoint Protection scan, OWASP secure file upload items a to k). DSTA confirmed there is no need to upload files into the MINDEF Intranet Network (Q22, Q74, Q75). |
| 2 | **Web application development** | **Micro-frontend and microservices** architecture. **No iframes** for micro-frontends unless approved. **Single Page Application**. **Domain Driven Design** on **REST** microservices. The Authority provides a reference guide for interoperability between microservices; the Contractor works with the Authority to revise and maintain it. |
| 3 | **Web application requirements** | **Responsive Web Design**, supporting at least **1920 x 1080**. **Resources mashup:** consume other Authority web resources and combine their information and transactions. **Web application development guide:** standards, best practices and sample code, strictly followed through the lifecycle. **Cross-browser:** support multiple browser types and all prevailing versions the Authority uses on various networks. **No installation** of components or plugins on client machines unless the Authority specifies. |
| 4 | **Infrastructure as Code (IaC)** | IaC for **Day 1 provisioning and Day 2 operation**, to cut human error and increase automation. Provision **consistent dev, test and production environments** with the same configuration. Day 2: IaC supports **blue/green deployment** for changes such as stack patches and upgrades. Use the Authority's standard **AWS CloudFormation and/or Terraform and/or Ansible**, or equivalent. IaC covers the **full technology stack** (IaaS, PaaS, SaaS, hardware services if necessary). |

### 3.2 FA Annex A rules (summary; full text in Appendices A and B)
| Area | Rule | Source |
|---|---|---|
| Security standards | Comply with MINDEF and SAF IT Security Policy, DSTA IT Security Directives, the MSD Industrial Security Manual and **IM8**. A waiver needs a risk assessment and Authority approval. Harden systems to the Authority's standards. | FA 7.1, 7.2, 7.3 |
| Security testing and audit | Independent **vulnerability assessment** plus security inspections and audits. VA is run by an independent, penetration-test-certified team not directly involved in development. | FA 7.4, 7.5, 7.5.1(c); Q117 |
| Accounts, logging, encryption | Computer security, account and access management, logging and audit (7.6), storage and transmission encryption (7.7), network and physical security (7.8, 7.9), cyber detection and response (7.10). | FA 7.6 to 7.10 |
| Personal data | Protect personal data under the **PDPA** and the Authority's requirements. | FA 4.4 |
| Data classification | Data classified up to **RESTRICTED (SENSITIVE HIGH)**. **PSDSRC** measures apply. | Q29 |

### 3.3 Artificial intelligence (Annex C 11)
| # | Requirement |
|---|---|
| 11.1 | Incorporate AI capabilities into the proposed system design and delivery approach **where applicable**, and **demonstrate tangible improvements** in system functionality, user experience and development productivity. |
| 11.2 | The System remains **fully maintainable and supportable without AI tool availability**. |
| 11.3 | **Propose the necessary guardrails and observability** when using AI tools. |

AI clarifications:
| Source | Topic | Answer |
|---|---|---|
| Q171 | Whitelisted AWS AI services | The list (e.g. **Amazon Bedrock**) is in **Appendix A5**. |
| Q206 to Q209 | AI summaries, pre-filled templates, writing improvement, file-name suggestions | For the Contractor to propose, for prioritisation and acceptance during requirement sign-off. |
| Q211 | AI/ML use cases and training data | Depends on the use cases eventually identified and signed off. |
| Q212 | Data self-service interface | Contractor proposes, considering SENSITIVE HIGH processing in the local region. |
| Q18 | AI tool costs | The Supplier may quote a **separate line item** for AI tools it brings in. |
| Q53, Q55, Q64, Q65, Q67 | Models and data | **Claude models on AWS Bedrock** are available in MCC for AI-assisted work; we state the use case and volume. Tools outside the MCC stack need approval, with no stated lead time, at our cost. Our own cloud and tools can process content only up to **OFFICIAL (CLOSED)**. **RESTRICTED and above stays on MCC**, with any LLM hosted locally. Sensitive-High data cannot leave the Singapore region (tender brief slide 37). |

### 3.4 Training and launch (Annex C 10)
- **10.2** Design and run an **official Launch Event** before go-live, including a **roadshow with related merchandise**, to generate positive anticipation and receptivity.
- **10.3** After go-live, provide **continuous regular-interval training** and **ad-hoc on-demand training** on the Authority's request. Training after go-live is included in the quotation for implementation and operations and support, **not drawn from the change request bucket** (Q21).

### 3.5 General (Annex C 5)
- **5.2** The Authority may engage third parties and may require the Contractor to enter into separate agreements for them to access commercial-in-confidence information (Corrigendum 2 typographic fix).
- **5.3 Epic** (Corrigendum 2): see section 9, open question 3.

---

## 4. Service levels after go-live (Annex C 17.1, Tables 18-1 to 18-6)

Corrigendum 1 corrected the clause number (12.6.10 to 11.6.10). Each System has a **criticality class**. The class sets availability, allowed unplanned downtime and recovery targets.

| Class | Systems | Availability | Max unplanned downtime (30 days) | RTO | RPO |
|---|---|---|---|---|---|
| Mission Critical (High) | MSI, Medical Datastore, Interfaces and Integration Component | **99.90%** | 43.2 min | 4 hours | 15 min |
| Mission Critical (Medium) | LWBS | **99.50%** | 3.6 hours | 4 hours | 15 min |
| Business Critical | None listed | 99.00% | 7.2 hours | Not set | Not set |
| Standard | Medical Analytics | **95.00%** | 1.5 days | Not set | Not set |

- The downtime figures follow from the availability figures over 30 days. For Standard, the 1.5 days is the maximum time to recover service once hardware or virtual resources are available at the same operating site (Table 18-5 footnote 2).
- **Data migration** is not a run-time system and has no class.
- **Availability formula (11.11):** (Scheduled Operation Time − Unscheduled Operation Downtime) × 100% ÷ Scheduled Operation Time. Scheduled downtime is approved by the Authority. For poor performance not tied to faulty equipment or software, diagnose, work around, investigate in detail and propose a fix.

### Severity levels and response (Tables 18-2, 18-3)
| Severity | Definition | Response time | Status reporting | System recovery |
|---|---|---|---|---|
| 1 Critical | Whole Mission Critical System down (e.g. users cannot log in) with no temporary workaround; or **data corruption affecting patient safety or data integrity** | **15 min** | Initial notice within 30 min of severity declaration, then every 60 min | Within **4 hours** |
| 2 High | A single critical function of a Mission Critical System lost (with workaround); or a Mission Critical System unavailable to a **subset of users**; or an entire **Business Critical** System unavailable or materially degraded | **30 min** | End of incident resolution | Within **8 hours** |
| 3 Medium | Minor subsystem failure; data entry or access impaired on a limited basis; or an **entire Standard System unavailable** | **4 hours** | End of incident resolution | Within **72 hours** |
| 4 Low | Operating with minor issues that can be circumvented | **24 hours** | End of incident resolution | Within **90 hours** |

- **So a full Medical Analytics outage is Severity 3** (4-hour response, 72-hour recovery), not Severity 1. This follows from Tables 18-1 and 18-2.
- **Severity assignment (11.6.8):** the Contractor assigns the level (e.g. major security vulnerabilities are Severity 1). The Authority approves and may **re-classify** (time-critical, financial impact, inter-agency data, MINDEF public image). **The Contractor cannot re-classify without approval.**
- **Severity 1 and 2 reporting (11.6.10):** inform the Authority **immediately**, give regular updates, a **preliminary report the following working day**, and a **post-incident review within 5 working days** after rectification.
- **Support hours (Q52):** standard Mon to Fri 0800 to 1800; system operating hours 24/7; on-site out of hours when required. **We provide Level 1 support** during O&S (Q175).
- **Customer satisfaction (11.18):** one **customer survey every half year** for each system or product.
- **RTO/RPO (11.19):** implement and maintain measures to meet Table 18-6.
- **Exclusions:** no SLA fault if MCC or its common services are unavailable (Q69), and no fault for an RTO/RPO missed because of the Authority's third party (Q23). The MCC team maintains the MCC tech stack and common services; we maintain the VPC, systems and components we build (Q68).

---

## 5. Stabilisation and performance measurement

### Stabilisation (Annex C 17.1 "11.16", 19)
- **Three months from go-live, at a fixed price** (19.2). The scope is the same as Maintenance Support, plus regular **pre-emptive monitoring** and support for **data consistency checks** (11.16).
- **If extended** because exit criteria are not met, **all additional costs are borne by the Contractor** (19.2).
- **Performance measurement does not apply during stabilisation** (18.1).
- No warranty is required: implementation is T&M and a stabilisation period follows go-live. Changes deployed during O&S are fixed under the support SLA (Q37).

**Exit criteria (19.1), all must be satisfied:**
- a. Sustained stability: no Severity 1 or 2 incidents over a **continuous two-week period**.
- b. SLAs and performance measurement requirements (FA 12.3) can be met.
- c. All Severity 1 and 2 incidents resolved or effectively mitigated, with remaining issues documented and formally accepted for maintenance.
- d. Key business processes run end to end without failure or manual workarounds.
- e. Training materials and documentation in place.
- f. Handover to the maintenance team complete, with **runbooks and SOPs**.
- g. Onboarding to **IT System Management tools** complete.
- h. Authority acceptance and sign-off.

### Performance measurement after stabilisation (Annex C 18.1; FA 12.3.5 replaced)
- Notional monthly amount **S$A = 10% of total monthly maintenance cost**.
- **Availability fully met: 100% of S$A. Otherwise: 90% of S$A.** So at most 10% of the monthly maintenance cost is at risk on availability.
- Incidents caused by sources **not under the Tenderer's direct control** (e.g. network, database, other infrastructure) do **not** count toward this SLA.
- Phases 1 to 4 are measured against A6 dates as KPI 1, "Met the key project milestone target" (Annex C Table 16-1). The success-metrics measurement and incentive fee (Annex C 15; FA chapter 16) are outside this file.

---

## 6. Timeline

Annex C 17 to 19, 1.3.1. Each phase ends on a fixed date (Table A6-1). The Authority may set another date in writing at least 2 months ahead. **Assumed dates** move RFQ dates by 3 months for a Jan 2027 start (confirm after award). DSTA estimated an **Oct 2026 start** (Q48); we assume **Jan 2027**.

| Milestone | Assumed | RFQ date | Duration | What must be true |
|---|---|---|---|---|
| Phase 5: Go-live | Oct 2028 | Jul 2028 | 3 mo | Go-live. Stabilisation starts: three months, fixed price. Performance measurement does not apply during stabilisation (19.2, 18.1). |
| Stabilisation ends | Jan 2029 | Oct 2028 | 3 mo | Exit criteria met (section 5). We bear the cost of any extension. |
| Success metrics measured | Oct 2029 | Jul 2029 | n/a | Measured 12 months after go-live. The incentive fee depends on them (Annex C 15.1 d; revised RFQ Annex B). |
| Day 2 support ends | Jan 2034 | Oct 2033 | 60 months (5 years) | Five years of operations and support, fully outsourced, with the availability, recovery and response targets above (Annex C 16.1, 17.1). |

---

## 7. Where the detail sits

| Where | What sits there |
|---|---|
| [msi.md](msi.md), [lwbs.md](lwbs.md), [medical-datastore-integration.md](medical-datastore-integration.md), [medical-analytics.md](medical-analytics.md), [data-migration.md](data-migration.md) | Functional requirements, interfaces, size in UoW, and each appendix's own non-functional rules. |
| This file | MCC hosting, shared non-functional and security rules, AI, service levels, stabilisation. |
| Commercial (not yet captured) | Performance measurement, KPIs, retention, incentive fee (Annex C 15; FA chapter 16). |
| Start here (Unit of Work, key dates, terms) | Not yet captured. |

---

## 8. DSTA clarifications by topic

| Topic | What DSTA said | Source |
|---|---|---|
| Data classification | Up to RESTRICTED (SENSITIVE HIGH). PSDSRC measures apply. | Q29 |
| Vulnerability testing | An independent team that didn't build the system runs the VA, per FA 7.5.1(c). Who pays for it and the fixes was not stated. | Q117 |
| Security documents | We propose best practices; they count towards evaluation. DSTA doesn't pre-share manuals. | Q77 |
| Infrastructure and pipelines | Use MCC tech stack and common services for IaC. We propose CI/CD and DevSecOps implementation. | Q137, Q170 |
| Tools and costs | Whitelisted tools cost the Authority. Non-whitelisted tools cost us. No tool timeline. No GitLab to reuse. | Q169, Q173, Q174, Q176 |
| AI tools | Whitelist (e.g. Bedrock) in Appendix A5. AI features are ours to propose for acceptance at requirement sign-off. Separate line item allowed for AI tools. | Q171, Q206 to Q209, Q18 |
| AI tools and data | Claude on Bedrock available in MCC. Own tools only up to OFFICIAL (CLOSED). RESTRICTED and above stays on MCC. | Q53, Q55, Q64, Q65, Q67 |
| Accessibility | No WCAG requirement unless we propose it to improve quality and experience. No assistive-technology requirement. | Q204, Q205 |
| Design and language | We propose the design system (existing style guide: none stated) and dark mode. No tone-of-voice guide. Standard Singapore English only. No loss of feature across device types, since systems are web-accessed on MCC. Tablet specs cannot be confirmed (procurement not started). Mobile phones: not confirmed either way. | Q216 to Q221 |
| Sensitive data in the UI | Depends on context, function, module and system. No blanket answer on whether classification shows, is redacted or hidden. | Q223 |
| Form customisation (MSI) | Propose something that meets the Scope of Work requirement, **for non-tech-savvy users**. A full low-code builder is not required by name. | Q222 |
| Warranty | None required. Changes deployed during O&S are fixed under the support SLA. | Q37 |
| Training after go-live | Included in the quotation. Not from the change request bucket. | Q21 |
| Equipment | We provide MCC developer laptops and clients for our people. The Authority provides MCC admin clients. Developer clients can reach the internet. | Q33, Q40, Q54 |
| Browsers and screens | Microsoft Edge and HP Sure Click Enterprise Secure Browser, at 1920 x 1080 or better. No hyperlinks to the internet. | Q39, Q43, Q70, Q78 |
| People and identity | We may propose non-PR personnel. NRIC identifies people. Masking may be needed depending on system and use case. | Q36, Q44 |
| MCC and our service levels | MCC team maintains the MCC stack. We maintain what we build. No SLA fault when MCC is down, or for RTO/RPO missed because of the Authority's third party. | Q23, Q68, Q69 |
| Unit of Work | UoW applies only during co-development and covers all work for a requirement (development, testing, VA, training). We may counter-propose amounts and multipliers. Squad size flexes with requirements and fees follow actual use. A variation is agreed if fees will exceed the contracted amount. | Q25, Q49, Q92, Q94 |
| Support | We provide Level 1 support. 24/7 systems, on-site help out of hours when needed. | Q52, Q175 |
| Secure file upload | No need to upload files into the MINDEF Intranet Network. | Q22, Q74, Q75 |

---

## 9. Open questions and discrepancies

| # | Question | Why it matters | Source |
|---|---|---|---|
| 1 | **Which FA clauses bind us in each chapter?** Chapters 3, 5, 6, 8, 9, 10, 11 and 12.3 apply but are not captured. Chapters 4 and 7 are in Appendices A and B (chapter 7 is complete in our text from 7.1 to 7.10.1). **FA Annex A Appendices 3 to 6 are referenced by 7.4 and are not in our set** (essential cybersecurity steps, Software Architecture Design Specifications, issue log format, testing scope). The clauses LWBS A2 cites (7.6.3, 7.6.6, 7.6.7) and the "Unauthorised Code" definition (7.6.4) are now captured. | We need them mapped before inception. | Annex C 3, 5, 6, 8 to 11; A2 2.2.1 items 12, 19 |
| 2 | **What are the AI guardrails and observability we propose?** Annex C 11.3 asks us to propose them. Sensitive-High data stays in Singapore, which rules out cross-region models. | Proposal content and design constraint. | Annex C 11.3; tender brief slide 37 |
| 3 | **Epic clause 5.3 is in the contract as issued.** It makes Epic agreements, at our cost, a prerequisite to Epic-related integration, with termination rights and no compensation if we fail to sign. DSTA decided **by email** that we need not sign. **The email is not filed**, and the clause is kept as issued. | Contractual exposure until the email is reflected in the PO or contract. Also leaves the Epic access route unclear (see msi.md and medical-datastore-integration.md open questions). | Annex C 5.3; DSTA email (not yet filed) |
| 4 | **Who operates MCC?** Annex C 2.2.3 says a third party; the project lead says DSTA. | Who we raise platform issues with, and who is accountable for MCC downtime. | Annex C 2.2.3 |
| 5 | **Which tools can we add on MCC, and how fast?** No timeline. No end-to-end or visual test tool in the whitelist. Non-whitelisted tools are at our cost. A summary-page question (Q172) on this was not in the pasted text. | Testing approach and schedule risk. | Q172, Q173, Q176 |
| 6 | What is in Corrigendum 2 Attachment 3 (latest Scope of Work, not in our set)? | These chapters may have changed. | Revision register |
| 7 | **Availability exposure.** At most 10% of monthly maintenance cost is at risk on availability, but incidents from sources outside our direct control (network, database, infrastructure) are excluded. For LWBS and MSI, MCC and common services are in that group. | Fair measurement depends on proving cause. How "direct control" is judged is not defined. | Annex C 18.1; Q68, Q69 |
| 8 | **Stabilisation cost risk.** Three months fixed price, with extension costs ours, and a continuous two-week window with no Severity 1 or 2 incident. A single incident resets the window. | Exposure if a go-live incident recurs late in stabilisation. | Annex C 19.1, 19.2 |
| 9 | **Medical Analytics outage is Severity 3** (4-hour response, 72-hour recovery) and the availability target is only 95.00%. No Business Critical system is listed. | Staffing and out-of-hours terms for Analytics are lighter than the other systems. Confirm that is the intent. | Tables 18-1, 18-2, 18-3 |
| 10 | **Clause references in Q45, Q47, Q136 and Q137 resolved.** They point to Annex C 2.2.5 (NGEMR traffic via a Landing Zone) and Annex C 4.3 S/N 4 (IaC), found in this file, not to A3 clauses. | Clears the mismatch noted in the Datastore file. | Q45, Q47, Q136, Q137 |
| 11 | **Q172 and Q81 are known only from the summary page.** All other clarifications now have their full text. | Check against Corrigendum 1 Attachment 1 before relying on them. | Summary page |
| 12 | **Pre-bid security documents are not shared** (Q77), yet FA chapters 4 and 7, IM8 and the MSD Industrial Security Manual govern the work. | We size security effort on assumptions. | Q77 |
| 13 | **Who pays for the vulnerability assessment and fixes** is still not stated. | Budget and scope boundary. | Q117 |
| 14 | **Start date.** DSTA estimated Oct 2026; we assume Jan 2027 (project lead). Today is 2 Dec 2026 and award is pending. | All "assumed" dates shift with the actual start. | Q48 |
| 15 | **Client machine and browser limits:** only Edge and HP Sure Click Secure Browser, no installs on client machines, and no hyperlinks to the internet. | Constrains front-end libraries, any external resources and AI services called from the browser. | Annex C 4.3 S/N 3; Q39, Q43, Q70, Q78 |
| 16 | **IaC blue/green deployment** is required, and MCC tech stack updates have no fixed interval. | Each stack change may force a blue/green change on our side, and the cost is ours if the tool is non-whitelisted. | Annex C 4.3 S/N 4; Q173 |
| 17 | **Production data in non-production environments needs the Authority's explicit approval** (FA 7.4.4 b, 7.5.1 d). Data migration trials and conversion/loading runs use production RESTRICTED (SENSITIVE-HIGH) data, and MSI/LWBS testing may need realistic data. | Approval must be sought and documented early, or trials and tests must use synthetic data. Staging zones are already required (Q201). | FA 7.4.4 b, 7.5.1 d; Q201; A7 3.5 |
| 18 | **Unlimited-looking indemnity for security breaches.** FA 7.3.13 makes us indemnify the Authority in full (legal costs on a full indemnity basis) for rectification, unauthorised code removal, data recovery and alternate sources after a breach of the contract's IT security requirements. No cap is stated in the text we have. | Commercial and legal exposure; check against the liability terms in the contract. | FA 7.3.13 |
| 19 | **Security Implementation Plan within one month of PO award** applies "for projects that require the Contractor to handle classified information and equipment" (FA 7.4.1). Our data is RESTRICTED (SENSITIVE-HIGH), which suggests a SIP is due. Not confirmed. | A near-term deliverable, due before Inception workshops finish. | FA 7.4.1; Q29 |
| 20 | **Which Personal Data Protection measures apply?** FA 4.4.1 ties the measures in Table 4-1 to a "System Data Security Risk Level provided by the Authority". No level is given. For High or Very High, the table requires key management, masking, dataset partitioning, and hashing with salt, field-level encryption or tokenisation. | Could add field-level encryption of NRIC and other identifiers across all five systems. Q196 and Q223 gave no clear answer. | FA 4.4.1, Table 4-1; Q44, Q196, Q223 |
| 21 | **Who licenses the SAST and vulnerability scanners?** FA 7.4.2 d and 7.5.1 b need reputable (e.g. Gartner Leader) tools the Authority approves, with credentialed scans (e.g. Nessus). Q169 and Q173 say whitelisted MCC tools are at the Authority's cost and others at ours. Whether these scanners are on the whitelist is unknown. | Cost and approval lead time. | FA 7.4.2 d, 7.5.1 b; Q169, Q173, Q176 |
| 22 | **ARIS at the Authority's premises** is the required process-mapping tool for enterprise architecture artefacts (FA 4.1.5 c). MCC access is project-office only. | Confirms where this work is done and who provides ARIS access. | FA 4.1.5 c; Annex C 2.2.7 |
| 23 | **UX obligations "where specified":** UX Design Lead (4.1.2 h i) and DesignOps submission (4.1.2 i). The RFQ does not say whether they are specified for these Systems. We also recruit end users for research ourselves (4.1.2 d), and the Authority may audit the UI with one month's notice (4.1.2 h viii). | Team composition and user-research logistics with SAF medical staff. | FA 4.1.2 |
| 24 | **Data import/export (FA 4.12) vs removed Datastore import function.** FA 4.12 requires import/export by authorised users "where applicable", while A3 2.2.13 import was removed (Q135). | Define where it applies (e.g. MSI Patient List upload and exports; Analytics report downloads) and keep Datastore import out of scope. | FA 4.12; A3 2.2.13; Q135 |
| 25 | **Knowledge transfer and handover.** The Authority may assign personnel to our project team, and on a change of Contractor we run HOTO with an acceptance form. | Staffing plan for embedded Authority staff, and an exit obligation. | FA 4.2 |
| 26 | **Latest release warranty.** We warrant that required hardware and software delivered are the latest release at delivery, and replace obsolete versions at no cost (FA 4.1.5 b). Combined with the MCC stack having no fixed update interval, this is open-ended. | Cost of keeping versions current during a multi-year project. | FA 4.1.5 b; Q173 |
| 27 | **Which chapter 7 clauses apply to MCC-hosted systems?** Racks, network equipment, firewalls, routers, switches, BIOS, tokens, TEMPEST and disposal clauses assume hardware we may not supply, and MCC is run by a third party. Few clauses say "where applicable". | Without a written applicability matrix we risk unplanned compliance work or an acceptance dispute. Ask DSTA for it in Phase 1. | FA 7.6 to 7.9; Annex C 2.2.3 |
| 28 | **Client machines we supply are covered by 7.6.9 to 7.6.12.** Q33, Q40 and Q54 say we provide MCC developer laptops and clients for our people. The clauses require BIOS/UEFI passwords, boot from disk only, **no cameras or removable media, USB and other ports disabled**, Authority-approved anti-malware, and **authentication tokens with spares for every computer used for maintenance and acceptance tests**. Q54 also says developer clients can reach the internet, while 7.6.11 bars removable and image devices on Internet-connected systems without written approval. Video conferencing needs written confirmation. | Laptop specification, procurement and day-to-day team tooling (e.g. video calls). | FA 7.6.9 to 7.6.12; Q33, Q40, Q54 |
| 29 | **Account review module may be unsized.** 7.6.3 c requires (where applicable) a front-end review capability with reviewer actions, configurable alerts, **auto-suspend of overdue reviews**, logging and reporting, plus de-provisioning integration with Enterprise HR and AD. MSI (stories 13, 14), LWBS (stories 2, 3) and Analytics cover user and group management, but none lists review, alerts or auto-suspend. | Possible unplanned scope in the Admin epics (MSI 262 UoW, LWBS 360 UoW). Our inference. | FA 7.6.3 c, d; MSI A1-1, LWBS A2-3 |
| 30 | **Logging obligations are heavy.** Logs kept **12 months or more**, redundant (text file and database table), piped to the Authority's central logging, with a Log Management Plan **before the end of development**, and retrieval in **1 calendar day (up to 3 months old) or 5 (older)**. MCC log management is a common service the Authority onboards (Q169). | Storage, tooling and operating cost, and a plan deliverable inside the build phase. | FA 7.6.6, 7.6.7; Q169 |
| 31 | **Remote management software (SSH, RDP, VNC, Telnet) is banned without written consent**, and MCC access is project-office only. | Production support and operations tooling need documented consent early. | FA 7.6.2 b; Annex C 2.2.7 |
| 32 | **Cyber incident clocks:** containment in 2 hours, interim containment in 8 calendar days, eradication in 1 month, plus standby during declared heightened cyber tension. These sit beside the 15-minute Severity 1 response. Heightened-period standby hours are not defined. | On-call model and staffing cost, and how this interacts with LWBS acting as the continuity system in a cyber incident. | FA 7.6.8; Annex C Table 18-3 |
| 33 | **MFA text is internally inconsistent.** 7.6.12 a sets single-factor as the minimum, but d requires tokens, spares, an Authority-owned key management system and an MFA solution for terminals "where necessary". The Systems rely on Epic and Active Directory sign-in (MSI, LWBS). | Whether we deliver any MFA infrastructure at all, and at what cost. | FA 7.6.12; msi.md section 7.2; lwbs.md section 5 |
| 34 | **Encryption grade vs our data class.** 7.7.1 b protects at-rest data at CONFIDENTIAL and above, and 7.7.2 f, g (custom algorithm, CAT, TEMPEST, tamper response) apply to CONFIDENTIAL and above systems. Our data is RESTRICTED (SENSITIVE-HIGH). By the wording these apply to RESTRICTED only if the grade counts as that, but A3 2.2.3 requires file-system encryption regardless. Confirm "all classified data in transit" covers RESTRICTED. | Avoids over- or under-engineering the encryption. | FA 7.7; Q29; A3 2.2.3 |
| 35 | **We provide the key and certificate systems, the Authority owns and runs them.** | Cost, and who operates them during O&S. | FA 7.7.2 i, 7.6.12 d vi |
| 36 | **Security audits can come with no notice.** Two weeks' notice for audits, but on-site spot-checks need none. Support is at no extra cost and findings are fixed within Authority-set periods. | Plan for continuous audit readiness inside a fixed-price stabilisation and T&M build. | FA 7.5.2 |
| 37 | **Patching has an "always latest" standard** with restore-at-no-cost on failure, while the MCC tech stack changes without a fixed interval. | Patch testing capacity and rollback design, with costs on us. | FA 7.6.5; Q173 |
| 38 | **Firewall communication tables and "deny all" rule sets** (7.8.3 e, f) mean every interface (Integration Component, Datastore, OSIT, NGEMR) needs a documented source, destination, protocol and port entry. MCC Common Services (Transit Gateway) carries the traffic. | A concrete deliverable that touches all ~200 interfaces. | FA 7.8.3; Annex C 2.2.4 |
| 39 | **FA Annex A Appendices 3 to 6 are not in our set** (essential cybersecurity steps, Software Architecture Design Specifications, issue log format, testing scope). | Possible further obligations behind 7.4. | FA 7.4 |
| 40 | **The revised Section F of the Response to RFQ Form (Terms and Conditions) is not in our set.** Corrigendum 2 says it now excludes Part II clauses 2.4 to 2.7 and Part III clause 25 and Part IV clause 14 from the Implementation Phase, and rewrites Part III clauses 9.1 to 9.4 and 12. Part IV clause 7 (adequacy of design) still applies in maintenance. | We have only DSTA's description of the changes, not the wording. | Corrigendum 2 Q1 to Q7 |
| 41 | **Milestone dates can move, but on a "reasonableness" test.** The Project Steering Committee approves revisions. For external delays DSTA will not commit to a minimum notice period, and whether a directed requirement change excuses a missed milestone is case by case. | Schedule risk is not contractually bounded. | Corrigendum 2 Q4 |
| 42 | **The Authority's Day 1 team exits at the end of stabilisation** and a separate Day 2 O&S team takes over (Q34). No ticket volume history exists (Q26), we provide Level 1 support (Q175), and ticket channels and ITSM tooling are ours to propose (Q56). | Day 2 sizing has no baseline, and a handover must be built into stabilisation. | Q26, Q34, Q51, Q56, Q175 |
| 43 | **AI and architecture limits for tools outside MCC.** Externally hosted tools see only OFFICIAL (CLOSED) content. MCC itself pushes or pulls information from any external interfacing system, so our own environment cannot call into MCC. The Authority will not sponsor a separate cloud. Claude on Bedrock is available inside MCC with a use case and token volume stated. | Any AI-assisted delivery must be designed within these walls, and artefact classification must be decided up front. | Q53, Q55, Q64, Q65, Q67 |
| 44 | **Test data.** Synthetic or anonymised data is generated "where required" with the Authority (Q63). Q32 (no production data for development or testing) was not answered directly. FA 7.4.4 b still needs explicit approval for production data in non-production. | Ties to open question 17 (migration trials). | Q32, Q63; FA 7.4.4 b |
| 45 | **Delivery model.** The Supplier explains its working arrangement (Q50), but MCC access is project-office only with hours verified for T&M. Non-PR personnel are allowed (Q36). | Offshore effort is limited to work outside MCC. | Q36, Q50, Q71 |
| 46 | **Own CI/CD or tools outside the MCC stack are at our cost and risk**, though we may add a separate priced line item (Q53, Q55, Q61). | Commercial treatment of tooling. | Q53, Q55, Q61, Q18 |
| 47 | **IM8 or MINDEF/SAF policy?** Q76 says systems follow MINDEF/SAF policies and directives, which "may share similar principles" with IM8, while FA 7.2.1 lists IM8 as a mandatory standard. | Which controls are actually tested. | Q76; FA 7.2.1 |
| 48 | **Integration testing and acceptance criteria.** Minimum scope is sending and receiving interface messages between Systems and NGEMR, in the QA/SIT environment (Q177). Acceptance criteria are usually set before each sprint, with backlog finalisation due by the end of Phase 1 (Q178). The question in Q178 mentions ">90% coverage", which is not in our text. | Test environment availability (Q59) and a possible coverage target elsewhere in the contract. | Q59, Q177, Q178 |
| 49 | **AFE Cyber Monitoring System onboarding (FA 7.10.1).** We estimate log volume and bandwidth, onboard, parse and verify all logs, and tune sensors and rules with the Authority for six months from commissioning. | A post-go-live tuning obligation and an integration with a system we have not seen. Lead time is not stated. | FA 7.10.1; Q169 |

---

## 10. Other clarifications (Corrigendum 1 and 2) and contract terms in co-development

DSTA answers on general sections that no single System file holds. Answers on performance measurement, retention and the incentive fee (Annex C 15) are held for a Commercial section, not captured here. Answers below are summarised faithfully; they explain the RFQ and do not change its text.

### 10.1 Training, support, warranty and maintenance
| Source | Topic | Answer |
|---|---|---|
| Q21 | Post-go-live training | Part of the quotation for implementation and O&S. **Not** a drawdown against the CR bucket. |
| Q23 | RTO and RPO | If we miss them, an **inquiry finds the root cause**. We are **not held responsible** if we show due diligence and were prevented by the Authority's appointed third party. |
| Q25 | Maintenance top-up | **UoW applies only during co-development.** No top-up mechanism for steady-state support (tender brief slide 7). |
| Q26 | Ticket volumes | Not shared and "not relevant": the Authority is moving from its existing EMR to the national NGEMR and building new military systems on top. |
| Q34 | FA 12.1(f) intent | The System must be in good state for the **Day 2 O&S team to take over**. The Day 1 team, **including Authority personnel, exits at the end of stabilisation**. |
| Q37 | Warranty | **None required** (implementation is T&M, stabilisation follows go-live). CRs deployed during O&S are fixed under the O&S SLA. |
| Q38 | Clause number | Typo: 11.6.10, not 12.6.10. |
| Q51 | Day 2 team shape | For us to propose, considering the CR amount and new Analytics use cases on a drawdown basis. |
| Q56 | ITSM | We propose how users raise tickets (in-app, another tool, email). **Recommended to use the MCC ITSM platform** for O&S. iCare use was not confirmed. |
| Q68, Q69 | MCC responsibility | MCC team maintains the MCC Tech Stack and Common Services. We maintain the **VPC, systems, modules and components** we and the Authority build, during O&S. **No SLA fault when MCC or its common services are unavailable.** |

### 10.2 Tools, environments and equipment
| Source | Topic | Answer |
|---|---|---|
| Q27, Q28 | Tooling | Use **whitelisted tools and services on MCC** (ITSM, monitoring, observability, vulnerability management). |
| Q33, Q40 | Equipment | **We provide MCC Developer Laptops and Dev Clients** for our people. The Authority provides MCC Admin Clients. |
| Q41, Q61 | CI/CD | For us to propose. Using the MCC Tech Stack and Common Services is "highly recommended". **Our own CI/CD is at our cost, time and risk**, and may be a separate priced line item. |
| Q60 | Environments | Responsibility split per tender brief slide 18. |
| Q62 | Observability | We **work with the Authority** to configure and operate the MCC common services for logging, monitoring, tracing and alerting. |
| Q63 | Test data | **Where required, we work with the Authority to generate synthetic or anonymised datasets.** |
| Q73 | Blue/green | Which infrastructure components support blue/green is for us to propose. |

### 10.3 AI and data sovereignty
| Source | Topic | Answer |
|---|---|---|
| Q31 | Delivering AI | AI is incorporated "where applicable". It is for us to propose any AI use. |
| Q53 | AI-assisted development tools | Tools outside the MCC Tech Stack (Appendix A5) need approval, with no stated lead time. **We bear all cost and effort**, and may add a separate line item. |
| Q54 | Internet | MCC Developer Clients can connect to the internet. |
| Q55 | Separate cloud | The Authority will **neither provide nor sponsor** a separate cloud development environment. We may build our own and use our own AI tools at our cost, with only **OFFICIAL (CLOSED)** content. We propose how to architect the development landscape and integrate back to MCC. |
| Q64 | Data sovereignty | OFFICIAL (CLOSED) and below: no Singapore-residency requirement. **RESTRICTED and above: hosted on MCC, and any LLM hosted in the local region.** |
| Q65 | Models in MCC | **Claude Sonnet and Opus are available in MCC through AWS Bedrock** for AI-assisted tasks (software development, analytics and others). State intended use cases and estimated volume (which LLM, tokens per month). |
| Q66 | AI governance for real-time decision support | For us to propose. |
| Q67 | External tools | Externally hosted tools process only OFFICIAL (CLOSED) information. **MCC pushes or pulls information from external interfacing systems**, so our design must work that way. |

### 10.4 Security and data protection
| Source | Topic | Answer |
|---|---|---|
| Q22, Q74, Q75 | Secure file upload | No need to upload files into the MINDEF Intranet Network or scan with SEP (Annex C 4.3 amended). |
| Q32 | Personal data in dev and test | We **propose protection measures** in the RFQ proposal, and finalise with the Authority during implementation. No explicit promise that we never touch production data. |
| Q36 | Clearance | Non-PR personnel may be proposed. |
| Q44 | NRIC | NRIC is used for identification. **Masking may be required** depending on system and use case. |
| Q57 | VAPT | Per FA 7.5.1(c): independent, certified team. Available tools are in Appendix A5. Who pays is still not stated. |
| Q76 | Policy basis | MINDEF/SAF policies and directives apply. They **may share similar principles with IM8**. |
| Q78 | Hyperlinks | Systems **may not contain external hyperlinks to the internet**. |

### 10.5 Application design and UX
| Source | Topic | Answer |
|---|---|---|
| Q39, Q43, Q70 | Screens and browsers | Minimum **1920 x 1080**. **Microsoft Edge and HP Sure Click Enterprise Secure Browser.** |
| Q72 | External web resources without iframes | Yes: available **through standard APIs** rather than UI screens. |
| Q79 | User groups | Beyond Medical Officers, Medics, Commanders and Staff officers: finalised after requirement gathering. |
| Q202, Q203 | Process and journeys | No paper-based processes expected to be digitised at this moment (depends on Phase 1). No wholly new business processes, though gathering may show benefits in reviewing flows. Whether journeys and personas already exist was not answered. |
| Q213, Q214 | Revisions, approvals, bulk actions | For us to propose. |
| Q215 | Centre types | Refer to Figure 2-1: all users access the production environment. |

### 10.6 Project, scope, Unit of Work and delivery model
| Source | Topic | Answer |
|---|---|---|
| Q30 | Existing code and specifications | **New system; no incumbent** hands over any code or specifications. (PACES 3 data migration is separate.) |
| Q35 | Third parties | Several contractors work on PACES 4. We may need separate agreements for them to see commercial-in-confidence information. Contract and insource staff support the Authority's project management team. |
| Q48 | Start date | **Estimated Oct 2026.** We assume Jan 2027. |
| Q49 | UoW multipliers | We may **counter-propose** UoW amounts and multipliers. UoW is a relative number: the headcount-to-UoW ratio is set at the start. |
| Q50 | Delivery model | We explain our co-development model. MCC access is **project office only**, and the Authority must be able to verify hours worked for T&M. |
| Q58 | Co-development roles | Per the tender brief slides. |
| Q92 | Extra modules | No upper or lower bound. Squad size flexes with requirements and **fees follow actual utilisation**. We tell the Authority if total Squad Fees will exceed the contracted amount, and agree a revised fee by **variation**. |
| Q94 | What UoW covers | "All-encompassing": development, testing, vulnerability assessment and training. |
| Q177 | Integration testing | Minimum: sending and receiving **interface messages between the Systems and NGEMR**, in the **QA/SIT environment**. We agree the full scope with the Authority. |
| Q178 | Acceptance criteria | We propose best practice. Usually defined **before each sprint**, ideally when requirements are final. **Backlog finalisation is due by the end of Phase 1.** |

### 10.7 Contract terms in a co-development model (Corrigendum 2 Attachment 1)
DSTA updated **Section F of the Response to RFQ Form (Terms and Conditions)**, so the Framework Agreement (FA) fits co-development during the Implementation / Development Phase. We have DSTA's description only, not the revised wording (open question 40).

| Source | Topic | Answer |
|---|---|---|
| Q1, Q2 | Sole responsibility for design and conformity | **Part II clauses 2.4 to 2.7 are excluded from the Implementation Phase** (this includes clause 2.7, under which Authority approval does not relieve the Contractor). **Part IV clause 7 (adequacy of design) continues in maintenance**, since maintenance is not co-developed. |
| Q1, Q5 | Integration and interoperability | **Part III clauses 9.1 to 9.4 reworded** to fit co-development. |
| Q1, Q6 | Acceptance tests | **Part III clause 12 reworded.** The **Acceptance Test Plan is developed and reviewed jointly** before approval. We help it get approved in time to meet milestones. Per 12.3, re-submissions do **not** relieve us of the duty to start tests on time, **unless** the Authority failed to raise all pertinent issues on first disapproval, in which case a reasonable extension is granted. |
| Q3 | Programme manager (clause 4.1) | An authoritative individual who represents the Contractor and works with the Authority on key decisions (e.g. manpower from updated UoW, which becomes T&M cost) and actions to meet performance and schedule. |
| Q4 | Milestone dates | **The Project Steering Committee approves revisions, on reasonableness.** No minimum notice for external delays. Whether a directed requirement change makes a milestone excusable is **case by case**. Agility means less contract negotiation on requirement change and dynamic squad resourcing to still meet go-live. |
| Q7 | Warranty clauses | **Part III clause 25 and Part IV clause 14 (guarantee for articles and services) are excluded.** |

---

## Appendix A: FA Annex A chapter 4, non-functional requirements

Applies to all Systems through Annex C 4.1. Annex C 4.3 (section 3.1) adds to it.

### 4.1 Technical requirements
The System meets requirements on: UX (where applicable), technical, integration, technology, security/authorisation, performance and audit aspects (4.1.1).

**UX aspect (4.1.2)**
- **Responsibility:** the Contractor owns overall UX, covering all user interactions with products, services and processes. We propose the design and implementation plan, for the Authority's approval, and run all design and development activities.
- **Design thinking:** use design thinking for planning and requirement study (requirements, exit criteria, success measures). The adoption strategy is stated in the proposal.
- **Research:** identify and engage stakeholders and end users, and **recruit these end users ourselves**. Methods may include interviews, contextual inquiries, observation, focus groups and surveys. Generate insights and user needs analysis from the findings.
- **Hypothesis-driven:** determine assumptions, formulate and validate hypotheses to design, test and validate conceptual designs. Hold periodic engagement sessions with the Authority.
- **UX Design Lead (where specified):** strong evidence of leading large-scale, complex designs and omni-channel UX.
- **UI standards:** industry standards (e.g. Nielsen's 10 heuristics) and the Authority's design directives (Whole-of-Government and MINDEF Digital Service Standards). Intuitive, aesthetically pleasing, consistent usability across all intended screen resolutions. Smooth interactions with no visible lag. Design all error and exception scenarios. Propose capabilities to **track user behaviour and interactions**.
- **UX design specifications:** format proposed for approval. Minimum content: user journey map or service blueprint, personas, epics and user stories, user flow, information architecture, style guide.
- **UI audit:** the Authority may audit the UI (independent usability testing, cognitive walkthrough, heuristic evaluation). We give administrative support and an action plan on findings. **At least one month's notice.**
- **DesignOps (where specified):** design methodology and product development process with stakeholder involvement at each stage; team structure, roles and how design work is run; UX governance framework.

**Technical aspect (4.1.3)**
- Comply with the Authority's Enterprise Architecture components, standards, guidelines and tools. Deviations need approval.
- Design for performance, maintainability, integrity, reliability, availability, tight security and control. Use the **latest available technology** where applicable, with approval.
- Work with third parties on integration and fault rectification.
- Engineering principles: **modularity**; **flexibility** for organisational or procedural change; **interfaces** with minimal dependencies across Systems and easy recovery from interface failure; **user-friendliness** (intuitive UI, descriptive error messages for non-technical users, minimal training, no specialist staff, low maintenance overhead through automation); **electronic data entry** wherever existing data banks exist; **application security**; **no hidden functionality**; **optimised database design** with up-to-date physical and logical documentation; **minimise modification of COTS/OSS**, using provider mechanisms or protective wrappers; **reusability** through common modules, with business logic configurable while keeping core modules; **scalability** for new functions, users, data and reports.

**Integration aspect (4.1.4):** components work seamlessly as a whole; integrate with the Authority's existing systems and other external systems it names; follow the Authority's integration and interface standards and EA components, with approval for deviations.

**Technology aspect (4.1.5):**
- Use the **latest available technology** (software and tools), with approval.
- **Warrant that required hardware and software delivered are the latest release at delivery**; obsolete versions are replaced at no extra cost.
- Update system, process and technical **Enterprise Architecture artefacts using ARIS** (process mapping) at the Authority's premises.
- Support includes expert advice on performance monitoring and tuning, where required.
- All project personnel are adequately trained in the tools.

**Security / authorisation aspect (4.1.6):**
- Comply with the Authority's security standards. **Leverage existing user authorisation setups** in the Authority's systems.
- At least: storage and transmission confidentiality; data integrity in storage and transmission; authentication; access control by authorisation level; **fail-secure mode** (no access if authentication fails or malfunctions).
- **Audit logs** for key transactions and data changes, securely captured for review and investigation.
- Follow the Authority's **Secure System Development Process** from the start of the lifecycle. The Authority may audit ad hoc at any time. Submit a **plan integrating essential IT security steps** before the first design review.
- Provide **Vulnerability Assessment services** for OS, servers and applications, hardened to the Authority's guidelines. **All application-hardening recommendations are implemented before cutover.**
- The security design is cleared with the Authority. Detail is in chapter 7.

**Performance aspect (4.1.7):**
- Propose **system KPIs or criteria** to measure success, with an approach to measure and verify them, submitted with the proposal and agreed with the Authority. We may add other goals.
- **The Authority may review and change KPIs at any time, and we shall not unreasonably reject changes.**
- We measure and verify after project completion. If targets are missed, we propose follow-up actions and resolve root causes, subject to approval. Performance measurement is in chapter 12.

**Audit aspect (4.1.8):** retain **application logs and audit logs** and configure audit settings per MINDEF Security Department IT Security and Application Security Guidelines. If the guidelines are updated, we adhere **at no cost** to the Authority. Detail is in chapter 7.

### 4.2 Knowledge transfer
- **4.2.1** The Authority may assign personnel to our project team for knowledge transfer. We plan their involvement across the lifecycle.
- **4.2.2** On a change of Contractor, we run **Handing Over and Taking Over (HOTO)**: domain knowledge, documents, operation and support requirements. Transfer is complete on acceptance by the taking-over party, with a **HOTO acceptance form** signed by both.

### 4.3 Future proliferation
Design modular and flexible for new functions, users, data and reports **without redesign or performance degradation**.

### 4.4 Personal data protection
Conform to the Authority's personal data protection directives and apply the measures in Table 4-1 for the **System Data Security Risk Level the Authority provides**. (No level has been provided; see open question 20.)

| Risk level | Type | Measures |
|---|---|---|
| Low | Process | Collect only necessary data; limit retention; access data by queries (e.g. report extraction) instead of data dumps; limit and monitor authorised and privileged access |
| Low | Technical | Automated Identity and Access Management using authoritative sources; email data protection tool for Internet-facing systems; log and monitor data transactions for suspicious activity (regular review of privileged logins and critical admin activity); **personal data sensitivity marking** on system-generated documents (e.g. header/footer on PDFs) |
| Medium / Medium High | Process | **Maintain data lineage**: document how sensitive data is used, flows between users and systems, and what changes are made |
| Medium / Medium High | Technical | Enhanced logging and active monitoring of data access, down to database and query level for sensitive data |
| Very Severe Impact / High / Very High | Process | **Key management** across the full key lifecycle (generation, exchange, storage, use, replacement, destruction) |
| Very Severe Impact / High / Very High | Technical | **Obfuscation, masking or removal** of entity attributes for users who do not need exact values; **dataset partitioning** (physical or virtual) to cut data concentration risk; **hashing with salt, field-level encryption of identifiers and attributes, or tokenisation** |

### 4.5 to 4.13 Other non-functional requirements
| Section | Requirement |
|---|---|
| 4.5 Data validation | Review validation requirements with user groups. Validate **up front at the point of entry** as far as possible, with extra checks in update routines that reject erroneous records. |
| 4.6 Exceptions and errors | Handle exceptions, including cancellation and amendment of documents/records and data entry errors. Maintain **default warning messages and prompts**. Proper error handling with error logs for troubleshooting. |
| 4.7 Configurability | Processes and rules **configurable without program changes** where possible, with user-friendly configuration utilities and clear parameter descriptions. |
| 4.8 Component based | Component-based build, each component documented as a **black box** (functions and interfaces). Components reusable, replaceable and documented. Avoid duplication or overlap; keep the design lean. |
| 4.9 Interoperability | Proven **open interoperability standards**. Well-defined interfaces exposed via open standards. **Documented list of services** (purpose, interface requirements). Fully interoperable and compatible, with **no degradation** to existing applications in the Authority's landscape. Work with third parties on integration and fault rectification to keep the SLA. |
| 4.10 Data processing | **Priority control, authorisation and scheduling** of batch processes on user-defined criteria. **Error file** for rejected records or unposted transactions, for reprocessing. Controls and checks for integrity and authenticity (record counts, totals, limit checks). Adjust data **without losing the original**, with an audit trail of amendments. **Roll back transactions.** Produce **error statistics by source**. |
| 4.11 Data possession | **All data is owned exclusively by the Authority.** If the Authority ends use of the application, data is exported in a **de-normalised, self-explanatory, readable format** that follows industry standards and loads into another system. |
| 4.12 Data import/export | Where applicable, authorised users import and export data between the System and their PCs, in **industry standard formats (e.g. CSV, XML)**, ad hoc or scheduled, with user-defined selection criteria. **Users can only import or export what they are authorised to access.** |
| 4.13 Backup | Configure backup per the Authority's policies, **monitor that backups run successfully**, and run **recovery tests at a frequency agreed with the Authority**. |

### DSTA clarifications on chapter 4
| Source | Topic | Answer |
|---|---|---|
| Q204, Q205 | Accessibility | No WCAG requirement unless we propose it to improve quality. No assistive-technology requirement. |
| Q216 | Design system | For the Contractor to propose (style guide and component library). |
| Q217 | Tone of voice | No requirement. |
| Q218 | Dark mode | For the Contractor to propose. |
| Q219 | Desktop and tablet parity | Systems are hosted on MCC and accessed via web. No loss of feature across devices. |
| Q220 | Tablet specs | Cannot confirm; procurement not started and specs will change. |
| Q221 | Languages | Standard Singapore English only. |
| Q222 | Form customisation (MSI) | Propose something meeting the Scope of Work, for non-tech-savvy users. |
| Q223 | Security level shown in UI | Depends on context, function, module and system. |

---

## Appendix B: FA Annex A chapter 7, security requirements (7.1 to 7.9)

The text supplied runs from 7.1 to 7.10.1. Much of 7.6 and 7.8 to 7.9 is written for on-premises hardware (racks, network equipment, firewalls, BIOS, tokens). Our Systems are on MCC (AWS), run by a third party, so applicability is unclear. Only some clauses say "where applicable". See open questions 27 and 28.

### 7.1 General security requirements
| # | Requirement |
|---|---|
| 7.1.1 | Comply with all of the Authority's mandatory security standards, directives, policies and guidelines. |
| 7.1.2 | To not comply with a control, seek a **waiver** with a risk assessment (assets, value, threats, vulnerabilities, risks). The Authority may grant it where risks are low or the requirement is not applicable. Its decision is final. |
| 7.1.3 | Be accountable for protecting project information and System data from unauthorised access and secondary use. |
| 7.1.4 | Work must not compromise availability, performance, integrity, confidentiality or security of the Authority's systems, network and data. |
| 7.1.5 | **No visitors** to any site where services are provided without the Authority's prior written permission. |
| 7.1.6 | Include **security training and awareness** for the team. |
| 7.1.7 | All files, media and software supplied are **free of malicious code**, scanned with anti-virus and anti-spyware. |
| 7.1.8 | System is resilient against: inappropriate use by trusted personnel; inherent vulnerabilities; untracked and unmanaged changes; fraud attempts for unauthorised access. |

### 7.2 Security standards and guidelines
- **7.2.1** Comply with prevailing MINDEF / SAF / DSTA / MSD standards, minimally: **MINDEF/SAF IT Security Policy, DSTA IT Security Directives, MSD Industrial Security Manual, IM8**.
- **7.2.2 to 7.2.4** Do not alter guidelines without approval. Alternatives need methodology and standards for the Authority's agreement. Clarify unclear policy with the Authority.
- **7.2.5** **Return all information, documentation, equipment and assets** immediately on request or at termination.

### 7.3 Compliance with IT security requirements
| # | Requirement |
|---|---|
| 7.3.1 | Contractor and System comply with the Industrial Security Manual and prevailing standards, including government ICT Security and Resilience policies. |
| 7.3.2 | All systems **hardened** to the Authority's standards, with justification for any deviation. |
| 7.3.3 | Provide security features to guard against attacks and vulnerabilities. |
| 7.3.4 | Recommend the best security design and architecture, subject to approval. Do not alter implemented security design without a request. **No connectivity to any system without approval.** |
| 7.3.5 | Third-party software must co-exist with the Authority's environment, without configuration conflicts or performance degradation. "Third-party software" means COTS and developed code including libraries and components. |
| 7.3.6 | Actively monitor OS, firmware, definition files, signatures and software versions and patches, keep them current and not **End-of-Service (EOS)**. **Warrant** the software has no malicious code (viruses, worms, time bombs, back doors, Trojan horses, Easter eggs). |
| 7.3.7, 7.3.8 | Inform the Authority when an EOS date is published. Put an upgrade plan in place, or give written justification with mitigations, risk impact and timeline. |
| 7.3.9, 7.3.10 | Document mitigation strategies for third-party software. **Errors caused by an upgrade we developed are documented, tracked and rectified at our cost.** |
| 7.3.11 | System configuration complies with the Authority's security policies. |
| 7.3.12 | Propose and run a **code review process** for all software development, approved by the Authority. It covers: scope for different scenarios; **mandatory review at proposed milestones** for major work; **reviewer competency** as the Authority determines; **evidence** of reviews (e.g. a report). "Good quality" means addressing all defects raised. |
| 7.3.13 | On breach of IT security requirements, **indemnify the Authority in full**, with legal costs on a full indemnity basis, for rectification (including removing Unauthorised Code as defined in 7.6.4, faulty patching, data and software recovery) and for alternate sources used meanwhile. |
| 7.3.14 | Where applicable, onboard to the Authority's enterprise compliance platforms: **privileged ID management, vulnerability management, configuration compliance, log management, backup management, system management**. |

### 7.4 Security test and management
- **7.4.1 Security Implementation Plan (SIP):** for projects handling **classified information and equipment**, submit a SIP **within one month after PO award**. It records the agreed security measures, which comply with the Industrial Security Manual.
- **7.4.2 Secure System Development Process (SSDP):**
  - (a) For application implementation: submit a **Software Architecture Plan** showing how the essential cybersecurity steps (Appendix 3) are done in our SSDP, **before the first Preliminary Design Review**. Produce a **Software Architecture Document** meeting Appendix 4 and submit the design specifications on request.
  - (b) For operations and maintenance: submit the plan for any upgrade or enhancement.
  - (c) **Source code review before deployment and on any source change.** Where proprietary software prevents it, give written assurance of no malicious code or backdoors.
  - (d) An automated review tool must be a **reputable SAST tool** (e.g. Gartner Magic Quadrant Leader or equivalent) **approved by the Authority**, configurable to update rules and languages, and **latest version and rulesets at scan time**.
  - (e) Follow industry coding best practices and the Authority's coding guidelines. Submit source code of significant or critical requirements on request.
  - (f) Address all source code issues. For unresolved ones, give justification with or without mitigation in an issue log (Appendix 5 format).
- **7.4.3 System Security Compliance Test:**
  - (a) A **test plan** inside the System Acceptance Test plan, for the Authority's acceptance.
  - (b) **Report within five working days** of each test.
  - (c) Rectify all vulnerabilities from these tests and from audits, reviews and VAs. If not fixable at rollout, give documented mitigations, risk assessment and timeline for written approval. **All vulnerability documentation, tracking and rectification is at no additional cost.**
  - (d) Server compliance checks **regularly or on major changes, whichever is earlier** (an automated configuration checker may be used).
  - (e) Appendix 6 sets the testing scope.
- **7.4.4 Software Security Test:**
  - (a, b) Securely coded, configured and hardened software with no known vulnerabilities. Covers custom code, components, products and configuration. **We prepare test data and configure servers and databases. No production data in non-production environments unless the Authority approves explicitly.**
  - (c) The Authority or its nominees may run ad hoc audits, reviews and assessments, and we prepare source code, test data and environments.
  - (d, e) Rectify vulnerabilities per the Authority's Vulnerability Management Policy, and work with software vendors on theirs. Unfixable items need documented mitigations, at no additional cost.
  - (f) Submit the **Software Security Test Report at least one month before the Test Readiness Review** or at project review milestones.
  - (g) **The Authority may reject the solution** if the report is inadequate or security issues remain unresolved.

### 7.5 Security inspections, audits and vulnerability assessments (7.5.1 only)
- **(a)** Conduct a system **VA before deployment** and during O&S per the Authority's Security Testing Policy. Submit the VA report in the Authority's format **within five working days**.
- **(b) Scope, minimum:**
  - **Host VA** of network and system infrastructure (network devices, servers, databases we introduce): harden to the Authority's guidelines (else CIS-style benchmarks the Authority agrees), apply latest patches and anti-malware signatures, and use a **credentialed scan** with a tool such as Nessus or equivalent, itself updated.
  - **App VA** of web and mobile applications (bespoke or COTS), including underlying infrastructure, libraries and frameworks (e.g. APIs): **authenticated scan** with a reputable (e.g. Gartner Leader) Authority-approved scanner; scan library components for **CVEs** and check COTS manually; ensure no **EOS or EOL** libraries; tools updated before scanning; manual web testing per **OWASP Top 10 and WSTG** (or agreed approaches); manual mobile testing per **OWASP MSTG and MASVS**.
- **(c) Independence:** the VA is run by a team **not directly involved in development**, certified in penetration testing. For **internet-facing** systems, certification from **Offensive Security and/or CREST** (the **CREST CPSA certificate is excluded** because it has no practical assessment).
- **(d)** We prepare test data and configure servers and databases. No production data in non-production without explicit approval.
- **(e)** On non-compliance, take immediate corrective action and provide **objective evidence it worked before deployment**.
- **(f)** Unfixable items need documented mitigations, risk assessment and timeline for approval, **at no additional cost**.

**7.5.2 Security audits**
- (a) The Authority audits at a frequency it decides, with **two weeks' notice**.
- (b) We give all support **at no additional cost** and answer all queries during and after the audit.
- (c) The Authority may run **on-site spot-checks, without prior notice**.
- (d) Rectify audit shortcomings and vulnerability reports **within the period the Authority sets**. The Authority then verifies by spot-check or walkthrough.

### 7.6 Computer security requirements

**7.6.1 Security architecture**
- (a) Provide a **Threat and Risk Assessment (TRA)** of the system **before** proposing a security architecture.
- (b, c) The architecture shows how security mechanisms are designed into the system and components, the trust relationships and information flows, and how components interact to deliver protection. Provide a **schematic of security integration** showing where controls apply, with threat scenarios, risks and the controls that mitigate them.
- (d) A **full system traceability cybersecurity control matrix**, with the rationale for each mechanism chosen.
- (e) A **security view** of the system describing its protection capability.
- (f) **Non-production systems cannot connect to production.** Approval is needed before production data is processed or stored in non-production.

**7.6.2 Configuration and OS hardening**
- (a) Document and justify every application and service needed on each computer. **Disable or remove everything else.**
- (b) **No remote management software (Telnet, SSH, VNC, RDP, minimum) without the Authority's written consent.** All remote management is disabled. If needed, justify and propose a secure solution.

**7.6.3 Account and access management**
| Area | Requirement |
|---|---|
| Design (a) | Access by **need-to-know, least privilege and Segregation of Duties (SoD)**. The Authority shares **critical access and SoD toolkits on PO issuance**. We deliver a **critical access and SoD specification after design confirmation**. Keep a record of all account types, IDs, holders, purposes and access rights (including roles and appointments). The **ACL and/or access control matrix is retrievable by report** on request. Higher-privilege accounts not needed day to day are granted **for a limited time with approval** (including accounts that reach encryption keys or sensitive files such as interface data files). Establish an **Account and Access Management SOP** with the Authority covering administration, the full lifecycle (creation to suspension and deletion), review, retention of request, review and approval evidence, and limited privileges for services. |
| Review (c) | Accounts and rights (user, admin, system) can be **extracted from source and reviewed at the policy frequency**. For **front-end user accounts**: a review capability for Authority-appointed reviewers showing accounts and related information (rights, holder, active or disabled, last login) with follow-up actions (retain, suspend, delete, reactivate); **configurable alerts** (e.g. email) for timely review; **auto-suspend** when a review is overdue, with notice to the reviewer; access control on the review module; logging; reporting and extraction. For **backend admin and system accounts**: **auto-extract and send** an account listing to reviewers at the policy frequency. |
| De-provisioning (d) | Where possible, **integrate with authoritative sources** (Enterprise HR, Enterprise Active Directory or equivalent) to de-provision per policy timelines (resignation, movement, inactivity). Propose solutions and flag limitations. |
| Post deployment (e) | Before deployment, submit the **accounts (ACL/ACM)** for acceptance. **Remove or disable default and guest accounts.** Hand over user and admin accounts to the Authority. Start an **access review three months after go-live** (or per latest policy). **We hold no user or admin accounts without written consent**, and ensure access is removed on expiry. |
| Maintenance (f) | Maintain the SOP. **Remove our staff's access on personnel changes** within policy timelines. Regular review to remove unused accounts. **Fully accountable for all actions on our accounts.** |
| Passwords (g) | Comply with the Authority's Account Policy and Password Management Standards (length, age, history, complexity, lockout, screen lock, with **longer minimums for privileged accounts**). **Configurable by the Authority.** No weak passwords. Change default passwords at first logon. Change or disable default administrator IDs where technically possible. |

**7.6.4 Anti-malware**
- (a) **"Unauthorised Code"** means viruses, Trojan horses, worms, back doors, debugging code or any malware, firmware or hardware components designed to allow unauthorised access, operation, monitoring, retrieval, copying, disabling, erasure, harm or disruption. (This is the definition 7.3.13's indemnity relies on.)
- (b, c) An **Authority-approved anti-malware solution** is installed on all computers, including systems under development and platform systems, with up-to-date definitions, and with no impact on stability, function, safety or performance.
- (d, f) A section on **Anti-Malware Management** goes into the Maintenance Management Plan. **We bear full responsibility for delays or damages from infection caused by our staff.**
- (e) For systems not on the enterprise network, provide a **central server** to distribute anti-virus updates.
- (g) Definitions only from **verifiable, trusted sources**, updated **at least weekly** in use, or before next use if not permanently connected.
- (h) **Full scan at least every two weeks.** If malware is found, tell the Authority immediately and contain it.
- (i, j) Deliver the system **free of Unauthorised Code**, with a **full scan before handover** and documentation (scan date, results, software and definition version).

**7.6.5 Security patch management and flaw rectification**
- (a) **Fully patched to the latest security patch level** before delivery, and **always** during operations and support.
- (b) Monitor published vulnerabilities and notify the Authority of applicable ones, with description, impact and rectification plan.
- (c) Implement mitigations and patches **to the Authority's process, standards and timelines**. Components must be patchable on release without harming compatibility, interoperability, stability, function, safety or performance.
- (d) **Test** all mitigations and patches. If a patch harms the System, **restore the last operational state at no cost**.
- (e) If patching is not possible or available within policy, do a risk assessment and propose mitigations **within the patching timeframe**.
- (f) For urgent cases (exceptional, financial and business impact), a **mutually agreed number of working days**.
- (g) Patches only from verifiable, trusted sources, **virus-scanned** and tested for compatibility and performance.

**7.6.6 Security and audit log**
- (a, b) Retain system and audit logs for key transactions, data changes and audit settings per the **Authority's Logging Policy**. Work with the Authority to identify sensitive data to log for **access, modification and deletion**.
- (c) Log **success and failure** events per the Application Logging standard. If logging success events hurts performance, propose a list of successes to exclude, for approval.
- (d) Propose how to extract and store application events and their detail, for approval.
- (e) Logs allow **"who, what, when and where"** analysis for each event.
- (f) **Pipe logs** from the sources the Logging Policy names to the Authority's **centralised logging facility**.
- (g) Develop a **Log Management Plan/SOP before the end of the development phase**, covering: guidance for adding or extending event logging after defect fixes, change requests, technical refresh or enhancements; events to log and monitor; extraction mechanism and frequency; transfer to the Authority for review; retention; treatment of logs past retention; log review process and evidence retention; integration with the Authority's enterprise compliance tools, or provision of audit tools.
- (h) **Redundant** mechanism: persist event logs in at least one **text file** and at least one **table in the application database**.
- (i) Highlight events that cannot be recorded, and why.
- (j) **Log recycling** for continuous logging when storage is full. **Keep logs at least 12 months** from creation, or the period in the Authority's logging standard.

**7.6.7 Log management**
- (a, b) Maintain the Log Management Plan/SOP and response plan (where applicable). Support the Authority's log review and report unusual or suspicious activity.
- (c) **Retrieve logs for incident investigation: up to 3 months old within 1 calendar day; older than 3 months within 5 calendar days** (or as the Authority's latest IT policies set). The footnote numbering in the supplied text is garbled.

**7.6.8 Cyber security incident response**
- (a) Report any cyber incident in **our working environment** (e.g. development environment, email), with mitigation, resolution and evidence of rectification, without harming operations, development or delivery.
- (b) **Be on standby and contactable during the Authority's declared heightened periods of cyber tension.**
- (c) Work out a **Cyber Security Incident Response Plan** with the Authority covering malware, defacement, DoS/DDoS, data compromise, unauthorised access and other violations: roles, communication plan, escalation workflow, and steps to stop damage, remove the threat and restore systems.
- (d) On a cyber incident, the **business continuity plan** is activated on the Authority's approval. Patch, resolve issues and return to production within the contract service levels. Prevent recurrence.
- (e) Work with the Authority's appointed parties to complete (Table 7-1):

| Action | Complete within |
|---|---|
| Immediate containment (stop the immediate extent of impact) | **2 hours** |
| Interim containment (apply mitigations while awaiting full resolution) | **8 calendar days** |
| Eradication | **1 month** |

**7.6.9 to 7.6.11 Client machines supplied under the Contract (BIOS/UEFI, boot, devices)**
- **BIOS/UEFI:** password-protected per Authority guidelines. ROM firmware not packaged with software that starts or receives network communication. Furnish information on any optional ROM modules (purpose, vendor, function, how to switch on or off).
- **Boot:** boot **from hard disk only**. State whether Secure Boot is supported and enable it. Enable Power-On-Self-Test and disable Quick Boot where available.
- **Devices and ports:** no cameras, webcams or similar, no CD/DVD or removable storage devices. **All external ports (USB, FireWire, PC Card) disabled.** Disable or remove unused network adapters (Bluetooth, Ethernet, wireless). Needing any of these (e.g. video conferencing) requires **written confirmation and a secure solution**. Approved devices only, never on Internet-connected systems without written approval. **Technical controls** to allow only authorised removable media on servers, or procedural controls with an up-to-date list.

**7.6.12 Multi-factor authentication**
- (a) Minimum: **single-factor** (username and password) for any network, system or application.
- (b, c, d vii) Detailed documentation on any multi-factor authentication (algorithms, protocols, key management, user guides) and **justification** for the solution chosen.
- (d) Where necessary: **authentication tokens** for all computers (including maintenance and acceptance testing), **tamper-resistant**, with **spares**; a **standalone key management system** that itself uses multi-factor login and is **owned and managed by the Authority**; an **MFA solution for end-user terminals (including mobile handsets)**; **all network and server infrastructure** to provision and manage MFA; **training** for the Authority's administrators on the tokens.

### 7.7 Storage and transmission encryption
| # | Requirement |
|---|---|
| 7.7.1 a | Detailed documentation on storage and transmission encryption: algorithms, key generation and management, system design, state transition diagrams, software/hardware/firmware design, self-tests, **performance and latency impact**, user guides. |
| 7.7.1 b, c | **All CONFIDENTIAL and above data at rest** is protected. **All classified data in transit** is protected. |
| 7.7.2 a, b | Only **Authority-approved cryptographic algorithms**. A secure key management system. |
| 7.7.2 c | Random number generator: **non-deterministic and verifiable**, passing the **NIST SP 800-22** statistical test suite. |
| 7.7.2 d, e | Fault, error and failure handling. Configuration, management, access control and audit log features. |
| 7.7.2 f, g | **For CONFIDENTIAL and above systems only:** custom encryption algorithm, **Cryptographic Acceptance Test (CAT)**, **TEMPEST** protection, evidence that every bit is encrypted, and tamper detection and response (at least tamper evidence). |
| 7.7.2 h | Documentation including key exchange, key hierarchy and key protection methods. |
| 7.7.2 i | **All key and certificate generation and management systems are proposed and provided by us, but owned and managed entirely by the Authority.** |

### 7.8 Network infrastructure security
- **7.8.1** Network equipment (firewalls, routers, switches) from the **Original Equipment Manufacturer**, with **firmware integrity verified**. Latest firmware and validated patches. Hardened to the Authority's standards. **Network segregation into logical groups, minimally VLAN segments.**
- **7.8.2** Accounts and passwords per Authority policy. We configure logging and management. **Disable unused ports and services.** Management and alerts on a **dedicated security segment**. Management by **local console**; remote management (Telnet, SSH) needs justification and a secure solution. All equipment is monitored via a secure solution we propose.
- **7.8.3 Firewall:** at least **Common Criteria EAL4 and ICSA certified**, **application-aware, stateful inspection**, VPN capable. Qualified personnel verify it. Submit **rule sets with a "deny all" baseline** and justify exceptions. Provide a **communication path table** for every inbound and outbound flow: source and destination device names and MAC/IP address, protocol and ports. Internal storage keeps logs **at least one year**, with log recycling. The log/management server sits on a dedicated security segment, accessible to the system administrator only.
- **7.8.4 Router:** VPN with an Authority-approved algorithm, encrypting all traffic including multicast. **Extended ACL on all traffic.**
- **7.8.5 Switch:** **lock unused ports**. Assign required ports to a specific authorised **MAC address**.

### 7.9 Physical security
- **7.9.1, 7.9.2** Rack-mounted equipment goes in an **Authority-approved secure rack**: fully enclosed with steel doors and side panels, Authority-approved locks on front and rear, a **5.0 mm horizontal locking bar** and holder, side panels bolted from inside, mesh on vents, base anchored to the ground. Propose alternatives for heat or ventilation issues. Client consoles lockable within the enclosure.
- **7.9.3 Labelling:** physical Systems marked as **MINDEF/SAF property** with the **MSD Ops Centre contact number**. Portable devices engraved, others labelled. Remove or make unreadable before disposal or transfer out. Official storage media carry **Media Control Labels** the Authority issues. Where labelling is not feasible (e.g. voids warranty), notify and obtain deviations. Labelling details come on award.
- **7.9.4 Disposal:** erase all **classified data** on or accompanying equipment (hard disk, RAM, CD/DVD) to the Authority's Security Standards.

### 7.10 Cyber detection and response

**7.10.1 Cyber sensor implementation**
- (a) Provide an **estimate of the log volume** the system generates and the **bandwidth** needed to forward logs to the centralised **AFE Cyber Monitoring System**.
- (b) Ensure **all logs are onboarded, parsed successfully and verified** in the AFE Cyber Monitoring System.
- (c) Work with the Authority on **initial baseline tuning of the sensors and rules** from the onboarded logs, **for six months from commissioning**.
