/**
 * Proposal analysis, attributes/project types, checklist packs and budget checks.
 * @module test/analyze-budget.spec
 */

import { describe, expect, it } from 'vitest'
import { analyzeGrant, detectAttributes, detectScheme, splitSections } from '../src/analyze.ts'
import { checkBudget } from '../src/budget.ts'
import { GrantError } from '../src/errors.ts'
import { parseChecklistPack } from '../src/checklist.ts'
import { FULL_GRANT } from './fixtures.ts'

describe('章节与条目', () => {
  it('按中文编号切分章节，并支持（一）与（1）形式', () => {
    const sections = splitSections(FULL_GRANT)
    expect(sections.map(section => section.name)).toEqual(expect.arrayContaining(['rationale', 'content', 'plan', 'route', 'budget']))
    const parens = splitSections('（一）立项依据与研究内容\n内容很长的一段文字。\n1. 项目的立项依据\n内容\n（1）研究内容\n内容\n（二）研究基础\n内容\n')
    expect(parens.map(section => section.heading)).toEqual(expect.arrayContaining(['立项依据与研究内容', '项目的立项依据', '研究内容', '研究基础']))
  })

  it('完整本子命中全部 26 项并识别属性与项目类型', () => {
    const analysis = analyzeGrant(FULL_GRANT)
    expect(analysis.total).toBe(26)
    expect(analysis.present).toBe(26)
    expect(analysis.coverage).toBe(1)
    expect(analysis.attributes).toEqual(['C'])
    expect(analysis.coreMissing).toEqual([])
    expect(analysis.warnings).toEqual([])
  })

  it('空本子大量缺失且提示未识别属性', () => {
    const analysis = analyzeGrant('只有一句话。')
    expect(analysis.present).toBeLessThan(5)
    expect(analysis.coreMissing.length).toBeGreaterThan(5)
    expect(analysis.notes.join(' ')).toContain('科学问题属性')
  })

  it('识别四类属性与项目类型', () => {
    expect(detectAttributes('鼓励探索、突出原创')).toEqual(['A'])
    expect(detectAttributes('聚焦前沿、独辟蹊径')).toEqual(['B'])
    expect(detectAttributes('需求牵引、突破瓶颈')).toEqual(['C'])
    expect(detectAttributes('共性导向、交叉融通')).toEqual(['D'])
    expect(detectScheme('国家自然科学基金青年科学基金项目')).toBe('青年')
    expect(detectScheme('优秀青年科学基金项目')).toBe('优青')
    expect(detectScheme('国家杰出青年科学基金项目')).toBe('杰青')
    expect(detectScheme('地区科学基金项目')).toBe('地区')
    expect(detectScheme('联合基金项目')).toBe('联合')
    expect(detectScheme('面上项目')).toBe('面上')
    expect(detectScheme('重点项目')).toBe('重点')
    expect(detectScheme('其他项目')).toBe('其他')
  })

  it('报告正文提及、占位符、重复标题和摘要长度', () => {
    const text = `一、摘要
${'字'.repeat(450)}

研究目标出现在正文，但没有形成独立章节。

TODO 待补充

一、摘要
短

二、摘要
短
`
    const analysis = analyzeGrant(text)
    expect(analysis.warnings.some(warning => warning.includes('正文提及'))).toBe(true)
    expect(analysis.warnings.some(warning => warning.includes('占位符'))).toBe(true)
    expect(analysis.warnings.some(warning => warning.includes('重复章节标题'))).toBe(true)
    expect(analysis.warnings.some(warning => warning.includes('摘要'))).toBe(true)
    expect(analysis.placeholders.length).toBeGreaterThan(0)
  })

  it('按项目类型过滤清单条目并拒绝非法清单', () => {
    const pack = parseChecklistPack({
      id: 'custom',
      version: '1.0.0',
      items: [
        { id: 'common', label: 'Common', patterns: ['共同条目'], advice: '补', core: true },
        { id: 'mian', label: 'Mian', patterns: ['面上专用'], advice: '补', core: false, schemes: ['面上'] },
      ],
    })
    expect(analyzeGrant('共同条目 面上专用', { pack, scheme: '面上' }).total).toBe(2)
    expect(analyzeGrant('共同条目 面上专用', { pack, scheme: '青年' }).total).toBe(1)
    expect(() => parseChecklistPack({ id: 'x', version: '1', items: [{ id: 'a', label: 'A', patterns: ['('], advice: 'a', core: true }] }))
      .toThrowError(GrantError)
  })
})

