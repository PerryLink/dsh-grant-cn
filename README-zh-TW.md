# dsh-grant-cn

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**中文基金申請書提交前預檢外掛：提供 26 項可設定起步清單、預算算術與文本解析、遞迴材料包掃描、跨檔案核對與密封 REP v1 自查報告。**

![dsh-grant-cn 工具結果卡片示意](docs/assets/dsh-grant-cn-tool-card-2026-12-13.png)

### 先試這一句

> 對 `./proposal.md` 執行 `grant_check`，列出所有缺漏清單項目與佔位符警告。

## 概述

`dsh-grant-cn` 在 DeepSeek Harness 中為中文基金申請書（例如 NSFC 風格申請書）提供結構化的提交前自查流程。外掛內建可設定的 26 項起步清單並附帶字元定位，能驗證預算算術與文字表格、遞迴掃描材料目錄並選擇性計算 SHA-256 雜湊、跨檔案核對金額與計畫中繼資料，最終輸出密封的 REP v1 綜合自查報告。

## 快速開始

在 DeepSeek Harness 設定檔中安裝 `dsh-research-core` 與 `dsh-grant-cn`：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-grant-cn
```

對申請書文字檔（`.md`/`.txt`，或於掛載選用 DSH Office 工具組時支援 `.doc`/`.docx`）執行 `grant_check`，使用 `grant_budget` 驗證預算數字，以 `grant_pack` 掃描附件，或以 `grant_report`（或 `/grant report <path>`）整合輸出。

> **格式說明**：`.md` 與 `.txt` 開箱即用；`.doc`/`.docx` 需掛載選用 DSH Office 工具組；`.pdf` 須先轉為純文字或 Markdown。

## 核心能力

- **26 項起步清單（`grant_check`）**：檢查 16 項核心條目（題目、摘要、科學問題屬性 A/B/C/D、立項依據、研究目標、研究內容、研究方案、技術路線、特色與創新、可行性分析、研究基礎、預算、預算說明、關鍵科學問題、年度研究計畫、預期研究成果）與 10 項非核心條目，標記佔位符、重複標題與過短／過長章節，並寫入密封 REP v1 紀錄。
- **預算算術與解析（`grant_budget`）**：驗證預設科目（`设备费`、`业务费`、`劳务费`、`间接费用`）、非負數值、重複項、直接／間接／總額算術、逐項依據、包乾制模式與呼叫端提供的帶日期比例規則。
- **遞迴材料包掃描（`grant_pack`）**：分類申請書正文、預算表、倫理審查、聲明、簡歷、合作協議與代表性成果，支援可設定深度與條目上限及選用 SHA-256 雜湊。
- **跨檔案核對與綜合報告（`grant_crosscheck`、`grant_report`）**：跨檔案比對預算金額、計畫中繼資料與年度計畫年份，匯出 Markdown、JSON、SARIF 2.1.0 與密封 REP v1 紀錄。
- **資格事實確認表（`grant_eligibility`）與選用介面**：列出須確認事實（年齡、職稱、在研項目、合作單位）而不做資格裁定；可選掛載 `grant-cn` 技能、`/grant` 指令與 Web 工具結果卡片。

## 運作流程

![dsh-grant-cn 預檢管線](docs/assets/dsh-grant-cn-flow-v5-light.svg)

1. `grant_check` 將申請書解析為章節，套用內建 `nsfc-starter@grant-cn/v0.2.0` 清單包（或自訂 JSON 清單包），附加字元／引文錨點並密封 REP v1 紀錄。
2. `grant_budget` 與 `grant_pack` 各自獨立稽核預算表與附件目錄。
3. `grant_crosscheck` 與 `grant_report` 跨檔案核對數字與中繼資料，並在 `<root>/exports/grant-report-<id>/` 匯出 Markdown、JSON 與 SARIF。

## 指令、工具與介面

| 介面 | 名稱 | 用途 |
| --- | --- | --- |
| 工具 | `grant_check` | 執行 26 項申請書清單檢查並附加定位與密封 REP v1 紀錄 |
| 工具 | `grant_budget` | 驗證預算科目、直接／間接／總額算術與帶日期比例規則 |
| 工具 | `grant_pack` | 遞迴掃描材料目錄並選擇性計算 SHA-256 雜湊 |
| 工具 | `grant_crosscheck` | 跨檔案核對預算數字、計畫中繼資料與年度計畫年份 |
| 工具 | `grant_report` | 整合清單、預算、材料與跨檔案核對並匯出 Markdown、JSON、SARIF 與 REP |
| 工具 | `grant_eligibility` | 依據呼叫端提供的事實／規則產生結構化確認問卷 |
| 指令 | `/grant` | 於掛載 `ctx.commands` 時直接執行 `check`、`budget`、`pack`、`report` 或 `help` |

## 設定

清單包、帶日期規則結構、`/grant` 子指令與錯誤碼詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **僅本機執行**：僅讀取本機工作區檔案，拒絕綁定遠端執行主機的工作階段（`REMOTE_HOST_UNSUPPORTED`），絕不上傳申請書內容。
- **僅做關鍵字與結構檢查**：不提供資助預測、評審結論或官方資格裁定，亦不內建官方間接費用比例或限項數字。
- **PDF 與 Office 格式**：PDF 建議先透過 `dsh-doc-anchor` 擷取；`.doc`/`.docx` 轉換需選用本機 DSH Office 工具組或先轉為 `.md`/`.txt`。

## 相容性

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）· Node.js `^24.22.3 || >=26.13.1` · 作業系統：Windows / macOS / Linux · 授權：Apache-2.0

## 擴充與進階用法

- **自訂清單包**：提供自訂 JSON 清單包以覆寫條目規則、`schemes` 篩選、`abstractMaxChars` 與 `minSectionChars`。
- **離線密封驗證**：執行 `dsh-rep-verify <record.rep.json> --objects <REP store>/objects` 以離線驗證密封的自查報告。

## 常見問題

**為何在 DeepSeek Harness Chat 模式看不到 `grant_*` 工具？**
DeepSeek Harness `0.3.0-rc.3+` 的 Chat 模式將模型工具限制為網頁搜尋與擷取；請切換至 Standard 或 PTC 模式，或改用 `/grant`。

**`grant_eligibility` 會判斷申請人是否符合 NSFC 年齡或限項規定嗎？**
不會。它僅將你須對照當年度官方指南確認的事實整理成結構化問卷。

## 生態與互通

`dsh-grant-cn` 可搭配 `dsh-research-core`、`dsh-doc-anchor`、`dsh-irb`、`dsh-dmp`、`dsh-nsfc-form-check` 與 `dsh-academic-workbench` 使用。完整外掛家族見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm test
pnpm build
```

採用 [Apache-2.0 License](LICENSE) 授權。社群外掛，與 DeepSeek 無官方隸屬關係。
