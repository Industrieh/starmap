/**
 * Every page of the site: its address, and what its `<head>` says. Plain data,
 * read by the build and the sitemap. What a page *shows* is in
 * [`load-page.tsx`](../site/load-page.tsx).
 */

import { type DocPage, flattenPages, LIBRARIES, type Library, routes } from './routes'

/** The last segment of every tab title, and the `og:site_name`. */
export const SITE_NAME = 'starmap'

export interface Page {
  /** As in `routes`: it starts with `BASE` and ends with a slash. */
  path: string
  /** The name of the browser tab. */
  title: string
  description: string
  /** The module that only this page needs, from the root of the app. */
  module?: string
  /** Set on a page of a library. */
  library?: Library
  /** Set on a page of `src/content/`. */
  doc?: DocPage
}

/**
 * From the most specific part to the site name. A part equal to the one after it
 * is dropped: the core library is *called* starmap, and the plain join gave
 * "Data model · starmap · starmap".
 */
const titleOf = (...parts: string[]): string =>
  [...parts, SITE_NAME].filter((part, i, all) => part !== all[i + 1]).join(' · ')

/** The overview of a library, then its guides. */
function pagesOf(library: Library): Page[] {
  const guides = flattenPages(library).map((doc) => ({
    path: routes.page(library.slug, doc.slug),
    title: titleOf(doc.title, library.name),
    description: doc.description,
    module: `src/content/${library.slug}/${doc.slug}.tsx`,
    library,
    doc,
  }))
  const overview = {
    path: routes.library(library.slug),
    title: titleOf('Overview', library.name),
    description: library.tagline,
    library,
  }
  return [overview, ...guides]
}

export const PAGES: readonly Page[] = [
  {
    path: routes.home,
    title: 'starmap — a typed star universe for JS/TS games',
    description:
      'Describe, validate and query a star universe, then draw it as SVG. Two small libraries, no dependencies.',
    module: 'src/pages/home/index.tsx',
  },
  {
    path: routes.docs,
    title: titleOf('Documentation'),
    description: 'Two libraries, one site: the model and the renderer.',
  },
  ...LIBRARIES.flatMap(pagesOf),
]

/** What an unknown address shows. GitHub Pages serves it from `404.html`. */
export const NOT_FOUND: Page = {
  path: `${routes.home}404.html`,
  title: titleOf('Page not found'),
  description: 'This page does not exist.',
}

/** The page at an address. The slash at its end can be missing while developing. */
export function findPage(pathname: string): Page {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  return PAGES.find((page) => page.path === path) ?? NOT_FOUND
}
