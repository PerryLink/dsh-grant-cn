/**
 * `grant_budget` — budget arithmetic, structure and text parsing.
 * @module dsh-grant-cn/tools/grant-budget
 */

import { defineTool } from '@deepseek-ai/dsh-tools'
import type { BudgetItem, BudgetPolicy, BudgetResult } from '../budget.ts'
import type { GrantBudgetRequest } from '../runtime.ts'
import { assertExactlyOne, runtimeResolver, type GrantRuntimeSource } from './shared.ts'

const BUDGET_SCHEMA = {
  type: 'object',
  additionalProperties: true,
  properties: {
    items: { type: 'json', required: true },
    direct: { type: 'number', required: true },
    indirect: { type: 'number', required: true },
    total: { type: 'number', required: true },
    checks: { type: 'json', required: true },
    issues: { type: 'array', items: { type: 'string' }, required: true },
    valid: { type: 'boolean', required: true },
    fundingMode: { type: 'string', required: true },
    indirectRatioPercent: { type: 'number', required: true },
    policy: { type: 'json' },
    unit: { type: 'string' },
    source: { type: 'string' },
  },
} as const

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    budget: { ...BUDGET_SCHEMA, required: true },
  },
} as const

interface BudgetValue {
  readonly ok: true
  readonly budget: BudgetResult
}

/** Model-facing budget summary with every failed/warned check. */
function renderBudget(value: BudgetValue): string {
  const result = value.budget
  const lines = [
    `grant_budget：${result.valid ? '通过（无 fail）' : '未通过'}；${result.fundingMode}；直接 ${result.direct} + 间接 ${result.indirect} = ${result.total}${result.unit === undefined ? '' : ` ${result.unit}`}；间接占比 ${result.indirectRatioPercent}%；${result.checks.filter(check => check.status === 'fail').length} 个失败、${result.checks.filter(check => check.status === 'warn').length} 个提醒`,
  ]
  if (result.items.length > 0) {
    lines.push('科目：' + result.items.map(item => `${item.category} ${item.amount}${result.unit === undefined ? '' : result.unit}${item.note === undefined || item.note.trim() === '' ? '' : `（${item.note}）`}`).join('；'))
  }
  const problems = result.checks.filter(check => check.status !== 'pass')
  if (problems.length > 0) {
    lines.push('检查：' + problems.map(check => `${check.status.toUpperCase()} ${check.code}：${check.detail}`).join('；'))
  }
  if (result.policy !== undefined) {
    lines.push(`政策包：${result.policy.asOf}${result.policy.source === undefined ? '' : `（${result.policy.source}）`}`)
  }
  if (result.issues.length > 0) lines.push('问题：' + result.issues.join('；'))
  lines.push('只校验算术、结构与调用方给出的阈值；预算是否合理由评审判断。')
  return lines.join('\n')
}

/** Bounded structured facts for the Web tool card. */
function budgetMeta(value: BudgetValue): Record<string, unknown> {
  const result = value.budget
  return {
    kind: 'grant-budget',
    valid: result.valid,
    direct: result.direct,
    indirect: result.indirect,
    total: result.total,
    ...(result.unit === undefined ? {} : { unit: result.unit }),
    fundingMode: result.fundingMode,
    indirectRatioPercent: result.indirectRatioPercent,
    ...(result.policy === undefined ? {} : { policy: result.policy }),
    failures: result.checks.filter(check => check.status === 'fail').map(check => `${check.code}: ${check.detail}`).slice(0, 20),
    warnings: result.checks.filter(check => check.status === 'warn').map(check => `${check.code}: ${check.detail}`).slice(0, 20),
  }
}

/**
 * Build `grant_budget`.
 * @param source - runtime or per-invocation resolver.
 * @returns the tool definition.
 */
export function makeGrantBudgetTool(source: GrantRuntimeSource) {
  const resolve = runtimeResolver(source)
  return defineTool({
    name: 'grant_budget',
    description: [
      '校验中文基金预算（dsh-grant-cn）：科目是否在允许列表、金额是否非负、是否重复、直接/间接/总经费是否一致、是否有测算依据；可接收结构化 items、预算文本或工作区文件（Markdown/管道表格，或“设备费：35 万元”这样的行）。',
      '',
      '只做算术、结构与调用方给出的 policy 阈值校验，不判断预算是否合理，也不内置任何政策数字。默认科目：设备费、业务费、劳务费、间接费用（2021 年以来国家自然科学基金直接费用三类 + 间接费用），可用 categories 覆盖；fundingMode 可标为 lump-sum（包干制）；间接比例上下限只在带日期的 policy 中提供时检查。',
    ].join('\n'),
    parameters: {
      items: { type: 'json', description: '[{category, amount, note?}]；与 text/path 三选一。' },
      text: { type: 'string', description: '预算表文本（Markdown 表格或“科目：金额 万元”行）；与 items/path 三选一。' },
      path: { type: 'string', description: '工作区相对的预算文件（.md/.txt，或 Office kit 可读的 .doc/.docx）；与 items/text 三选一。' },
      totalDirect: { type: 'number', description: '直接费用合计（可选）。' },
      totalIndirect: { type: 'number', description: '间接费用合计（可选）。' },
      total: { type: 'number', description: '总经费（可选；缺省时 = 直接 + 间接）。' },
      categories: { type: 'array', items: { type: 'string' }, description: '允许的科目列表。' },
      indirectCategories: { type: 'array', items: { type: 'string' }, description: '作为间接费用的科目名称列表（默认：间接费用）。' },
      fundingMode: { type: 'string', enum: ['budget', 'lump-sum'], description: '预算制或包干制（默认 budget）。' },
      policy: { type: 'json', description: '可选的带日期政策包：{asOf, source?, indirectRatioMaxPercent?, indirectRatioMinPercent?}；asOf 必填。' },
      unit: { type: 'string', description: '金额单位（如“万元”）；解析文本时默认使用文本中的单位。' },
    },
    output: {
      schema: OUTPUT_SCHEMA,
      render: (_args, value) => [{ type: 'text', text: renderBudget(value as unknown as BudgetValue) }],
      presentationMeta: (_args, value) => budgetMeta(value as unknown as BudgetValue) as never,
    },
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      assertExactlyOne(
        [['items', args.items], ['text', args.text], ['path', args.path]],
        'items、text、path 必须且只能提供一个',
      )
      const request: GrantBudgetRequest = {
        ...(args.items === undefined ? {} : { items: args.items as unknown as readonly BudgetItem[] }),
        ...(args.text === undefined ? {} : { text: args.text }),
        ...(args.path === undefined ? {} : { path: args.path }),
        ...(args.totalDirect === undefined ? {} : { totalDirect: args.totalDirect }),
        ...(args.totalIndirect === undefined ? {} : { totalIndirect: args.totalIndirect }),
        ...(args.total === undefined ? {} : { total: args.total }),
        ...(args.categories === undefined ? {} : { categories: args.categories }),
        ...(args.indirectCategories === undefined ? {} : { indirectCategories: args.indirectCategories }),
        ...(args.fundingMode === undefined ? {} : { fundingMode: args.fundingMode }),
        ...(args.policy === undefined ? {} : { policy: args.policy as unknown as BudgetPolicy }),
        ...(args.unit === undefined ? {} : { unit: args.unit }),
      }
      const runtime = await resolve(exec)
      const result = await runtime.budget(request, exec.signal)
      return { ok: true as const, budget: result as never }
    },
  })
}
