import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { routes } from '../../site/route'
import { SectionLink } from '../../site/section-link'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'problem', title: 'Why indexes exist', level: 2 },
  { id: 'index', title: 'The global index', level: 2 },
  { id: 'narrowing', title: 'Narrowing an entry', level: 3 },
  { id: 'system-of', title: 'Finding the owner', level: 2 },
  { id: 'neighbours', title: 'Neighbours and lanes', level: 2 },
  { id: 'network', title: 'The network index', level: 3 },
  { id: 'routes', title: 'Pathfinding', level: 2 },
  { id: 'cost', title: 'Length is a cost', level: 3 },
  { id: 'connectivity', title: 'Connectivity', level: 2 },
  { id: 'costs', title: 'What each call costs', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        A galaxy is a tree of nested objects — excellent for saving to disk, awkward for the
        questions a game asks sixty times a second. These helpers build the lookups you need.
      </p>

      <Heading id="problem">Why indexes exist</Heading>
      <p>
        Suppose a player clicks a station and you hold its id. Finding it in the raw structure means
        walking every system, every planet, every station until it turns up. Doing that once is
        fine. Doing it per click is fine. Doing it per frame is not.
      </p>

      <p>So the rule for this entire page is one line:</p>

      <blockquote>
        Build an index once, right after createGalaxy(), and keep it for the session.
      </blockquote>

      <p>
        A galaxy is frozen terrain — it never changes after it is built — so an index of it never
        goes stale. There is no invalidation to think about.
      </p>

      <Heading id="index">The global index</Heading>
      <p>
        <Code>indexGalaxy()</Code> returns a <Code>ReadonlyMap</Code> from id to object, covering{' '}
        <strong>every kind at once</strong>: systems, stars, planets, stations, gates and asteroid
        fields.
      </p>

      <CodeBlock
        code={`import { indexGalaxy, indexSystems } from '@industrieh/starmap'

const index = indexGalaxy(galaxy)     // everything, keyed by id
const systems = indexSystems(galaxy)  // just systems — smaller, when that is all you need`}
      />

      <p>
        Each value is an <Code>IndexEntry</Code>: the object itself, plus the two things you cannot
        recover from an id alone.
      </p>

      <PropsTable
        label="Fields of an entry of the index"
        rows={[
          {
            name: 'kind',
            type: "'system' | 'star' | 'planet' | 'station' | 'gate' | 'field'",
            description: 'What this is. Discriminates the union, so a check narrows the type.',
          },
          { name: 'obj', type: 'the object itself', description: 'Typed according to `kind`.' },
          {
            name: 'systemId',
            type: 'string',
            description: 'Which system it belongs to — the context an id does not carry.',
          },
        ]}
      />

      <Heading level={3} id="narrowing">
        Narrowing an entry
      </Heading>
      <p>
        <Code>IndexEntry</Code> is a discriminated union, so checking <Code>kind</Code> tells
        TypeScript what <Code>obj</Code> is. No cast, no assertion.
      </p>

      <CodeBlock
        code={`const entry = index.get('sol-p1-st0')

if (entry?.kind === 'station') {
  entry.obj.docks       // ✅ typed as Station
  entry.obj.planetId    // ✅ and its parent planet
}

// A switch narrows the same way, one kind per case.
switch (entry?.kind) {
  case 'planet':  return drawPlanet(entry.obj)   // obj is Planet
  case 'station': return drawStation(entry.obj)  // obj is Station
  case 'gate':    return drawGate(entry.obj)     // obj is Gate
}`}
      />

      <Callout title="This is why ids are globally unique">
        One id, one object, one map. If ids were only unique per system you would need to know the
        system before you could look anything up — which is exactly the information you are usually
        trying to find.
      </Callout>

      <Heading id="system-of">Finding the owner</Heading>
      <p>
        Only a <Code>Station</Code> carries a pointer back to its parent. A planet, a gate or an
        asteroid field does not know where it sits. <Code>systemOf()</Code> walks the ownership the
        other way, for any kind of object:
      </p>

      <CodeBlock
        code={`import { systemOf } from '@industrieh/starmap'

systemOf(index, 'sol-p1')?.name      // 'Sol'   — from a planet
systemOf(index, 'sol-star')?.name    // 'Sol'   — from a star
systemOf(index, 'sol')?.name         // 'Sol'   — a system returns itself
systemOf(index, 'ghost')             // null    — no object carries that id`}
      />

      <p>
        A system id returning that same system is what makes the helper safe to call on an id you
        have not inspected — you never need to branch on &ldquo;is this already a system?&rdquo;.
      </p>

      <Callout tone="warn" title="Pass the index, not the galaxy">
        <Code>systemOf()</Code> accepts either. Given a <Code>Galaxy</Code> it re-indexes the entire
        universe <em>on every call</em>; given a <Code>GalaxyIndex</Code> it is two map lookups.
        Both are correct; only one belongs in a loop.
      </Callout>

      <Heading id="neighbours">Neighbours and lanes</Heading>
      <p>Two helpers for the immediate surroundings of a system:</p>

      <CodeBlock
        code={`import { lanesOf, neighboursOf, stationsOf } from '@industrieh/starmap'

lanesOf(galaxy, 'b').map((l) => l.id)         // ['lane-a-b', 'lane-b-c']
neighboursOf(galaxy, 'b').map((s) => s.id)    // ['a', 'c']

// And, inside one system, every station across all its planets:
stationsOf(system).map((s) => s.name)         // ['High Anchorage']`}
      />

      <p>
        There is no guarantee a system has any neighbours — you build the network, so an isolated
        system is a thing you can create. <SectionLink id="connectivity">Check for it.</SectionLink>
      </p>

      <Heading level={3} id="network">
        The network index
      </Heading>
      <p>
        Handed a galaxy, each network helper first indexes the hyperlanes — every system, and the
        lanes that touch it. That is a pass over the whole network per call. When you ask often — a
        neighbour list per frame, a route per ship — build that index once with{' '}
        <Code>indexNetwork()</Code> and pass it instead: <Code>lanesOf()</Code>,{' '}
        <Code>neighboursOf()</Code>, <Code>findRoute()</Code> and <Code>connectedComponents()</Code>{' '}
        all accept it in place of the galaxy.
      </p>

      <CodeBlock
        code={`import { findRoute, indexNetwork, neighboursOf } from '@industrieh/starmap'

const network = indexNetwork(galaxy)   // once, right after createGalaxy()

neighboursOf(network, 'b')             // same answers, no rescan
findRoute(network, 'a', 'c')`}
      />

      <Heading id="routes">Pathfinding</Heading>
      <p>
        <Code>findRoute()</Code> is Dijkstra over the hyperlane graph, weighted by{' '}
        <Code>length</Code>, with a binary heap: <Code>O((V + E) log V)</Code>. Among equally short
        routes, the one returned is always the same — ties are broken by the systems&apos; order in
        the galaxy, never by chance.
      </p>

      <CodeBlock
        code={`import { findRoute } from '@industrieh/starmap'

findRoute(galaxy, 'a', 'c')
// { systemIds: ['a', 'b', 'c'], distance: 200, jumps: 2 }

findRoute(galaxy, 'a', 'a')
// { systemIds: ['a'], distance: 0, jumps: 0 }   — trivially true, not null

findRoute(galaxy, 'a', 'island')   // null — no path; the network is split
findRoute(galaxy, 'a', 'ghost')    // null — no such system`}
      />

      <Callout title="null means two different things">
        Either the system does not exist, or nothing links the two. If the difference matters to
        your UI — &ldquo;unknown destination&rdquo; versus &ldquo;unreachable&rdquo; — check the
        index first, then route.
      </Callout>

      <Heading level={3} id="cost">
        Length is a cost
      </Heading>
      <p>
        Pathfinding reads <Code>lane.length</Code> and nothing else. It never looks at the positions
        again — which means the shortest route is not necessarily the one that looks shortest on
        screen. That is a feature: override <Code>length</Code> and you have a travel-cost model.
      </p>

      <CodeBlock
        code={`const galaxy = createGalaxy({
  systems: [
    { id: 'x', name: 'X', x: 0,   y: 0, star: { radius: 5 } },
    { id: 'y', name: 'Y', x: 10,  y: 0, star: { radius: 5 } },   // 10 units away
    { id: 'z', name: 'Z', x: 500, y: 0, star: { radius: 5 } },
  ],
  lanes: [
    { from: 'x', to: 'y', length: 999 },   // adjacent, but expensive: a blockade
    { from: 'x', to: 'z' },                // 500, derived
    { from: 'z', to: 'y' },                // 490, derived
  ],
})

findRoute(galaxy, 'x', 'y')
// { systemIds: ['x', 'z', 'y'], distance: 990, jumps: 2 }
//  ↑ the long way round, because 990 beats 999`}
      />

      <p>
        Blockades, tolls, dangerous space, faster lanes — all of it is a number on an edge. You do
        not need a second graph.
      </p>

      <Callout title="Many routes? Index the network once">
        Handed a galaxy, <Code>findRoute()</Code> rebuilds the graph before searching it. A game
        routing every ship should build it once with <Code>indexNetwork()</Code> and pass that — the
        search itself is the cheap part.
      </Callout>

      <Heading id="connectivity">Connectivity</Heading>
      <p>
        This is the check people skip, and the one that costs an evening later. The library verifies
        that your <em>references</em> resolve; it does not decide whether your <em>network</em>{' '}
        makes sense. A system nobody can fly to is valid data.
      </p>

      <CodeBlock
        code={`import { connectedComponents } from '@industrieh/starmap'

const parts = connectedComponents(galaxy)
// [['a', 'b', 'c'], ['island']]
//   ↑ largest first. A healthy galaxy returns exactly one group.

if (parts.length > 1) {
  throw new Error(\`Stranded systems: \${parts.slice(1).flat().join(', ')}\`)
}`}
      />

      <p>
        Run it once, where you build or load your universe. It is the single assertion that turns a
        whole class of &ldquo;the quest is impossible&rdquo; bug reports into a build failure.
      </p>

      <Heading id="costs">What each call costs</Heading>
      <p>
        Nothing here is expensive in absolute terms — but knowing which calls walk the universe
        tells you which ones belong outside a loop.
      </p>

      <PropsTable
        label="What each call costs"
        rows={[
          {
            name: 'indexGalaxy',
            type: 'one full walk',
            description: 'Every object, once. Call it once per galaxy and keep the result.',
          },
          {
            name: 'indexSystems',
            type: 'one pass over systems',
            description: 'Cheaper. Still not free.',
          },
          {
            name: 'systemOf(index, …)',
            type: 'two map lookups',
            description: 'Safe anywhere, including a render loop.',
          },
          {
            name: 'systemOf(galaxy, …)',
            type: 'one full walk',
            description: 'Re-indexes on every call. Convenience only.',
          },
          {
            name: 'indexNetwork',
            type: 'one pass over systems + lanes',
            description:
              'Every system and the lanes touching it. Build it once and hand it to the four calls below.',
          },
          {
            name: 'lanesOf',
            type: 'one pass over lanes · one lookup',
            description: 'Filters the lane array — or, given the network, reads its entry.',
          },
          {
            name: 'neighboursOf',
            type: 'indexes the network · one lookup',
            description:
              'Given a galaxy, indexes the network on every call. Given the network, cheap.',
          },
          {
            name: 'stationsOf',
            type: 'one pass over one system',
            description: 'Cheap. Operates on a single system, not the galaxy.',
          },
          {
            name: 'findRoute',
            type: 'Dijkstra, binary heap',
            description: (
              <>
                <Code>O((V + E) log V)</Code>, plus indexing the network when handed a galaxy. Pass
                the network when you route often.
              </>
            ),
          },
          {
            name: 'connectedComponents',
            type: 'one sweep of the network',
            description: 'A build-time or load-time check, not a runtime one.',
          },
        ]}
      />

      <p>
        Next: <Link href={routes.page('starmap', 'animating')}>Animating orbits</Link> — the one
        family of calls that <em>is</em> meant to run every frame.
      </p>
    </>
  )
}
