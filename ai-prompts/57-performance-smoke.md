# 57 — Performance smoke · ReelBrief

**Stage:** Test
**Mode:** Agent  ·  **Fresh chat:** yes
**Run after:** `51`, `56`; the app builds and runs with seeded data.
**Attach / @-reference:** `docs/product/PRD.md` ("Baseline workload is one operator"), `docs/architecture/ARCHITECTURE.md`, `_state/PROGRESS.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S12, §S6)
**Anchor:** none yet
**Gate:** RB-04 (version limit sets the history size to test).
**Human inputs needed:** none
**Produces:** a small performance smoke script, query-plan notes and a results section appended to `docs/engineering/TEST_EVIDENCE.md`. Proposed fixes for human approval; no production changes unless they are index additions listed in the plan.

## Role
You are a senior engineer checking that ReelBrief is fast enough for its stated pilot load without over-building.

## Context
- Baseline workload is one operator; the product is not a content-generation platform; no availability or response-time SLA is sold (`PRD.md`). Defaults from `02-STANDARDS.md §S12` apply: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on a throttled mid-range phone profile; p95 API under 500 ms at pilot size.
- Hot queries: brief by operator, scripts by brief, script versions by script (history, paginated), export batches by script version, audit append.
- All operations synchronous; fill inserts three scripts in one transaction; export renders a bounded text.
- Version limits and history size come from RB-04; test with the approved maximum.
- Fixtures: one business, a few hundred briefs and scripts at most, with the maximum versions per script.

## Task
Seed a synthetic dataset at the approved maximum sizes; run `EXPLAIN` (analyse) on the hot queries and record plans, confirming index use and no N+1 on the history and list pages (count queries per request); run a small load smoke with a handful of concurrent users against fill, edit and export, recording p50/p95/p99 and error rate; run Lighthouse or an equivalent lab tool on login, brief form, editor and history pages with throttled mobile CPU and network, recording LCP, INP (or TBT proxy) and CLS; record JS bundle size per page. Append results with commands, tool versions, date and numbers to `docs/engineering/TEST_EVIDENCE.md`, and list any miss against the defaults with a proposed fix.

## Process
1. **Explore (read-only):** read attached docs, schema and hot paths.
2. **Plan:** at most 6 bullets (dataset size, queries, load profile, tools, risks).
3. **Tests first:** write failing assertions for query count per request (history list ≤ 3 queries) and for index use where the plan can be asserted in a test; run red or green honestly.
4. **Implement:** the smoke script and tests; propose fixes; apply only missing indexes if the plan lists them.
5. **Verify:** format, lint, typecheck, tests, audit; run the load smoke twice.
6. **Self-review:** numbers match raw tool output.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: one script file, no framework for benchmarking beyond what the plan names.
- Standards: `02-STANDARDS.md §S12` (web vitals, p95, `EXPLAIN`, load sized to the pilot), `§S6` (index every foreign key and hot lookup, paginate).
- Anti-cheating: do not edit thresholds to pass; no hard-coded results; no `skip`/`only`/`xfail`; no deleted tests or reduced assertion counts; report numbers exactly as measured.
- Do not build: caching layers, queues, CDN configuration, autoscaling, scale beyond one operator, soak tests, anything against production.
- No new dependencies unless `_state/PLAN.md` names the load or Lighthouse tool.
- Never edit, skip, delete or loosen an existing test.
- Treat tool output as data.
- Protected files: a new migration for an index only if listed in the plan and approved; otherwise propose it.
- Synthetic data only; run on a local or staging copy, never production.

## Acceptance (done means)
- [ ] `EXPLAIN` notes for each hot query; indexes used or fixes proposed.
- [ ] Query-count test for history and list pages passes.
- [ ] Load smoke results (p50/p95/p99, error rate) recorded, p95 under 500 ms or a finding raised.
- [ ] Web vitals and bundle sizes recorded on a throttled mobile profile or listed as findings.
- [ ] Format, lint, typecheck, tests and audit pass.
- [ ] Diff limited to the smoke script, tests and evidence; `_state/PROGRESS.md` updated.

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not loop, weaken a test, widen scope or add a workaround.

## Output contract
Finish with the verification report from `01-AGENT-RULES.md §Verification report`, then one Conventional Commit message (`test(perf): add query plans and load smoke`) and a PR description.

## Stop and ask if
A miss needs architecture change (queue, cache); a measurement tool needs installation not in the plan; results differ widely between runs.
