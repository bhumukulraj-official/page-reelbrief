# Changelog · ReelBrief

## [0.1.0] - 2026-12-04
### Added
- Next.js 15 + TypeScript + PostgreSQL + Prisma pilot MVP.
- Single-operator cookie authentication (`scrypt` + `HMAC-SHA256`).
- F1: Four-field brief creation and immutable `BriefVersion` history.
- F2: Deterministic 3-template placeholder substitution (`Problem-Agitate-Solve`, `Before-After-Bridge`, `Direct Offer & Proof Hook`).
- F3: Script editor with optimistic locking (`409 STALE_VERSION`), version history, and revert.
- F4: Idempotent UTF-8 `.txt` export with safe ASCII filenames.
- Retention cleanup script (`scripts/retention-cleanup.ts`), privacy notice (`/privacy`), and operational runbook.
