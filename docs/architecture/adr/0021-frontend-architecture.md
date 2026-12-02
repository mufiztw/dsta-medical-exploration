# ADR-0021: Use a module-federation shell for micro-frontends

- Status: proposed
- Date: 2026-12-02
- Deciders: Front-end lead, Architecture lead
- Source requirements: `SHR-C-4.3-2`, `SHR-C-4.3-3`, Q39, Q43, Q70, Q72, Q78, Q216 to Q221, `MSI-ST-1`, `LWBS-ST-1`
- Blocked by: none (needs a spike on HP Sure Click behaviour)
- Drivers: C-01 (micro-frontends, SPA, no iframes), C-15 (Edge and HP Sure Click, 1920 x 1080), no external hyperlinks, consistent templates (story 1 in MSI and LWBS)

## Context
The RFQ requires a micro-frontend architecture delivered as a Single Page Application, with no iframes, responsive down to at least 1920 x 1080, running in Microsoft Edge and HP Sure Click Enterprise Secure Browser. External data is consumed through APIs, not UI embedding (Q72). Each system has a common baseline template.

## Options considered
1. **A shell with module-federation micro-frontends**, one per bounded context or module group.
2. **A shell with web-component micro-frontends.**
3. **A single SPA with lazy-loaded modules.**

## Trade-off analysis
| Criterion (weight) | 1 Module federation | 2 Web components | 3 Single SPA |
|---|---|---|---|
| Meets the micro-frontend requirement (High) | ++ | ++ | - |
| Works in HP Sure Click (isolated browser) (High) | 0 (unknown) | + (standards based) | ++ |
| Independent deployment (Medium) | ++ | + | -- |
| Bundle size and performance (Medium) | - | 0 | + |
| Complexity (Medium) | - | 0 | ++ |

## Decision
Option 1, subject to a **spike in HP Sure Click** in Phase 1. Shared design tokens and a baseline template package (not shared domain code), versioned contracts between shell and modules, no iframes, tolerant handling of missing optional fields. If the spike fails, fall back to option 2.

## Consequences
- Positive: independent deploys per module group; consistent shell.
- Negative: federation configuration, version skew testing and bundle size management.
- Risk: browser isolation features block federation or WebSocket use for context sync.

## Revisit trigger
Spike failure, or deployment independence is not used in practice (simplify to option 3).

## Evidence needed
HP Sure Click spike (loading remote modules, WebSocket, printing), performance budget results.

## Links
`03-architecture.md` 2.1 and 2.3, skill `microservice-api-integration-contracts`.
