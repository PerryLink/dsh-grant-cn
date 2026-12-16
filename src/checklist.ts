/**
 * Chinese grant-application checklist packs.
 *
 * The built-in pack is a starter checklist, not an official review form: every
 * item is a keyword or heading pattern, a hit does not prove the argument is
 * adequate, and a new year's guide may change the items. Packs carry their own
 * identity, date, source and optional limits so a check can say which rules it
 * used.
 *
 * @module dsh-grant-cn/checklist
 */

import { createHash } from 'node:crypto'
import { GrantError } from './errors.ts'

/** A checklist item. */
export interface GrantItem {
  /** Stable id. */
  readonly id: string
  /** Human-readable name. */
  readonly label: string
  /** Chinese/English patterns; any hit marks the item as present. */
  readonly patterns: readonly RegExp[]
  /** Advice when the item is missing. */
  readonly advice: string
  /** Corpus item (missing = warning), otherwise an info-level item. */
  readonly core: boolean
  /**
   * Section-shaped item. When the document has headings, a body-only mention
   * is reported as a weak match rather than a silent section hit.
   */
  readonly structural?: boolean
  /** Project types this item applies to; omission means every type. */
  readonly schemes?: readonly Scheme[]
}

/** Science-question attributes (four classes). */
export const SCIENCE_ATTRIBUTES = [
  { id: 'A', label: '鼓励探索、突出原创' },
  { id: 'B', label: '聚焦前沿、独辟蹊径' },
  { id: 'C', label: '需求牵引、突破瓶颈' },
  { id: 'D', label: '共性导向、交叉融通' },
] as const

/** Science-question attribute id. */
export type ScienceAttribute = (typeof SCIENCE_ATTRIBUTES)[number]['id']

/** Project types (metadata and optional pack filtering only). */
export const SCHEMES = ['青年', '面上', '重点', '优青', '杰青', '地区', '联合', '其他'] as const

/** Project type. */
export type Scheme = (typeof SCHEMES)[number]

const SCHEME_SET = new Set<string>(SCHEMES)

/**
 * Whether a value is a known project type.
 * @param value - candidate.
 * @returns true when the value is one of {@link SCHEMES}.
 */
export function isScheme(value: unknown): value is Scheme {
  return typeof value === 'string' && SCHEME_SET.has(value)
}

/** Optional limits carried by a checklist pack. */
export interface ChecklistLimits {
  /** Maximum non-whitespace characters in the abstract section, when present. */
  readonly abstractMaxChars?: number
  /** Minimum non-whitespace characters in a structural section; shorter gets a warning. */
  readonly minSectionChars?: number
}

/** One loadable checklist pack. */
export interface ChecklistPack {
  /** Pack id. */
  readonly id: string
  /** Pack version, included in evidence identity. */
  readonly version: string
  /** Date the pack describes; users can tell how current it is. */
  readonly asOf?: string
  /** Where the items/limits came from, or a reminder to verify them. */
  readonly source?: string
  /** Optional structural limits. */
  readonly limits?: ChecklistLimits
  /** Items in display order. */
  readonly items: readonly GrantItem[]
}

/** Default pack version. */
export const CHECKLIST_VERSION = 'grant-cn/v0.2.0'

