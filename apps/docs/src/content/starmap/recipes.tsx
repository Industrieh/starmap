import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { routes } from '../../site/route'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'game-state', title: 'Keep game state alongside', level: 2 },
  { id: 'saving', title: 'Save and load', level: 2 },
  { id: 'migrations', title: 'Change the world without breaking saves', level: 2 },
  { id: 'appearance', title: 'Attach colours and labels', level: 2 },
  { id: 'content-files', title: 'Load a universe from a file', level: 2 },
  { id: 'scale', title: 'Scale up', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        Short answers to the questions that come up twice — the ones about fitting this library into
        a real game rather than about the API itself.
      </p>

      <Heading id="game-state">Keep game state alongside</Heading>
      <p>
        This is the decision the whole library leans on, so it is worth stating plainly:{' '}
        <strong>a Galaxy is terrain, not a game.</strong> Nothing in it changes once it is built.
      </p>

      <blockquote>
        If a value would differ between two save files of the same universe, it is game state, and
        it does not belong in the model.
      </blockquote>

      <p>
        The pattern is a separate object, keyed by the same ids. The galaxy is the map; your state
        is what has happened on it.
      </p>

      <CodeBlock
        title="state.ts"
        code={`// The terrain — built once, never mutated.
const galaxy = createGalaxy(input)
const index = indexGalaxy(galaxy)

// Your game — keyed by the same ids.
interface GameState {
  shipSystemId: string
  visited: Set<string>
  owners: Map<string, string>          // systemId → factionId, as it changes hands
  stock: Map<string, Map<string, number>>  // stationId → goods
}

const state: GameState = {
  shipSystemId: 'sol',
  visited: new Set(['sol']),
  owners: new Map(),
  stock: new Map(),
}

// Reading the two together is a lookup, not a search.
const here = index.get(state.shipSystemId)
if (here?.kind === 'system') {
  console.log(\`\${here.obj.name} — \${state.visited.has(here.obj.id) ? 'known' : 'unexplored'}\`)
}`}
      />

      <Callout tone="danger" title="Do not write to a Galaxy">
        Adding <Code>planet.owner</Code> or <Code>system.visited</Code> feels convenient for about a
        day. Then you serialize, and your save carries a copy of the entire universe — which you
        cannot migrate, cannot regenerate, and cannot diff.
      </Callout>

      <Heading id="saving">Save and load</Heading>
      <p>
        A <Code>Galaxy</Code> is plain JSON — no classes, no methods, no circular references. It
        round-trips through <Code>JSON.stringify</Code> without ceremony.
      </p>

      <p>
        Coming back the other way, though, <strong>TypeScript guarantees nothing</strong>. A save
        file may have been hand-edited, truncated, or written by a version that no longer matches.
        That is what <Code>validateGalaxy()</Code> is for:
      </p>

      <CodeBlock
        code={`import { assertValidGalaxy, validateGalaxy, type Galaxy } from '@industrieh/starmap'

function loadGalaxy(json: string): Galaxy {
  const data: unknown = JSON.parse(json)

  // validateGalaxy() never throws. A save written for another FORMAT_VERSION comes
  // back as a single issue on meta.formatVersion, with nothing else checked —
  // its shape is another contract's, so migrate it first.
  if (validateGalaxy(data)[0]?.path === 'meta.formatVersion') {
    return loadGalaxy(JSON.stringify(migrate(data)))   // migrate() is yours
  }

  assertValidGalaxy(data)   // throws GalaxyValidationError, every problem listed
  return data               // typed as a Galaxy from here on — no cast
}`}
      />

      <Callout title="If you stored the seed, you may not need the file at all">
        A generated universe rebuilds from its seed. Saving <Code>{`{ seed, t, state }`}</Code>{' '}
        instead of the whole galaxy is smaller, migrates better, and cannot go stale relative to
        your generator.
      </Callout>

      <Heading id="migrations">Change the world without breaking saves</Heading>
      <p>
        Your universe will change — a new system, a renamed planet, a reworked lane network. Old
        saves hold ids from the old world. Three habits keep that from hurting:
      </p>

      <ul>
        <li>
          <strong>Give explicit ids to anything you refer to.</strong> Derived ids like{' '}
          <Code>sol-p1</Code> encode a position; insert a planet and every later id shifts.{' '}
          <Code>id: &apos;earth&apos;</Code> survives.
        </li>
        <li>
          <strong>Bump nothing silently.</strong> <Code>meta.formatVersion</Code> records the shape
          of the data at build time, and <Code>validateGalaxy()</Code> compares it on load: a save
          from another format is reported as exactly that, before a missing field is.
        </li>
        <li>
          <strong>Treat unknown ids as data, not as crashes.</strong> A save referring to a system
          you removed is a normal event once a game ships.
        </li>
      </ul>

      <CodeBlock
        code={`// Reconcile a save against the current universe.
function reconcile(state: GameState, index: GalaxyIndex): GameState {
  const stillThere = (id: string) => index.has(id)

  return {
    ...state,
    // The ship's system may no longer exist — put it somewhere real.
    shipSystemId: stillThere(state.shipSystemId) ? state.shipSystemId : 'sol',
    visited: new Set([...state.visited].filter(stillThere)),
    owners: new Map([...state.owners].filter(([id]) => stillThere(id))),
  }
}`}
      />

      <Heading id="appearance">Attach colours and labels</Heading>
      <p>
        The model carries no appearance on purpose — <Code>type</Code>, <Code>class</Code> and{' '}
        <Code>status</Code> are labels, and what they look like is a decision your game makes. Keep
        the mapping in one table:
      </p>

      <CodeBlock
        title="appearance.ts"
        code={`import type { PlanetType } from '@industrieh/starmap'

const PLANET_STYLE: Record<string, { fill: string; label: string }> = {
  terran:      { fill: '#4ade80', label: 'Terran' },
  ocean:       { fill: '#38bdf8', label: 'Ocean' },
  gas:         { fill: '#fbbf24', label: 'Gas giant' },
  frozen:      { fill: '#e0f2fe', label: 'Frozen' },
  rocky:       { fill: '#a8a29e', label: 'Rocky' },
}

const FALLBACK = { fill: '#6b7280', label: 'Unknown' }

// Types are open unions, so a value you invented is still valid — which is
// exactly why the lookup needs a fallback rather than an exhaustive switch.
export function styleOf(type: PlanetType | undefined) {
  return PLANET_STYLE[type ?? ''] ?? FALLBACK
}`}
      />

      <Callout title="Why a fallback and not a switch">
        <Code>PlanetType</Code> accepts any string. An exhaustive <Code>switch</Code> would compile
        today and silently miss the type you add next month — the fallback is not defensive
        programming, it is the contract.
      </Callout>

      <Heading id="content-files">Load a universe from a file</Heading>
      <p>
        Writing a universe by hand in TypeScript gets you autocomplete and typechecking. Writing it
        in JSON gets you a file a designer can edit without a build step. Both end at{' '}
        <Code>createGalaxy()</Code>:
      </p>

      <CodeBlock
        code={`import { createGalaxy, type GalaxyInput } from '@industrieh/starmap'

// The JSON is *input*, not a finished galaxy — so it can stay terse, and
// createGalaxy fills in the ids, the counts and the lane lengths.
const input = JSON.parse(await readFile('universe.json', 'utf8')) as GalaxyInput

const galaxy = createGalaxy(input)   // throws, every problem listed with its path — a wrong shape too`}
      />

      <p>
        JSON has no <Code>undefined</Code>, so a tool that writes one says <Code>null</Code> for
        &ldquo;nothing here&rdquo;. On an optional field, <Code>createGalaxy()</Code> takes it as
        left out.
      </p>

      <p>
        The distinction matters. A hand-written <em>input</em> file omits everything derivable and
        stays readable. A serialized <em>galaxy</em> is complete and verbose, and is what you save
        at runtime.
      </p>

      <Heading id="scale">Scale up</Heading>
      <p>Where the naive implementations stop being enough, and what to do about it:</p>

      <ul>
        <li>
          <strong>Many routes, every frame.</strong>{' '}
          <Link href={routes.page('starmap', 'querying')}>
            <Code>findRoute()</Code>
          </Link>{' '}
          is Dijkstra on a binary heap, <Code>O((V + E) log V)</Code>; what adds up is rebuilding
          the graph on each call when you hand it a galaxy. Build it once with{' '}
          <Code>indexNetwork()</Code> and pass that instead.
        </li>
        <li>
          <strong>Very large galaxies in memory.</strong> A galaxy is plain data, so it splits: keep
          the system positions and lanes loaded, and load each system&apos;s contents when the
          player arrives. Validation runs per galaxy, so validate the chunks as you build them.
        </li>
        <li>
          <strong>Hot paths you have already checked.</strong>{' '}
          <Code>{`createGalaxy(input, { validate: false })`}</Code> skips the pass. Only worth it if
          you are rebuilding constantly from input you produced yourself — the check is what stops a
          broken universe from existing.
        </li>
        <li>
          <strong>Rendering thousands of objects.</strong> Not this library&apos;s problem, but
          worth saying: <Code>systemPositions()</Code> handles one system, and one system is a few
          dozen objects. It is not what will slow you down.
        </li>
      </ul>

      <Callout tone="warn" title="Turning validation off is a last resort">
        It is the one thing standing between a typo and a universe that fails three screens later,
        somewhere unrelated. Measure first; the check is two passes over plain objects.
      </Callout>
    </>
  )
}
