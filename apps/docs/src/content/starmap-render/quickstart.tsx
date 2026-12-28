import { findRoute } from '@industrieh/starmap'
import {
  renderGalaxy,
  renderSystem,
  SYSTEM_MARGIN,
  systemViewBox,
  viewBoxAttr,
} from '@industrieh/starmap-render'
import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading, Step, Steps } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { RenderCompare, RenderPreview } from '../../site/drawing'
import { routes } from '../../site/route'
import { outlineSvg } from '../../site/svg-outline'
import type { TocEntry } from '../registry'
import { FIXTURE_SOURCE, GALAXY, SOL } from './fixture'

/**
 * Every drawing on this page, rendered at build time.
 *
 * Each names its own `idPrefix`, and is shown once. A system's default prefix
 * comes from its id, so two *different* systems never collide — but these all draw
 * the same Sol, one of them recoloured, and the same system twice on a page is
 * exactly the case where two drawings would share gradient ids (see the Framing
 * page).
 */
const FIRST = renderSystem(SOL, { t: 3, idPrefix: 'qs-first' })
const BEFORE = renderSystem(SOL, { t: 3, idPrefix: 'qs-before' })
const DEFAULT_LOOK = renderSystem(SOL, { t: 3, idPrefix: 'qs-default' })
const MOVED = renderSystem(SOL, { t: 16, idPrefix: 'qs-moved' })
const MAP = renderGalaxy(GALAXY, {
  highlight: findRoute(GALAXY, 'altair', 'lyra')?.systemIds,
  idPrefix: 'qs-map',
})
const RECOLOURED = renderSystem(SOL, {
  t: 3,
  idPrefix: 'qs-recoloured',
  theme: { background: '#0b0f0d', planets: { terran: '#7ee787', rocky: '#8b949e' } },
})

/**
 * "What came out", folded from the real output of the very call the page shows
 * — `renderSystem(galaxy.systems[0], { t: 3 })` — rather than typed next to it.
 * The planets layer is opened one level, to show the objects inside a layer.
 */
const LISTING = outlineSvg(renderSystem(SOL, { t: 3 }), (tag) =>
  tag.includes('data-layer="planets"'),
)

