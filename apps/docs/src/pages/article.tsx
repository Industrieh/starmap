import { Button, Icon } from '@industrieh/ui-react'
import { type JSX, useMemo } from 'react'

import { CONTENT } from '../content/registry'
import { type DocPage, type Library, siblingPages } from '../libraries'
import { source } from '../site/links'
import { useSection } from '../site/navigation'
import { ArticleContext } from '../site/prose'
import { routes } from '../site/route'
import { FoldedTableOfContents, TableOfContents } from '../site/toc'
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
  const here = useMemo(
    () => ({ page: 'article' as const, library: library.slug, slug: page.slug }),
    [library, page],
  )
  const content = CONTENT[`${library.slug}/${page.slug}`]
  if (!content) throw new Error(`registry.ts has no "${library.slug}/${page.slug}"`)
  const Content = content.default
  return (
    <LibraryLayout library={library} path={path}>
      {/* From one article to the next, the menu stays and all of this is new. */}
      <ArticleContext key={path} value={here}>
        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_200px]">
          <article className="min-w-0">
            <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.02em] text-balance">
              {page.title}
            </h1>
            <div className="mt-4">
              <Content />
            </div>
            <End library={library} page={page} />
          </article>
          <div className="max-xl:order-first max-xl:hidden">
            <div className="sticky top-0 max-h-screen overflow-y-auto py-2 pb-6 [scrollbar-width:thin]">
              <TableOfContents entries={content.toc} />
            </div>
          </div>
          <div className="order-first xl:hidden">
            <FoldedTableOfContents entries={content.toc} />
          </div>
        </div>
      </ArticleContext>
    </LibraryLayout>
  )
}

/** The way to the page before and to the page after, in the order of the menu. */
function End({ library, page }: { library: Library; page: DocPage }) {
  const { previous, next } = siblingPages(library, page.slug)
  return (
    <footer className="mt-16 flex flex-col gap-6 border-t border-line pt-6">
      <nav aria-label="Next pages" className="flex flex-wrap justify-between gap-3">
        {previous ? (
          <Button href={routes.page(library.slug, previous.slug)} icon="chevron-left">
            {previous.title}
          </Button>
        ) : (
          // Keeps the other link on the right.
          <span />
        )}
        {next && (
          <Button href={routes.page(library.slug, next.slug)}>
            {next.title}
            <Icon name="chevron-right" />
          </Button>
        )}
      </nav>
      <a
        className="inline-flex items-center gap-2 self-start text-sm text-muted underline hover:text-ink"
        href={source(`apps/docs/src/content/${library.slug}/${page.slug}.tsx`)}
      >
        <Icon name="edit" size={14} />
        Edit this page on GitHub
      </a>
    </footer>
  )
}
