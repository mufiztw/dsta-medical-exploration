# 04. Deployment view

**Baseline:** `fbf111c`, 2026-12-02. **Status:** mostly **Assumption** and **Hypothesis**: the requirements fix hosting on MCC, routing through Common Services, the landing zone and the DMZ, but not the compute, database, queue or availability-zone choices. Items from the whitelist (Appendix A5) are not in our set. Diagram syntax was **not machine-validated**.

## 1. Fixed facts

| Fact | Source |
|---|---|
| Systems run on MCC (AWS); dev, QA/SIT and production on MCC; a third party operates the platform (project lead says DSTA) | `SHR-C-2.2.3` |
| All interfaces and cross-system traffic route through MCC Common Services (e.g. Transit Gateway) | `SHR-C-2.2.4`, `SHR-C-2.2.6` |
| NGEMR traffic goes through a Landing Zone, then Common Services; we build a new medical landing zone VPC with the Authority | `SHR-C-2.2.5`, Q136 |
| MCC and the MINDEF Internal Network are separated by the Authority's DMZ | `MDS-A3-2.4.1` |
| AWS Direct Connect and the landing zone are in the Datastore workstream scope | Q45, Q47 |
| MCC access from the project office only; Authority provides Admin clients, we provide Dev clients | `SHR-C-2.2.7`, Q33, Q40 |
| Infrastructure as Code, same configuration across environments, blue/green for changes | `SHR-C-4.3-4` |
| MCC has no central managed backup; use AWS managed database native features | Q142 |

## 2. Deployment topology (Hypothesis)

```mermaid
flowchart TB
  classDef zone fill:#f7fafc,stroke:#718096
  classDef ours fill:#e6fffa,stroke:#2c7a7b
  classDef auth fill:#fffaf0,stroke:#c05621
  classDef store fill:#ebf8ff,stroke:#2b6cb0

  subgraph WS["Clinician workstation (project and SAF sites)"]
    hd["Hyperdrive in Citrix workspace app"]:::auth
    br["Edge or HP Sure Click: MSI and LWBS clients"]:::ours
  end

  subgraph CITRIX["Citrix VDA servers"]
    hs["Hyperspace Web, Hub, Slingshot"]:::auth
  end

  subgraph MCC["MCC (AWS), Singapore region"]
    subgraph CS["Common Services"]
      tgw["Transit Gateway: all routes"]:::auth
      logs["Central logging, ITSM, secrets, PIM"]:::auth
    end
    subgraph LZ["Medical landing zone VPC"]
      subgraph AZA["Availability zone A"]
        appa["MSI, LWBS, Analytics, IC service instances"]:::ours
        dba[("Primary managed databases")]:::store
      end
      subgraph AZB["Availability zone B"]
        appb["Service instances"]:::ours
        dbb[("Standby databases")]:::store
      end
      obj[("Object storage: raw zone, manifests, backups")]:::store
    end
  end

  subgraph MI["MINDEF Internal Network"]
    dmz["DMZ: hourly batch window"]:::auth
    osn["OSIT systems (9)"]:::auth
  end
  ng["NGEMR (Synapxe)"]:::auth
  mccosit["OSIT systems on MCC (7)"]:::auth

  hd --> hs
  br --> tgw
  hs --> tgw
  tgw --> appa
  tgw --> appb
  appa --> dba
  appb --> dbb
  dba -.->|"synchronous replication"| dbb
  appa --> obj
  appa -.-> logs
  tgw --> ng
  tgw --> dmz
  dmz --> osn
  tgw --> mccosit
```

**Legend:** teal = our workloads; orange = Authority or third-party provided; blue = data stores. **Sources:** `SHR-C-2.2`, `MDS-A3-2.4`. **Disproved if:** the MCC has one AZ only in the region (then recovery relies on restore, and RTO 4 h becomes the design driver), or the whitelist offers no managed database with synchronous standby.

## 3. Environments

