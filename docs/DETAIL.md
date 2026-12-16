# CN Grant Preflight

Preflight checks for Chinese grant applications inside DeepSeek Harness. The plugin is local-only and deterministic: it reads the proposal and materials, reports structure and arithmetic problems, and seals the evidence as a REP v1 record. It is not an official review and does not predict funding.

## Tools

- `grant_check` — 26-item starter checklist (configurable JSON pack; project-type filtering; section-heading vs body matches; placeholder, duplicate-heading, short-section and abstract-length warnings). Accepts `.md/.txt`; `.doc/.docx` when DSH Office kit is available. Writes a sealed REP record with character and quote anchors.
- `grant_budget` — structured budget, budget text or a workspace file. Checks categories, arithmetic, per-item basis and a lump-sum mode; optional indirect-ratio limits come from a dated `policy` object.
- `grant_pack` — recursive materials scan with entry/depth limits, multi-kind matching and optional SHA-256; JSON and Markdown exports. A dated `requirements` policy can change missing-item severities for a project type.
- `grant_report` — combines the check, optional budget, optional materials and cross-document checks into one sealed report with Markdown/JSON/SARIF exports.
- `grant_crosscheck` — compares explicit budget numbers, the project name/applicant/type (with a text-readable application file in the pack) and annual-plan years against the declared period; notes a validated budget missing from the materials pack.
- `grant_eligibility` — asks the facts needed for eligibility/quota checks, optionally from a dated question policy; never decides eligibility.

Optional surfaces appear only when the host profile provides their services: a `grant-cn` runtime skill, a `/grant` command and Web tool-result cards.

## Install

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-grant-cn
```

The Word conversion and the optional `ctx.researchEvidence` store depend on the services mounted by the profile. Without an Office kit, convert the document to `.md`/`.txt` first. PDFs are not parsed here; use `dsh-doc-anchor`.

## Use

1. Run `grant_check` on the proposal and fix the reported core missing items first.
2. Run `grant_budget` on a budget table, text or file.
3. Run `grant_pack` on the materials directory.
4. Use `grant_report` for one sealed self-check report, and `grant_crosscheck` when text and budget numbers should agree.

DSH 0.3.0-rc.3 Chat mode exposes only Web tools. Use Standard or PTC for the grant tools. `/grant` runs directly without a model turn when the profile mounts commands.

## Boundaries

- Keyword/heading detection can miss a differently worded section; a hit does not prove an argument is adequate.
- No policy numbers are bundled. Verify the current-year guide and institution requirements; use dated policy/question objects when supplying thresholds or questions.
- Materials are classified by file name; content is not judged. Cross-document checks see explicit numeric claims and, when readable, the project-name/applicant/type fields.
- A check with `persist: true` stores the proposal text in the REP object store under the configured `root`; keep that directory private and out of version control.
- The default pack, tool descriptions and limits may change between releases; evidence records include the plugin version, checklist fingerprint and anchors for later re-checking.
