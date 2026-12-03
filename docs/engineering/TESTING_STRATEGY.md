# Testing and acceptance — ReelBrief

Status: **cases defined; execution not yet recorded**. Use approved synthetic briefs and template fixtures. Every case needs fixture, environment, result, timestamp, reviewer and sanitized evidence.

## Feature acceptance cases

| ID | Feature | Pass case | Fail case |
|---|---|---|---|
| RB-F1-P / RB-F1-F | Four-field brief | **Pass:** the operator saves valid product/offer/audience/CTA fields and sees the source brief. | **Fail:** overlong/invalid input leaves the prior brief unchanged; worker/anonymous cannot edit or read another operator's brief. |
| RB-F2-P / RB-F2-F | Three template fills | **Pass:** the three approved template versions produce the expected text using only the four fields. | **Fail:** missing template/version creates no partial set; empty fields stay blank; no claims/synonyms/model output are added; worker cannot alter templates; cross-operator generation is denied. |
| RB-F3-P / RB-F3-F | Edit text | **Pass:** the operator edits a draft and saves the exact text as a new version with history. | **Fail:** overlong text or stale version leaves the prior saved text unchanged; the app does not restore placeholders or add claims; worker/anonymous cannot edit. |
| RB-F4-P / RB-F4-F | Save/export text | **Pass:** the chosen saved version exports as the approved text format with identical content and export ID. | **Fail:** no saved script is a true empty state; save/export failure is retryable and preserves the last version; anonymous/cross-operator export is denied; re-export does not duplicate the batch. |

## Template, version and export checks

- Verify every transition in `PILOT_SPEC.md` §"State and action rules", including brief edits, re-fill, revert and failed export.
- Test all four fields empty/partially empty, length boundaries, punctuation and placeholder-like text entered by the operator.
- Confirm the three templates use only approved placeholders and no product claim appears that was not typed/approved by the operator.
- Export the same version twice and compare content/ID; a new edit creates a new version and preserves prior exports.

## Security and operational checks

- Anonymous/cross-operator users cannot read briefs, templates, scripts or exports; worker cannot edit saved text/templates.
- Brief/script content is absent from logs/public URLs; retention and version limits are verified.
- Staging smoke, backup restore and one representative brief/template/edit/export verification are recorded before M3.

## Release gate / evidence register

No unresolved critical/high security, cross-operator access, content-integrity or data-loss defect is accepted. The brand/agency owner approves F1–F4, templates/empty-field/export/version/claim rules and exclusions. All current results are **NOT RUN**.

| Evidence item | Required record |
|---|---|
| Test execution | Test ID, fixture ID, environment, result, timestamp and reviewer |
| Template evidence | Brief/template versions, expected vs actual filled text and empty-field result |
| Export evidence | Script/export version, exact content comparison and retry result |
| Handover | Accepted limitations, retention owner and client signatory |
