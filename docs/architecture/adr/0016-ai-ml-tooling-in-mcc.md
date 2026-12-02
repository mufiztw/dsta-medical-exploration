# ADR-0016: Use in-MCC models with guardrails, and keep AI optional

- Status: proposed (blocked)
- Date: 2026-12-02
- Deciders: Architecture lead, Security lead, Authority
- Source requirements: `SHR-C-11.1` to `11.3`, `ANA-A4-1.1`, `ANA-A4-3.2`, Q18, Q31, Q53, Q55, Q64 to Q67, Q159, Q212, tender brief slide 37
- Blocked by: use cases not identified (OQ-ANA-01); whitelist details (OQ-SHR-05)
- Drivers: C-08 (Sensitive-High stays in Singapore; LLMs for RESTRICTED hosted locally), system must remain supportable without AI (`SHR-C-11.2`), guardrails and observability required

## Context
The RFQ asks us to incorporate AI where applicable, keep the system supportable without it, and propose guardrails. Claude models on AWS Bedrock are available in MCC (Q65). Tools outside the MCC stack need approval at our cost; our own cloud may process only OFFICIAL (CLOSED) content (Q55, Q67). The sizing has no AI model objects, yet agentic AI and AI-assisted self-service are in scope.

## Options considered
1. **Models in MCC through Bedrock**, with guardrails, for product features where use cases are signed off, and for delivery tasks within the data limits.
2. **Self-hosted open-weight model inside MCC.**
3. **No AI beyond rules and BI.**

## Trade-off analysis
| Criterion (weight) | 1 Bedrock in MCC | 2 Self-hosted in MCC | 3 No AI |
|---|---|---|---|
| Residency and security (High) | ++ | ++ | ++ |
| Delivery effort (Medium) | + | -- | ++ |
| User value (Medium) | + | + | - |
| Approval and whitelist risk (High) | + (stated available) | - | ++ |
| Governance burden (Medium) | - | -- | ++ |

## Decision
Option 1 for signed-off use cases; **option 3 until then**. Guardrails: identifier redaction before prompts, prompt and response logging with trace ids (no personal data in logs), human in the loop for any recommendation, rate and cost limits, evaluation sets, kill switch, and every AI feature degrades to a non-AI path. AI-assisted development uses in-MCC models, and external tools only on OFFICIAL (CLOSED) material.

## Consequences
- Positive: meets residency; optional features cannot become single points of failure.
- Negative: governance work and cost tracking; a separate line item allowed for AI tools (Q18).
- Risk: unsized AI effort. Mitigation: add to the risk register and size per use case.

## Revisit trigger
A signed-off use case needs a model Bedrock cannot serve, or the Authority extends or restricts the whitelist.

## Evidence needed
Use-case list, Appendix A5 whitelist, a guardrail test plan.

## Links
`03-architecture.md` 2.4, `08-risks.md`, skill `microservice-resilience-performance`.
