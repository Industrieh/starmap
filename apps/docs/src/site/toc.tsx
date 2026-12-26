import { Accordion, Box } from '@industrieh/ui-react'
import { type JSX, useEffect, useState } from 'react'

import type { TocEntry } from '../content/registry'
import { SectionLink } from './prose'

/**
 * "On this page". A column on the right of a wide screen, and a row to open
 * above the text everywhere else.
 */
export function TableOfContents({ entries }: { entries: readonly TocEntry[] }): JSX.Element {
  const current = useCurrentSection(entries)
  return (
    <nav aria-label="On this page" className="text-sm">
      <p className="font-medium">On this page</p>
      <Links entries={entries} current={current} />
    </nav>
  )
}

export function FoldedTableOfContents({ entries }: { entries: readonly TocEntry[] }): JSX.Element {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <Box flush>
      <Accordion
        value={open}
        onChange={setOpen}
        items={[
          {
            id: 'toc',
            title: 'On this page',
            content: (
              <nav aria-label="On this page">
                {/* Closed once the reader has left for a section. */}
                <Links entries={entries} onFollow={() => setOpen(null)} />
              </nav>
            ),
          },
        ]}
      />
    </Box>
  )
}

function Links({
  entries,
  current,
  onFollow,
}: {
  entries: readonly TocEntry[]
  current?: string | null
  onFollow?: () => void
}) {
  return (
    <ul className="mt-2 list-none border-l border-line pl-0">
      {entries.map((entry) => (
        <li key={entry.id}>
          <SectionLink
            id={entry.id}
            onFollow={onFollow}
            aria-current={entry.id === current ? 'location' : undefined}
            className={`-ml-px block border-l border-transparent py-1 leading-snug text-muted [overflow-wrap:anywhere] hover:text-ink aria-[current]:border-accent aria-[current]:font-medium aria-[current]:text-ink ${
              entry.depth === 3 ? 'pl-7' : 'pl-3.5'
            }`}
          >
            {entry.title}
          </SectionLink>
        </li>
      ))}
    </ul>
  )
}

/**
 * The section being read: the last one whose title went past the top of the
 * window. An `IntersectionObserver` rather than a scroll listener: it only runs
 * when a title crosses that line.
 */
function useCurrentSection(entries: readonly TocEntry[]): string | null {
  const [current, setCurrent] = useState<string | null>(null)

  useEffect(() => {
    const titles = entries
      .map(({ id }) => document.getElementById(id))
      .filter((element) => element !== null)
    const update = () => {
      const line = innerHeight * 0.25
      const passed = titles.filter((title) => title.getBoundingClientRect().top <= line)
      setCurrent(passed.at(-1)?.id ?? null)
    }
    // No limit above: a title that jumps from under the line to over the window crosses it too.
    const observer = new IntersectionObserver(update, { rootMargin: '1000000px 0px -75% 0px' })
    for (const title of titles) observer.observe(title)
    return () => observer.disconnect()
  }, [entries])

  return current
}
