// Post-build package gate.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const fail = message => {
  console.error(`verify-package: ${message}`)
  process.exit(1)
}
for (const file of ['lib/index.js', 'lib/index.d.ts', 'client.js', 'cordis.patch.yml', 'README.md', 'README-zh.md', 'CHANGELOG.md', 'LICENSE', 'docs/DETAIL.md', 'docs/DETAIL.zh.md', 'docs/DETAIL-NOTES.md', 'docs/DETAIL-NOTES.zh.md']) {
  if (!existsSync(path.join(root, file))) fail(`missing ${file} (run pnpm run build)`)
}
for (const entry of ['lib', 'src', 'client.js', 'cordis.patch.yml']) {
  if (!(pkg.files ?? []).includes(entry)) fail(`package.json#files does not publish ${entry}`)
}
if (pkg.dsh?.bundle?.patch !== './cordis.patch.yml') fail('package.json#dsh.bundle.patch must point at cordis.patch.yml')
if (pkg.exports?.['./client'] !== './client.js') fail('package.json#exports must expose ./client.js')
if (pkg.dsh?.client?.platform !== 'web') fail('package.json#dsh.client.platform must be web')
const clientInject = pkg.dsh?.client?.inject ?? []
for (const service of ['@deepseek-ai/dsh-client-locale', '@deepseek-ai/dsh-client-ui-slots', '@deepseek-ai/dsh-client-ui-tool']) {
  if (!clientInject.includes(service)) fail(`package.json#dsh.client.inject is missing ${service}`)
}
if (Object.keys(pkg.dependencies ?? {}).length !== 0) fail('runtime dependencies must stay empty')
const peers = pkg.peerDependencies ?? {}
if (peers['@perrylink/dsh-research-core'] === undefined) fail('the REP core package must be declared as a peer')
if (peers['@deepseek-ai/dsh-tools'] === undefined) fail('the tool registry must be declared as a peer')
if (peers['@deepseek-ai/dsh-error'] === undefined) fail('the DSH error package must be declared as a peer')
const en = JSON.parse(readFileSync(path.join(root, 'locale/en.json'), 'utf8'))
const zh = JSON.parse(readFileSync(path.join(root, 'locale/zh.json'), 'utf8'))
for (const [file, locale] of [['docs/DETAIL.md', en], ['docs/DETAIL.zh.md', zh]]) {
  if (locale?.meta?.detail !== file) fail(`locale meta.detail must point at ${file}`)
  if (!existsSync(path.join(root, file))) fail(`missing detail document ${file}`)
}
const patch = readFileSync(path.join(root, 'cordis.patch.yml'), 'utf8')
for (const key of ['enabled', 'root', 'maxChars', 'persist']) {
  if (!patch.includes(key)) fail(`cordis.patch.yml is missing config key ${key}`)
}
console.log('verify-package: ok (entries present, zero runtime dependencies, patch/config aligned)')
