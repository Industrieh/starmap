/**
 * `llms.txt` — the site, addressed to a language model rather than a reader.
 *
 * The convention is llmstxt.org: one Markdown file, an H1 and a blockquote saying
 * what the project is, then H2 sections of annotated links. An agent fetches it
 * first and knows what to fetch next, instead of crawling the site.
 *
 * Its links lead to the Markdown of the packages, not to the pages of the site:
 * these need a browser, and whoever fetches one gets an empty page.
 *
 * The companion file is `llms-full.txt`, which carries the same Markdown rather
 * than links to it.
 */

import { findPage, LIBRARIES } from '../../src/libraries'
import { REPO, SITE } from '../../src/site/links'
import { versionOf } from '../../src/site/versions'
import { SOURCES } from './llms-full'

/** A file of the repository, as plain text. */
export const raw = (path: string): string =>
  `https://raw.githubusercontent.com/Industrieh/starmap/main/${path}`

export function llms(): string {
  const lines: string[] = [
    '# starmap',
    '',
    '> Two JavaScript/TypeScript libraries for star universes in games. The first',
    '> describes, validates and queries a galaxy; the second turns it into an SVG',
    '> string. No dependencies, no DOM, no framework — the same code runs in a',
    '> browser, in Node or Bun, in a worker, on a server, or inside a game engine.',
    '',
    'The two packages are deliberately separate: one holds the data, the other',
    'decides how it looks. The core does not draw and does not generate universes —',
    'procedural generation is game design, rendering is UI design, and both stay',
    'yours. What they share is the data model.',
    '',
    `Every link below is plain Markdown. For all of it in a single file, fetch`,
    `${SITE}llms-full.txt. People read the same documentation on ${SITE}`,
    '',
  ]

  for (const library of LIBRARIES) {
    lines.push(`## ${library.packageName} v${versionOf(library.slug)} — ${library.tagline}`, '')

    for (const file of SOURCES[library.slug] ?? []) {
      // `docs/data-model.md` is the Markdown of the page `data-model`.
      const page = findPage(library, file.replace(/^docs\/|\.md$/g, ''))
      const title = page?.title ?? 'README'
      const description =
        page?.description ?? 'The tour of the package, its installation and its API.'
      lines.push(`- [${title}](${raw(`packages/${library.slug}/${file}`)}): ${description}`)
    }

    lines.push('')
  }

  lines.push(
    '## Optional',
    '',
    `- [Full documentation, one file](${SITE}llms-full.txt): every README and`,
    '  guide of both packages concatenated — the API, the data model, the design',
    '  decisions. Large, and the only file needed to answer most questions.',
    `- [Source](${REPO}): the monorepo, its tests, and the examples.`,
    '',
  )

  return lines.join('\n')
}
