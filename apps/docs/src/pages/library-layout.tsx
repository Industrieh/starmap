import { SideNav } from '@industrieh/ui-react'
import type { JSX, ReactNode } from 'react'

import type { Library } from '../libraries'
import { routes } from '../site/route'

/** The id of a page in the menu is its address. */
const item = (href: string, label: string) => ({ id: href, href, label })

/**
 * The pages of a library, next to the one being read. `SideNav` is a column on a
 * computer, and a box to open above the text on a phone.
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
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[208px_minmax(0,1fr)] md:gap-10">
      <div>
        {/* On a computer, it scrolls on its own when it is longer than the window. */}
        <div className="md:sticky md:top-0 md:-mr-3 md:max-h-screen md:overflow-y-auto md:py-1 md:pr-3 md:pb-6 md:[scrollbar-width:thin]">
          <SideNav
            label={`Documentation of ${library.name}`}
            value={path}
            groups={[
              { items: [item(routes.library(library.slug), 'Overview')] },
              ...library.groups.map(({ title, pages }) => ({
                title,
                items: pages.map((page) => item(routes.page(library.slug, page.slug), page.title)),
              })),
            ]}
          />
        </div>
      </div>
      {children}
    </div>
  )
}
