# 07. State models

**Baseline:** `fbf111c`, 2026-12-02. **Status:** **Hypothesis**. States are inferred from the requirements; names to confirm in workshops. Diagram syntax was **not machine-validated**.
Each diagram is followed by who may trigger transitions, timeouts and the terminal and failure states.

## S1. MSI outcome

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Submitted: submit
  Submitted --> Pending: required data missing
  Pending --> Submitted: data completed
  Submitted --> Proposed: decision support evaluated
  Proposed --> Final: user agrees
  Proposed --> AwaitingApproval: user disagrees or approval required
  AwaitingApproval --> Endorsed: approve
  AwaitingApproval --> Waived: waive
  AwaitingApproval --> NotWaived: not waived
  AwaitingApproval --> Rejected: reject
  Rejected --> Proposed: re-propose
  Endorsed --> Final: receipt queued
  Waived --> Final: outcome flipped
  NotWaived --> Final: outcome kept
  Final --> Closed: receipt acknowledged
  Closed --> [*]
```

| Transition | Who | Rules |
|---|---|---|
| Draft to Submitted | Author | All mandatory fields complete; draft never emits a receipt (`MSI-T3-16`) |
| Proposed to Final or AwaitingApproval | Author | Disagreeing with the proposal requires approval (`MSI-T4-2`) |
| AwaitingApproval to Endorsed, Waived, NotWaived, Rejected | Approver (role or group) | Reasons recorded (structured plus free text, `MSI-T3-21`) |
| Rejected to Proposed | Author | Repeats until endorsed (`MSI-T4-4`) |
| Final to Closed | System | Receipt acknowledged by NGEMR |

**Terminal:** Closed. **Failure states:** Pending (waiting for data). **Timeouts:** approval timeout and escalation are not specified (A-08). After submission, no edits unless the Authority specifies (`MSI-T3-17`). **Automated FFI** goes Submitted to Final without approval.

## S2. Approval request

```mermaid
stateDiagram-v2
  [*] --> Created
  Created --> Notified: notification queued
  Notified --> InReview: approver opens
  InReview --> Decided: decision recorded
  Notified --> Escalated: timeout
  InReview --> Escalated: timeout
  Escalated --> Notified: reassigned
  Decided --> RoutedBack: outcome returned to proposer
  RoutedBack --> [*]
  Created --> Cancelled: proposer withdraws
  Cancelled --> [*]
```

| Transition | Who | Rules |
|---|---|---|
| Created to Notified | System | In-Basket message through the outbox |
| Notified to InReview | Approver | Opens from the notification (`MSI-T3-22`) |
| Escalated | System | After the timeout (A-08); records an audit event |
| Decided to RoutedBack | System | Initial provider gets a push notification (`MSI-T3-23`) |

**Terminal:** RoutedBack, Cancelled. **Failure:** Escalated without an available approver raises an administrator alert.

## S3. Patient List

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Saved: save, Form ID assigned
  Saved --> Draft: edit
  Saved --> Submitted: submit
  Submitted --> Transferred: NGEMR acknowledges
  Submitted --> Failed: transfer error
  Failed --> Submitted: retry
  Transferred --> Edited: edit and resubmit
  Edited --> Submitted: submit
  Transferred --> Purged: validity ends
  Failed --> Purged: validity ends
  Purged --> [*]
```

| Transition | Who | Rules |
|---|---|---|
| Draft to Saved | Owner or granted editor | One editor at a time (`MSI-T3-39`); Form ID assigned on save (`MSI-T3-34`) |
| Saved to Submitted | Owner | MSI fields stripped; identifiers and Form ID only (`MSI-T3-36`) |
| Submitted to Failed | System | Error code kept for remediation (`MSI-T3-37`) |
| Transferred to Purged | System | After the validity duration (for example 1 year from the last change) |
| Any to Deleted | Admin | Admin may delete regardless of validity (`MSI-ST-57`); not drawn |

**Terminal:** Purged. **Failure:** Failed.

## S4. File transfer (Integration Component)

```mermaid
stateDiagram-v2
  [*] --> Received
  Received --> Rejected: name or format invalid
  Received --> Decrypted: name valid
  Decrypted --> Quarantined: threat found
  Decrypted --> Validated: scan clean
  Validated --> Stored: raw copy and manifest written
  Stored --> Queued: destination resolved
  Queued --> Forwarded: DMZ window or API call
  Forwarded --> Acknowledged: destination accepts
  Forwarded --> DeliveryFailed: destination rejects
  DeliveryFailed --> Queued: retry
  DeliveryFailed --> Parked: retry limit reached
  Parked --> Queued: operator reprocess
  Rejected --> [*]
  Quarantined --> [*]
  Acknowledged --> [*]
```

**Triggers:** system, except reprocess (operator). **Terminal:** Rejected, Quarantined, Acknowledged. **Failure:** DeliveryFailed, Parked. **Rules:** rejected records go to an error file for reprocessing (`SHR-FA4-4.10`); hourly windows (`MDS-A3-2.4.2`).

## S5. Migration batch

```mermaid
stateDiagram-v2
  [*] --> Planned
  Planned --> Received: extract arrives
  Received --> Decrypted: decrypt
  Decrypted --> Converted: mapping rules applied
  Converted --> TrialLoaded: trial run
  TrialLoaded --> Reconciled: reconciliation done
  Reconciled --> Converted: fails, fix and rerun
  Reconciled --> Accepted: Authority accepts
  Accepted --> Loaded: load to Datastore
  Loaded --> Validated: post-load checks
  Validated --> SignedOff: UAT passed
  SignedOff --> [*]
  Loaded --> Loaded: resume from checkpoint
```

**Triggers:** pipeline operators; acceptance by the Authority reviewer; sign-off after UAT. **Rules:** at least 5 conversion trials per batch, at least 2 loading trials; **no rollback** (forward fix). **Terminal:** SignedOff.

## S6. Account and access review

```mermaid
stateDiagram-v2
  [*] --> Provisioned
  Provisioned --> Active: first sign-in
  Active --> UnderReview: review cycle opens
  UnderReview --> Active: retained
  UnderReview --> Suspended: suspended or review overdue
  Suspended --> Active: reactivated with approval
  Suspended --> Deleted: reviewer deletes
  Active --> Suspended: inactive past the limit
  Active --> Deprovisioned: source deactivates user
  Suspended --> Deprovisioned: source deactivates user
  Deprovisioned --> Deleted: purge per policy
  Deleted --> [*]
```

**Triggers:** authoritative source, reviewer, administrator, system timers. **Rules:** auto-suspend when review is overdue (`SHR-FA7-6.3`); inactive accounts expire (`MSI-A2.4-4`, `LWBS-A2-2.2.1-15`). **Terminal:** Deleted.

## S7. Cross-service saga (generic pattern)

```mermaid
stateDiagram-v2
  [*] --> Started
  Started --> StepDone: step completes
  StepDone --> StepDone: next step completes
  StepDone --> Completed: last step done
  Started --> Compensating: step fails
  StepDone --> Compensating: step fails
  Compensating --> Compensated: all compensations done
  Compensating --> ManualIntervention: compensation fails
  Completed --> [*]
  Compensated --> [*]
  ManualIntervention --> [*]
```

**Rules:** every step and compensation is idempotent; each saga has a saga id carried in every message and a timeout per step; manual intervention has a runbook and alert (see `microservice-data-consistency`). Used for the approval flow (S2) and the Patient List transfer.
