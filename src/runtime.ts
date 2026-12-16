/**
 * Runtime: path safety, text analysis, budget validation, materials scanning,
 * optional document conversion and verifiable REP records.
 * @module dsh-grant-cn/runtime
 */

import { mkdir, readFile, realpath, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  EvidenceStore,
  RepStoreError,
  sha256Hex,
  stableId,
  verifyRecord,
  type AddEvidenceInput,
  type Artifact,
  type CaptureInput,
  type CheckResult,
  type Evidence,
  type RecordVerification,
  type ResearchRecord,
  type SealOptions,
  type SealResult,
  type Snapshot,
  type VerifyRecordOptions,
} from '@perrylink/dsh-research-core'
import type { ResolvedConfig } from './config.ts'
import { analyzeGrant, type GrantAnalysis } from './analyze.ts'
import { checkBudget, type BudgetItem, type BudgetPolicy, type BudgetResult } from './budget.ts'
import { parseBudgetText } from './budget-parse.ts'
import {
  DEFAULT_CHECKLIST,
  isScheme,
  parseChecklistJson,
  type ChecklistPack,
  type Scheme,
} from './checklist.ts'
import { crossCheck, type CrossCheck } from './crosscheck.ts'
import { GrantError } from './errors.ts'
import { scanMaterials, type MaterialKind, type MaterialReport } from './pack.ts'
import { renderGrantReportMarkdown, renderMaterialsMarkdown, renderSarif } from './report.ts'
import { VERSION } from './version.ts'

/** Stable error codes (re-exported for callers). */
export type { GrantErrorCode } from './errors.ts'

/** Typed domain failure. */
export { GrantError } from './errors.ts'

/** The subset of the REP service used by this plugin. */
export interface EvidencePort {
  capture(input: CaptureInput): Promise<{ snapshot: Snapshot }>
  addEvidence(input: AddEvidenceInput): Promise<{ evidence: Evidence }>
  seal(options: SealOptions): Promise<SealResult>
  verifyRecord(record: ResearchRecord, options?: VerifyRecordOptions): Promise<RecordVerification>
}

/** Optional Office conversion service used for .doc/.docx input. */
export interface OfficeKitPort {
  convertTo(request: {
    readonly extension: string
    readonly format: string
    readonly source: {
      readonly key: string
      readonly version: string
      readonly bytes?: number
      readonly read: (signal: AbortSignal, maxBytes: number) => Promise<{ readonly bytes: Uint8Array; readonly version: string }>
    }
    readonly output: { readonly owner: string; readonly name: string }
  }, signal?: AbortSignal): Promise<{ readonly path: string }>
}

/** Shared state for workspace-derived runtimes. */
export interface GrantRuntimeShared {
  readonly serviceProvider: () => EvidencePort | undefined
  readonly officeKitProvider: () => OfficeKitPort | undefined
  readonly now: () => Date
  readonly stores: Map<string, EvidenceStore>
}

/** Adapter giving the local store the same verification seam as the service. */
class LocalEvidencePort implements EvidencePort {
  readonly #store: EvidenceStore

  constructor(store: EvidenceStore) {
    this.#store = store
  }

  capture(input: CaptureInput): Promise<{ snapshot: Snapshot }> {
    return this.#store.capture(input)
  }

  addEvidence(input: AddEvidenceInput): Promise<{ evidence: Evidence }> {
    return this.#store.addEvidence(input)
  }

  seal(options: SealOptions): Promise<SealResult> {
    return this.#store.seal(options)
  }

