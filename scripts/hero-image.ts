/**
 * Draws the galaxy at the top of the root README.
 *
 * ```bash
 * bun run hero
 * ```
 *
 * It writes two files into `assets/`: the SVG the renderer produced, and a PNG
 * rasterised from it. The README embeds the **PNG** — GitHub serves images
 * through a proxy that has never been reliable with SVG, and a hero picture that
 * sometimes fails to load is worse than a larger file.
 *
 * The galaxy itself is in `hero-galaxy.ts`, which the home page of the
 * documentation draws too.
 *
 * Rasterising needs a Chromium, which Playwright provides. If it is missing the
 * script says so and leaves the SVG behind, which is still usable.
 */

import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// By relative path rather than by name: see `hero-galaxy.ts`.
import { renderGalaxy } from '../packages/starmap-render/src/index'
import { heroGalaxy, longestRoute } from './hero-galaxy'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const ASSETS = join(ROOT, 'assets')

const WIDTH = 1600
const HEIGHT = 900

const highlight = longestRoute()

const svg = renderGalaxy(heroGalaxy, {
  idPrefix: 'hero',
  highlight,
  width: WIDTH,
  height: HEIGHT,
  margin: 0.06,
  backdrop: 700,
})

if (!existsSync(ASSETS)) mkdirSync(ASSETS)

const svgPath = join(ASSETS, 'galaxy.svg')
writeFileSync(svgPath, svg)

console.log(`✦ ${heroGalaxy.meta.systemCount} systems, ${heroGalaxy.lanes.length} lanes`)
console.log(`✦ longest route: ${highlight?.length ?? 0} systems, highlighted`)
console.log(`✦ ${svgPath}`)

// --- rasterise.

const pngPath = join(ASSETS, 'galaxy.png')

try {
  // `playwright` is deliberately **not** a dependency of this repo: it would be
  // installed by every contributor, and on every CI run, to draw one picture
  // that changes about once a year. The import is dynamic and inside a `try`, so
  // its absence is a message at the end of this script rather than a crash.
  //
  // If you do install it, this line starts reporting an unused suppression —
  // that is the signal to delete the comment, not to add another one.
  // @ts-expect-error optional dependency, resolved at runtime or not at all
  const { chromium } = await import('playwright')
  const browser = await chromium.launch()

  // 1.5× rather than 2×: a README is 1012px wide at most on GitHub, so 2400px
  // is already past retina, and the file is 500 KB instead of 780 KB. A star
  // field is mostly noise, which is exactly what PNG compresses worst.
  const page = await browser.newPage({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1.5,
  })

  await page.setContent(
    `<!doctype html><style>html,body{margin:0;background:#000}svg{display:block}</style>${svg}`,
  )
  await page.screenshot({ path: pngPath })
  await browser.close()

  console.log(`✦ ${pngPath}`)
} catch (error) {
  console.warn(`\n⚠ no PNG: ${(error as Error).message}`)
  console.warn('  Install Playwright and its Chromium, then run this again:')
  console.warn('    bun add -d playwright && bunx playwright install chromium')
}
