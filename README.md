<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-tool-card-2026-12-13.png" width="100%" alt="dsh-grant-cn historical real tool-result card: the grant_check call in the DeepSeek Harness Web UI showing the 19-item starter run">

<sub>Historical real screenshot (v0.1.13 capture, DSH v0.3.0-rc.1, 19-item checklist): the `grant_check` tool card with the 19/19 run, attribute C and project type 其他, followed by budget (direct 35 + indirect 6 = 41) and materials (4 files, 2 issues). Not a mockup. The 0.2.0 render is longer and includes missing items and the sealed-record path; the screenshot is kept for continuity.</sub>

# dsh-grant-cn

Current version `0.2.2`.

**Before you submit: is the checklist actually there, is the budget arithmetic right, is the materials pack assembled, and do the numbers agree?**

*A Chinese grant-application preflight for DeepSeek Harness: a 26-item starter checklist, section-aware analysis, budget arithmetic and text parsing, recursive materials scanning, `.doc/.docx` text conversion through the optional DSH Office kit, cross-document checks, a combined sealed self-check report, and optional skill / `/grant` command / Web tool-result cards. A keyword and structure checklist, not a review verdict.*

[简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## What it does

- **`grant_check`** — checks 26 items in the built-in starter pack: project title, abstract, **science-question attribute A/B/C/D**, rationale, objectives, research content, research plan, technical route, innovation, feasibility, research foundation, working conditions, applicant/team, budget, budget basis, ethics, data sharing, quota, references, plus the key scientific question, annual plan, expected results, ongoing/completed projects, cooperating units and application code. It reports section-heading vs body matches, coverage, core missing items, attributes, project type and warnings for placeholders, duplicate headings and short/over-long sections. A hit carries a character locator; a missing item carries advice. It writes a sealed REP v1 record with character and quote anchors. Accepts `.md/.txt`; `.doc/.docx` when the Office kit is mounted; PDFs stay external (`dsh-doc-anchor`).
- **`grant_budget`** — checks categories, non-negative amounts, duplicates, direct/indirect/total arithmetic, per-item budget basis, and a lump-sum mode. It accepts structured items, budget text (a Markdown/pipe table or lines such as `设备费：35 万元`) or a workspace file. Categories and optional indirect-ratio limits are caller-supplied; a dated `policy` object is the recommended carrier. Default categories: **设备费 equipment, 业务费 operations, 劳务费 labour, 间接费用 indirect**.
- **`grant_pack`** — scans a materials directory recursively with explicit entry/depth limits: application text, budget sheet, ethics approval, commitment/declaration, CV, cooperation agreements, representative-output attachments. Empty rules are graded with advice; each file can match multiple kinds; optional SHA-256 per file; JSON + Markdown exports. A dated `requirements` policy can raise/lower missing-item severities for a project type.
- **`grant_report`** — combines check, optional budget, optional materials and cross-document checks into one sealed self-check report, with Markdown, JSON and SARIF exports and the sealed REP record.
- **`grant_crosscheck`** — compares budget numbers stated in the proposal with a budget result, warns when a budget was validated but is missing from the materials pack, and (when a text-readable application file is in the pack) compares the project name, applicant and project type, and checks annual-plan years against the declared research period.
- **`grant_eligibility`** — lists facts to confirm (age, title, degree, institution, project type, active projects, applications this year, restricted status, cooperating units, employment status). It accepts a dated question policy; it never decides eligibility or quota.
- **Optional surfaces** — a runtime `grant-cn` skill, a `/grant` command and Web tool-result cards. DSH 0.3.0-rc.3 Chat mode limits model tools to Web search and fetch; use Standard or PTC for the grant tools.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-light.svg" width="100%" alt="dsh-grant-cn structure: proposal text or a workspace path goes through 26 checklist items with locators and advice, then budget arithmetic and text parsing, then a recursive materials-pack scan; the outputs are JSON, Markdown, SARIF and a sealed REP record, and the final call stays with the applicant and the reviewers">
</picture>

*Structure: check → budget → pack; the 26-item starter checklist, the budget result and the materials report are separate outputs, while `grant_report` combines them into one sealed self-check report. None is a review verdict. The token labels inside the diagram are the real tool and field names, so the same picture serves all five languages.*

## What it does not do

- **No review judgement.** A keyword or heading hit ≠ an adequate argument; a different wording can be missed. The output does not predict "will it be funded".
- **No bundled policy numbers.** Indirect-cost ratios, quota rules and age/title eligibility are not encoded. `grant_budget` checks arithmetic and structure; ratio limits are caller-supplied (a dated policy is recommended). `grant_eligibility` only asks for facts. The starter pack's abstract/section-length limits are heuristic fields carried by the pack and can be overridden.
- **No PDF parsing.** Use `dsh-doc-anchor` to extract PDF text. Word needs the optional DSH Office kit or a conversion to `.md`/`.txt`.
- **No upload, no remote workspace.** Everything is read locally; a Session bound to a remote execution host fails loudly instead of reading a local path. The optional Office kit conversion is local and temporary.
- **No replacement for the official template.** The 26 items are a starter checklist, not the NSFC review form.
- **No content-level materials judgement, no page/font/figure formatting checks.** The materials scan classifies by file name, can recurse and hash, but does not read a document to decide whether it is adequate.

## Checklist items and severities

Core (missing = warning): project title, abstract, science-question attribute, rationale, objectives, research content, research plan, technical route, innovation, feasibility, research foundation, budget, budget basis, key scientific question, annual plan, expected results.

Non-core (missing = info): working conditions, applicant/team, ethics, data sharing, quota, references, ongoing projects, completed projects, cooperating units, application code.

The default pack is `nsfc-starter@grant-cn/v0.2.0`; it carries `asOf`, a source note, `abstractMaxChars` and `minSectionChars` limits, and a content fingerprint that is included in evidence identity. A custom JSON pack can override items, scheme filters and limits. The built-in pack applies the same 26 items to every project type; a custom pack item's `schemes` array selects per-type items.

## Tools

### `grant_check`

`{ text? | path?, persist?, scheme?, checklist? }` → `{ ok, analysis, evidenceId?, recordPath?, recordHash?, manifestHash? }`.

`analysis` includes sections, findings (with locator, heading/body match, section), attributes, project type, warnings, placeholders, checklist metadata and optional limits. `persist` defaults to the plugin config; a check writes a sealed REP record and verifies it before returning.

### `grant_budget`

`{ items? | text? | path?, totalDirect?, totalIndirect?, total?, categories?, indirectCategories?, fundingMode?, policy?, unit? }` → `{ ok, budget }`.

`budget.valid` means only that there is no fail-level issue. `policy` is `{ asOf, source?, indirectRatioMaxPercent?, indirectRatioMinPercent? }`; `asOf` is required.

### `grant_pack`

`{ path?, maxEntries?, depth?, hash?, requirements? }` → `{ ok, materials, exports: { json, markdown } }`.

`depth` is the maximum directory levels below the root (0 scans only the root); `maxEntries` bounds the visit count; `hash` computes SHA-256 per file. `requirements` is `{ asOf, source?, scheme?, required: { kind: severity } }`; it changes only missing-item severity.

### `grant_report`

`{ text? | path?, persist?, scheme?, checklist?, budget?, materials?, materialRequirements? }` → `{ ok, analysis, budget?, materials?, materialRequirements?, crosschecks, evidenceIds, reportId, exports: { markdown, json, sarif }, recordPath?, recordHash?, manifestHash? }`.

`budget` uses the same JSON shape as `grant_budget`; `materials` is a directory path; `materialRequirements` uses the `grant_pack` requirements shape. `grant_report` writes its files under `<root>/exports/grant-report-<id>/`.

### `grant_crosscheck`

`{ text? | path?, scheme?, checklist?, budget?, materials? }` → `{ ok, checks, analysis, budget?, materials? }`.

It compares explicit budget numbers it can extract (total/direct/indirect, with units); if none are found it says so. It can also report that a budget was checked but no budget file is in the materials pack, compare project name/applicant/project type when the materials pack contains a text-readable application file, and flag annual-plan years outside an explicitly declared research period.

### `grant_eligibility`

`{ facts?, policy? }` → `{ ok, questions, answered, required, unansweredRequired, policy?, note }`.

`facts` is a field-value object. `policy` is a dated question pack: `{ asOf, source?, id?, version?, questions: [{ id, field, question, required? }] }`. The result is a questionnaire, never an eligibility verdict.

### Optional `/grant` command

```text
/grant check <path>
/grant budget <path>
/grant pack [dir]
/grant report <path> [budget-path] [materials-dir]
/grant help
```

It runs without a model turn and is available only when the profile mounts `ctx.commands`.

### Verifying a sealed record

```sh
dsh-rep-verify <record.rep.json> --objects <REP store>/objects
```

When the plugin uses its local store, `<REP store>` is `<root>/store`. When `ctx.researchEvidence` is mounted, the objects live in that service's store. The check emits character anchors with quotes, so the verifier can also re-locate matched text.

### Error codes

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `NOT_A_DIRECTORY` · `TOO_LARGE` · `UNSUPPORTED_FILE` · `INVALID_CHECKLIST` · `CONVERSION_FAILED` · `REMOTE_HOST_UNSUPPORTED` · `PERMISSION_DENIED` · `IO_ERROR` · `STORE_ERROR`

Expected failures are thrown as a `HarnessError` subclass; bad cross-field arguments are `ToolArgsError` (`INVALID_ARGS`).

## Compatibility & install

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.4`**; the package gate ran with the 0.3.0-rc.4 toolchain and an isolated web-profile install/boot on 2026-12-18. Chat mode hides custom tools; use Standard or PTC. |
| Node | `^22.19.0 \|\| >=24.9.0` (tested `24.22.3`), ESM only |
| Peers | `@perrylink/dsh-research-core ^0.1.0`; `@deepseek-ai/dsh-error`; `@deepseek-ai/dsh-tools`; `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`; `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| Runtime dependencies | **zero** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-grant-cn
dsh --profile <name> --dump-config | grep dsh-grant-cn
```

## Configuration

| Key | Default | Meaning |
|---|---|---|
| `enabled` | `true` | `false` mounts nothing |
| `root` | `.grant-cn` | store, records and export root; a relative value follows the calling Session workspace |
| `workspaceRoot` | `process.cwd()` | fallback when no Session working directory is available (tests and library callers) |
| `maxChars` | `1000000` | character cap (over the cap fails, never truncates) |
| `persist` | `true` | whether checks write REP evidence and sealed records |
| `checklist` | `` | optional checklist pack JSON path, relative to the calling workspace |
| `packMaxEntries` | `2000` | maximum files one materials scan visits |
| `packMaxDepth` | `2` | maximum directory levels below the materials root |

## Security boundaries

- The proposal is read-only; writes happen only under `root`. A check with `persist: true` stores the proposal text in the REP object store, so keep `root` private and out of version control.
- `realpath` containment rejects symlink escapes; a Session on a remote execution host is explicitly refused.
- Over-limit input fails instead of being truncated; files are rejected by byte size before they are read; binary input is rejected.
- `.doc/.docx` conversion uses the optional DSH Office kit; PDF is rejected here and should be extracted with `dsh-doc-anchor`.
- The materials scan is read-only; hashing reads file bytes only when requested (and `grant_report` hashes as part of its report).
- The Web card consumes only persisted, bounded presentation metadata; it performs no I/O.

## Evaluation

The README hero is the historical real capture documented in `capture.json` and `docs/assets/dsh-grant-cn-tool-card-2026-12-13.png` (v0.1.13 capture, DSH v0.3.0-rc.1). It is kept as a real tool-result screenshot; the 0.2.0 output is richer because missing items and sealed-record paths now reach the model and the card.

The suite currently has **42 tests in 7 files** (updates in the test run are authoritative). It covers numbering and `（一）`/`（1）` headings, 26-item coverage, section/body warning paths, checklist packs and scheme filters, budget arithmetic and text parsing, sealed REP records and repeated checks, materials recursion/hash/limits, Office conversion with a fake kit, report exports, cross-document checks, eligibility questions, the `/grant` command, tool error contracts, client tool-view registration/render and the package manifest.

No benchmark is claimed: the ground truth is "would a human also call this item missing", which needs an adjudicated corpus; the current evidence is unit fixtures.

## Known limitations (v0.2)

- Chinese keyword/heading detection; English or mixed-language proposals will be missed in part.
- PDFs are not parsed; Word requires the Office kit or conversion.
- Eligibility and quota rules are not judged; the tool only asks for facts. Policy numbers are not bundled and must come from the current guide (use a dated policy object).
- The materials pack is classified by file name; content is not inspected. Cross-file checks see explicit numeric claims, the project-name/applicant/project-type fields when readable, and annual-plan years against the declared research period.
- Figure legibility, fonts, page counts and other formatting requirements are not checked.
- DSH Chat mode excludes custom model tools; use Standard or PTC.

## License

Apache-2.0. No third-party runtime code.

## 家族与致谢

<details>
<summary>展开全部插件</summary>

| 插件 | 状态 |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 已退役 — 见仓库 README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 已退役 — 见仓库 README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 已退役 — 见仓库 README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
