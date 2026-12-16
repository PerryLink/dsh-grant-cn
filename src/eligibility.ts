/**
 * Eligibility/limit questions.
 *
 * This module deliberately stops at a questionnaire: it never decides whether
 * an applicant is eligible. A caller can supply a dated policy pack (which
 * must state `asOf`) to add policy-specific questions; the answers are only
 * echoed back. Current-year rules remain the applicant's and the institution's
 * responsibility.
 *
 * @module dsh-grant-cn/eligibility
 */

import { GrantError } from './errors.ts'

/** One fact to confirm. */
export interface EligibilityQuestion {
  readonly id: string
  readonly field: string
  readonly question: string
  readonly required?: boolean
}

/** Optional dated eligibility policy pack. */
export interface EligibilityPolicy {
  readonly id?: string
  readonly version?: string
  readonly asOf: string
  readonly source?: string
  readonly questions: readonly EligibilityQuestion[]
}

/** One question with the supplied answer, when present. */
export interface EligibilityQuestionView {
  readonly id: string
  readonly field: string
  readonly question: string
  readonly required: boolean
  readonly answered: boolean
  readonly answer?: unknown
}

const DEFAULT_QUESTIONS: readonly EligibilityQuestion[] = [
  { id: 'age', field: 'birthYearOrAge', question: '出生年月/年龄（用于核对当年年龄要求）', required: true },
  { id: 'title', field: 'title', question: '现有专业技术职称', required: true },
  { id: 'degree', field: 'degree', question: '最高学位', required: false },
  { id: 'institution', field: 'institution', question: '依托单位/工作单位', required: true },
  { id: 'projectType', field: 'projectType', question: '拟申请项目类型', required: true },
  { id: 'activeProjects', field: 'activeProjects', question: '正在主持或参与的在研项目数量与名称', required: true },
  { id: 'applicationsThisYear', field: 'applicationsThisYear', question: '本年度已申请/拟申请的项目数量', required: true },
  { id: 'restricted', field: 'restricted', question: '是否属于被限制申请的人员或情形', required: true },
  { id: 'cooperationUnits', field: 'cooperationUnits', question: '是否涉及合作单位及其数量', required: false },
  { id: 'employmentStatus', field: 'employmentStatus', question: '在职、在站或在读状态', required: false },
]

function invalid(message: string): never {
  throw new GrantError('INVALID_INPUT', message)
}

function asString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') invalid(`${field} 必须是非空字符串`)
  return value
}

/**
 * Parse a dated eligibility policy pack.
 * @param raw - parsed JSON value.
 * @returns a validated policy.
 */
export function parseEligibilityPolicy(raw: unknown): EligibilityPolicy {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) invalid('eligibility policy 必须是 JSON 对象')
  const value = raw as { id?: unknown; version?: unknown; asOf?: unknown; source?: unknown; questions?: unknown }
  const asOf = asString(value.asOf, 'asOf')
  if (!Array.isArray(value.questions) || value.questions.length === 0 || value.questions.length > 100) {
    invalid('policy questions 必须是 1–100 项的数组')
  }
  const seen = new Set<string>()
  const questions: EligibilityQuestion[] = []
  for (const [index, entry] of value.questions.entries()) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) invalid(`policy questions[${index}] 必须是对象`)
    const item = entry as { id?: unknown; field?: unknown; question?: unknown; required?: unknown }
    const id = asString(item.id, `policy questions[${index}].id`)
    if (seen.has(id)) invalid(`policy questions[${index}].id 重复：${id}`)
    seen.add(id)
    const field = asString(item.field, `policy questions[${index}].field`)
    const question = asString(item.question, `policy questions[${index}].question`)
    if (item.required !== undefined && typeof item.required !== 'boolean') invalid(`policy questions[${index}].required 必须是布尔值`)
    questions.push({ id, field, question, ...(item.required === undefined ? {} : { required: item.required }) })
  }
  if (value.id !== undefined && typeof value.id !== 'string') invalid('policy id 必须是字符串')
  if (value.version !== undefined && typeof value.version !== 'string') invalid('policy version 必须是字符串')
  if (value.source !== undefined && typeof value.source !== 'string') invalid('policy source 必须是字符串')
  return {
    ...(typeof value.id === 'string' ? { id: value.id } : {}),
    ...(typeof value.version === 'string' ? { version: value.version } : {}),
    asOf,
    ...(typeof value.source === 'string' ? { source: value.source } : {}),
    questions,
  }
}

/**
 * Build question views from a policy (or the built-in questions) and supplied facts.
 * @param policy - optional dated policy.
 * @param facts - supplied field → value map.
 * @returns question views; no eligibility verdict is produced.
 */
export function eligibilityQuestions(policy: EligibilityPolicy | undefined, facts: Record<string, unknown>): EligibilityQuestionView[] {
  const questions = policy?.questions ?? DEFAULT_QUESTIONS
  return questions.map(entry => {
    const answer = facts[entry.field]
    return {
      id: entry.id,
      field: entry.field,
      question: entry.question,
      required: entry.required === true,
      answered: answer !== undefined && answer !== null && answer !== '',
      ...(answer === undefined ? {} : { answer }),
    }
  })
}
