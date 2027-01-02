# dsh-grant-cn Screenshot Storyboard

Purpose: capture clean, reproducible, sanitized 1440x900 desktop screenshots for DSH Market and README showcases without exposing any real applicant names, funding IDs, or institution secrets.

## Shot 1 — Primary Checklist Result Card (`docs/assets/dsh-grant-cn-tool-card-2026-12-13.png`)
- **Surface**: DeepSeek Harness Web UI (Standard / PTC mode) with `client.js` tool-result card rendered.
- **Synthetic Input**: Sanitized sample proposal `./sample-nsfc-proposal.md` containing 2 intentional missing items and 1 `TBD` placeholder.
- **Key Visual Elements**: 26-item checklist summary badge, core vs. non-core breakdown, character locator snippet, and sealed REP v1 digest indicator.
- **Sanitization Check**: Confirm zero real researcher names, affiliations, phone numbers, or local absolute user paths appear in the frame.

## Shot 2 — Budget Arithmetic & Cross-Check Findings
- **Surface**: DeepSeek Harness Web UI showing `grant_budget` + `grant_crosscheck` outputs.
- **Synthetic Input**: Sample budget table (`设备费` / `业务费` / `劳务费` / `间接费用`) with a deliberate direct-cost total mismatch across `proposal.md` and `budget.md`.
- **Key Visual Elements**: Category breakdown table, mismatch callout with exact delta, and non-blocking policy reminder.

## Shot 3 — Combined Export & Offline REP Verification
- **Surface**: Workspace file tree + terminal snippet showing `<root>/exports/grant-report-<id>/` (`report.md`, `report.json`, `report.sarif`, `record.rep.json`).
- **Key Visual Elements**: Multi-format export layout and `dsh-rep-verify` PASS output.
