/**
 * Resolve the runtime for one DSH Session's working directory.
 *
 * The working-directory service is optional and read at call time: a profile
 * without it falls back to the configured workspaceRoot, while a Session bound
 * to a remote execution host fails loudly instead of reading a local path.
 *
 * @module dsh-grant-cn/session
 */

import { GrantError } from './errors.ts'
import type { GrantRuntime } from './runtime.ts'

/** Structural view of `ctx.workingDirectory`. */
export interface WorkingDirectoryLike {
  get(session: unknown): string
  host(session: unknown): { readonly id: string; readonly cwd: string } | undefined
  ensure(agent: unknown, signal?: AbortSignal): Promise<string>
}

/** The `get` slice of a Cordis Context. */
export interface ServiceReader {
  get(name: string): unknown
}

/**
 * Resolve one runtime for an Agent/Session.
 * @param base - configured runtime.
 * @param services - service reader (usually the plugin context).
 * @param agent - calling Agent, when the invocation has one.
 * @param signal - cancellation.
 * @returns the base runtime or a workspace-derived one.
 * @throws {GrantError} `REMOTE_HOST_UNSUPPORTED` when the Session uses a remote execution host.
 */
export async function runtimeForAgent(
  base: GrantRuntime,
  services: ServiceReader,
  agent: { readonly session?: unknown } | undefined,
  signal?: AbortSignal,
): Promise<GrantRuntime> {
  if (agent?.session === undefined) return base
  const workingDirectory = services.get('workingDirectory') as WorkingDirectoryLike | undefined
  if (workingDirectory === undefined || typeof workingDirectory.ensure !== 'function') return base
  if (typeof workingDirectory.host === 'function') {
    const remote = workingDirectory.host(agent.session)
    if (remote !== undefined) {
      throw new GrantError('REMOTE_HOST_UNSUPPORTED', `会话绑定了执行主机 ${remote.id}；dsh-grant-cn 目前只读取本地工作区`)
    }
  }
  const cwd = await workingDirectory.ensure(agent, signal)
  return base.at(cwd)
}