/** Starter checklist pack. */
export const DEFAULT_CHECKLIST: ChecklistPack = {
  id: 'nsfc-starter',
  version: CHECKLIST_VERSION,
  asOf: '2026-12-16',
  source: 'Starter checklist for a Chinese grant application body; verify the current-year official guide and template.',
  limits: { abstractMaxChars: 400, minSectionChars: 20 },
  items: [
    { id: 'title', label: '项目名称', patterns: [/项目名称/u, /^#\s+\S/mu, /^题目/u], advice: '写清项目名称（与申请书封面一致）', core: true },
    { id: 'abstract', label: '摘要', patterns: [/摘\s*要/u], advice: '补中文摘要（400 字以内，含目标、内容、方法、意义）', core: true },
    { id: 'attribute', label: '科学问题属性', patterns: [/科学问题属性/u, /鼓励探索/u, /聚焦前沿/u, /需求牵引/u, /共性导向/u], advice: '选择并论证科学问题属性（A/B/C/D 四类之一）', core: true },
    { id: 'rationale', label: '立项依据', patterns: [/立项依据/u, /研究背景/u, /研究意义/u], advice: '补立项依据：领域现状、关键科学问题、研究假说', core: true, structural: true },
    { id: 'objectives', label: '研究目标', patterns: [/研究目标/u, /总目标/u], advice: '写清研究目标（可检验、可结题）', core: true, structural: true },
    { id: 'content', label: '研究内容', patterns: [/研究内容/u], advice: '分条列出研究内容，与目标一一对应', core: true, structural: true },
    { id: 'plan', label: '研究方案', patterns: [/研究方案/u, /研究方法/u, /实验方案/u], advice: '补研究方案：设计、样本、方法、统计', core: true, structural: true },
    { id: 'route', label: '技术路线', patterns: [/技术路线/u, /流程图/u], advice: '补技术路线（建议配流程图）', core: true, structural: true },
    { id: 'innovation', label: '创新点', patterns: [/创新/u, /特色/u], advice: '写 2–3 条具体创新点（科学/方法/技术）', core: true, structural: true },
    { id: 'feasibility', label: '可行性分析', patterns: [/可行性/u], advice: '补可行性分析：理论、技术、条件、团队', core: true, structural: true },
    { id: 'foundation', label: '研究基础', patterns: [/研究基础/u, /工作基础/u, /前期基础/u], advice: '补前期工作基础（与本项目直接相关的数据/成果）', core: true, structural: true },
    { id: 'conditions', label: '工作条件', patterns: [/工作条件/u, /实验条件/u, /平台/u], advice: '说明依托平台与实验条件', core: false, structural: true },
    { id: 'team', label: '申请人/团队简介', patterns: [/申请人/u, /项目负责人/u, /研究团队/u, /课题组/u], advice: '补申请人简介与团队分工', core: false, structural: true },
    { id: 'budget', label: '经费预算', patterns: [/经费预算/u, /预算/u], advice: '补经费预算表（设备费/业务费/劳务费/间接费用）', core: true, structural: true },
    { id: 'budget-basis', label: '预算说明', patterns: [/预算说明/u, /测算依据/u, /测算说明/u], advice: '每一项预算给出测算依据', core: true, structural: true },
    { id: 'ethics', label: '伦理审查', patterns: [/伦理/u, /知情同意/u, /动物实验/u], advice: '涉及人/动物研究需伦理批件编号或说明', core: false, structural: true },
    { id: 'data', label: '数据共享', patterns: [/数据共享/u, /数据汇交/u, /开放获取/u, /数据管理/u], advice: '说明数据共享/汇交安排', core: false, structural: true },
    { id: 'quota', label: '限项说明', patterns: [/限项/u, /申请限项/u, /在研项目/u], advice: '核对限项要求并说明在研项目', core: false, structural: true },
    { id: 'references', label: '参考文献', patterns: [/参考文献/u, /References/iu], advice: '补参考文献（格式符合指南要求）', core: false, structural: true },
    { id: 'key-question', label: '拟解决的关键科学问题', patterns: [/拟解决的关键科学问题/u, /关键科学问题/u], advice: '明确写出拟解决的关键科学问题，并与研究内容对应', core: true, structural: true },
    { id: 'annual-plan', label: '年度研究计划', patterns: [/年度研究计划/u, /年度计划/u], advice: '补年度研究计划（时间表与阶段性目标）', core: true, structural: true },
    { id: 'expected-results', label: '预期研究结果', patterns: [/预期研究结果/u, /预期成果/u], advice: '补预期研究结果（成果形式与验证方式）', core: true, structural: true },
    { id: 'ongoing-projects', label: '在研项目情况', patterns: [/正在承担.*项目/u, /在研项目/u, /正在承担的项目/u], advice: '说明正在承担的与本项目相关的科研项目', core: false, structural: true },
    { id: 'completed-projects', label: '完成基金项目情况', patterns: [/完成.*基金项目/u, /已结题/u, /结题情况/u], advice: '说明已完成的国家自然科学基金项目情况', core: false, structural: true },
    { id: 'cooperation', label: '合作单位', patterns: [/合作单位/u, /合作研究单位/u, /主要参与单位/u], advice: '如涉及合作单位，补充合作单位与分工说明', core: false, structural: true },
    { id: 'application-code', label: '申请代码', patterns: [/申请代码/u], advice: '按当年指南填写申请代码', core: false },
  ],
}

/** Backwards-compatible alias for the built-in items. */
export const GRANT_ITEMS: readonly GrantItem[] = DEFAULT_CHECKLIST.items

/** Pattern input accepted by a JSON checklist pack. */
export type ChecklistPatternSpec = string | { readonly source: string; readonly flags?: string }

/** JSON checklist pack shape. */
export interface ChecklistPackInput {
  readonly id?: unknown
  readonly version?: unknown
  readonly asOf?: unknown
  readonly source?: unknown
  readonly limits?: unknown
  readonly items?: unknown
}

const ALLOWED_FLAGS = new Set(['i', 'm', 's', 'u'])

function invalid(message: string): never {
  throw new GrantError('INVALID_CHECKLIST', message)
}

function asString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') invalid(`${field} must be a non-empty string`)
  return value
}

function asPositiveInt(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) invalid(`${field} must be a positive safe integer`)
  return value
}

