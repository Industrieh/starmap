import { Icon, Link } from '@industrieh/ui-react'
import { Pager, Prose, TableOfContents } from '@industrieh/ui-react/docs'
import { type JSX, useCallback } from 'react'

import { CONTENT } from '../content/registry'
import { type DocPage, type Library, siblingPages } from '../libraries'
import { source } from '../site/links'
import { useSection } from '../site/navigation'
import { routes } from '../site/route'
import { HrefOfContext } from '../site/section-link'
import { LibraryLayout } from './library-layout'

/** A documentation page: its text, the other pages, and the way through it. */
export function Article({
  library,
  page,
  section,
}: {
  library: Library
  page: DocPage
  /** The part of the page to go to. */
  section?: string | undefined
}): JSX.Element {
  useSection(section)
  const path = routes.page(library.slug, page.slug)
  const hrefOf = useCallback(
    (id: string) => routes.page(library.slug, page.slug, id),
    [library, page],
  )
  const content = CONTENT[`${library.slug}/${page.slug}`]
  if (!content) throw new Error(`registry.ts has no "${library.slug}/${page.slug}"`)
  const Content = content.default

  /** The page before and the page after, in the order of the menu. */
  const { previous, next } = siblingPages(library, page.slug)
  const toPage = ({ title, slug }: DocPage) => ({ title, href: routes.page(library.slug, slug) })
  return (
    <LibraryLayout library={library} path={path}>
      {/* From one article to the next, the menu stays and all of this is new. */}
      <HrefOfContext key={path} value={hrefOf}>
        <Prose hrefOf={hrefOf} aside={<TableOfContents items={[...content.toc]} />}>
          <h1>{page.title}</h1>
          <Content />
          <Pager
            {...(previous && { previous: toPage(previous) })}
            {...(next && { next: toPage(next) })}
          />
          <p className="text-sm text-muted">
            <Link href={source(`apps/docs/src/content/${library.slug}/${page.slug}.tsx`)}>
              <Icon name="edit" size={14} /> Edit this page on GitHub
            </Link>
          </p>
        </Prose>
      </HrefOfContext>
    </LibraryLayout>
  )
}
