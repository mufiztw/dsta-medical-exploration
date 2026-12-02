# ADR-0024: Test with contract tests first, thin end-to-end, synthetic data

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: QA lead, Architecture lead, Authority
- Source requirements: Q59, Q63, Q177, Q178, `SHR-FA7-4.4`, `SHR-FA7-5.1(d)`, `SHR-FA4-4.13`, `MIG-A7-3.5`, Q201
- Blocked by: OQ-MSI-05 (NGEMR test environment date), OQ-SHR-04 (production data in non-production approval)
- Drivers: integration with NGEMR and 16 OSIT systems by Phase 1 end, acceptance criteria per sprint, production data needs explicit approval, no end-to-end tool on the whitelist

## Context
Integration testing must at least cover sending and receiving interface messages between the Systems and NGEMR, in the QA/SIT environment (Q177). The NGEMR test environment date is for us to propose (Q59). Acceptance criteria are usually defined before each sprint (Q178). Where required, synthetic or anonymised data is generated with the Authority (Q63). Production data in non-production needs explicit approval.

## Options considered
1. **Test pyramid with consumer-driven contract tests**, provider verification against Authority mocks, and a thin end-to-end set in QA/SIT.
2. **End-to-end-heavy testing** against an NGEMR sandbox.
3. **Manual UAT-heavy testing.**

## Trade-off analysis
| Criterion (weight) | 1 Contracts plus thin E2E | 2 E2E-heavy | 3 Manual UAT |
|---|---|---|---|
| Fast regression (High) | ++ | - | -- |
| Dependence on the NGEMR test environment (High) | + (mocks) | -- | - |
| Traceability evidence (Medium) | ++ | + | - |
| Cost (Medium) | + | - | 0 |

## Decision
Option 1. Contract tests for every interface (NGEMR, Epic, OSIT, OneNS) against mocks built from specifications and refreshed from the sandbox when it exists; a thin end-to-end journey set per system in QA/SIT; load and security tests as separate suites; synthetic data by default, production data only with the Authority's written approval (migration trials excepted only once approved).

## Consequences
- Positive: early feedback without waiting for NGEMR; tests double as traceability evidence.
- Negative: mock drift risk; synthetic data must be realistic.
- Risk: no E2E or visual tool on the whitelist (ADR-0020).

## Revisit trigger
The NGEMR sandbox proves stable and fast, or contract tests miss integration defects in two consecutive releases.

## Evidence needed
Test environment date (Q59), data approval route, defect escape data.

## Links
`05-sequences.md`, `ADR-0020`, skill `microservice-api-integration-contracts`.
