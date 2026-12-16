/**
 * Parse a Chinese budget table or list into structured amounts.
 *
 * The parser is deliberately conservative: it understands Markdown/pipe
 * tables, `科目：金额 万元` lines and a small set of total rows. It never
 * guesses a unit when two units are mixed, and it never invents a category.
 *
 * @module dsh-grant-cn/budget-parse
 */

import type { BudgetItem } from './budget.ts'
import { GrantError } from './errors.ts'

/** Result of parsing one budget text. */
export interface ParsedBudget {
  readonly items: BudgetItem[]
  readonly totalDirect?: number
  readonly totalIndirect?: number
  readonly total?: number
  readonly unit?: string
  readonly source: 'table' | 'lines'
}

const TOTAL_DIRECT = /直接费用合计|直接经费合计/u
const TOTAL_INDIRECT = /间接费用合计|间接经费合计/u
const TOTAL_ALL = /^(?:合计|总计|总经费|经费总额|项目总经费|项目总预算)(?:（[^）]*）)?$/u
const TOTAL_CATEGORY = /合计|总计|总经费|经费总额|预算总额/u
const NUMBER = String.raw`[¥￥]?\s*(\d[\d,]*(?:\.\d+)?)\s*(万元|元|万)?`
const LINE_WITH_COLON = new RegExp(`^(?:[-*•]\\s*)?(?:[（(]?\\d{1,2}[)）.、]\\s*)?([^：:\\n]{1,40}?)\\s*[：:]\\s*${NUMBER}\\s*(?:[（(]([^）)]*)[）)])?\\s*$`, 'u')
const LINE_WITH_SPACE = new RegExp(`^(?:[-*•]\\s*)?(?:[（(]?\\d{1,2}[)）.、]\\s*)?([^\\d\\n]{1,30}?)\\s+${NUMBER}\\s*(?:[（(]([^）)]*)[）)])?\\s*$`, 'u')

/** Normalize one unit token. */
function normalizeUnit(value: string | undefined): string | undefined {
  if (value === undefined || value === '') return undefined
  return value === '万' ? '万元' : value
}

/** Resolve one amount cell. */
function parseAmountCell(cell: string): { amount: number; unit?: string } | undefined {
  const cleaned = cell.replace(/[,\s]/gu, '')
  const match = /^[¥￥]?(\d+(?:\.\d+)?)(万元|元|万)?$/u.exec(cleaned)
  if (match === null) return undefined
  return { amount: Number(match[1]), ...(normalizeUnit(match[2]) === undefined ? {} : { unit: normalizeUnit(match[2])! }) }
}

/** Strip Markdown emphasis and leading list numbering from a category cell. */
function cleanCategory(value: string): string {
  return value
    .replace(/\*/gu, '')
    .replace(/^其中[：:]\s*/u, '')
    .replace(/^(?:[-*•]|(?:\d{1,2}[)）.、]))\s*/u, '')
    .trim()
}

/** Whether a table row is a Markdown separator. */
function isSeparator(cells: readonly string[]): boolean {
  return cells.length > 0 && cells.every(cell => /^:?-{2,}:?$/u.test(cell))
}

/** Unit named in a header cell. */
function headerUnit(cells: readonly string[]): string | undefined {
  for (const cell of cells) {
    const found = /万元|元/u.exec(cell)
    if (found !== null) return found[0] === '元' ? '元' : '万元'
  }
  return undefined
}

/** Record one total amount, rejecting a conflicting duplicate. */
function setTotal(
  key: 'total' | 'totalDirect' | 'totalIndirect',
  amount: number,
  totals: { total?: number; totalDirect?: number; totalIndirect?: number },
): void {
  if (totals[key] !== undefined && Math.abs(totals[key]! - amount) > 0.005) {
    throw new GrantError('INVALID_INPUT', `预算中 ${key} 出现互相矛盾的值：${totals[key]} 与 ${amount}`)
  }
  totals[key] = amount
}

/** Merge units and reject mixed units. */
function mergeUnit(current: string | undefined, candidate: string | undefined): string | undefined {
  if (candidate === undefined) return current
  if (current === undefined) return candidate
  if (current !== candidate) throw new GrantError('INVALID_INPUT', `预算单位混用：${current} 与 ${candidate}`)
  return current
}

