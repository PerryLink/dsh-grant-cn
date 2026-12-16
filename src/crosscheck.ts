/**
 * Conservative cross-document checks: compare budget numbers mentioned in the
 * proposal text with a parsed budget, and note a missing budget file in a
 * materials pack. It never invents a number or a policy threshold.
 * @module dsh-grant-cn/crosscheck
 */

import type { BudgetResult } from './budget.ts'
import { detectScheme, splitSections } from './analyze.ts'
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

/** Optional application text for cross-document name/type checks. */
export interface CrossCheckOptions {
  /** Text of the application file from the materials pack, when it could be read. */
  readonly applicationText?: string
  /** Relative path of that application file, for the check detail. */
  readonly applicationPath?: string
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

/** Read a "项目名称：..." field and normalize surrounding whitespace. */
function projectName(text: string): string | undefined {
  const match = /(?:项目名称|项目题目)\s*[：:]\s*([^\n]{1,120})/u.exec(text)
  const value = match?.[1]?.replace(/\s+/gu, ' ').trim()
  return value === undefined || value === '' ? undefined : value
}

/** Read an applicant/project-leader field, stopping at common separators. */
function applicantName(text: string): string | undefined {
  const match = /(?:申请人|项目负责人)\s*[：:]\s*([^\n，,；;]{1,60})/u.exec(text)
  const value = match?.[1]?.replace(/\s+/gu, ' ').trim()
  return value === undefined || value === '' ? undefined : value
}

function labelOf(pathValue: string | undefined): string {
  return pathValue === undefined ? '材料包申请书' : `材料包申请书 ${pathValue}`
}

/** Extract the declared project period as a year range, when both ends are explicit. */
function researchPeriod(text: string): { readonly start: number; readonly end: number } | undefined {
  const match = /(?:研究期限|项目起止时间|研究起止时间|项目期限|研究期限为)\s*[：:]?\s*([^\n]{1,80})/u.exec(text)
  if (match === null) return undefined
  const years = [...match[1]!.matchAll(/\b(20\d{2})\b/gu)].map(found => Number(found[1]))
  if (years.length < 2) return undefined
  return { start: Math.min(...years), end: Math.max(...years) }
}

/** Extract years explicitly listed in the annual-plan section. */
function annualPlanYears(text: string): number[] {
  const section = splitSections(text).find(entry => entry.name === 'annual-plan')
  if (section === undefined) return []
  const body = text.slice(section.contentStart, section.end)
  return [...new Set([...body.matchAll(/\b(20\d{2})\b/gu)].map(found => Number(found[1])))]
}

/**
 * Run cross-document checks.
 * @param text - proposal text.
 * @param budget - optional budget result.
 * @param materials - optional materials report.
 * @returns deterministic checks, in a stable order.
 */
export function crossCheck(
  text: string,
  budget?: BudgetResult,
  materials?: MaterialReport,
  options: CrossCheckOptions = {},
): CrossCheck[] {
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
  if (options.applicationText !== undefined) {
    const proposalName = projectName(text)
    const applicationName = projectName(options.applicationText)
    if (proposalName !== undefined && applicationName !== undefined) {
      const match = proposalName === applicationName
      checks.push({
        code: match ? 'project-name-match' : 'project-name-mismatch',
        status: match ? 'pass' : 'warn',
        detail: match
          ? `项目名称一致：${proposalName}`
          : `项目名称不一致：正文“${proposalName}” vs ${labelOf(options.applicationPath)}“${applicationName}”`,
      })
    } else {
      checks.push({ code: 'project-name-unavailable', status: 'skipped', detail: '正文或材料包申请书中未找到“项目名称：”字段，未比较项目名称' })
    }
    const proposalApplicant = applicantName(text)
    const applicationApplicant = applicantName(options.applicationText)
    if (proposalApplicant !== undefined && applicationApplicant !== undefined) {
      const match = proposalApplicant === applicationApplicant
      checks.push({
        code: match ? 'applicant-match' : 'applicant-mismatch',
        status: match ? 'pass' : 'warn',
        detail: match
          ? `申请人一致：${proposalApplicant}`
          : `申请人不一致：正文“${proposalApplicant}” vs ${labelOf(options.applicationPath)}“${applicationApplicant}”`,
      })
    } else {
      checks.push({ code: 'applicant-unavailable', status: 'skipped', detail: '正文或材料包申请书中未找到“申请人：”/“项目负责人：”字段，未比较申请人' })
    }
    const proposalScheme = detectScheme(text)
    const applicationScheme = detectScheme(options.applicationText)
    if (proposalScheme !== '其他' && applicationScheme !== '其他') {
      checks.push({
        code: proposalScheme === applicationScheme ? 'scheme-match' : 'scheme-mismatch',
        status: proposalScheme === applicationScheme ? 'pass' : 'warn',
        detail: proposalScheme === applicationScheme
          ? `项目类型一致：${proposalScheme}`
          : `项目类型不一致：正文 ${proposalScheme} vs ${labelOf(options.applicationPath)} ${applicationScheme}`,
      })
    } else {
      checks.push({ code: 'scheme-unavailable', status: 'skipped', detail: '正文或材料包申请书中未识别出明确项目类型，未比较项目类型' })
    }
  } else if (materials !== undefined) {
    checks.push({
      code: 'application-text-unavailable',
      status: 'skipped',
      detail: '材料包中没有可读取的申请书文本（可能只有 PDF、Office 转换不可用或没有申请书），未比较项目名称/类型',
    })
  }
  const period = researchPeriod(text)
  const planYears = annualPlanYears(text)
  if (period !== undefined && planYears.length > 0) {
    const outside = planYears.filter(year => year < period.start || year > period.end)
    checks.push({
      code: outside.length === 0 ? 'research-period-match' : 'research-period-mismatch',
      status: outside.length === 0 ? 'pass' : 'warn',
      detail: outside.length === 0
        ? `研究期限 ${period.start}–${period.end}；年度计划年份 ${planYears.join('、')} 均在期限内`
        : `研究期限 ${period.start}–${period.end}，但年度计划包含期限外年份 ${outside.join('、')}`,
    })
  }
  return checks
}
