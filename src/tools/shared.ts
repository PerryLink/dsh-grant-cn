/**
 * Shared tool helpers.
 * @module dsh-grant-cn/tools/shared
 */

import { ToolArgsError, type ToolRunContext } from '@deepseek-ai/dsh-tools'
import type { GrantRuntime } from '../runtime.ts'

/** Resolve one runtime from a tool invocation. */
export type GrantRuntimeResolver = (exec: ToolRunContext) => Promise<GrantRuntime>

/** Tool factories accept a runtime (tests, library) or a resolver (plugin). */
export type GrantRuntimeSource = GrantRuntime | GrantRuntimeResolver

/**
 * Normalize a runtime source into a resolver.
 * @param source - runtime or resolver.
 * @returns a resolver.
 */
export function runtimeResolver(source: GrantRuntimeSource): GrantRuntimeResolver {
  return typeof source === 'function' ? source : async () => source
}

/**
 * Require exactly one of several input sources.
 * @param sources - named input values.
 * @param message - violation message for ToolArgsError.
 */
export function assertExactlyOne(
  sources: readonly (readonly [name: string, value: unknown])[],
  message: string,
): void {
  const provided = sources.filter(([, value]) => value !== undefined).length
  if (provided !== 1) throw new ToolArgsError([message])
}
