/**
 * Optional `/grant` command surface: run the deterministic checks directly
 * from a human command without creating a model turn.
 * @module dsh-grant-cn/commands
 */

import { GrantError } from './errors.ts'
import type { GrantRuntime } from './runtime.ts'
import { runtimeForAgent, type ServiceReader } from './session.ts'

/** Structural view of one command registry. */
export interface CommandRegistryLike {
  register(definition: {
    readonly name: string
    readonly description: string
    readonly input?: { readonly hint: string }
    readonly handler: (invocation: {
      readonly agent: { readonly session?: unknown }
      readonly rawInput: string
      readonly signal: AbortSignal
    }) => Promise<{ readonly kind: 'success' | 'error'; readonly text: string }> | { readonly kind: 'success' | 'error'; readonly text: string }
  }): () => void
}

const USAGE = [
  '用法：/grant <命令> [路径…]',
  '  check <本子路径>                 清单检查并封存 REP 记录',
  '  budget <预算路径>                预算算术/结构校验（文本文件）',
  '  pack [材料目录]                  材料包扫描',
  '  report <本子路径> [预算路径] [材料目录]  合并自查报告 + 密封记录',
  '  help                             显示本帮助',
].join('\n')

/** Split command arguments, honoring simple single/double quotes. */
function splitArgs(raw: string): string[] {
  const args: string[] = []
  let current = ''
  let quote: '"' | "'" | undefined
  for (const char of raw.trim()) {
    if (quote !== undefined) {
      if (char === quote) quote = undefined
      else current += char
      continue
    }
    if (char === '"' || char === "'") {
      quote = char
      continue
    }
    if (/\s/u.test(char)) {
      if (current !== '') {
        args.push(current)
        current = ''
      }
      continue
    }
    current += char
  }
  if (current !== '') args.push(current)
  return args
}

function errorText(error: unknown): string {
  if (error instanceof GrantError) return `${error.code}：${error.message}`
  return error instanceof Error ? error.message : String(error)
}

/**
 * Register `/grant` on one command registry.
 * @param registry - registry-like service.
 * @param base - configured runtime.
 * @param services - service reader used to resolve the session workspace.
 * @returns the registration disposer.
 */
export function registerGrantCommands(registry: CommandRegistryLike, base: GrantRuntime, services: ServiceReader): () => void {
  return registry.register({
    name: 'grant',
    description: 'Run dsh-grant-cn checks without a model turn (check, budget, pack, report).',
    input: { hint: 'check <path> | budget <path> | pack [dir] | report <path> [budget] [materials]' },
    async handler({ agent, rawInput, signal }) {
      const args = splitArgs(rawInput)
      const action = (args[0] ?? 'help').toLowerCase()
      try {
        const runtime = await runtimeForAgent(base, services, agent, signal)
        switch (action) {
          case 'help':
            return { kind: 'success' as const, text: USAGE }
          case 'check': {
            const path = args[1]
            if (path === undefined) return { kind: 'error' as const, text: USAGE }
            const result = await runtime.check({ path }, signal)
            const analysis = result.analysis
            const missing = analysis.findings.filter(finding => finding.status === 'missing')
            return {
              kind: 'success' as const,
              text: [
                `grant_check：${analysis.present}/${analysis.total}（${(analysis.coverage * 100).toFixed(0)}%）；项目类型 ${analysis.scheme}；属性 ${analysis.attributes.join('、') || '未识别'}`,
                missing.length === 0 ? '所有条目均出现。' : `缺失：${missing.map(finding => `${finding.label}${finding.severity === 'warning' ? '（核心）' : ''}`).join('、')}`,
                ...(result.recordPath === undefined ? [] : [`记录：${result.recordPath}`]),
              ].join('\n'),
            }
          }
          case 'budget': {
            const path = args[1]
            if (path === undefined) return { kind: 'error' as const, text: USAGE }
            const result = await runtime.budget({ path }, signal)
            const problems = result.checks.filter(check => check.status !== 'pass')
            return {
              kind: 'success' as const,
              text: [
                `grant_budget：${result.valid ? '通过' : '未通过'}；直接 ${result.direct} + 间接 ${result.indirect} = ${result.total}${result.unit === undefined ? '' : ` ${result.unit}`}`,
                ...problems.map(check => `${check.status.toUpperCase()} ${check.code}：${check.detail}`),
              ].join('\n'),
            }
          }
          case 'pack': {
            const result = await runtime.pack({
              ...(args[1] === undefined ? {} : { path: args[1] }),
            }, signal)
            return {
              kind: 'success' as const,
              text: [
                `grant_pack：${result.ready ? '就绪' : '未就绪'}；${result.entries.length} 个文件，${result.issues.length} 个问题`,
                ...result.issues.map(issue => `[${issue.severity}] ${issue.code}：${issue.detail}——${issue.suggestion}`),
                `导出：${result.exports.json}；${result.exports.markdown}`,
              ].join('\n'),
            }
          }
          case 'report': {
            const path = args[1]
            if (path === undefined) return { kind: 'error' as const, text: USAGE }
            const budgetPath = args[2]
            const materials = args[3]
            const result = await runtime.report({
              path,
              ...(budgetPath === undefined ? {} : { budget: { path: budgetPath } }),
              ...(materials === undefined ? {} : { materials }),
            }, signal)
            return {
              kind: 'success' as const,
              text: [
                `grant_report：${result.analysis.present}/${result.analysis.total}（${(result.analysis.coverage * 100).toFixed(0)}%）`,
                `报告：${result.exports.markdown}`,
                ...(result.recordPath === undefined ? [] : [`密封记录：${result.recordPath}`]),
              ].join('\n'),
            }
          }
          default:
            return { kind: 'error' as const, text: `未知子命令：${action}\n\n${USAGE}` }
        }
      } catch (error) {
        return { kind: 'error' as const, text: errorText(error) }
      }
    },
  })
}
