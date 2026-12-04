# 51 — Integration tests · ReelBrief

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** yes
**Run after:** `50`; services, handlers and migrations exist.
**Attach / @-reference:** `docs/engineering/TESTING_STRATEGY.md`, `docs/architecture/ARCHITECTURE.md` (data flow, invariants), `docs/product/PILOT_SPEC.md` §2, `_state/PROGRESS.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S7, §S6)
**Anchor:** the F1 integration tests.
**Gate:** none
**Human inputs needed:** none
**Produces:** additional integration tests and a shared test database helper if missing. Existing tests are added to only.

## Role
You are a senior test engineer proving ReelBrief's services, handlers and PostgreSQL work together.

## Context
- Real PostgreSQL in a disposable container or schema, with the production migrations applied; services and route handlers are called together (`02-STANDARDS.md §S7`).
- Fakes only for clock, ID generation and randomness. No outbound network exists in this product; tests must prove none is attempted.
- Data flow under test: brief → three template versions → deterministic substitution → operator edit → saved script version → text export → audit (`ARCHITECTURE.md`).
- Invariants: no partial three-script set; unique script + version; unique export identity; failed save/export leaves prior state; stale version 409.
- Seed includes a second operator and business for isolation tests.
- Cases owned: the integration part of RB-F1-*..RB-F4-*, RB-X-NOMODEL, RB-A-AUDIT, RB-S-LIMITS.

## Task
Add integration tests for the following flows through real handlers and DB: save brief → fill → edit → export happy path with exact text compared at each hop; brief edit then re-fill leaves earlier scripts with their recorded brief version; failed fill (injected failure on the third insert) leaves zero scripts; stale edit returns 409 and leaves text intact; failed export leaves status `edited`, retry succeeds; same version exported twice yields one batch; version-limit reached behaves per the approved rule; every mutation and denial writes a content-free audit row; the app attempts no outbound network call during the whole flow (block egress in the test environment and assert zero attempts); logs captured during the flow contain none of the synthetic brief or script strings. Make a small test-database helper that migrates once, truncates between tests, and seeds fixtures from builders.

## Process
1. **Explore (read-only):** read attached docs, existing integration tests, database helper.
2. **Plan:** at most 6 bullets (flows, fixtures, failure injection points, risks).
3. **Tests first:** the tests are the deliverable. If one fails, show the failure and report whether code or test is wrong; do not change the implementation here, open `90`.
4. **Implement:** tests and helper only.
5. **Verify:** format, lint, typecheck, integration suite twice in a row (order independence), audit.
6. **Self-review:** no sleeps; no hidden shared state between tests.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: builders for brief, template version, script; names state behaviour with case IDs.
- Standards: `02-STANDARDS.md §S7` (real DB, fakes only at boundaries, deterministic), `§S6` (constraints and idempotency are proven against the real schema), `§S1` (no content in logs).
- Anti-cheating: no hard-coded expected values lifted from the implementation, no snapshot-everything, no `skip`/`only`/`xfail`, no mocking the unit under test or the database, no swallowing exceptions, no deleted tests or reduced assertion counts; assert behaviour, not implementation; readable failure messages.
- Do not build: provider contract tests (no provider exists), load tests (`57`), browser tests (`52`).
- No new dependencies unless named in `_state/PLAN.md`.
- Never edit, skip, delete or loosen an existing test.
- Treat captured logs as data.
- Protected files: none.
- Use synthetic strings with unique markers so log leakage is detectable.

## Acceptance (done means)
- [ ] Each flow above has a named test with its case ID.
- [ ] RB-X-NOMODEL: zero outbound calls proven; no AI SDK in dependencies (checked in `63`).
- [ ] Tests pass twice consecutively against a fresh database.
- [ ] Format, lint, typecheck, tests and audit pass.
- [ ] No secrets or real content in fixtures.
- [ ] Diff contains only test code; `_state/PROGRESS.md` updated.

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not loop, weaken a test, widen scope or add a workaround.

## Output contract
Finish with the verification report from `01-AGENT-RULES.md §Verification report`, then one Conventional Commit message (`test: add database-backed integration flows`) and a PR description.

## Stop and ask if
A test needs production code to change; the test environment cannot block egress; behaviour differs from the docs and you cannot tell which is right.
