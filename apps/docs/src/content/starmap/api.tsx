import type { JSX } from 'react'

import { ApiEntry } from '../../site/api-entry'
import { Callout } from '../../site/callout'
import { PropsTable } from '../../site/props'
import { A, C, H2, Lead, P } from '../../site/prose'
import { routes } from '../../site/route'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'building', title: 'Building', depth: 2 },
  { id: 'createGalaxy', title: 'createGalaxy', depth: 3 },
  { id: 'FORMAT_VERSION', title: 'FORMAT_VERSION', depth: 3 },
  { id: 'checking', title: 'Checking', depth: 2 },
  { id: 'validateGalaxy', title: 'validateGalaxy', depth: 3 },
  { id: 'assertValidGalaxy', title: 'assertValidGalaxy', depth: 3 },
  { id: 'GalaxyValidationError', title: 'GalaxyValidationError', depth: 3 },
  { id: 'querying', title: 'Querying', depth: 2 },
  { id: 'indexGalaxy', title: 'indexGalaxy', depth: 3 },
  { id: 'indexSystems', title: 'indexSystems', depth: 3 },
  { id: 'indexNetwork', title: 'indexNetwork', depth: 3 },
  { id: 'systemOf', title: 'systemOf', depth: 3 },
  { id: 'lanesOf', title: 'lanesOf', depth: 3 },
  { id: 'neighboursOf', title: 'neighboursOf', depth: 3 },
  { id: 'stationsOf', title: 'stationsOf', depth: 3 },
  { id: 'findRoute', title: 'findRoute', depth: 3 },
  { id: 'connectedComponents', title: 'connectedComponents', depth: 3 },
  { id: 'geometry', title: 'Geometry', depth: 2 },
  { id: 'systemPositions', title: 'systemPositions', depth: 3 },
  { id: 'orbitPos', title: 'orbitPos', depth: 3 },
  { id: 'fieldCenter', title: 'fieldCenter', depth: 3 },
  { id: 'toRad', title: 'toRad / round', depth: 3 },
  { id: 'randomness', title: 'Randomness', depth: 2 },
  { id: 'createRng', title: 'createRng', depth: 3 },
  { id: 'hashSeed', title: 'hashSeed / mulberry32', depth: 3 },
  { id: 'types', title: 'Types', depth: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <Lead>
        Every export of <C>@industrieh/starmap</C>, with its signature. Everything comes from the
        package root — there are no sub-paths.
      </Lead>

      <Callout tone="note" title="Looking for explanations rather than signatures?">
        The guides cover the same ground with reasons attached:{' '}
        <A href={routes.page('starmap', 'querying')}>Querying</A>,{' '}
        <A href={routes.page('starmap', 'animating')}>Animating</A>,{' '}
        <A href={routes.page('starmap', 'randomness')}>Randomness</A>.
      </Callout>

      <H2 id="building">Building</H2>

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
            result, and returns a complete <C>Galaxy</C> — one that shares no object or array with
            your input, so changing the description afterwards never changes the galaxy.
          </>
        }
        params={[
          {
            name: 'input',
            type: 'GalaxyInput',
            description: (
              <>
                At minimum <C>{`{ systems: [...] }`}</C>. Never mutated, and every object and array
                in it is copied rather than shared.
              </>
            ),
          },
          {
            name: 'options.validate',
            type: 'boolean = true',
            description: (
              <>
                Set to <C>false</C> to skip the check. Only on a hot path whose input you have
                already validated: without it, a malformed description comes back as a malformed
                galaxy.
              </>
            ),
          },
        ]}
        returns={
          <>
            A <C>Galaxy</C>: <C>meta</C>, <C>systems</C>, <C>lanes</C>. Treat it as immutable.
          </>
        }
        throws={
          <>
            <C>GalaxyValidationError</C> when the description or the finished galaxy is wrong — a
            duplicate id, a dangling reference, a value out of range, or an entry of the wrong shape
            (a planet that is not an object, <C>planets</C> that is not an array, a missing star…).{' '}
            <C>error.issues</C> holds every problem with its path, not just the first. The only{' '}
            <C>TypeError</C> left is for an <C>input</C> that is not an object with a <C>systems</C>{' '}
            array at all.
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
            The version of the data contract. Copied into <C>meta.formatVersion</C> at build time,
            and bumped on every breaking change to the shape. <C>validateGalaxy()</C> reports a
            galaxy built for another format as such — one issue on <C>meta.formatVersion</C>, and
            nothing else checked.
          </>
        }
        example={`if (save.meta.formatVersion !== FORMAT_VERSION) {
  console.warn('This save predates the current data contract')
}`}
      />

      <H2 id="checking">Checking</H2>

      <ApiEntry
        id="validateGalaxy"
        name="validateGalaxy"
        kind="function"
        signature={`function validateGalaxy(galaxy: unknown): GalaxyIssue[]`}
        summary={
          <>
            Check a galaxy and return its problems. <strong>Never throws</strong>, whatever you pass
            it — which is what makes it the right tool for data read back from disk, and why it
            takes <C>unknown</C>: hand it <C>JSON.parse()</C> straight away, no cast.
          </>
        }
        params={[
          {
            name: 'galaxy',
            type: 'unknown',
            description: (
              <>
                Anything, really. A malformed value is reported, not thrown. A galaxy whose{' '}
                <C>meta.formatVersion</C> is not <C>FORMAT_VERSION</C> gets exactly one issue —{' '}
                <C>built for format 1, but this library reads format 2 — migrate it first</C> — and
                nothing else is checked: its shape belongs to another contract.
              </>
            ),
          },
        ]}
        returns={
          <>
            An array of <C>{`{ path, message }`}</C>, empty when the galaxy is sound. <C>path</C>{' '}
            locates the value, e.g. <C>systems[3].planets[0].orbit</C>.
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
            The throwing form of <C>validateGalaxy()</C>, and what <C>createGalaxy()</C> calls
            internally. Once it returns, TypeScript knows the value is a <C>Galaxy</C> — no cast
            anywhere.
          </>
        }
        throws={
          <>
            <C>GalaxyValidationError</C> if there is at least one issue.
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
            Thrown by <C>createGalaxy()</C> and <C>assertValidGalaxy()</C>. The message lists every
            problem; <C>issues</C> gives you the same list structured.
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

      <H2 id="querying">Querying</H2>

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
            A <C>ReadonlyMap</C> of <C>IndexEntry</C>. Each entry carries its <C>kind</C>, the{' '}
            <C>obj</C> itself, and the <C>systemId</C> it belongs to.
          </>
        }
        example={`const index = indexGalaxy(galaxy)   // walks the whole universe — do this once

const entry = index.get('sol-p1-st0')
if (entry?.kind === 'station') entry.obj.docks   // typed as Station`}
      >
        <Callout tone="warning" title="Build it once">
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
            A <C>ReadonlyMap&lt;string, StarSystem&gt;</C>.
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
            one, both in the galaxy&apos;s order. <C>findRoute()</C>, <C>neighboursOf()</C>,{' '}
            <C>lanesOf()</C> and <C>connectedComponents()</C> all accept it in place of the galaxy.
          </>
        }
        example={`const network = indexNetwork(galaxy)   // once, after createGalaxy()

findRoute(network, 'sol', 'vega')      // no rescan of the galaxy
neighboursOf(network, 'sol')`}
      >
        <Callout tone="tip" title="Each network helper builds it anyway">
          Handed a <C>Galaxy</C>, every one of them indexes the network first. Build it yourself
          when you query often — a route per ship, a neighbour list per frame — and that work
          happens once.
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
                Passing a <C>Galaxy</C> re-indexes the universe <em>on every call</em>. In a loop,
                pass the index.
              </>
            ),
          },
          { name: 'id', type: 'string', description: 'Any object id.' },
        ]}
        returns={
          <>
            The owning system, or <C>null</C> if no object carries that id.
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
            decides. Handed a <C>Galaxy</C> it indexes the network first; in a loop, pass the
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
            Shortest path between two systems, weighted by <C>Hyperlane.length</C> — not by
            geometry. Override a lane&apos;s length and you have a travel-cost model.
          </>
        }
        returns={
          <>
            <C>{`{ systemIds, distance, jumps }`}</C>, or <C>null</C> if either system does not
            exist or nothing links them. Routing a system to itself returns a zero-length route, not{' '}
            <C>null</C>.
          </>
        }
        example={`findRoute(galaxy, 'a', 'c')
// { systemIds: ['a', 'b', 'c'], distance: 200, jumps: 2 }

findRoute(galaxy, 'a', 'island')   // null — the network is split`}
      >
        <Callout tone="note" title="Complexity">
          Dijkstra with a binary heap: <C>O((V + E) log V)</C>. Among equally short routes, the one
          returned is always the same — ties are broken by the systems&apos; order in the galaxy.
          For many routes, pass the network from <C>indexNetwork()</C> so the graph is not rebuilt
          on every call.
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

      <H2 id="geometry">Geometry</H2>
      <P>
        Conventions throughout: the star sits at <C>(0, 0)</C>, the Y axis points <em>down</em> (as
        in SVG), and angles are degrees measured clockwise from the positive X axis.
      </P>

      <ApiEntry
        id="systemPositions"
        name="systemPositions"
        kind="function"
        signature={`function systemPositions(system: StarSystem, t: number): Map<string, Vec2>`}
        summary={
          <>
            Every position in a system at time <C>t</C>, keyed by id. Stations are placed relative
            to their planet, so they are carried along its orbit. Gates and asteroid fields never
            move.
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
        <Callout tone="tip" title="Nothing to cache">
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
                Seconds per full orbit. <C>0</C> means it never moves.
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
            <C>round()</C> is what keeps <C>0.30000000000000004</C> out of your save files. It never
            gives <C>-0</C>, which a test runner tells apart from <C>0</C>.
          </>
        }
        example={`toRad(180)                   // 3.141592653589793
round(0.30000000000000004)   // 0.3
round(1.23456, 3)            // 1.235`}
      >
        <Callout tone="warning" title="Round at the edges">
          Rounding inside a computation accumulates error instead of removing it. Do it when you
          serialize or hand a number to a renderer.
        </Callout>
      </ApiEntry>

      <H2 id="randomness">Randomness</H2>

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
            seed produce the same sequence. The library never calls <C>Math.random()</C>.
          </>
        }
        throws={
          <>
            <C>TypeError</C> when the seed is not a string. A number has no characters to hash:
            every one of them would give the same universe. Write <C>createRng(String(n))</C>.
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
        <Callout tone="note" title="Misuse throws instead of returning nonsense">
          <C>pick([])</C> throws a <C>RangeError</C> — there is nothing to pick. So does{' '}
          <C>randInt()</C> when no integer lies between its bounds, and <C>weighted()</C> on an
          empty table, on a negative or non-finite weight, and when no weight is positive: nothing
          could ever be picked, and returning the first entry would hide the bug. A call that throws
          draws nothing.
        </Callout>
        <Callout tone="tip" title="One fork per mechanic">
          <C>fork(label)</C> derives a generator from the seed and the label — never from the
          parent&apos;s state — so the same label always gives the same sequence, however many draws
          came before. Forks nest: <C>rng.fork(&apos;sol&apos;).fork(&apos;loot&apos;)</C> is{' '}
          <C>createRng(&apos;my-game-001:sol:loot&apos;)</C>.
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
            The two primitives underneath. <C>createRng(seed)</C> is exactly{' '}
            <C>mulberry32(hashSeed(seed))</C> wrapped in the conveniences above. The hash reads
            UTF-16 code units, not bytes: beyond ASCII, it is not the one of a byte-wise FNV-1a.
          </>
        }
        example={`hashSeed('sol')       // 3795205537
const next = mulberry32(42)
next()                // 0.601104…`}
      />

      <H2 id="types">Types</H2>
      <P>
        Every type is exported from the root. The{' '}
        <A href={routes.page('starmap', 'data-model')}>Data model</A> covers them field by field;
        this is the index.
      </P>

      <PropsTable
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
                <C>SystemInput</C>, <C>StarInput</C>, <C>PlanetInput</C>, <C>StationInput</C>,{' '}
                <C>GateInput</C>, <C>LaneInput</C>, <C>LocalRouteInput</C>, <C>FactionInput</C>,{' '}
                <C>AsteroidBeltInput</C>, <C>AsteroidClusterInput</C>, <C>AsteroidFieldInput</C>.
              </>
            ),
          },
          {
            name: 'Galaxy',
            type: 'output',
            description: (
              <>
                <C>{`{ meta, systems, lanes }`}</C> — what <C>createGalaxy()</C> returns.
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
                <C>AsteroidBelt | AsteroidCluster</C>, discriminated by <C>kind</C>.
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
                A discriminated union on <C>kind</C>. Checking it narrows <C>obj</C> with no cast.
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
                <C>{`{ systems, lanes }`}</C> — what <C>indexNetwork()</C> returns, and what the
                network helpers accept in place of a galaxy.
              </>
            ),
          },
          {
            name: 'Route',
            type: 'query',
            description: (
              <>
                <C>{`{ systemIds, distance, jumps }`}</C>.
              </>
            ),
          },
          {
            name: 'GalaxyIssue',
            type: 'validation',
            description: (
              <>
                <C>{`{ path, message }`}</C>.
              </>
            ),
          },
          {
            name: 'Vec2, Rock',
            type: 'geometry',
            description: (
              <>
                <C>{`{ x, y }`}</C>, and the <C>[x, y, radius]</C> tuple of an asteroid.
              </>
            ),
          },
          {
            name: 'ObjectKind',
            type: 'union',
            description: (
              <>
                <C>
                  &apos;system&apos; | &apos;star&apos; | &apos;planet&apos; | &apos;station&apos; |
                  &apos;gate&apos; | &apos;field&apos;
                </C>{' '}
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
                <A href={routes.page('starmap', 'data-model', 'open-unions')}>Open unions</A>.
              </>
            ),
          },
          {
            name: 'Rng, Weighted',
            type: 'randomness',
            description: (
              <>
                The generator interface, and the <C>{`{ w: number }`}</C> constraint of a weighted
                table.
              </>
            ),
          },
          {
            name: 'CreateGalaxyOptions',
            type: 'options',
            description: (
              <>
                <C>{`{ validate?: boolean }`}</C>.
              </>
            ),
          },
        ]}
      />
    </>
  )
}
