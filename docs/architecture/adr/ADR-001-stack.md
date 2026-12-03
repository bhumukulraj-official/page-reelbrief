# ADR-001 — Next.js full-stack deterministic template application

- **Status:** Accepted
- **Context:** ReelBrief needs one operator UI for a four-field brief, three fixed templates, editing and text export. No AI or external provider is needed.
- **Decision:** Use one maintained Next.js full-stack application with server-side domain modules and deterministic placeholder substitution. Store template versions and render plain-text exports. Do not add a language, speech, vision or image model.
- **Consequences:** One deployment fits ₹28,000 and output is reproducible. The client must approve template content and claims. AI generation, auto-posting or media rendering requires a new ADR and scope/price review.
