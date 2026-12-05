# Data Inventory · ReelBrief

| Data Category | Table / Field | Purpose | Retention | Redacted in Logs |
|---|---|---|---|---|
| Operator Identity | `Operator.email`, `Operator.name`, `Operator.passwordHash` | Single-operator authentication | Active account + 365d | `passwordHash` |
| Four-Field Briefs | `BriefVersion` (`productName`, `offer`, `audience`, `cta`) | Deterministic template input | 365 days | Yes |
| Script Versions | `ScriptVersion.content` | Editable & exportable reel scripts | 365 days | Yes |
| Export Metadata | `ExportBatch` (`exportNumber`, `filename`, `checksumSha256`) | Idempotent `.txt` export tracking | 90 days | No |
| Security Audit | `AuditLog` (`action`, `resourceType`, `outcome`) | Mutation & denial traceability | 365 days | No |

- **AI / Model Calls:** None (`LLM: NO`).
- **Minors:** None (`MINORS: NO`).
- **External Processors:** PostgreSQL database host only.
