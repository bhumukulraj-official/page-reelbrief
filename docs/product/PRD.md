# Product requirements — ReelBrief

Status: proposed for client confirmation. Budget envelope: ₹28,000. BRD, per-feature behavior and open decisions: `PILOT_SPEC.md`.

## Business need and payer

D2C founders rewrite the same hook, problem, proof and CTA structure for every product. The buyer is one brand/agency operator; the buyer pays the studio **₹28,000** and pays hosting directly. Today the operator copies an old script, replaces product details manually and saves versions in documents. The job is to enter product name, offer, audience and CTA, fill three fixed script templates, edit the result and save/export the chosen text. The buyer can show three editable starting scripts built only from approved inputs.

## Users and intended result

- **Operator:** the only human role. Enters briefs, generates template fills, edits, saves and exports scripts.
- **Worker/service:** performs deterministic placeholder substitution and text export; cannot add claims, edit saved text or choose a template.
- **Anonymous/public:** no access. See `PILOT_SPEC.md` for the permission matrix.

## Pilot functional requirements

1. **F1:** Enter product name, offer, audience and call to action with approved length limits.
2. **F2:** Fill three fixed, versioned script templates using only those fields; empty fields stay blank.
3. **F3:** Edit the filled text and save the exact operator-edited version with history.
4. **F4:** Save and export the chosen script as text with idempotent export IDs.

## Main user journey

The operator enters the four-field brief and generates three fixed template drafts. Empty fields remain blank. The operator edits and saves the chosen text, then exports the exact version. No language, speech, vision or image model is called and no product claim is invented.

Domain lifecycle proposal: `briefed → filled → edited → exported`.

## Acceptance and success evidence

- Demonstrate F1–F4 using the pass/fail cases in `../engineering/TESTING_STRATEGY.md`; retain sanitized evidence in the handover checklist.
- Prove empty/partial fields, template versions, exact edited-text preservation, version history and idempotent text export.
- Prove no unapproved product claim or model output appears and worker/anonymous cannot edit saved scripts.
- No virality, auto-posting, AI generation or product-claim generation claim. Agree numeric targets using representative briefs/scripts before acceptance.

## Dependencies and launch constraints

- The client supplies final template content/variables, empty-field behavior, export format, save/version limits and product-claim approval (`PILOT_SPEC.md` §3).
- One operator, one four-field brief, three fixed templates, one saved-script history and one production environment.
- Templates only insert the fields the operator typed. Empty fields stay blank. The app does not add product claims of its own.

## Non-functional baseline

Use HTTPS, server-side secrets, least-privileged operator access, input limits and audit trails for important writes. UI must expose empty/loading/error states, keyboard-accessible controls and mobile-readable editing screens. Baseline workload is one operator, not a content-generation platform. Availability, response-time and recovery SLAs are not sold at this price.

## Decisions required before build

See `PILOT_SPEC.md` §3. RB-01 through RB-06 are unresolved build/acceptance blockers; RB-07 is a commercial gate.
