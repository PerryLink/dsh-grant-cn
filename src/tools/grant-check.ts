/**
 * `grant_check` — Chinese grant-proposal checklist.
 * @module dsh-grant-cn/tools/grant-check
 */

import { defineTool } from '@deepseek-ai/dsh-tools'
import type { GrantAnalysis } from '../analyze.ts'
import { SCHEMES, type Scheme } from '../checklist.ts'
import type { GrantCheckRequest } from '../runtime.ts'
import { assertExactlyOne, runtimeResolver, type GrantRuntimeSource } from './shared.ts'

const ANALYSIS_SCHEMA = {
  type: 'object',
  additionalProperties: true,
  properties: {
    sections: { type: 'json', required: true },
    findings: { type: 'json', required: true },
    present: { type: 'number', required: true },
    total: { type: 'number', required: true },
    coverage: { type: 'number', required: true },
    coreMissing: { type: 'array', items: { type: 'string' }, required: true },
    attributes: { type: 'array', items: { type: 'string' }, required: true },
    scheme: { type: 'string', required: true },
    wordCount: { type: 'number', required: true },
    notes: { type: 'array', items: { type: 'string' }, required: true },
    warnings: { type: 'array', items: { type: 'string' }, required: true },
    placeholders: { type: 'json', required: true },
    checklist: { type: 'json', required: true },
    limits: { type: 'json' },
  },
} as const

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    analysis: { ...ANALYSIS_SCHEMA, required: true },
    evidenceId: { type: 'string' },
    recordPath: { type: 'string' },
    recordHash: { type: 'string' },
    manifestHash: { type: 'string' },
  },
} as const

interface CheckValue {
  readonly ok: true
  readonly analysis: GrantAnalysis
  readonly evidenceId?: string
  readonly recordPath?: string
  readonly recordHash?: string
  readonly manifestHash?: string
}

/** Model-facing summary with actionable missing items. */
function renderCheck(value: CheckValue): string {
  const analysis = value.analysis
  const lines = [
    `grant_check：覆盖 ${analysis.present}/${analysis.total}（${(analysis.coverage * 100).toFixed(0)}%）；项目类型 ${analysis.scheme}；属性 ${analysis.attributes.join('、') || '未识别'}；清单 ${analysis.checklist.id}@${analysis.checklist.version}`,
  ]
  const missing = analysis.findings.filter(finding => finding.status === 'missing')
  const missingCore = missing.filter(finding => finding.severity === 'warning')
  const missingOther = missing.filter(finding => finding.severity !== 'warning')
  if (missingCore.length > 0) {
    lines.push(`缺失（核心）：${missingCore.map(finding => `${finding.label}——${finding.advice ?? ''}`).join('；')}`)
  }
  if (missingOther.length > 0) {
    lines.push(`缺失（其他）：${missingOther.map(finding => finding.label).join('、')}`)
  }
  if (missing.length === 0) lines.push('所有条目均出现；这仍不是论证充分或中标的判断。')
  if (analysis.warnings.length > 0) {
    const shown = analysis.warnings.slice(0, 6)
    lines.push(`提醒：${shown.join('；')}${analysis.warnings.length > shown.length ? `；另有 ${analysis.warnings.length - shown.length} 条` : ''}`)
  }
  if (analysis.placeholders.length > 0) lines.push(`占位符：${analysis.placeholders.length} 处（如“${analysis.placeholders[0]!.text}”）`)
  if (value.recordPath !== undefined) lines.push(`密封记录：${value.recordPath}`)
  else if (value.evidenceId !== undefined) lines.push(`证据：${value.evidenceId}`)
  lines.push('关键词/章节清单，不是官方评审表，也不是评审结论。')
  return lines.join('\n')
}

