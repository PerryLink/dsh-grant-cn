# `dsh-grant-cn` Configuration & Tool Reference

## Plugin Configuration

`dsh-grant-cn` mounts optional surfaces (the `grant-cn` skill, `/grant` slash command when `ctx.commands` is active, and Web tool-result cards) alongside six deterministic preflight tools. When `ctx.researchEvidence` is mounted, sealed REP records are written to the shared store; otherwise they are written under the plugin's local `<root>/store`.

## Checklist Pack (`nsfc-starter@grant-cn/v0.2.0`)

- **Core items (16, missing = warning)**: project title, abstract, science-question attribute (A/B/C/D), rationale, objectives, research content, research plan, technical route, innovation, feasibility, research foundation, budget, budget basis, key scientific question, annual plan, expected results.
- **Non-core items (10, missing = info)**: working conditions, applicant/team, ethics, data sharing, quota, references, ongoing projects, completed projects, cooperating units, application code.
- Custom JSON checklist packs can override items, `schemes` filters, `abstractMaxChars`, and `minSectionChars`.

## Tool Parameters

### `grant_check`
`{ text? | path?, persist?, scheme?, checklist? }` -> `{ ok, analysis, evidenceId?, recordPath?, recordHash?, manifestHash? }`

### `grant_budget`
`{ items? | text? | path?, totalDirect?, totalIndirect?, total?, categories?, indirectCategories?, fundingMode?, policy?, unit? }` -> `{ ok, budget }`
- Default categories: `设备费`, `业务费`, `劳务费`, `间接费用`.
- `policy`: `{ asOf, source?, indirectRatioMaxPercent?, indirectRatioMinPercent? }` (`asOf` is required).

### `grant_pack`
`{ path?, maxEntries?, depth?, hash?, requirements? }` -> `{ ok, materials, exports: { json, markdown } }`
- `depth`: maximum directory depth below root (`0` scans root only).
- `requirements`: `{ asOf, source?, scheme?, required: { kind: severity } }`.

### `grant_report`
`{ text? | path?, persist?, scheme?, checklist?, budget?, materials?, materialRequirements? }` -> writes Markdown, JSON, and SARIF exports under `<root>/exports/grant-report-<id>/` and seals a REP v1 record.

### `grant_crosscheck`
`{ text? | path?, scheme?, checklist?, budget?, materials? }` -> compares explicit budget figures, checks budget-file presence in materials, compares project metadata, and checks annual-plan years against the declared research period.

### `grant_eligibility`
`{ facts?, policy? }` -> returns structured confirmation questions (`{ ok, questions, answered, required, unansweredRequired, policy?, note }`).

## `/grant` Slash Command

```text
/grant check <path>
/grant budget <path>
/grant pack [dir]
/grant report <path> [budget-path] [materials-dir]
/grant help
```

## Error Codes

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `NOT_A_DIRECTORY` · `TOO_LARGE` · `UNSUPPORTED_FILE` · `INVALID_CHECKLIST` · `CONVERSION_FAILED` · `REMOTE_HOST_UNSUPPORTED` · `PERMISSION_DENIED` · `IO_ERROR` · `STORE_ERROR`
