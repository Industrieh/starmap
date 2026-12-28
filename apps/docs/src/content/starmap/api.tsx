import { Link } from '@industrieh/ui-react'
import { Callout, Code, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { ApiEntry } from '../../site/api-entry'
import { routes } from '../../site/route'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'building', title: 'Building', level: 2 },
  { id: 'createGalaxy', title: 'createGalaxy', level: 3 },
  { id: 'FORMAT_VERSION', title: 'FORMAT_VERSION', level: 3 },
  { id: 'checking', title: 'Checking', level: 2 },
  { id: 'validateGalaxy', title: 'validateGalaxy', level: 3 },
  { id: 'assertValidGalaxy', title: 'assertValidGalaxy', level: 3 },
  { id: 'GalaxyValidationError', title: 'GalaxyValidationError', level: 3 },
  { id: 'querying', title: 'Querying', level: 2 },
  { id: 'indexGalaxy', title: 'indexGalaxy', level: 3 },
  { id: 'indexSystems', title: 'indexSystems', level: 3 },
  { id: 'indexNetwork', title: 'indexNetwork', level: 3 },
  { id: 'systemOf', title: 'systemOf', level: 3 },
  { id: 'lanesOf', title: 'lanesOf', level: 3 },
  { id: 'neighboursOf', title: 'neighboursOf', level: 3 },
  { id: 'stationsOf', title: 'stationsOf', level: 3 },
  { id: 'findRoute', title: 'findRoute', level: 3 },
  { id: 'connectedComponents', title: 'connectedComponents', level: 3 },
  { id: 'geometry', title: 'Geometry', level: 2 },
  { id: 'systemPositions', title: 'systemPositions', level: 3 },
  { id: 'orbitPos', title: 'orbitPos', level: 3 },
  { id: 'fieldCenter', title: 'fieldCenter', level: 3 },
  { id: 'toRad', title: 'toRad / round', level: 3 },
  { id: 'randomness', title: 'Randomness', level: 2 },
  { id: 'createRng', title: 'createRng', level: 3 },
  { id: 'hashSeed', title: 'hashSeed / mulberry32', level: 3 },
  { id: 'types', title: 'Types', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        Every export of <Code>@industrieh/starmap</Code>, with its signature. Everything comes from
        the package root — there are no sub-paths.
      </p>

      <Callout title="Looking for explanations rather than signatures?">
        The guides cover the same ground with reasons attached:{' '}
        <Link href={routes.page('starmap', 'querying')}>Querying</Link>,{' '}
        <Link href={routes.page('starmap', 'animating')}>Animating</Link>,{' '}
        <Link href={routes.page('starmap', 'randomness')}>Randomness</Link>.
      </Callout>

      <Heading id="building">Building</Heading>

      <ApiEntry
        id="createGalaxy"
        name="createGalaxy"
        kind="function"
        signature={`function createGalaxy(
  input: GalaxyInput,
  options?: CreateGalaxyOptions,
): Galaxy`}
        summary={
          <>
            The entry point. Takes your description, fills in what can be computed, checks the
            result, and returns a complete <Code>Galaxy</Code> — one that shares no object or array
            with your input, so changing the description afterwards never changes the galaxy.
          </>
        }
        params={[
          {
            name: 'input',
            type: 'GalaxyInput',
            description: (
              <>
                At minimum <Code>{`{ systems: [...] }`}</Code>. Never mutated, and every object and
                array in it is copied rather than shared.
              </>
            ),
          },
          {
            name: 'options.validate',
            type: 'boolean = true',
            description: (
              <>
                Set to <Code>false</Code> to skip the check. Only on a hot path whose input you have
                already validated: without it, a malformed description comes back as a malformed
                galaxy.
              </>
            ),
          },
        ]}
        returns={
          <>
            A <Code>Galaxy</Code>: <Code>meta</Code>, <Code>systems</Code>, <Code>lanes</Code>.
            Treat it as immutable.
          </>
        }
        throws={
          <>
            <Code>GalaxyValidationError</Code> when the description or the finished galaxy is wrong
            — a duplicate id, a dangling reference, a value out of range, or an entry of the wrong
            shape (a planet that is not an object, <Code>planets</Code> that is not an array, a
            missing star…). <Code>error.issues</Code> holds every problem with its path, not just
            the first. The only <Code>TypeError</Code> left is for an <Code>input</Code> that is not
            an object with a <Code>systems</Code> array at all.
          </>
        }
        example={`const galaxy = createGalaxy({
  systems: [
    { id: 'sol', name: 'Sol', x: 0, y: 0, star: { radius: 18 } },
    { id: 'vega', name: 'Vega', x: 420, y: 160, star: { radius: 22 } },
  ],
  lanes: [{ from: 'sol', to: 'vega' }],
})

galaxy.systems[0].star.id   // 'sol-star'  — derived
galaxy.lanes[0].length      // 449.44      — derived from the positions`}
      />

      <ApiEntry
        id="FORMAT_VERSION"
        name="FORMAT_VERSION"
        kind="constant"
        signature={`const FORMAT_VERSION = 2   // a literal type: it changes when the contract does`}
        summary={
          <>
            The version of the data contract. Copied into <Code>meta.formatVersion</Code> at build
            time, and bumped on every breaking change to the shape. <Code>validateGalaxy()</Code>{' '}
            reports a galaxy built for another format as such — one issue on{' '}
            <Code>meta.formatVersion</Code>, and nothing else checked.
          </>
        }
        example={`if (save.meta.formatVersion !== FORMAT_VERSION) {
  console.warn('This save predates the current data contract')
}`}
      />

      <Heading id="checking">Checking</Heading>

      <ApiEntry
        id="validateGalaxy"
        name="validateGalaxy"
        kind="function"
        signature={`function validateGalaxy(galaxy: unknown): GalaxyIssue[]`}
        summary={
          <>
            Check a galaxy and return its problems. <strong>Never throws</strong>, whatever you pass
            it — which is what makes it the right tool for data read back from disk, and why it
            takes <Code>unknown</Code>: hand it <Code>JSON.parse()</Code> straight away, no cast.
          </>
        }
        params={[
          {
            name: 'galaxy',
            type: 'unknown',
            description: (
              <>
                Anything, really. A malformed value is reported, not thrown. A galaxy whose{' '}
                <Code>meta.formatVersion</Code> is not <Code>FORMAT_VERSION</Code> gets exactly one
                issue —{' '}
                <Code>built for format 1, but this library reads format 2 — migrate it first</Code>{' '}
                — and nothing else is checked: its shape belongs to another contract.
              </>
            ),
          },
        ]}
        returns={
          <>
            An array of <Code>{`{ path, message }`}</Code>, empty when the galaxy is sound.{' '}
            <Code>path</Code> locates the value, e.g. <Code>systems[3].planets[0].orbit</Code>.
          </>
        }
        example={`const data: unknown = JSON.parse(json)
const issues = validateGalaxy(data)

if (issues.length) {
  console.error(issues.map((i) => \`\${i.path}: \${i.message}\`).join('\\n'))
}`}
      />

      <ApiEntry
        id="assertValidGalaxy"
        name="assertValidGalaxy"
        kind="function"
        signature={`function assertValidGalaxy(galaxy: unknown): asserts galaxy is Galaxy`}
        summary={
          <>
            The throwing form of <Code>validateGalaxy()</Code>, and what <Code>createGalaxy()</Code>{' '}
            calls internally. Once it returns, TypeScript knows the value is a <Code>Galaxy</Code> —
            no cast anywhere.
          </>
        }
        throws={
          <>
            <Code>GalaxyValidationError</Code> if there is at least one issue.
          </>
        }
        example={`const data: unknown = JSON.parse(json)
assertValidGalaxy(data)
data.systems   // typed: data is a Galaxy from here on`}
      />

      <ApiEntry
        id="GalaxyValidationError"
        name="GalaxyValidationError"
        kind="class"
        signature={`class GalaxyValidationError extends Error {
  readonly issues: readonly GalaxyIssue[]
}`}
        summary={
          <>
            Thrown by <Code>createGalaxy()</Code> and <Code>assertValidGalaxy()</Code>. The message
            lists every problem; <Code>issues</Code> gives you the same list structured.
          </>
        }
        example={`try {
  createGalaxy(input)
} catch (error) {
  if (error instanceof GalaxyValidationError) {
    for (const issue of error.issues) {
      console.error(issue.path, issue.message)
    }
  }
}`}
      />

      <Heading id="querying">Querying</Heading>

      <ApiEntry
        id="indexGalaxy"
        name="indexGalaxy"
        kind="function"
        signature={`function indexGalaxy(galaxy: Galaxy): GalaxyIndex`}
        summary={
          <>
            Build an id → object lookup covering every kind: systems, stars, planets, stations,
            gates and asteroid fields.
          </>
        }
        returns={
          <>
            A <Code>ReadonlyMap</Code> of <Code>IndexEntry</Code>. Each entry carries its{' '}
            <Code>kind</Code>, the <Code>obj</Code> itself, and the <Code>systemId</Code> it belongs
            to.
          </>
        }
        example={`const index = indexGalaxy(galaxy)   // walks the whole universe — do this once

const entry = index.get('sol-p1-st0')
if (entry?.kind === 'station') entry.obj.docks   // typed as Station`}
      >
        <Callout tone="warn" title="Build it once">
          Every call is a full walk. A galaxy never changes after it is built, so the index never
          goes stale — keep it for the session.
        </Callout>
      </ApiEntry>

      <ApiEntry
        id="indexSystems"
        name="indexSystems"
        kind="function"
        signature={`function indexSystems(galaxy: Galaxy): SystemsById`}
        summary="Build an id → system lookup. Cheaper than the full index when systems are all you need."
        returns={
          <>
            A <Code>ReadonlyMap&lt;string, StarSystem&gt;</Code>.
          </>
        }
      />

      <ApiEntry
        id="indexNetwork"
        name="indexNetwork"
        kind="function"
        signature={`function indexNetwork(galaxy: Galaxy): HyperlaneNetwork

interface HyperlaneNetwork {
  readonly systems: SystemsById                                // id → system
  readonly lanes: ReadonlyMap<string, readonly Hyperlane[]>   // system id → its lanes
}`}
        summary={
          <>
            Index the hyperlane network for traversal: every system, and the lanes touching each
            one, both in the galaxy&apos;s order. <Code>findRoute()</Code>,{' '}
            <Code>neighboursOf()</Code>, <Code>lanesOf()</Code> and{' '}
            <Code>connectedComponents()</Code> all accept it in place of the galaxy.
          </>
        }
        example={`const network = indexNetwork(galaxy)   // once, after createGalaxy()

findRoute(network, 'sol', 'vega')      // no rescan of the galaxy
neighboursOf(network, 'sol')`}
      >
        <Callout title="Each network helper builds it anyway">
          Handed a <Code>Galaxy</Code>, every one of them indexes the network first. Build it
          yourself when you query often — a route per ship, a neighbour list per frame — and that
          work happens once.
        </Callout>
      </ApiEntry>

      <ApiEntry
        id="systemOf"
        name="systemOf"
        kind="function"
        signature={`function systemOf(
  source: Galaxy | GalaxyIndex,
  id: string,
): StarSystem | null`}
        summary={
          <>
            The system an object belongs to, from its id alone — for any kind of object. A system id
            returns that same system, which makes it safe to call on an id you have not inspected.
          </>
        }
        params={[
          {
            name: 'source',
            type: 'Galaxy | GalaxyIndex',
            description: (
              <>
                Passing a <Code>Galaxy</Code> re-indexes the universe <em>on every call</em>. In a
                loop, pass the index.
              </>
            ),
          },
          { name: 'id', type: 'string', description: 'Any object id.' },
        ]}
        returns={
          <>
            The owning system, or <Code>null</Code> if no object carries that id.
          </>
        }
        example={`systemOf(index, 'sol-p1')?.name     // 'Sol'  — from a planet
systemOf(index, 'sol')?.name        // 'Sol'  — a system returns itself
systemOf(index, 'ghost')            // null`}
      />

      <ApiEntry
        id="lanesOf"
        name="lanesOf"
        kind="function"
        signature={`function lanesOf(
  source: Galaxy | HyperlaneNetwork,
  systemId: string,
): Hyperlane[]`}
        summary="Every hyperlane that touches a system, in either direction. Pass the network from indexNetwork() to skip the scan."
      />

      <ApiEntry
        id="neighboursOf"
        name="neighboursOf"
        kind="function"
        signature={`function neighboursOf(
  source: Galaxy | HyperlaneNetwork,
  systemId: string,
): StarSystem[]`}
        summary={
          <>
            Systems reachable in one jump. There is no guarantee there are any — your network
            decides. Handed a <Code>Galaxy</Code> it indexes the network first; in a loop, pass the
            network.
          </>
        }
      />

      <ApiEntry
        id="stationsOf"
        name="stationsOf"
        kind="function"
        signature={`function stationsOf(system: StarSystem): Station[]`}
        summary="Every station in a system, flattened across all its planets. Takes a system, not a galaxy."
      />

      <ApiEntry
        id="findRoute"
        name="findRoute"
        kind="function"
        signature={`function findRoute(
  source: Galaxy | HyperlaneNetwork,
  fromId: string,
  toId: string,
): Route | null`}
        summary={
          <>
            Shortest path between two systems, weighted by <Code>Hyperlane.length</Code> — not by
            geometry. Override a lane&apos;s length and you have a travel-cost model.
          </>
        }
        returns={
          <>
            <Code>{`{ systemIds, distance, jumps }`}</Code>, or <Code>null</Code> if either system
            does not exist or nothing links them. Routing a system to itself returns a zero-length
            route, not <Code>null</Code>.
          </>
        }
        example={`findRoute(galaxy, 'a', 'c')
// { systemIds: ['a', 'b', 'c'], distance: 200, jumps: 2 }

findRoute(galaxy, 'a', 'island')   // null — the network is split`}
      >
        <Callout title="Complexity">
          Dijkstra with a binary heap: <Code>O((V + E) log V)</Code>. Among equally short routes,
          the one returned is always the same — ties are broken by the systems&apos; order in the
          galaxy. For many routes, pass the network from <Code>indexNetwork()</Code> so the graph is
          not rebuilt on every call.
        </Callout>
      </ApiEntry>

      <ApiEntry
        id="connectedComponents"
        name="connectedComponents"
        kind="function"
        signature={`function connectedComponents(source: Galaxy | HyperlaneNetwork): string[][]`}
        summary="Split the network into groups of systems that can reach each other."
        returns={
          <>
            The components, <strong>largest first</strong>. A healthy galaxy returns exactly one.
          </>
        }
        example={`const parts = connectedComponents(galaxy)
if (parts.length > 1) {
  throw new Error(\`Stranded systems: \${parts.slice(1).flat().join(', ')}\`)
}`}
      />

      <Heading id="geometry">Geometry</Heading>
      <p>
        Conventions throughout: the star sits at <Code>(0, 0)</Code>, the Y axis points{' '}
        <em>down</em> (as in SVG), and angles are degrees measured clockwise from the positive X
        axis.
      </p>

      <ApiEntry
        id="systemPositions"
        name="systemPositions"
        kind="function"
        signature={`function systemPositions(system: StarSystem, t: number): Map<string, Vec2>`}
        summary={
          <>
            Every position in a system at time <Code>t</Code>, keyed by id. Stations are placed
            relative to their planet, so they are carried along its orbit. Gates and asteroid fields
            never move.
          </>
        }
        params={[
          { name: 'system', type: 'StarSystem', description: 'One system, not the galaxy.' },
          { name: 't', type: 'number', description: 'Simulation time, in seconds.' },
        ]}
        returns="A Map covering the star, every planet, every station, every gate and every asteroid field."
        example={`const at = systemPositions(system, 6)
at.get('sol-p0')       // { x: -90, y: 0 }
at.get('sol-p1-st0')   // the station, carried by its planet`}
      >
        <Callout title="Nothing to cache">
          One pass over the objects of one system — a few dozen. Call it every frame.
        </Callout>
      </ApiEntry>

      <ApiEntry
        id="orbitPos"
        name="orbitPos"
        kind="function"
        signature={`function orbitPos(
  orbit: number,
  angleDeg: number,
  period: number,
  t: number,
): Vec2`}
        summary="Position on a circular orbit at a given time. The primitive underneath systemPositions — reach for it to place something the model does not know about."
        params={[
          { name: 'orbit', type: 'number', description: 'Orbit radius.' },
          { name: 'angleDeg', type: 'number', description: 'Starting angle, at t = 0.' },
          {
            name: 'period',
            type: 'number',
            description: (
              <>
                Seconds per full orbit. <Code>0</Code> means it never moves.
              </>
            ),
          },
          { name: 't', type: 'number', description: 'Simulation time, in seconds.' },
        ]}
        example={`orbitPos(100, 0, 0, 0)    // { x: 100, y: 0 }
orbitPos(100, 90, 0, 0)   // { x: 0, y: 100 }  — 90° is straight down
orbitPos(100, 0, 8, 2)    // { x: 0, y: 100 }  — a quarter of an 8s orbit`}
      />

      <ApiEntry
        id="fieldCenter"
        name="fieldCenter"
        kind="function"
        signature={`function fieldCenter(field: AsteroidField): Vec2`}
        summary="The anchor point of an asteroid field: the middle of the arc for a belt, the centre for a cluster."
      />

      <ApiEntry
        id="toRad"
        name="toRad, round"
        kind="function"
        signature={`const toRad: (d: number) => number
const round: (n: number, d?: number) => number   // d defaults to 2`}
        summary={
          <>
            Two helpers the library uses internally and exports for the same boundary work.{' '}
            <Code>round()</Code> is what keeps <Code>0.30000000000000004</Code> out of your save
            files. It never gives <Code>-0</Code>, which a test runner tells apart from{' '}
            <Code>0</Code>.
          </>
        }
        example={`toRad(180)                   // 3.141592653589793
round(0.30000000000000004)   // 0.3
round(1.23456, 3)            // 1.235`}
      >
        <Callout tone="warn" title="Round at the edges">
          Rounding inside a computation accumulates error instead of removing it. Do it when you
          serialize or hand a number to a renderer.
        </Callout>
      </ApiEntry>

      <Heading id="randomness">Randomness</Heading>

      <ApiEntry
        id="createRng"
        name="createRng"
        kind="function"
        signature={`function createRng(seed: string): Rng

interface Rng {
  next(): number
  rand(min: number, max: number): number
  randInt(min: number, max: number): number                    // RangeError on (5, 1)
  pick<T>(arr: readonly T[]): T                                // RangeError on []
  chance(p: number): boolean
  weighted<T extends { w: number }>(table: readonly T[]): T  // RangeError, see below
  fork(label: string): Rng
}`}
        summary={
          <>
            A deterministic source of randomness from any string. Two instances made from the same
            seed produce the same sequence. The library never calls <Code>Math.random()</Code>.
          </>
        }
        throws={
          <>
            <Code>TypeError</Code> when the seed is not a string. A number has no characters to
            hash: every one of them would give the same universe. Write{' '}
            <Code>createRng(String(n))</Code>.
          </>
        }
        example={`const rng = createRng('my-game-001')

rng.next()                 // 0.721389…   float in [0, 1)
rng.randInt(1, 6)          // 4 — both bounds included
rng.pick(['a', 'b', 'c'])  // 'a'
rng.chance(0.5)            // true
rng.weighted([{ w: 9, id: 'common' }, { w: 1, id: 'rare' }])

const loot = rng.fork('loot')   // exactly createRng('my-game-001:loot')
loot.chance(0.1)                // draws from its own sequence — rng does not move`}
      >
        <Callout title="Misuse throws instead of returning nonsense">
          <Code>pick([])</Code> throws a <Code>RangeError</Code> — there is nothing to pick. So does{' '}
          <Code>randInt()</Code> when no integer lies between its bounds, and{' '}
          <Code>weighted()</Code> on an empty table, on a negative or non-finite weight, and when no
          weight is positive: nothing could ever be picked, and returning the first entry would hide
          the bug. A call that throws draws nothing.
        </Callout>
        <Callout title="One fork per mechanic">
          <Code>fork(label)</Code> derives a generator from the seed and the label — never from the
          parent&apos;s state — so the same label always gives the same sequence, however many draws
          came before. Forks nest: <Code>rng.fork(&apos;sol&apos;).fork(&apos;loot&apos;)</Code> is{' '}
          <Code>createRng(&apos;my-game-001:sol:loot&apos;)</Code>.
        </Callout>
        <Callout tone="danger" title="Not cryptographic">
          mulberry32 is a content generator. Never use it for tokens, keys, or anything an adversary
          benefits from predicting.
        </Callout>
      </ApiEntry>

      <ApiEntry
        id="hashSeed"
        name="hashSeed, mulberry32"
        kind="function"
        signature={`function hashSeed(str: string): number          // FNV-1a, unsigned 32-bit
function mulberry32(a: number): () => number   // the raw generator`}
        summary={
          <>
            The two primitives underneath. <Code>createRng(seed)</Code> is exactly{' '}
            <Code>mulberry32(hashSeed(seed))</Code> wrapped in the conveniences above. The hash
            reads UTF-16 code units, not bytes: beyond ASCII, it is not the one of a byte-wise
            FNV-1a.
          </>
        }
        example={`hashSeed('sol')       // 3795205537
const next = mulberry32(42)
next()                // 0.601104…`}
      />

      <Heading id="types">Types</Heading>
      <p>
        Every type is exported from the root. The{' '}
        <Link href={routes.page('starmap', 'data-model')}>Data model</Link> covers them field by
        field; this is the index.
      </p>

      <PropsTable
        label="The exported types"
        rows={[
          {
            name: 'GalaxyInput',
            type: 'input',
            description: 'The root of what you write. Everything else nests inside it.',
          },
          {
            name: '…Input',
            type: 'input',
            description: (
              <>
                <Code>SystemInput</Code>, <Code>StarInput</Code>, <Code>PlanetInput</Code>,{' '}
                <Code>StationInput</Code>, <Code>GateInput</Code>, <Code>LaneInput</Code>,{' '}
                <Code>LocalRouteInput</Code>, <Code>FactionInput</Code>,{' '}
                <Code>AsteroidBeltInput</Code>, <Code>AsteroidClusterInput</Code>,{' '}
                <Code>AsteroidFieldInput</Code>.
              </>
            ),
          },
          {
            name: 'Galaxy',
            type: 'output',
            description: (
              <>
                <Code>{`{ meta, systems, lanes }`}</Code> — what <Code>createGalaxy()</Code>{' '}
                returns.
              </>
            ),
          },
          {
            name: 'StarSystem, Star, Planet, Station, Gate',
            type: 'output',
            description: 'The completed forms: every id filled in, every collection present.',
          },
          {
            name: 'AsteroidField',
            type: 'output',
            description: (
              <>
                <Code>AsteroidBelt | AsteroidCluster</Code>, discriminated by <Code>kind</Code>.
              </>
            ),
          },
          {
            name: 'Hyperlane, LocalRoute, ObjectRef, Faction, GalaxyMeta',
            type: 'output',
            description: 'The network, the local links, the references and the counters.',
          },
          {
            name: 'IndexEntry',
            type: 'query',
            description: (
              <>
                A discriminated union on <Code>kind</Code>. Checking it narrows <Code>obj</Code>{' '}
                with no cast.
              </>
            ),
          },
          {
            name: 'GalaxyIndex, SystemsById',
            type: 'query',
            description: 'The two ReadonlyMaps the index helpers return.',
          },
          {
            name: 'HyperlaneNetwork',
            type: 'query',
            description: (
              <>
                <Code>{`{ systems, lanes }`}</Code> — what <Code>indexNetwork()</Code> returns, and
                what the network helpers accept in place of a galaxy.
              </>
            ),
          },
          {
            name: 'Route',
            type: 'query',
            description: (
              <>
                <Code>{`{ systemIds, distance, jumps }`}</Code>.
              </>
            ),
          },
          {
            name: 'GalaxyIssue',
            type: 'validation',
            description: (
              <>
                <Code>{`{ path, message }`}</Code>.
              </>
            ),
          },
          {
            name: 'Vec2, Rock',
            type: 'geometry',
            description: (
              <>
                <Code>{`{ x, y }`}</Code>, and the <Code>[x, y, radius]</Code> tuple of an asteroid.
              </>
            ),
          },
          {
            name: 'ObjectKind',
            type: 'union',
            description: (
              <>
                <Code>
                  &apos;system&apos; | &apos;star&apos; | &apos;planet&apos; | &apos;station&apos; |
                  &apos;gate&apos; | &apos;field&apos;
                </Code>{' '}
                — closed, unlike the ones below.
              </>
            ),
          },
          {
            name: 'PlanetType, StarClass, StationType, FactionId, Richness, GateStatus, RouteType',
            type: 'open union',
            description: (
              <>
                Suggested values appear in autocomplete; any other string is accepted. See{' '}
                <Link href={routes.page('starmap', 'data-model', 'open-unions')}>Open unions</Link>.
              </>
            ),
          },
          {
            name: 'Rng, Weighted',
            type: 'randomness',
            description: (
              <>
                The generator interface, and the <Code>{`{ w: number }`}</Code> constraint of a
                weighted table.
              </>
            ),
          },
          {
            name: 'CreateGalaxyOptions',
            type: 'options',
            description: (
              <>
                <Code>{`{ validate?: boolean }`}</Code>.
              </>
            ),
          },
        ]}
      />
    </>
  )
}
