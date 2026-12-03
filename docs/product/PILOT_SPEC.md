# Pilot specification — ReelBrief

Status: **Proposed for client confirmation**. Price: **₹28,000**. Buyer: D2C Brand / Agency. This file supplies the BRD, FRD-level behavior and open-decision register. `PRD.md` remains the feature source; `SCOPE.md` remains the commercial boundary.

## 1. Business requirements (BRD)

### Business need, payer and current workflow

D2C founders rewrite the same hook, problem, proof and CTA structure for every product. The buyer is one brand/agency operator; the buyer pays the studio **₹28,000** and pays hosting directly. Today the operator copies an old script, replaces product details manually and saves versions in documents. The job is to enter product name, offer, audience and CTA, fill three fixed script templates, edit the result and save/export the chosen text. The buyer can show three editable starting scripts built only from approved inputs. Success means F1–F4 pass, empty fields stay blank, no product claims are invented and saved/exported text matches the edited version.

Current cost baseline to confirm before M1: briefs per month, briefing/revision minutes, revision rounds and current design/collaboration-tool spend. No numeric creative-time saving or content-performance claim is made.

### Constraints and assumptions

One operator, one four-field brief, three fixed templates, one saved-script history and one production environment. No language/image/video model, virality promise, auto-posting or product-claim generation. The client supplies final template content/variables, empty-field behavior, export format, save/version limits and product-claim approval.

## 2. FRD-level behavior

### Roles and permissions

- **Operator:** the only human role. Enters briefs, generates template fills, edits, saves and exports scripts.
- **Worker/service:** performs deterministic placeholder substitution and text export; cannot add claims, edit saved text or choose a template for the operator.
- **Anonymous/public:** no access to briefs, templates, scripts or exports.

### F1 — Enter the four-field brief

- **Actor:** Operator.
- **Input:** product name, offer, audience and call to action.
- **Output:** `Brief` with the four source fields and timestamps.
- **Validation:** field length limits and safe text; empty optional fields remain empty under RB-02; no external enrichment.
- **Empty state:** a new brief shows four empty fields and no generated scripts.
- **Error state:** overlong/invalid input leaves the prior saved brief unchanged and shows field errors.
- **Permission failure:** worker/anonymous cannot create/edit or read another operator's brief.

### F2 — Fill three fixed templates

- **Actor:** Operator requests; worker substitutes.
- **Input:** saved brief and template IDs/versions with placeholders for the approved fields.
- **Output:** three `Script` records in `filled`, each with filled text, template version and source brief version.
- **Validation:** only the four approved placeholders are substituted; empty fields stay blank; no claims, synonyms or model output are added.
- **Empty state:** no brief/template shows no generation and the approved configuration action.
- **Error state:** missing template/version or substitution failure leaves no partial script and shows a retryable error.
- **Permission failure:** worker cannot alter templates or add claims; anonymous/cross-operator generation is denied.

### F3 — Edit filled text

- **Actor:** Operator.
- **Input:** script draft, edited text and version.
- **Output:** `Script` in `edited` with the operator's exact text and edit history.
- **Validation:** length limits and safe text; the app does not silently restore placeholders or add claims after editing.
- **Empty state:** no generated draft shows no editor and the fill-templates action.
- **Error state:** overlong text or stale version leaves the prior saved text unchanged and shows a retryable error.
- **Permission failure:** worker/anonymous cannot edit or read another operator's script.

### F4 — Save and export chosen text

- **Actor:** Operator.
- **Input:** chosen saved script, export format and save/export action.
- **Output:** saved `ScriptVersion` and a text export containing the exact chosen version.
- **Validation:** only the operator's saved script is exported; export is idempotent by export ID; filename/content are bounded.
- **Empty state:** no saved script shows a true empty history/export state.
- **Error state:** save/export failure is visible/retryable and does not alter the last saved version.
- **Permission failure:** anonymous/cross-operator save/export is denied.

### State and action rules

`briefed → filled → edited → exported`

- Valid brief save: creates `briefed`; edits create a new brief version and require re-fill for new drafts.
- Successful substitution: `briefed → filled` for all three templates; missing template leaves the brief unchanged and no partial set.
- Operator edit: `filled → edited`; saving preserves the exact text and version. Reverting is an explicit new version, not a silent overwrite.
- Successful export: `edited → exported`; failed export leaves `edited` and a retryable export. Re-export of the same version is idempotent.
- No state transition calls a language, speech, vision or image model or publishes content externally.

## 3. Open decisions

| ID | Decision | Owner | Status | Due gate / build impact |
|---|---|---|---|---|
| RB-01 | Final content/placeholders/versions for the three fixed templates | Client brand/agency owner | **Open — blocker** | M1; blocks F2 |
| RB-02 | Empty-field behavior and field length limits | Client brand/agency owner | **Open — blocker** | M1; blocks F1/F2 |
| RB-03 | Text export format, filename, encoding and retention | Client brand/agency owner | **Open — blocker** | M2; blocks F4 |
| RB-04 | Save/version limits, history and restore behavior | Client brand/agency owner + Studio lead | **Open — blocker** | M2; blocks F3/F4 |
| RB-05 | Product-claim approval and who may approve claims typed into briefs/scripts | Client brand/agency owner | **Open — blocker** | M1; blocks F1/F3 |
| RB-06 | Representative briefs/scripts, acceptance signatory and retention | Client owner | **Open — blocker** | M2/M3; blocks acceptance |
| RB-07 | Tax treatment, revisions, warranty/support/cancellation/IP | Studio lead + Client owner | **Open — commercial gate** | Blocks quote/contract |

Unresolved templates, empty-field, export, versioning, claim-approval and acceptance-owner items must be closed before a development prompt is treated as build-ready.
