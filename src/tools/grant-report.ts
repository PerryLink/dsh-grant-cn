/**
 * `grant_report` — combined check/budget/materials report and sealed REP record.
 * @module dsh-grant-cn/tools/grant-report
 */

import { defineTool } from '@deepseek-ai/dsh-tools'
import type { GrantAnalysis } from '../analyze.ts'
import type { BudgetResult } from '../budget.ts'
import { SCHEMES, type Scheme } from '../checklist.ts'
import type { CrossCheck } from '../crosscheck.ts'
import type { MaterialReport } from '../pack.ts'
import type { GrantBudgetRequest, GrantReportRequest, MaterialRequirementPolicy } from '../runtime.ts'
import { ANALYSIS_SCHEMA, BUDGET_SCHEMA, CROSSCHECK_SCHEMA, MATERIALS_SCHEMA } from './schemas.ts'
import { assertExactlyOne, runtimeResolver, type GrantRuntimeSource } from './shared.ts'

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    analysis: { ...ANALYSIS_SCHEMA, required: true },
    budget: BUDGET_SCHEMA,
    materials: MATERIALS_SCHEMA,
    materialRequirements: { type: 'json' },
    crosschecks: { type: 'array', items: CROSSCHECK_SCHEMA, required: true },
    evidenceIds: { type: 'array', items: { type: 'string' }, required: true },
    reportId: { type: 'string', required: true },
    exports: {
      type: 'object',
      additionalProperties: false,
      required: true,
      properties: {
        markdown: { type: 'string', required: true },
        json: { type: 'string', required: true },
        sarif: { type: 'string', required: true },
      },
    },
    recordPath: { type: 'string' },
    recordHash: { type: 'string' },
    manifestHash: { type: 'string' },
  },
} as const

interface ReportValue {
  readonly ok: true
  readonly analysis: GrantAnalysis
  readonly budget?: BudgetResult
  readonly materials?: MaterialReport
  readonly materialRequirements?: MaterialRequirementPolicy
  readonly crosschecks: readonly CrossCheck[]
  readonly evidenceIds: readonly string[]
  readonly reportId: string
  readonly exports: { readonly markdown: string; readonly json: string; readonly sarif: string }
  readonly recordPath?: string
  readonly recordHash?: string
  readonly manifestHash?: string
}

/** Model-facing report summary and paths. */
function renderReport(value: ReportValue): string {
  const analysis = value.analysis
  const lines = [
    `grant_report：${analysis.present}/${analysis.total}（${(analysis.coverage * 100).toFixed(0)}%）；项目类型 ${analysis.scheme}；属性 ${analysis.attributes.join('、') || '未识别'}`,
  ]
  const missing = analysis.findings.filter(finding => finding.status === 'missing')
  if (missing.length > 0) {
    lines.push(`缺失：${missing.map(finding => `${finding.label}${finding.severity === 'warning' ? '（核心）' : ''}`).join('、')}`)
  }
  if (value.budget !== undefined) {
    lines.push(`预算：${value.budget.valid ? '通过' : '未通过'}；直接 ${value.budget.direct} + 间接 ${value.budget.indirect} = ${value.budget.total}${value.budget.unit === undefined ? '' : ` ${value.budget.unit}`}`)
  }
  if (value.materials !== undefined) {
    lines.push(`材料包：${value.materials.ready ? '就绪' : '未就绪'}；${value.materials.entries.length} 个文件，${value.materials.issues.length} 个问题`)
  }
  if (value.materialRequirements !== undefined) {
    lines.push(`材料要求政策：${value.materialRequirements.asOf}${value.materialRequirements.scheme === undefined ? '' : ` · ${value.materialRequirements.scheme}`}`)
  }
  if (value.crosschecks.length > 0) {
    lines.push(`跨文件检查：${value.crosschecks.map(check => `[${check.status}] ${check.code}`).join('、')}`)
  }
  if (value.evidenceIds.length > 0) lines.push(`证据：${value.evidenceIds.join('、')}`)
  if (value.recordPath !== undefined) lines.push(`密封记录：${value.recordPath}`)
  lines.push(`报告：${value.exports.markdown}；JSON：${value.exports.json}；SARIF：${value.exports.sarif}`)
  lines.push('这是提交前自查报告，不是评审结论。')
  return lines.join('\n')
}

