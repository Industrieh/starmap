import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { routes } from '../../site/route'
import { SectionLink } from '../../site/section-link'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'two-layers', title: 'Two layers of types', level: 2 },
  { id: 'ids', title: 'Ids', level: 2 },
  { id: 'system', title: 'System', level: 2 },
  { id: 'star', title: 'Star', level: 3 },
  { id: 'planet', title: 'Planet', level: 3 },
  { id: 'station', title: 'Station', level: 3 },
  { id: 'gate', title: 'Gate', level: 3 },
  { id: 'asteroid-field', title: 'Asteroid field', level: 3 },
  { id: 'galaxy', title: 'Galaxy', level: 2 },
  { id: 'lane', title: 'Hyperlane', level: 3 },
  { id: 'meta', title: 'Meta', level: 3 },
  { id: 'local-route', title: 'Local route', level: 2 },
  { id: 'open-unions', title: 'Open unions', level: 2 },
  { id: 'missing', title: 'What is deliberately missing', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        Every object, field by field: what you must provide, what the library computes, and what
        stays undefined until you say otherwise.
      </p>

      <Heading id="two-layers">Two layers of types</Heading>
      <p>
        Every object in this library exists twice, and telling the two apart removes most of the
        confusion people have at the start.
      </p>

      <ul>
        <li>
          <strong>
            <Code>…Input</Code> — what you write.
          </strong>{' '}
          Forgiving: ids, counts and empty collections can all be left out.
        </li>
        <li>
          <strong>The plain type — what you get back.</strong> Complete: every id is filled in,
          every collection exists (possibly empty), every derivable number is computed.
        </li>
      </ul>

      <CodeBlock
        code={`import type { PlanetInput, Planet } from '@industrieh/starmap'

// What you write — no id, no index, no stations array.
const input: PlanetInput = { name: 'Vesper', orbit: 150, radius: 6 }

// What you get back — all three are there.
const planet: Planet = {
  id: 'sol-p1', name: 'Vesper', index: 1, radius: 6,
  orbit: 150, angle: 0, period: 0, stations: [],
}`}
      />

      <Callout title="Reading the tables below">
        A field marked <strong>required</strong> must be in your input. A field marked{' '}
        <strong>derived</strong> is computed by <Code>createGalaxy()</Code>: a system&apos;s{' '}
        <Code>outerLimit</Code> and a lane&apos;s <Code>length</Code> can also be written, and then
        your value is kept, while <Code>Planet.index</Code> and <Code>Station.planetId</Code> are
        always computed — the input types have no field for them. Anything else is optional and
        stays <Code>undefined</Code> if you omit it; the library never invents a value that carries
        meaning. A <Code>null</Code>, which is what a JSON file has in place of{' '}
        <Code>undefined</Code>, counts as omitted too.
      </Callout>

      <Heading id="ids">Ids</Heading>
      <p>
        Ids must be unique across the <em>whole</em> galaxy — not per system, not per kind.
        Hyperlanes and local routes count too. That is what lets a single index hold everything, and
        what lets you store a bare string in a save file.
      </p>

      <p>When you leave one out, it is built from the parent id and the array position:</p>

      <CodeBlock
        copy={false}
        code={`star      <systemId>-star        // 'sol-star'
planet    <systemId>-p<rank>     // 'sol-p0', 'sol-p1'
station   <planetId>-st<rank>    // 'sol-p1-st0'
gate      <systemId>-gate<rank>  // 'sol-gate0'
field     <systemId>-ast<rank>   // 'sol-ast0'
lane      lane-<from>-<to>       // 'lane-sol-vega'
route     <fromId>><toId>        // 'sol-p1>sol-p1-st0'`}
      />

      <Callout tone="warn" title="Give explicit ids to things you refer to by name">
        <Code>sol-p1</Code> is a position, not a name. Insert a planet before it and everything
        shifts — breaking every save that stored the old id. If your game refers to Earth, write{' '}
        <Code>id: &apos;earth&apos;</Code>.
      </Callout>

      <Heading id="system">System</Heading>
      <p>
        The unit of place. Everything else lives inside one. In a system&apos;s local coordinates
        the star sits at the origin, so a planet&apos;s <Code>orbit</Code> is its distance from{' '}
        <Code>(0, 0)</Code>; <Code>x</Code> and <Code>y</Code> on the system itself place it in the
        galaxy.
      </p>

      <PropsTable
        label="Fields of a system"
        rows={[
          {
            name: 'id',
            type: 'string',
            required: true,
            description: 'Unique across the whole galaxy.',
          },
          { name: 'name', type: 'string', required: true, description: 'Non-empty.' },
          {
            name: 'x, y',
            type: 'number',
            required: true,
            description: 'Position in the galaxy, in world units.',
          },
          {
            name: 'star',
            type: 'StarInput',
            required: true,
            description: 'Every system has exactly one.',
          },
          {
            name: 'faction',
            type: '{ id, name }',
            description: 'Who holds the system. Free-form — the library imposes no vocabulary.',
          },
          {
            name: 'security',
            type: 'number',
            description: (
              <>
                <Code>0</Code> (lawless) to <Code>1</Code> (safe). Rejected outside that range.
              </>
            ),
          },
          {
            name: 'planets',
            type: 'PlanetInput[]',
            default: '[]',
            description: (
              <>
                In orbital order — the array position becomes <Code>planet.index</Code>.
              </>
            ),
          },
          {
            name: 'gates',
            type: 'GateInput[]',
            default: '[]',
            description: 'Jump points.',
          },
          {
            name: 'asteroidFields',
            type: 'AsteroidFieldInput[]',
            default: '[]',
            description: 'Belts and clusters.',
          },
          {
            name: 'localRoutes',
            type: 'LocalRouteInput[]',
            default: '[]',
            description: 'Links between two objects of this system.',
          },
          {
            name: 'outerLimit',
            type: 'number',
            tag: 'derived',
            description: (
              <>
                The system&apos;s edge. Defaults to how far its own contents reach — the star, the
                planets and their stations, the gates, the asteroid fields and their rocks —{' '}
                <strong>with no margin</strong>. Set it yourself if you want empty space past the
                outermost object.
              </>
            ),
          },
        ]}
      />

      <Heading level={3} id="star">
        Star
      </Heading>
      <PropsTable
        label="Fields of a star"
        rows={[
          {
            name: 'radius',
            type: 'number',
            required: true,
            description: 'In world units. Must be strictly positive.',
          },
          {
            name: 'id',
            type: 'string',
            default: '<systemId>-star',
            description: 'Rarely worth setting.',
          },
          {
            name: 'name',
            type: 'string',
            default: 'the system name',
            description: 'Sol the system, Sol the star.',
          },
          {
            name: 'class',
            type: 'StarClass',
            description: (
              <>
                Spectral class: <Code>O B A F G K M</Code>, or any other string.
              </>
            ),
          },
        ]}
      />

      <Heading level={3} id="planet">
        Planet
      </Heading>
      <PropsTable
        label="Fields of a planet"
        rows={[
          { name: 'name', type: 'string', required: true, description: 'Non-empty.' },
          {
            name: 'orbit',
            type: 'number',
            required: true,
            description: 'Distance from the centre of the star. Strictly positive.',
          },
          {
            name: 'radius',
            type: 'number',
            required: true,
            description: 'The planet itself. Strictly positive.',
          },
          {
            name: 'angle',
            type: 'number',
            default: '0',
            description: 'Where it sits at t = 0, in degrees.',
          },
          {
            name: 'period',
            type: 'number',
            default: '0',
            description: (
              <>
                Seconds for a full orbit. <Code>0</Code> means it never moves.
              </>
            ),
          },
          {
            name: 'index',
            type: 'number',
            tag: 'derived',
            description: 'Its rank in the array. Validation rejects a mismatch.',
          },
          {
            name: 'type',
            type: 'PlanetType',
            description: (
              <>
                <Code>terran</Code>, <Code>gas</Code>, <Code>frozen</Code>… or any other string.
              </>
            ),
          },
          {
            name: 'moons',
            type: 'number',
            description: 'A count. The library never models moons as objects.',
          },
          { name: 'habitable', type: 'boolean', description: 'Yours to interpret.' },
          { name: 'resources', type: 'string', description: 'Free-form. Never read.' },
          {
            name: 'stations',
            type: 'StationInput[]',
            default: '[]',
            description: 'Orbiting it.',
          },
        ]}
      />

      <Heading level={3} id="station">
        Station
      </Heading>
      <p>
        A station orbits a <em>planet</em>, not the star — so its <Code>orbit</Code> is measured
        from the planet&apos;s centre, and it is carried along as the planet travels.
      </p>
      <PropsTable
        label="Fields of a station"
        rows={[
          { name: 'name', type: 'string', required: true, description: 'Non-empty.' },
          {
            name: 'orbit',
            type: 'number',
            required: true,
            description: 'Distance from the centre of its planet. Strictly positive.',
          },
          { name: 'angle', type: 'number', default: '0', description: 'Degrees, at t = 0.' },
          {
            name: 'period',
            type: 'number',
            default: '0',
            description: 'Seconds per orbit around its planet.',
          },
          {
            name: 'planetId',
            type: 'string',
            tag: 'derived',
            description: 'Always filled in. The only back-pointer in the model.',
          },
          {
            name: 'type',
            type: 'StationType',
            description: (
              <>
                <Code>trade</Code>, <Code>mining</Code>, <Code>shipyard</Code>… or any other string.
              </>
            ),
          },
          {
            name: 'docks',
            type: 'number',
            description:
              'Free-form: the library never interprets it. Validation only checks that it is a number, 0 or more.',
          },
        ]}
      />

      <Heading level={3} id="gate">
        Gate
      </Heading>
      <p>
        A gate is an <strong>object inside a system</strong> — something a ship flies to. The{' '}
        <SectionLink id="lane">hyperlane</SectionLink> is the galaxy-level edge that pathfinding
        walks. Modelling both lets a system have three gates on one lane, or a lane with no gate at
        all.
      </p>
      <PropsTable
        label="Fields of a gate"
        rows={[
          { name: 'name', type: 'string', required: true, description: 'Non-empty.' },
          {
            name: 'orbit',
            type: 'number',
            required: true,
            description: 'Distance from the star. Strictly positive.',
          },
          {
            name: 'angle',
            type: 'number',
            default: '0',
            description: 'Degrees. Gates never move.',
          },
          {
            name: 'links',
            type: 'string[]',
            default: '[]',
            description: (
              <>
                System ids this gate reaches. Every one must exist, and none may be its own system.
                An empty list is a dead gate — allowed on purpose.
              </>
            ),
          },
          {
            name: 'status',
            type: 'GateStatus',
            default: "'nominal'",
            description: (
              <>
                <Code>nominal</Code> or <Code>unstable</Code>, or any other string.
              </>
            ),
          },
        ]}
      />

      <Heading level={3} id="asteroid-field">
        Asteroid field
      </Heading>
      <p>
        Discriminated by <Code>kind</Code>. A <Code>belt</Code> is an arc of a ring around the star;
        a <Code>cluster</Code> is a pocket anywhere in the system.
      </p>

      <CodeBlock
        code={`// A belt: an arc between two orbits.
{ kind: 'belt', name: 'Inner Belt', orbit: 220, width: 30, arcStart: 0, arcSweep: 360 }

// A cluster: a pocket at a fixed spot.
{ kind: 'cluster', name: 'The Shoals', x: -180, y: 90, radius: 40 }`}
      />

      <PropsTable
        label="Fields of an asteroid field"
        rows={[
          { name: 'name', type: 'string', required: true, description: 'Non-empty.' },
          {
            name: 'kind',
            type: "'belt' | 'cluster'",
            required: true,
            description: 'Decides which of the two shapes below applies.',
          },
          {
            name: 'orbit, width',
            type: 'number',
            required: true,
            description: 'Belt only. Ring radius and radial thickness.',
          },
          {
            name: 'arcStart, arcSweep',
            type: 'number',
            required: true,
            description: (
              <>
                Belt only, in degrees. <Code>arcSweep: 360</Code> is a full ring; it is rejected
                past <Code>360</Code>.
              </>
            ),
          },
          {
            name: 'x, y, radius',
            type: 'number',
            required: true,
            description: 'Cluster only. Centre and reach, in system coordinates.',
          },
          {
            name: 'rocks',
            type: '[x, y, r][]',
            default: '[]',
            description: (
              <>
                Pre-placed asteroids, each with a strictly positive radius.{' '}
                <strong>The library never generates any.</strong> A tuple rather than an object,
                because a field can hold hundreds, and <Code>{`{"x":1,"y":2,"r":3}`}</Code> is 19
                characters of JSON where <Code>[1,2,3]</Code> is 7.
              </>
            ),
          },
          {
            name: 'density',
            type: 'number',
            description: (
              <>
                <Code>0</Code> to <Code>1</Code>, checked by validation. A hint for your own logic —
                yield, danger; the library never interprets it.
              </>
            ),
          },
          { name: 'richness', type: 'Richness', description: 'Free-form label.' },
        ]}
      />

      <Heading id="galaxy">Galaxy</Heading>
      <p>The root. Three keys, and only the first is required of you.</p>

      <PropsTable
        label="Fields of a galaxy"
        rows={[
          {
            name: 'systems',
            type: 'SystemInput[]',
            required: true,
            description: 'At least the array.',
          },
          {
            name: 'lanes',
            type: 'LaneInput[]',
            default: '[]',
            description: 'The inter-system network. You decide what connects to what.',
          },
          {
            name: 'seed',
            type: 'string',
            description: (
              <>
                Free-form, copied to <Code>meta.seed</Code>. Put your generator&apos;s seed here so
                you can rebuild this universe later.
              </>
            ),
          },
          {
            name: 'generatedAt',
            type: 'string',
            description: 'Free-form timestamp, copied to meta. Never read.',
          },
        ]}
      />

      <Heading level={3} id="lane">
        Hyperlane
      </Heading>
      <p>
        Undirected: <Code>from</Code> and <Code>to</Code> are interchangeable, and declaring the
        same pair twice is an error. A lane from a system to itself is rejected.
      </p>
      <PropsTable
        label="Fields of a hyperlane"
        rows={[
          {
            name: 'from, to',
            type: 'string',
            required: true,
            description: 'System ids. Both must exist.',
          },
          {
            name: 'length',
            type: 'number',
            tag: 'derived',
            description: (
              <>
                Straight-line distance between the two systems, rounded to two decimals — or to four
                significant digits under 10 units, so that a galaxy in light years keeps its
                distances. Override it to make a short lane <em>cost</em> more —{' '}
                <Code>findRoute()</Code> weighs by this number, not by geometry.
              </>
            ),
          },
          { name: 'id', type: 'string', default: 'lane-<from>-<to>', description: '' },
        ]}
      />

      <Callout title="length is a cost, not just a distance">
        Because pathfinding reads <Code>length</Code> and nothing else, it doubles as a travel-cost
        knob. A dangerous shortcut can be given a large length so routing avoids it unless it is the
        only way through.
      </Callout>

      <Heading level={3} id="meta">
        Meta
      </Heading>
      <p>
        Counters, all computed, and two labels copied from your input. Validation re-derives the
        counters and rejects a galaxy whose <Code>meta</Code> disagrees with its contents — which is
        how a hand-edited save file gets caught.
      </p>

      <CodeBlock
        code={`galaxy.meta
// {
//   seed: 'quickstart',
//   formatVersion: 2,
//   systemCount: 2, laneCount: 1,
//   planetCount: 2, stationCount: 1,
//   gateCount: 1, asteroidFieldCount: 0,
//   galaxyRadius: 449.44,   // the disc enclosing every system
// }`}
      />

      <Callout title="formatVersion is your save-compatibility check">
        It records the shape of the data at the time the galaxy was built, and{' '}
        <Code>validateGalaxy()</Code> compares it to the current <Code>FORMAT_VERSION</Code>: a save
        built for another format comes back as a single issue on <Code>meta.formatVersion</Code>,
        with nothing else checked. You know the contract moved on before you hit a missing field.
      </Callout>

      <Heading id="local-route">Local route</Heading>
      <p>
        A link between two objects <em>inside the same system</em> — a docking approach, a mining
        run, a shortcut. Both ends are <Code>{`{ kind, id }`}</Code> references, and validation
        checks that each id exists, that its kind matches, that both ends belong to this system, and
        that they are two different objects. The route&apos;s own id —{' '}
        <Code>{'<fromId>><toId>'}</Code> by default — is unique across the galaxy, like every other.
      </p>

      <CodeBlock
        code={`localRoutes: [
  {
    from: { kind: 'planet', id: 'sol-p1' },
    to: { kind: 'station', id: 'sol-p1-st0' },
    type: 'docking',
  },
]`}
      />

      <Heading id="open-unions">Open unions</Heading>
      <p>
        <Code>PlanetType</Code>, <Code>StarClass</Code>, <Code>StationType</Code>,{' '}
        <Code>FactionId</Code>, <Code>Richness</Code>, <Code>GateStatus</Code> and{' '}
        <Code>RouteType</Code> are <strong>open</strong>: the listed values appear in autocomplete,
        and any other string is still accepted.
      </p>

      <CodeBlock
        code={`type PlanetType = 'lava' | 'rocky' | 'terran' | /* … */ | (string & {})

{ type: 'terran' }        // suggested
{ type: 'shattered' }     // yours, and just as valid`}
      />

      <p>
        The <Code>{`(string & {})`}</Code> is what stops TypeScript from collapsing the union down
        to plain <Code>string</Code> and losing the suggestions. The library never reads these
        values, beyond checking that they are strings — they exist for you to map to appearance or
        behaviour.
      </p>

      <Heading id="missing">What is deliberately missing</Heading>
      <p>Things you might expect, and the reason they are not here:</p>

      <ul>
        <li>
          <strong>Colours, labels, sprites.</strong> Rendering is not this library&apos;s job. Map{' '}
          <Code>planet.type</Code> to an appearance in your own code.
        </li>
        <li>
          <strong>Moons as objects.</strong> Only a <Code>moons</Code> count. Modelling them would
          double the depth of the tree for something most games draw as a detail.
        </li>
        <li>
          <strong>Elliptical orbits.</strong> Circles only. Ellipses need a focus, an eccentricity
          and an argument of periapsis to mean anything, and almost no game needs them.
        </li>
        <li>
          <strong>Game state.</strong> No ownership, no stock, no visited flag. That is the{' '}
          <Link href={routes.page('starmap', 'recipes')}>frozen-terrain rule</Link>, and it is the
          one decision the whole library leans on.
        </li>
      </ul>

      <blockquote>
        If a field would mean different things in two different games, it does not belong in the
        model.
      </blockquote>
    </>
  )
}
