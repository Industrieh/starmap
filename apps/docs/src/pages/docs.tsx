import { Box, List, ListRow, Tag } from '@industrieh/ui-react'
import type { JSX } from 'react'

import { CodeBlock } from '@/components/code-block'
import { C } from '@/components/docs/prose'
import { flattenPages, LIBRARIES, routes } from '@/lib/routes'
import { absolute } from '@/lib/site'
import { versionOf } from '@/lib/versions'

const RULE = `When writing code against @industrieh/starmap or
@industrieh/starmap-render, read
${absolute(routes.llmsFull)} first.
It is the complete documentation of both packages.

Two rules the API will not enforce for you:
the core never draws, and the renderer never invents world data.`

/** The map of the documentation: every page of both libraries. */
export function Docs(): JSX.Element {
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.02em]">Documentation</h1>
        <p className="max-w-[62ch] text-base text-muted">
          The model and the renderer are documented apart, because they are used apart. New here?
          Start with the <a href={routes.page('starmap', 'quickstart')}>quickstart of the model</a>.
        </p>
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2">
        {LIBRARIES.map((library) => (
          <Box
            key={library.slug}
            flush
            title={<a href={routes.library(library.slug)}>{library.name}</a>}
            aside={<Tag>v{versionOf(library.slug)}</Tag>}
          >
            <List>
              {flattenPages(library).map((page) => (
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

      <section className="flex flex-col gap-6">
        <div className="flex max-w-[62ch] flex-col gap-2">
          <h2 className="text-2xl font-semibold">Read it with an AI</h2>
          <p className="text-muted">
            These libraries are younger than most models. Give yours one of these two files, and it
            stops making up an API that does not exist.
          </p>
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Box flush title="Two files" level={3}>
            <List>
              <ListRow
                icon="file"
                title="llms.txt"
                href={routes.llms}
                detail="The map: every page of this site, in one line each. The assistant fetches what it needs next."
              />
              <ListRow
                icon="file"
                title="llms-full.txt"
                href={routes.llmsFull}
                detail="Everything in one file: both READMEs and every guide, more than 100 KB."
              />
            </List>
          </Box>
          <CodeBlock lang="md" filename="AGENTS.md" className="" code={RULE} />
        </div>
        <p className="max-w-[72ch] text-sm text-muted">
          In a chat, paste the address. Both files are written when the site is built:{' '}
          <C>llms.txt</C> from the list of pages, <C>llms-full.txt</C> from the Markdown that ships
          with each package.
        </p>
      </section>
    </div>
  )
}
