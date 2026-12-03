# Handover — ReelBrief

**Handover checklist. No delivery, payment, source transfer or client acceptance has occurred.** Budget: ₹28,000 provisional, not proof of paid work.

## Deliverable register

| Item | Current status | Evidence required |
|---|---|---|
| Approved request/quote/agreement | Not supplied | Signed scope, price/tax, revisions, support and schedule |
| Source repository and license/IP terms | Not built / not agreed | Real repository/archive, version/commit, dependency notices |
| F1–F4 workflow | Not implemented | Sanitized demonstration and pass/fail evidence for four-field brief, three templates, editing and text export |
| Live/staging application | Not deployed | HTTPS URL, operator access owner and smoke result |
| Database/schema and migrations | Proposed only | Migration files, export and tested isolated restore |
| Private text export | Not configured | Export sample, filename/encoding, access policy and retention |
| Providers and credentials | Not configured | Client-owned hosting/storage billing and rotated secrets; no AI/media/publishing provider |
| Operational transfer | Not performed | Commands, backup owner, monitoring and incident runbook |
| Final client acceptance | Not recorded | Named brand/agency signatory and approval date |

## Product-specific artifacts to verify

- Four-field brief with approved empty-field behavior and field length limits.
- Three fixed template contents/placeholders/versions and deterministic substitution.
- Script editing with save/version limits, history and restore behavior.
- Product-claim approval evidence and plain-text export with approved format/filename/encoding/retention.
- Permission evidence: anonymous/cross-operator access is denied; no language/speech/vision/image/publishing call is made.

## Open integration/compliance gates

- RB-01: final content/placeholders/versions for the three fixed templates — Client brand/agency owner — **Open — blocker**.
- RB-02: empty-field behavior and field length limits — Client brand/agency owner — **Open — blocker**.
- RB-03: text export format, filename, encoding and retention — Client brand/agency owner — **Open — blocker**.
- RB-04: save/version limits, history and restore behavior — Client brand/agency owner + Studio lead — **Open — blocker**.
- RB-05: product-claim approval and approver — Client brand/agency owner — **Open — blocker**.
- RB-06: representative briefs/scripts, acceptance signatory and retention — Client owner — **Open — blocker**.
- RB-07: tax, revisions, warranty/support/cancellation and IP terms — Studio lead + Client owner — **Open — commercial gate**.

## Source and access transfer procedure

Transfer the actual source, lockfile, proposed commands, redacted `.env.example`, migrations, template/script/export versions, synthetic fixtures, text-export samples and known limitations. Invite the client to its own hosting/storage rather than emailing passwords. Rotate temporary secrets and remove developer access only after the client verifies brief, templates, editing, export and restore. Confirm brief/template/script/version/export retention and deletion obligations.

## Acceptance evidence and publication

Retain sanitized F1–F4 pass/fail records, fixture IDs, template/script/export versions, hand-check results, environment and reviewer/timestamp in `../engineering/TESTING_STRATEGY.md`. Current truthful description: **proposed ReelBrief fixed-template script pilot for one brand/agency operator**. Do not call it built, AI-generated or delivered until real evidence and client acceptance exist. A public case study needs explicit consent, scrubbed briefs/scripts, licensed assets and real links; publish a curated draft, not this private handover bundle.

## Required decisions before contract

Name the acceptance owner; confirm templates/fields/export/versioning/product-claim approval, retention, supported environment, exclusions and tax; agree warranty/support/revision count, final IP/license terms and payment release criteria. Document unresolved limitations before acceptance instead of treating unchecked tasks as delivered.
