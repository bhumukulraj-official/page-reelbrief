# 35 — Retention and cleanup tasks (no queue) · ReelBrief

**Stage:** Build
**Mode:** Plan then Agent  ·  **Fresh chat:** yes
**Run after:** `23`, `33`; `39` data inventory is drafted or SPEC-LOCK retention values are approved.
**Attach / @-reference:** `docs/operations/DEPLOYMENT.md` (§Backups, retention and recovery ownership; env `SCRIPT_HISTORY_RETENTION`, `EXPORT_RETENTION_DAYS`, `BACKUP_RETENTION_DAYS`), `docs/engineering/TESTING_STRATEGY.md` (retention and version limits are verified), `docs/architecture/ARCHITECTURE.md` ("All operations are synchronous"), `_state/SPEC-LOCK.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S3 retention, §S5 admin tasks, §S1 logging)
**Anchor:** the F1 golden example for layering; `23` for the export model.
**Gate:** RB-03 (export retention), RB-04 (history limits), RB-06 (retention owner and values). SCHEDULER risk is OPEN: no doc says how retention runs.
**Human inputs needed:** approved retention windows; the host's scheduler option (cron, managed job) chosen by the client, or approval to run the script manually.
**Produces:** a one-off retention/cleanup command with dry-run, tests, runbook text for `71`. No queue, no worker process, no new endpoint. Protected: package scripts (adding one `retention` script; list it).

## Role
You are a senior engineer adding the smallest safe mechanism that enforces ReelBrief's approved retention.

## Context
- All operations are synchronous; there is no worker, queue or scheduler in the docs (`ARCHITECTURE.md`, `ADR-001`). Admin tasks are one-off scripts, not hidden endpoints (`02-STANDARDS.md §S5`).
- Retention names in the docs: `SCRIPT_HISTORY_RETENTION`, `EXPORT_RETENTION_DAYS`, `BACKUP_RETENTION_DAYS`. Values are owner decisions (RB-03, RB-04, RB-06). Backups: daily encrypted copies, seven daily, proposed.
- Deleting brief, template, script, version or export data needs written agreement (`DEPLOYMENT.md`).
- Audit entries are content-free and may outlive content (S3 logging retention).
- Version limits and retention are verified, not assumed (`TESTING_STRATEGY.md`): case RB-S-LIMITS.
- Erasure removes content; the exported file must go with its `ExportBatch` content.

## Task
Add `retention` as a single command (plus a dry-run flag that is the default) that: deletes stored export files older than `EXPORT_RETENTION_DAYS`; prunes `ScriptVersion` history beyond the approved limit only per the approved rule (never the current version, never a version referenced by a retained `ExportBatch` unless the owner approved it); removes content-bearing rows for an erasure request given a business ID; writes content-free audit entries and a count-only report; is idempotent; runs in a transaction per batch with a bounded batch size; refuses to run on production unless an explicit confirm flag and env value are set. Document how the client schedules it (host cron or manual) without adding a scheduler dependency.

## Process
1. **Explore (read-only):** read attached docs, schema, export storage from `33`.
2. **Plan:** at most 6 bullets (rules, batching, safety flags, tests). Stop if retention values are not approved.
3. **Tests first:** failing tests: dry-run changes nothing and reports counts; expired export removed and unexpired kept; current script version never pruned; referenced version protected; run twice gives the same state; erasure removes content and keeps audit rows; production guard refuses without confirm; no brief or script text in the report or logs; fake clock drives age. Run red.
4. **Implement:** smallest command and queries.
5. **Verify:** format, lint, typecheck, unit, integration, audit.
6. **Self-review:** no scheduler, queue, or endpoint added.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: one command file, plain SQL via the ORM, no framework for jobs.
- Standards: `02-STANDARDS.md §S3` (retention schedule owner-approved; erasure keeps content-free audit), `§S5` (one-off scripts, no hidden endpoints), `§S1` (no content in logs, parameterised queries).
- Do not build: a queue, worker, cron library, HTTP trigger, automatic deletion on production by default, backup tooling (that is `71`), analytics.
- No new dependencies.
- Never edit, skip, delete or loosen an existing test.
- Never run this against production data or any non-test database from the agent session.
- Protected files: `package.json` scripts (add the one script only).
- Report counts only.

## Acceptance (done means)
- [ ] RB-S-LIMITS: retention and version-limit behaviours proved by tests with a fake clock.
- [ ] Dry-run default, production guard and idempotency tests pass.
- [ ] RB-A-AUDIT: cleanup writes content-free audit entries.
- [ ] Format, lint, typecheck, tests and audit pass.
- [ ] Diff contains only retention work; `_state/PROGRESS.md` updated; runbook notes handed to `71`.

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not loop, weaken a test, widen scope or add a workaround.

## Output contract
Finish with the verification report from `01-AGENT-RULES.md §Verification report`, then one Conventional Commit message (`feat(ops): add dry-run retention cleanup command`) and a PR description.

## Stop and ask if
Retention values or the owner are not approved; the owner wants a scheduler or worker service; deletion would remove data referenced by an export; any run would touch production.
