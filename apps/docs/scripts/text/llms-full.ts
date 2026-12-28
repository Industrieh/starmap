/**
 * `llms-full.txt` — the documentation itself, as one file.
 *
 * The companion to `llms.txt`: that one links, this one carries. An agent that
 * fetches it has the whole API, the data model and the design decisions in a
 * single request, and needs no crawl.
 *
 * The source is the Markdown living next to each package — the same files a
 * reader gets on GitHub. The site's pages are *not* generated from it: they are
 * written separately, as TSX under `src/content/`, and cover much of the same
 * ground. The two can therefore disagree, and a change to one usually wants the
 * same change in the other.
 *
 * Relative links are rewritten on the way through. On GitHub,
 * `[the data model](docs/data-model.md)` resolves against the file that holds
 * it; served from this site it would resolve against `llms-full.txt` and 404.
 */

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { LIBRARIES } from '../../src/libraries'
import { REPO, SITE, source } from '../../src/site/links'
import { versionOf } from '../../src/site/versions'

/** The root of the repository. */
const ROOT = join(import.meta.dirname, '../../../..')

/** The Markdown of each package, in reading order. `llms.txt` lists the same files. */
export const SOURCES: Readonly<Record<string, readonly string[]>> = {
  starmap: [
    'README.md',
    'docs/data-model.md',
    'docs/recipes.md',
    'docs/design.md',
    'docs/architecture.md',
  ],
  'starmap-render': [
    'README.md',
    'docs/drawing.md',
    'docs/theming.md',
    'docs/recipes.md',
    'docs/architecture.md',
  ],
}

/** A scheme (`https:`, `mailto:`…), a protocol-relative `//`, or an in-page anchor. */
const NOT_RELATIVE = /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i

/**
 * Every relative link of one Markdown file, resolved against that file's place
 * in the repository and turned into a GitHub URL.
 *
 * Inline links and images (`[text](target)`) and reference definitions
 * (`[id]: target`) are rewritten. Absolute URLs and anchors are left alone, and
 * so is anything inside a code fence or a code span, where `[i](x)` is code.
 *
 * @param file the path from the repo root, e.g. `packages/starmap/README.md`
 */
function absoluteLinks(markdown: string, file: string): string {
  const base = source(file)
  const resolve = (target: string): string =>
    NOT_RELATIVE.test(target) ? target : new URL(target, base).href

  let fence: string | null = null

  return markdown
    .split('\n')
    .map((line) => {
      const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
      if (marker !== undefined) {
        // A fence closes on the same character it opened with.
        if (fence === null) fence = marker.charAt(0)
        else if (marker.startsWith(fence)) fence = null
        return line
      }
      if (fence !== null) return line

      // Split on code spans so their content is never touched: the odd parts
      // are the spans themselves.
      return line
        .split(/(`[^`]*`)/)
        .map((part, i) =>
          i % 2 === 1
            ? part
            : part
                .replaceAll(
                  /(\]\()([^)\s]+)((?:\s+"[^"]*")?\))/g,
                  (_, open: string, target: string, close: string) =>
                    open + resolve(target) + close,
                )
                .replace(
                  /^(\s*\[[^\]]+\]:\s+)(\S+)/,
                  (_, head: string, target: string) => head + resolve(target),
                ),
        )
        .join('')
    })
    .join('\n')
}

export function llmsFull(): string {
  const parts: string[] = [
    '# starmap — full documentation',
    '',
    'Every README and guide of both packages, concatenated. Generated from the',
    `Markdown in the repository; the rendered version is at ${SITE}`,
    '',
    'Sections are separated by a rule and the path of the file they came from.',
    '',
  ]

  for (const library of LIBRARIES) {
    const files = SOURCES[library.slug]
    if (files === undefined) continue

    parts.push(
      '---',
      '',
      `# Package: ${library.packageName} v${versionOf(library.slug)}`,
      '',
      `${library.tagline}`,
      '',
      `Source: ${REPO}/tree/main/packages/${library.slug}`,
      '',
    )

    for (const file of files) {
      const path = join(ROOT, 'packages', library.slug, file)
      if (!existsSync(path)) {
        throw new Error(`llms-full.txt: missing source ${path}`)
      }

      const relative = `packages/${library.slug}/${file}`
      parts.push(
        '---',
        '',
        `<!-- ${relative} -->`,
        '',
        absoluteLinks(readFileSync(path, 'utf8').trim(), relative),
        '',
      )
    }
  }

  return parts.join('\n')
}
