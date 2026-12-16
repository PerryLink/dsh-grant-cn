/**
 * Session workspace resolution and remote-host refusal.
 * @module test/session.spec
 */

import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { resolveConfig } from '../src/config.ts'
import { GrantRuntime } from '../src/runtime.ts'
import { runtimeForAgent, type ServiceReader } from '../src/session.ts'
import { FULL_GRANT } from './fixtures.ts'

let first: string
let second: string
let store: string

beforeEach(async () => {
  first = await mkdtemp(path.join(tmpdir(), 'grant-first-'))
  second = await mkdtemp(path.join(tmpdir(), 'grant-second-'))
  store = await mkdtemp(path.join(tmpdir(), 'grant-store-'))
  await writeFile(path.join(first, 'grant.md'), '只有一句话。', 'utf8')
  await writeFile(path.join(second, 'grant.md'), FULL_GRANT, 'utf8')
})

afterEach(async () => {
  for (const directory of [first, second, store]) {
    if (directory.startsWith(tmpdir())) await rm(directory, { recursive: true, force: true })
  }
})

function base(): GrantRuntime {
  return new GrantRuntime({ config: resolveConfig({ workspaceRoot: first, root: store }), now: () => new Date('2026-12-16T00:00:00.000Z') })
}

describe('session workspace', () => {
  it('uses the Session working directory and its relative store root', async () => {
    const services: ServiceReader = {
      get: name => name === 'workingDirectory'
        ? { get: () => second, host: () => undefined, ensure: async () => second }
        : undefined,
    }
    const runtime = await runtimeForAgent(base(), services, { session: {} }, new AbortController().signal)
    const result = await runtime.check({ path: 'grant.md', persist: false })
    expect(result.analysis.total).toBe(26)
    expect(runtime.config.workspaceRoot).toBe(second)
  })

  it('rejects a remote execution host explicitly', async () => {
    const services: ServiceReader = {
      get: name => name === 'workingDirectory'
        ? { get: () => second, host: () => ({ id: 'ssh-build', cwd: second }), ensure: async () => second }
        : undefined,
    }
    await expect(runtimeForAgent(base(), services, { session: {} }, undefined)).rejects.toMatchObject({ code: 'REMOTE_HOST_UNSUPPORTED' })
  })
})
