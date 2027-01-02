# Changelog

## [Unreleased]

## [0.2.9] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.8] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.7] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.6] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.5] - 2026-12-22

- Migrate peer/dev dependency from scoped `@perrylink/dsh-research-core` to bare `dsh-research-core`.

## [0.2.4] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.3] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.2.2] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.1] - 2026-12-16

### Fixed

- Cross-document checks that read the materials application file now resolve its workspace-relative path from the resolved directory ID instead of comparing two possibly different workspace-root spellings. This fixes the missing project-name/applicant/type checks on macOS `/private/var` and Windows temp/junction paths. Added a symlinked-workspace regression test.

## [0.2.0] - 2026-12-16

### Added

- `grant_report`: combines the checklist, an optional budget check, an optional materials scan and cross-document checks into one sealed self-check report with Markdown, JSON and SARIF exports.
- `grant_crosscheck`: compares explicit budget numbers in the proposal with a budget result and reports a validated budget missing from the materials pack.
- `grant_crosscheck` also compares the project name, applicant and project type when the materials pack contains a text-readable application file.
- `grant_crosscheck` flags annual-plan years that fall outside an explicitly declared research period.
- `grant_eligibility`: collects eligibility/quota facts as questions, with an optional dated question policy; it never returns an eligibility verdict.
- Default starter checklist expanded to 26 items (key scientific question, annual plan, expected results, ongoing/completed projects, cooperating units and application code); checklist items can be filtered by project type.
- Checklist packs: JSON `checklist` path with `id`, `version`, `asOf`, `source`, `limits` and a content fingerprint; check evidence identity includes the pack.
- Section-aware analysis: heading vs body matches, warnings for body-only mentions, placeholder tokens, duplicate headings, short sections and an optional abstract-length limit.
- `grant_budget` accepts budget text or a workspace file (Markdown tables and `科目：金额 万元` lines), units, per-item basis checks, a lump-sum mode and optional dated `policy` thresholds.
- `grant_pack` recurses with configurable entry/depth limits, matches multiple material kinds per file and optionally hashes files; `grant_report` records the hashes.
- Optional dated material requirements (`requirements.asOf` + per-kind severity, optional `scheme`) let a caller encode project-type material policies; the scan only changes missing-item severities.
- Optional `.doc/.docx` text conversion through `ctx.officeKit`; PDF remains external (`dsh-doc-anchor`).
- Optional runtime `grant-cn` skill, `/grant` command and Web tool-result cards backed by bounded `presentationMeta`.
- Shared output schemas for analysis, budget, materials and cross-check results, so report/crosscheck outputs are typed for PTC callers.
- Sealed REP records use `seal()`/`verifyRecord()`, character/quote anchors, checklist fingerprints and artifacts; `dsh-rep-verify` documentation.

### Fixed

- Repeated checks of the same proposal no longer fail with `EVIDENCE_CONFLICT`: timestamps and evidence identity are stable for a given content/version, and plugin/checklist changes produce a new evidence id.
- Native-mode tool results now include actionable details (missing items and advice, failed budget checks, materials issues) instead of a one-line summary; PTC callers still receive the canonical JSON value.
- Workspace paths and relative `root` now follow the calling Session's working directory (`ctx.workingDirectory`); a remote execution host is refused explicitly instead of reading a local path.
- Expected failures are thrown as a `GrantError` (`HarnessError`) subclass; cross-field argument errors use `ToolArgsError`; filesystem and directory-read errors are no longer swallowed or mislabeled.
- Section parsing honors inline `：`/`:` headings and `（一）`/`（1）` numbering.
- A file such as `申请书预算表.md` matches both application and budget kinds instead of being classified only as budget.

### Changed

- Target compatibility: `dsh-v0.3.0-rc.3`; development toolchain `@deepseek-ai/dsh-tools@0.3.0-rc.3`, `@deepseek-ai/cordis@4.2.1`, `@deepseek-ai/schemastery@3.20.1`. Added `@deepseek-ai/dsh-error` as a peer.
- Config additions: `checklist`, `packMaxEntries`, `packMaxDepth`; `root` is resolved per Session workspace when relative.
- Tool outputs now carry bounded `presentationMeta` for the Web card; error-shaped `{ ok: false }` results were replaced by thrown typed failures.
- DSH 0.3.0-rc.3 Chat mode has no custom model tools; README documents using Standard/PTC.
- READMEs in five languages, tests and package verification updated; the historical real hero capture is labelled v0.1.13 / rc.1.
- Client tool-view registration and meta rendering gained a DOM-free unit test; test count updated in all READMEs.

## [0.1.14] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.

## [0.1.13] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-grant-cn-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool results are this plugin's genuine `grant_check` output (constructed synthetic proposal text). Because this repository ships no `samples/quickstart`, the fixture input is the smallest legal input constructed from the tool schema/README and is flagged `input_constructed: true` in the spec. `capture.json` (new) and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256. README version lines synced to 0.1.13. Generated banner/flow/demo images stay in docs/assets. No code/API change.

## [0.1.12] - 2026-12-13

### Fixed

- Docs: removed a duplicated compatibility section and a reference to a non-existent `docs/compatibility.md` (five-language parity).

## [0.1.11] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.1.10] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.1.9] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.1.8] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.7] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.6] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.5] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.1.4] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.2] - 2026-11-08

### Fixed

- pack scan cap.

## [0.1.1] - 2026-11-08

### Changed

- Release-engineering refresh: CHANGELOG accuracy, package metadata and authors; no runtime changes.

## [0.1.0] - 2026-11-08

### Fixed

- `detectScheme` checks 优青/杰青 before the generic 青年 pattern; both
  "优秀青年科学基金" and "国家杰出青年科学基金" contain "青年科学基金", so
  they were previously misreported as 青年.
- Validate budget items/categories/totals in the runtime: a string or NaN
  amount and a non-array category list now fail with `INVALID_INPUT` instead of
  crashing or poisoning the totals; invalid amounts contribute 0.
- A proposal file is rejected from its byte size before `readFile`, so the
  character cap cannot be bypassed by a huge file.
- `check` rejects a non-string `text` as `INVALID_INPUT`.

### Changed

- Test count is now 19; README/CHANGELOG list the new failure branches.

First release: the Chinese grant-application checklist.

### Added

- `grant_check`: 19-item starter checklist (title, abstract, science
  attribute A–D, rationale, objectives, content, plan, technical route,
  innovation, feasibility, foundation, conditions, team, budget, budget basis,
  ethics, data sharing, quota, references) with character locators, advice,
  coverage, detected attributes and scheme metadata.
- `grant_budget`: category/amount/duplicate checks plus direct/indirect/total
  consistency and budget-basis warnings. No policy ratio is hard-coded.
- `grant_pack`: application-pack scan (application, budget, ethics, commitment,
  CV, attachments) with JSON + Markdown exports.
- REP v1 integration: the checked proposal becomes immutable evidence with one
  check per item plus an attribute check; a valid record is written.
- 16 tests.

### Notes

- Keyword-based: a differently worded statement can be missed, and a hit does
  not prove the argument is adequate. This is not a review verdict.
- Eligibility rules (age, title, concurrent grants) and yearly budget ratios
  are deliberately not encoded; verify against the current guide.
