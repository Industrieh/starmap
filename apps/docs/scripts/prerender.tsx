/**
 * Writes the site as files, after `vite build`: one `index.html` per page, with
 * its text and its drawings already in it, then `404.html` and the text files.
 *
 * GitHub Pages only serves files. So every page is one, at its own address: it
 * can be linked to, found by a search engine, and read without JavaScript.
 *
 * It also reads every link of what it wrote. One that leads to a page or to a
 * section that does not exist fails the build.
 */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

import { renderToString } from 'react-dom/server'

import { App } from '../src/app'
import { CONTENT } from '../src/content/registry'
import { NOT_FOUND, type Page, PAGES, SITE_NAME } from '../src/lib/pages'
import { absolute, BASE } from '../src/lib/site'
import { loadPage } from '../src/site/load-page'
import { checkFixture } from './check-fixture'
import { textFiles } from './text-files'

const DIST = join(import.meta.dirname, '../dist')
const MANIFEST = join(DIST, '.vite')

/** What Vite says of a module: its file, and the ones it needs. */
type Chunk = { file: string; imports?: string[]; css?: string[] }
const manifest: Record<string, Chunk> = JSON.parse(
  readFileSync(join(MANIFEST, 'manifest.json'), 'utf8'),
)
const template = readFileSync(join(DIST, 'index.html'), 'utf8')

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

/** Every script a module needs, itself included. */
function scriptsOf(module: string, seen = new Set<string>()): Set<string> {
  const chunk = manifest[module]
  if (!chunk) throw new Error(`prerender: ${module} is not in the build`)
  if (seen.has(chunk.file)) return seen
  seen.add(chunk.file)
  for (const needed of chunk.imports ?? []) scriptsOf(needed, seen)
  return seen
}

/** The entry loads the module of a page with `import()`: without this, only once it has run. */
function preloads(page: Page): string[] {
  if (!page.module) return []
  const already = scriptsOf('index.html')
  return [...scriptsOf(page.module)]
    .filter((file) => !already.has(file))
    .map((file) => `<link rel="modulepreload" crossorigin href="${BASE}${file}" />`)
}

function head(page: Page): string {
  const { title, description } = page
  const url = absolute(page.path)
  const meta = (name: string, content: string, key = 'property') =>
    `<meta ${key}="${name}" content="${escape(content)}" />`
  return [
    `<title>${escape(title)}</title>`,
    meta('description', description, 'name'),
    ...(page === NOT_FOUND
      ? [meta('robots', 'noindex', 'name')]
      : [
          `<link rel="canonical" href="${url}" />`,
          meta('og:type', 'website'),
          meta('og:site_name', SITE_NAME),
          meta('og:title', title),
          meta('og:description', description),
          meta('og:url', url),
        ]),
    ...preloads(page),
  ].join('\n    ')
}

async function render(page: Page): Promise<string> {
  const children = await loadPage(page)
  const app = renderToString(<App path={page.path}>{children}</App>)
  // Functions, not strings: `$'` in a page would mean something to `replace`.
  return template.replace('<!--head-->', () => head(page)).replace('<!--app-->', () => app)
}

function write(path: string, text: string): void {
  const file = join(DIST, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}

/** Every link between two pages leads somewhere: to a file, and to a section that is in it. */
function checkLinks(html: ReadonlyMap<string, string>): void {
  const ids = new Map(
    [...html].map(([path, text]) => [
      path,
      new Set([...text.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)),
    ]),
  )
  const files = new Set(Object.keys(textFiles).map((name) => BASE + name))
  const broken: string[] = []

  for (const [from, text] of html) {
    for (const [, link = ''] of text.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      const url = new URL(link.replaceAll('&amp;', '&'), absolute(from))
      if (url.origin !== new URL(absolute(from)).origin || !url.pathname.startsWith(BASE)) continue
      if (files.has(url.pathname)) continue
      const target = ids.get(url.pathname)
      if (!target || (url.hash && !target.has(decodeURIComponent(url.hash.slice(1))))) {
        broken.push(`${from} → ${link}`)
      }
    }
  }
  if (broken.length > 0) throw new Error(`prerender: broken links\n  ${broken.join('\n  ')}`)
}

/** A page written in `registry.ts` that no menu leads to would never be read. */
function checkContent(): void {
  const listed = new Set(PAGES.map(({ library, doc }) => doc && `${library?.slug}/${doc.slug}`))
  const orphans = Object.keys(CONTENT).filter((key) => !listed.has(key))
  if (orphans.length > 0) throw new Error(`prerender: not in routes.ts: ${orphans.join(', ')}`)
}

checkFixture()
checkContent()

const pages = new Map(
  await Promise.all(
    [...PAGES, NOT_FOUND].map(async (page) => [page.path, await render(page)] as const),
  ),
)
checkLinks(pages)

for (const [path, html] of pages) {
  const file = path.slice(BASE.length)
  write(file.endsWith('.html') ? file : `${file}index.html`, html)
}
for (const [name, text] of Object.entries(textFiles)) write(name, text())
rmSync(MANIFEST, { recursive: true })

console.log(`prerender: ${PAGES.length} pages, 404.html, ${Object.keys(textFiles).join(', ')}`)
