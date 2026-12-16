/**
 * `grant_crosscheck` — compare budget numbers across proposal, budget and materials.
 * @module dsh-grant-cn/tools/grant-crosscheck
 */

import { defineTool } from '@deepseek-ai/dsh-tools'
import type { GrantAnalysis } from '../analyze.ts'
import type { BudgetResult } from '../budget.ts'
import { SCHEMES, type Scheme } from '../checklist.ts'
import type { CrossCheck } from '../crosscheck.ts'
import type { MaterialReport } from '../pack.ts'
import type { GrantBudgetRequest, GrantCrosscheckRequest } from '../runtime.ts'
import { ANALYSIS_SCHEMA, BUDGET_SCHEMA, CROSSCHECK_SCHEMA, MATERIALS_SCHEMA } from './schemas.ts'
import { assertExactlyOne, runtimeResolver, type GrantRuntimeSource } from './shared.ts'

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    checks: { type: 'array', items: CROSSCHECK_SCHEMA, required: true },
    analysis: { ...ANALYSIS_SCHEMA, required: true },
    budget: BUDGET_SCHEMA,
    materials: MATERIALS_SCHEMA,
  },
} as const

interface CrossValue {
  readonly ok: true
  readonly checks: readonly CrossCheck[]
  readonly analysis: GrantAnalysis
  readonly budget?: BudgetResult
  readonly materials?: MaterialReport
}

function renderCross(value: CrossValue): string {
  const lines = [`grant_crosscheck：${value.checks.length} 项跨文件检查`]
  if (value.checks.length === 0) lines.push('没有可比较的跨文件信息（或未提供预算/材料包）。')
  for (const check of value.checks) lines.push(`- [${check.status}] ${check.code}：${check.detail}`)
  if (value.budget !== undefined) {
    lines.push(`预算：直接 ${value.budget.direct} + 间接 ${value.budget.indirect} = ${value.budget.total}${value.budget.unit === undefined ? '' : ` ${value.budget.unit}`}`)
  }
  if (value.materials !== undefined) {
    lines.push(`材料包：${value.materials.entries.length} 个文件，${value.materials.issues.length} 个问题`)
  }
  lines.push('只比较可提取的经费数字/项目字段与材料是否存在；不是评审结论。')
  return lines.join('\n')
}

function crossMeta(value: CrossValue): Record<string, unknown> {
  return {
    kind: 'grant-crosscheck',
    checks: value.checks.map(check => ({ code: check.code, status: check.status, detail: check.detail })),
    ...(value.budget === undefined ? {} : { budgetTotal: value.budget.total }),
    ...(value.materials === undefined ? {} : { materialsFiles: value.materials.entries.length }),
  }
}

/**
 * Build `grant_crosscheck`.
 * @param source - runtime or per-invocation resolver.
 * @returns the tool definition.
 */
export function makeGrantCrosscheckTool(source: GrantRuntimeSource) {
  const resolve = runtimeResolver(source)
  return defineTool({
    name: 'grant_crosscheck',
    description: [
      '比较中文基金申请书正文中提到的经费数字与预算结果是否一致，检查预算文件是否出现在材料包中，并在材料包有可读申请书文本时比较项目名称、申请人与项目类型（dsh-grant-cn）。',
      '',
      '只做保守的跨文件一致性提示：正文必须出现“总经费/直接费用/间接费用”等带单位的数字才比较；项目名称/申请人/类型需要正文和材料包申请书都提供对应字段；研究期限与年度计划都列出年份时检查年份是否在期限内。不做签字或内容合规判断，也不是评审结论。',
    ].join('\n'),
    parameters: {
      text: { type: 'string', description: '本子全文（与 path 二选一）。' },
      path: { type: 'string', description: '工作区相对的本子路径（.md/.txt/.doc/.docx）。' },
      scheme: { type: 'string', enum: SCHEMES, description: '显式指定项目类型；否则从文本推断。' },
      checklist: { type: 'string', description: '自定义清单包 JSON 的工作区相对路径。' },
      budget: { type: 'json', description: '与 grant_budget 相同的预算输入对象；可选。' },
      materials: { type: 'string', description: '材料包目录的工作区相对路径；可选。' },
    },
    output: {
      schema: OUTPUT_SCHEMA,
      render: (_args, value) => [{ type: 'text', text: renderCross(value as unknown as CrossValue) }],
      presentationMeta: (_args, value) => crossMeta(value as unknown as CrossValue) as never,
    },
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      assertExactlyOne([['text', args.text], ['path', args.path]], 'text 与 path 必须二选一')
      const request: GrantCrosscheckRequest = {
        ...(args.text === undefined ? {} : { text: args.text }),
        ...(args.path === undefined ? {} : { path: args.path }),
        ...(args.scheme === undefined ? {} : { scheme: args.scheme as Scheme }),
        ...(args.checklist === undefined ? {} : { checklist: args.checklist }),
        ...(args.budget === undefined ? {} : { budget: args.budget as GrantBudgetRequest }),
        ...(args.materials === undefined ? {} : { materials: args.materials }),
      }
      const runtime = await resolve(exec)
      const result = await runtime.crosscheck(request, exec.signal)
      return {
        ok: true as const,
        checks: result.checks as never,
        analysis: result.analysis as never,
        ...(result.budget === undefined ? {} : { budget: result.budget as never }),
        ...(result.materials === undefined ? {} : { materials: result.materials as never }),
      }
    },
  })
}
