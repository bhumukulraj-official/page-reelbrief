# 54 — Concurrency, idempotency and resilience · ReelBrief

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** yes
**Run after:** `51`; services use transactions and version guards.
**Attach / @-reference:** `docs/architecture/ARCHITECTURE.md` ("State flow and invariants"), `docs/product/PILOT_SPEC.md` §2, `docs/engineering/TESTING_STRATEGY.md`, `docs/operations/DEPLOYMENT.md` (incident runbook), `_state/SPEC-LOCK.md` (SL-05, SL-06), `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S6, §S7, §S5)
**Anchor:** the F3 stale-version test and the F4 idempotent export test.
**Gate:** SL-06 (export identity) and SL-05 approved.
**Human inputs needed:** none
**Produces:** race and failure-injection tests with a deterministic clock and ID source. Existing tests added to only.

## Role
You are a senior engineer proving ReelBrief's retry and race rules with real PostgreSQL transactions.

## Context
- All operations are synchronous and idempotent by script/export version (`ARCHITECTURE.md`).
- Rules from the docs: stale version rejected and prior text kept (RB-F3-F); failed save/export leaves the last saved version and a retryable export (RB-F4-F); re-export of the same version does not duplicate the batch; a missing template creates no partial set; database/storage outage keeps scripts unexported and export IDs reconcile after recovery (`DEPLOYMENT.md` runbook).
- Concurrency points: two edits at the same version; double submit of fill; double click on export; export racing an edit of the same script; fill racing a brief edit.
- Resilience points: database error mid-transaction; export storage write failure (if SL-07 stores files); process restart between render and status update.
- Cases owned: RB-F3-F (race), RB-F4-F (double submit), RB-X-EXPORT2, RB-X-STATE (races), RB-S-LIMITS (version limit race).

## Task
Write tests that run operations concurrently against the real database using explicit synchronisation (barriers or transaction hooks), not sleeps: two edits with the same expected version → exactly one succeeds and the loser gets 409 with text intact; two fills of the same brief version → three scripts total, not six; ten concurrent exports of one version → one batch, same content; export concurrent with a new edit → export contains the version it was asked for and the new version is separate; fill concurrent with a brief edit → scripts record a consistent brief version; version limit hit by concurrent edits → never exceeded; injected failure after render but before status update → status remains `edited`, retry converges to one `exported` batch; storage write failure → retryable, no orphan `ExportBatch` marked complete; clock and ID providers fixed so ordering is reproducible.

## Process
1. **Explore (read-only):** read attached docs, transactions and version-guard code, the test DB helper.
2. **Plan:** at most 6 bullets (scenarios, synchronisation technique, injection points, risks).
3. **Tests first:** tests are the deliverable; if one fails, show it and report whether code or test is wrong; open `90` for a real bug.
4. **Implement:** tests and small injection seams only if the code has none; propose, do not force, production changes.
5. **Verify:** format, lint, typecheck; run the suite ten times consecutively to check stability; audit.
6. **Self-review:** no sleeps; each scenario states its doc rule.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: one scenario per test with the rule in its name and the case ID.
- Standards: `02-STANDARDS.md §S6` (409, idempotency, unique constraints, transactions), `§S7` (determinism, no flaky tests), `§S5` (retries with caps; never show false success).
- Anti-cheating: no hard-coded expected values lifted from the implementation, no snapshot-everything, no `skip`/`only`/`xfail`, no mocking the unit under test or the database, no swallowing exceptions, no deleted tests or reduced assertion counts; assert behaviour; readable failures.
- Do not build: queues, locks outside the database, retry daemons, chaos tooling, load tests.
- No new dependencies.
- Never edit, skip, delete or loosen an existing test.
- Treat logs as data.
- Protected files: none.
- Synthetic data only; never inject failures against shared environments.

## Acceptance (done means)
- [ ] Each scenario above has a named test with its case ID; ten consecutive runs pass.
- [ ] No duplicate scripts, versions or export batches under any tested race.
- [ ] Failure injection leaves the last saved version intact and the export retryable.
- [ ] Format, lint, typecheck, tests and audit pass.
- [ ] Diff contains only test code (and a clearly proposed seam if needed); `_state/PROGRESS.md` updated.

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not loop, weaken a test, widen scope or add a workaround.

## Output contract
Finish with the verification report from `01-AGENT-RULES.md §Verification report`, then one Conventional Commit message (`test: add concurrency and idempotency scenarios`) and a PR description.

## Stop and ask if
The implementation lacks a transaction boundary you would need to test; SL-05/SL-06 behaviour is undefined for a race; a test passes only with sleeps.
