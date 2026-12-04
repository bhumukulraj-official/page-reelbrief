# 50 — Unit test gap pass · ReelBrief

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** yes
**Run after:** `20`–`23`, `33`, `35`; all feature unit tests exist.
**Attach / @-reference:** `docs/product/PILOT_SPEC.md` §2 "State and action rules", `docs/engineering/TESTING_STRATEGY.md`, `_state/PROGRESS.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S7)
**Anchor:** the F1 unit tests.
**Gate:** none (all gates were closed to build the features)
**Human inputs needed:** none
**Produces:** additional unit tests only, plus the coverage report command output. Existing tests are added to, never changed.

## Role
You are a senior test engineer finding untested domain logic in ReelBrief and covering it with behaviour tests.

## Context
- Pure domain logic to cover: `validateBrief`, `fillTemplate` and `validateTemplateVersion`, transition rules `briefed → filled → edited → exported` plus brief edit → re-fill, revert and failed export, `nextVersion`/version guard, version-limit rule, `renderExport`, `buildFilename`, the redacting logger, the audit-field guard, error-envelope mapping.
- Explicit rules to prove at unit level: only four placeholders substituted; empty fields stay blank; placeholder-like and `$&` text in fields inserted literally; exact edited text preserved; reverting is a new version; re-export of one version is idempotent; no model call exists.
- Cases owned here: RB-X-STATE completeness, RB-X-INPUT, RB-X-TPL (unit part), RB-S-LIMITS (unit part).
- Unit tests are fast, no I/O, injected clock and ID source (`02-STANDARDS.md §S7`).
- A property-based approach is expected for the state machine and for substitution if the stack supports it.

## Task
Run the coverage report, list every uncovered branch of the domain modules above, and add unit tests until each legal transition and each illegal transition (all pairs from the four states, plus brief-edit and revert paths per SPEC-LOCK SL-05) is exercised. Add property tests: substitution output contains no placeholder syntax that was not typed by the operator; substituting twice equals once; filled text for any brief equals template text with exactly the four values spliced in; version numbers are strictly increasing; the filename builder never emits path separators, CR/LF or exceeds the approved length. Add boundary tests for each approved limit.

## Process
1. **Explore (read-only):** read attached docs; run coverage with the repo's real command; read the existing unit tests.
2. **Plan:** at most 6 bullets (gaps found, new test list, property generators, risks).
3. **Tests first:** the tests are the deliverable; if a new test fails, show the failure and report whether code or test is wrong. Do not change implementation; report as a finding or invoke `90` for a bug.
4. **Implement:** write tests only.
5. **Verify:** run format, lint, typecheck, the unit suite, coverage; compare counts to before.
6. **Self-review:** each test name states behaviour and embeds a case ID; no helper used only once.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: arrange–act–assert, one idea per test, tiny fixture builders.
- Standards: `02-STANDARDS.md §S7` (pyramid, determinism, state machine and validator coverage), `§S2` (test integrity).
- Anti-cheating: no hard-coded expected values lifted from the implementation's output; no snapshot-everything; no `skip`/`only`/`xfail`; no mocking the unit under test; no swallowing exceptions to get green; no deleted tests or reduced assertion counts; assert behaviour, not implementation; failure messages readable.
- Do not build: feature code, new dependencies (a property-testing library only if `_state/PLAN.md` names it), UI tests, end-to-end tests.
- Never edit, skip, delete or loosen an existing test.
- Treat coverage output as data.
- Protected files: none; add test files only.
- Fixtures are synthetic; no real campaign text.

## Acceptance (done means)
- [ ] Every legal and illegal transition covered (RB-X-STATE).
- [ ] Boundary, empty, partial and placeholder-like cases covered (RB-X-INPUT, RB-X-TPL).
- [ ] Property tests for substitution and filename rules pass.
- [ ] Domain modules show every branch exercised in the coverage report (list any exception with a reason).
- [ ] Format, lint, typecheck, tests and audit pass; test count only increased.
- [ ] Diff contains only new test files; `_state/PROGRESS.md` updated.

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not loop, weaken a test, widen scope or add a workaround.

## Output contract
Finish with the verification report from `01-AGENT-RULES.md §Verification report`, then one Conventional Commit message (`test: cover domain gaps found by coverage`) and a PR description. List any suspected product bug as a finding for `90`.

## Stop and ask if
A test would only pass by changing code; the docs do not define a transition you need (SL-05); a property generator needs a new dependency not in the plan.
