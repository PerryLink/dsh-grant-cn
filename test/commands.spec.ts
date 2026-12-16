/**
 * Optional `/grant` command surface.
 * @module test/commands.spec
 */

import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { resolveConfig } from '../src/config.ts'
import { registerGrantCommands, type CommandRegistryLike } from '../src/commands.ts'
import { GrantRuntime } from '../src/runtime.ts'
import { FULL_GRANT } from './fixtures.ts'

let workspace: string
let store: string

beforeEach(async () => {
  workspace = await mkdtemp(path.join(tmpdir(), 'grant-command-'))
  store = await mkdtemp(path.join(tmpdir(), 'grant-store-'))
  await writeFile(path.join(workspace, 'grant.md'), FULL_GRANT, 'utf8')
})

afterEach(async () => {
  for (const directory of [workspace, store]) {
    if (directory.startsWith(tmpdir())) await rm(directory, { recursive: true, force: true })
  }
})

describe('/grant command', () => {
  it('runs check without a model turn and reports the sealed record', async () => {
    let handler: ((invocation: {
      readonly agent: { readonly session?: unknown }
      readonly rawInput: string
      readonly signal: AbortSignal
    }) => Promise<{ readonly kind: 'success' | 'error'; readonly text: string }>) | undefined
    const registry: CommandRegistryLike = {
      register(definition) {
        handler = definition.handler as typeof handler
        return () => {}
      },
    }
    const runtime = new GrantRuntime({ config: resolveConfig({ workspaceRoot: workspace, root: store }), now: () => new Date('2026-12-16T00:00:00.000Z') })
    registerGrantCommands(registry, runtime, { get: () => undefined })
    expect(handler).toBeDefined()
    const result = await handler!({ agent: {}, rawInput: 'check grant.md', signal: new AbortController().signal })
    expect(result.kind).toBe('success')
    expect(result.text).toContain('grant_check')
    expect(result.text).toContain('记录：')
    const help = await handler!({ agent: {}, rawInput: 'help', signal: new AbortController().signal })
    expect(help.text).toContain('/grant')
  })
})
