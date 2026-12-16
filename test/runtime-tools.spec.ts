/**
 * Runtime, evidence, budget parsing, materials, Office text and tool surfaces.
 * @module test/runtime-tools.spec
 */

import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { validateRep } from '@perrylink/dsh-research-core'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { resolveConfig } from '../src/config.ts'
import { GrantRuntime } from '../src/runtime.ts'
import { makeGrantBudgetTool } from '../src/tools/grant-budget.ts'
import { makeGrantCheckTool } from '../src/tools/grant-check.ts'
import { makeGrantCrosscheckTool } from '../src/tools/grant-crosscheck.ts'
import { makeGrantEligibilityTool } from '../src/tools/grant-eligibility.ts'
import { makeGrantPackTool } from '../src/tools/grant-pack.ts'
import { makeGrantReportTool } from '../src/tools/grant-report.ts'
import { VERSION } from '../src/version.ts'
import { FULL_GRANT } from './fixtures.ts'

const AT = new Date('2026-10-05T09:00:00.000Z')
let workspace: string
let store: string

beforeEach(async () => {
  workspace = await mkdtemp(path.join(tmpdir(), 'grant-work-'))
  store = await mkdtemp(path.join(tmpdir(), 'grant-store-'))
  await writeFile(path.join(workspace, 'grant.md'), FULL_GRANT, 'utf8')
})

afterEach(async () => {
  for (const directory of [workspace, store]) {
    if (directory.startsWith(tmpdir())) await rm(directory, { recursive: true, force: true })
  }
})

/** Build a runtime for the current temp workspace. */
function runtime(options: { now?: () => Date; officeKit?: unknown } = {}): GrantRuntime {
  return new GrantRuntime({
    config: resolveConfig({ workspaceRoot: workspace, root: store }),
    now: options.now ?? (() => AT),
    ...(options.officeKit === undefined ? {} : { officeKit: options.officeKit as never }),
  })
}

const EXEC = {} as never

