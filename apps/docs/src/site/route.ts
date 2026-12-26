import { findLibrary, findPage } from '../libraries'

/**
 * The pages of the site. The route lives in the hash (`#/docs/starmap/quickstart`): GitHub Pages
 * serves a single `index.html`, and a reload never asks it for a path it does not have.
 */
export type Route =
  | { page: 'home' }
  | { page: 'docs' }
  | { page: 'library'; library: string }
  | { page: 'article'; library: string; slug: string; section?: string | undefined }

/**
 * The page at an address: `#/docs/starmap/quickstart/build`. An unknown one leads to the closest page
 * above it: the library, the list of all the pages, or the home page.
 */
export function parse(hash: string): Route {
  const [page, name = '', slug = '', section] = hash.replace(/^#\/?/, '').split('/')
  if (page !== 'docs') return { page: 'home' }
  const library = findLibrary(name)
  if (!library) return { page: 'docs' }
  if (!findPage(library, slug)) return { page: 'library', library: name }
  return { page: 'article', library: name, slug, section: section || undefined }
}

/** The address of a page, for a link. */
export function href(route: Route): string {
  switch (route.page) {
    case 'home':
      return '#/'
    case 'docs':
      return '#/docs'
    case 'library':
      return `#/docs/${route.library}`
    case 'article':
      return `#/${['docs', route.library, route.slug, route.section].filter(Boolean).join('/')}`
  }
}

/** The part of the page that the address points to. */
export function sectionOf(route: Route): string | undefined {
  return route.page === 'article' ? route.section : undefined
}

/** The same addresses, short to write in a text. */
export const routes = {
  home: href({ page: 'home' }),
  docs: href({ page: 'docs' }),
  library: (library: string): string => href({ page: 'library', library }),
  page: (library: string, slug: string, section?: string): string =>
    href({ page: 'article', library, slug, section }),
} as const
