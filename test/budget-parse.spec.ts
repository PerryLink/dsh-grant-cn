/**
 * Budget text parsing.
 * @module test/budget-parse.spec
 */

import { describe, expect, it } from 'vitest'
import { parseBudgetText } from '../src/budget-parse.ts'
import { GrantError } from '../src/errors.ts'

describe('budget text', () => {
  it('parses a Markdown pipe table with totals and a unit', () => {
    const parsed = parseBudgetText(`| 科目 | 金额（万元） | 说明 |
|---|---|---|
| 设备费 | 35 | 设备清单 |
| 业务费 | 20 | 材料与测试 |
| 间接费用 | 6 | 管理费 |
| 直接费用合计 | 55 | |
| 合计 | 61 | |
`)
    expect(parsed.source).toBe('table')
    expect(parsed.items).toHaveLength(3)
    expect(parsed.totalDirect).toBe(55)
    expect(parsed.total).toBe(61)
    expect(parsed.unit).toBe('万元')
    expect(parsed.items[0]).toEqual({ category: '设备费', amount: 35, note: '设备清单' })
  })

  it('parses lines with units, notes and a total', () => {
    const parsed = parseBudgetText('设备费：35 万元（设备清单）\n业务费：20 万元\n间接费用：6 万元\n合计：61 万元\n')
    expect(parsed.source).toBe('lines')
    expect(parsed.items).toHaveLength(3)
    expect(parsed.items[0]?.note).toBe('设备清单')
    expect(parsed.total).toBe(61)
    expect(parsed.unit).toBe('万元')
  })

  it('rejects mixed units', () => {
    expect(() => parseBudgetText('设备费：35 万元\n业务费：20000 元\n')).toThrowError(GrantError)
  })

  it('returns no items for prose without budget rows', () => {
    expect(parseBudgetText('这里只讨论研究内容，没有预算表。').items).toEqual([])
  })
})
