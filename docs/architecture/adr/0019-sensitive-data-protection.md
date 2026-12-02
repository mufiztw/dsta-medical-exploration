# ADR-0019: Protect identifiers by layers, escalating once the risk level is known

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Security lead, Architecture lead, Authority security
- Source requirements: `SHR-FA4-4.4.1` (Table 4-1), `MDS-A3-2.2.3`, `SHR-C-4.3-1`, Q29, Q44, Q196, Q223, `MSI-T3-36`, `MIG-A7-4.1`
- Blocked by: OQ-SHR-02 (System Data Security Risk Level)
- Drivers: C-07 (RESTRICTED, SENSITIVE-HIGH), C-09 (NRIC identifies people, masking by use case), PDPA, encryption at rest, Patient List must send NRIC

## Context
FA 4.4.1 ties required protection to a risk level the Authority has not given. For High or Very High, Table 4-1 requires key management, masking, dataset partitioning and hashing with salt, field-level encryption or tokenisation of identifiers. NRIC is used to identify people and must go to NGEMR in Patient Lists and OSIT feeds. Storage encryption at file-system level is already required.

## Options considered
1. **Layered**: storage encryption baseline, role-based masking at the view layer, tokens for patient references inside service stores, and field-level encryption of identifiers where the risk level requires it.
2. **Tokenise identifiers at ingest everywhere**, with a token vault.
3. **Storage encryption only.**

## Trade-off analysis
| Criterion (weight) | 1 Layered | 2 Tokenise everywhere | 3 Storage only |
|---|---|---|---|
| Fit to an unknown risk level (High) | + (scales up) | ++ | -- |
| Functionality (joins, search by NRIC) (Medium) | ++ | - | ++ |
| Effort (Medium) | + | -- | ++ |
| Impact of a breach (High) | + | ++ | - |

## Decision
Option 1 as the default design, with **service stores holding `patient_ref` tokens, not NRIC**. The national ID is held only in the Datastore identity record, Patient List entries and interface payloads that need it, encrypted at field level if the risk level so requires. Logs never contain identifiers. Escalate to option 2 if the Authority sets High or Very High.

## Consequences
- Positive: smaller exposure in most stores; a clear upgrade path.
- Negative: token mapping logic and possible performance cost on joins by identity.
- Risk: late risk-level decision forces rework. Mitigation: isolate identifier handling in one library and one identity service.

## Revisit trigger
The Authority states the risk level, or a security review rejects tokens as sufficient.

## Evidence needed
Risk level (OQ-SHR-02), performance test of encrypted identifier lookups.

## Links
`06-data-models.md` common rules, `01-drivers.md` C-07 and C-09.
