/**
 * Proposal analysis: headings, checklist items, science attributes and project type.
 *
 * Matches are keyword/heading level. A hit carries a character locator and a
 * match type so callers can tell a section heading from a body mention. The
 * built-in checklist is a starter checklist, not a review verdict.
 *
 * @module dsh-grant-cn/analyze
 */

import {
  DEFAULT_CHECKLIST,
  SCIENCE_ATTRIBUTES,
  checklistFingerprint,
  itemsForScheme,
  type ChecklistPack,
  type GrantItem,
  type Scheme,
  type ScienceAttribute,
} from './checklist.ts'

/** One section range. */
export interface GrantSection {
  readonly name: string
  readonly heading: string
  readonly start: number
  /** First character of the section body (after an inline heading colon or the heading line). */
  readonly contentStart: number
  readonly end: number
}

/** One checklist item result. */
export interface GrantFinding {
  readonly id: string
  readonly label: string
  readonly status: 'present' | 'missing'
  readonly severity: 'info' | 'warning'
  readonly locator?: { readonly charStart: number; readonly charEnd: number; readonly match: string }
  readonly advice?: string
  /** Whether the hit was in a section heading or in the body text. */
  readonly match?: 'heading' | 'body'
  /** Section name when the hit lies inside a detected section. */
  readonly section?: string
}

/** One placeholder token. */
export interface PlaceholderMatch {
  readonly text: string
  readonly charStart: number
  readonly charEnd: number
}

/** Metadata about the checklist pack used. */
export interface GrantChecklistInfo {
  readonly id: string
  readonly version: string
  readonly asOf?: string
  readonly source?: string
  readonly fingerprint: string
}

/** Analysis result. */
export interface GrantAnalysis {
  readonly sections: readonly GrantSection[]
  readonly findings: readonly GrantFinding[]
  readonly present: number
  readonly total: number
  readonly coverage: number
  readonly coreMissing: readonly string[]
  readonly attributes: readonly ScienceAttribute[]
  readonly scheme: Scheme
  readonly wordCount: number
  readonly notes: readonly string[]
  readonly warnings: readonly string[]
  readonly placeholders: readonly PlaceholderMatch[]
  readonly checklist: GrantChecklistInfo
  readonly limits?: { readonly abstractChars?: number; readonly abstractMaxChars?: number }
}

/** Analysis options. */
export interface GrantAnalysisOptions {
  /** Explicit project type; otherwise inferred from the text. */
  readonly scheme?: Scheme
  /** Checklist pack; defaults to the built-in starter pack. */
  readonly pack?: ChecklistPack
}

/** Section names and heading keywords. */
const SECTION_PATTERNS: ReadonlyArray<{ name: string; pattern: RegExp }> = [
  { name: 'abstract', pattern: /摘\s*要/u },
  { name: 'rationale', pattern: /立项依据|研究背景|研究意义/u },
  { name: 'content', pattern: /研究内容/u },
  { name: 'objectives', pattern: /研究目标/u },
  { name: 'plan', pattern: /研究方案|研究方法|实验方案/u },
  { name: 'route', pattern: /技术路线/u },
  { name: 'innovation', pattern: /创新|特色/u },
  { name: 'feasibility', pattern: /可行性/u },
  { name: 'foundation', pattern: /研究基础|工作基础|前期基础/u },
  { name: 'conditions', pattern: /工作条件|实验条件/u },
  { name: 'team', pattern: /申请人|项目负责人|研究团队|课题组/u },
  { name: 'budget-basis', pattern: /预算说明|测算依据|测算说明/u },
  { name: 'budget', pattern: /经费预算|预算/u },
  { name: 'ethics', pattern: /伦理/u },
  { name: 'data', pattern: /数据共享|数据汇交/u },
  { name: 'quota', pattern: /限项/u },
  { name: 'references', pattern: /参考文献/u },
  { name: 'key-question', pattern: /拟解决的关键科学问题|关键科学问题/u },
  { name: 'annual-plan', pattern: /年度研究计划|年度计划/u },
  { name: 'expected-results', pattern: /预期研究结果|预期成果/u },
  { name: 'ongoing-projects', pattern: /正在承担|在研项目/u },
  { name: 'completed-projects', pattern: /完成.*基金项目|已结题|结题/u },
  { name: 'cooperation', pattern: /合作单位|合作研究单位|主要参与单位/u },
  { name: 'application-code', pattern: /申请代码/u },
]

