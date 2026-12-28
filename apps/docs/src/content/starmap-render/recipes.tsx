import { findRoute } from '@industrieh/starmap'
import { renderGalaxy, renderSystem } from '@industrieh/starmap-render'
import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { RenderCompare, RenderPreview } from '../../site/drawing'
import { routes } from '../../site/route'
import type { TocEntry } from '../registry'
import { GALAXY, SOL } from './fixture'

// The snippet's own call, title included — so the drawing below it is that code.
const ROUTE = findRoute(GALAXY, 'altair', 'lyra')
const ROUTED = renderGalaxy(GALAXY, {
  idPrefix: 're-routed',
  highlight: ROUTE?.systemIds,
  title: ROUTE ? `${ROUTE.jumps} jumps, ${Math.round(ROUTE.distance)} units` : 'No route',
})
const FULL = renderSystem(SOL, { t: 4, idPrefix: 're-full' })
const THUMB = renderSystem(SOL, {
  t: 4,
  idPrefix: 're-thumb',
  labels: false,
  backdrop: 0,
  margin: 0.1,
})

export const toc: readonly TocEntry[] = [
  { id: 'files', title: 'Export a set of files', level: 2 },
  { id: 'server', title: 'Render on a server', level: 2 },
  { id: 'react', title: 'Use it in React', level: 2 },
  { id: 'overlay', title: 'Draw your own overlay', level: 2 },
  { id: 'route', title: 'Show a route on the map', level: 2 },
  { id: 'thumbnails', title: 'Thumbnails', level: 2 },
  { id: 'testing', title: 'Test a drawing', level: 2 },
  { id: 'looking', title: 'Actually look at it', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        Task-by-task answers. Everything here is a consequence of the same fact — the output is a
        string, so it goes wherever a string goes.
      </p>

      <Heading id="files">Export a set of files</Heading>
      <p>
        The whole universe as browsable assets: one file per system, one for the map. No browser
        involved.
      </p>

      <CodeBlock
        title="export.ts"
        code={`import { indexSystems } from '@industrieh/starmap'
import { renderGalaxy, renderSystem } from '@industrieh/starmap-render'

const systems = indexSystems(galaxy)

await Bun.write('out/galaxy.svg', renderGalaxy(galaxy, { title: 'The known galaxy' }))

for (const system of galaxy.systems) {
  await Bun.write(
    \`out/\${system.id}.svg\`,
    renderSystem(system, {
      title: system.name,
      systems,               // so gate labels name where they lead
    }),
  )
}`}
      />

      <Heading id="server">Render on a server</Heading>
      <p>
        The client ships no renderer at all — it receives an image. Because the output is
        deterministic, it caches like a static asset.
      </p>

      <CodeBlock
        code={`Bun.serve({
  routes: {
    // A parameter runs to the next slash: written \`:id.svg\`, it would be one
    // parameter named "id.svg". Take the whole segment, then the extension off.
    '/system/:id': (request) => {
      const system = systems.get(request.params.id.replace(/\\.svg$/, ''))
      if (!system) return new Response('Not found', { status: 404 })

      return new Response(renderSystem(system, { title: system.name }), {
        headers: {
          'content-type': 'image/svg+xml',
          // Same input, same bytes — so this is safe.
          'cache-control': 'public, max-age=3600',
        },
      })
    },
  },
})`}
      />

      <Callout title="A moving drawing is still cacheable">
        Round <Code>t</Code> to the granularity you actually need — <Code>Math.floor(t)</Code> gives
        you one distinct image per second, and a whole minute of animation is sixty cache entries.
      </Callout>

      <Heading id="react">Use it in React</Heading>
      <p>
        There is no component to import, and that is the point. Two ways in, depending on whether
        you need to click things.
      </p>

      <CodeBlock
        code={`import { useMemo } from 'react'
import { renderSystem } from '@industrieh/starmap-render'

// Interactive: the SVG becomes part of the DOM, so data-id is reachable. The markup
// is replaced whenever t changes, so listen for pointerdown on the wrapper — a
// click needs the press and the release on one element, and a new frame between
// them has replaced it.
function SystemView({ system, t }: { system: StarSystem; t: number }) {
  const svg = useMemo(() => renderSystem(system, { t }), [system, t])
  return <div className="h-full" dangerouslySetInnerHTML={{ __html: svg }} />
}

// Static: cheaper, isolated from your CSS, and nothing inside is clickable.
function SystemThumb({ system }: { system: StarSystem }) {
  const src = useMemo(
    () => \`data:image/svg+xml,\${encodeURIComponent(renderSystem(system, { backdrop: 0 }))}\`,
    [system],
  )
  return <img src={src} alt={system.name} width={96} height={96} />
}`}
      />

      <Callout title="dangerouslySetInnerHTML is fine here">
        The name is about untrusted HTML. Every name in the galaxy goes through XML escaping before
        it reaches the string, so a system called <Code>&lt;script&gt;</Code> comes out as text. The
        danger the prop warns about is the one the package already removed.
      </Callout>

      <Heading id="overlay">Draw your own overlay</Heading>
      <p>
        Ships, range circles, a selection ring — anything the model does not know about. The string
        primitives are exported for this, and your overlay goes last so it is drawn on top.
      </p>

      <CodeBlock
        code={`import {
  el, group, text, renderSystemContent, systemScale, systemViewBox, viewBoxAttr,
} from '@industrieh/starmap-render'

function draw(system: StarSystem, t: number, ships: Ship[]) {
  const view = systemViewBox(system)
  const { u, font } = systemScale(view)     // the drawing's own units

  const fleet = group(
    { 'data-layer': 'fleet' },              // your own layer name
    ships.map((ship) =>
      group({ 'data-kind': 'ship', 'data-id': ship.id }, [
        el('circle', { cx: ship.x, cy: ship.y, r: u, fill: '#fff' }),
        text(ship.name, { x: ship.x + u * 2, y: ship.y, 'font-size': font * 0.8, fill: '#fff' }),
      ]),
    ),
  )

  return \`<svg viewBox="\${viewBoxAttr(view)}">\` +
    renderSystemContent(system, { t }) +
    fleet +
    '</svg>'
}`}
      />

      <ul>
        <li>
          <Code>el()</Code> formats numbers to two decimals and escapes attributes, so your overlay
          gets the same treatment as the package&apos;s own output — take it from{' '}
          <Link href={routes.page('starmap-render', 'api', 'svgPrimitives')}>
            <Code>svgPrimitives(view)</Code>
          </Link>{' '}
          when your system is only a few units across, where two are not enough;
        </li>
        <li>
          <Code>group()</Code> drops empty parts — no ships means no <Code>fleet</Code> layer at
          all;
        </li>
        <li>
          <Code>text()</Code> escapes its content, which matters the moment a ship is named{' '}
          <Code>Ohm &amp; Sons</Code>;
        </li>
        <li>
          <Code>systemScale()</Code> returns the units the drawing itself is sized in, so a ship
          drawn in <Code>u</Code> stays in proportion in a system of any size.
        </li>
      </ul>

      <Callout title="Match the theme">
        <Code>resolveTheme()</Code> and <Code>pickColor()</Code> are exported too. Colour your
        overlay from the same table and it stays consistent when someone switches to a light theme.
      </Callout>

      <Heading id="route">Show a route on the map</Heading>
      <p>
        The core returns exactly what the renderer expects, which is not a coincidence — it is why{' '}
        <Code>Route.systemIds</Code> is an ordered array.
      </p>

      <CodeBlock
        code={`import { findRoute } from '@industrieh/starmap'
import { renderGalaxy } from '@industrieh/starmap-render'

const route = findRoute(galaxy, 'altair', 'lyra')

const map = renderGalaxy(galaxy, {
  highlight: route?.systemIds,
  title: route ? \`\${route.jumps} jumps, \${Math.round(route.distance)} units\` : 'No route',
})`}
      />

      <RenderPreview
        svg={ROUTED}
        alt="The galaxy map with the route from Altair to Lyra highlighted."
        height="md"
        caption="Altair → Sol → Rigel → Lyra. The three lanes of the path are brought forward; the two that are not on it stay dim."
      />

      <p>
        Order matters: consecutive entries light the lane between them. Passing an unordered set of
        ids highlights the systems and none of the lanes.
      </p>

      <Heading id="thumbnails">Thumbnails</Heading>
      <p>
        The same drawing at 64 pixels. Two things can no longer be made out at that size, so turn
        them off:
      </p>

      <CodeBlock
        code={`renderSystem(system, {
  width: 64,
  height: 64,
  labels: false,    // a pixel high at this size
  backdrop: 0,      // a few hundred circles nobody will see, and four fifths of the string
  margin: 0.1,      // crop closer — a thumbnail wants the subject, not the void
})`}
      />

      <RenderCompare
        left={{
          svg: FULL,
          alt: 'The Sol system, fully drawn.',
          label: <>The full drawing.</>,
        }}
        right={{
          svg: THUMB,
          alt: 'The Sol system with thumbnail settings: no labels, no backdrop, cropped close.',
          label: (
            <>
              The thumbnail settings. Note that nothing shrank — the objects keep their real sizes;
              what changed is what is drawn and how tightly it is framed.
            </>
          ),
        }}
      />

      <p>
        Everything else scales on its own, because sizes inside the drawing are fractions of the
        view rather than pixels. See{' '}
        <Link href={routes.page('starmap-render', 'drawing', 'scale')}>Two kinds of size</Link>.
      </p>

      <Heading id="testing">Test a drawing</Heading>
      <p>
        Assert on <strong>what must be true</strong>, never on the markup. A test that pins a stroke
        width fails the next time someone tunes it, and tells you nothing.
      </p>

      <CodeBlock
        code={`// Good — survives any visual change that keeps the meaning.
expect(svg).toContain('data-kind="planet" data-id="earth"')
expect(svg.match(/data-kind="planet"/g)).toHaveLength(3)
expect(svg).not.toContain('data-layer="backdrop"')   // when backdrop: 0

// Bad — breaks on the next tweak, for no benefit.
expect(svg).toContain('<circle r="6" fill="#4fae6a" stroke-width="0.87"/>')`}
      />

      <p>
        Because the output is deterministic, a snapshot test is also viable —{' '}
        <Code>expect(renderSystem(sol, {'{ t: 3 }'})).toMatchSnapshot()</Code>. It will fail on
        every visual change, which is either exactly what you want or exactly what you do not.
      </p>

      <Callout tone="warn" title="Cover the degenerate cases">
        The core makes most fields optional, so the renderer meets them constantly. A system with no
        planets, a planet with no <Code>type</Code>, an empty galaxy, a non-square{' '}
        <Code>width</Code>/<Code>height</Code>. That last one is what catches a background that does
        not cover the letterboxed bands.
      </Callout>

      <Heading id="looking">Actually look at it</Heading>
      <p>
        Tests do not tell you whether a drawing looks right. This is the shortest path from a change
        to a picture:
      </p>

      <CodeBlock
        language="shell"
        code={`bun -e '
  import { renderSystem } from "@industrieh/starmap-render"
  import { galaxy } from "./universe"
  await Bun.write("/tmp/sol.svg", renderSystem(galaxy.systems[0], { t: 3, width: 700, height: 700 }))
' && open /tmp/sol.svg`}
      />

      <p>Worth a look every time you change something visual:</p>

      <ul>
        <li>a large system and a small one — the two ends of the scale problem;</li>
        <li>a system with no planets, a galaxy with a single system;</li>
        <li>the drawing at 64 pixels;</li>
        <li>
          a non-square <Code>width</Code>/<Code>height</Code> — the letterboxing case.
        </li>
      </ul>
    </>
  )
}
