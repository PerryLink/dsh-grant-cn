import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { describe, expect, it } from 'vitest'

interface LoadedModule {
  readonly inject: readonly string[]
  readonly apply: (ctx: unknown) => void
}

interface RegisteredSlot {
  readonly entry: { readonly key?: string; readonly name: string }
  readonly component: (props: Record<string, unknown>) => unknown
}

function loadClient() {
  const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  let module: LoadedModule | undefined
  const context = {
    window: {
      __ModuleLoader__: {
        load(definition: { factory: (require: (name: string) => unknown) => LoadedModule }) {
          module = definition.factory(name => {
            if (name === 'react') return { createElement: (type: unknown, props: unknown, ...children: unknown[]) => ({ type, props, children }) }
            throw new Error(`unexpected require ${name}`)
          })
        },
      },
    },
  }
  vm.runInNewContext(source, context)
  if (module === undefined) throw new Error('client module did not register')
  return module
}

describe('client.js', () => {
  it('registers the grant dictionaries and six tool views', () => {
    const module = loadClient()
    const locales: Record<string, unknown>[] = []
    const slots: RegisteredSlot[] = []
    const ctx = {
      effect: (callback: () => void) => {
        callback()
        return () => {}
      },
      locale: {
        register: (name: string, dictionaries: Record<string, unknown>) => {
          locales.push({ name, ...dictionaries })
          return () => {}
        },
      },
      slots: {
        inject: (_name: string, callback: () => unknown) => callback(),
        register: (entry: RegisteredSlot['entry'], component: RegisteredSlot['component']) => {
          slots.push({ entry, component })
          return () => {}
        },
      },
    }
    module.apply(ctx)
    expect(module.inject).toEqual(['slots', 'locale'])
    expect(locales[0]?.name).toBe('dshGrantCn')
    expect(slots.map(slot => slot.entry.key)).toEqual([
      'grant_check', 'grant_budget', 'grant_pack', 'grant_report', 'grant_crosscheck', 'grant_eligibility',
    ])
    for (const slot of slots) expect(slot.entry.name).toBe('tool.call.toolview')
  })

  it('renders check/report meta without DOM access', () => {
    const module = loadClient()
    const components = new Map<string, RegisteredSlot['component']>()
    const ctx = {
      effect: (callback: () => void) => {
        callback()
        return () => {}
      },
      locale: { register: () => () => {} },
      slots: {
        inject: (_name: string, callback: () => unknown) => callback(),
        register: (entry: RegisteredSlot['entry'], view: RegisteredSlot['component']) => {
          if (entry.key !== undefined) components.set(entry.key, view)
          return () => {}
        },
      },
    }
    module.apply(ctx)
    const component = components.get('grant_check')
    expect(component).toBeDefined()
    const output = JSON.stringify(component?.({
      phase: 'result',
      toolName: 'grant_check',
      block: {
        meta: {
          kind: 'grant-check',
          present: 26,
          total: 26,
          coverage: 1,
          scheme: '面上',
          attributes: ['C'],
          missing: [],
          warnings: ['正文提及但未形成章节标题：研究目标'],
          recordPath: '/tmp/record.json',
        },
        content: [{ type: 'text', text: 'grant_check：覆盖 26/26' }],
      },
      openFile: () => {},
      t: (key: string) => key,
    }))
    expect(output).toContain('26/26')
    expect(output).toContain('正文提及但未形成章节标题')
    expect(output).toContain('/tmp/record.json')

    const report = components.get('grant_report')
    const reportOutput = JSON.stringify(report?.({
      phase: 'result',
      toolName: 'grant_report',
      block: {
        meta: {
          kind: 'grant-report',
          present: 26,
          total: 26,
          coverage: 1,
          scheme: '面上',
          missing: [],
          crosschecks: [{ code: 'project-name-mismatch', status: 'warn', detail: '项目名称不一致' }],
        },
        content: [],
      },
      openFile: () => {},
      t: (key: string) => key,
    }))
    expect(reportOutput).toContain('project-name-mismatch')
  })
})