| Environment | Purpose | Notes | Basis |
|---|---|---|---|
| Development | Build and unit test | Dev Clients provided by us; synthetic data only | Fact (Q63) |
| QA/SIT | Integration test, contract test, security tests | Integration testing scope: send and receive interface messages between Systems and NGEMR (Q177); NGEMR test environment date open (OQ-MSI-05) | Fact |
| UAT | Clinical validation, migration UAT | Assumed as a QA/SIT partition; the RFQ names dev, QA/testing and production only | Assumption |
| Production | Live | Blue/green; multi-AZ | Fact (blue/green), Assumption (multi-AZ) |
| Migration staging | Temporary, isolated zone for PACES 3 extracts | Production-class data, deleted securely after migration | Fact (Q201, `MIG-A7-4.1`) |

All environments are built from the **same IaC modules and configuration**, with variables for size only (`SHR-C-4.3-4`).

## 4. Availability class and recovery per system

| System | Class | Availability | RTO | RPO | Design response (Hypothesis) |
|---|---|---|---|---|---|
| MSI | Mission Critical (High) | 99.90% | 4 h | 15 min | Multi-AZ, no sync call to NGEMR on the commit path, outbox, DB synchronous standby plus point-in-time recovery |
| Medical Datastore | Mission Critical (High) | 99.90% | 4 h | 15 min | Multi-AZ managed database, raw zone immutable in object storage, point-in-time recovery, restore drills |
| Integration Component | Mission Critical (High) | 99.90% | 4 h | 15 min | Stateless workers across zones, durable queue, idempotent by file ID, replay from raw zone |
| LWBS | Mission Critical (Medium) | 99.50% | 4 h | 15 min | Multi-AZ, own small database, read from Datastore, graceful degradation |
| Analytics | Standard | 95.00% | not set | not set | Single region, restore from backup, outage is Severity 3 |
| Migration | none | n/a | n/a | n/a | Temporary; forward-fix, no rollback |

## 5. Backup and disaster recovery

- **Method (Fact):** native backup features of AWS managed database services, because MCC offers no central managed backup (Q142). **Assumption A-02:** a Singapore region with at least two zones; cross-region copies may be prohibited by data residency.
- **RPO 15 min:** synchronous standby for failover plus **point-in-time recovery** (continuous log backup) for corruption or deletion. Daily full and monthly cold copies where the Authority's policy requires them (`MDS-A3-2.5.2`).
- **RTO 4 h:** automated infrastructure rebuild from IaC plus data restore, rehearsed. The RFQ requires recovery tests at a frequency agreed with the Authority (`SHR-FA4-4.13`); proposed quarterly (A-12).
- **Raw zone as recovery source:** the Datastore raw zone keeps immutable as-received files, so curated and serving data can be rebuilt by replay (supports ADR-0011).
- **Restore evidence:** each test records time to restore, data loss, and issues, as a deliverable.
- **Open:** whether the MCC team or we run restores (OQ-MDS-06), and whether a second region is permitted.

## 6. Network and security zones

| Zone | Contents | Rule |
|---|---|---|
| Client | Workstation, Citrix, browser | Only Edge and HP Sure Click; no external hyperlinks; no installs |
| MCC Common Services | Transit Gateway, central logging, secrets, privileged identity | Single route for all inter-system traffic |
| Landing zone VPC | Our workloads and databases | No internet egress for RESTRICTED workloads; private endpoints (Assumption) |
| DMZ | Hourly batch transfer | File rules in section 1; scanned and validated files only |
| Staging (migration) | Extracts | Isolated; least privilege; secure deletion |

Encryption in transit for all interfaces and transfers (`MSI-A1-3.1.2`), file-system-level encryption at rest (`MDS-A3-2.2.3`). Keys and certificates are generated and managed by systems the Authority owns (`SHR-FA7-7.7.2(i)`).

## 7. Operability on MCC

- **CI/CD and IaC:** whitelisted GitLab and tools on MCC; a new project instance (Q174). Own CI/CD allowed at our cost and risk (Q61).
- **Observability:** MCC common services configured with the Authority (Q62); OpenTelemetry collector forwarding to whitelisted backends (ADR-0022).
- **Support:** Level 1 by us, on-call by default, on-site out of hours when required (Q52, Q71, Q175). MCC team maintains the MCC stack; we maintain our VPC, systems and components (Q68).
- **Cyber:** onboard logs to AFE Cyber Monitoring (`SHR-FA7-10.1`); incident clocks per `SHR-FA7-6.8`.
