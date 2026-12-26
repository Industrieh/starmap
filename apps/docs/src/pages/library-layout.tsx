import { Select, SideNav } from '@industrieh/ui-react'
import type { JSX, ReactNode } from 'react'

import type { Library } from '../libraries'
import { routes } from '../site/route'

/** The id of a page in the two menus is its address. */
const item = (href: string, label: string) => ({ id: href, href, label })

/**
 * The pages of a library, next to the one being read. A menu on a computer, a
 * list to open on a phone: both read the same groups, so a page cannot be in one
 * and not in the other.
 */
export function LibraryLayout({
  library,
  path,
  children,
}: {
  library: Library
  /** The page being read. */
  path: string
  children: ReactNode
}): JSX.Element {
  const groups = [
    { items: [item(routes.library(library.slug), 'Overview')] },
    ...library.groups.map((group) => ({
      title: group.title,
      items: group.pages.map((page) => item(routes.page(library.slug, page.slug), page.title)),
    })),
  ]
  return (
    <div className="grid gap-6 md:grid-cols-[208px_minmax(0,1fr)] md:gap-10">
      <div className="md:hidden">
        <Select
          label="Page"
          value={path}
          onChange={(page) => {
            location.hash = page
          }}
          options={groups.flatMap(({ items }) =>
            items.map(({ id, label }) => ({ value: id, label })),
          )}
        />
      </div>
      <div className="max-md:hidden">
        {/* It scrolls on its own when it is longer than the window. */}
        <div className="sticky top-0 -mr-3 max-h-screen overflow-y-auto py-1 pr-3 pb-6 [scrollbar-width:thin]">
          <SideNav label={`Documentation of ${library.name}`} value={path} groups={groups} />
        </div>
      </div>
      {children}
    </div>
  )
}