/** Parse pipe-table rows. */
function parseTable(text: string): ParsedBudget | undefined {
  const items: BudgetItem[] = []
  const totals: { total?: number; totalDirect?: number; totalIndirect?: number } = {}
  let unit: string | undefined
  let sawAmount = false
  for (const rawLine of text.split(/\r?\n/u)) {
    const line = rawLine.trim()
    if (!line.includes('|')) continue
    const cells = line.split('|').map(cell => cell.trim())
    if (cells[0] === '') cells.shift()
    if (cells[cells.length - 1] === '') cells.pop()
    if (cells.length < 2 || isSeparator(cells)) continue
    unit = mergeUnit(unit, headerUnit(cells))
    let amountIndex = -1
    let amount: { amount: number; unit?: string } | undefined
    for (const [index, cell] of cells.entries()) {
      const parsed = parseAmountCell(cell)
      if (parsed !== undefined) {
        amountIndex = index
        amount = parsed
        break
      }
    }
    if (amount === undefined || amountIndex < 0) continue
    const before = cells.slice(0, amountIndex).map(cleanCategory).filter(cell => cell !== '')
    const category = before[0] ?? ''
    if (category === '' || /^(?:科目|类别|项目|费用|预算科目)$/u.test(category)) continue
    sawAmount = true
    unit = mergeUnit(unit, amount.unit)
    const noteCells = cells.slice(amountIndex + 1).map(cell => cell.trim()).filter(cell => cell !== '')
    if (TOTAL_DIRECT.test(category)) {
      setTotal('totalDirect', amount.amount, totals)
    } else if (TOTAL_INDIRECT.test(category)) {
      setTotal('totalIndirect', amount.amount, totals)
    } else if (TOTAL_CATEGORY.test(category)) {
      setTotal('total', amount.amount, totals)
    } else {
      items.push({ category, amount: amount.amount, ...(noteCells.length === 0 ? {} : { note: noteCells.join('；') }) })
    }
  }
  if (!sawAmount) return undefined
  return {
    items,
    ...(totals.totalDirect === undefined ? {} : { totalDirect: totals.totalDirect }),
    ...(totals.totalIndirect === undefined ? {} : { totalIndirect: totals.totalIndirect }),
    ...(totals.total === undefined ? {} : { total: totals.total }),
    ...(unit === undefined ? {} : { unit }),
    source: 'table',
  }
}

/** Parse simple `科目：金额` lines. */
function parseLines(text: string): ParsedBudget | undefined {
  const items: BudgetItem[] = []
  const totals: { total?: number; totalDirect?: number; totalIndirect?: number } = {}
  let unit: string | undefined
  let sawAmount = false
  for (const rawLine of text.split(/\r?\n/u)) {
    const line = rawLine.trim()
    if (line === '' || line.startsWith('#') || line.includes('|')) continue
    const match = LINE_WITH_COLON.exec(line) ?? LINE_WITH_SPACE.exec(line)
    if (match === null) continue
    const category = cleanCategory(match[1] ?? '')
    if (category === '') continue
    const amount = Number(match[2]!.replace(/,/gu, ''))
    const parsedUnit = normalizeUnit(match[3])
    unit = mergeUnit(unit, parsedUnit)
    sawAmount = true
    const note = match[4]?.trim()
    if (TOTAL_DIRECT.test(category)) {
      setTotal('totalDirect', amount, totals)
    } else if (TOTAL_INDIRECT.test(category)) {
      setTotal('totalIndirect', amount, totals)
    } else if (TOTAL_ALL.test(category) || TOTAL_CATEGORY.test(category)) {
      setTotal('total', amount, totals)
    } else {
      items.push({ category, amount, ...(note === undefined || note === '' ? {} : { note }) })
    }
  }
  if (!sawAmount) return undefined
  return {
    items,
    ...(totals.totalDirect === undefined ? {} : { totalDirect: totals.totalDirect }),
    ...(totals.totalIndirect === undefined ? {} : { totalIndirect: totals.totalIndirect }),
    ...(totals.total === undefined ? {} : { total: totals.total }),
    ...(unit === undefined ? {} : { unit }),
    source: 'lines',
  }
}

/**
 * Parse a budget table or list.
 * @param text - budget text (Markdown table or lines like "设备费：35 万元").
 * @returns parsed items and optional totals; empty items mean the text had no readable rows.
 * @throws {GrantError} when units conflict or a total is contradictory.
 */
export function parseBudgetText(text: string): ParsedBudget {
  const table = parseTable(text)
  if (table !== undefined && table.items.length > 0) return table
  const lines = parseLines(text)
  if (lines !== undefined && lines.items.length > 0) return lines
  return table ?? lines ?? { items: [], source: 'lines' }
}
