# ADR-002 — PostgreSQL with versioned briefs, templates and scripts

- **Status:** Accepted
- **Context:** Saved and exported scripts must match the exact edited text and template/brief versions, and retries must not duplicate exports.
- **Decision:** Use PostgreSQL for `Brief`, `Template`, `TemplateVersion`, `Script`, `ScriptVersion`, `ExportBatch` and `AuditEntry`. Store the four source fields, template version and exact edited text. Enforce operator scope, unique script + version and unique export IDs.
- **Consequences:** Script history and exports are reproducible. The client must approve version limits and retention. Exact constraints/indexes are set after RB-01 to RB-05 close.
