import { expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(root, path), 'utf8')

/** What the pattern captures, everywhere in the file. */
const all = (path: string, pattern: RegExp) => [...read(path).matchAll(pattern)].map((m) => m[1])

const workflows = readdirSync(join(root, '.github/workflows')).map(
  (name) => `.github/workflows/${name}`,
)

test('everyone uses the Bun of mise.toml', () => {
  const [bun] = all('mise.toml', /^bun = "(.+)"$/gm)
  expect(bun).toBeDefined()
  expect(all('README.md', /\bBun\b[^\d\n]{0,20}(\d+\.\d+\.\d+)/g)).toEqual([bun])
  for (const workflow of workflows) {
    const versions = all(workflow, /bun-version: (.+)/g)
    expect(versions).toEqual(versions.map(() => bun))
    // An action without a version would take the latest Bun.
    expect(all(workflow, /(oven-sh\/setup-bun)@/g)).toHaveLength(versions.length)
  }
})

test('the packages are tried on the oldest Node they promise', () => {
  const [oldest] = all('.github/workflows/ci.yml', /^ +node: \[(\d+)/gm)
  for (const name of ['starmap', 'starmap-render'])
    expect(all(`packages/${name}/package.json`, /"node": ">=(\d+)"/g)).toEqual([oldest])
})

test('the types are read by the oldest TypeScript they promise', () => {
  const [oldest] = all('.github/workflows/ci.yml', /typescript@(\d+)\.0$/gm)
  expect(oldest).toBeDefined()
  for (const path of [
    'README.md',
    'packages/starmap/README.md',
    'packages/starmap-render/README.md',
    'apps/docs/src/content/starmap/installation.tsx',
    'apps/docs/src/content/starmap-render/installation.tsx',
  ])
    expect(all(path, /TypeScript[ |]+(?:optional, )?(\d+) or later/g)).toEqual([oldest])
})

test('the READMEs install the beta for as long as there is one', () => {
  // `changeset pre exit` changes the mode, and the next bump deletes the file.
  const pre = '.changeset/pre.json'
  const { mode, tag } = existsSync(join(root, pre)) ? JSON.parse(read(pre)) : {}
  const suffix = mode === 'pre' ? `@${tag}` : ''
  for (const path of [
    'README.md',
    'packages/starmap/README.md',
    'packages/starmap-render/README.md',
  ]) {
    const commands = all(path, /^((?:bun add|npm install|pnpm add|yarn add) @industrieh.+)$/gm)
    const urls = all(path, /esm\.sh\/(@industrieh[^']+)/g)
    const names = [...commands, ...urls].flatMap((text) => text!.match(/@industrieh\S+/g)!)
    expect(names.length).toBeGreaterThan(0)
    for (const name of names) expect(name).toMatch(new RegExp(`^@industrieh/[a-z-]+${suffix}$`))
  }
})
