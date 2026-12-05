# PLAN · ReelBrief

## 1. Architecture & Stack
- **Framework:** Next.js 15 (App Router, TypeScript 5, Node 20)
- **Database & ORM:** PostgreSQL + Prisma ORM (with `pg` driver; local SQLite/Postgres or Docker Postgres; let's use PostgreSQL or Prisma with Postgres, and we can check if Postgres is available or install/run Postgres or PGlite).
- **Styling:** Tailwind CSS v4 (or v3) with clean accessible UI components.
- **Testing:** Vitest (unit & integration), Playwright (E2E & a11y).
- **Auth:** Signed HTTP-only cookie (`reelbrief_session`) using Node `crypto` HMAC-SHA256 + `scrypt` password hashing. Single-operator `businessId` scoping.

## 2. Domain Modules (`src/lib/`)
- `src/lib/env.ts` — Zod-validated environment variables (`DATABASE_URL`, `SESSION_SECRET`, `NODE_ENV`).
- `src/lib/logger.ts` — Structured JSON logger with automatic redaction of `password`, `passwordHash`, `secret`, `token`, `content`, `productName`, `offer`, `audience`, `cta`.
- `src/lib/errors.ts` — Standard error envelope (`AppError` with `code`, `message`, `status`, `details`).
- `src/lib/auth.ts` — `hashPassword`, `verifyPassword`, `createSessionCookie`, `getSessionOperator`, `requireOperator`, `requireWorkerActor`.
- `src/lib/audit.ts` — `recordAuditLog` for mutations and denied attempts.
- `src/lib/domain/brief.ts` — F1: `createBrief`, `updateBrief`, `getBrief`, `listBriefs` (immutable `BriefVersion` rows).
- `src/lib/domain/template.ts` — Deterministic `substituteTemplate(templateContent, briefFields)` with zero-claim, empty-string-for-blank, literal-placeholder-safety.
- `src/lib/domain/script.ts` — F2 & F3: `fillTemplatesForBrief`, `editScript` (optimistic locking via `expectedVersion`, max 50 versions, `filled -> edited`), `revertScriptVersion`, `listScriptsForBrief`.
- `src/lib/domain/export.ts` — F4: `exportScriptVersion` (idempotent by `scriptVersionId + format + encoding`, safe filename, UTF-8 without BOM `.txt`, `edited -> exported`).

## 3. API Routes (`src/app/api/`)
- `GET /api/health` — DB connectivity check, returns `{ ok: true, db: "ok" }`.
- `POST /api/auth/login` & `POST /api/auth/logout` & `GET /api/auth/me`
- `GET /api/briefs` & `POST /api/briefs`
- `GET /api/briefs/[id]` & `PUT /api/briefs/[id]`
- `POST /api/briefs/[id]/fill` — F2: fills all 3 active templates atomically.
- `GET /api/scripts/[id]` & `PUT /api/scripts/[id]` — F3: edit script with `expectedVersion`.
- `POST /api/scripts/[id]/revert` — F3: revert to prior `ScriptVersion`.
- `POST /api/scripts/[id]/export` — F4: idempotent export batch creation.
- `GET /api/exports/[id]/download` — F4: streams `.txt` with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`.

## 4. UI Pages (`src/app/`)
- `/login` — Operator sign-in.
- `/` — Dashboard: list of briefs + "New Brief" button + static claim-responsibility notice + privacy notice link.
- `/briefs/new` — F1: 4-field brief form (`productName`, `offer`, `audience`, `cta`).
- `/briefs/[id]` — F1/F2/F3/F4 workspace: edit brief fields, "Fill 3 Templates" button, 3 script cards/tabs with inline editor, version history, and "Save & Export .txt" button.
- `/privacy` — Minimal operator-data & retention notice.
