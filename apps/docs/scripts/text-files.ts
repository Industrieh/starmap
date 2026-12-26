import { PAGES } from '../src/lib/pages'
import { absolute } from '../src/lib/site'
import { llms } from './llms'
import { llmsFull } from './llms-full'

/**
 * What the site serves next to its pages, by file name. There is no `robots.txt`:
 * a crawler only reads the one at the root of a domain, which is not ours on
 * `industrieh.github.io`.
 */
export const textFiles: Readonly<Record<string, () => string>> = {
  'llms.txt': llms,
  'llms-full.txt': llmsFull,
  'sitemap.xml': sitemap,
}

/**
 * Every page of the site. No `lastmod`: the build has no honest date to give.
 * Stamping every entry with the build time would tell a crawler that every page
 * changed on every deploy, which is worse than saying nothing.
 */
function sitemap(): string {
  const urls = PAGES.map((page) => `  <url><loc>${absolute(page.path)}</loc></url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`
}