/** Bounded structured facts for the Web tool card. */
function reportMeta(value: ReportValue): Record<string, unknown> {
  const analysis = value.analysis
  return {
    kind: 'grant-report',
    present: analysis.present,
    total: analysis.total,
    coverage: analysis.coverage,
    scheme: analysis.scheme,
    missing: analysis.findings.filter(finding => finding.status === 'missing').map(finding => finding.label).slice(0, 40),
    evidenceCount: value.evidenceIds.length,
    ...(value.materialRequirements === undefined ? {} : { materialRequirementsAsOf: value.materialRequirements.asOf }),
    crosschecks: value.crosschecks.map(check => ({ code: check.code, status: check.status, detail: check.detail })),
    ...(value.recordPath === undefined ? {} : { recordPath: value.recordPath }),
    ...(value.exports.markdown === undefined ? {} : { reportPath: value.exports.markdown }),
    ...(value.exports.json === undefined ? {} : { jsonPath: value.exports.json }),
    ...(value.exports.sarif === undefined ? {} : { sarifPath: value.exports.sarif }),
  }
}

/**
 * Build `grant_report`.
 * @param source - runtime or per-invocation resolver.
 * @returns the tool definition.
 */
export function makeGrantReportTool(source: GrantRuntimeSource) {
  const resolve = runtimeResolver(source)
  return defineTool({
    name: 'grant_report',
    description: [
      '生成一份中文基金提交前自查报告（dsh-grant-cn）：检查本子、可选校验预算、可选扫描材料包、做跨文件检查，把结果写成 Markdown/JSON/SARIF 并封存为带 manifest 的 REP 记录。',
      '',
      '与 grant_check/grant_budget/grant_pack 的结论一致，但集中成一份报告。budget 用与 grant_budget 相同的 JSON 结构（items 或 text 或 path）；materials 是材料目录。不是评审结论。',
    ].join('\n'),
    parameters: {
      text: { type: 'string', description: '本子全文（与 path 二选一）。' },
      path: { type: 'string', description: '工作区相对的本子路径（.md/.txt/.doc/.docx）。' },
      persist: { type: 'boolean', description: '是否写入证据与密封报告（默认取插件配置）。' },
      scheme: { type: 'string', enum: SCHEMES, description: '显式指定项目类型；否则从文本推断。' },
      checklist: { type: 'string', description: '自定义清单包 JSON 的工作区相对路径。' },
      budget: { type: 'json', description: '与 grant_budget 相同的预算输入对象；可选。' },
      materials: { type: 'string', description: '材料包目录的工作区相对路径；可选。' },
      materialRequirements: { type: 'json', description: '可选带日期材料要求：{asOf, source?, scheme?, required: {kind: severity}}；与 grant_pack 的 requirements 相同。' },
    },
    output: {
      schema: OUTPUT_SCHEMA,
      render: (_args, value) => [{ type: 'text', text: renderReport(value as unknown as ReportValue) }],
      presentationMeta: (_args, value) => reportMeta(value as unknown as ReportValue) as never,
    },
    async execute(args, exec) {
      assertExactlyOne([['text', args.text], ['path', args.path]], 'text 与 path 必须二选一')
      const request: GrantReportRequest = {
        ...(args.text === undefined ? {} : { text: args.text }),
        ...(args.path === undefined ? {} : { path: args.path }),
        ...(args.persist === undefined ? {} : { persist: args.persist }),
        ...(args.scheme === undefined ? {} : { scheme: args.scheme as Scheme }),
        ...(args.checklist === undefined ? {} : { checklist: args.checklist }),
        ...(args.budget === undefined ? {} : { budget: args.budget as GrantBudgetRequest }),
        ...(args.materials === undefined ? {} : { materials: args.materials }),
        ...(args.materialRequirements === undefined ? {} : { materialRequirements: args.materialRequirements as unknown as MaterialRequirementPolicy }),
      }
      const runtime = await resolve(exec)
      const result = await runtime.report(request, exec.signal)
      return {
        ok: true as const,
        analysis: result.analysis as never,
        ...(result.budget === undefined ? {} : { budget: result.budget as never }),
        ...(result.materials === undefined ? {} : { materials: result.materials as never }),
        ...(result.materialRequirements === undefined ? {} : { materialRequirements: result.materialRequirements as never }),
        crosschecks: result.crosschecks as never,
        evidenceIds: [...result.evidenceIds],
        reportId: result.reportId,
        exports: result.exports as never,
        ...(result.recordPath === undefined ? {} : { recordPath: result.recordPath }),
        ...(result.recordHash === undefined ? {} : { recordHash: result.recordHash }),
        ...(result.manifestHash === undefined ? {} : { manifestHash: result.manifestHash }),
      }
    },
  })
}
