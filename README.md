# dsh-grant-cn

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Pre-submission preflight for Chinese grant proposals: 26-item starter checklist, budget arithmetic, recursive materials scan, cross-document checks, and sealed REP v1 reports.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)]()

![dsh-grant-cn historical real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-grant-cn-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,922**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-grant-cn)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### Try This First

> Run `grant_check` on `./proposal.md` and list all missing checklist items and placeholder warnings.

## Overview

`dsh-grant-cn` provides a structured pre-submission self-check for Chinese grant proposals (such as NSFC-style applications) inside DeepSeek Harness. It runs a configurable 26-item starter checklist with character locators, validates budget arithmetic and text tables, scans a materials folder recursively with optional SHA-256 hashing, cross-checks numbers and project metadata across files, and produces a combined sealed REP v1 self-check report.

## Quick Start

Install `dsh-research-core` and `dsh-grant-cn` into your DeepSeek Harness profile:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-grant-cn
```

Run `grant_check` on your proposal text (`.md`/`.txt`, or `.doc`/`.docx` when the optional DSH Office kit is mounted), validate figures with `grant_budget`, scan attachments with `grant_pack`, or combine everything via `grant_report` (or `/grant report <path>`) — for example, ask in chat: *"Run `grant_check` on `./proposal.md` and list all missing checklist items and placeholder warnings."*

> **Format note**: `.md` and `.txt` work out of the box; `.doc`/`.docx` require the optional DSH Office kit, and `.pdf` files must be converted to text/Markdown first.

## Core Capabilities

- **26-Item Starter Checklist (`grant_check`)**: Checks 16 core items (title, abstract, science-question attribute A/B/C/D, rationale, objectives, content, plan, technical route, innovation, feasibility, foundation, budget, budget basis, key scientific question, annual plan, expected results) and 10 non-core items, flagging placeholders, duplicate headings, and short/over-long sections while writing a sealed REP v1 record.
- **Budget Arithmetic & Parsing (`grant_budget`)**: Validates categories (`设备费`, `业务费`, `劳务费`, `间接费用` by default), non-negative values, duplicates, direct/indirect/total arithmetic, per-item basis, lump-sum mode, and caller-supplied dated ratio policies.
- **Recursive Materials Scan (`grant_pack`)**: Classifies application text, budget sheet, ethics approval, declarations, CVs, cooperation agreements, and representative outputs with configurable depth/entry caps and optional SHA-256 hashing.
- **Cross-Document Checks & Combined Report (`grant_crosscheck`, `grant_report`)**: Reconciles stated budget numbers, project metadata, and annual-plan years across files, exporting Markdown, JSON, SARIF 2.1.0, and a sealed REP v1 record.
- **Eligibility Fact Questionnaire (`grant_eligibility`) & Optional Surfaces**: Lists required confirmation facts (age, title, active projects, cooperating units) without issuing an eligibility verdict; optionally mounts the `grant-cn` skill, `/grant` command, and Web tool-result cards.

## How It Works

![dsh-grant-cn preflight pipeline](docs/assets/dsh-grant-cn-flow-v5-light.svg)

1. `grant_check` parses the proposal into sections, evaluates the built-in `nsfc-starter@grant-cn/v0.2.0` pack (or a custom JSON pack), attaches character/quote anchors, and seals a REP v1 record.
2. `grant_budget` and `grant_pack` audit budget tables and attachment directories independently.
3. `grant_crosscheck` and `grant_report` reconcile numbers and metadata across artifacts and export Markdown, JSON, and SARIF under `<root>/exports/grant-report-<id>/`.

## Commands, Tools & UI

| Surface | Name | Purpose |
| --- | --- | --- |
| Tool | `grant_check` | Runs the 26-item proposal checklist with locators and seals a REP v1 record |
| Tool | `grant_budget` | Validates budget categories, direct/indirect/total arithmetic, and dated ratio policies |
| Tool | `grant_pack` | Recursively scans a materials directory with optional SHA-256 hashing |
| Tool | `grant_crosscheck` | Cross-checks budget figures, project metadata, and annual-plan years across files |
| Tool | `grant_report` | Combines check, budget, materials, and cross-checks into Markdown, JSON, SARIF, and REP |
| Tool | `grant_eligibility` | Generates a structured confirmation questionnaire from caller-supplied facts/policy |
| Command | `/grant` | Runs `check`, `budget`, `pack`, `report`, or `help` directly when `ctx.commands` is mounted |

## Configuration

Checklist packs, dated policy schemas, `/grant` subcommands, and error codes are documented in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Local-only execution**: Reads local workspace files only and refuses sessions bound to a remote execution host (`REMOTE_HOST_UNSUPPORTED`); never uploads proposal content.
- **Keyword & structure checklist only**: Does not issue funding predictions, review verdicts, or official eligibility rulings, and does not bundle official indirect-cost ratios or quota numbers.
- **PDF & Office formats**: PDFs should be extracted first via `dsh-doc-anchor`; `.doc`/`.docx` conversion requires the optional local DSH Office kit or prior conversion to `.md`/`.txt`.

## Compatibility

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- /automd:compat -->

## Extensions & Advanced Usage

- **Custom checklist packs**: Supply a custom JSON pack to override item rules, `schemes` filters, `abstractMaxChars`, and `minSectionChars`.
- **Offline seal verification**: Run `dsh-rep-verify <record.rep.json> --objects <REP store>/objects` to verify any sealed self-check report offline.

## FAQ

**Why don't grant tools appear in DeepSeek Harness Chat mode?**
DeepSeek Harness `0.3.0-rc.3+` Chat mode restricts model tools to web search and fetch; switch to Standard or PTC mode to invoke `grant_*` tools, or use `/grant`.

**Does `grant_eligibility` decide whether an applicant meets NSFC age or quota limits?**
No. It only structures the facts you need to confirm against the current year's official guide.

## Ecosystem & Interoperability

`dsh-grant-cn` pairs with `dsh-research-core`, `dsh-doc-anchor`, `dsh-irb`, `dsh-dmp`, `dsh-nsfc-form-check`, and `dsh-academic-workbench`. See all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm test
pnpm build
```

Licensed under the [Apache-2.0 License](LICENSE). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
<!-- /automd:footer -->
