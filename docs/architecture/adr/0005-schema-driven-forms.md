# ADR-0005: Define MSI forms as versioned metadata with locked fields

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Architecture lead, Product owner, Authority (scope)
- Source requirements: `MSI-T3-11`, `MSI-T3-12`, `MSI-ST-6` to `MSI-ST-12`, Q97, Q124, Q222
- Blocked by: OQ-MSI-11 (customisation scope, who customises, approval gates)
- Drivers: QAS-10 (change a field without backend code), protect CDS and NGEMR-bound fields, non-tech-savvy administrators (Q222)

## Context
Forms (for example FFI) must be customisable without backend code changes, within Authority standards (structured outcomes, free-text notes). Administrators can reorder, resize, hide non-mandatory fields, change attributes, add elements and preview, and the system must keep CDS logic intact. Scope beyond this is undefined.

## Options considered
1. **Schema-driven forms**: versioned form metadata plus a generic renderer and validator, with locked fields.
2. **Full low-code form builder.**
3. **Code-defined forms** with configuration overrides.

## Trade-off analysis
| Criterion (weight) | 1 Schema-driven | 2 Low-code builder | 3 Code and overrides |
|---|---|---|---|
| Change without backend code (High) | ++ | ++ | -- |
| Guardrails for CDS and NGEMR fields (High) | ++ | - | ++ |
| Effort and size (Medium) | 0 | -- | + |
| Admin usability (Medium) | + | ++ | - |
| Testability (Medium) | + | - | ++ |

## Decision
Option 1. Store `FORM_VERSION` and `FORM_FIELD` metadata, publish immutable versions, link every record to the version used, mark CDS and NGEMR-bound fields **locked**, validate on the server from the same schema, and provide change log and preview.

## Consequences
- Positive: new fields and layouts without release; clear separation of locked and editable fields.
- Negative: a renderer and validation engine to build and test; reporting across versions needs care.
- Risk: scope creeps toward a low-code builder. Mitigation: define the supported operations (the seven stories) and refuse others until a signed change.
- Follow-up: record migration approach when a form version changes.

## Revisit trigger
Phase 1 workshops require arbitrary new workflows or logic in forms (move toward option 2), or administrators rarely change forms (simplify to option 3).

## Evidence needed
Workshop outcome on who customises and approval gates (OQ-MSI-11), a prototype of renderer plus locked fields.

## Links
`06-data-models.md` E1, `03-architecture.md` 3.2.