export const toc: readonly TocEntry[] = [
  { id: 'mental-model', title: 'The mental model', level: 2 },
  { id: 'first', title: 'Your first drawing', level: 2 },
  { id: 'inside', title: 'What came out', level: 2 },
  { id: 'move', title: 'Make it move', level: 2 },
  { id: 'galaxy', title: 'Draw the whole map', level: 2 },
  { id: 'colours', title: 'Change a colour', level: 2 },
  { id: 'recap', title: 'What you just learned', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        Ten minutes from a galaxy to a picture that moves. Every string and number on this page is
        real — it came from running the code.
      </p>

      <Heading id="mental-model">The mental model</Heading>
      <p>One idea, and it explains every decision in this package:</p>

      <blockquote>
        It is a function from data to a string. It draws one frame, for one moment, and hands it
        back. What happens to that string is entirely yours.
      </blockquote>

      <p>Three consequences worth having in mind before you start:</p>

      <ul>
        <li>
          <strong>No components.</strong> A component would pick a framework for you. A string goes
          in a file, a page, a <Code>data:</Code> URI, a server response, a worker message.
        </li>
        <li>
          <strong>No interaction.</strong> Pan, zoom, hover, selection and the clock are application
          state. The package gives you the hooks —{' '}
          <Link href={routes.page('starmap-render', 'interactivity')}>
            <Code>data-id</Code>, <Code>data-kind</Code>, <Code>data-layer</Code>
          </Link>{' '}
          — and stays out of the way.
        </li>
        <li>
          <strong>Same input, same bytes.</strong> No clock, no unseeded randomness. Which means you
          can cache it, diff it, or snapshot-test it.
        </li>
      </ul>

      <Heading id="first">Your first drawing</Heading>

      <Steps>
        <Step title="Build a universe">
          <p>
            The renderer draws what the core produces, so everything starts with a{' '}
            <Code>Galaxy</Code>. If this part is unfamiliar, the{' '}
            <Link href={routes.page('starmap', 'quickstart')}>core Quickstart</Link> covers it.
          </p>
          {/* FIXTURE_SOURCE rather than a literal: this is the universe every
              drawing below is actually made from, so the two cannot drift. */}
          <CodeBlock title="universe.ts" code={FIXTURE_SOURCE} />
        </Step>

        <Step title="Draw one system">
          <p>One call. It returns a complete, standalone SVG document.</p>
          <CodeBlock
            code={`import { renderSystem } from '@industrieh/starmap-render'

const svg = renderSystem(galaxy.systems[0], { t: 3 })`}
          />
          <RenderPreview
            svg={FIRST}
            alt="The Sol system at t = 3: a yellow star, two planets on their orbits, an asteroid belt, a cluster and a gate."
            height="lg"
            caption="That string, rendered. Every drawing on this page was produced by the call above it while the page was being built — none of them is a screenshot."
          />
        </Step>

        <Step title="Put it somewhere">
          <p>
            Because it is a string, there is no single right answer — pick whichever fits where you
            are:
          </p>
          <CodeBlock
            code={`// A file
await Bun.write('sol.svg', svg)

// A page
container.innerHTML = svg

// An <img>, with no parsing at all
img.src = \`data:image/svg+xml,\${encodeURIComponent(svg)}\`

// A server response
return new Response(svg, { headers: { 'content-type': 'image/svg+xml' } })`}
          />
          <Callout title="Give it a size, or let it fill its box">
            By default the drawing carries no <Code>width</Code> or <Code>height</Code>, so it fills
            whatever container it is put in. Pass them when you need a fixed size —{' '}
            <Code>{`renderSystem(system, { width: 700, height: 700 })`}</Code>.
          </Callout>
        </Step>
      </Steps>

      <Heading id="inside">What came out</Heading>
      <p>
        Open the string and it is readable. Here it is, with the content of each layer folded away —
        the real output of the call above, not a retyped copy:
      </p>

      <CodeBlock language="html" copy={false} code={LISTING} />

      <p>Three things in there are worth noticing right away.</p>

      <p>
        <strong>
          The <Code>viewBox</Code> is in world units, not pixels.
        </strong>{' '}
        Sol&apos;s <Code>outerLimit</Code> is <Code>{SOL.outerLimit}</Code>, and the default margin
        adds {Math.round(SYSTEM_MARGIN * 100)}% — hence{' '}
        <Code>{viewBoxAttr(systemViewBox(SOL))}</Code>. Nothing in this package is ever converted to
        pixels, which is exactly why the same string works as a 32-pixel thumbnail and as a
        full-screen map.
      </p>

      <p>
        <strong>Every layer and every object is labelled.</strong> <Code>data-layer</Code> on the
        groups, <Code>data-kind</Code> and <Code>data-id</Code> on the objects. That is the entire
        interaction API — one <Code>querySelector</Code> and you have your planet.
      </p>

      <p>
        <strong>Empty layers do not exist.</strong> A system with no asteroid fields produces no{' '}
        <Code>fields</Code> group at all, rather than an empty one. Sol has something in every
        layer, so all of them are above; Rigel, which has nothing but its star, comes out as the
        gradients, the background, the backdrop and the star — and nothing else.
      </p>

      <Heading id="move">Make it move</Heading>
      <p>
        <Code>t</Code> is simulation time in seconds, and it is the only thing that changes between
        frames. Nothing is stored — render at <Code>t</Code>, render again at <Code>t + dt</Code>,
        and the planets have moved.
      </p>

      <CodeBlock
        title="animate.ts"
        code={`import { renderSystemContent, systemViewBox, viewBoxAttr } from '@industrieh/starmap-render'

// The framing does not change, so compute it once.
const box = viewBoxAttr(systemViewBox(system))
let t = 0
let last = performance.now()

function frame(now: number) {
  t += (now - last) / 1000   // the time that went by, on a 60 or a 144 Hz screen
  last = now
  // Only the layers — the application owns the <svg> element.
  container.innerHTML = \`<svg viewBox="\${box}">\${renderSystemContent(system, { t })}</svg>\`
  requestAnimationFrame(frame)
}

requestAnimationFrame(frame)`}
      />

      <RenderCompare
        left={{
          svg: BEFORE,
          alt: 'The Sol system at t = 3.',
          label: <>The same system at t = 3.</>,
        }}
        right={{
          svg: MOVED,
          alt: 'The Sol system at t = 16: the planets and the station have moved along their orbits.',
          label: (
            <>
              And at t = 16 — Aurelia has come round, Vesper has moved on, and its station went with
              it.
            </>
          ),
        }}
      />

      <Callout title="Content, or document?">
        <Code>renderSystem()</Code> gives you a whole <Code>&lt;svg&gt;</Code> — right for a file or
        an <Code>&lt;img&gt;</Code>. <Code>renderSystemContent()</Code> gives you the layers alone,
        so <em>you</em> own the root element and its <Code>viewBox</Code> — which is what pan and
        zoom need. Same drawing, two wrappings.
      </Callout>

      <Callout tone="warn" title="Rebuilding a string every frame is not free">
        It is fine for one system at sixty frames a second, and it is not fine for a dozen. If you
        get there, redraw only what moves — the <Code>layers</Code> option draws just{' '}
        <Code>routes</Code> and <Code>planets</Code>, the only two that depend on <Code>t</Code> —
        or keep the SVG in the DOM and move the groups by their <Code>data-id</Code>.{' '}
        <Link href={routes.page('starmap-render', 'interactivity', 'perf')}>
          Making it interactive
        </Link>{' '}
        shows both.
      </Callout>

      <Heading id="galaxy">Draw the whole map</Heading>
      <p>
        The other renderer. Systems become dots, hyperlanes become the network between them, and{' '}
        <strong>nothing moves</strong> — at galaxy scale a planet is smaller than a rounding error,
        so this drawing takes no <Code>t</Code> at all.
      </p>

      <CodeBlock
        code={`import { findRoute } from '@industrieh/starmap'
import { renderGalaxy } from '@industrieh/starmap-render'

const route = findRoute(galaxy, 'altair', 'lyra')

const map = renderGalaxy(galaxy, {
  highlight: route?.systemIds,   // exactly what findRoute returns
})`}
      />

      <RenderPreview
        svg={MAP}
        alt="The galaxy map with the route from Altair to Lyra highlighted: Altair, Sol, Rigel and Lyra are ringed in the highlight colour, Vega is not."
        height="lg"
        caption={
          <>
            The route from Altair to Lyra, brought forward. Every system carries a ring: dashed and
            in its faction&apos;s colour normally, solid and in the highlight colour when it is on
            the path. Vega is the only one here that is not.
          </>
        }
      />

      <p>
        <Code>highlight</Code> takes an ordered list of system ids. Every listed system is brought
        forward, and so is every lane between two <em>consecutive</em> entries — which is why the
        order matters: <Code>[&apos;a&apos;, &apos;b&apos;]</Code> lights the lane between them,{' '}
        <Code>[&apos;a&apos;, &apos;z&apos;]</Code> lights nothing if they are not neighbours.
      </p>

      <Heading id="colours">Change a colour</Heading>
      <p>
        The theme is a parameter, and it is <strong>merged</strong> over the default one. Changing
        one colour does not mean restating the other twenty.
      </p>

      <CodeBlock
        code={`const svg = renderSystem(system, {
  t: 3,
  theme: { background: '#0b0f0d', planets: { terran: '#7ee787', rocky: '#8b949e' } },
})

// background  → '#0b0f0d'   your value
// terran      → '#7ee787'   your value
// rocky       → '#8b949e'   your value
// gas         → '#d8a06a'   still the default — tables merge key by key`}
      />

      <RenderCompare
        left={{
          svg: DEFAULT_LOOK,
          alt: 'The Sol system in the default theme.',
          label: <>The default theme.</>,
        }}
        right={{
          svg: RECOLOURED,
          alt: 'The Sol system recoloured: a near-black green background, a green terran planet and a grey rocky one.',
          label: (
            <>
              Three values changed — the background, and two planet colours. Everything else,
              including the star and the orbits, is still the default.
            </>
          ),
        }}
      />

      <Callout title="Every table has a default entry">
        The core&apos;s vocabularies are open unions: a project can invent{' '}
        <Code>type: &apos;shattered&apos;</Code> and the model accepts it. A colour table therefore
        cannot be exhaustive, and every one of them carries a <Code>default</Code> used for any key
        it does not list. That is why a drawing is never missing a colour.
      </Callout>

      <Heading id="recap">What you just learned</Heading>
      <ul>
        <li>
          <Code>renderSystem()</Code> and <Code>renderGalaxy()</Code> return complete SVG documents;
        </li>
        <li>
          the <Code>…Content()</Code> pair returns the layers alone, for when you own the root
          element;
        </li>
        <li>
          <Code>t</Code> is the only thing that changes between frames, and nothing is stored;
        </li>
        <li>
          <Code>data-layer</Code>, <Code>data-kind</Code> and <Code>data-id</Code> are how an
          application finds anything;
        </li>
        <li>the theme merges over the default, table by table, key by key.</li>
      </ul>

      <p>Where to go next:</p>
      <ul>
        <li>
          <Link href={routes.page('starmap-render', 'drawing')}>Drawing</Link> — the layers, and how
          each object is constructed.
        </li>
        <li>
          <Link href={routes.page('starmap-render', 'theming')}>Theming</Link> — every colour, with
          its default.
        </li>
        <li>
          <Link href={routes.page('starmap-render', 'interactivity')}>Making it interactive</Link> —
          click, hover, pan and zoom.
        </li>
      </ul>
    </>
  )
}