describe('预算', () => {
  const items = [
    { category: '设备费', amount: 10, note: '设备清单' },
    { category: '业务费', amount: 20, note: '材料与测试' },
    { category: '劳务费', amount: 5, note: '研究生劳务' },
    { category: '间接费用', amount: 6, note: '管理费' },
  ]

  it('合计一致时通过并给出直接/间接合计', () => {
    const result = checkBudget({ items, totalDirect: 35, totalIndirect: 6, total: 41 })
    expect(result.valid).toBe(true)
    expect(result.direct).toBe(35)
    expect(result.indirect).toBe(6)
    expect(result.total).toBe(41)
    expect(result.indirectRatioPercent).toBe(14.63)
  })

  it('合计不一致时失败', () => {
    const result = checkBudget({ items, totalDirect: 40, total: 41 })
    expect(result.valid).toBe(false)
    expect(result.issues).toContain('直接费用合计不一致')
  })

  it('支持自定义间接费用科目', () => {
    const result = checkBudget({
      items: [
        { category: '设备费', amount: 10, note: '设备清单' },
        { category: '管理费', amount: 5 },
      ],
      categories: ['设备费', '管理费'],
      indirectCategories: ['管理费'],
      totalDirect: 10,
      totalIndirect: 5,
      total: 15,
    })
    expect(result.valid).toBe(true)
    expect(result.direct).toBe(10)
    expect(result.indirect).toBe(5)
  })

  it('负数、未知科目、重复科目、空预算都被报出', () => {
    const negative = checkBudget({ items: [{ category: '设备费', amount: -1 }] })
    expect(negative.valid).toBe(false)
    const unknown = checkBudget({ items: [{ category: '差旅费', amount: 10 }] })
    expect(unknown.valid).toBe(true)
    expect(unknown.checks.some(check => check.code === 'unknown-category')).toBe(true)
    const duplicate = checkBudget({ items: [...items, { category: '设备费', amount: 1 }] })
    expect(duplicate.checks.some(check => check.code === 'duplicate-category')).toBe(true)
    const empty = checkBudget({ items: [] })
    expect(empty.valid).toBe(false)
    expect(empty.checks.some(check => check.code === 'empty')).toBe(true)
  })

  it('没有测算依据时给出提醒，并按科目逐项检查依据', () => {
    const result = checkBudget({ items: [{ category: '设备费', amount: 10 }, { category: '间接费用', amount: 2 }] })
    expect(result.checks.some(check => check.code === 'no-basis')).toBe(true)
    expect(result.checks.filter(check => check.code === 'missing-basis').length).toBe(2)
  })

  it('非法金额被报出且不会把合计变成 NaN', () => {
    const result = checkBudget({ items: [{ category: '设备费', amount: 10 }, { category: '业务费', amount: 'oops' as never }] })
    expect(result.valid).toBe(false)
    expect(Number.isFinite(result.direct)).toBe(true)
    expect(result.direct).toBe(10)
    expect(result.checks.some(check => check.code === 'invalid-amount')).toBe(true)
  })

  it('支持包干制与调用方给出的间接比例阈值', () => {
    const lumpSum = checkBudget({ items: [], fundingMode: 'lump-sum' })
    expect(lumpSum.valid).toBe(true)
    expect(lumpSum.checks.some(check => check.code === 'empty' && check.status === 'warn')).toBe(true)
    const ratio = checkBudget({
      items: [{ category: '设备费', amount: 80, note: 'a' }, { category: '间接费用', amount: 20, note: 'b' }],
      indirectRatioMaxPercent: 10,
      indirectRatioMinPercent: 25,
    })
    expect(ratio.checks.some(check => check.code === 'indirect-ratio-max')).toBe(true)
    expect(ratio.checks.some(check => check.code === 'indirect-ratio-min')).toBe(true)
  })

  it('接受带日期的预算政策包并保留日期', () => {
    const result = checkBudget({
      items: [{ category: '设备费', amount: 80, note: 'a' }, { category: '间接费用', amount: 20, note: 'b' }],
      policy: { asOf: '2026-03-01', source: 'current guide', indirectRatioMaxPercent: 10 },
    })
    expect(result.checks.some(check => check.code === 'indirect-ratio-max')).toBe(true)
    expect(result.policy).toEqual({ asOf: '2026-03-01', source: 'current guide' })
    expect(() => checkBudget({ items, policy: { asOf: '' } })).toThrowError(TypeError)
  })
})
