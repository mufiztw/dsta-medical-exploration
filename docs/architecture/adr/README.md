# Architecture decision records

**Baseline:** `fbf111c`, 2026-12-02. All records are **proposed** or **proposed (blocked)**. None is accepted. Accepted records are never edited; a changed decision gets a new record that supersedes the old one.
Template and rules: skill `architecture-review-and-adr`, with extra fields **Source requirements** and **Blocked by**.

| No. | Title | Status | Key drivers | Blocked by | Supersedes |
|---|---|---|---|---|---|
| [0001](0001-service-granularity.md) | Start with coarse-grained bounded-context services | proposed | C-01, QAS-01 | none | |
| [0002](0002-epic-ngemr-anti-corruption-layer.md) | Isolate Epic and NGEMR behind a patient-context service | proposed (blocked) | C-14, QAS-11, QAS-17 | OQ-MSI-01, OQ-MSI-09 | |
| [0003](0003-read-receipt-outbox.md) | Send read receipts and statuses through a transactional outbox | proposed (blocked) | QAS-16, QAS-01 | OQ-MSI-09 | |
| [0004](0004-cds-rule-hosting-versioning.md) | Host decision-support rules behind a versioned in-process port | proposed (blocked) | C-18 | OQ-MSI-04, A-09 | |
| [0005](0005-schema-driven-forms.md) | Define MSI forms as versioned metadata with locked fields | proposed (blocked) | QAS-10 | OQ-MSI-11 | |
| [0006](0006-single-editor-lease.md) | Enforce the single-editor rule with an expiring lease | proposed | C-16 | none | |
| [0007](0007-approval-workflow-state-machine.md) | Run approvals as a state machine inside msi-core | proposed | QAS-16 | none | |
| [0008](0008-audit-and-logging-architecture.md) | Keep a separate append-only audit store, fed by the outbox | proposed | C-10, C-20, QAS-08 | A-13 | |
| [0009](0009-patient-list-transfer-pipeline.md) | Build Patient Lists on an event-fed read model with a pluggable transfer | proposed (blocked) | C-11, C-16 | OQ-MSI-06 | |
| [0010](0010-msi-to-datastore-feed.md) | Export MSI records to the Datastore as manifest-controlled files | proposed | C-10, QAS-08 | format and cadence | |
| [0011](0011-datastore-data-architecture.md) | Layer the Datastore as raw, curated and serving zones | proposed (blocked) | C-13, QAS-04 | OQ-MDS-04, OQ-ANA-03 | |
| [0012](0012-integration-pipeline-pattern.md) | Run about 200 interfaces on one metadata-driven pipeline | proposed | C-12, QAS-14 | OQ-MDS-02 | |
| [0013](0013-lwbs-read-path.md) | LWBS reads through the Datastore serving API | proposed (blocked) | QAS-02, QAS-18 | OQ-LWBS-01, OQ-LWBS-02 | |
| [0014](0014-lwbs-backup-recovery.md) | Protect LWBS state with native point-in-time recovery and multi-AZ | proposed | C-19, QAS-04 | none | |
| [0015](0015-analytics-platform-placement.md) | Place military-sensitive analytics on a separate warehouse in MCC | proposed (blocked) | QAS-03, C-08 | OQ-ANA-01, 02, 03 | |
| [0016](0016-ai-ml-tooling-in-mcc.md) | Use in-MCC models with guardrails, and keep AI optional | proposed (blocked) | C-08 | OQ-ANA-01, OQ-SHR-05 | |
| [0017](0017-migration-cutover-strategy.md) | Migrate in phased batches with a delta catch-up and forward fix | proposed (blocked) | C-17 | OQ-MIG-01, OQ-GEN-01 | |
| [0018](0018-identity-provisioning-access-review.md) | Federate identity from authoritative sources, keep authorisation local | proposed (blocked) | C-09, C-10 | OQ-MSI-10 | |
| [0019](0019-sensitive-data-protection.md) | Protect identifiers by layers, escalating once the risk level is known | proposed (blocked) | C-07, C-09 | OQ-SHR-02 | |
| [0020](0020-mcc-delivery-platform.md) | Deliver on the whitelisted MCC stack and request gaps early | proposed | C-02, C-05 | OQ-SHR-05 | |
| [0021](0021-frontend-architecture.md) | Use a module-federation shell for micro-frontends | proposed | C-01, C-15 | HP Sure Click spike | |
| [0022](0022-observability-stack.md) | Instrument with OpenTelemetry into whitelisted backends | proposed (blocked) | QAS-15, C-10 | OQ-SHR-05 | |
| [0023](0023-capacity-assumptions.md) | Size from a stated model and verify with early load tests | proposed | QAS-06, QAS-07 | none | |
| [0024](0024-test-strategy-and-data.md) | Test with contract tests first, thin end-to-end, synthetic data | proposed (blocked) | C-21 | OQ-MSI-05, OQ-SHR-04 | |

**Count:** 24 records: 10 proposed, 14 proposed (blocked).