/** Bounded structured facts for the Web tool card. */
function checkMeta(value: CheckValue): Record<string, unknown> {
  const analysis = value.analysis
  return {
    kind: 'grant-check',
    present: analysis.present,
    total: analysis.total,
    coverage: analysis.coverage,
    scheme: analysis.scheme,
    attributes: [...analysis.attributes],
    missing: analysis.findings.filter(finding => finding.status === 'missing').map(finding => finding.label).slice(0, 40),
    coreMissing: [...analysis.coreMissing].slice(0, 40),
    warnings: analysis.warnings.slice(0, 10),
    checklist: `${analysis.checklist.id}@${analysis.checklist.version}`,
    ...(value.evidenceId === undefined ? {} : { evidenceId: value.evidenceId }),
    ...(value.recordPath === undefined ? {} : { recordPath: value.recordPath }),
  }
}

/**
 * Build `grant_check`.
 * @param source - runtime or per-invocation resolver.
 * @returns the tool definition.
 */
export function makeGrantCheckTool(source: GrantRuntimeSource) {
  const resolve = runtimeResolver(source)
  return defineTool({
    name: 'grant_check',
    description: [
      '检查中文基金申请书（dsh-grant-cn）：默认 26 项起步清单（项目名称、摘要、科学问题属性 A-D、立项依据、研究目标/内容/方案/技术路线、创新、可行性、研究基础、工作条件、团队、预算与预算说明、伦理、数据共享、限项、参考文献，以及拟解决的关键科学问题、年度研究计划、预期成果、在研/已完成项目、合作单位、申请代码）。',
      '',
      '按章节标题和中文关键词检查；命中带字符定位与“章节/正文”标记，缺失带建议；输出覆盖率、核心缺失项、属性、项目类型，并写入可验证的密封 REP 记录。可使用 checklist 传入自定义 JSON 清单包、scheme 指定项目类型。支持 .md/.txt；.doc/.docx 在有 DSH Office kit 时转换；PDF 请先用 dsh-doc-anchor。这是起步清单，不是官方评审表，也不是“能否中标”的判断。',
    ].join('\n'),
    parameters: {
      text: { type: 'string', description: '本子全文（与 path 二选一）。' },
      path: { type: 'string', description: '工作区相对路径的本子（.md/.txt/.doc/.docx）。' },
      persist: { type: 'boolean', description: '是否写入 REP 证据与密封记录（默认取插件配置）。' },
      scheme: { type: 'string', enum: SCHEMES, description: '显式指定项目类型；否则从文本推断。' },
      checklist: { type: 'string', description: '自定义清单包 JSON 的工作区相对路径；省略时用插件配置或内置包。' },
    },
    output: {
      schema: OUTPUT_SCHEMA,
      render: (_args, value) => [{ type: 'text', text: renderCheck(value as unknown as CheckValue) }],
      presentationMeta: (_args, value) => checkMeta(value as unknown as CheckValue) as never,
    },
    isConcurrencySafe: args => args.persist === false,
    async execute(args, exec) {
      assertExactlyOne([['text', args.text], ['path', args.path]], 'text 与 path 必须二选一')
      const request: GrantCheckRequest = {
        ...(args.text === undefined ? {} : { text: args.text }),
        ...(args.path === undefined ? {} : { path: args.path }),
        ...(args.persist === undefined ? {} : { persist: args.persist }),
        ...(args.scheme === undefined ? {} : { scheme: args.scheme as Scheme }),
        ...(args.checklist === undefined ? {} : { checklist: args.checklist }),
      }
      const runtime = await resolve(exec)
      const result = await runtime.check(request, exec.signal)
      return {
        ok: true as const,
        analysis: result.analysis as never,
        ...(result.evidenceId === undefined ? {} : { evidenceId: result.evidenceId }),
        ...(result.recordPath === undefined ? {} : { recordPath: result.recordPath }),
        ...(result.recordHash === undefined ? {} : { recordHash: result.recordHash }),
        ...(result.manifestHash === undefined ? {} : { manifestHash: result.manifestHash }),
      }
    },
  })
}
