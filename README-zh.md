<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-tool-card-2026-12-13.png" width="100%" alt="dsh-grant-cn 历史真实工具结果卡片：DeepSeek Harness Web UI 中 grant_check 工具调用展开后的输入与 19 项运行输出">

<sub>历史真实截图（v0.1.13 截取、DSH v0.3.0-rc.1、19 项清单）：`grant_check` 工具卡片显示 19/19、属性 C、项目类型其他，同一轮还有预算（直接 35 + 间接 6 = 41）和材料包（4 个文件、2 个问题）。不是示意图。0.2.0 的 render 更详细，会给出缺失项和密封记录路径；这里保留旧截图用于连续性。</sub>

# dsh-grant-cn

当前版本 `0.2.2`。

**投稿/申报前：本子的清单是否真的齐、预算算术是否对、材料包是否装好、正文数字与预算是否一致？**

*面向中文基金申请书（国家自然科学基金等）的提交前检查：26 项起步清单、章节感知分析、预算算术与文本解析、递归材料包扫描、通过可选 DSH Office kit 读取 `.doc/.docx`、跨文件检查、合并密封自查报告，以及可选的 skill、`/grant` 命令与 Web 工具结果卡片。关键词/结构清单，不是评审结论。*

[English](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## 它做什么

- **`grant_check`** —— 默认检查 26 项：项目名称、摘要、**科学问题属性 A/B/C/D**、立项依据、研究目标、研究内容、研究方案、技术路线、创新、可行性、研究基础、工作条件、申请人/团队、经费预算、预算说明、伦理、数据共享、限项、参考文献，以及拟解决的关键科学问题、年度研究计划、预期研究结果、在研/已完成项目、合作单位、申请代码。输出区分“章节标题命中”和“正文提及”，并给出覆盖率、核心缺失项、属性、项目类型、占位符、重复章节和章节过短/摘要超长提醒。命中带字符定位；缺失带建议；写入带字符/引用锚点的密封 REP v1 记录。支持 `.md/.txt`；有 DSH Office kit 时支持 `.doc/.docx`；PDF 仍交给 `dsh-doc-anchor`。
- **`grant_budget`** —— 检查科目、非负金额、重复、直接/间接/合计算术、逐项测算依据，并支持包干制标记。接受结构化 `items`、预算文本（Markdown/管道表格或“设备费：35 万元”这样的行）或工作区文件。科目和可选的间接费用比例阈值由调用方提供，推荐用带日期的 `policy` 对象携带。默认科目：**设备费、业务费、劳务费、间接费用**。
- **`grant_pack`** —— 递归扫描材料目录，显式限制文件数与深度：申请书正文、预算表、伦理批件、承诺书/声明、简历、合作协议、代表性成果附件；缺失项分级 + 建议；一个文件可匹配多个类型；可选 SHA-256；输出 JSON + Markdown。带日期的 `requirements` 政策可按项目类型提高/降低缺失项严重级别。
- **`grant_report`** —— 把清单检查、可选预算、可选材料包和跨文件检查合成一份密封自查报告，写出 Markdown、JSON、SARIF 与 REP 记录。
- **`grant_crosscheck`** —— 比较正文中的经费数字与预算结果；预算已校验但材料包中没有预算表时给出提醒；材料包有可读申请书时比较项目名称/申请人/项目类型；研究期限与年度计划都列出年份时检查年份范围。
- **`grant_eligibility`** —— 整理需要确认的事实（年龄、职称、学位、依托单位、项目类型、在研项目、本年申请数量、限制情形、合作单位、在职/在站/在读状态）；可接收带日期的政策问题包；不判定资格或限项。
- **可选能力** —— `grant-cn` runtime skill、`/grant` 命令、Web 工具结果卡片。DSH 0.3.0-rc.3 的 Chat 模式只暴露 Web 搜索/抓取工具；请用 Standard 或 PTC 调用 grant 工具。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-grant-cn/main/docs/assets/dsh-grant-cn-flow-v5-light.svg" width="100%" alt="dsh-grant-cn 结构图：本子文本或工作区路径先经过 26 项检查（带定位与建议），再做预算算术和文本解析，最后做递归材料包扫描；输出 JSON、Markdown、SARIF 与密封 REP 记录，最终判断仍由申请人与评审做出">
</picture>

*结构：检查 → 预算 → 材料包；26 项起步清单、预算结果和材料报告是三条独立输出，`grant_report` 可把它们合成一份密封自查报告。没有一条是评审结论。图内只有工具名与字段名，五语共用同一张结构图。*

## 它不做什么

- **不做评审判断。** 关键词或章节标题命中 ≠ 论证充分；换一种写法可能漏报。输出不预测“能否中标”。
- **不内置政策数字。** 间接费用比例、限项规则、年龄/职称资格都不写死；`grant_budget` 只校验算术和结构，比例阈值由调用方提供（推荐用带日期的政策对象）；`grant_eligibility` 只整理事实，不判定资格。起步清单自带的摘要/章节长度限制是清单内的启发式字段，可以覆盖。
- **不解析 PDF。** PDF 请先用 `dsh-doc-anchor` 抽文本。Word 需要可选的 DSH Office kit，或先转成 `.md/.txt`。
- **不上传、不读写远程工作区。** 所有操作都在本地；绑定远程执行主机的 Session 会明确失败，而不是静默读本地路径。Office kit 转换是本地、临时的。
- **不替代官方模板。** 26 项是起步清单，不是基金委评审表。
- **不判断材料内容合规，也不检查页数/字体/图表排版。** 材料包按文件名分类，可递归和算哈希，但不会读文档内容来评判“写得对不对”。

## 检查项与严重级别

核心项（缺失为 warning）：项目名称、摘要、科学问题属性、立项依据、研究目标、研究内容、研究方案、技术路线、创新点、可行性、研究基础、经费预算、预算说明、拟解决的关键科学问题、年度研究计划、预期研究结果。

非核心项（缺失为 info）：工作条件、申请人/团队、伦理、数据共享、限项、参考文献、在研项目、完成基金项目、合作单位、申请代码。

默认清单是 `nsfc-starter@grant-cn/v0.2.0`，带 `asOf`、来源说明、摘要/章节长度限制和内容指纹；指纹进入证据身份。可用自定义 JSON 清单包覆盖条目、项目类型过滤和限制。内置清单对所有项目类型使用同一 26 项；自定义清单项的 `schemes` 可按项目类型筛选。

## 工具

### `grant_check`

`{ text? | path?, persist?, scheme?, checklist? }` → `{ ok, analysis, evidenceId?, recordPath?, recordHash?, manifestHash? }`。

`analysis` 含 sections、findings（定位、章节/正文标记、所在章节）、attributes、scheme、warnings、placeholders、checklist 元数据和可选 limits。`persist` 默认取插件配置；检查会写入密封 REP 记录并在返回前验证。

### `grant_budget`

`{ items? | text? | path?, totalDirect?, totalIndirect?, total?, categories?, indirectCategories?, fundingMode?, policy?, unit? }` → `{ ok, budget }`。

`budget.valid` 只表示没有 fail 级问题。`policy` 形如 `{ asOf, source?, indirectRatioMaxPercent?, indirectRatioMinPercent? }`，其中 `asOf` 必填。

### `grant_pack`

`{ path?, maxEntries?, depth?, hash?, requirements? }` → `{ ok, materials, exports: { json, markdown } }`。

`depth` 是根目录以下的递归层数（0 只扫根目录）；`maxEntries` 限制访问文件数；`hash` 为每个文件计算 SHA-256。`requirements` 形如 `{ asOf, source?, scheme?, required: { kind: severity } }`，只改变缺失项严重级别。

### `grant_report`

`{ text? | path?, persist?, scheme?, checklist?, budget?, materials?, materialRequirements? }` → `{ ok, analysis, budget?, materials?, materialRequirements?, crosschecks, evidenceIds, reportId, exports: { markdown, json, sarif }, recordPath?, recordHash?, manifestHash? }`。

`budget` 与 `grant_budget` 使用同一 JSON 结构；`materials` 是材料目录路径；`materialRequirements` 与 `grant_pack` 的 `requirements` 同形。报告文件写在 `<root>/exports/grant-report-<id>/`。

### `grant_crosscheck`

`{ text? | path?, scheme?, checklist?, budget?, materials? }` → `{ ok, checks, analysis, budget?, materials? }`。

只比较能从正文中明确提取的经费数字（总经费/直接费用/间接费用，带单位）；抽不到时会说“未比较”。也可以提示“预算已校验但材料包无预算表”，并在材料包中有可读申请书时比较项目名称/申请人/项目类型；研究期限与年度计划都列出年份时检查年份范围。

### `grant_eligibility`

`{ facts?, policy? }` → `{ ok, questions, answered, required, unansweredRequired, policy?, note }`。

`facts` 是字段到值的对象。`policy` 是带日期的问题包：`{ asOf, source?, id?, version?, questions: [{ id, field, question, required? }] }`。结果只是问题清单，永远不会是资格判定。

### 可选的 `/grant` 命令

```text
/grant check <path>
/grant budget <path>
/grant pack [dir]
/grant report <path> [budget-path] [materials-dir]
/grant help
```

不产生 model turn；只在 profile 挂载了 `ctx.commands` 时可用。

### 验证密封记录

```sh
dsh-rep-verify <record.rep.json> --objects <REP 存储>/objects
```

插件使用本地 store 时，`<REP 存储>` 是 `<root>/store`；挂载了 `ctx.researchEvidence` 时，对象在对应服务的 store。检查写出的字符锚点带引用文本，验证器可以重新定位命中文字。

### 错误码

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `NOT_A_DIRECTORY` · `TOO_LARGE` · `UNSUPPORTED_FILE` · `INVALID_CHECKLIST` · `CONVERSION_FAILED` · `REMOTE_HOST_UNSUPPORTED` · `PERMISSION_DENIED` · `IO_ERROR` · `STORE_ERROR`

预期失败以 `HarnessError` 子类抛出；跨字段参数错误用 `ToolArgsError`（`INVALID_ARGS`）。

## 兼容性与安装

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.4`**；2026-12-18 用 0.3.0-rc.4 工具链跑过包级门禁，并在隔离 web profile 中安装、启动验证（客户端模块进入启动图）。Chat 模式隐藏自定义工具，请用 Standard 或 PTC。 |
| Node | `^22.19.0 \|\| >=24.9.0`（实测 `24.22.3`），仅 ESM |
| Peer 依赖 | `@perrylink/dsh-research-core ^0.1.0`；`@deepseek-ai/dsh-error`；`@deepseek-ai/dsh-tools`；`@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`；`@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| 运行时依赖 | **零** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-grant-cn
dsh --profile <name> --dump-config | grep dsh-grant-cn
```

## 配置

| 键 | 默认值 | 含义 |
|---|---|---|
| `enabled` | `true` | `false` 不挂载 |
| `root` | `.grant-cn` | 存储、记录、导出根；相对值跟随调用 Session 的工作区 |
| `workspaceRoot` | `process.cwd()` | 没有 Session 工作目录时的回退（测试/库调用） |
| `maxChars` | `1000000` | 字符上限（超限失败，不截断） |
| `persist` | `true` | 是否写入 REP 证据与密封记录 |
| `checklist` | 空 | 可选的清单包 JSON 路径，相对于调用工作区 |
| `packMaxEntries` | `2000` | 一次材料扫描最多访问的文件数 |
| `packMaxDepth` | `2` | 材料根目录以下的最大递归层数 |

## 安全边界

- 本子只读；写入只发生在 `root` 下。`persist: true` 时本子文本会写入 REP 对象库，请让 `root` 保持私有、不要提交到版本库。
- `realpath` 路径包含检查拒绝符号链接逃逸；绑定远程执行主机的 Session 被明确拒绝。
- 超限失败而非截断；读取前先按字节上限拒绝；二进制输入被拒绝。
- `.doc/.docx` 转换使用可选的 DSH Office kit；PDF 在这里被拒绝，应先用 `dsh-doc-anchor` 抽取。
- 材料包只读；只有请求（或 `grant_report`）时才读取文件字节计算哈希。
- Web 卡片只消费已持久化的有界 presentation metadata，不做任何 I/O。

## 评测

README 的 hero 是 `capture.json` 记录的历史真实截图（v0.1.13 截取、DSH v0.3.0-rc.1），保留作为真实工具结果截图；0.2.0 的 render 更详细，因为缺失项和密封记录路径现在会进入模型与卡片。

当前测试套件为 **7 个文件、42 个测试**（以测试运行结果为准）。覆盖：中文编号与 `（一）`/`（1）` 标题、26 项完整命中、章节/正文提醒路径、清单包与项目类型过滤、预算算术与文本解析、密封 REP 记录与重复检查、材料递归/哈希/上限、Office 转换（fake kit）、报告导出、跨文件检查、资格问题清单、`/grant` 命令、工具错误契约、客户端卡片注册/渲染和包清单。

不声称基准测试结果：真值是“人工是否也认为该条缺失”，需要裁决语料；当前证据是单元 fixture。

## 已知限制（v0.2）

- 中文关键词/章节检测；英文或中英混排本子会漏掉一部分。
- PDF 不解析；Word 需要 Office kit 或先转换。
- 资格与限项规则不判定，只整理事实；政策数字不内置，必须来自当年指南（用带日期的政策对象）。
- 材料包按文件名分类，不检查内容；跨文件检查比较正文中明确出现的数字，以及可读时的项目名称/申请人/项目类型字段，并在双方都有年份时核对研究期限与年度计划。
- 不检查图表清晰度、字体、页数等格式要求。
- DSH Chat 模式不提供自定义模型工具；请用 Standard 或 PTC。

## 许可

Apache-2.0。运行时不含第三方代码。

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
