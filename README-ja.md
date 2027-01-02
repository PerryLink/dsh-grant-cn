# dsh-grant-cn

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**中国向け研究助成金申請書の提出前プリフライト：26 項目のスターターチェックリスト、予算検算、添付資料の再帰スキャン、文書間クロスチェック、封印済み REP v1 レポート。**

![dsh-grant-cn ツール結果カード](docs/assets/dsh-grant-cn-tool-card-2026-12-13.png)

### まず試してみる

> `./proposal.md` に対して `grant_check` を実行し、不足しているチェック項目とプレースホルダー警告を一覧表示して。

## 概要

`dsh-grant-cn` は、DeepSeek Harness 上で中国向け研究助成金申請書（NSFC 形式など）の提出前セルフチェックを構造化して実行するプラグインです。文字位置ロケーター付きのカスタマイズ可能な 26 項目スターターチェックリスト、予算検算およびテキスト表解析、オプションの SHA-256 ハッシュ付き再帰資料スキャン、ファイル間の数値・メタデータ照合を行い、封印済み REP v1 レポートを出力します。

## クイックスタート

DeepSeek Harness プロファイルに `dsh-research-core` と `dsh-grant-cn` をインストールします。

```bash
dsh plugin --profile <name> add dsh-research-core dsh-grant-cn
```

申請書テキスト（`.md`/`.txt`、またはオプションの DSH Office キット導入時は `.doc`/`.docx`）に `grant_check` を実行し、`grant_budget` で予算検証、`grant_pack` で添付スキャン、`grant_report`（または `/grant report <path>`）で統合レポートを生成します。

> **形式メモ**：`.md` と `.txt` はそのまま動作します。`.doc`/`.docx` にはオプションの DSH Office キットが必要で、`.pdf` は事前にテキストまたは Markdown へ変換する必要があります。

## 主な機能

- **26 項目スターターチェックリスト（`grant_check`）**：16 のコア項目（題目、要旨、科学問題属性 A/B/C/D、立項根拠、目標、内容、計画、技術ルート、独自性、実現可能性、研究基盤、予算、予算根拠、重要科学問題、年次計画、期待成果）と 10 の非コア項目を検査し、プレースホルダー、重複見出し、短すぎ／長すぎセクションを検出しつつ REP v1 記録を封印します。
- **予算検算・解析（`grant_budget`）**：既定科目（`设备费`、`业务费`、`劳务费`、`间接费用`）、非負値、重複、直接費／間接費／合計の検算、項目別根拠、一括方式、呼び出し側が指定する日付付き比率ポリシーを検証します。
- **添付資料の再帰スキャン（`grant_pack`）**：申請書本文、予算表、倫理承認、宣誓書、履歴書、協力合意書、代表業績を分類し、深さ・件数上限とオプションの SHA-256 ハッシュに対応します。
- **文書間照合・統合レポート（`grant_crosscheck`、`grant_report`）**：予算額、プロジェクトメタデータ、年次計画年をファイル間で照合し、Markdown・JSON・SARIF 2.1.0・封印済み REP v1 を出力します。
- **応募資格確認シート（`grant_eligibility`）と任意サーフェス**：年齢・職位・進行中課題・協力機関など確認すべき事実を整理（合否判定は行いません）。任意で `grant-cn` スキル、`/grant` コマンド、Web ツール結果カードを利用できます。

## 動作の仕組み

![dsh-grant-cn プリフライトパイプライン](docs/assets/dsh-grant-cn-flow-v5-light.svg)

1. `grant_check` が申請書をセクション分割し、組み込み `nsfc-starter@grant-cn/v0.2.0` パック（またはカスタム JSON パック）で評価して文字・引用アンカーを付与し、REP v1 記録を封印します。
2. `grant_budget` と `grant_pack` が予算表と添付ディレクトリをそれぞれ独立して監査します。
3. `grant_crosscheck` と `grant_report` が成果物間の数値とメタデータを照合し、`<root>/exports/grant-report-<id>/` に Markdown・JSON・SARIF を出力します。

## コマンド・ツール・UI

| サーフェス | 名称 | 用途 |
| --- | --- | --- |
| ツール | `grant_check` | ロケーター付き 26 項目チェックを実行し REP v1 記録を封印 |
| ツール | `grant_budget` | 予算科目、直接／間接／合計の検算、日付付き比率ポリシーを検証 |
| ツール | `grant_pack` | オプションの SHA-256 ハッシュ付きで資料ディレクトリを再帰スキャン |
| ツール | `grant_crosscheck` | ファイル間の予算数値、メタデータ、年次計画年を照合 |
| ツール | `grant_report` | チェック・予算・資料・照合を統合し Markdown/JSON/SARIF/REP を出力 |
| ツール | `grant_eligibility` | 指定された事実・ポリシーから構造化確認質問票を生成 |
| コマンド | `/grant` | `ctx.commands` 有効時に `check`/`budget`/`pack`/`report`/`help` を直接実行 |

## 設定

チェックリストパック、日付付きポリシースキーマ、`/grant` サブコマンド、エラーコードは [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **ローカル専用実行**：ローカルワークスペースのファイルのみを読み取り、リモート実行ホストに紐づくセッションは拒否（`REMOTE_HOST_UNSUPPORTED`）します。申請書内容を外部送信しません。
- **キーワード・構造チェックのみ**：採択予測、査読判定、公式な応募資格判断は行わず、公式の間接費率や制限件数も同梱しません。
- **PDF・Office 形式**：PDF は先に `dsh-doc-anchor` で抽出してください。`.doc`/`.docx` の変換にはローカルのオプション DSH Office キット、または事前の `.md`/`.txt` 変換が必要です。

## 互換性

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応）· Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · ライセンス: Apache-2.0

## 拡張と高度な使い方

- **カスタムチェックリストパック**：カスタム JSON パックを指定して項目ルール、`schemes` フィルタ、`abstractMaxChars`、`minSectionChars` を上書きできます。
- **オフライン封印検証**：`dsh-rep-verify <record.rep.json> --objects <REP store>/objects` を実行して封印済みセルフチェックレポートをオフライン検証できます。

## よくある質問

**DeepSeek Harness の Chat モードで `grant_*` ツールが表示されないのはなぜですか？**
DeepSeek Harness `0.3.0-rc.3+` の Chat モードはモデルツールを Web 検索・取得に限定しているため、Standard または PTC モードへ切り替えるか `/grant` を使用してください。

**`grant_eligibility` は NSFC の年齢制限や課題数制限を満たすか判定しますか？**
いいえ。当年度の公式ガイドに照らして確認すべき事実を構造化するのみです。

## エコシステムと相互運用性

`dsh-grant-cn` は `dsh-research-core`、`dsh-doc-anchor`、`dsh-irb`、`dsh-dmp`、`dsh-nsfc-form-check`、`dsh-academic-workbench` と連携します。全プラグイン一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 License](LICENSE) の下で公開されています。コミュニティプラグインであり、DeepSeek とは公式な関係はありません。
