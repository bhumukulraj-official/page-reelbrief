# PROGRESS · ReelBrief

Build agents update this file at the end of every stage. Status values for prompts: `NOT STARTED`, `IN PROGRESS`, `DONE (commit <sha>)`, `BLOCKED (<reason>)`. For cases: `NOT RUN`, `PASS (<evidence ref>)`, `FAIL (<ref>)`. Never mark `PASS` without a recorded run.

## Prompts

| Prompt | Status |
|---|---|
| 10-discovery-spec-lock | NOT STARTED |
| 11-plan | NOT STARTED |
| 12-scaffold | NOT STARTED |
| 13-ci-guardrails | NOT STARTED |
| 14-data-model | NOT STARTED |
| 15-auth-permissions | NOT STARTED |
| 16-cross-cutting-foundations | NOT STARTED |
| 20-feature-F1 | NOT STARTED |
| 21-feature-F2 | NOT STARTED |
| 22-feature-F3 | NOT STARTED |
| 23-feature-F4 | NOT STARTED |
| 33-files-and-storage | NOT STARTED |
| 35-background-work | NOT STARTED |
| 38-ui-states-and-a11y | NOT STARTED |
| 39-privacy-consent-retention | NOT STARTED |
| 50-unit-test-gap-pass | NOT STARTED |
| 51-integration-tests | NOT STARTED |
| 52-e2e-acceptance | NOT STARTED |
| 53-negative-security-privacy-tests | NOT STARTED |
| 54-concurrency-idempotency-resilience | NOT STARTED |
| 55-test-evidence-register | NOT STARTED |
| 56-accessibility-and-responsive-checks | NOT STARTED |
| 57-performance-smoke | NOT STARTED |
| 60-self-review-and-human-pass | NOT STARTED |
| 61-security-review | NOT STARTED |
| 62-independent-review | NOT STARTED |
| 63-supply-chain-and-license-audit | NOT STARTED |
| 70-deployment-staging | NOT STARTED |
| 71-backup-restore-runbook | NOT STARTED |
| 72-handover-docs | NOT STARTED |
| 73-release-gate-audit | NOT STARTED |
| 90-bugfix, 91-change-request, 92-resume-context, 93-dependency-update | utilities, run on demand |

Skipped (reason in `00-PLAYBOOK.md` §8): 30, 32, 34, 36.

## Acceptance cases

Official IDs are from `docs/engineering/TESTING_STRATEGY.md`. `RB-X-*`, `RB-S-*`, `RB-O-*`, `RB-A-*` are derived labels from its "Template, version and export checks", "Security and operational checks" and from `docs/architecture/ARCHITECTURE.md`.

| Case | Owning prompt(s) | Level | Status |
|---|---|---|---|
| RB-F1-P | 20 | unit, integration, e2e J1 | NOT RUN |
| RB-F1-F | 20 | unit, integration | NOT RUN |
| RB-F2-P | 21 | unit, integration, e2e J1 | NOT RUN |
| RB-F2-F | 21 | unit, integration | NOT RUN |
| RB-F3-P | 22 | unit, integration, e2e J1 | NOT RUN |
| RB-F3-F | 22, 54 | unit, integration | NOT RUN |
| RB-F4-P | 23, 33 | unit, integration, e2e J1 | NOT RUN |
| RB-F4-F | 23, 33, 54 | integration, e2e J3 | NOT RUN |
| RB-X-STATE | 21, 22, 23, 50 | unit | NOT RUN |
| RB-X-INPUT | 20, 21 | unit | NOT RUN |
| RB-X-TPL | 21 | unit, integration | NOT RUN |
| RB-X-EXPORT2 | 23, 54 | integration, e2e J2 | NOT RUN |
| RB-X-NOMODEL | 51, 53, 63 | integration, audit | NOT RUN |
| RB-S-ACCESS | 15, 53 | integration | NOT RUN |
| RB-S-LOGS | 16, 53 | integration | NOT RUN |
| RB-S-LIMITS | 22, 23, 35, 55 | integration | NOT RUN |
| RB-A-AUDIT | 16, 20–23, 53 | integration | NOT RUN |
| RB-O-SMOKE | 70 | staging | NOT RUN |
| RB-O-REPR | 70 | staging | NOT RUN |
| RB-O-RESTORE | 71 | staging | NOT RUN |

## Gates

| Gate | Evidence | Status |
|---|---|---|
| M1 scope feasibility | RB-01, RB-02, RB-05 closed; fixtures approved; access/permissions demonstrated | NOT STARTED |
| M2 reviewable pilot | F1–F4 and failure handling demonstrated on staging | NOT STARTED |
| M3 handover | acceptance tests, repository, deployment instructions, restore evidence, named signatory | NOT STARTED |

## Decisions and deviations

(empty)
