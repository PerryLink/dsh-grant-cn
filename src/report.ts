/**
 * Markdown and SARIF renderers for grant checks, budgets and materials.
 * @module dsh-grant-cn/report
 */

import type { GrantAnalysis } from './analyze.ts'
import type { BudgetResult } from './budget.ts'
import type { CrossCheck } from './crosscheck.ts'
import type { MaterialReport } from './pack.ts'
import type { MaterialRequirementPolicy } from './runtime.ts'

/** Render one proposal check as Markdown. */
export function renderAnalysisMarkdown(analysis: GrantAnalysis): string {
  const lines = ['# 基金本子检查', '']
  lines.push(`**字数（去空白）：** ${analysis.wordCount} · **项目类型：** ${analysis.scheme} · **科学问题属性：** ${analysis.attributes.join('、') || '未识别'}`)
  lines.push('')
  lines.push(`**清单：** ${analysis.checklist.id}@${analysis.checklist.version}${analysis.checklist.asOf === undefined ? '' : `（${analysis.checklist.asOf}）`} · **指纹：** ${analysis.checklist.fingerprint.slice(0, 12)}`)
  if (analysis.checklist.source !== undefined) lines.push(`**清单来源：** ${analysis.checklist.source}`)
  lines.push('')
  lines.push(`**覆盖率：** ${analysis.present}/${analysis.total}（${(analysis.coverage * 100).toFixed(0)}%）`)
  lines.push('')
  const missing = analysis.findings.filter(finding => finding.status === 'missing')
  if (missing.length > 0) {
    lines.push('| 缺失项 | 级别 | 建议 |')
    lines.push('|---|---|---|')
    for (const finding of missing) lines.push(`| ${finding.label} | ${finding.severity} | ${finding.advice ?? ''} |`)
    lines.push('')
  }
  if (analysis.warnings.length > 0) {
    lines.push('## 提醒')
    lines.push('')
    for (const warning of analysis.warnings) lines.push(`- ${warning}`)
    lines.push('')
  }
  if (analysis.placeholders.length > 0) {
    lines.push('## 占位符')
    lines.push('')
    for (const placeholder of analysis.placeholders.slice(0, 20)) lines.push(`- “${placeholder.text}” @ ${placeholder.charStart}–${placeholder.charEnd}`)
    if (analysis.placeholders.length > 20) lines.push(`- … 还有 ${analysis.placeholders.length - 20} 处`)
    lines.push('')
  }
  if (analysis.limits !== undefined && analysis.limits.abstractChars !== undefined && analysis.limits.abstractMaxChars !== undefined) {
    lines.push(`**摘要长度：** ${analysis.limits.abstractChars}/${analysis.limits.abstractMaxChars} 字（清单限制）`)
    lines.push('')
  }
  lines.push('## 说明')
  lines.push('')
  for (const note of analysis.notes) lines.push(`- ${note}`)
  lines.push('')
  lines.push('> 关键词/章节清单，不是评审结论。')
  return `${lines.join('\n')}\n`
}

/** Render one budget check as Markdown. */
export function renderBudgetMarkdown(result: BudgetResult): string {
  const lines = ['# 预算校验', '']
  lines.push(`**方式：** ${result.fundingMode} · **单位：** ${result.unit ?? '未注明'} · **来源：** ${result.source ?? 'items'}`)
  lines.push('')
  lines.push(`直接费用合计：**${result.direct}** · 间接费用：**${result.indirect}** · 合计：**${result.total}** · 间接占比：**${result.indirectRatioPercent}%**`)
  lines.push('')
  lines.push('| 科目 | 金额 | 说明 |')
  lines.push('|---|---:|---|')
  for (const item of result.items) lines.push(`| ${item.category} | ${item.amount} | ${item.note ?? ''} |`)
  lines.push('')
  lines.push(`结论：**${result.valid ? '通过（无 fail 级问题）' : '未通过'}**`)
  lines.push('')
  if (result.checks.length > 0) {
    lines.push('| 检查 | 结果 | 说明 |')
    lines.push('|---|---|---|')
    for (const check of result.checks) lines.push(`| ${check.code} | ${check.status} | ${check.detail} |`)
    lines.push('')
  }
  lines.push('> 只校验算术、结构与调用方给出的阈值；预算是否合理由评审判断。')
  return `${lines.join('\n')}\n`
}