  verifyRecord(record: ResearchRecord, options?: VerifyRecordOptions): Promise<RecordVerification> {
    return verifyRecord(record, { ...options, objectsDir: options?.objectsDir ?? this.#store.objectsDir })
  }
}

/** Check request. */
export interface GrantCheckRequest {
  readonly text?: string
  readonly path?: string
  readonly persist?: boolean
  /** Explicit project type; otherwise inferred from the text. */
  readonly scheme?: Scheme
  /** Optional checklist pack path; relative to the calling workspace. */
  readonly checklist?: string
}

/** Check result. */
export interface GrantCheckResult {
  readonly analysis: GrantAnalysis
  readonly evidenceId?: string
  readonly recordPath?: string
  readonly recordHash?: string
  readonly manifestHash?: string
}

/** Budget request accepted by the runtime and tool. */
export interface GrantBudgetRequest {
  readonly items?: readonly BudgetItem[]
  readonly text?: string
  readonly path?: string
  readonly totalDirect?: number
  readonly totalIndirect?: number
  readonly total?: number
  readonly categories?: readonly string[]
  readonly indirectCategories?: readonly string[]
  readonly fundingMode?: 'budget' | 'lump-sum'
  readonly indirectRatioMaxPercent?: number
  readonly indirectRatioMinPercent?: number
  /** Unit for display/comparison; parsed from text when the source states it. */
  readonly unit?: string
  /** Optional dated budget policy thresholds. */
  readonly policy?: BudgetPolicy
}

/** Optional dated material requirements, selected by the caller for a project type. */
export interface MaterialRequirementPolicy {
  readonly asOf: string
  readonly source?: string
  readonly scheme?: Scheme
  readonly required: Partial<Record<MaterialKind, 'info' | 'warning' | 'error'>>
}

/** Combined report request. */
export interface GrantReportRequest extends GrantCheckRequest {
  readonly budget?: GrantBudgetRequest
  readonly materials?: string
  readonly materialRequirements?: MaterialRequirementPolicy
}

/** Combined report result. */
export interface GrantReportResult {
  readonly analysis: GrantAnalysis
  readonly budget?: BudgetResult
  readonly materials?: MaterialReport
  readonly materialRequirements?: MaterialRequirementPolicy
  readonly crosschecks: readonly CrossCheck[]
  readonly evidenceIds: readonly string[]
  readonly reportId: string
  readonly exports: { readonly markdown: string; readonly json: string; readonly sarif: string }
  readonly recordPath?: string
  readonly recordHash?: string
  readonly manifestHash?: string
}

/** Cross-document check request. */
export interface GrantCrosscheckRequest {
  readonly text?: string
  readonly path?: string
  readonly scheme?: Scheme
  readonly checklist?: string
  readonly budget?: GrantBudgetRequest
  readonly materials?: string
}

/** Cross-document check result. */
export interface GrantCrosscheckResult {
  readonly analysis: GrantAnalysis
  readonly budget?: BudgetResult
  readonly materials?: MaterialReport
  readonly checks: readonly CrossCheck[]
}

/** Runtime options. */
export interface GrantRuntimeOptions {
  readonly config: ResolvedConfig
  /** Static optional REP service (tests/library callers). */
  readonly service?: EvidencePort
  /** Dynamic optional REP provider; preferred for Cordis service replacement. */
  readonly serviceProvider?: () => EvidencePort | undefined
  /** Static optional Office kit service. */
  readonly officeKit?: OfficeKitPort
  /** Dynamic optional Office kit provider. */
  readonly officeKitProvider?: () => OfficeKitPort | undefined
  readonly now?: () => Date
  /** @internal shared state for workspace-derived runtimes. */
  readonly shared?: GrantRuntimeShared
}

interface ResolvedFile {
  readonly absolute: string
  readonly id: string
  readonly size: number
}

interface TextSource {
  readonly text: string
  readonly mediaType: 'text/plain' | 'text/markdown'
  readonly sourceRef: { kind: 'file' | 'other'; id: string; retrievedAt: string }
}

/** Whether one path lies under a root. */
function isInside(root: string, candidate: string): boolean {
  return candidate === root || candidate.startsWith(root.endsWith(path.sep) ? root : `${root}${path.sep}`)
}

/** Whether an error is cancellation. */
function isAbort(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError'
}

/** Convert an fs/Node failure into a stable domain failure. */
function fsError(error: unknown, label: string): GrantError | never {
  if (isAbort(error)) throw error
  if (error instanceof GrantError) return error
  const code = (error as NodeJS.ErrnoException).code
  if (code === 'ENOENT') return new GrantError('NOT_FOUND', `${label}不存在`, { cause: error })
  if (code === 'EACCES' || code === 'EPERM') return new GrantError('PERMISSION_DENIED', `无法读取${label}`, { cause: error })
  return new GrantError('IO_ERROR', `无法读取${label}：${(error as Error).message}`, { cause: error })
}

/** Decode UTF-8/UTF-16 text and reject binary input. */
function decodeText(bytes: Uint8Array, label: string): string {
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    try {
      return new TextDecoder('utf-16le', { fatal: true }).decode(bytes.subarray(2))
    } catch {
      throw new GrantError('UNSUPPORTED_FILE', `${label} 不是有效的 UTF-16 文本`)
    }
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    try {
      return new TextDecoder('utf-16be', { fatal: true }).decode(bytes.subarray(2))
    } catch {
      throw new GrantError('UNSUPPORTED_FILE', `${label} 不是有效的 UTF-16 文本`)
    }
  }
  if (bytes.includes(0)) throw new GrantError('UNSUPPORTED_FILE', `${label} 看起来是二进制文件；请转换为 .md/.txt 后重试`)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new GrantError('UNSUPPORTED_FILE', `${label} 不是有效的 UTF-8 文本；请转换为 .md/.txt 后重试`)
  }
}

