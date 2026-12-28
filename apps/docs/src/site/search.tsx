import { type CommandItem, CommandPalette } from '@industrieh/ui-react'
import type { JSX } from 'react'

import { CONTENT } from '../content/registry'
import { flattenPages, LIBRARIES } from '../libraries'
import { goTo } from './navigation'
import { routes } from './route'

/** The parts of a page are only found by typing: the list starts with the pages. */
const ITEMS: CommandItem[] = [
  { label: 'All the pages', group: 'Documentation', href: routes.docs },
  ...LIBRARIES.flatMap((library) => [
    { label: 'Overview', group: library.name, href: routes.library(library.slug) },
    ...flattenPages(library).map((page) => ({
      label: page.title,
      detail: page.description,
      group: library.name,
      href: routes.page(library.slug, page.slug),
    })),
  ]),
  ...LIBRARIES.flatMap((library) =>
    flattenPages(library).flatMap((page) =>
      (CONTENT[`${library.slug}/${page.slug}`]?.toc ?? []).map(({ id, title }) => {
        const href = routes.page(library.slug, page.slug, id)
        return {
          label: title,
          detail: `${library.name}, ${page.title}`,
          group: 'In a page',
          searchOnly: true,
          href,
          // To the part of the address already: the site would see no change.
          onSelect: () => {
            if (location.hash === href) setTimeout(() => goTo(document.getElementById(id)))
          },
        }
      }),
    ),
  ),
]

/** Every page, every section and every function of the API, from one field. */
export function Search(): JSX.Element {
  return <CommandPalette label="Search the docs" className="w-56" items={ITEMS} />
}