/** Render one materials scan as Markdown. */
export function renderMaterialsMarkdown(report: MaterialReport): string {
  const lines = ['# 申请材料包', '']
  lines.push(`**就绪：** ${report.ready ? '是（无 error 级问题）' : '否'} · **文件：** ${report.entries.length}`)
  lines.push('')
  lines.push('| 文件 | 类型 | 字节 | SHA-256 |')
  lines.push('|---|---|---:|---|')
  for (const entry of report.entries) lines.push(`| ${entry.path} | ${entry.kinds.join('/')} | ${entry.bytes} | ${entry.sha256 ?? ''} |`)
  lines.push('')
  if (report.issues.length > 0) {
    lines.push('| 级别 | 问题 | 说明 | 建议 |')
    lines.push('|---|---|---|---|')
    for (const issue of report.issues) lines.push(`| ${issue.severity} | ${issue.code} | ${issue.detail} | ${issue.suggestion} |`)
    lines.push('')
  }
  return `${lines.join('\n')}\n`
}

/** Render results as SARIF 2.1.0. */
export function renderSarif(
  analysis: GrantAnalysis | undefined,
  budget: BudgetResult | undefined,
  materials: MaterialReport | undefined,
  version: string,
  crosschecks?: readonly CrossCheck[],
): Record<string, unknown> {
  const results: Array<Record<string, unknown>> = []
  for (const finding of analysis?.findings.filter(item => item.status === 'missing') ?? []) {
    results.push({
      ruleId: `grant-cn/${finding.id}`,
      level: finding.severity === 'warning' ? 'warning' : 'note',
      message: { text: `缺少${finding.label}：${finding.advice ?? ''}` },
      properties: { item: finding.id },
    })
  }
  for (const warning of analysis?.warnings ?? []) {
    results.push({ ruleId: 'grant-cn/warning', level: 'note', message: { text: warning } })
  }
  for (const check of budget?.checks ?? []) {
    if (check.status === 'pass') continue
    results.push({
      ruleId: `grant-cn/budget/${check.code}`,
      level: check.status === 'fail' ? 'error' : 'warning',
      message: { text: `预算问题：${check.detail}` },
    })
  }
  for (const issue of materials?.issues ?? []) {
    results.push({
      ruleId: `grant-cn/pack/${issue.code}`,
      level: issue.severity === 'error' ? 'error' : issue.severity === 'warning' ? 'warning' : 'note',
      message: { text: `${issue.detail} — ${issue.suggestion}` },
    })
  }
  for (const check of crosschecks ?? []) {
    results.push({
      ruleId: `grant-cn/crosscheck/${check.code}`,
      level: check.status === 'warn' ? 'warning' : 'note',
      message: { text: check.detail },
    })
  }
  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [{ tool: { driver: { name: 'dsh-grant-cn', version } }, results }],
  }
}

/** Render a combined check/budget/materials report body. */
export function renderGrantReportMarkdown(input: {
  readonly analysis: GrantAnalysis
  readonly budget?: BudgetResult
  readonly materials?: MaterialReport
  readonly materialRequirements?: MaterialRequirementPolicy
  readonly crosschecks?: readonly CrossCheck[]
  readonly evidenceIds?: readonly string[]
}): string {
  const parts: string[] = [
    renderAnalysisMarkdown(input.analysis),
  ]
  if (input.budget !== undefined) parts.push(renderBudgetMarkdown(input.budget))
  if (input.materials !== undefined) parts.push(renderMaterialsMarkdown(input.materials))
  if (input.materialRequirements !== undefined) {
    parts.push(`# 材料要求政策\n\n- asOf：${input.materialRequirements.asOf}${input.materialRequirements.source === undefined ? '' : `\n- source：${input.materialRequirements.source}`}${input.materialRequirements.scheme === undefined ? '' : `\n- scheme：${input.materialRequirements.scheme}`}\n- required：${JSON.stringify(input.materialRequirements.required)}\n`)
  }
  if (input.crosschecks !== undefined && input.crosschecks.length > 0) {
    const lines = ['# 跨文件检查', '']
    for (const check of input.crosschecks) lines.push(`- [${check.status}] ${check.code}：${check.detail}`)
    parts.push(`${lines.join('\n')}\n`)
  }
  if (input.evidenceIds !== undefined && input.evidenceIds.length > 0) {
    parts.push(`# 证据\n\n${input.evidenceIds.map(id => `- ${id}`).join('\n')}\n`)
  }
  return `${parts.join('\n---\n\n')}\n`
}
