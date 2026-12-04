# 14 — Data model · ReelBrief

**Stage:** Start
**Mode:** Agent  ·  **Fresh chat:** yes
**Run after:** `12`, `13`; scaffold green; disposable test PostgreSQL works.
**Attach / @-reference:** `docs/architecture/ARCHITECTURE.md` (§"Conceptual data model"), `docs/architecture/adr/ADR-002-data.md`, `docs/product/PILOT_SPEC.md` §2, `_state/SPEC-LOCK.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S6, §S3, §S1 logging)
**Anchor:** none yet
**Gate:** RB-02 (field lengths), RB-04 (version limit and history), SL-02 (ORM), SL-03 (template source), SL-04 (brief versions), SL-05 (status ownership), SL-06/SL-07 (export identity and storage). RB-01 supplies template *content* for seeds; use clearly fake placeholder text if RB-01 is still open and say so.
**Human inputs needed:** approved values for field limits and version limit, or approval of SPEC-LOCK assumptions.
**Produces:** schema, reversible migrations, constraint and index definitions, synthetic seed script, database tests. Protected: migrations (new only).

## Role
You are a senior PostgreSQL engineer modelling versioned briefs, templates, scripts and exports for ReelBrief.

## Context
- Entities (`ARCHITECTURE.md`): `Brief(id, businessId, productName, offer, audience, cta, version, createdAt)`, `Template(id, businessId, name, status, currentVersion)`, `TemplateVersion(id, templateId, version, body, placeholders, approvedBy)`, `Script(id, briefId, templateId, templateVersion, status, currentVersion)`, `ScriptVersion(id, scriptId, version, text, editedBy, createdAt)` unique script + version, `ExportBatch(id, scriptVersionId, exportNumber, format, encoding, status, fileKey, createdAt)` unique export ID/number, `AuditEntry(actor, action, resource, timestamp, outcome)`.
- All entities carry stable IDs, business scope and created/updated timestamps. Scripts retain brief version, template version and the exact edited text.
- A script must be reproducible from its recorded brief version and template version, so old brief text must stay recoverable (SL-04).
- Statuses are `briefed`, `filled`, `edited`, `exported` (`PILOT_SPEC.md` "State and action rules").
- Operator ownership is checked on every query, so every table carries `businessId` or reaches it through a foreign key.
- Exact constraints and retention are explicitly deferred until RB-01..RB-06 close (`ARCHITECTURE.md`).
- Do not store script or brief content in `AuditEntry`.

## Task
Create schema and migrations for the seven entities (plus a brief-version row or equivalent per SL-04), with: unique (`scriptId`, `version`); unique export identity per SL-06; foreign keys everywhere; check constraints for status values and, where expressible, the approved length limits; `timestamptz` UTC columns; opaque public IDs; indexes on every foreign key and on scripts-by-brief, versions-by-script and exports-by-script-version; an append-only `AuditEntry` (no update/delete path from the app; add a DB-level guard if the plan names one); a synthetic seed (one operator, one business, three fake templates, one sample brief, plus a second operator and business used only by tests). Migrations are reversible and backward-compatible. Add a database test suite proving every constraint.

## Process
1. **Explore (read-only):** read attached docs, SPEC-LOCK, and the scaffold's DB setup. Note closed versus open decisions.
2. **Plan:** at most 6 bullets (tables, constraints, how brief versions are kept, seed contents, risks). Stop and ask if a gate above is open and no approved assumption exists.
3. **Tests first:** write DB tests from the rules: duplicate script version rejected; duplicate export identity rejected; invalid status rejected; orphan script rejected; over-limit field rejected where a limit is set; audit row cannot be updated by the app role. Run them red.
4. **Implement:** minimal schema and migrations to pass.
5. **Verify:** apply migrations up and down on a disposable database; run format, lint, typecheck, DB tests, audit.
6. **Self-review:** each column traceable to a doc line; drop speculative columns.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: domain names (`scriptVersion`, `exportBatch`), no generic `data` columns, no unused tables.
- Standards: `02-STANDARDS.md §S6` DB invariants and UTC timestamps, `§S1` (parameterised access only, no content in audit), `§S3` (data inventory columns noted for `39`).
- Do not build: tables for users beyond what auth needs (that is `15`), template-management tables beyond `Template`/`TemplateVersion`, payment, file-upload, queue or AI tables.
- No new dependencies beyond the ORM/migration tool in `_state/PLAN.md`.
- Never edit or weaken an existing test; do not modify applied migrations (new ones only).
- Seeds and fixtures: synthetic only, no real campaign claims.
- Protected files: new migration files only. Do not touch other protected files.
- No operator content in logs from the seed script.

## Acceptance (done means)
- [ ] Tests named for the constraint and case ID pass (RB-F2-F no partial set is enforced later in the service, but the schema supports atomic insert; RB-F3-F unique version; RB-F4-F unique export).
- [ ] Migrations apply and roll back on a disposable database.
- [ ] Every foreign key and hot lookup is indexed (verified with a test or `EXPLAIN` note).
- [ ] Seed runs repeatedly without duplicates and contains only synthetic data.
- [ ] Format, lint, typecheck, DB tests and audit pass (commands from `AGENTS.md`).
- [ ] Diff contains only data-model work; `_state/PROGRESS.md` updated.

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not loop, weaken a test, widen scope or add a workaround.

## Output contract
Finish with the verification report from `01-AGENT-RULES.md §Verification report`, then one Conventional Commit message (`feat(db): add versioned brief, script and export schema`) and a PR description.

## Stop and ask if
RB-02/RB-04 values or the SL-02/04/05/06/07 assumptions are not approved; a doc line conflicts with another (for example env-var templates versus `TemplateVersion` rows); a migration would drop data; a need arises to store content in audit or logs.
