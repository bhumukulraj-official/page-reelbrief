# 15 — Authentication and permissions · ReelBrief

**Stage:** Start
**Mode:** Agent  ·  **Fresh chat:** yes
**Run after:** `14`; schema and seeds exist.
**Attach / @-reference:** `docs/architecture/adr/ADR-003-auth.md`, `docs/architecture/ARCHITECTURE.md` (§"Security and privacy model"), `docs/product/PILOT_SPEC.md` ("Roles and permissions"), `_state/SPEC-LOCK.md`, `01-AGENT-RULES.md`, `02-STANDARDS.md` (§S1 access, auth, sessions, abuse limits; §S4 login)
**Anchor:** none yet
**Gate:** SL-01 (auth mechanism, how the operator account is created and removed). RB-06 only for offboarding retention notes.
**Human inputs needed:** approval of the auth library named in the plan; how the first operator account is provisioned.
**Produces:** auth setup, session handling, CSRF protection, login rate limit, an `authorize` module for server-side checks, denial-path tests, a minimal login page. Protected: none beyond new files.

## Role
You are a senior web security engineer implementing single-operator authentication and ownership checks for ReelBrief.

## Context
- Roles (`PILOT_SPEC.md`): **Operator** (the only human role; enters briefs, generates fills, edits, saves, exports); **Worker/service** (deterministic substitution and text export; cannot add claims, edit saved text, or choose a template for the operator); **Anonymous/public** (no access to briefs, templates, scripts or exports).
- Every brief, template, script and export query checks operator ownership; anonymous access is denied (`ADR-003`). No public links, no multi-user roles, no client portal.
- The service actor is not a login: model it as an in-process actor type passed to domain functions, never as a credential reachable over HTTP.
- Tests need a second operator and business (created only in test data) to prove cross-operator denial.
- Audit entries record denied attempts without content (`ARCHITECTURE.md` "Security and privacy model").
- No self-registration; offboarding is a client responsibility (`ADR-003` consequences).

## Task
Implement the chosen maintained auth mechanism (SL-01): secure cookie session (`HttpOnly`, `Secure`, `SameSite`), session rotation at login, server-side invalidation at logout, CSRF protection on every mutation, login rate limiting, and (if passwords are used) Argon2id or the stack's bcrypt. Build an `authorize(actor, action, resource)` module covering the matrix: operator may read/write own briefs, generate fills, edit and export own scripts, read own templates (not write unless SL-03 says otherwise); service may read briefs and templates, create scripts from substitution and render exports, and may not create or update a `ScriptVersion` text edit or any `Template`/`TemplateVersion`; anonymous may do nothing. A request-scoped helper loads the operator and `businessId` for handlers. Provide a script to provision the first operator (no secrets in code). Write denial-path tests for every actor × action pair, including a second operator against the first operator's records. Denied attempts write an audit entry.

## Process
1. **Explore (read-only):** read attached docs, the schema, and the scaffold's route layout.
2. **Plan:** at most 6 bullets (library, session store, CSRF approach, authorize shape, provisioning). Stop if SL-01 is open.
3. **Tests first:** write failing tests for each matrix cell, login rate limit, session rotation, logout invalidation, CSRF rejection, and audit-on-denial. Run them red for the right reason.
4. **Implement:** smallest auth and authorize code to pass.
5. **Verify:** format, lint, typecheck, unit and integration tests, audit.
6. **Self-review:** no hidden-UI-only checks, no secret in repo, no content in logs.

## Constraints
- Follow `01-AGENT-RULES.md`. Style recap: one `authorize` module, plain functions, no policy framework.
- Standards: `02-STANDARDS.md §S1` (deny by default; scope by `businessId`; session and CSRF rules; login rate limit; denied attempts logged without content), `§S4` (login fields labelled, paste and password managers allowed).
- Do not build: sign-up, password reset email, multi-user roles, invitations, social login unless SL-01 chooses it, public share links, an HTTP-reachable worker credential, admin panel.
- No dependency other than the auth library named in `_state/PLAN.md`.
- Never edit or weaken a test. Never read or print `.env*`.
- Session secrets only from validated env; never in code or tests (use test-only values).
- Protected files: none changed here beyond new files; if a config file must change, stop and ask.

## Acceptance (done means)
- [ ] RB-S-ACCESS: matrix tests pass for operator, second operator, service, anonymous.
- [ ] RB-F1-F, RB-F2-F, RB-F3-F, RB-F4-F permission-failure parts have denial tests that later features reuse.
- [ ] Session, CSRF, logout and login rate-limit tests pass.
- [ ] RB-A-AUDIT: denied attempts produce content-free audit entries.
- [ ] Format, lint, typecheck, tests and dependency audit pass.
- [ ] No secrets or real personal data in code, fixtures or logs.
- [ ] Diff limited to auth and authorization; `_state/PROGRESS.md` updated.

## Failure budget
If the same check still fails after 3 focused attempts, or progress stalls, stop. Report what you tried, what you observed and your best hypothesis. Do not loop, weaken a test, widen scope or add a workaround.

## Output contract
Finish with the verification report from `01-AGENT-RULES.md §Verification report`, then one Conventional Commit message (`feat(auth): add operator session and ownership checks`) and a PR description. Mark auth and authorization files as human review focus.

## Stop and ask if
SL-01 is open; the library needs an extra dependency or a provider account; a requirement implies a second human role; any step would use a real operator email or credential.
