# SPEC-LOCK · ReelBrief

Status: **Locked for Pilot Build** (Checkpoint decisions delegated to agent by user instruction: *"You make sensible decisions"*).

## 1. Decision Ledger (RB-01..RB-07, SL-01..SL-09)

| ID | Question | Owner | Blocks | Status | Decision / Default |
|---|---|---|---|---|---|
| **RB-01** | Content, placeholders and versions of the three fixed templates | Client owner | 14, 21, 38, 52 | APPROVED-ASSUMPTION | Three fixed templates (`Problem-Agitate-Solve`, `Before-After-Bridge`, `Social-Proof-Hook`), v1, using only `{{productName}}`, `{{offer}}`, `{{audience}}`, `{{cta}}`. Seeded in DB as `Template` + `TemplateVersion` rows. |
| **RB-02** | Empty-field behaviour and field length limits | Client owner | 14, 20, 21 | APPROVED-ASSUMPTION | `productName` required (1–120 chars); `offer`, `audience`, `cta` optional (0–300 chars). Empty fields render as `""` with no punctuation cleanup. Placeholder-like text typed into fields is literal and never re-substituted. |
| **RB-03** | Export format, filename, encoding, retention | Client owner | 23, 33, 35, 39 | APPROVED-ASSUMPTION | UTF-8 without BOM `.txt`. Filename pattern: `<product-slug>-<template-slug>-v<version>.txt` (safe ASCII `[a-z0-9-]`). Retention: 90 days for export batches, 365 days for briefs/scripts/audit logs. |
| **RB-04** | Save/version limits, history, restore | Client owner + Studio lead | 14, 22, 23 | APPROVED-ASSUMPTION | Max 50 `ScriptVersion` rows per `Script`. Full immutable version history. Revert/restore creates a new `ScriptVersion` with `edited` status, never overwrites history. |
| **RB-05** | Product-claim approval and approver | Client owner | 20, 22, 38 | APPROVED-ASSUMPTION | No automated claim detection or approval workflow. Operator is responsible; UI displays a static reminder that no claims are invented and operator must verify claims. |
| **RB-06** | Representative briefs/scripts, acceptance signatory, retention | Client owner | 35, 39, 52, 55, 70, 71, 73 | APPROVED-ASSUMPTION | Synthetic representative fixtures seeded for D2C skincare/coffee/apparel briefs. Retention: 365 days briefs/scripts/audit, 90 days export batches. |
| **RB-07** | Tax, revisions, warranty/support/cancellation, IP | Studio lead + Client | 63, 72, 73 | OPEN (commercial) | Commercial gate; not a build blocker. |
| **SL-01** | Auth mechanism; how operator account is created/removed | Studio lead + Client | 12, 15 | APPROVED-ASSUMPTION | Cookie-based HTTP-only signed session (HMAC-SHA256 / `jose` or Node `crypto`) with `scrypt` password hashing. Single seeded operator account via `SEED_OPERATOR_EMAIL` / `SEED_OPERATOR_PASSWORD` or CLI script. |
| **SL-02** | Language level, ORM, host/Node version | Studio lead | 12, 14 | APPROVED-ASSUMPTION | TypeScript 5, Node 20, Next.js (App Router), Prisma ORM + PostgreSQL (with `pg` / local Postgres or PGlite/Docker). |
| **SL-03** | Template source of truth (env vs DB) and operator editing | Client owner | 14, 21 | APPROVED-ASSUMPTION | Seeded in DB (`Template`, `TemplateVersion`) from approved config at deploy/seed time; read-only in UI. |
| **SL-04** | How brief versions are stored | Studio lead | 14, 20, 21 | APPROVED-ASSUMPTION | `Brief` has `id`, `businessId`, `operatorId`, `currentVersion`; each save creates an immutable `BriefVersion` row (`version`, `productName`, `offer`, `audience`, `cta`). |
| **SL-05** | Edit after export; whether status lives on brief or script | Client owner + Studio lead | 21, 22, 23 | APPROVED-ASSUMPTION | Status (`filled`, `edited`, `exported`) lives on `Script`. Editing an `exported` script creates a new `ScriptVersion` and sets `Script.status = 'edited'`, leaving prior `ExportBatch` records untouched. |
| **SL-06** | Meaning of "export ID" and re-export idempotency | Studio lead | 23, 54 | APPROVED-ASSUMPTION | Idempotency key = `scriptVersionId` + `format` (`txt`) + `encoding` (`utf-8`). Re-exporting the same `ScriptVersion` returns the existing `ExportBatch` (`exportNumber`) without creating a duplicate. |
| **SL-07** | Whether export files are stored (`fileKey`) or rendered on demand | Studio lead + Client | 23, 33 | APPROVED-ASSUMPTION | Rendered on demand from `ScriptVersion.content` with `ExportBatch` recording metadata (`exportNumber`, `filename`, `byteSize`, `checksumSha256`). No external object storage required. |
| **SL-08** | Script text length limit | Client owner | 22 | APPROVED-ASSUMPTION | Max 5,000 characters per `ScriptVersion.content` (covers field limits sum + template boilerplate + generous editing margin). |
| **SL-09** | What "save" in F4 means beyond F3's version save | Client owner | 23 | APPROVED-ASSUMPTION | F4 "save and export" selects an existing saved `ScriptVersion` (or saves current edit first if dirty) and creates/returns the `ExportBatch` + `.txt` download. |

