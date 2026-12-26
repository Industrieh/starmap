import { Button, Icon } from '@industrieh/ui-react'
import type { JSX } from 'react'

import { FoldedTableOfContents, TableOfContents } from '@/components/docs/table-of-contents'
import type { DocContent } from '@/content/registry'
import { type DocPage, type Library, routes, siblingPages } from '@/lib/routes'

import { LibraryLayout } from './library-layout'

/** A documentation page: its text, the other pages, and the way through it. */
export function Article({
  library,
  page,
  content,
}: {
  library: Library
  page: DocPage
  content: DocContent
}): JSX.Element {
  const Content = content.default
  return (
    <LibraryLayout library={library} path={routes.page(library.slug, page.slug)}>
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
        href={routes.githubFile(`apps/docs/src/content/${library.slug}/${page.slug}.tsx`)}
      >
        <Icon name="edit" size={14} />
        Edit this page on GitHub
      </a>
    </footer>
  )
}