describe('runtime', () => {
  it('检查文本并写入密封 REP 记录', async () => {
    const result = await runtime().check({ text: FULL_GRANT })
    expect(result.analysis.present).toBe(26)
    expect(result.analysis.total).toBe(26)
    expect(result.evidenceId).toMatch(/^ev-/u)
    expect(result.recordPath).toBeDefined()
    const record = JSON.parse(await readFile(result.recordPath!, 'utf8')) as unknown
    expect(validateRep(record).ok, JSON.stringify(validateRep(record).issues)).toBe(true)
    const value = record as {
      manifest?: { integrity?: { manifestHash?: string } }
      evidence?: Array<{ anchors?: Array<{ kind?: string; quote?: string }> }>
    }
    expect(value.manifest?.integrity?.manifestHash).toMatch(/^[0-9a-f]{64}$/u)
    expect(value.evidence?.[0]?.anchors?.some(anchor => anchor.kind === 'char' && typeof anchor.quote === 'string')).toBe(true)
  })

  it('同一份本子重复检查不冲突，时间戳仍保持稳定', async () => {
    let now = Date.parse('2026-10-05T09:00:00.000Z')
    const instance = new GrantRuntime({
      config: resolveConfig({ workspaceRoot: workspace, root: store }),
      now: () => new Date(now),
    })
    const first = await instance.check({ path: 'grant.md' })
    now += 3_600_000
    const second = await instance.check({ path: 'grant.md' })
    expect(second.evidenceId).toBe(first.evidenceId)
    expect(second.recordPath).not.toBe(first.recordPath)
  })

  it('读取工作区文件并拒绝越界、二进制、不存在与超限', async () => {
    const result = await runtime().check({ path: 'grant.md' })
    expect(result.analysis.scheme).toBe('其他')
    await expect(runtime().check({ path: '../escape.md' })).rejects.toMatchObject({ code: 'PATH_ESCAPE' })
    await expect(runtime().check({ path: 'missing.md' })).rejects.toMatchObject({ code: 'NOT_FOUND' })
    await writeFile(path.join(workspace, 'binary.bin'), Buffer.from([0, 1, 2, 3]))
    await expect(runtime().check({ path: 'binary.bin' })).rejects.toMatchObject({ code: 'UNSUPPORTED_FILE' })
    await writeFile(path.join(workspace, 'grant.pdf'), 'pdf', 'utf8')
    await expect(runtime().check({ path: 'grant.pdf' })).rejects.toMatchObject({ code: 'UNSUPPORTED_FILE' })
    await writeFile(path.join(workspace, 'grant.docx'), 'docx', 'utf8')
    await expect(runtime().check({ path: 'grant.docx', persist: false })).rejects.toMatchObject({ code: 'UNSUPPORTED_FILE' })
    const tiny = new GrantRuntime({ config: resolveConfig({ workspaceRoot: workspace, root: store, maxChars: 10 }), now: () => AT })
    await expect(tiny.check({ text: FULL_GRANT })).rejects.toMatchObject({ code: 'TOO_LARGE' })
    await writeFile(path.join(workspace, 'large.md'), 'x'.repeat(41), 'utf8')
    await expect(tiny.check({ path: 'large.md' })).rejects.toMatchObject({ code: 'TOO_LARGE' })
    await expect(runtime().check({})).rejects.toMatchObject({ code: 'INVALID_INPUT' })
  })

  it('Office kit 存在时把 docx 转成文本', async () => {
    await writeFile(path.join(workspace, 'grant.docx'), 'docx', 'utf8')
    const converted = path.join(workspace, 'converted.txt')
    await writeFile(converted, FULL_GRANT, 'utf8')
    const officeKit = {
      convertTo: async (request: { extension: string; format: string; output: { name: string } }) => {
        expect(request.extension).toBe('docx')
        expect(request.format).toBe('txt')
        return { path: converted }
      },
    }
    const result = await runtime({ officeKit }).check({ path: 'grant.docx', persist: false })
    expect(result.analysis.total).toBe(26)
    expect(result.analysis.present).toBe(26)
  })

  it('拒绝非法预算字段而不是让 NaN 或字符串泄漏进合计', async () => {
    await expect(runtime().budget({ items: [{ category: '设备费', amount: '10' as never }] })).rejects.toMatchObject({ code: 'INVALID_INPUT' })
    await expect(runtime().budget({ items: [], totalDirect: '10' as never })).rejects.toMatchObject({ code: 'INVALID_INPUT' })
    await expect(runtime().budget({ items: [], categories: '设备费' as never })).rejects.toMatchObject({ code: 'INVALID_INPUT' })
  })

  it('从文本和文件解析预算并保留单位', async () => {
    const text = '设备费：35 万元（设备清单）\n业务费：20 万元\n劳务费：5 万元\n间接费用：6 万元\n合计：66 万元\n'
    const fromText = await runtime().budget({ text })
    expect(fromText.items).toHaveLength(4)
    expect(fromText.unit).toBe('万元')
    expect(fromText.total).toBe(66)
    expect(fromText.source).toBe('text')
    await writeFile(path.join(workspace, 'budget.md'), '| 科目 | 金额（万元） | 说明 |\n|---|---|---|\n| 设备费 | 35 | 设备 |\n| 业务费 | 20 | 材料 |\n| 间接费用 | 6 | 管理 |\n| 合计 | 61 | |\n', 'utf8')
    const fromFile = await runtime().budget({ path: 'budget.md' })
    expect(fromFile.items).toHaveLength(3)
    expect(fromFile.unit).toBe('万元')
    expect(fromFile.total).toBe(61)
    expect(fromFile.source).toBe('file')
  })

  it('扫描材料包：递归、组合类型、哈希和上限', async () => {
    const materials = path.join(workspace, 'materials')
    await mkdir(path.join(materials, 'sub'), { recursive: true })
    await writeFile(path.join(materials, '申请书.md'), FULL_GRANT, 'utf8')
    await writeFile(path.join(materials, '申请书预算表.md'), '预算', 'utf8')
    await writeFile(path.join(materials, 'sub', '伦理批件.pdf'), 'pdf', 'utf8')
    const result = await runtime().pack({ path: 'materials', depth: 1, hash: true })
    expect(result.entries.length).toBe(3)
    const combined = result.entries.find(entry => entry.path === '申请书预算表.md')
    expect(combined?.kinds).toEqual(expect.arrayContaining(['application', 'budget']))
    expect(result.entries.every(entry => typeof entry.sha256 === 'string')).toBe(true)
    expect(result.issues.some(issue => issue.code === 'no_application')).toBe(false)
    const shallow = await runtime().pack({ path: 'materials', depth: 0 })
    expect(shallow.entries.some(entry => entry.path === 'sub/伦理批件.pdf')).toBe(false)
    expect(shallow.issues.some(issue => issue.code === 'no_ethics')).toBe(true)
    const capped = await runtime().pack({ path: 'materials', maxEntries: 1 })
    expect(capped.entries).toHaveLength(1)
    expect(capped.issues.some(issue => issue.code === 'materials_truncated')).toBe(true)
    const policy = await runtime().pack({
      path: 'materials',
      requirements: { asOf: '2026-03-01', scheme: '优青', required: { cv: 'warning', cooperation: 'error', recommendation: 'warning' } },
    })
    expect(policy.issues.find(issue => issue.code === 'no_cv')?.severity).toBe('warning')
    expect(policy.issues.find(issue => issue.code === 'no_cooperation')?.severity).toBe('error')
    expect(policy.issues.find(issue => issue.code === 'no_recommendation')?.severity).toBe('warning')
    await expect(runtime().pack({ requirements: { asOf: '', required: {} } })).rejects.toMatchObject({ code: 'INVALID_INPUT' })
  })

  it('合并报告写出 Markdown/JSON/SARIF、证据与密封记录', async () => {
    const materials = path.join(workspace, 'materials')
    await mkdir(materials)
    await writeFile(path.join(materials, '申请书.md'), FULL_GRANT, 'utf8')
    await writeFile(path.join(materials, '预算表.md'), '预算', 'utf8')
    await writeFile(path.join(workspace, 'budget.md'), '设备费：35 万元\n间接费用：6 万元\n合计：41 万元\n', 'utf8')
    const result = await runtime().report({
      path: 'grant.md',
      budget: { path: 'budget.md' },
      materials: 'materials',
      materialRequirements: { asOf: '2026-03-01', required: { cv: 'warning' } },
    })
    expect(result.evidenceIds).toHaveLength(3)
    expect(result.recordPath).toBeDefined()
    expect(result.materialRequirements?.asOf).toBe('2026-03-01')
    expect(result.crosschecks.length).toBeGreaterThan(0)
    const markdown = await readFile(result.exports.markdown, 'utf8')
    expect(markdown).toContain('基金本子检查')
    expect(markdown).toContain('预算校验')
    expect(markdown).toContain('申请材料包')
    const report = JSON.parse(await readFile(result.exports.json, 'utf8')) as { evidenceIds?: string[]; budget?: unknown; materials?: unknown; crosschecks?: unknown[]; materialRequirements?: { asOf?: string } }
    expect(report.evidenceIds).toHaveLength(3)
    expect(report.budget).toBeDefined()
    expect(report.materials).toBeDefined()
    expect(report.crosschecks?.length).toBeGreaterThan(0)
    expect(report.materialRequirements?.asOf).toBe('2026-03-01')
    expect(JSON.parse(await readFile(result.exports.sarif, 'utf8'))).toHaveProperty('runs')
    const record = JSON.parse(await readFile(result.recordPath!, 'utf8')) as unknown
    expect(validateRep(record).ok, JSON.stringify(validateRep(record).issues)).toBe(true)
    expect((record as { artifacts?: unknown[] }).artifacts).toHaveLength(3)
  })

  it('跨文件检查比较正文经费数字并提示材料包缺预算表', async () => {
    const text = '项目名称：测试\n项目总经费 41 万元。\n直接费用 35 万元，间接费用 6 万元。\n'
    const budget = { items: [{ category: '设备费', amount: 35, note: '设备' }, { category: '间接费用', amount: 6, note: '管理' }] }
    const matched = await runtime().crosscheck({ text, budget })
    expect(matched.checks.some(check => check.code === 'budget-total-match')).toBe(true)
    expect(matched.checks.some(check => check.code === 'budget-direct-match')).toBe(true)
    expect(matched.checks.some(check => check.code === 'budget-indirect-match')).toBe(true)
    const mismatch = await runtime().crosscheck({ text: '项目总经费 40 万元。', budget })
    expect(mismatch.checks.some(check => check.code === 'budget-total-mismatch')).toBe(true)
    const materials = path.join(workspace, 'material-without-budget')
    await mkdir(materials)
    await writeFile(path.join(materials, '申请书.md'), text, 'utf8')
    const missingBudget = await runtime().crosscheck({ text, budget, materials: 'material-without-budget' })
    expect(missingBudget.checks.some(check => check.code === 'materials-budget-missing')).toBe(true)
    await writeFile(path.join(materials, '申请书.md'), '项目名称：另一个题目\n申请人：李四\n青年科学基金项目\n', 'utf8')
    const changed = await runtime().crosscheck({
      text: '项目名称：测试\n申请人：张三\n面上项目。\n项目总经费 41 万元。\n',
      budget,
      materials: 'material-without-budget',
    })
    expect(changed.checks.some(check => check.code === 'project-name-mismatch')).toBe(true)
    expect(changed.checks.some(check => check.code === 'applicant-mismatch')).toBe(true)
    expect(changed.checks.some(check => check.code === 'scheme-mismatch')).toBe(true)
    const periodMatch = await runtime().crosscheck({
      text: '研究期限：2027年1月至2029年12月\n\n## 年度研究计划\n2027年：启动；2028年：随访；2029年：总结。\n',
    })
    expect(periodMatch.checks.some(check => check.code === 'research-period-match')).toBe(true)
    const periodMismatch = await runtime().crosscheck({
      text: '研究期限：2027年1月至2029年12月\n\n## 年度研究计划\n2027年：启动；2030年：随访。\n',
    })
    expect(periodMismatch.checks.some(check => check.code === 'research-period-mismatch')).toBe(true)
    const link = `${workspace}-link`
    await symlink(workspace, link, process.platform === 'win32' ? 'junction' : 'dir')
    try {
      const linked = new GrantRuntime({
        config: resolveConfig({ workspaceRoot: link, root: store }),
        now: () => AT,
      })
      const result = await linked.crosscheck({
        text: '项目名称：测试\n申请人：张三\n面上项目。\n项目总经费 41 万元。\n',
        budget,
        materials: 'material-without-budget',
      })
      expect(result.checks.some(check => check.code === 'project-name-mismatch')).toBe(true)
    } finally {
      await rm(link, { recursive: true, force: true })
    }
  })
})

