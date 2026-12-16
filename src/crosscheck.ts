/**
 * Conservative cross-document checks: compare budget numbers mentioned in the
 * proposal text with a parsed budget, and note a missing budget file in a
 * materials pack. It never invents a number or a policy threshold.
 * @module dsh-grant-cn/crosscheck
 */

import type { BudgetResult } from './budget.ts'
import type { MaterialReport } from './pack.ts'

/** One cross-document check. */
export interface CrossCheck {
  readonly code: string
  readonly status: 'pass' | 'warn' | 'skipped'
  readonly detail: string
}

type ClaimKey = 'total' | 'direct' | 'indirect'

interface AmountClaim {
  readonly amount: number
  readonly unit?: string
}

const CLAIM_PATTERNS: Readonly<Record<ClaimKey, { pattern: RegExp; label: string }>> = {
  total: {
    pattern: /(?:项目总经费|总经费|经费总额|项目总预算|总预算|申请经费|预算总额)\s*(?:为|是|约|[：:])?\s*(?:人民币)?\s*([\d,]+(?:\.\d+)?)\s*(万元|元|万)?/u,
    label: '总经费',
  },
  direct: {
    pattern: /(?:直接费用|直接经费|直接费用合计)\s*(?:为|是|约|[：:])?\s*(?:人民币)?\s*([\d,]+(?:\.\d+)?)\s*(万元|元|万)?/u,
    label: '直接费用',
  },
  indirect: {
    pattern: /(?:间接费用|间接经费|间接费用合计)\s*(?:为|是|约|[：:])?\s*(?:人民币)?\s*([\d,]+(?:\.\d+)?)\s*(万元|元|万)?/u,
    label: '间接费用',
  },
}

function normalizeUnit(value: string | undefined): string | undefined {
  if (value === undefined) return undefined
  return value === '万' ? '万元' : value
}

function findClaim(text: string, key: ClaimKey): AmountClaim | undefined {
  const match = CLAIM_PATTERNS[key].pattern.exec(text)
  if (match === null) return undefined
  const unit = normalizeUnit(match[2])
  return {
    amount: Number(match[1]!.replace(/,/gu, '')),
    ...(unit === undefined ? {} : { unit }),
  }
}

function convert(amount: number, from: string | undefined, to: string | undefined): number {
  if (from === to || from === undefined || to === undefined) return amount
  if (from === '万元' && to === '元') return amount * 10_000
  if (from === '元' && to === '万元') return amount / 10_000
  return amount
}

function compare(key: ClaimKey, claim: AmountClaim | undefined, budget: BudgetResult): CrossCheck | undefined {
  if (claim === undefined) return undefined
  const expected = key === 'total' ? budget.total : key === 'direct' ? budget.direct : budget.indirect
  const targetUnit = budget.unit
  const converted = convert(claim.amount, claim.unit, targetUnit)
  const match = Math.abs(converted - expected) <= 0.01
  const label = CLAIM_PATTERNS[key].label
  const unit = targetUnit ?? claim.unit ?? ''
  return {
    code: `budget-${key}-${match ? 'match' : 'mismatch'}`,
    status: match ? 'pass' : 'warn',
    detail: match
      ? `正文${label} ${claim.amount}${claim.unit ?? ''} 与预算 ${expected}${unit} 一致`
      : `正文${label} ${claim.amount}${claim.unit ?? ''} 与预算 ${expected}${unit} 不一致`,
  }
}

/**
 * Run cross-document checks.
 * @param text - proposal text.
 * @param budget - optional budget result.
 * @param materials - optional materials report.
 * @returns deterministic checks, in a stable order.
 */
export function crossCheck(text: string, budget?: BudgetResult, materials?: MaterialReport): CrossCheck[] {
  const checks: CrossCheck[] = []
  if (budget !== undefined) {
    const claims = {
      total: findClaim(text, 'total'),
      direct: findClaim(text, 'direct'),
      indirect: findClaim(text, 'indirect'),
    }
    const found = (Object.entries(claims) as Array<[ClaimKey, AmountClaim | undefined]>).filter(([, claim]) => claim !== undefined)
    if (found.length === 0) {
      checks.push({ code: 'budget-claims-not-found', status: 'skipped', detail: '正文未出现可比较的经费数字；未比较' })
    }
    for (const [key, claim] of found) {
      const check = compare(key, claim, budget)
      if (check !== undefined) checks.push(check)
    }
    if (materials !== undefined && !materials.entries.some(entry => entry.kinds.includes('budget'))) {
      checks.push({ code: 'materials-budget-missing', status: 'warn', detail: '预算已校验，但材料包中未找到预算表' })
    }
  }
  return checks
}
