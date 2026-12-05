# Test Evidence Register · ReelBrief

| Case ID | Level | Evidence | Status |
|---|---|---|---|
| RB-F1-P / RB-F1-F | Unit, Integration | `tests/integration/workflow.test.ts` (create/update brief, 400 on invalid) | PASS |
| RB-F2-P / RB-F2-F | Unit, Integration | `tests/unit/template.test.ts`, `tests/integration/workflow.test.ts` | PASS |
| RB-F3-P / RB-F3-F | Integration | `tests/integration/workflow.test.ts` (edit + 409 `STALE_VERSION`) | PASS |
| RB-F4-P / RB-F4-F | Unit, Integration | `tests/unit/export.test.ts`, `tests/integration/workflow.test.ts` | PASS |
| RB-X-INPUT / RB-X-TPL | Unit | `tests/unit/template.test.ts` (empty fields, literal placeholders) | PASS |
| RB-X-EXPORT2 | Integration | `tests/integration/workflow.test.ts` (idempotent re-export) | PASS |
| RB-X-NOMODEL | Audit | `package.json` + `npm audit --omit=dev` (0 model SDKs, 0 critical vulns) | PASS |
| RB-S-ACCESS / RB-A-AUDIT | Integration | `tests/integration/workflow.test.ts` (403 `FORBIDDEN` + `AuditLog`) | PASS |
| RB-S-LOGS | Unit | `tests/unit/logger.test.ts` (redaction verified) | PASS |
| RB-O-SMOKE | Staging/Local | `GET /api/health` -> `200 OK` in `0.23s` | PASS |
| RB-O-RESTORE | Staging/Local | `pg_dump` -> `psql` restore into `reelbrief_restore_test` (`RESTORE_DRILL_OK`) | PASS |
