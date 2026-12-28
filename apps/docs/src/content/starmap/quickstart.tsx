import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading, Step, Steps } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { routes } from '../../site/route'
import { SectionLink } from '../../site/section-link'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'mental-model', title: 'The mental model', level: 2 },
  { id: 'build', title: 'Build your first universe', level: 2 },
  { id: 'filled-in', title: 'What the library filled in', level: 2 },
  { id: 'query', title: 'Ask it questions', level: 2 },
  { id: 'animate', title: 'Make it move', level: 2 },
  { id: 'safety-net', title: 'The safety net', level: 2 },
  { id: 'recap', title: 'What you just learned', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        In fifteen minutes you will describe a two-system universe, let the library complete and
        check it, then query it, animate it, and prove it holds together. Every output on this page
        is real — it came from running the code.
      </p>

      <Heading id="mental-model">The mental model</Heading>
      <p>
        Before any code, one idea. It explains every decision in the API, and holding it makes the
        rest obvious:
      </p>

      <blockquote>
        You describe the terrain. The library completes it, checks it, and helps you read it. It
        never invents your world, and it never draws it.
      </blockquote>

      <p>Concretely, that means three things:</p>
      <ul>
        <li>
          <strong>You write an object</strong>, in TypeScript, by hand or from a script. The library
          has no generator — a universe is a design decision, not a random draw.
        </li>
        <li>
          <strong>You get frozen terrain back.</strong> A <Code>Galaxy</Code> is what the world{' '}
          <em>is</em>, not what is happening in it. Your ship&apos;s position, a station&apos;s
          stock, who owns what — that is game state, and it lives in your own object, keyed by the
          same ids.
        </li>
        <li>
          <strong>Nothing here is about pixels.</strong> No colours, no labels, no shapes. The
          library gives you positions; how they become an image is entirely yours.
        </li>
      </ul>

      <Callout title="Why this matters right away">
        If you catch yourself wanting to store <Code>selected: true</Code> on a planet, that is the
        signal you have crossed the line. Keep a <Code>Set</Code> of selected ids next to the galaxy
        instead — it will save you every time you serialize.
      </Callout>

      <Heading id="build">Build your first universe</Heading>

      <Steps>
        <Step title="Describe one system">
          <p>
            A system needs five things: an <Code>id</Code>, a <Code>name</Code>, its position (
            <Code>x</Code>, <Code>y</Code>) in the galaxy, and a <Code>star</Code> with a{' '}
            <Code>radius</Code>. Everything else is optional.
          </p>
          <CodeBlock
            title="universe.ts"
            code={`import { createGalaxy, type GalaxyInput } from '@industrieh/starmap'

const input: GalaxyInput = {
  seed: 'quickstart',
  systems: [
    {
      id: 'sol',
      name: 'Sol',
      x: 0,
      y: 0,
      star: { class: 'G', radius: 18 },
    },
  ],
}`}
          />
          <p>
            Coordinates are in <strong>world units</strong> — whatever you decide they mean. The
            library never converts them, so pick a scale that suits your game and stay consistent.
          </p>
        </Step>

        <Step title="Give it planets, and a station">
          <p>
            Planets go in orbital order: the array position becomes <Code>planet.index</Code>. A
            planet needs a <Code>name</Code>, an <Code>orbit</Code> (distance from the star) and a{' '}
            <Code>radius</Code>. Stations orbit a planet, so they nest inside it.
          </p>
          <CodeBlock
            code={`planets: [
  { name: 'Aurelia', type: 'rocky', orbit: 90, radius: 5, period: 12 },
  {
    name: 'Vesper',
    type: 'terran',
    orbit: 150,
    radius: 6,
    angle: 30,        // where it sits at t = 0, in degrees
    period: 24,       // seconds for a full orbit
    habitable: true,
    stations: [
      { name: 'High Anchorage', type: 'trade', orbit: 14, period: 4, docks: 8 },
    ],
  },
],`}
          />
          <Callout title="orbit is always measured from the parent">
            A planet&apos;s <Code>orbit</Code> is its distance from the star. A station&apos;s{' '}
            <Code>orbit</Code> is its distance from <em>its planet</em> — which is why{' '}
            <Code>orbit: 14</Code> is a sensible number here and would be absurd for a planet.
          </Callout>
        </Step>

        <Step title="Add a second system and connect them">
          <p>
            A <strong>gate</strong> is the in-system object a ship flies to. A{' '}
            <strong>hyperlane</strong> is the galaxy-level edge that pathfinding walks. They are two
            different things, and you usually want both: the gate is what the player sees, the lane
            is what <Code>findRoute()</Code> reads.
          </p>
          <CodeBlock
            code={`// …inside Sol
gates: [{ name: 'Sol Gate', orbit: 300, angle: 45, links: ['vega'] }],

// …a second system, and the lane between them
{ id: 'vega', name: 'Vega', x: 420, y: 160, star: { class: 'A', radius: 22 } },

// …at the root of the input
lanes: [{ from: 'sol', to: 'vega' }],`}
          />
        </Step>

        <Step title="Build it">
          <p>
            <Code>createGalaxy()</Code> takes your description, fills in what it can compute, checks
            the result, and hands back a <Code>Galaxy</Code>.
          </p>
          <CodeBlock code={`const galaxy = createGalaxy(input)`} />
          <p>
            If anything is inconsistent it throws — and it reports <em>every</em> problem it found,
            not just the first. More on that <SectionLink id="safety-net">below</SectionLink>.
          </p>
        </Step>
      </Steps>

      <Heading id="filled-in">What the library filled in</Heading>
      <p>
        You never wrote an id for the star, the planets, the station, the gate or the lane. They are
        all there, derived from the parent id and the array position:
      </p>

      <CodeBlock
        code={`galaxy.systems[0].star.id                        // 'sol-star'
galaxy.systems[0].planets[0].id                  // 'sol-p0'
galaxy.systems[0].planets[1].id                  // 'sol-p1'
galaxy.systems[0].planets[1].stations[0].id      // 'sol-p1-st0'
galaxy.systems[0].gates[0].id                    // 'sol-gate0'
galaxy.lanes[0].id                               // 'lane-sol-vega'`}
      />

      <p>So are the values that follow from what you gave it:</p>

      <CodeBlock
        code={`galaxy.lanes[0].length          // 449.44 — the distance between (0,0) and (420,160)
galaxy.systems[0].outerLimit    // 300    — the reach of the outermost object, the gate
galaxy.meta.planetCount         // 2
galaxy.meta.stationCount        // 1
galaxy.meta.galaxyRadius        // 449.44
galaxy.meta.formatVersion       // 2

// And the defaults, for what you left out:
galaxy.systems[0].planets[0].angle   // 0 — "starts where the axis points"
galaxy.systems[1].star.name          // 'Vega' — falls back to the system name`}
      />

      <p>
        One rule governs all of it, and it is worth committing to memory because it predicts the
        entire API:
      </p>

      <blockquote>Compute what is derivable. Never invent a value that carries meaning.</blockquote>

      <p>
        An id, a counter, a distance, a system&apos;s edge — all of those follow from what you
        wrote, so the library fills them in. A planet&apos;s <Code>type</Code>, a system&apos;s{' '}
        <Code>faction</Code>, a field&apos;s <Code>richness</Code> do not follow from anything, so
        they stay <Code>undefined</Code>. The library will never quietly decide your world is
        &ldquo;rocky&rdquo;.
      </p>

      <Callout tone="warn" title="Derived ids can collide">
        The pattern is <Code>{`<parent>-p<rank>`}</Code>. If you give one planet the explicit id{' '}
        <Code>sol-p1</Code> and let another land on that name by position, validation catches it and
        throws. Give explicit ids to the objects your game refers to by name — they read better in
        save files anyway.
      </Callout>

      <Heading id="query">Ask it questions</Heading>
      <p>
        A <Code>Galaxy</Code> is a tree, which is excellent for serializing and awkward for lookups.
        The query helpers build the indexes a game needs constantly.
      </p>

      <p>
        <strong>Build the index once</strong> and keep it. Every call walks the whole universe, so
        doing it per frame is the one performance mistake that is easy to make here.
      </p>

      <CodeBlock
        code={`import { indexGalaxy, findRoute, systemOf, stationsOf } from '@industrieh/starmap'

const index = indexGalaxy(galaxy)   // built once, kept around
index.size                          // 8 — every object, all kinds mixed

// Each entry carries its kind, so a check narrows the type with no cast.
const entry = index.get('sol-p1-st0')
if (entry?.kind === 'station') {
  entry.obj.docks       // 8 — typed as Station here
  entry.systemId        // 'sol'
}

// Shortest path, weighted by lane length.
findRoute(galaxy, 'sol', 'vega')
// { systemIds: ['sol', 'vega'], distance: 449.44, jumps: 1 }

// Which system does this object belong to? Works for any id.
systemOf(galaxy, 'sol-p1')?.name    // 'Sol'
systemOf(index, 'sol-p1')?.name     // same answer, no rescan — prefer this

// Every station in a system, across all its planets.
stationsOf(galaxy.systems[0]).map((s) => s.name)   // ['High Anchorage']`}
      />

      <Callout title="systemOf takes the index too">
        Passing the <Code>Galaxy</Code> re-indexes the whole universe on every call. Passing the{' '}
        <Code>GalaxyIndex</Code> is a map lookup. In a render loop, always pass the index.
      </Callout>

      <Heading id="animate">Make it move</Heading>
      <p>
        Orbits are computed, never stored. You give a time <Code>t</Code> in seconds and get back
        where everything is at that instant.
      </p>

      <CodeBlock
        code={`import { systemPositions } from '@industrieh/starmap'

const at = systemPositions(galaxy.systems[0], 6)   // t = 6 seconds
at.get('sol-p0')        // { x: -90, y: 0 }  — Aurelia, half way round its 12s orbit
at.get('sol-p1-st0')    // { x: -89, y: 129.9 } — the station, carried by its planet`}
      />

      <p>
        Notice the station. Its position is <strong>relative to its planet</strong>, so it follows
        Vesper around while turning on its own four-second orbit. You never compute that yourself.
      </p>

      <p>Which makes a render loop about as simple as it can be:</p>

      <CodeBlock
        code={`let t = 0
let last = performance.now()

function frame(now: number) {
  t += (now - last) / 1000            // the time that went by, on a 60 or a 144 Hz screen
  last = now
  const at = systemPositions(system, t)

  for (const planet of system.planets) {
    const { x, y } = at.get(planet.id)!
    drawPlanet(x, y, planet.radius)   // your renderer, your rules
  }

  requestAnimationFrame(frame)
}

requestAnimationFrame(frame)`}
      />

      <Callout title="Nothing to cache">
        One call costs a single pass over the objects of one system — a few dozen. Call it every
        frame and move on; memoising it would cost more than it saves.
      </Callout>

      <p>
        A <Code>period</Code> of <Code>0</Code> means &ldquo;never moves&rdquo;, which is the
        default. A static system is not a special case — it is just a universe where nothing has a
        period.
      </p>

      <Heading id="safety-net">The safety net</Heading>
      <p>
        <Code>createGalaxy()</Code> validates what it built, so a structurally broken{' '}
        <Code>Galaxy</Code> is not a state you can reach through the front door. Try a dangling
        reference:
      </p>

      <CodeBlock
        code={`createGalaxy({
  systems: [{ id: 'sol', name: 'Sol', x: 0, y: 0, star: { radius: 18 } }],
  lanes: [{ from: 'sol', to: 'nowhere' }],
})

// GalaxyValidationError: Invalid universe (1 problem(s)):
//   • lanes[0].to: unknown system: "nowhere"`}
      />

      <p>
        The error carries <Code>issues</Code>, an array of <Code>{`{ path, message }`}</Code> —
        every problem, located precisely, and listed once. That is the point: fixing five mistakes
        should take one run, not five. It covers a description of the wrong shape too — a planet
        that is not an object, a system with no star — reported with its path like any other
        mistake, never as a <Code>TypeError</Code> from somewhere inside the library.
      </p>

      <p>
        TypeScript&apos;s guarantees do not survive <Code>JSON.parse</Code>, so there is a
        non-throwing version for data coming back from disk or from a server:
      </p>

      <CodeBlock
        code={`import { assertValidGalaxy, validateGalaxy } from '@industrieh/starmap'

const data: unknown = JSON.parse(saveFile)
const issues = validateGalaxy(data)      // never throws, whatever you pass it

if (issues.length) {
  console.error('This save is not loadable:', issues)
}

// Or the throwing form, which also tells TypeScript what it now holds:
assertValidGalaxy(data)
data.systems                             // typed as a Galaxy from here on`}
      />

      <p>
        One last check, and it is the one people forget. The library verifies that your{' '}
        <em>references</em> resolve; it does not decide whether your <em>network</em> makes sense. A
        system nobody can fly to is valid data and a broken game:
      </p>

      <CodeBlock
        code={`import { connectedComponents } from '@industrieh/starmap'

const parts = connectedComponents(galaxy)  // [['sol', 'vega']] — one group, healthy

if (parts.length > 1) {
  throw new Error(\`Stranded systems: \${parts.slice(1).flat().join(', ')}\`)
}`}
      />

      <Callout tone="warn" title="Run this once, at build time">
        Connectivity is exactly the kind of bug that survives every test and shows up in a playtest.
        Assert it where you generate or load your universe, not in the render loop.
      </Callout>

      <Heading id="recap">What you just learned</Heading>
      <p>That is the whole library, in one sitting. You now know how to:</p>

      <ul>
        <li>
          describe a universe as a typed object, and let <Code>createGalaxy()</Code> complete and
          check it;
        </li>
        <li>
          tell what is <strong>derived</strong> from what is <strong>yours to decide</strong>;
        </li>
        <li>build an index once and use it to look anything up by id, in any direction;</li>
        <li>turn a time value into positions, with stations carried by their planets;</li>
        <li>catch broken data at the door, and stranded systems before a player finds them.</li>
      </ul>

      <p>Where to go next, depending on what you are doing:</p>

      <ul>
        <li>
          <Link href={routes.page('starmap', 'data-model')}>Data model</Link> — every field of every
          object, what is required, and what gets filled in.
        </li>
        <li>
          <Link href={routes.page('starmap', 'querying')}>Querying a galaxy</Link> — the index,
          routes and neighbours in depth, with their costs.
        </li>
        <li>
          <Link href={routes.page('starmap', 'randomness')}>Deterministic randomness</Link> — if you
          want to generate universes from a seed rather than write them by hand.
        </li>
        <li>
          <Link href={routes.page('starmap', 'recipes')}>Recipes</Link> — save files, game state,
          colours, scaling up.
        </li>
      </ul>
    </>
  )
}
