# ADR-0022: Instrument with OpenTelemetry into whitelisted backends

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Platform lead, Security lead, MCC team
- Source requirements: `SHR-FA7-6.6`, `SHR-FA7-6.7`, `SHR-FA7-10.1`, Q27, Q28, Q62, Q169, `SHR-C-2.2.2`
- Blocked by: OQ-SHR-05 (APM and logging tools on the whitelist), A-05, A-13
- Drivers: QAS-15 (find the failing hop in minutes), C-10, C-20, trace across Citrix and Epic launch, no personal data in telemetry

## Context
The Authority requires observability, security, compliance, reporting and monitoring on MCC, with common services (APM, logging, vulnerability management) configured with us. Logs go to central logging and AFE cyber monitoring. A clinician's request crosses Citrix, Epic launch, our services and queues.

## Options considered
1. **OpenTelemetry instrumentation, collector, and whitelisted backends and central logging.**
2. **Vendor agents from the Common Services only.**
3. **Custom logging only.**

## Trade-off analysis
| Criterion (weight) | 1 OpenTelemetry | 2 Vendor agents | 3 Custom logging |
|---|---|---|---|
| Trace across async boundaries (High) | ++ | + | -- |
| Fits the whitelist (High) | + (collector unknown) | ++ | ++ |
| Portability (Medium) | ++ | - | - |
| Effort (Medium) | 0 | + | 0 |

## Decision
Option 1, falling back to option 2 if the collector is not whitelisted. Propagate W3C trace context on HTTP, messages and files (manifest), pass a trace id in the launch parameters where Epic allows, keep business correlation ids (saga id, case id, file id), use structured logs, and forbid personal identifiers in telemetry. Metrics follow RED and USE, with queue lag, outbox backlog and DLQ depth.

## Consequences
- Positive: one consistent model across the systems; vendor-neutral.
- Negative: collector operation and sampling decisions to own.
- Risk: whitelisted backends may not support tail sampling. Mitigation: keep 100% for rare critical flows.

## Revisit trigger
Whitelist excludes OpenTelemetry components, or telemetry cost exceeds budget.

## Evidence needed
Appendix A5, a spike across the Epic launch path.

## Links
`05-sequences.md` F12 and F13, skill `microservice-observability-traceability`.
