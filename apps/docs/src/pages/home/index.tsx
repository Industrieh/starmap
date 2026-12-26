import { createGalaxy } from '@industrieh/starmap'
import { DEFAULT_THEME, renderGalaxy } from '@industrieh/starmap-render'
import { Box, Button, Stats, Tag } from '@industrieh/ui-react'
import type { JSX, ReactNode } from 'react'

import { CodeBlock } from '@/components/code-block'
import { PackageManagerTabs } from '@/components/docs/package-manager-tabs'
import { C } from '@/components/docs/prose'
import { Drawing } from '@/components/docs/render-preview'
import { PAGES } from '@/lib/pages'
import { LIBRARIES, routes } from '@/lib/routes'
import { versionOf } from '@/lib/versions'

import { Orbits } from './orbits'
import { RoutePlanner } from './route-planner'

/**
 * The first page: what the libraries do, shown rather than told. Every drawing
 * is the renderer's real output, drawn again in the browser at each choice.
 */
export function Home(): JSX.Element {
  return (
    <div className="flex flex-col gap-20 pt-4 pb-8">
      <Hero />
      <Stats
        label="The libraries in numbers"
        items={[
          // The soft hyphen says where to cut the word, on a phone.
          { label: 'Depen\u00ADdencies', value: 0, icon: 'check' },
          { label: 'Libraries', value: LIBRARIES.length, icon: 'overview', href: '#libraries' },
          {
            label: 'Doc pages',
            value: PAGES.filter((page) => page.doc).length,
            icon: 'file',
            href: routes.docs,
          },
        ]}
      />
      <Sample />
      <section className="flex flex-col gap-6">
        <Heading title="Every orbit, at any moment">
          Give the renderer a time, and it places every planet, moon and station where its period
          says it should be. There is no clock inside: your loop owns time, so it can pause, go back
          or run faster than real life.
        </Heading>
        <Orbits />
      </section>
      <Libraries />
    </div>
  )
}

function Hero() {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex min-w-0 flex-col gap-6">
        <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.02em] text-balance md:text-[56px] md:leading-[60px]">
          A star universe you can query.
        </h1>
        <p className="max-w-[46ch] text-base text-muted">
          Describe your systems as a typed object. Get back indexes, routes and orbits over time,
          then draw the whole thing as SVG. For JavaScript and TypeScript games.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" href={routes.page('starmap', 'quickstart')}>
            Get started
          </Button>
          <Button href={routes.docs}>Browse the documentation</Button>
        </div>
        <div className="flex flex-col gap-2">
          <PackageManagerTabs
            className=""
            packageName={LIBRARIES.map((library) => library.packageName).join(' ')}
          />
          <p className="text-sm text-muted">In beta. Any runtime, no DOM, no framework.</p>
        </div>
      </div>
      <RoutePlanner />
    </section>
  )
}

/** A real call against the real API: the code, then what that very code draws. */
const SAMPLE = `import { createGalaxy, findRoute } from '@industrieh/starmap'
import { renderGalaxy } from '@industrieh/starmap-render'

const galaxy = createGalaxy({
  systems: [
    { id: 'sol', name: 'Sol', x: 0, y: 0, star: { class: 'G', radius: 18 } },
    { id: 'vega', name: 'Vega', x: 240, y: 180, star: { class: 'A', radius: 22 } },
  ],
  lanes: [{ from: 'sol', to: 'vega' }],
})

findRoute(galaxy, 'sol', 'vega')
// { systemIds: ['sol', 'vega'], distance: 300, jumps: 1 }

renderGalaxy(galaxy)
// '<svg …>', a string and nothing else`

const SAMPLE_SVG = renderGalaxy(
  createGalaxy({
    systems: [
      { id: 'sol', name: 'Sol', x: 0, y: 0, star: { class: 'G', radius: 18 } },
      { id: 'vega', name: 'Vega', x: 240, y: 180, star: { class: 'A', radius: 22 } },
    ],
    lanes: [{ from: 'sol', to: 'vega' }],
  }),
  { idPrefix: 'home-sample' },
)

function Sample() {
  return (
    <section className="flex flex-col gap-6">
      <Heading title="Write an object, get a universe">
        Write what you know. The library fills in the ids, the distances and the counts, then checks
        everything and lists every problem at once.
      </Heading>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <CodeBlock code={SAMPLE} filename="galaxy.ts" className="" />
        {/* Next to a longer code, the night goes on below the drawing. */}
        <Box flush title="What it draws" level={3} style={{ background: DEFAULT_THEME.background }}>
          <Drawing svg={SAMPLE_SVG} alt="Two star systems, Sol and Vega, joined by a hyperlane." />
        </Box>
      </div>
    </section>
  )
}

const ROLES: Record<string, ReactNode> = {
  starmap: (
    <>
      The model. It describes a universe, checks it and answers questions about it. Take it alone if
      you draw your own maps.
    </>
  ),
  'starmap-render': (
    <>
      The drawing. It turns a universe into an SVG string, for a file, a page or an <C>{'<img>'}</C>
      . Colors come from your theme, never from the model.
    </>
  ),
}

function Libraries() {
  return (
    <section id="libraries" className="flex scroll-mt-6 flex-col gap-6">
      <Heading title="Two libraries, or only one">
        They ship apart on purpose: one holds the data, the other decides how it looks.
      </Heading>
      <div className="grid gap-4 md:grid-cols-2">
        {LIBRARIES.map((library) => (
          <Box
            key={library.slug}
            title={library.packageName}
            level={3}
            aside={<Tag>v{versionOf(library.slug)}</Tag>}
          >
            <div className="flex h-full flex-col items-start gap-4">
              <p className="text-muted">{ROLES[library.slug]}</p>
              <Button href={routes.library(library.slug)} icon="arrow-right">
                Read about {library.name}
              </Button>
            </div>
          </Box>
        ))}
      </div>
    </section>
  )
}

/** A title and a sentence above a part of the page. */
function Heading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex max-w-[62ch] flex-col gap-2">
      <h2 className="text-2xl font-semibold text-balance">{title}</h2>
      <p className="text-muted">{children}</p>
    </div>
  )
}
