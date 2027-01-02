# Chinese Grant Application Preflight (dsh-grant-cn)

`dsh-grant-cn` runs a local pre-submission preflight for Chinese grant proposals (such as NSFC-style applications) inside DeepSeek Harness. It checks a configurable 26-item starter checklist with character locators, audits budget arithmetic and text tables, recursively scans attachment folders with optional SHA-256 hashing, cross-checks figures and metadata across files, and outputs a combined sealed REP v1 report.

## Highlights

- **26-Item Structure & Placeholder Check (`grant_check`)**: Covers 16 core sections and 10 supplementary checks with character/quote anchors, flagging missing items, duplicate headings, placeholders, and short or over-long sections.
- **Budget Arithmetic & Table Audit (`grant_budget`)**: Validates default categories (`设备费`, `业务费`, `劳务费`, `间接费用`), non-negative amounts, duplicates, direct/indirect/total arithmetic, per-item justification, lump-sum mode, and caller-supplied dated ratio policies.
- **Recursive Materials Scan (`grant_pack`)**: Classifies proposal text, budget sheets, ethics approvals, declarations, CVs, cooperation agreements, and representative outputs with configurable depth/entry caps and optional SHA-256 digests.
- **Cross-Document Reconciliation & Multi-Format Export (`grant_crosscheck` / `grant_report`)**: Reconciles budget totals, project metadata, and annual-plan years across files and exports Markdown, JSON, SARIF 2.1.0, and sealed REP v1 records.
- **Eligibility Fact Questionnaire & Surfaces (`grant_eligibility` / `/grant`)**: Structures applicant facts to verify against official guidelines without issuing an eligibility verdict; optionally mounts the `/grant` command and Web UI tool cards.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-research-core dsh-grant-cn
```

## Boundaries & Privacy

- Local-only execution: reads local workspace files only, blocks remote execution hosts (`REMOTE_HOST_UNSUPPORTED`), and never uploads proposal drafts.
- Structure, keyword, and arithmetic preflight only: does not predict funding outcomes or issue official eligibility rulings.
- `.md` and `.txt` work out of the box; `.doc`/`.docx` require the optional local DSH Office kit, and `.pdf` files should be extracted first via `dsh-doc-anchor`.
