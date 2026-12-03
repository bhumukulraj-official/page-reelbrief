# Architecture — ReelBrief

Status: proposed minimal design for the ₹28,000 bounded pilot. No source code, migrations or runtime behavior is claimed to exist. Decision records are in `adr/`.

## Deployment shape and modules

**One Next.js full-stack application with server-side domain modules.** Modules: operator identity → four-field brief/version → three fixed template versions → deterministic substitution → script editing/version history → plain-text export → audit. Every mutation passes server-side validation and operator-scope authorization. No language, speech, vision, image or publishing module exists.

Data flow: brief → three template versions → deterministic placeholder substitution → operator edit → saved script version → text export. All operations are synchronous and idempotent by script/export version. Empty fields remain blank and no claims are generated.

## Conceptual data model and access

- `Brief(id,businessId,productName,offer,audience,cta,version,createdAt)` — Operator read/write; Worker read.
- `Template(id,businessId,name,status,currentVersion)` and `TemplateVersion(id,templateId,version,body,placeholders,approvedBy)` — Operator read/write/approve; Worker read.
- `Script(id,briefId,templateId,templateVersion,status,currentVersion)` — Operator read/write/generate; Worker create from substitution.
- `ScriptVersion(id,scriptId,version,text,editedBy,createdAt)` — Operator read/create; Worker read. Unique script + version.
- `ExportBatch(id,scriptVersionId,exportNumber,format,encoding,status,fileKey,createdAt)` — Operator read/create; Worker render. Unique export ID/number.
- `AuditEntry(actor,action,resource,timestamp,outcome)` — Operator read; service append.

All entities carry stable IDs, business scope and created/updated timestamps. Scripts retain brief/template versions and exact edited text. Exact constraints/retention are implemented after RB-01 to RB-06 close.

## State flow and invariants

`briefed → filled → edited → exported`

- Valid brief save creates `briefed`; edits create a new brief version and require re-fill for new drafts.
- Successful substitution: `briefed → filled` for all three templates; missing template leaves the brief unchanged and no partial set.
- Operator edit: `filled → edited`; saving preserves exact text and version. Reverting is an explicit new version, not a silent overwrite.
- Successful export: `edited → exported`; failed export leaves `edited` and a retryable export. Re-export of the same version is idempotent.
- No state transition calls a language, speech, vision or image model or publishes content externally.

Reject invalid transitions and stale versions. A failed save/export leaves the prior state unchanged and visible for retry.

## Security and privacy model

- Single-operator scope. Every brief, template, script and export query checks operator ownership; anonymous access is denied.
- Use one maintained operator auth mechanism with secure sessions. Worker may substitute/export but cannot edit saved scripts or templates.
- Validate field/text lengths and template placeholders; parameterize database access. Escape rendered text and keep source content out of logs/public URLs.
- Record audit for brief, template, script and export mutations and denied attempts.
- Use synthetic briefs until production approval. Agree retention/backup and offboarding before real product/campaign content.

## Product-specific safety / design decisions

- Only the four approved placeholders are substituted; empty fields stay blank.
- The app adds no product claims, synonyms, model output or virality promise.
- Saved/exported text is exactly the operator-edited version.
- No external publishing or AI/media generation occurs.

These decisions are recorded with Status, Context, Decision and Consequences in `adr/`.