describe('tools', () => {
  it('声明六个工具与 schema', () => {
    for (const [tool, name] of [
      [makeGrantCheckTool(runtime()), 'grant_check'],
      [makeGrantBudgetTool(runtime()), 'grant_budget'],
      [makeGrantPackTool(runtime()), 'grant_pack'],
      [makeGrantReportTool(runtime()), 'grant_report'],
      [makeGrantCrosscheckTool(runtime()), 'grant_crosscheck'],
      [makeGrantEligibilityTool(), 'grant_eligibility'],
    ] as const) {
      expect(tool.name).toBe(name)
      expect(Object.keys(tool.parameters).length).toBeGreaterThan(0)
      expect(tool.output.schema).toBeDefined()
    }
  })

  it('grant_check 的 render 把缺失项交给模型，presentationMeta 给卡片', async () => {
    const tool = makeGrantCheckTool(runtime())
    const value = await tool.execute({ text: '只有一句话。', persist: false }, EXEC) as unknown
    const blocks = tool.output.render({ text: '只有一句话。', persist: false }, value as never) as Array<{ type: string; text?: string }>
    const text = blocks.map(block => block.text ?? '').join('\n')
    expect(text).toContain('缺失（核心）')
    expect(text).toContain('科学问题属性')
    const meta = tool.output.presentationMeta?.({}, value as never) as { kind?: string; missing?: string[] } | undefined
    expect(meta?.kind).toBe('grant-check')
    expect(meta?.missing).toContain('科学问题属性')
  })

  it('grant_budget 工具返回合计与失败数', async () => {
    const tool = makeGrantBudgetTool(runtime())
    const value = await tool.execute({ items: [{ category: '设备费', amount: 10, note: '清单' }], totalDirect: 10 }, EXEC) as {
      ok: true
      budget: { valid: boolean; direct: number }
    }
    expect(value.ok).toBe(true)
    expect(value.budget.valid).toBe(true)
    expect(value.budget.direct).toBe(10)
  })

  it('grant_budget 的 render 列出失败检查明细', async () => {
    const tool = makeGrantBudgetTool(runtime())
    const value = await tool.execute({
      items: [
        { category: '设备费', amount: 10, note: '设备' },
        { category: '业务费', amount: 20, note: '材料' },
      ],
      totalDirect: 31,
    }, EXEC) as unknown
    const blocks = tool.output.render({}, value as never) as Array<{ type: string; text?: string }>
    const text = blocks.map(block => block.text ?? '').join('\n')
    expect(text).toContain('direct-mismatch')
    expect(text).toContain('直接费用合计 31 与科目之和 30 不一致')
  })

  it('grant_pack 工具报告问题与导出路径', async () => {
    const tool = makeGrantPackTool(runtime())
    const value = await tool.execute({}, EXEC) as { ok: true; materials: { ready: boolean; issues: Array<{ code: string }> }; exports: { json: string } }
    expect(value.ok).toBe(true)
    expect(value.materials.ready).toBe(false)
    expect(value.materials.issues.some(issue => issue.code === 'no_application')).toBe(true)
    expect(value.exports.json).toContain('materials-')
  })

  it('错误通过 HarnessError/ToolArgsError 抛出而不是 ok:false', async () => {
    await expect(makeGrantCheckTool(runtime()).execute({}, EXEC)).rejects.toMatchObject({ name: 'ToolArgsError', code: 'INVALID_ARGS' })
    await expect(makeGrantBudgetTool(runtime()).execute({ items: [{ category: '设备费', amount: '10' }] }, EXEC)).rejects.toMatchObject({ code: 'INVALID_INPUT' })
    await expect(makeGrantBudgetTool(runtime()).execute({}, EXEC)).rejects.toMatchObject({ name: 'ToolArgsError', code: 'INVALID_ARGS' })
  })

  it('grant_eligibility 只回显问题和事实，不判定资格', async () => {
    const tool = makeGrantEligibilityTool()
    const value = await tool.execute({ facts: { title: '副教授' } } as never, {} as never) as unknown as {
      ok: true
      questions: Array<{ field: string; answered: boolean }>
      answered: number
      unansweredRequired: number
    }
    expect(value.ok).toBe(true)
    expect(value.answered).toBe(1)
    expect(value.questions.find(question => question.field === 'title')?.answered).toBe(true)
    expect(value.unansweredRequired).toBeGreaterThan(0)
    await expect(tool.execute({ policy: { questions: [{ id: 'x', field: 'x', question: '?' }] } } as never, {} as never))
      .rejects.toMatchObject({ code: 'INVALID_INPUT' })
  })
})

describe('package', () => {
  it('版本、bundle 与 client 契约', async () => {
    const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')) as Record<string, unknown>
    expect(pkg['version']).toBe(VERSION)
    expect(pkg['dsh']).toMatchObject({ manifestVersion: 1, bundle: { patch: './cordis.patch.yml' }, client: { platform: 'web' } })
    expect(pkg['exports']).toMatchObject({ './client': './client.js' })
    expect(pkg['dependencies']).toEqual({})
  })
})
