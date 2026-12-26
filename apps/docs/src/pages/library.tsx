import { Box, List, ListRow, Tag } from '@industrieh/ui-react'
import type { JSX } from 'react'

import type { Library } from '../libraries'
import { PackageManagerTabs } from '../site/install'
import { routes } from '../site/route'
import { versionOf } from '../site/versions'
import { LibraryLayout } from './library-layout'

/** The first page of a library: what it is, how to install it, and its pages. */
export function LibraryOverview({ library }: { library: Library }): JSX.Element {
  return (
    <LibraryLayout library={library} path={routes.library(library.slug)}>
      <div className="flex min-w-0 flex-col gap-10 xl:max-w-[784px]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.02em]">
              {library.name}
            </h1>
            <Tag>v{versionOf(library.slug)}</Tag>
          </div>
          <p className="text-base text-muted">{library.tagline}</p>
          <PackageManagerTabs className="" packageName={library.packageName} />
        </div>
        {library.groups.map((group) => (
          <Box key={group.title} title={group.title} flush>
            <List>
              {group.pages.map((page) => (
                <ListRow
                  key={page.slug}
                  title={page.title}
                  href={routes.page(library.slug, page.slug)}
                  detail={page.description}
                />
              ))}
            </List>
          </Box>
        ))}
      </div>
    </LibraryLayout>
  )
}
