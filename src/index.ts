/**
 * `dsh-grant-cn` — Chinese grant-application preflight checks.
 *
 * Tools: grant_check, grant_budget, grant_pack and grant_report. Optional
 * surfaces: a runtime skill, a `/grant` command and a Web tool-result card.
 * The built-in checklist is a starter checklist, not a review verdict.
 *
 * Function plugin — no default export.
 * @module dsh-grant-cn
 */

import type { Context } from '@deepseek-ai/cordis'
import type { ToolRunContext } from '@deepseek-ai/dsh-tools'
import { Config, resolveConfig, type Config as ConfigShape } from './config.ts'
import { GrantRuntime, type EvidencePort, type OfficeKitPort } from './runtime.ts'
import { runtimeForAgent } from './session.ts'
import { registerGrantSkill, type SkillRegistryLike } from './skill.ts'
import { registerGrantCommands, type CommandRegistryLike } from './commands.ts'
import { makeGrantBudgetTool } from './tools/grant-budget.ts'
import { makeGrantCheckTool } from './tools/grant-check.ts'
import { makeGrantCrosscheckTool } from './tools/grant-crosscheck.ts'
import { makeGrantEligibilityTool } from './tools/grant-eligibility.ts'
import { makeGrantPackTool } from './tools/grant-pack.ts'
import { makeGrantReportTool } from './tools/grant-report.ts'

/** Cordis plugin name. */
export const name = 'grant-cn'

/** The tool registry is required; REP, Office, skills and commands are optional. */
export const inject = ['tools']

export { Config, resolveConfig }
export type { ConfigShape }
export type { ResolvedConfig } from './config.ts'
export { VERSION } from './version.ts'
export {
  CHECKLIST_VERSION,
  DEFAULT_CHECKLIST,
  GRANT_ITEMS,
  SCIENCE_ATTRIBUTES,
  SCHEMES,
  checklistFingerprint,
  isScheme,
  itemOf,
  itemsForScheme,
  parseChecklistJson,
  parseChecklistPack,
} from './checklist.ts'
export type {
  ChecklistLimits,
  ChecklistPack,
  ChecklistPackInput,
  ChecklistPatternSpec,
  GrantItem,
  Scheme,
  ScienceAttribute,
} from './checklist.ts'
export { analyzeGrant, detectAttributes, detectScheme, splitSections } from './analyze.ts'
export type {
  GrantAnalysis,
  GrantAnalysisOptions,
  GrantChecklistInfo,
  GrantFinding,
  GrantSection,
  PlaceholderMatch,
} from './analyze.ts'
export { DEFAULT_BUDGET_CATEGORIES, checkBudget } from './budget.ts'
export type { BudgetCheck, BudgetItem, BudgetPolicy, BudgetRequest, BudgetResult } from './budget.ts'
export { parseBudgetText } from './budget-parse.ts'
export type { ParsedBudget } from './budget-parse.ts'
export { scanMaterials } from './pack.ts'
export type { MaterialEntry, MaterialIssue, MaterialKind, MaterialReport, MaterialScanOptions } from './pack.ts'
export {
  renderAnalysisMarkdown,
  renderBudgetMarkdown,
  renderGrantReportMarkdown,
  renderMaterialsMarkdown,
  renderSarif,
} from './report.ts'
export { GrantError } from './errors.ts'
export type { GrantErrorCode } from './errors.ts'
export { GrantRuntime } from './runtime.ts'
export type {
  EvidencePort,
  GrantBudgetRequest,
  GrantCheckRequest,
  GrantCheckResult,
  GrantCrosscheckRequest,
  GrantCrosscheckResult,
  GrantReportRequest,
  GrantReportResult,
  GrantRuntimeOptions,
  GrantRuntimeShared,
  MaterialRequirementPolicy,
  OfficeKitPort,
} from './runtime.ts'
export { runtimeForAgent } from './session.ts'
export type { ServiceReader, WorkingDirectoryLike } from './session.ts'
export { GRANT_SKILL_CONTENT, GRANT_SKILL_DESCRIPTION, GRANT_SKILL_NAME, registerGrantSkill } from './skill.ts'
export type { SkillRegistryLike } from './skill.ts'
export { registerGrantCommands } from './commands.ts'
export type { CommandRegistryLike } from './commands.ts'
export { makeGrantCheckTool } from './tools/grant-check.ts'
export { makeGrantBudgetTool } from './tools/grant-budget.ts'
export { makeGrantPackTool } from './tools/grant-pack.ts'
export { makeGrantReportTool } from './tools/grant-report.ts'
export { makeGrantCrosscheckTool } from './tools/grant-crosscheck.ts'
export { makeGrantEligibilityTool } from './tools/grant-eligibility.ts'
export { crossCheck } from './crosscheck.ts'
export type { CrossCheck, CrossCheckOptions } from './crosscheck.ts'
export { eligibilityQuestions, parseEligibilityPolicy } from './eligibility.ts'
export type { EligibilityPolicy, EligibilityQuestion, EligibilityQuestionView } from './eligibility.ts'

