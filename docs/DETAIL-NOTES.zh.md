# 中文基金申请书提交前检查

在 DeepSeek Harness 中对中文基金申请书做本地、确定性的提交前检查：读取本子与材料，报告结构和算术问题，并把证据封存为 REP v1 记录。它不是官方评审，也不预测能否中标。

## 工具

- `grant_check` —— 26 项起步清单（可用 JSON 清单包配置；支持项目类型过滤；区分章节标题与正文提及；提醒占位符、重复标题、章节过短和摘要超长）。支持 `.md/.txt`；有 DSH Office kit 时支持 `.doc/.docx`。写入带字符/引用锚点的密封 REP 记录。
- `grant_budget` —— 结构化预算、预算文本或工作区文件。检查科目、算术、逐项测算依据和包干制模式；可选间接比例阈值来自带日期的 `policy` 对象。
- `grant_pack` —— 递归材料扫描，带文件数/深度上限、多类型匹配和可选 SHA-256；输出 JSON 与 Markdown。带日期的 `requirements` 政策可按项目类型改变缺失项严重级别。
- `grant_report` —— 合并清单、可选预算、可选材料包和跨文件检查，输出 Markdown/JSON/SARIF 与一份密封自查报告。
- `grant_crosscheck` —— 比较正文中明确的经费数字与预算结果；材料包有可读申请书时比较项目名称/申请人/项目类型；研究期限与年度计划都列出年份时检查年份范围；并提示材料包缺少预算表。
- `grant_eligibility` —— 列出资格/限项所需确认的事实，可选用带日期的问题包；不判定资格。

可选能力只在 profile 提供相应服务时出现：`grant-cn` runtime skill、`/grant` 命令和 Web 工具结果卡片。

## 安装

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-grant-cn
```

Word 转换和可选 `ctx.researchEvidence` store 依赖 profile 挂载的服务。没有 Office kit 时，请先把文档转成 `.md`/`.txt`。PDF 不在这里解析，请用 `dsh-doc-anchor`。

## 使用

1. 先对申请书运行 `grant_check`，优先补核心缺失项。
2. 对预算表、文本或文件运行 `grant_budget`。
3. 对材料目录运行 `grant_pack`。
4. 需要一份密封自查报告时用 `grant_report`；需要比较正文与预算数字时用 `grant_crosscheck`。

DSH 0.3.0-rc.3 的 Chat 模式只提供 Web 工具，请用 Standard 或 PTC。profile 挂载 commands 时，`/grant` 可不产生 model turn 直接运行。

## 边界

- 关键词/标题检测可能漏掉换一种写法的章节；命中不代表论证充分。
- 不内置政策数字。请按当年指南和依托单位要求核对；提供阈值或问题时使用带日期的 policy/question 对象。
- 材料包按文件名分类，不判断内容；跨文件检查比较正文中明确出现的数字，以及在可读时比较项目名称/申请人/项目类型字段。
- `persist: true` 会把本子文本写入配置 `root` 下的 REP 对象库；请保持该目录私有、不要提交到版本库。
- 默认清单、工具描述和限制可能随版本变化；证据记录包含插件版本、清单指纹和锚点，便于以后再核对。