function patternFrom(spec: unknown, where: string): RegExp {
  let source: string
  let flags = 'u'
  if (typeof spec === 'string') {
    source = spec
  } else if (typeof spec === 'object' && spec !== null && !Array.isArray(spec) && typeof (spec as { source?: unknown }).source === 'string') {
    source = (spec as { source: string }).source
    const rawFlags = (spec as { flags?: unknown }).flags
    if (rawFlags !== undefined) {
      if (typeof rawFlags !== 'string' || [...rawFlags].some(flag => !ALLOWED_FLAGS.has(flag))) {
        invalid(`${where}: flags must contain only i, m, s, u`)
      }
      flags = [...new Set(rawFlags)].join('')
    }
  } else {
    invalid(`${where}: pattern must be a string or { source, flags? }`)
  }
  if (source.length === 0 || source.length > 500) invalid(`${where}: pattern source must be 1–500 characters`)
  try {
    return new RegExp(source, flags)
  } catch (error) {
    invalid(`${where}: invalid pattern: ${(error as Error).message}`)
  }
}

/**
 * Parse and validate a checklist pack from JSON data.
 * @param raw - parsed JSON value.
 * @returns a validated checklist pack.
 */
export function parseChecklistPack(raw: unknown): ChecklistPack {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) invalid('checklist pack must be a JSON object')
  const value = raw as ChecklistPackInput
  const id = asString(value.id, 'id')
  const version = asString(value.version, 'version')
  if (value.items === undefined || !Array.isArray(value.items) || value.items.length === 0) invalid('items must be a non-empty array')
  if (value.items.length > 200) invalid('items must not exceed 200 entries')
  const seen = new Set<string>()
  const items: GrantItem[] = []
  for (const [index, entry] of value.items.entries()) {
    const where = `items[${index}]`
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) invalid(`${where} must be an object`)
    const item = entry as { id?: unknown; label?: unknown; patterns?: unknown; advice?: unknown; core?: unknown; structural?: unknown; schemes?: unknown }
    const itemId = asString(item.id, `${where}.id`)
    if (seen.has(itemId)) invalid(`${where}.id is duplicated: ${itemId}`)
    seen.add(itemId)
    const label = asString(item.label, `${where}.label`)
    const advice = asString(item.advice, `${where}.advice`)
    if (typeof item.core !== 'boolean') invalid(`${where}.core must be a boolean`)
    if (item.structural !== undefined && typeof item.structural !== 'boolean') invalid(`${where}.structural must be a boolean`)
    if (!Array.isArray(item.patterns) || item.patterns.length === 0 || item.patterns.length > 50) {
      invalid(`${where}.patterns must be an array of 1–50 patterns`)
    }
    const patterns = item.patterns.map((spec, patternIndex) => patternFrom(spec, `${where}.patterns[${patternIndex}]`))
    let schemes: Scheme[] | undefined
    if (item.schemes !== undefined) {
      if (!Array.isArray(item.schemes) || item.schemes.some(scheme => typeof scheme !== 'string' || !SCHEME_SET.has(scheme))) {
        invalid(`${where}.schemes must be an array of known project types`)
      }
      schemes = item.schemes as Scheme[]
    }
    items.push({
      id: itemId,
      label,
      patterns,
      advice,
      core: item.core,
      ...(item.structural === undefined ? {} : { structural: item.structural }),
      ...(schemes === undefined ? {} : { schemes }),
    })
  }
  let limits: ChecklistLimits | undefined
  if (value.limits !== undefined) {
    if (typeof value.limits !== 'object' || value.limits === null || Array.isArray(value.limits)) invalid('limits must be an object')
    const raw = value.limits as { abstractMaxChars?: unknown; minSectionChars?: unknown }
    limits = {
      ...(raw.abstractMaxChars === undefined ? {} : { abstractMaxChars: asPositiveInt(raw.abstractMaxChars, 'limits.abstractMaxChars') }),
      ...(raw.minSectionChars === undefined ? {} : { minSectionChars: asPositiveInt(raw.minSectionChars, 'limits.minSectionChars') }),
    }
  }
  if (value.asOf !== undefined && typeof value.asOf !== 'string') invalid('asOf must be a string')
  if (value.source !== undefined && typeof value.source !== 'string') invalid('source must be a string')
  return {
    id,
    version,
    ...(typeof value.asOf === 'string' ? { asOf: value.asOf } : {}),
    ...(typeof value.source === 'string' ? { source: value.source } : {}),
    ...(limits === undefined ? {} : { limits }),
    items,
  }
}

