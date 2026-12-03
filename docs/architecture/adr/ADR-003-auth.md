# ADR-003 — Single-operator authorization

- **Status:** Accepted
- **Context:** The pilot has one operator and no public script sharing, client portal or collaboration.
- **Decision:** Use one maintained operator authentication mechanism with secure sessions and operator-scoped authorization. Worker may substitute/export but cannot edit saved scripts or templates. Every brief, template, script and export query checks operator ownership; anonymous access is denied.
- **Consequences:** No public links or multi-user roles are built. The client must own offboarding. Multi-user or public sharing needs a new ADR and price.
