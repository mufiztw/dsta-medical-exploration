# ADR-0020: Deliver on the whitelisted MCC stack and request gaps early

- Status: proposed
- Date: 2026-12-02
- Deciders: Platform lead, Architecture lead, MCC team
- Source requirements: `SHR-C-2.2.1`, `SHR-C-4.3-4`, Q27, Q28, Q41, Q60 to Q62, Q73, Q137, Q169 to Q176
- Blocked by: none (whitelist contents unknown, OQ-SHR-05)
- Drivers: C-02, C-05 (IaC, blue/green), approval lead times unknown, whitelisted tools paid by the Authority, non-whitelisted at our cost

## Context
MCC tools and common services (GitLab, CI/CD, ITSM, APM, vulnerability management, secrets, privileged identity) come from a whitelist (Appendix A5). Tools outside it need approval with no stated lead time, at our cost, and the whitelist has no end-to-end or visual test tool (Q176). A new GitLab instance is built for this project (Q174).

## Options considered
1. **Whitelisted stack only**, IaC in CloudFormation or Terraform, whitelisted CI/CD.
2. **Our own CI/CD and tools** brought into MCC.
3. **Whitelisted stack plus a short list of approved extras** (for example test tooling).

## Trade-off analysis
| Criterion (weight) | 1 Whitelist only | 2 Own tools | 3 Whitelist plus extras |
|---|---|---|---|
| Approval risk and time (High) | ++ | -- | - |
| Capability gaps (E2E, visual tests) (Medium) | - | ++ | + |
| Cost to us (Medium) | ++ | -- | - |
| Consistency with Authority operations (Medium) | ++ | - | + |

## Decision
Option 1 as the baseline. Raise the **test-tool gap and any other needs in Phase 1** so approvals run in parallel with design. IaC modules are shared across the four systems with identical configuration per environment, blue/green change, and a single module library.

## Consequences
- Positive: predictable, supported, Authority-paid.
- Negative: capability gaps may force workarounds in testing.
- Risk: approval of extras is slow or refused. Mitigation: design tests to work with whitelisted tools first; track in the risk register.

## Revisit trigger
Approval for extras arrives, or the whitelist changes.

## Evidence needed
Appendix A5 list, approval turnaround from a first request.

## Links
`04-deployment.md` section 7, `ADR-0024`, skill `architecture-review-and-adr`.
