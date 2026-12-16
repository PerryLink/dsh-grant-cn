/**
 * Mount contract: disabled mounts nothing; enabled mounts six tools and the
 * optional skill/command surfaces only when their services exist.
 * @module test/mount.spec
 */

import { describe, expect, it } from 'vitest'
import { apply } from '../src/index.ts'

function makeCtx(services: Record<string, unknown> = {}) {
  const names: string[] = []
  const skills: string[] = []
  const commands: string[] = []
  const ctx = {
    ...services,
    logger: () => ({ info: () => {} }),
    tools: {
      register: (tool: { name: string }) => {
        names.push(tool.name)
        return () => {}
      },
    },
    effect: (fn: () => unknown) => fn(),
    get: (name: string) => services[name],
    inject: (deps: readonly string[], callback: (scope: unknown) => void) => {
      if (deps.every(dep => dep in services)) callback(ctx)
    },
  }
  return { ctx: ctx as never, names, skills, commands }
}

describe('mount', () => {
  it('honours enabled and registers six unique tools', () => {
    const disabled = makeCtx()
    apply(disabled.ctx, { enabled: false })
    expect(disabled.names).toEqual([])

    const enabled = makeCtx()
    apply(enabled.ctx, { enabled: true })
    expect(enabled.names).toHaveLength(6)
    expect(new Set(enabled.names).size).toBe(6)
  })

  it('registers the skill and command only when their services are present', () => {
    const without = makeCtx()
    apply(without.ctx, { enabled: true })
    expect(without.names).toHaveLength(6)

    const registeredSkills: string[] = []
    const registeredCommands: string[] = []
    const withServices = makeCtx({
      skills: { register: (skill: { name: string }) => { registeredSkills.push(skill.name); return () => {} } },
      commands: { register: (definition: { name: string }) => { registeredCommands.push(definition.name); return () => {} } },
    })
    apply(withServices.ctx, { enabled: true })
    expect(withServices.names).toHaveLength(6)
    expect(registeredSkills).toEqual(['grant-cn'])
    expect(registeredCommands).toEqual(['grant'])
  })
})