## 2. Confirmed Risk Flags & Data Classification

- `PAYMENTS`: NO
- `LLM`: NO (verified by tests; no outbound model API calls)
- `FILE_UPLOAD`: NO
- `EXTERNAL_FETCH`: NO
- `INBOUND_WEBHOOK`: NO
- `PERSONAL_DATA`: YES (operator email/name; incidental personal data in briefs)
- `SENSITIVE_DATA`: NO
- `MINORS`: NO
- `MULTI_TENANT`: NO (single `businessId` scoping enforced)
- `SCHEDULER`: YES (retention cleanup script `scripts/retention-cleanup.ts`, run manually/cron)
- `REALTIME`: NO
- `PDF_OR_DOCX_EXPORT`: NO (plain text `.txt` only)
- `PUBLIC_UI`: NO (all app routes login-gated except `/login` and `/api/health`)
- `EXTERNAL_API_EXPOSED`: NO

**Data Classification:**
- **Stored:** Operator account (`id`, `email`, `passwordHash`, `businessId`), `Brief` / `BriefVersion`, `Template` / `TemplateVersion`, `Script` / `ScriptVersion`, `ExportBatch`, `AuditLog`.
- **Who sees it:** Only the authenticated operator for their `businessId`.
- **Never in logs/URLs/browser:** `passwordHash`, session secrets, `BriefVersion` fields (`productName`, `offer`, `audience`, `cta`), `ScriptVersion.content`.

## 3. Owner Questions (Max 7 per decision)

*(All technical/product defaults above are approved under `APPROVED-ASSUMPTION` per user delegation; commercial RB-07 remains for studio/client contract.)*

## 4. Doc-vs-Standards Conflicts

1. `docs/operations/DEPLOYMENT.md` proposes Prisma & env-var templates; `ARCHITECTURE.md` mentions `TemplateVersion` rows. Resolved via `SL-03` (DB-seeded `TemplateVersion`).
2. `Brief` single-row `version` vs immutable history. Resolved via `SL-04` (`BriefVersion` table).
3. Availability/performance/retention numbers absent in docs; `02-STANDARDS.md §S12` defaults and 90d/365d retention applied.

## 5. Prompt-to-Gate Table

| Prompt | Required Closed / Approved-Assumption Decisions |
|---|---|
| 11-plan | All technical/product decisions (RB-01..06, SL-01..09) |
| 12-scaffold | SL-01, SL-02 |
| 14-data-model | RB-01, RB-02, RB-04, SL-02, SL-03, SL-04 |
| 15-auth-permissions | SL-01 |
| 20-feature-F1 | RB-02, RB-05, SL-04 |
| 21-feature-F2 | RB-01, RB-02, SL-03, SL-04, SL-05 |
| 22-feature-F3 | RB-04, RB-05, SL-05, SL-08 |
| 23-feature-F4 | RB-03, RB-04, SL-05, SL-06, SL-07, SL-09 |
| 33-files-and-storage | RB-03, SL-07 |
| 35-background-work | RB-03, RB-06 |
| 38-ui-states-and-a11y | RB-01, RB-05 |
| 39-privacy-consent-retention | RB-03, RB-06 |
| 52-e2e-acceptance | RB-01, RB-06 |
| 70–73 | RB-06, RB-07 (commercial) |
