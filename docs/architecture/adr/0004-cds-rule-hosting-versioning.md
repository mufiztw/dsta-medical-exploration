# ADR-0004: Host decision-support rules behind a versioned in-process port

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Architecture lead, Authority medical officers (clinical validation, Q111)
- Source requirements: Q96, Q108, Q109, Q111, Q120, `MSI-T3-10`, `MSI-A1-1.2.3.3`, `MSI-ST-19`, `MSI-ST-26`, `MSI-ST-32`
- Blocked by: OQ-MSI-04 (delivery date and late-delivery effect), A-09 (rule packaging format)
- Drivers: C-18 (Authority supplies algorithms, may refine them), reproducibility of each proposed outcome, QAS-01

## Context
The Authority provides the CDS algorithms for FFI, medical classification, PES grading, NUMC and aeromedical, aiming for end Feb 2027, and may refine them during development. A wrong recommendation affects quality KPIs and user ratings (Q109). Each outcome must be explainable later: which rules and inputs produced it.

## Options considered
1. **In-process CDS port in `msi-core` that loads a versioned rule bundle.**
2. **Separate CDS service** with a versioned API.
3. **Rules compiled into msi-core code.**

## Trade-off analysis
| Criterion (weight) | 1 Port and bundle | 2 Separate service | 3 Compiled in |
|---|---|---|---|
| Tolerates late or changing rules (High) | ++ | ++ | -- |
| Reproducibility (rule version and input hash stored) (High) | ++ | ++ | 0 |
| Availability (no extra hop) (High) | ++ | - | ++ |
| Independent scaling or release (Low) | - | ++ | - |
| Complexity (Medium) | + | - | ++ |

## Decision
Option 1. Define a **CDS port** (inputs snapshot, rule version, result) in `msi-core`. Rules arrive as a **versioned bundle** loaded at startup or on controlled reload. Every evaluation stores the rule version and a hash of its inputs. Clinical validation and acceptance use a replay harness over stored inputs.

## Consequences
- Positive: no extra hop; late or revised rules ship as bundle versions; outcomes are reproducible.
- Negative: rule updates ride msi-core's release cadence unless hot-reload is built.
- Risk: algorithm delivery slips past Phase 1. Mitigation: stub rules behind the port, contract tests with the Authority's examples.
- Follow-up: agree the bundle format and acceptance tests with the Authority.

## Revisit trigger
Rule release cadence conflicts with msi-core releases, CDS compute needs isolation, or LWBS or another system needs the same rules (extract to a service).

## Evidence needed
Algorithm format and a sample (OQ-MSI-04), a spike loading a bundle and replaying 1,000 stored evaluations.

## Links
`03-architecture.md` 3.2, `05-sequences.md` F2 and F3, `06-data-models.md` E2.
