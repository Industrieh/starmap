import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createGalaxy } from '@industrieh/starmap'

import { renderPage } from '../apps/docs/scripts/render'
import { FILES } from '../apps/docs/scripts/text'
import { raw } from '../apps/docs/scripts/text/llms'
import { CONTENT } from '../apps/docs/src/content/registry'
import { FIXTURE_SOURCE, GALAXY } from '../apps/docs/src/content/starmap-render/fixture'
import { flattenPages, LIBRARIES } from '../apps/docs/src/libraries'
import { href, parse, type Route, routes } from '../apps/docs/src/site/route'
import { heroImage } from '../scripts/hero-galaxy'

const root = join(import.meta.dirname, '..')

const articles = LIBRARIES.flatMap((library) =>
  flattenPages(library).map((page) => ({ library: library.slug, slug: page.slug })),
)

/** Every page of the site, as HTML. */
const pages = new Map(
  (
    [
      { page: 'home' },
      { page: 'docs' },
      ...LIBRARIES.map(({ slug }) => ({ page: 'library', library: slug })),
      ...articles.map((article) => ({ page: 'article', ...article })),
    ] as Route[]
  ).map((route) => [href(route), renderPage(route)]),
)

const idsOf = (html: string) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!))

test('every page of the menu has a text, and every text is in the menu', () => {
  expect(articles.length).toBeGreaterThan(20)
  expect(articles.map(({ library, slug }) => `${library}/${slug}`).toSorted()).toEqual(
    Object.keys(CONTENT).toSorted(),
  )
})

test('an address leads to the page it was made for', () => {
  const made: Route[] = [
    { page: 'home' },
    { page: 'docs' },
    { page: 'library', library: 'starmap' },
    { page: 'article', library: 'starmap', slug: 'quickstart', section: undefined },
    { page: 'article', library: 'starmap-render', slug: 'api', section: 'options' },
  ]
  for (const route of made) expect(parse(href(route))).toEqual(route)
  expect(routes.page('starmap', 'quickstart', 'build')).toBe('#/docs/starmap/quickstart/build')
  expect(parse('')).toEqual({ page: 'home' })
  expect(parse('#/unknown')).toEqual({ page: 'home' })
  expect(parse('#/docs/unknown')).toEqual({ page: 'docs' })
  expect(parse('#/docs/starmap/unknown')).toEqual({ page: 'library', library: 'starmap' })
})

test('a link of the site leads to a page and a section that exist', () => {
  const links = [...pages].flatMap(([from, html]) =>
    [...html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)].map((m) => ({ from, to: m[1]! })),
  )
  // The ones that stay on the site: the others start with `https:`.
  const inside = links.filter(({ to }) => !/^\w+:/.test(to))
  expect(inside.length).toBeGreaterThan(500)

  const broken = inside.filter(({ to }) => {
    if (to in FILES) return false
    const route = parse(to)
    if (href(route) !== to) return true
    if (route.page !== 'article' || !route.section) return !pages.has(to)
    return !idsOf(pages.get(href({ ...route, section: undefined }))!).has(route.section)
  })
  expect(broken).toEqual([])
})

test('every line of "On this page" leads to a title of the page, of the same level', () => {
  for (const [key, { toc }] of Object.entries(CONTENT)) {
    const [library, slug] = key.split('/') as [string, string]
    const html = pages.get(routes.page(library, slug))!
    // An entry of the API is a section, and its title an `h3`.
    const levels = new Map(
      [...html.matchAll(/<(h[23]|section)\b[^>]*?\sid="([^"]+)"/g)].map(([, tag, id]) => [
        id!,
        tag === 'h2' ? 2 : 3,
      ]),
    )
    expect(toc.map(({ id }) => `${key}#${id}, level ${levels.get(id)}`)).toEqual(
      toc.map(({ id, depth }) => `${key}#${id}, level ${depth}`),
    )
  }
})

test('an id is only used once on a page', () => {
  for (const [address, html] of pages) {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!)
    const twice = ids.filter((id, i) => ids.indexOf(id) !== i)
    expect({ address, twice }).toEqual({ address, twice: [] })
  }
})

test('the source printed next to the drawings builds the galaxy that they show', () => {
  const literal = FIXTURE_SOURCE.slice(
    FIXTURE_SOURCE.indexOf('createGalaxy(') + 'createGalaxy('.length,
    FIXTURE_SOURCE.lastIndexOf(')'),
  )
  // An object literal of ours, with no import and no variable in it.
  const input = new Function(`return (${literal})`)() as Parameters<typeof createGalaxy>[0]
  expect(createGalaxy(input)).toEqual(GALAXY)
})

test('the picture of the README is the one that the renderer draws', () => {
  // The PNG next to it cannot be compared: its text depends on the fonts of the machine.
  const same = readFileSync(join(root, 'assets/galaxy.svg'), 'utf8') === heroImage()
  expect(same, 'the renderer draws another picture now: `bun run hero` updates it').toBe(true)
})

test('llms.txt leads to files of the repository, and llms-full.txt holds them', () => {
  const files = [...FILES['llms.txt']!().matchAll(/\]\(([^)]+\.md)\)/g)].map((m) => m[1]!)
  expect(files.length).toBeGreaterThan(8)
  for (const file of files) {
    const path = file.replace(raw(''), '')
    expect(existsSync(join(root, path))).toBe(true)
    expect(FILES['llms-full.txt']!()).toContain(`<!-- ${path} -->`)
  }
})