/**
 * Parse a JSON checklist pack document.
 * @param text - JSON text.
 * @returns a validated checklist pack.
 */
export function parseChecklistJson(text: string): ChecklistPack {
  let raw: unknown
  try {
    raw = JSON.parse(text) as unknown
  } catch (error) {
    invalid(`checklist is not valid JSON: ${(error as Error).message}`)
  }
  return parseChecklistPack(raw)
}

/**
 * Stable content fingerprint for a pack. It includes pattern sources/flags and
 * limits, so a changed pack cannot silently reuse another pack's evidence id.
 * @param pack - checklist pack.
 * @returns lowercase SHA-256 hex.
 */
export function checklistFingerprint(pack: ChecklistPack): string {
  const normalized = {
    id: pack.id,
    version: pack.version,
    asOf: pack.asOf,
    source: pack.source,
    limits: pack.limits,
    items: pack.items.map(item => ({
      id: item.id,
      label: item.label,
      advice: item.advice,
      core: item.core,
      structural: item.structural,
      schemes: item.schemes,
      patterns: item.patterns.map(pattern => ({ source: pattern.source, flags: pattern.flags })),
    })),
  }
  return createHash('sha256').update(JSON.stringify(normalized)).digest('hex')
}

/**
 * Items applicable to one project type.
 * @param pack - checklist pack.
 * @param scheme - project type.
 * @returns the items that apply.
 */
export function itemsForScheme(pack: ChecklistPack, scheme: Scheme): readonly GrantItem[] {
  return pack.items.filter(item => item.schemes === undefined || item.schemes.includes(scheme))
}

/**
 * Look up one item in the built-in pack.
 * @param id - item id.
 * @returns the item or undefined.
 */
export function itemOf(id: string): GrantItem | undefined {
  return DEFAULT_CHECKLIST.items.find(item => item.id === id)
}
