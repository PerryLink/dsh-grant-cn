/**
 * `grant_eligibility` — collect eligibility/quota facts as a questionnaire.
 * It does not decide eligibility.
 * @module dsh-grant-cn/tools/grant-eligibility
 */

import { defineTool } from '@deepseek-ai/dsh-tools'
import { eligibilityQuestions, parseEligibilityPolicy, type EligibilityQuestionView } from '../eligibility.ts'
import { GrantError } from '../errors.ts'

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    questions: {
      type: 'array',
      required: true,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          id: { type: 'string', required: true },
          field: { type: 'string', required: true },
          question: { type: 'string', required: true },
          required: { type: 'boolean', required: true },
          answered: { type: 'boolean', required: true },
          answer: { type: 'json' },
        },
      },
    },
    answered: { type: 'number', required: true },
    required: { type: 'number', required: true },
    unansweredRequired: { type: 'number', required: true },
    policy: {
      type: 'object',
      additionalProperties: false,
      properties: {
        id: { type: 'string' },
        version: { type: 'string' },
        asOf: { type: 'string', required: true },
        source: { type: 'string' },
      },
    },
    note: { type: 'string', required: true },
  },
} as const

interface EligibilityValue {
  readonly ok: true
  readonly questions: readonly EligibilityQuestionView[]
  readonly answered: number
  readonly required: number
  readonly unansweredRequired: number
  readonly policy?: { readonly id?: string; readonly version?: string; readonly asOf: string; readonly source?: string }
  readonly note: string
}

function renderEligibility(value: EligibilityValue): string {
  const lines = [`grant_eligibility：${value.questions.length} 项待确认，${value.answered} 项已答，必填未答 ${value.unansweredRequired} 项`]
  if (value.policy !== undefined) {
    lines.push(`政策包：${value.policy.id ?? '未命名'}${value.policy.version === undefined ? '' : `@${value.policy.version}`}（${value.policy.asOf}${value.policy.source === undefined ? '' : `；${value.policy.source}`}）`)
  }
  const unanswered = value.questions.filter(question => question.required && !question.answered)
  if (unanswered.length > 0) {
    lines.push('请确认：' + unanswered.map(question => `${question.question}（字段 ${question.field}）`).join('；'))
  }
  const answered = value.questions.filter(question => question.answered)
  if (answered.length > 0) {
    lines.push('已提供：' + answered.map(question => `${question.field}=${String(question.answer)}`).join('；'))
  }
  lines.push(value.note)
  return lines.join('\n')
}

function eligibilityMeta(value: EligibilityValue): Record<string, unknown> {
  return {
    kind: 'grant-eligibility',
    questions: value.questions.length,
    answered: value.answered,
    unansweredRequired: value.unansweredRequired,
    ...(value.policy === undefined ? {} : { policy: value.policy }),
  }
}

/**
 * Build `grant_eligibility`.
 * @returns the tool definition.
 */
export function makeGrantEligibilityTool() {
  return defineTool({
    name: 'grant_eligibility',
    description: [
      '整理中文基金资格/限项需要确认的事实清单（dsh-grant-cn）：出生年月/年龄、职称、学位、依托单位、项目类型、在研与本年申请数量、限制情形等。',
      '',
      '只返回问题与已提供的事实，不判定资格、不计算限项、不替依托单位审核。可用 facts 提交已知事实，用 policy 传入带 asOf 的政策包问题（policy.questions）；当前年度规则请以指南和依托单位为准。',
    ].join('\n'),
    parameters: {
      facts: { type: 'json', description: '已知事实的对象，例如 { "title": "副教授", "activeProjects": 1 }；可选。' },
      policy: { type: 'json', description: '带 asOf 的政策包：{ asOf, source?, id?, version?, questions: [{id, field, question, required?}] }；可选。' },
    },
    output: {
      schema: OUTPUT_SCHEMA,
      render: (_args, value) => [{ type: 'text', text: renderEligibility(value as unknown as EligibilityValue) }],
      presentationMeta: (_args, value) => eligibilityMeta(value as unknown as EligibilityValue) as never,
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      let facts: Record<string, unknown> = {}
      if (args.facts !== undefined) {
        if (typeof args.facts !== 'object' || args.facts === null || Array.isArray(args.facts)) {
          throw new GrantError('INVALID_INPUT', 'facts 必须是对象')
        }
        facts = args.facts as Record<string, unknown>
      }
      const policy = args.policy === undefined ? undefined : parseEligibilityPolicy(args.policy)
      const questions = eligibilityQuestions(policy, facts)
      const required = questions.filter(question => question.required).length
      const answered = questions.filter(question => question.answered).length
      const unansweredRequired = questions.filter(question => question.required && !question.answered).length
      const note = '只整理需要确认的事实，不做资格/限项判定；请按当年指南与依托单位要求确认。'
      return {
        ok: true as const,
        questions: questions as never,
        answered,
        required,
        unansweredRequired,
        note,
        ...(policy === undefined ? {} : {
          policy: {
            ...(policy.id === undefined ? {} : { id: policy.id }),
            ...(policy.version === undefined ? {} : { version: policy.version }),
            asOf: policy.asOf,
            ...(policy.source === undefined ? {} : { source: policy.source }),
          },
        }),
      }
    },
  })
}
