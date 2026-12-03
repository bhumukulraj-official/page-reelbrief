# Deployment, integrations and operations — ReelBrief

Status: **proposed runbook, not a record of an existing deployment**. No source repository, host, database, export storage or production URL exists yet. Runtime: one Next.js full-stack application with server-side template/substitution/version/export modules and PostgreSQL. Exact commands and variable names below are proposed and must be pinned to the implementation at M1.

## Client-owned prerequisites

- One Node.js-supported host/managed Next.js environment with HTTPS, one PostgreSQL database and private text-export storage if used.
- Client brand/agency owner supplies final content/placeholders/versions for the three fixed templates (RB-01), empty-field behavior and field length limits (RB-02), text export format/filename/encoding/retention (RB-03), save/version limits/history/restore behavior (RB-04), product-claim approval and approver (RB-05), representative briefs/scripts, acceptance signatory and retention.
- No language, speech, vision, image or publishing provider account is required. The client pays hosting/storage directly.

## Provider-specific readiness

There is no live outside provider. Before activation, verify the three fixed template versions, deterministic substitution, empty-field behavior, script editing/version history, product-claim approval and plain-text export with synthetic briefs. Confirm no AI generation, media rendering or social publishing occurs. Any future language/media/publishing integration needs a new ADR, integration contract and scope/price decision.

## Environment separation

Use separate synthetic development, staging and production operators, databases and export prefixes. Proposed configuration names (final names are implementation-defined and must appear in a redacted `.env.example`):

- `APP_ORIGIN`, `DATABASE_URL`, `SESSION_SECRET` — application origin, PostgreSQL and operator session.
- `TEMPLATE_SET_VERSION`, `TEMPLATE_1_CONTENT`, `TEMPLATE_2_CONTENT`, `TEMPLATE_3_CONTENT` — approved fixed templates/placeholders.
- `BRIEF_FIELD_LIMITS`, `EMPTY_FIELD_POLICY`, `PRODUCT_CLAIM_APPROVAL_REQUIRED=true` — intake/claim controls.
- `SCRIPT_VERSION_LIMIT`, `SCRIPT_HISTORY_RETENTION`, `SCRIPT_RESTORE_RULE` — editing/version behavior.
- `EXPORT_FORMAT=text`, `EXPORT_FILENAME_PATTERN`, `EXPORT_ENCODING`, `EXPORT_STORAGE_DIR` or `EXPORT_BUCKET`, `EXPORT_RETENTION_DAYS`, `BACKUP_RETENTION_DAYS`, `LOG_LEVEL` — private export, retention and sanitized logging.

Never commit real campaign claims, scripts, credentials or session secrets. Use synthetic briefs until production retention/access is approved.

## Proposed commands and deployment sequence

1. Pin Node.js and dependencies in the lockfile. Install with `npm ci`, run checks with `npm test` and build with `npm run build`.
2. Provision PostgreSQL and private export storage if used. Back up before migration, then apply the controlled migration (proposed `npx prisma migrate deploy`). Restrict network, database and storage access.
3. Deploy staging with `npm run start` behind HTTPS. Run F1–F4 smoke and failure cases: empty/over-limit fields, unapproved product claim, template/version conflict and failed export.
4. Verify the four-field brief, three fixed templates, deterministic substitution, editing/save/version/restore and plain-text export filename/encoding. Confirm no language/speech/vision/image/publishing call and no unapproved product claim is exported.
5. Deploy production only after client approval. Record version, migration, template/script/export versions and smoke result. Keep the previous release for rollback; schema rollback may require a forward fix or restore.

## Backups, retention and recovery ownership

The client brand/agency owner owns brief/script/template/export retention and the client technical contact owns database backups. Proposed baseline until RB-06 closes: daily encrypted PostgreSQL and private-export backups with seven daily copies, stored separately from production credentials. Restore at least one isolated sample before M3 and after material schema changes. Brief/template/script/version/export retention and deletion require written agreement. Recovery point/time and acceptable data loss are not sold as an SLA.

## Monitoring and cost control

Observe template/substitution errors, version conflicts, unapproved claim attempts, export failures, database health and backup age. Alert through one client-approved channel without brief/script/claim payloads or secrets. No external per-script provider cost exists; hosting/storage spend remains under the client-approved cap.

## Minimal incident runbook

- **Incorrect template/claim/export:** stop export/publishing, preserve template/script/version evidence, obtain brand/agency correction and identify affected scripts; never present output as AI-generated or approved without evidence.
- **Brief/script exposure:** revoke affected sessions/exports, stop public sharing, preserve sanitized evidence and notify the brand/agency owner under the approved response process.
- **Bad deploy/migration:** stop writes, compare version/migration, roll back only if schema-compatible; otherwise forward-fix or restore with approval.
- **Database/storage outage:** keep scripts unexported, preserve retryable state and reconcile export IDs after recovery.

Support contact, production URL, actual commands, health path, observability destination and recovery test results are required at handover and currently **not supplied**.
