# Changelog

## [Unreleased]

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