/** Heading line. */
interface Heading {
  readonly name: string
  readonly heading: string
  readonly index: number
  readonly contentStart: number
}

const PLACEHOLDER_PATTERN = /待补充|待填写|待完善|请填写|请补充|TODO|TBD|XXX|×××/giu

/** Section body after the heading line. */
function sectionBody(text: string, section: GrantSection): string {
  return text.slice(Math.min(section.contentStart, section.end), section.end)
}

/** Non-whitespace character count. */
function contentLength(value: string): number {
  return value.replace(/\s/gu, '').length
}

/**
 * Split sections: Markdown headings, Chinese "一、"/"（一）" and "1."/"（1）" numbering.
 * @param text - proposal text.
 * @returns sections (empty when no heading was found).
 */
export function splitSections(text: string): GrantSection[] {
  const headings: Heading[] = []
  const push = (match: RegExpMatchArray): void => {
    const full = match[1]!
    const index = match.index!
    const fullStart = index + match[0].indexOf(full)
    const colon = full.search(/[：:]/u)
    const heading = colon === -1 ? full.trim() : full.slice(0, colon).trim()
    const contentStart = colon === -1
      ? (text.indexOf('\n', index) === -1 ? text.length : text.indexOf('\n', index) + 1)
      : fullStart + colon + 1
    const name = SECTION_PATTERNS.find(entry => entry.pattern.test(heading))?.name ?? heading.toLowerCase().slice(0, 30)
    headings.push({ name, heading, index, contentStart })
  }
  for (const match of text.matchAll(/^#{1,6}[ \t]+(.+?)[ \t]*$/gmu)) push(match)
  for (const match of text.matchAll(/^[一二三四五六七八九十]+[、.．][ \t]*(.+?)[ \t]*$/gmu)) push(match)
  for (const match of text.matchAll(/^[（(][一二三四五六七八九十]+[）)][ \t]*(.+?)[ \t]*$/gmu)) push(match)
  for (const match of text.matchAll(/^\d{1,2}[、.．][ \t]*(.+?)[ \t]*$/gmu)) push(match)
  for (const match of text.matchAll(/^[（(]\d{1,2}[）)][ \t]*(.+?)[ \t]*$/gmu)) push(match)
  headings.sort((left, right) => left.index - right.index)
  return headings.map((heading, index) => ({
    name: heading.name,
    heading: heading.heading,
    start: heading.index,
    contentStart: heading.contentStart,
    end: headings[index + 1]?.index ?? text.length,
  }))
}

/** Find a pattern hit in a fixed string. */
function firstMatch(value: string, patterns: readonly RegExp[]): RegExpExecArray | undefined {
  for (const pattern of patterns) {
    pattern.lastIndex = 0
    const match = pattern.exec(value)
    if (match !== null) return match
  }
  return undefined
}

/** Locate a match inside a heading in the full text. */
function headingLocator(
  text: string,
  section: GrantSection,
  match: RegExpExecArray,
): { readonly charStart: number; readonly charEnd: number; readonly match: string } {
  const headingStart = Math.max(text.indexOf(section.heading, section.start), section.start)
  return {
    charStart: headingStart + match.index,
    charEnd: headingStart + match.index + match[0].length,
    match: match[0].slice(0, 40),
  }
}

/** Section containing one character index. */
function sectionAt(sections: readonly GrantSection[], index: number): GrantSection | undefined {
  return sections.find(section => section.start <= index && index < section.end)
}

/** Find a heading hit for a structural item. */
function headingHit(
  text: string,
  sections: readonly GrantSection[],
  item: GrantItem,
): { readonly section: GrantSection; readonly locator: { readonly charStart: number; readonly charEnd: number; readonly match: string } } | undefined {
  for (const section of sections) {
    const match = firstMatch(section.heading, item.patterns)
    if (match !== undefined) return { section, locator: headingLocator(text, section, match) }
  }
  return undefined
}

/** Check one item against headings when structural, otherwise the whole text. */
function checkItem(
  text: string,
  item: GrantItem,
  sections: readonly GrantSection[],
): GrantFinding {
  if (item.structural === true && sections.length > 0) {
    const hit = headingHit(text, sections, item)
    if (hit !== undefined) {
      return {
        id: item.id,
        label: item.label,
        status: 'present',
        severity: 'info',
        locator: hit.locator,
        match: 'heading',
        section: hit.section.name,
      }
    }
  }
  const match = firstMatch(text, item.patterns)
  if (match !== undefined) {
    const section = sectionAt(sections, match.index)
    return {
      id: item.id,
      label: item.label,
      status: 'present',
      severity: 'info',
      locator: { charStart: match.index, charEnd: match.index + match[0].length, match: match[0].slice(0, 40) },
      match: 'body',
      ...(section === undefined ? {} : { section: section.name }),
    }
  }
  return { id: item.id, label: item.label, status: 'missing', severity: item.core ? 'warning' : 'info', advice: item.advice }
}

/**
 * Detect science-question attributes (multiple possible; a normal application
 * selects one).
 * @param text - proposal text.
 * @returns attribute ids in A–D order.
 */
export function detectAttributes(text: string): ScienceAttribute[] {
  const found: ScienceAttribute[] = []
  for (const attribute of SCIENCE_ATTRIBUTES) {
    const patterns: Record<ScienceAttribute, RegExp> = {
      A: /鼓励探索|突出原创/u,
      B: /聚焦前沿|独辟蹊径/u,
      C: /需求牵引|突破瓶颈/u,
      D: /共性导向|交叉融通/u,
    }
    if (patterns[attribute.id].test(text)) found.push(attribute.id)
  }
  return found
}

/**
 * Detect the project type (metadata only).
 * @param text - proposal text.
 * @returns the simplest matching project type.
 */
export function detectScheme(text: string): Scheme {
  // More specific talent programmes first: "优秀青年科学基金" and "国家杰出青年科学基金" both contain "青年科学基金".
  if (/优秀青年科学基金|优青/u.test(text)) return '优青'
  if (/国家杰出青年|杰出青年科学基金|杰青/u.test(text)) return '杰青'
  if (/青年科学基金|青年基金|青年项目/u.test(text)) return '青年'
  if (/地区科学基金|地区基金/u.test(text)) return '地区'
  if (/联合基金/u.test(text)) return '联合'
  if (/重点项目|重点支持/u.test(text)) return '重点'
  if (/面上项目/u.test(text)) return '面上'
  return '其他'
}

/** Find placeholder tokens. */
function detectPlaceholders(text: string): PlaceholderMatch[] {
  const found: PlaceholderMatch[] = []
  for (const match of text.matchAll(PLACEHOLDER_PATTERN)) {
    found.push({
      text: match[0],
      charStart: match.index,
      charEnd: match.index + match[0].length,
    })
    if (found.length >= 50) break
  }
  return found
}

/**
 * Analyse one Chinese proposal.
 * @param text - proposal text.
 * @param options - pack and project-type overrides.
 * @returns headings, checklist results, attributes, warnings and metadata.
 */
export function analyzeGrant(text: string, options: GrantAnalysisOptions = {}): GrantAnalysis {
  const pack = options.pack ?? DEFAULT_CHECKLIST
  const scheme = options.scheme ?? detectScheme(text)
  const sections = splitSections(text)
  const warnings: string[] = []
  let applicableItems = itemsForScheme(pack, scheme)
  if (applicableItems.length === 0) {
    applicableItems = pack.items
    warnings.push(`清单 ${pack.id}@${pack.version} 没有适用于项目类型“${scheme}”的条目；已按全部条目检查`)
  }
  const findings = applicableItems.map(item => checkItem(text, item, sections))
  const present = findings.filter(finding => finding.status === 'present').length
  const total = applicableItems.length
  const coverage = total === 0 ? 0 : Number((present / total).toFixed(4))
  const coreMissing = findings.filter(finding => finding.status === 'missing' && finding.severity === 'warning').map(finding => finding.id)
  const attributes = detectAttributes(text)
  const wordCount = text.replace(/\s/gu, '').length
  const notes: string[] = ['检测基于中文关键词与章节标题，换一种写法可能漏报；命中不代表论证充分', '本清单为起步清单，不是官方评审表']
  if (sections.length === 0) notes.push('未识别到章节标题，检查项按全文匹配')
  if (attributes.length === 0) notes.push('未识别到科学问题属性（A/B/C/D）')
  if (attributes.length > 1) notes.push(`识别到多个科学问题属性（${attributes.join('、')}），申请书通常只选一类`)
  if (sections.length > 0) {
    for (const finding of findings) {
      if (finding.status === 'present' && finding.match === 'body' && finding.label && applicableItems.find(item => item.id === finding.id)?.structural === true) {
        warnings.push(`正文提及但未形成章节标题：${finding.label}`)
      }
    }
  }
  const limits = pack.limits
  const minSectionChars = limits?.minSectionChars
  if (minSectionChars !== undefined) {
    for (const finding of findings) {
      if (finding.status !== 'present' || finding.match !== 'heading' || finding.section === undefined) continue
      const section = sections.find(entry => entry.name === finding.section)
      if (section === undefined) continue
      const chars = contentLength(sectionBody(text, section))
      if (chars < minSectionChars) warnings.push(`章节内容可能过短：${finding.label}（${chars} 字）`)
    }
  }
  let abstractChars: number | undefined
  const abstractMaxChars = limits?.abstractMaxChars
  const abstractSection = sections.find(section => section.name === 'abstract')
  if (abstractSection !== undefined) {
    abstractChars = contentLength(sectionBody(text, abstractSection))
    if (abstractMaxChars !== undefined && abstractChars > abstractMaxChars) {
      warnings.push(`摘要 ${abstractChars} 字，超过清单上限 ${abstractMaxChars} 字（按当年指南核对）`)
    }
  }
  const headingCounts = new Map<string, number>()
  for (const section of sections) {
    const key = section.heading.trim()
    headingCounts.set(key, (headingCounts.get(key) ?? 0) + 1)
  }
  for (const [heading, count] of headingCounts) {
    if (count > 1) warnings.push(`重复章节标题：${heading}（${count} 次）`)
  }
  const placeholders = detectPlaceholders(text)
  if (placeholders.length > 0) {
    const sample = placeholders.slice(0, 3).map(entry => `“${entry.text}”`).join('、')
    warnings.push(`发现 ${placeholders.length} 处占位符：${sample}${placeholders.length > 3 ? ' 等' : ''}`)
  }
  return {
    sections,
    findings,
    present,
    total,
    coverage,
    coreMissing,
    attributes,
    scheme,
    wordCount,
    notes,
    warnings,
    placeholders,
    checklist: {
      id: pack.id,
      version: pack.version,
      ...(pack.asOf === undefined ? {} : { asOf: pack.asOf }),
      ...(pack.source === undefined ? {} : { source: pack.source }),
      fingerprint: checklistFingerprint(pack),
    },
    ...(abstractChars === undefined && abstractMaxChars === undefined
      ? {}
      : { limits: { ...(abstractChars === undefined ? {} : { abstractChars }), ...(abstractMaxChars === undefined ? {} : { abstractMaxChars }) } }),
  }
}