/** Strip a trailing newline for JSON/hash stability where needed. */
function jsonText(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`
}

/** Map a budget check status to the REP check status. */
function checkSeverity(status: 'pass' | 'warn' | 'fail'): 'info' | 'warning' | 'error' {
  return status === 'fail' ? 'error' : status === 'warn' ? 'warning' : 'info'
}

/** Build a stable failure for invalid budget options. */
function invalidBudget(field: string, value: unknown): never {
  throw new GrantError('INVALID_INPUT', `${field} 非法：${String(value)}`)
}

/** Runtime. */
export class GrantRuntime {
  readonly config: ResolvedConfig

  readonly #shared: GrantRuntimeShared

  constructor(options: GrantRuntimeOptions) {
    this.config = options.config
    this.#shared = options.shared ?? {
      serviceProvider: options.serviceProvider ?? (() => options.service),
      officeKitProvider: options.officeKitProvider ?? (() => options.officeKit),
      now: options.now ?? (() => new Date()),
      stores: new Map(),
    }
  }

  /**
   * Derive a runtime for one session workspace. Relative roots follow that workspace.
   * @param workspaceRoot - absolute workspace root.
   * @returns this runtime or a derived one with shared state.
   */
  at(workspaceRoot: string): GrantRuntime {
    const resolved = path.resolve(workspaceRoot)
    if (resolved === this.config.workspaceRoot) return this
    const root = path.isAbsolute(this.config.rootSpec) ? path.resolve(this.config.rootSpec) : path.resolve(resolved, this.config.rootSpec)
    return new GrantRuntime({
      config: { ...this.config, workspaceRoot: resolved, root },
      shared: this.#shared,
    })
  }

  /** Current ISO time. */
  iso(): string {
    return this.#shared.now().toISOString()
  }

  /** Evidence port: a live service when mounted, otherwise the local store. */
  port(): EvidencePort {
    const service = this.#shared.serviceProvider()
    if (service !== undefined) return service
    const root = this.config.root
    let store = this.#shared.stores.get(root)
    if (store === undefined) {
      store = new EvidenceStore(path.join(root, 'store'))
      this.#shared.stores.set(root, store)
      // Evidence stores are re-openable from disk; keep the in-process cache bounded.
      if (this.#shared.stores.size > 32) {
        const oldest = this.#shared.stores.keys().next().value
        if (oldest !== undefined && oldest !== root) this.#shared.stores.delete(oldest)
      }
    }
    return new LocalEvidencePort(store)
  }

  /** Optional Office conversion service, resolved at call time. */
  private officeKit(): OfficeKitPort | undefined {
    return this.#shared.officeKitProvider()
  }

  /** Resolve one file inside the workspace. */
  async resolveFile(input: string): Promise<ResolvedFile> {
    if (typeof input !== 'string' || input.trim() === '' || input.includes('\0')) throw new GrantError('INVALID_INPUT', 'path 不能为空')
    let realRoot: string
    try {
      realRoot = await realpath(this.config.workspaceRoot)
    } catch (error) {
      if (isAbort(error)) throw error
      throw new GrantError('NOT_FOUND', `工作区不存在：${this.config.workspaceRoot}`, { cause: error })
    }
    const candidate = path.resolve(realRoot, input)
    if (!isInside(realRoot, candidate)) throw new GrantError('PATH_ESCAPE', '路径超出工作区')
    let real: string
    try {
      real = await realpath(candidate)
    } catch (error) {
      const mapped = fsError(error, `文件 ${input}`)
      if (mapped.code === 'NOT_FOUND') throw new GrantError('NOT_FOUND', `文件不存在：${input}`, { cause: error })
      throw mapped
    }
    if (!isInside(realRoot, real)) throw new GrantError('PATH_ESCAPE', '路径通过符号链接逃逸工作区')
    let info: Awaited<ReturnType<typeof stat>>
    try {
      info = await stat(real)
    } catch (error) {
      throw fsError(error, `文件 ${input}`)
    }
    if (!info.isFile()) throw new GrantError('NOT_A_FILE', `不是普通文件：${input}`)
    return { absolute: real, id: path.relative(realRoot, real).split(path.sep).join('/'), size: info.size }
  }

  /** Resolve one directory inside the workspace. */
  async resolveDirectory(input?: string): Promise<{ absolute: string; id: string }> {
    let realRoot: string
    try {
      realRoot = await realpath(this.config.workspaceRoot)
    } catch (error) {
      if (isAbort(error)) throw error
      throw new GrantError('NOT_FOUND', `工作区不存在：${this.config.workspaceRoot}`, { cause: error })
    }
    const candidate = path.resolve(realRoot, input ?? '.')
    if (!isInside(realRoot, candidate)) throw new GrantError('PATH_ESCAPE', '路径超出工作区')
    let real: string
    try {
      real = await realpath(candidate)
    } catch (error) {
      const mapped = fsError(error, `目录 ${input ?? '.'}`)
      if (mapped.code === 'NOT_FOUND') throw new GrantError('NOT_FOUND', `目录不存在：${input ?? '.'}`, { cause: error })
      throw mapped
    }
    if (!isInside(realRoot, real)) throw new GrantError('PATH_ESCAPE', '路径通过符号链接逃逸工作区')
    let info: Awaited<ReturnType<typeof stat>>
    try {
      info = await stat(real)
    } catch (error) {
      throw fsError(error, `目录 ${input ?? '.'}`)
    }
    if (!info.isDirectory()) throw new GrantError('NOT_A_DIRECTORY', `不是目录：${input ?? '.'}`)
    return { absolute: real, id: path.relative(realRoot, real).split(path.sep).join('/') || '.' }
  }

  /** Read a plain text file with byte/character caps. */
  private async readPlainText(file: ResolvedFile, signal?: AbortSignal): Promise<{ text: string; mediaType: 'text/plain' | 'text/markdown' }> {
    const byteCap = this.config.maxChars * 4
    if (file.size > byteCap) throw new GrantError('TOO_LARGE', `文件 ${file.size} 字节，超过 ${byteCap} 字节读取上限（对应 ${this.config.maxChars} 字）`)
    let bytes: Buffer
    try {
      bytes = await readFile(file.absolute, { signal })
    } catch (error) {
      throw fsError(error, `文件 ${file.id}`)
    }
    const text = decodeText(bytes, file.id)
    if (text.length > this.config.maxChars) throw new GrantError('TOO_LARGE', `本子 ${text.length} 字，超过上限 ${this.config.maxChars}`)
    return { text, mediaType: file.id.toLowerCase().endsWith('.md') ? 'text/markdown' : 'text/plain' }
  }

  /** Convert one Word document to text through the optional Office kit. */
  private async readOfficeText(file: ResolvedFile, signal?: AbortSignal): Promise<{ text: string; mediaType: 'text/plain' }> {
    const kit = this.officeKit()
    if (kit === undefined) {
      throw new GrantError('UNSUPPORTED_FILE', `文件 ${file.id} 需要 DSH Office kit（或在同一会话先加载 office skill 后用 document_convert 转成 .txt）`)
    }
    const extension = path.extname(file.absolute).slice(1).toLowerCase()
    const byteCap = this.config.maxChars * 4
    if (file.size > byteCap) throw new GrantError('TOO_LARGE', `文件 ${file.size} 字节，超过 ${byteCap} 字节读取上限（对应 ${this.config.maxChars} 字）`)
    let info: Awaited<ReturnType<typeof stat>>
    try {
      info = await stat(file.absolute)
    } catch (error) {
      throw fsError(error, `文件 ${file.id}`)
    }
    const version = `${info.size}:${info.mtimeMs}`
    let converted: { readonly path: string }
    try {
      converted = await kit.convertTo({
        extension,
        format: 'txt',
        source: {
          key: file.absolute,
          version,
          bytes: info.size,
          read: async (readSignal, maxBytes) => {
            const bytes = await readFile(file.absolute, { signal: readSignal })
            if (bytes.byteLength > maxBytes) throw new GrantError('TOO_LARGE', `文件 ${file.id} 超过转换器读取上限`)
            return { bytes, version }
          },
        },
        output: { owner: 'dsh-grant-cn', name: `${path.basename(file.absolute, path.extname(file.absolute))}.grant-cn.txt` },
      }, signal)
    } catch (error) {
      if (isAbort(error) || error instanceof GrantError) throw error
      const code = (error as { code?: unknown }).code
      throw new GrantError('CONVERSION_FAILED', `无法将 ${file.id} 转换为文本${typeof code === 'string' ? `（${code}）` : ''}：${(error as Error).message}`, { cause: error })
    }
    let output: Awaited<ReturnType<typeof stat>>
    try {
      output = await stat(converted.path)
    } catch (error) {
      throw fsError(error, `转换输出 ${converted.path}`)
    }
    if (output.size > byteCap) throw new GrantError('TOO_LARGE', `转换文本 ${output.size} 字节，超过读取上限`)
    let bytes: Buffer
    try {
      bytes = await readFile(converted.path, { signal })
    } catch (error) {
      throw fsError(error, `转换输出 ${converted.path}`)
    }
    const text = decodeText(bytes, file.id)
    if (text.length > this.config.maxChars) throw new GrantError('TOO_LARGE', `本子 ${text.length} 字，超过上限 ${this.config.maxChars}`)
    return { text, mediaType: 'text/plain' }
  }

  /** Read one supported file as text (Word through the optional kit, PDF rejected). */
  private async readDocumentText(file: ResolvedFile, signal?: AbortSignal): Promise<{ text: string; mediaType: 'text/plain' | 'text/markdown' }> {
    const lower = file.id.toLowerCase()
    if (lower.endsWith('.pdf')) {
      throw new GrantError('UNSUPPORTED_FILE', 'PDF 不在此解析；请先用 dsh-doc-anchor 抽取文本，或把 PDF 转成 .md/.txt')
    }
    return lower.endsWith('.doc') || lower.endsWith('.docx')
      ? this.readOfficeText(file, signal)
      : this.readPlainText(file, signal)
  }

  /** Read a proposal source (inline text or a workspace file). */
  private async readSource(request: { readonly text?: string; readonly path?: string }, signal?: AbortSignal): Promise<TextSource> {
    if ((request.text === undefined) === (request.path === undefined)) {
      throw new GrantError('INVALID_INPUT', 'text 与 path 必须二选一')
    }
    if (request.text !== undefined) {
      if (typeof request.text !== 'string') throw new GrantError('INVALID_INPUT', 'text 必须是字符串')
      if (request.text.length > this.config.maxChars) throw new GrantError('TOO_LARGE', `文本 ${request.text.length} 字，超过上限 ${this.config.maxChars}`)
      return {
        text: request.text,
        mediaType: 'text/plain',
        sourceRef: { kind: 'other', id: 'inline:grant', retrievedAt: this.iso() },
      }
    }
    const file = await this.resolveFile(request.path!)
    const read = await this.readDocumentText(file, signal)
    return {
      text: read.text,
      mediaType: read.mediaType,
      sourceRef: { kind: 'file', id: file.id, retrievedAt: this.iso() },
    }
  }

  /** Load the checklist pack for one check. */
  private async loadChecklist(spec: string | undefined, signal?: AbortSignal): Promise<ChecklistPack> {
    if (spec === undefined || spec.trim() === '') return DEFAULT_CHECKLIST
    const file = await this.resolveFile(spec)
    const { text } = await this.readPlainText(file, signal)
    return parseChecklistJson(text)
  }

  /** Validate and expose the public check result. */
  private resultOf(inspected: InspectedCheck): GrantCheckResult {
    return {
      analysis: inspected.analysis,
      ...(inspected.evidenceId === undefined ? {} : { evidenceId: inspected.evidenceId }),
      ...(inspected.recordPath === undefined ? {} : { recordPath: inspected.recordPath }),
      ...(inspected.recordHash === undefined ? {} : { recordHash: inspected.recordHash }),
      ...(inspected.manifestHash === undefined ? {} : { manifestHash: inspected.manifestHash }),
    }
  }

  /**
   * Check one proposal.
   * @param request - text or file, optional checklist/scheme, optional persist.
   * @returns analysis, evidence id and sealed record path.
   */
  async check(request: GrantCheckRequest, signal?: AbortSignal): Promise<GrantCheckResult> {
    const inspected = await this.inspect(request, request.persist ?? this.config.persist, true, signal)
    return this.resultOf(inspected)
  }

  /** Check and optionally capture/seal one proposal. */
  private async inspect(
    request: GrantCheckRequest,
    persist: boolean,
    seal: boolean,
    signal?: AbortSignal,
  ): Promise<InspectedCheck> {
    if (request.scheme !== undefined && !isScheme(request.scheme)) {
      throw new GrantError('INVALID_INPUT', `scheme 必须是 ${['青年', '面上', '重点', '优青', '杰青', '地区', '联合', '其他'].join('/')} 之一`)
    }
    const source = await this.readSource(request, signal)
    const pack = await this.loadChecklist(request.checklist ?? this.config.checklist, signal)
    const analysis = analyzeGrant(source.text, {
      pack,
      ...(request.scheme === undefined ? {} : { scheme: request.scheme }),
    })
    if (!persist) return { analysis, text: source.text }
    const port = this.port()
    try {
      const captured = await port.capture({
        bytes: source.text,
        mediaType: source.mediaType,
        sourceRef: source.sourceRef,
        capturedAt: this.iso(),
      })
      const snapshot = captured.snapshot
      const stableSource = { ...source.sourceRef, retrievedAt: snapshot.capturedAt }
      const evidenceId = stableId('ev', [
        'grant-cn',
        VERSION,
        analysis.checklist.id,
        analysis.checklist.version,
        analysis.checklist.fingerprint,
        analysis.scheme,
        stableSource.id,
        snapshot.snapshotId,
      ])
      const checks: CheckResult[] = analysis.findings.map(finding => ({
        checkId: `chk-grant-${finding.id}`,
        check: 'other' as const,
        status: finding.status === 'present' ? ('pass' as const) : finding.severity === 'warning' ? ('warn' as const) : ('skipped' as const),
        severity: finding.severity === 'warning' ? ('warning' as const) : ('info' as const),
        detail: finding.status === 'present'
          ? `${finding.label} 已出现${finding.match === undefined ? '' : `（${finding.match === 'heading' ? '章节标题' : '正文'}）`}`
          : `${finding.label} 未出现——${finding.advice ?? ''}`,
        ...(finding.locator === undefined ? {} : { actual: { charStart: finding.locator.charStart, charEnd: finding.locator.charEnd } }),
      }))
      checks.push({
        checkId: 'chk-grant-attribute',
        check: 'other',
        status: analysis.attributes.length === 0 ? 'warn' : 'pass',
        severity: analysis.attributes.length === 0 ? 'warning' : 'info',
        detail: `科学问题属性：${analysis.attributes.join('、') || '未识别'}`,
        actual: { scheme: analysis.scheme },
      })
      const anchors: AddEvidenceInput['anchors'] = [
        { snapshotId: snapshot.snapshotId, kind: 'record', value: 'field:text' },
        ...analysis.findings.flatMap(finding => finding.locator === undefined || finding.locator.charEnd <= finding.locator.charStart
          ? []
          : [{
              snapshotId: snapshot.snapshotId,
              kind: 'char' as const,
              value: `c.${finding.locator.charStart}-${finding.locator.charEnd}`,
              charRange: { start: finding.locator.charStart, end: finding.locator.charEnd },
              quote: finding.locator.match,
              label: finding.id,
            }]),
      ]
      await port.addEvidence({
        evidenceId,
        title: `基金本子检查（${analysis.scheme}，${analysis.present}/${analysis.total}，${analysis.checklist.id}@${analysis.checklist.version}）`,
        sourceRef: stableSource,
        snapshotIds: [snapshot.snapshotId],
        anchors,
        provenance: {
          plugin: 'dsh-grant-cn',
          version: VERSION,
          method: 'keyword-checklist',
          retrievedAt: snapshot.capturedAt,
        },
        labels: [analysis.checklist.id, analysis.checklist.version, `scheme:${analysis.scheme}`],
        checks,
        notes: `属性：${analysis.attributes.join('、') || '未识别'}；缺失核心项：${analysis.coreMissing.join('、') || '无'}`,
      })
      if (!seal) return { analysis, text: source.text, evidenceId }
      const sealed = await port.seal({
        title: `基金本子检查（${analysis.scheme}，${analysis.present}/${analysis.total}）`,
        topic: 'grant-cn/proposal-check',
        generator: { name: 'dsh-grant-cn', version: VERSION },
        evidenceIds: [evidenceId],
        recordDir: path.join(this.config.root, 'records'),
      })
      const verification = await port.verifyRecord(sealed.record)
      if (!verification.ok) {
        const detail = verification.issues.find(issue => issue.severity === 'error')?.message ?? 'sealed record verification failed'
        throw new GrantError('STORE_ERROR', detail)
      }
      return {
        analysis,
        text: source.text,
        evidenceId,
        recordPath: sealed.recordPath,
        recordHash: sealed.recordHash,
        ...(sealed.manifest.integrity === undefined ? {} : { manifestHash: sealed.manifest.integrity.manifestHash }),
      }
    } catch (error) {
      if (error instanceof GrantError) throw error
      if (isAbort(error)) throw error
      if (error instanceof RepStoreError) throw new GrantError('STORE_ERROR', error.message, { cause: error })
      throw new GrantError('STORE_ERROR', `无法写入记录：${(error as Error).message}`, { cause: error })
    }
  }

  /** Validate optional budget request fields. */
  private validateBudgetOptions(request: GrantBudgetRequest): void {
    for (const [name, value] of [
      ['totalDirect', request.totalDirect],
      ['totalIndirect', request.totalIndirect],
      ['total', request.total],
    ] as const) {
      if (value !== undefined && (typeof value !== 'number' || !Number.isFinite(value) || value < 0)) invalidBudget(name, value)
    }
    for (const [name, value] of [['categories', request.categories], ['indirectCategories', request.indirectCategories]] as const) {
      if (value !== undefined && (!Array.isArray(value) || value.some(entry => typeof entry !== 'string' || entry.trim() === ''))) {
        invalidBudget(name, value)
      }
    }
    if (request.fundingMode !== undefined && request.fundingMode !== 'budget' && request.fundingMode !== 'lump-sum') invalidBudget('fundingMode', request.fundingMode)
    for (const [name, value] of [['indirectRatioMaxPercent', request.indirectRatioMaxPercent], ['indirectRatioMinPercent', request.indirectRatioMinPercent]] as const) {
      if (value !== undefined && (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100)) invalidBudget(name, value)
    }
    if (request.unit !== undefined && typeof request.unit !== 'string') invalidBudget('unit', request.unit)
    if (request.policy !== undefined) {
      if (typeof request.policy !== 'object' || request.policy === null || Array.isArray(request.policy)) invalidBudget('policy', request.policy)
      if (typeof request.policy.asOf !== 'string' || request.policy.asOf.trim() === '') invalidBudget('policy.asOf', request.policy.asOf)
      if (request.policy.source !== undefined && typeof request.policy.source !== 'string') invalidBudget('policy.source', request.policy.source)
      for (const [name, value] of [
        ['policy.indirectRatioMaxPercent', request.policy.indirectRatioMaxPercent],
        ['policy.indirectRatioMinPercent', request.policy.indirectRatioMinPercent],
      ] as const) {
        if (value !== undefined && (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100)) invalidBudget(name, value)
      }
    }
  }

  /** Validate item arrays accepted from model/JSON input. */
  private validateItems(items: readonly BudgetItem[]): void {
    for (const item of items) {
      if (typeof item !== 'object' || item === null) throw new GrantError('INVALID_INPUT', 'items 的每一项必须是对象')
      if (typeof item.category !== 'string' || item.category.trim() === '') throw new GrantError('INVALID_INPUT', '每个预算科目都需要非空 category')
      if (typeof item.amount !== 'number' || !Number.isFinite(item.amount) || item.amount < 0) {
        throw new GrantError('INVALID_INPUT', `科目“${item.category}”的 amount 必须是非负有限数字`)
      }
      if (item.note !== undefined && typeof item.note !== 'string') throw new GrantError('INVALID_INPUT', `科目“${item.category}”的 note 必须是字符串`)
    }
  }

  /**
   * Validate one budget from structured items or text/file.
   * @param request - items, text or workspace path plus optional totals/thresholds.
   * @returns the budget result.
   */
  async budget(request: GrantBudgetRequest, signal?: AbortSignal): Promise<BudgetResult> {
    this.validateBudgetOptions(request)
    const provided = [request.items !== undefined, request.text !== undefined, request.path !== undefined].filter(Boolean).length
    if (provided !== 1) throw new GrantError('INVALID_INPUT', 'items、text、path 必须且只能提供一个')
    let items: readonly BudgetItem[]
    let totalDirect = request.totalDirect
    let totalIndirect = request.totalIndirect
    let total = request.total
    let unit = request.unit
    let source: 'items' | 'text' | 'file'
    if (request.items !== undefined) {
      if (!Array.isArray(request.items)) throw new GrantError('INVALID_INPUT', 'items 必须是数组')
      this.validateItems(request.items)
      items = request.items
      source = 'items'
    } else {
      let text: string
      if (request.text !== undefined) {
        if (typeof request.text !== 'string') throw new GrantError('INVALID_INPUT', 'text 必须是字符串')
        text = request.text
        source = 'text'
      } else {
        const file = await this.resolveFile(request.path!)
        const read = await this.readDocumentText(file, signal)
        text = read.text
        source = 'file'
      }
      const parsed = parseBudgetText(text)
      if (parsed.items.length === 0) throw new GrantError('INVALID_INPUT', '未能从预算文本解析出科目；请使用“科目：金额 万元”或 Markdown 表格')
      this.validateItems(parsed.items)
      items = parsed.items
      totalDirect ??= parsed.totalDirect
      totalIndirect ??= parsed.totalIndirect
      total ??= parsed.total
      if (request.unit !== undefined && parsed.unit !== undefined && request.unit !== parsed.unit) {
        throw new GrantError('INVALID_INPUT', `预算单位与参数 unit 不一致：${request.unit} 与 ${parsed.unit}`)
      }
      unit = request.unit ?? parsed.unit
    }
    const result = checkBudget({
      items,
      ...(totalDirect === undefined ? {} : { totalDirect }),
      ...(totalIndirect === undefined ? {} : { totalIndirect }),
      ...(total === undefined ? {} : { total }),
      ...(request.categories === undefined ? {} : { categories: request.categories }),
      ...(request.indirectCategories === undefined ? {} : { indirectCategories: request.indirectCategories }),
      ...(request.fundingMode === undefined ? {} : { fundingMode: request.fundingMode }),
      ...(request.indirectRatioMaxPercent === undefined ? {} : { indirectRatioMaxPercent: request.indirectRatioMaxPercent }),
      ...(request.indirectRatioMinPercent === undefined ? {} : { indirectRatioMinPercent: request.indirectRatioMinPercent }),
      ...(request.policy === undefined ? {} : { policy: request.policy }),
    })
    return {
      ...result,
      ...(unit === undefined ? {} : { unit }),
      source,
    }
  }

  /**
   * Scan a materials pack and write JSON/Markdown exports.
   * @param request - directory, scan limits and optional hashing.
   * @returns materials report plus export paths.
   */
  async pack(
    request: {
      path?: string
      maxEntries?: number
      depth?: number
      hash?: boolean
      requirements?: MaterialRequirementPolicy
    } = {},
    signal?: AbortSignal,
  ): Promise<MaterialReport & { exports: { json: string; markdown: string } }> {
    if (request.maxEntries !== undefined && (!Number.isSafeInteger(request.maxEntries) || request.maxEntries < 1 || request.maxEntries > 100_000)) {
      throw new GrantError('INVALID_INPUT', 'maxEntries 必须是 1–100000 的整数')
    }
    if (request.depth !== undefined && (!Number.isSafeInteger(request.depth) || request.depth < 0 || request.depth > 20)) {
      throw new GrantError('INVALID_INPUT', 'depth 必须是 0–20 的整数')
    }
    if (request.requirements !== undefined) this.validateMaterialRequirements(request.requirements)
    const directory = await this.resolveDirectory(request.path)
    const report = await scanMaterials(directory.absolute, {
      maxEntries: request.maxEntries ?? this.config.packMaxEntries,
      maxDepth: request.depth ?? this.config.packMaxDepth,
      hashFiles: request.hash === true,
      ...(request.requirements === undefined ? {} : { required: request.requirements.required }),
      ...(signal === undefined ? {} : { signal }),
    })
    const exportsDirectory = path.join(this.config.root, 'exports')
    await mkdir(exportsDirectory, { recursive: true })
    const json = path.join(exportsDirectory, `materials-${report.rootId}.json`)
    const markdown = path.join(exportsDirectory, `materials-${report.rootId}.md`)
    await writeFile(json, jsonText(report), 'utf8')
    await writeFile(markdown, renderMaterialsMarkdown(report), 'utf8')
    return { ...report, exports: { json, markdown } }
  }

  /** Record one JSON witness as evidence. */
  private async recordJsonEvidence(options: {
    readonly kind: string
    readonly title: string
    readonly data: unknown
    readonly labels: readonly string[]
    readonly checks: readonly CheckResult[]
    readonly notes?: string
  }): Promise<string> {
    const port = this.port()
    try {
      const body = jsonText(options.data)
      const sourceRef = { kind: 'other' as const, id: `inline:${options.kind}`, retrievedAt: this.iso() }
      const captured = await port.capture({ bytes: body, mediaType: 'text/plain', sourceRef, capturedAt: this.iso() })
      const snapshot = captured.snapshot
      const stableSource = { ...sourceRef, retrievedAt: snapshot.capturedAt }
      const evidenceId = stableId('ev', ['grant-cn', VERSION, options.kind, stableSource.id, snapshot.snapshotId])
      await port.addEvidence({
        evidenceId,
        title: options.title,
        sourceRef: stableSource,
        snapshotIds: [snapshot.snapshotId],
        anchors: [{ snapshotId: snapshot.snapshotId, kind: 'record', value: `field:${options.kind}` }],
        provenance: {
          plugin: 'dsh-grant-cn',
          version: VERSION,
          method: `grant-${options.kind}`,
          retrievedAt: snapshot.capturedAt,
        },
        labels: [...options.labels],
        checks: [...options.checks],
        ...(options.notes === undefined ? {} : { notes: options.notes }),
      })
      return evidenceId
    } catch (error) {
      if (error instanceof GrantError) throw error
      if (isAbort(error)) throw error
      if (error instanceof RepStoreError) throw new GrantError('STORE_ERROR', error.message, { cause: error })
      throw new GrantError('STORE_ERROR', `无法写入证据：${(error as Error).message}`, { cause: error })
    }
  }

  /** Record budget evidence. */
  private async recordBudgetEvidence(result: BudgetResult): Promise<string> {
    const checks: CheckResult[] = result.checks.map((check, index) => ({
      checkId: `chk-budget-${index}`,
      check: 'other' as const,
      status: check.status,
      severity: checkSeverity(check.status),
      detail: check.detail,
    }))
    return this.recordJsonEvidence({
      kind: 'grant-budget',
      title: `基金预算校验（直接 ${result.direct} + 间接 ${result.indirect} = ${result.total}${result.unit === undefined ? '' : ` ${result.unit}`}）`,
      data: result,
      labels: ['budget', result.fundingMode],
      checks,
    })
  }

  /** Record materials evidence. */
  private async recordMaterialsEvidence(result: MaterialReport): Promise<string> {
    const checks: CheckResult[] = result.issues.map((issue, index) => ({
      checkId: `chk-pack-${index}`,
      check: 'other' as const,
      status: issue.severity === 'error' ? ('fail' as const) : issue.severity === 'warning' ? ('warn' as const) : ('skipped' as const),
      severity: issue.severity === 'error' ? ('error' as const) : issue.severity === 'warning' ? ('warning' as const) : ('info' as const),
      detail: `${issue.code}: ${issue.detail} — ${issue.suggestion}`,
    }))
    return this.recordJsonEvidence({
      kind: 'grant-materials',
      title: `申请材料包扫描（${result.entries.length} 个文件，${result.issues.length} 个问题）`,
      data: result,
      labels: ['materials'],
      checks,
    })
  }

  /** Read the first text-readable application file in a materials pack for name/type checks. */
  private async applicationTextFor(
    materials: MaterialReport,
    directory: { readonly absolute: string; readonly id: string },
    signal?: AbortSignal,
  ): Promise<{ readonly text: string; readonly path: string } | undefined> {
    for (const entry of materials.entries) {
      if (!entry.kinds.includes('application')) continue
      const lower = entry.path.toLowerCase()
      if (lower.endsWith('.pdf')) continue
      const relative = directory.id === '' || directory.id === '.' ? entry.path : `${directory.id}/${entry.path}`
      if (relative === '' || relative.startsWith('..') || path.isAbsolute(relative)) continue
      try {
        const file = await this.resolveFile(relative)
        const read = await this.readDocumentText(file, signal)
        return { text: read.text, path: entry.path }
      } catch (error) {
        if (isAbort(error)) throw error
        if (error instanceof GrantError && (error.code === 'UNSUPPORTED_FILE' || error.code === 'CONVERSION_FAILED' || error.code === 'TOO_LARGE')) continue
        throw error
      }
    }
    return undefined
  }

  /** Validate one optional material requirement policy. */
  private validateMaterialRequirements(policy: MaterialRequirementPolicy): void {
    if (typeof policy !== 'object' || policy === null || Array.isArray(policy)) throw new GrantError('INVALID_INPUT', 'materialRequirements 必须是对象')
    if (typeof policy.asOf !== 'string' || policy.asOf.trim() === '') throw new GrantError('INVALID_INPUT', 'materialRequirements.asOf 必须是非空字符串')
    if (policy.source !== undefined && typeof policy.source !== 'string') throw new GrantError('INVALID_INPUT', 'materialRequirements.source 必须是字符串')
    if (policy.scheme !== undefined && !isScheme(policy.scheme)) throw new GrantError('INVALID_INPUT', 'materialRequirements.scheme 不是已知项目类型')
    if (typeof policy.required !== 'object' || policy.required === null || Array.isArray(policy.required)) throw new GrantError('INVALID_INPUT', 'materialRequirements.required 必须是对象')
    const allowed: readonly MaterialKind[] = ['application', 'budget', 'ethics', 'commitment', 'cv', 'recommendation', 'cooperation', 'attachment']
    for (const [kind, severity] of Object.entries(policy.required)) {
      if (!allowed.includes(kind as MaterialKind)) throw new GrantError('INVALID_INPUT', `materialRequirements.required 含未知类型 ${kind}`)
      if (severity !== 'info' && severity !== 'warning' && severity !== 'error') {
        throw new GrantError('INVALID_INPUT', `materialRequirements.required.${kind} 必须是 info/warning/error`)
      }
    }
  }

  /**
   * Run check, optional budget and optional materials scan, then seal one record
   * with Markdown/JSON/SARIF exports.
   * @param request - proposal, optional budget/materials, optional persist.
   * @returns combined result and export paths.
   */
  async report(request: GrantReportRequest, signal?: AbortSignal): Promise<GrantReportResult> {
    const persist = request.persist ?? this.config.persist
    const materialRequirements = request.materialRequirements
    if (materialRequirements !== undefined) this.validateMaterialRequirements(materialRequirements)
    const inspected = await this.inspect(request, persist, false, signal)
    const evidenceIds: string[] = []
    let budget: BudgetResult | undefined
    let materials: MaterialReport | undefined
    let materialsDirectory: { readonly absolute: string; readonly id: string } | undefined
    if (inspected.evidenceId !== undefined) evidenceIds.push(inspected.evidenceId)
    if (request.budget !== undefined) {
      budget = await this.budget(request.budget, signal)
      if (persist) evidenceIds.push(await this.recordBudgetEvidence(budget))
    }
    if (request.materials !== undefined) {
      const directory = await this.resolveDirectory(request.materials)
      materialsDirectory = directory
      materials = await scanMaterials(directory.absolute, {
        maxEntries: this.config.packMaxEntries,
        maxDepth: this.config.packMaxDepth,
        hashFiles: persist,
        ...(materialRequirements === undefined ? {} : { required: materialRequirements.required }),
        ...(signal === undefined ? {} : { signal }),
      })
      if (persist) evidenceIds.push(await this.recordMaterialsEvidence(materials))
    }
    const application = materials === undefined || materialsDirectory === undefined
      ? undefined
      : await this.applicationTextFor(materials, materialsDirectory, signal)
    const crosschecks = crossCheck(inspected.text, budget, materials, application === undefined ? {} : {
      applicationText: application.text,
      applicationPath: application.path,
    })
    const reportId = stableId('gr', [
      'grant-cn',
      VERSION,
      inspected.analysis.checklist.fingerprint,
      ...evidenceIds,
      this.iso(),
    ])
    const reportDirectory = path.join(this.config.root, 'exports', `grant-report-${reportId}`)
    await mkdir(reportDirectory, { recursive: true })
    const markdownPath = path.join(reportDirectory, 'report.md')
    const jsonPath = path.join(reportDirectory, 'report.json')
    const sarifPath = path.join(reportDirectory, 'report.sarif.json')
    const generatedAt = this.iso()
    const markdown = renderGrantReportMarkdown({
      analysis: inspected.analysis,
      ...(budget === undefined ? {} : { budget }),
      ...(materials === undefined ? {} : { materials }),
      ...(materialRequirements === undefined ? {} : { materialRequirements }),
      ...(crosschecks.length === 0 ? {} : { crosschecks }),
      ...(evidenceIds.length === 0 ? {} : { evidenceIds }),
    })
    const jsonReport = {
      schema: 'dsh-grant-cn/report/v1',
      generatedAt,
      generator: { name: 'dsh-grant-cn', version: VERSION },
      checklist: inspected.analysis.checklist,
      analysis: inspected.analysis,
      ...(budget === undefined ? {} : { budget }),
      ...(materials === undefined ? {} : { materials }),
      ...(materialRequirements === undefined ? {} : { materialRequirements }),
      crosschecks,
      evidenceIds,
    }
    const sarif = renderSarif(inspected.analysis, budget, materials, VERSION, crosschecks)
    await writeFile(markdownPath, markdown, 'utf8')
    await writeFile(jsonPath, jsonText(jsonReport), 'utf8')
    await writeFile(sarifPath, jsonText(sarif), 'utf8')
    if (!persist) {
      return {
        analysis: inspected.analysis,
        ...(budget === undefined ? {} : { budget }),
        ...(materials === undefined ? {} : { materials }),
        ...(materialRequirements === undefined ? {} : { materialRequirements }),
        crosschecks,
        evidenceIds,
        reportId,
        exports: { markdown: markdownPath, json: jsonPath, sarif: sarifPath },
      }
    }
    const artifacts: Artifact[] = [
      { name: 'report.md', text: markdown, mediaType: 'text/markdown' },
      { name: 'report.json', text: jsonText(jsonReport), mediaType: 'application/json' },
      { name: 'report.sarif.json', text: jsonText(sarif), mediaType: 'application/sarif+json' },
    ].map(entry => ({
      artifactId: stableId('art', [reportId, entry.name]),
      kind: 'other',
      hash: `sha256:${sha256Hex(entry.text)}`,
      path: path.join(reportDirectory, entry.name),
      mediaType: entry.mediaType,
      bytes: Buffer.byteLength(entry.text, 'utf8'),
      description: `grant self-check ${entry.name}`,
      producedBy: { plugin: 'dsh-grant-cn', version: VERSION },
      createdAt: generatedAt,
      relatedEvidence: evidenceIds,
    }))
    const port = this.port()
    try {
      const sealed = await port.seal({
        title: `基金本子自查报告（${inspected.analysis.scheme}，${inspected.analysis.present}/${inspected.analysis.total}）`,
        topic: 'grant-cn/self-check-report',
        generator: { name: 'dsh-grant-cn', version: VERSION },
        evidenceIds,
        artifacts,
        recordDir: path.join(this.config.root, 'records'),
      })
      const verification = await port.verifyRecord(sealed.record)
      if (!verification.ok) {
        const detail = verification.issues.find(issue => issue.severity === 'error')?.message ?? 'sealed record verification failed'
        throw new GrantError('STORE_ERROR', detail)
      }
      return {
        analysis: inspected.analysis,
        ...(budget === undefined ? {} : { budget }),
        ...(materials === undefined ? {} : { materials }),
        ...(materialRequirements === undefined ? {} : { materialRequirements }),
        crosschecks,
        evidenceIds,
        reportId,
        exports: { markdown: markdownPath, json: jsonPath, sarif: sarifPath },
        recordPath: sealed.recordPath,
        recordHash: sealed.recordHash,
        ...(sealed.manifest.integrity === undefined ? {} : { manifestHash: sealed.manifest.integrity.manifestHash }),
      }
    } catch (error) {
      if (error instanceof GrantError) throw error
      if (isAbort(error)) throw error
      if (error instanceof RepStoreError) throw new GrantError('STORE_ERROR', error.message, { cause: error })
      throw new GrantError('STORE_ERROR', `无法写入报告记录：${(error as Error).message}`, { cause: error })
    }
  }

  /**
   * Run conservative cross-document checks without sealing a record.
   * @param request - proposal + optional budget/materials.
   * @returns analysis, optional budget/materials and cross-document checks.
   */
  async crosscheck(request: GrantCrosscheckRequest, signal?: AbortSignal): Promise<GrantCrosscheckResult> {
    const inspected = await this.inspect({
      ...(request.text === undefined ? {} : { text: request.text }),
      ...(request.path === undefined ? {} : { path: request.path }),
      ...(request.scheme === undefined ? {} : { scheme: request.scheme }),
      ...(request.checklist === undefined ? {} : { checklist: request.checklist }),
    }, false, false, signal)
    const budget = request.budget === undefined ? undefined : await this.budget(request.budget, signal)
    let materials: MaterialReport | undefined
    let materialsDirectory: { readonly absolute: string; readonly id: string } | undefined
    if (request.materials !== undefined) {
      const directory = await this.resolveDirectory(request.materials)
      materialsDirectory = directory
      materials = await scanMaterials(directory.absolute, {
        maxEntries: this.config.packMaxEntries,
        maxDepth: this.config.packMaxDepth,
        hashFiles: false,
        ...(signal === undefined ? {} : { signal }),
      })
    }
    let application: { readonly text: string; readonly path: string } | undefined
    if (materials !== undefined && materialsDirectory !== undefined) {
      application = await this.applicationTextFor(materials, materialsDirectory, signal)
    }
    const checks = crossCheck(inspected.text, budget, materials, application === undefined ? {} : {
      applicationText: application.text,
      applicationPath: application.path,
    })
    return {
      analysis: inspected.analysis,
      ...(budget === undefined ? {} : { budget }),
      ...(materials === undefined ? {} : { materials }),
      checks,
    }
  }
}

interface InspectedCheck extends GrantCheckResult {
  readonly text: string
}