/**
 * Mount the tools and the optional workflow surfaces.
 * @param ctx - the plugin context (host).
 * @param config - raw plugin config.
 */
export function apply(ctx: Context, config: ConfigShape): void {
  const resolved = resolveConfig(config)
  const logger = ctx.logger('grant-cn')
  if (!resolved.enabled) {
    logger.info('disabled: enabled is false — no tools are mounted')
    return
  }
  const runtime = new GrantRuntime({
    config: resolved,
    serviceProvider: () => ctx.get('researchEvidence') as EvidencePort | undefined,
    officeKitProvider: () => ctx.get('officeKit') as OfficeKitPort | undefined,
  })
  if (ctx.get('researchEvidence') === undefined) {
    logger.info(`ctx.researchEvidence is not mounted yet; local evidence store under ${resolved.root} will be used`)
  }
  const services = { get: (key: string): unknown => ctx.get(key) }
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  const fiberSignal = fiber?.signal
  if (fiber?.isDisposed || fiberSignal?.aborted) return
  const resolve = async (exec: ToolRunContext): Promise<GrantRuntime> => {
    const scoped = fiberSignal && exec.signal ? new AbortController() : undefined
    const onFiberAbort = scoped ? () => scoped.abort(fiberSignal?.reason) : undefined
    const onExecAbort = scoped ? () => scoped.abort(exec.signal?.reason) : undefined
    if (scoped && fiberSignal && exec.signal && onFiberAbort && onExecAbort) {
      if (fiberSignal.aborted) scoped.abort(fiberSignal.reason)
      else if (exec.signal.aborted) scoped.abort(exec.signal.reason)
      else {
        fiberSignal.addEventListener('abort', onFiberAbort, { once: true })
        exec.signal.addEventListener('abort', onExecAbort, { once: true })
      }
    }
    const signal = scoped ? scoped.signal : (exec.signal ?? fiberSignal)
    try {
      return await runtimeForAgent(runtime, services, exec.agent, signal)
    } finally {
      if (onFiberAbort) fiberSignal?.removeEventListener('abort', onFiberAbort)
      if (onExecAbort) exec.signal?.removeEventListener('abort', onExecAbort)
    }
  }
  ctx.effect(() => ctx.tools.register(makeGrantCheckTool(resolve)), 'grant-cn: grant_check tool')
  ctx.effect(() => ctx.tools.register(makeGrantBudgetTool(resolve)), 'grant-cn: grant_budget tool')
  ctx.effect(() => ctx.tools.register(makeGrantPackTool(resolve)), 'grant-cn: grant_pack tool')
  ctx.effect(() => ctx.tools.register(makeGrantReportTool(resolve)), 'grant-cn: grant_report tool')
  ctx.effect(() => ctx.tools.register(makeGrantCrosscheckTool(resolve)), 'grant-cn: grant_crosscheck tool')
  ctx.effect(() => ctx.tools.register(makeGrantEligibilityTool()), 'grant-cn: grant_eligibility tool')

  // Optional model-facing workflow skill. Profiles without a skill registry still mount the tools.
  ctx.inject(['skills'], (skillCtx) => {
    const scope = skillCtx as unknown as {
      readonly fiber?: { readonly isDisposed?: boolean; readonly signal?: AbortSignal }
      readonly skills?: SkillRegistryLike
      readonly effect?: (callback: () => () => void, label?: string) => unknown
    }
    if (scope.fiber?.isDisposed || scope.fiber?.signal?.aborted) return
    if (scope.skills === undefined) return
    const dispose = registerGrantSkill(scope.skills)
    if (typeof scope.effect === 'function') scope.effect(() => dispose, 'grant-cn: skill')
  })

  // Optional human `/grant` command. Profiles without a command registry skip it.
  ctx.inject(['commands'], (commandCtx) => {
    const scope = commandCtx as unknown as {
      readonly fiber?: { readonly isDisposed?: boolean; readonly signal?: AbortSignal }
      readonly commands?: CommandRegistryLike
      readonly effect?: (callback: () => () => void, label?: string) => unknown
    }
    if (scope.fiber?.isDisposed || scope.fiber?.signal?.aborted) return
    if (scope.commands === undefined) return
    const dispose = registerGrantCommands(scope.commands, runtime, services)
    if (typeof scope.effect === 'function') scope.effect(() => dispose, 'grant-cn: commands')
  })
}
