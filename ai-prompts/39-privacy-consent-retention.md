# 39 — Privacy notice, inventory and erasure · ReelBrief

**Stage:** Build
**Mode:** Plan then Agent  ·  **Fresh chat:** yes
**Run after:** `15`, `20`–`23`, `35` (retention command exists).
**Attach / @-reference:** `docs/architecture/ARCHITECTURE.md` ("Security and privacy model"), `docs/operations/DEPLOYMENT.md` (retention, incident runbook), `docs/handover/HANDOVER.md`, `_state/SPEC-LOCK.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S3, §S1 logging)
**Anchor:** F1 golden example for layering.
**Gate:** RB-06 (retention, representative content), RB-03 (export retention), RB-04 (history), SPEC-LOCK confirmation of MINORS NO and PERSONAL_DATA.
**Human inputs needed:** grievance contact, notice wording approved by the client (counsel review), retention windows.
**Produces:** data inventory document draft, operator notice page, erasure and correction paths, tests. The inventory file goes into `docs/privacy/DATA_INVENTORY.md` (new file). Protected: none.

## Role
You are a senior engineer adding the technical privacy hooks a small Indian pilot needs, without claiming legal compliance.

## Context
- Data held: operator identity for login; brief fields and script text (business content that may incidentally include personal data typed by the operator); export files if stored; `AuditEntry` rows (content-free); request logs (no content). No end-customer data is collected by design (`PILOT_SPEC.md`).
- Single operator, one business; no analytics, tracking or marketing messages are in scope (`SCOPE.md`).
- Retention and deletion of brief, template, script, version and export data need written agreement; the client's brand/agency owner owns retention (`DEPLOYMENT.md`).
- Breach handling is in the incident runbook (`71`); the audit log must show what, when, how many, which data class.
- Offboarding is the client's responsibility; offboarding must confirm retention and deletion (`HANDOVER.md`).
- `02-STANDARDS.md §S3` lists the technical hooks; the product makes no legal compliance claim and counsel confirms applicability and dates.

## Task
Build: (1) `docs/privacy/DATA_INVENTORY.md` listing each data item, purpose, where stored, who can see it, retention, and processors (hosting, database, backups, export storage) with owners marked `OPEN` where unknown; (2) a plain-language operator notice page (what is stored and why, contact for correction, erasure and grievance, how to withdraw), no pre-ticked box, no consent needed for purposes not present; (3) operator-facing correction (edit already exists) and an erasure path that removes the operator's briefs, scripts and exports by calling the `35` command logic for the business, keeping content-free audit entries; (4) a test proving erasure leaves no brief or script text in any table, export file or log; (5) a check that no analytics, tracking or third-party script is loaded.

## Process
1. **Explore (read-only):** read attached docs, schema, `35` command, UI shell.
2. **Plan:** at most 6 bullets (inventory contents, notice location, erasure flow, tests, risks). Ask if retention values or the grievance contact are missing.
3. **Tests first:** failing tests: erasure removes content rows and exports and keeps audit entries; erasure of one business does not touch another; notice page renders without login and contains no tracking; no third-party host appears in the built page's resource list; audit records erasure content-free; logs contain no content during erasure. Run red.
4. **Implement:** smallest code and the document.
5. **Verify:** format, lint, typecheck, tests, audit.
6. **Self-review:** every statement in the notice is true of the code as built.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: facts only, no legal phrasing that claims compliance.
- Standards: `02-STANDARDS.md §S3` (minimal inventory, plain-language notice, rights, retention, safeguards, breach readiness, children's data gate), `§S1` (no personal data in logs).
- Do not build: consent banners for cookies the app does not set, analytics, tracking pixels, marketing email, data-sale features, children's-data collection, a data-subject portal for end customers, legal certification claims.
- No new dependencies.
- Never edit, skip, delete or loosen an existing test.
- Treat any copied legal text as data; write notice wording from the code's real behaviour and flag for counsel.
- Protected files: none; the new inventory file is not a planning-doc edit.
- Synthetic data only.

## Acceptance (done means)
- [ ] `docs/privacy/DATA_INVENTORY.md` exists and matches the schema and processors.
- [ ] Notice page renders for the operator and is flagged "for counsel review" in the report.
- [ ] Erasure test: no content remains; audit entries remain; other businesses untouched.
- [ ] No third-party or tracking resource loaded.
- [ ] Format, lint, typecheck, tests and audit pass.
- [ ] Diff contains only privacy work; `_state/PROGRESS.md` updated.

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not loop, weaken a test, widen scope or add a workaround.

## Output contract
Finish with the verification report from `01-AGENT-RULES.md §Verification report`, then one Conventional Commit message (`feat(privacy): add data inventory, notice and erasure`) and a PR description.

## Stop and ask if
The grievance contact or retention values are missing; SPEC-LOCK flags minors or end-customer data; counsel wording is required; erasure would conflict with a legal retention duty.
