/**
 * `grant_pack` — application-materials pack scan and export.
 * @module dsh-grant-cn/tools/grant-pack
 */

import { defineTool } from '@deepseek-ai/dsh-tools'
import type { MaterialReport } from '../pack.ts'
import type { MaterialRequirementPolicy } from '../runtime.ts'
import { MATERIALS_SCHEMA } from './schemas.ts'
import { runtimeResolver, type GrantRuntimeSource } from './shared.ts'

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    materials: { ...MATERIALS_SCHEMA, required: true },
    exports: {
      type: 'object',
      additionalProperties: false,
      required: true,
      properties: {
        json: { type: 'string', required: true },
        markdown: { type: 'string', required: true },
      },
    },
  },
} as const

interface PackValue {
  readonly ok: true
  readonly materials: MaterialReport
  readonly exports: { readonly json: string; readonly markdown: string }
}

/** Model-facing materials summary with every issue. */
function renderPack(value: PackValue): string {
  const report = value.materials
  const lines = [
    `grant_pack：${report.ready ? '就绪（无 error）' : '未就绪'}；${report.entries.length} 个文件，${report.issues.length} 个问题；目录 ${report.rootId}`,
  ]
  if (report.issues.length > 0) {
    for (const issue of report.issues) {
      lines.push(`- [${issue.severity}] ${issue.code}：${issue.detail}——${issue.suggestion}`)
    }
  }
  if (report.entries.length > 0) {
    const sample = report.entries.slice(0, 12).map(entry => `${entry.path}（${entry.kinds.join('/')}）`)
    lines.push(`文件：${sample.join('；')}${report.entries.length > sample.length ? `；… 另有 ${report.entries.length - sample.length} 个` : ''}`)
  }
  lines.push(`导出：${value.exports.json}；${value.exports.markdown}`)
  return lines.join('\n')
}

/** Bounded structured facts for the Web tool card. */
function packMeta(value: PackValue): Record<string, unknown> {
  const report = value.materials
  return {
    kind: 'grant-pack',
    rootId: report.rootId,
    ready: report.ready,
    files: report.entries.length,
    issueCount: report.issues.length,
    issues: report.issues.slice(0, 30).map(issue => ({
      code: issue.code,
      severity: issue.severity,
      detail: issue.detail,
    })),
    exports: { json: value.exports.json, markdown: value.exports.markdown },
  }
}

/**
 * Build `grant_pack`.
 * @param source - runtime or per-invocation resolver.
 * @returns the tool definition.
 */
export function makeGrantPackTool(source: GrantRuntimeSource) {
  const resolve = runtimeResolver(source)
  return defineTool({
    name: 'grant_pack',
    description: [
      '扫描基金申请材料包（dsh-grant-cn）：申请书正文、预算表、伦理批件、承诺书/声明、简历、合作单位协议、代表性成果附件。',
      '',
      '按文件名分类，可递归（depth）并限制文件数（maxEntries）；缺失项给出级别与建议；输出 JSON + Markdown 到 <root>/exports。hash=true 时为每个文件计算 SHA-256。requirements 可传入带日期的材料要求（如按项目类型要求简历/合作协议），只改变缺失项的严重级别。',
    ].join('\n'),
    parameters: {
      path: { type: 'string', description: '工作区相对的材料目录（默认工作区根）。' },
      maxEntries: { type: 'integer', description: '本次扫描最多访问的文件数（1–100000，默认取插件配置）。' },
      depth: { type: 'integer', description: '目录递归深度（0–20，0 只扫描根目录；默认取插件配置）。' },
      hash: { type: 'boolean', description: '是否为每个文件计算 SHA-256（默认 false）。' },
      requirements: { type: 'json', description: '可选带日期材料要求：{asOf, source?, scheme?, required: {kind: "info"|"warning"|"error"}}；kind 包括 application/budget/ethics/commitment/cv/recommendation/cooperation/attachment。' },
    },
    output: {
      schema: OUTPUT_SCHEMA,
      render: (_args, value) => [{ type: 'text', text: renderPack(value as unknown as PackValue) }],
      presentationMeta: (_args, value) => packMeta(value as unknown as PackValue) as never,
    },
    async execute(args, exec) {
      const runtime = await resolve(exec)
      const result = await runtime.pack({
        ...(args.path === undefined ? {} : { path: args.path }),
        ...(args.maxEntries === undefined ? {} : { maxEntries: args.maxEntries }),
        ...(args.depth === undefined ? {} : { depth: args.depth }),
        ...(args.hash === undefined ? {} : { hash: args.hash }),
        ...(args.requirements === undefined ? {} : { requirements: args.requirements as unknown as MaterialRequirementPolicy }),
      }, exec.signal)
      const { exports, ...materials } = result
      return {
        ok: true as const,
        materials: materials as never,
        exports,
      }
    },
  })
}
