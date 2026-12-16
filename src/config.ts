/**
 * Config schema and resolution for `dsh-grant-cn`.
 * @module dsh-grant-cn/config
 */

import path from 'node:path'
import z from '@deepseek-ai/schemastery'

/** Raw plugin config. */
export interface Config {
  /** Mount the three model-facing tools. */
  enabled?: boolean
  /** Store, records and export root; relative values follow the calling session workspace. */
  root?: string
  /** Fallback workspace when no session working directory is available (tests and library callers). */
  workspaceRoot?: string
  /** Character cap for one proposal; over the cap fails, never truncates. */
  maxChars?: number
  /** Whether checks write REP evidence and a sealed record. */
  persist?: boolean
  /** Optional checklist pack path; relative values follow the calling session workspace. */
  checklist?: string
  /** Maximum files one materials scan visits. */
  packMaxEntries?: number
  /** Maximum directory levels below the scan root; 0 scans the root only. */
  packMaxDepth?: number
}

/** Fully resolved config. */
export interface ResolvedConfig {
  readonly enabled: boolean
  /** Absolute store root for the fallback workspace. */
  readonly root: string
  /** Raw root setting, resolved per calling workspace. */
  readonly rootSpec: string
  /** Fallback workspace root. */
  readonly workspaceRoot: string
  readonly maxChars: number
  readonly persist: boolean
  /** Checklist pack spec, or empty for the built-in pack. */
  readonly checklist: string
  readonly packMaxEntries: number
  readonly packMaxDepth: number
}

/** Schemastery schema. */
export const Config: z<Config> = z.object({
  enabled: z.boolean().default(true).description('Mount the grant-check tools.'),
  root: z.string().default('.grant-cn').description('Store root; a relative value follows the calling session workspace.'),
  workspaceRoot: z.string().description('Fallback workspace when a session does not provide a working directory.'),
  maxChars: z.number().default(1_000_000).description('Character cap for one proposal; over the cap fails instead of truncating.'),
  persist: z.boolean().default(true).description('Write REP evidence and sealed records for checks.'),
  checklist: z.string().default('').description('Optional checklist pack JSON, relative to the calling workspace.'),
  packMaxEntries: z.number().default(2_000).description('Maximum files one materials scan visits.'),
  packMaxDepth: z.number().default(2).description('Maximum directory levels below the materials root.'),
})

/** Throw unless the value is a positive safe integer. */
function assertPositiveInt(name: string, value: number): void {
  if (!Number.isSafeInteger(value) || value <= 0) throw new TypeError(`${name} must be a positive safe integer, got ${String(value)}`)
}

/** Throw unless the value is an integer in a closed range. */
function assertIntRange(name: string, value: number, min: number, max: number): void {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new TypeError(`${name} must be an integer between ${min} and ${max}, got ${String(value)}`)
  }
}

/**
 * Validate raw values and fill explicit defaults.
 * @param config - raw plugin config.
 * @returns the fully resolved config.
 */
export function resolveConfig(config: Config = {}): ResolvedConfig {
  const root = config.root ?? '.grant-cn'
  if (typeof root !== 'string' || root.trim() === '') throw new TypeError('root must be a non-empty path')
  const maxChars = config.maxChars ?? 1_000_000
  assertPositiveInt('maxChars', maxChars)
  const checklist = config.checklist ?? ''
  if (typeof checklist !== 'string') throw new TypeError('checklist must be a path string')
  const packMaxEntries = config.packMaxEntries ?? 2_000
  assertIntRange('packMaxEntries', packMaxEntries, 1, 100_000)
  const packMaxDepth = config.packMaxDepth ?? 2
  assertIntRange('packMaxDepth', packMaxDepth, 0, 20)
  const workspaceRoot = path.resolve(config.workspaceRoot ?? process.cwd())
  const rootResolved = path.isAbsolute(root) ? path.resolve(root) : path.resolve(workspaceRoot, root)
  return {
    enabled: config.enabled ?? true,
    root: rootResolved,
    rootSpec: root,
    workspaceRoot,
    maxChars,
    persist: config.persist ?? true,
    checklist,
    packMaxEntries,
    packMaxDepth,
  }
}
