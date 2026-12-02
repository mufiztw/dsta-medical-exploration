# ADR-0023: Size from a stated model and verify with early load tests

- Status: proposed
- Date: 2026-12-02
- Deciders: Architecture lead, Platform lead
- Source requirements: Q105, Q112, Q113, Q98, `MSI-A1-3.2.1`, `LWBS-A2-2.2.2`
- Blocked by: none (inputs are assumptions A-03)
- Drivers: QAS-06, QAS-07; DSTA has no requests-per-second profile; 600 concurrent MSI users and 325 LWBS users are peak-burst figures

## Context
The RFQ gives user counts only. Without a profile, any compute and database sizing is a guess unless the guess is explicit and tested. Over-provisioning wastes Authority funds; under-provisioning risks the 99.90% target.

## Options considered
1. **Model-based sizing with stated assumptions, early load tests, and bounded autoscaling.**
2. **Fixed over-provisioning** against the worst case.
3. **Wait for measured data** after go-live.

## Trade-off analysis
| Criterion (weight) | 1 Model and test | 2 Over-provision | 3 Wait |
|---|---|---|---|
| Risk of under-capacity (High) | + | ++ | -- |
| Evidence for the Authority (High) | ++ | 0 | - |
| Cost (Medium) | + | - | ++ |

## Decision
Option 1. Use the model in `01-drivers.md` section 4 (think time 10 to 30 s, 4 API calls per interaction, peak factor 2), set the planning ceiling at the 10 s case (about 460 API RPS for MSI, 250 for LWBS), build a load-test harness in the first sprints, and replace assumptions with measurements. Autoscale within bounds agreed with the Authority.

## Consequences
- Positive: transparent numbers, early evidence, adjustable.
- Negative: load-test effort and environments that resemble production.
- Risk: the real think time or calls per interaction differ widely. Mitigation: instrument real sessions in pilot, revise the model.

## Revisit trigger
Pilot telemetry differs from the model by more than 30%, or the Authority supplies a profile.

## Evidence needed
Workshop observation of workflows, results of the first load test.

## Links
`01-drivers.md` sections 4 and 5, skill `microservice-resilience-performance`.
