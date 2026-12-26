import type { JSX } from 'react'

import { CONTENT } from '@/content/registry'
import type { Page } from '@/lib/pages'
import { routes } from '@/lib/routes'
import { Article } from '@/pages/article'
import { Docs } from '@/pages/docs'
import { LibraryOverview } from '@/pages/library'
import { NotFound } from '@/pages/not-found'

/**
 * What a page shows, once its module is there. The browser and the build both go
 * through here, so they draw the same thing.
 */
export async function loadPage(page: Page): Promise<JSX.Element> {
  const { path, library, doc } = page
  if (library && doc) {
    const load = CONTENT[`${library.slug}/${doc.slug}`]
    if (!load) throw new Error(`registry.ts has no "${library.slug}/${doc.slug}"`)
    return <Article library={library} page={doc} content={await load()} />
  }
  if (library) return <LibraryOverview library={library} />
  if (path === routes.docs) return <Docs />
  if (path === routes.home) {
    const { Home } = await import('@/pages/home')
    return <Home />
  }
  return <NotFound />
}
