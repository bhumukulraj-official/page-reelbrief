# 00 — Playbook · ReelBrief (human guide)

All file names below live in `ai-prompts/`. `_state/` means `ai-prompts/_state/`. Nothing in this folder depends on any file outside this repo.

## 1. Product, stack, gates

- **ReelBrief:** one brand/agency operator enters a four-field brief (product name, offer, audience, call to action), fills three fixed reel-script templates by deterministic placeholder substitution, edits the text, and saves/exports the exact chosen version as plain text. No AI model, no publishing, no invented product claims. Budget ₹28,000 (bounded pilot, `README.md`, `docs/product/SCOPE.md`).
- **Stack (docs):** one Next.js full-stack app with server-side domain modules, PostgreSQL, a maintained single-operator auth mechanism, synchronous operations (`docs/architecture/adr/ADR-001-stack.md` to `ADR-004-templates-export.md`). The ORM (Prisma is only *proposed* in `docs/operations/DEPLOYMENT.md`), language level and host are confirmed in `_state/SPEC-LOCK.md`.
- **Gates (`docs/product/SCOPE.md`):** **M1** scope feasibility (F1 inputs, sample data, access/permissions) · **M2** reviewable pilot (F1–F4 plus failure handling on staging) · **M3** handover (acceptance tests, repository, deployment instructions, restore evidence, named signatory acceptance).

## 2. Run order

Numeric order, with **one exception: `16` runs before any `20+` feature prompt**. Features `20`–`23` run in order because F1 becomes the golden example. Use Plan Mode for `10`, `11`, `91` and review prompts. Commit after each green stage.

| # | Prompt | Mode · fresh chat | Attach | Artifact | Checkpoint question for the human |
|---|---|---|---|---|---|
| 10 | discovery-spec-lock | Read-only/Plan · yes | all `docs/`, `internal-files/` | `_state/SPEC-LOCK.md` | Did the owner answer the questions and approve each ASSUMPTION? |
| 11 | plan | Plan · yes | SPEC-LOCK | `_state/PLAN.md` | Approve PLAN.md before running 12? |
| 12 | scaffold | Agent · yes | PLAN | app skeleton, tooling, README commands | Do the real commands in README run on your machine? |
| 13 | ci-guardrails | Agent · yes | 12 output | CI, CODEOWNERS, PR template | Will you enable branch protection (human task)? |
| 14 | data-model | Agent · yes | PLAN | schema, migrations, seeds | Did you read every constraint and migration? |
| 15 | auth-permissions | Agent · yes | 14 output | auth, scoping, denial tests | Do denial tests cover operator, worker/service, anonymous, second operator? |
| 16 | cross-cutting-foundations | Agent · yes | 12–15 | logger, error envelope, health, headers | Is redaction proven by a test? |
| 20–23 | feature F1…F4 | Agent · yes each | feature docs, F1 as anchor | feature + tests | Review F1 closely; it is the golden example |
| 33 | files-and-storage | Agent · yes | 23 output | export download, filename, storage | Is the export format/filename/encoding approved (RB-03)? |
| 35 | background-work | Agent · yes | SPEC-LOCK | retention/cleanup script (no queue) | Is the retention schedule owner-approved? |
| 38 | ui-states-and-a11y | Agent · yes | 20–23 output | state/a11y consolidation | Do all screens show loading/empty/error/denied states? |
| 39 | privacy-consent-retention | Agent · yes | SPEC-LOCK | data inventory, notice, erasure | Did counsel see the notice text? |
| 50 | unit-test-gap-pass | Agent · yes | coverage report | unit tests | Any deleted or weakened test? |
| 51 | integration-tests | Agent · yes | — | DB-backed tests | Is a real database used? |
| 52 | e2e-acceptance | Agent · yes | TESTING_STRATEGY | journeys J1–J3 | Are only critical journeys here? |
| 53 | negative-security-privacy-tests | Agent · **fresh, docs only** | docs, not code | denial/redaction tests | Human-reviewed? |
| 54 | concurrency-idempotency-resilience | Agent · yes | — | race/replay tests | Deterministic clock/IDs? |
| 55 | test-evidence-register | Agent · yes | — | `docs/engineering/TEST_EVIDENCE.md` | Anything still `NOT RUN`? |
| 56 | accessibility-and-responsive-checks | Agent · yes | — | axe + keyboard evidence | Manual keyboard pass done by a human? |
| 57 | performance-smoke | Agent · yes | — | query plans, load smoke | Numbers recorded? |
| 60–63 | self-review, security, **independent (fresh)**, supply chain | Review · yes | diff | findings | Resolve every high finding |
| 70–73 | staging, backup/restore, handover docs, release gate | Agent · yes | — | staging, runbook, handover pack | Human-only items done? |
| 90–93 | utilities | as needed | — | — | — |

