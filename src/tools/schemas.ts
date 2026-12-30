/**
 * Shared output schemas for PTC callers.
 * @module dsh-grant-cn/tools/schemas
 */

export const ANALYSIS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    sections: { type: 'json', required: true },
    findings: { type: 'json', required: true },
    present: { type: 'number', required: true },
    total: { type: 'number', required: true },
    coverage: { type: 'number', required: true },
    coreMissing: { type: 'array', items: { type: 'string' }, required: true },
    attributes: { type: 'array', items: { type: 'string' }, required: true },
    scheme: { type: 'string', required: true },
    wordCount: { type: 'number', required: true },
    notes: { type: 'array', items: { type: 'string' }, required: true },
    warnings: { type: 'array', items: { type: 'string' }, required: true },
    placeholders: { type: 'json', required: true },
    checklist: { type: 'json', required: true },
    limits: { type: 'json' },
  },
} as const

export const BUDGET_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    items: { type: 'json', required: true },
    direct: { type: 'number', required: true },
    indirect: { type: 'number', required: true },
    total: { type: 'number', required: true },
    checks: { type: 'json', required: true },
    issues: { type: 'array', items: { type: 'string' }, required: true },
    valid: { type: 'boolean', required: true },
    fundingMode: { type: 'string', required: true },
    indirectRatioPercent: { type: 'number', required: true },
    policy: { type: 'json' },
    unit: { type: 'string' },
    source: { type: 'string' },
  },
} as const

export const MATERIALS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    rootId: { type: 'string', required: true },
    entries: { type: 'json', required: true },
    issues: { type: 'json', required: true },
    ready: { type: 'boolean', required: true },
  },
} as const

export const CROSSCHECK_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    code: { type: 'string', required: true },
    status: { type: 'string', required: true },
    detail: { type: 'string', required: true },
  },
} as const
