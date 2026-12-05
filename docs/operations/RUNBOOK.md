# Backup, Restore & Operations Runbook · ReelBrief

## 1. Health Check
- Endpoint: `GET /api/health`
- Expected: `200 OK` with `{"ok":true,"db":"ok"}`

## 2. Backup Procedure
```bash
pg_dump "$DATABASE_URL" > reelbrief_backup_$(date +%Y%m%d).sql
```

## 3. Restore Procedure
```bash
createdb reelbrief_restore
psql "$RESTORE_DATABASE_URL" -f reelbrief_backup_YYYYMMDD.sql
```

## 4. Retention Cleanup
Run manually or via cron:
```bash
npm run retention:cleanup
```
Deletes `ExportBatch` rows older than 90 days and `Brief` / `AuditLog` rows older than 365 days.