## 3. Traceability (case → prompt → level)

Official IDs come from `docs/engineering/TESTING_STRATEGY.md`. IDs starting `RB-X-`, `RB-S-`, `RB-O-` and `RB-A-` are **derived** from its checks and from `docs/architecture/ARCHITECTURE.md`; they are suite labels, not client-approved IDs.

| Case | Owning prompt(s) | Level |
|---|---|---|
| RB-F1-P / RB-F1-F | 20 | unit (validators), integration (persistence, prior brief unchanged, denials); e2e J1 |
| RB-F2-P / RB-F2-F | 21 | unit (substitution), integration (no partial set, denials); e2e J1 |
| RB-F3-P / RB-F3-F | 22 | unit (limits), integration (stale version 409, denials); 54 race; e2e J1 |
| RB-F4-P / RB-F4-F | 23, 33 | unit (render), integration (retry, idempotent re-export, denials); 54 double submit; e2e J1, J3 |
| RB-X-STATE | 21, 22, 23; completeness in 50 | unit (every legal and illegal transition) |
| RB-X-INPUT | 20, 21 | unit (empty/partial/boundary/punctuation/placeholder-like) |
| RB-X-TPL | 21 | unit + integration (templates use only the four placeholders) |
| RB-X-EXPORT2 | 23, 54 | integration (same version twice; new edit preserves prior export); e2e J2 |
| RB-X-NOMODEL | 51, 53, 63 | integration (no outbound call), dependency audit |
| RB-S-ACCESS | 15, 53 | integration (role × action matrix) |
| RB-S-LOGS | 16, 53 | integration (no brief/script content in logs or URLs) |
| RB-S-LIMITS | 22, 23, 35, 55 | integration (version limit, retention) |
| RB-A-AUDIT | 16, 20–23, 53 | integration (mutations and denied attempts audited) |
| RB-O-SMOKE / RB-O-REPR | 70 | staging smoke and one representative brief→template→edit→export run |
| RB-O-RESTORE | 71 | restore drill recorded |

## 4. Open-decision register

`10` runs first. The owner answers before any gated prompt runs. Doc IDs `RB-01..RB-07` are from `docs/product/PILOT_SPEC.md` §3. IDs `SL-01..SL-09` are gaps this suite found; `10` puts them to the owner.

| ID | Decision | Owner | Blocks |
|---|---|---|---|
| RB-01 | Content, placeholders and versions of the three templates | Client brand/agency owner | 14 (seed), 21, 38, 52 |
| RB-02 | Empty-field behaviour and field length limits | Client owner | 14, 20, 21 |
| RB-03 | Export format, filename, encoding, retention | Client owner | 23, 33, 35, 39 |
| RB-04 | Save/version limits, history, restore | Client owner + studio lead | 14, 22, 23 |
| RB-05 | Product-claim approval and approver | Client owner | 20, 22, 38 |
| RB-06 | Representative briefs/scripts, acceptance signatory, retention | Client owner | 35, 39, 52, 55, 70, 71, 73 |
| RB-07 | Tax, revisions, warranty/support/cancellation, IP | Studio lead + client | 63, 72, 73 (commercial; not a build blocker) |
| SL-01 | Auth mechanism; how the operator account is created and removed | Studio lead + client | 12, 15 |
| SL-02 | Language level, ORM, host/Node version | Studio lead | 12, 14 |
| SL-03 | Template source of truth (env vs DB) and whether the operator may edit templates | Client owner | 14, 21 |
| SL-04 | How brief versions are stored (docs model has one `Brief` row with `version`) | Studio lead | 14, 20, 21 |
| SL-05 | Edit after export; whether status lives on brief or script | Client owner + studio lead | 21, 22, 23 |
| SL-06 | Meaning of "export ID" and re-export idempotency | Studio lead | 23, 54 |
| SL-07 | Whether export files are stored (`fileKey`) or rendered on demand | Studio lead + client | 23, 33 |
| SL-08 | Script text length limit (no doc names an owner) | Client owner | 22 |
| SL-09 | What "save" in F4 means beyond F3's version save | Client owner | 23 |

