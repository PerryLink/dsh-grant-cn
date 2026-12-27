# dsh-grant-cn

**中文基金申请书提交前自查工具：提供 26 项起步清单、预算算术核验、递归材料包扫描、跨文件一致性检查与密封 REP v1 报告。**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

[English](README-en.md)

![dsh-grant-cn 在 DeepSeek Harness Web UI 中的历史实拍工具结果卡片](docs/assets/dsh-grant-cn-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,922**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-grant-cn)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-grant-cn` 为 DeepSeek Harness 提供面向中文基金申请书（如国家自然科学基金风格申报书）的提交前结构化自查能力。它内置可配置的 26 项起步清单与字符定位器，支持预算表算术与文本解析、附件材料包递归扫描与 SHA-256 哈希、跨文件数据一致性核对，并输出合并后的密封 REP v1 自查报告。

## 快速上手

在 DeepSeek Harness 配置中安装核心协议与本插件：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-grant-cn
```

对申报书文本（`.md`/`.txt`，挂载可选 DSH Office 套件时支持 `.doc`/`.docx`）运行 `grant_check`，调用 `grant_budget` 核对预算，用 `grant_pack` 扫描附件目录，或通过 `grant_report`（及 `/grant report <path>`）一键生成综合自查报告（例如直接发送：“用 `grant_check` 检查 `./proposal.md`，列出缺失的清单项和占位符告警”）。

> **文件格式提示**：`.md` / `.txt` 开箱支持；`.doc` / `.docx` 需挂载可选 DSH Office 套件；`.pdf` 需先转为文本或 Markdown 后再核查。

## 核心能力

- **26 项起步清单核查（`grant_check`）**：覆盖 16 项核心项（题目、摘要、科学问题属性 A/B/C/D、立项依据、研究目标、研究内容、研究方案、技术路线、特色与创新、可行性、研究基础、预算、预算说明、关键科学问题、年度计划、预期成果）与 10 项非核心项，识别占位符、重复标题与过短/过长章节并写入密封 REP v1 记录。
- **预算算术与文本解析（`grant_budget`）**：支持结构化条目、Markdown/管道表格或中文文本行（如 `设备费：35 万元`），核验默认科目（设备费、业务费、劳务费、间接费用）、非负性、重项、直接/间接/合计加总、包干制模式及调用方传入的带日期比例政策。
- **递归材料包扫描（`grant_pack`）**：在深度与条目数上限内扫描正文、预算表、伦理批件、承诺书、简历、合作协议与代表作附件，支持按需计算 SHA-256 并导出 JSON/Markdown。
- **跨文件核对与综合报告（`grant_crosscheck`、`grant_report`）**：比对正文预算与预算表、附件清单、项目名称/申请人/类别及年度计划起止年份，导出 Markdown、JSON、SARIF 2.1.0 与密封 REP 记录。
- **资格要素核对表（`grant_eligibility`）与可选界面**：列出需人工确认的申报要素（年龄、职称、在研项目、合作单位等）而不作资格裁定；按需挂载 `grant-cn` 技能、`/grant` 命令与 Web 工具结果卡片。

## 工作原理

![dsh-grant-cn 基金自查流程图](docs/assets/dsh-grant-cn-flow-v5-light.svg)

1. `grant_check` 解析申报书章节，按内置 `nsfc-starter@grant-cn/v0.2.0` 清单（或自定义 JSON 清单）逐项定位并封存 REP v1 记录。
2. `grant_budget` 与 `grant_pack` 分别完成预算算术校验与附件目录清点。
3. `grant_crosscheck` 与 `grant_report` 汇总跨文件核对结果，并将 Markdown、JSON 与 SARIF 报告写入 `<root>/exports/grant-report-<id>/`。

## 命令、工具与界面

| 入口类型 | 名称 | 用途 |
| --- | --- | --- |
| 工具 | `grant_check` | 执行 26 项申报书清单核查、记录字符锚点并封存 REP v1 记录 |
| 工具 | `grant_budget` | 核验预算科目、直接/间接/总额算术及带日期比例规则 |
| 工具 | `grant_pack` | 递归扫描申报材料目录并按需计算文件 SHA-256 |
| 工具 | `grant_crosscheck` | 跨文件比对预算数字、项目元数据与年度计划起止年份 |
| 工具 | `grant_report` | 合并正文、预算、材料与跨文件核对结果，输出 Markdown/JSON/SARIF 与密封 REP |
| 工具 | `grant_eligibility` | 根据传入事实与政策包生成申报资格待确认要素清单 |
| 斜杠命令 | `/grant` | 在挂载 `ctx.commands` 时直接运行 `check`、`budget`、`pack`、`report`、`help` |

## 配置

自定义清单包、带日期政策对象格式、`/grant` 子命令与错误码详情，请参阅 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地运行**：仅读取本地工作区文件，遇到绑定远端执行宿主的会话会明确拒绝（`REMOTE_HOST_UNSUPPORTED`），绝不上传申报书内容。
- **结构与关键词自查边界**：不给出评审结论、资助预测或官方资格裁定，也不内置可能随年度调整的官方间接经费比例或限项数字。
- **文件格式边界**：PDF 请先通过 `dsh-doc-anchor` 提取文本；Word（`.doc`/`.docx`）需挂载可选本地 DSH Office 套件或先转为 `.md`/`.txt`。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1` · Node.js `>=24.9.0 <25 || >=26.13.1` · 系统：Windows / macOS / Linux · 许可证：Apache-2.0
<!-- automd:compat -->

## 扩展与进阶

- **自定义清单包**：通过自定义 JSON 清单覆写条目规则、按项目类别（`schemes`）过滤条目，以及调整摘要字数上限与章节最短长度。
- **离线验证封签**：使用 `dsh-rep-verify <record.rep.json> --objects <REP store>/objects` 离线复核任意密封自查记录。

## FAQ

**为什么在 DeepSeek Harness Chat 模式下看不到 `grant_*` 工具？**
DSH `0.3.0-rc.3+` 的 Chat 模式仅开放网页检索与抓取工具；请切换至 Standard 或 PTC 模式，或直接使用 `/grant` 命令。

**`grant_eligibility` 会直接判断申请人是否超龄或超项吗？**
不会。它仅梳理需要对照当年官方指南逐项核实的事实清单，不作资格裁定。

## 生态与互操作

`dsh-grant-cn` 可与 `dsh-research-core`、`dsh-doc-anchor`、`dsh-irb`、`dsh-dmp`、`dsh-nsfc-form-check` 及 `dsh-academic-workbench` 协同使用。完整 99 个插件目录请参阅 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm test
pnpm build
```

基于 [Apache-2.0 许可证](LICENSE) 开源。社区插件，与 DeepSeek 官方无关。

<!-- automd:footer -->
