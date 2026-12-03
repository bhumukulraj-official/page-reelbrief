# ADR-004 — Fixed placeholders, blank empty fields and exact text export

- **Status:** Accepted
- **Context:** The product must not invent product claims or silently change operator edits. Empty fields and template behavior must be deterministic.
- **Decision:** Substitute only the four approved placeholders using the selected template version. Empty fields remain blank and missing templates produce no partial set. Preserve the operator's exact edited text in a new script version. Export that version as plain text synchronously with an export ID and the approved encoding/filename rule.
- **Consequences:** Output is explainable and contains no generated claims. The client must approve template/empty-field/export rules. AI rewriting, claim generation or rich-media export requires new scope and review.