## 5. Human-only tasks

Client and studio agreements (RB-07), tax treatment, acceptance signatory, owner answers to RB-01..RB-06, production hosting and database accounts, production secrets, DNS/HTTPS, branch protection and reviewer assignment, approving every diff, restore-drill sign-off, client sign-off at M3, and any decision to mark a payment as received (never from a screenshot alone). Counsel review items are listed in §9.

## 6. Operating the agent safely

- Use a sandbox or dev container. Never auto-accept destructive commands. Never use production credentials or real briefs/scripts/campaign claims; synthetic data only.
- `.env*` stays out of agent context via `.cursorignore` (created in `12`); `.gitignore` is not enough.
- Read every file in each diff before committing. Record the tool and model in each PR description (not in code).
- Forbidden without human approval: `curl | sh`, force-push, dropping any non-test database, deleting outside the repo.

## 7. Working rules

One stage per chat for long stages. Run `53` and `62` in fresh chats. If an agent drifts, revert and refine the prompt instead of patching with follow-ups. Update `_state/PROGRESS.md` after every stage. `docs/` and `internal-files/` are never edited by build prompts, except that these prompts create *new* files: `39` creates `docs/privacy/DATA_INVENTORY.md`, `55` creates `docs/engineering/TEST_EVIDENCE.md` (`56`, `57`, `70`, `71` append to it), `71` creates `docs/operations/RUNBOOK.md`, and `72` creates `CHANGELOG.md` and handover-pack files under `docs/handover/`.

## 8. Skipped prompts

- `30-integration-*`: no external provider and no `INTEGRATION_CONTRACT*.md` exist (`docs/operations/DEPLOYMENT.md` "Provider-specific readiness").
- `32-payments`: the product takes no payments. Studio payments are outside the app.
- `34-llm-features`: no language/speech/vision/image model (`ADR-001`, `ADR-004`). Absence is tested in 51/53/63 instead.
- `36-realtime-or-live-updates`: all operations are synchronous (`docs/architecture/ARCHITECTURE.md`).

Included although the flag is not plainly `YES`: `33` (private text export; `ExportBatch.fileKey` and "private text-export storage if used"), `35` (retention/cleanup script only, because retention windows exist but no worker or scheduler does), `39` (operator identity and incidental personal data in briefs).

## 9. Known doc gaps and standards conflicts

Gaps: no ORM/auth choice (SL-01/02); templates appear both as environment variables (`TEMPLATE_n_CONTENT`) and as `Template`/`TemplateVersion` rows with operator "write/approve" (SL-03); one `Brief` row with a `version` field cannot reproduce old brief text for a script's "source brief version" (SL-04); status is described on the brief ("`briefed`") and on `Script`, and edit-after-export is undefined (SL-05); "export ID" versus unique `exportNumber` and re-export idempotency are ambiguous (SL-06); storage of exports is "if used" (SL-07); no owner for script text length (SL-08); F3 and F4 both "save" (SL-09); "worker/service" is described as an actor but all work is synchronous in one app, so it is modelled as a non-login in-process actor; RB-05 says claims need approval but nothing defines what the app checks (default: nothing is detected automatically and no claim-approval workflow is built); the docs refer to "unapproved claim attempts" in monitoring without defining a detection rule; `TESTING_STRATEGY.md` says results are recorded there while the suite writes a new `docs/engineering/TEST_EVIDENCE.md`; DEPLOYMENT commands and variable names are explicitly proposed, not final. `docs/operations/DEPLOYMENT.md` and `ARCHITECTURE.md` mention operator "approve" on templates but F1–F4 contain no template-management feature (not built).

Standards conflicts: the docs set no availability, performance or retention numbers, so `02-STANDARDS.md §S12` defaults and owner-approved retention apply. The baseline asks for idempotency keys on create operations; the docs require them for export, so the suite also applies them to fill (F2) as the conservative reading. The docs do not mention consent or notice; the suite adds a minimal operator-data notice (`39`).

## 10. For client counsel review

Applicability and dates of India's DPDP Act 2023 / DPDP Rules 2025 to operator account data and to personal data typed into briefs; the privacy notice text; retention periods for briefs, scripts, exports and audit logs; processor list (hosting, database, backups); breach-notification steps; IP/licence terms and dependency licences (RB-07); the product-claim responsibility split between operator and studio (RB-05). The product makes no legal, tax or security-certification claim.
