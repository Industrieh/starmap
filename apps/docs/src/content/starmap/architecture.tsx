import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { routes } from '../../site/route'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'map', title: 'The map', level: 2 },
  { id: 'dependencies', title: 'Which module knows what', level: 2 },
  { id: 'normalization', title: 'Normalization', level: 2 },
  { id: 'validation', title: 'Validation, in five passes', level: 2 },
  { id: 'invariants', title: 'Invariants', level: 2 },
  { id: 'contributing', title: 'Adding something', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        How the source is laid out, and where a change belongs. Written for whoever opens the
        repository next — including you, in six months.
      </p>

      <Heading id="map">The map</Heading>
      <p>
        Nine files, about 2,100 lines including the comments. Small enough to read in an afternoon,
        which is deliberate.
      </p>

      <CodeBlock
        language="text"
        copy={false}
        code={`src/
  index.ts          the public surface — exports, and nothing else
  core/
    types.ts        the data contract: what you get back
    input.ts        the input schema: what you pass in
    create.ts       normalization — the entry point
    format.ts       FORMAT_VERSION, read by create and validate alike
    validate.ts     checking, and the error type
    query.ts        indexes, neighbours, connectivity, routes
    geometry.ts     orbital positions
    rng.ts          deterministic randomness`}
      />

      <Heading id="dependencies">Which module knows what</Heading>
      <p>
        The dependency graph is a line, not a web. Nothing in <Code>core/</Code> imports from a
        sibling that imports it back.
      </p>

      <PropsTable
        label="The modules"
        rows={[
          {
            name: 'types.ts',
            type: 'imports nothing',
            description: 'Pure declarations. The bottom of the stack.',
          },
          {
            name: 'input.ts',
            type: 'types.ts',
            description: 'Reuses the open unions, so the two layers cannot drift.',
          },
          {
            name: 'geometry.ts',
            type: 'types.ts',
            description: 'Pure functions over positions. No knowledge of building or checking.',
          },
          {
            name: 'rng.ts',
            type: 'imports nothing',
            description: 'Entirely standalone. Usable without touching a galaxy at all.',
          },
          {
            name: 'format.ts',
            type: 'imports nothing',
            description: (
              <>
                One constant, <Code>FORMAT_VERSION</Code>. A module of its own because both ends
                read it — <Code>create.ts</Code> stamps it, <Code>validate.ts</Code> checks it — and
                in either of them it would make the two import each other.
              </>
            ),
          },
          {
            name: 'validate.ts',
            type: 'types, format',
            description: 'Reads a finished galaxy. Never builds one.',
          },
          {
            name: 'create.ts',
            type: 'input, types, geometry, validate, format',
            description: 'The only module that composes the others.',
          },
          {
            name: 'query.ts',
            type: 'types.ts',
            description: 'Reads a finished galaxy. Never builds one either.',
          },
        ]}
      />

      <Callout title="Why geometry has no idea validation exists">
        Positions are needed by callers who never build a galaxy — a renderer given a system, a
        worker given one system&apos;s worth of data. Keeping the dependency one-directional is what
        lets a bundler drop the parts you do not import.
      </Callout>

      <Heading id="normalization">Normalization</Heading>
      <p>
        <Code>create.ts</Code> is a series of small <Code>normalizeX()</Code> functions, one per
        object kind, each taking the input shape and returning the output shape. Collections go
        through <Code>normalizeList()</Code>, which leaves anything of the wrong shape — a planet
        that is not an object, <Code>planets</Code> that is not an array — untouched for validation
        to report with its path, rather than crashing on it. They all obey one rule:
      </p>

      <CodeBlock
        code={`function normalizePlanet(input: PlanetInput, systemBase: string, index: number): Planet {
  const derived = \`\${systemBase}-p\${index}\`
  const id = input.id ?? derived
  const base = isId(id) ? id : derived   // what the ids of its stations start with
  return {
    id,
    name: input.name,
    index,                               // derived: its rank in the array
    type: input.type ?? undefined,       // yours: passed through, null meaning "left out"
    radius: input.radius,
    orbit: input.orbit,
    angle: input.angle ?? 0,             // a default that means "does not move"
    period: input.period ?? 0,
    // …
    stations: normalizeList(input.stations, (s, i) => normalizeStation(s, id, base, i)),
  }
}`}
      />

      <p>Three specific decisions are worth knowing about:</p>

      <ul>
        <li>
          <strong>
            <Code>outerLimit</Code> has no margin.
          </strong>{' '}
          It is exactly how far the outermost object reaches — a station past its planet, a rock
          past its field, included. A margin would be an arbitrary number, and an arbitrary number
          in a library is a number every user has to work around.
        </li>
        <li>
          <strong>Derived ids can collide.</strong> Nothing renames them silently — validation
          reports the duplicate and <Code>createGalaxy()</Code> throws. A library that quietly
          renamed your objects would be worse.
        </li>
        <li>
          <strong>A broken value derives nothing broken.</strong> A lane to a system whose position
          is not a number gets a length of <Code>0</Code>, and the contents of a system with no id
          are named after its place. The position and the id are reported; what would have followed
          from them is not a second problem.
        </li>
        <li>
          <strong>Rounding happens at three places only</strong> — lane lengths,{' '}
          <Code>outerLimit</Code> and <Code>meta.galaxyRadius</Code> — because all three end up in
          JSON. Two decimals, or four significant digits under 10 units: a galaxy that fits in{' '}
          <Code>[0, 1]</Code> has distances too. Nothing is rounded mid-computation.
        </li>
      </ul>

      <Heading id="validation">Validation, in five passes</Heading>
      <p>
        <Code>validate.ts</Code> runs in a fixed order, and the order is what makes cross-references
        checkable.
      </p>

      <PropsTable
        label="The passes of the validation"
        rows={[
          {
            name: '0. Format',
            type: 'meta.formatVersion',
            description:
              'A galaxy built for another FORMAT_VERSION gets one issue, and the passes below are skipped — its shape belongs to another contract, and a list of every break would bury the one message that matters.',
          },
          {
            name: '1. Index',
            type: 'id → { kind, system }',
            description:
              'Claim every id, reporting duplicates as it goes. Later passes resolve references against this map.',
          },
          {
            name: '2. Systems',
            type: 'per-system checks',
            description:
              'Shapes, the type of every field, ranges, and the references inside each system — local routes (unique ids, no self-links), gate links.',
          },
          {
            name: '3. Lanes',
            type: 'the network',
            description:
              'Endpoints exist and are systems, no self-links, no duplicate pairs, non-negative lengths.',
          },
          {
            name: '4. Meta',
            type: 'counters',
            description:
              'Re-derive every count and compare. This is what catches a hand-edited save. Skipped when a list could not be read: that has been reported, and puts the counts off by itself.',
          },
        ]}
      />

      <Callout title="Hyperlane and local route ids are not in the index">
        They count towards global uniqueness, but they are not <em>referenceable objects</em> —
        otherwise a gate could claim to &ldquo;reach&rdquo; a hyperlane, and a local route could
        point at another route. They live in a separate set for the uniqueness check only.
      </Callout>

      <Heading id="invariants">Invariants</Heading>
      <p>
        Things that hold for every <Code>Galaxy</Code> the library returns. They are worth knowing
        because your code may rely on them:
      </p>

      <ul>
        <li>every id is unique across the whole galaxy, hyperlanes and local routes included;</li>
        <li>
          every collection exists — <Code>planets</Code>, <Code>gates</Code>, <Code>stations</Code>,{' '}
          <Code>asteroidFields</Code>, <Code>localRoutes</Code>, <Code>rocks</Code>,{' '}
          <Code>links</Code> are arrays, never <Code>undefined</Code>;
        </li>
        <li>
          <Code>planet.index</Code> equals its position in the array;
        </li>
        <li>
          <Code>station.planetId</Code> points at the planet that contains it;
        </li>
        <li>
          every id in <Code>gate.links</Code> is an existing system, and never the gate&apos;s own;
        </li>
        <li>
          both ends of a <Code>localRoute</Code> belong to the system that declares it;
        </li>
        <li>
          the counters in <Code>meta</Code> match the contents.
        </li>
      </ul>

      <Callout title="This is why the non-null assertion is safe">
        <Code>at.get(planet.id)!</Code> in a render loop cannot be <Code>undefined</Code>:{' '}
        <Code>systemPositions()</Code> emits an entry for every object of the system, and the
        invariants guarantee the id is there.
      </Callout>

      <Heading id="contributing">Adding something</Heading>
      <p>A new field on an existing object touches four places, in this order:</p>

      <CodeBlock
        language="text"
        copy={false}
        code={`1. input.ts     add it to the …Input interface, optional
                as \`name?: Type | undefined\`
2. types.ts     add it to the output interface
3. create.ts    pass it through in the matching normalize…()
4. validate.ts  check its type, and its range if it has one`}
      />

      <p>A whole new object kind additionally needs:</p>

      <ul>
        <li>
          an entry in <Code>ObjectKind</Code> and in the <Code>IndexEntry</Code> union;
        </li>
        <li>
          indexing in <Code>indexGalaxy()</Code>, so it is reachable by id;
        </li>
        <li>
          a position in <Code>systemPositions()</Code>, if it has one;
        </li>
        <li>
          a counter in <Code>meta</Code>, and its check in the meta pass.
        </li>
      </ul>

      <p>
        Two rules the tooling enforces, and that a change must respect: every exported declaration
        carries an explicit type (so the <Code>.d.ts</Code> can be emitted file by file), and no
        source file may import anything non-relative or touch a browser global. See{' '}
        <Link href={routes.page('starmap', 'design')}>Design decisions</Link> for why.
      </p>
    </>
  )
}
