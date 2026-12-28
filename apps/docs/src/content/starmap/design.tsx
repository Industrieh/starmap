import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { routes } from '../../site/route'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'pipeline', title: 'The shape of it', level: 2 },
  { id: 'no-generate', title: 'It does not generate', level: 2 },
  { id: 'no-draw', title: 'It does not draw', level: 2 },
  { id: 'no-judge', title: 'It checks, but does not judge', level: 2 },
  { id: 'accepted', title: 'What is accepted', level: 3 },
  { id: 'all-errors', title: 'Every error, not the first', level: 3 },
  { id: 'frozen', title: 'Frozen terrain', level: 2 },
  { id: 'tradeoffs', title: 'What this costs you', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        Why the library draws its lines where it does — and, just as usefully, what it gives up in
        exchange.
      </p>

      <Heading id="pipeline">The shape of it</Heading>
      <p>The whole library is one pass with no state and no side effects:</p>

      <CodeBlock
        language="text"
        copy={false}
        code={`     GalaxyInput  (your object)
            │
            ▼
     normalize  ──────────►  derived ids, empty collections,
                             index, planetId, lengths, outerLimit, meta
            │
            ▼
     validate  ───────────►  GalaxyIssue[]  →  GalaxyValidationError
            │
            ▼
         Galaxy  ──────────►  queries    (indexes, neighbours, routes)
                       └────►  geometry  (positions at time t)`}
      />

      <p>
        <Code>createGalaxy()</Code> reads no clock, calls no <Code>Math.random()</Code>, touches no
        filesystem, and does not mutate the object you hand it — nor keep any part of it: every
        object and array is copied, so the galaxy shares nothing with your description. Call it
        twice on the same input and you get two equal galaxies. Everything downstream is a pure
        read.
      </p>

      <Heading id="no-generate">It does not generate</Heading>
      <p>
        Procedural generation is <strong>game design</strong>, not infrastructure. The shape of a
        galaxy, the faction table, how many planets a system gets — those are decisions about your
        game.
      </p>

      <p>Building them into a library leaves two bad options:</p>

      <ul>
        <li>
          <strong>expose every knob</strong>, until configuring the generator is harder than writing
          the twenty lines it replaced;
        </li>
        <li>
          <strong>pick one universe for everybody</strong>, which is fine until your game needs a
          different one.
        </li>
      </ul>

      <p>
        So <Code>createGalaxy()</Code> takes the finished description, and the script that builds it
        lives in your app. What the library keeps is the one genuinely reusable piece of a
        generator: <Link href={routes.page('starmap', 'randomness')}>a seeded PRNG</Link>.
      </p>

      <Heading id="no-draw">It does not draw</Heading>
      <p>
        No components, no hooks, no stylesheet — and, less obviously,{' '}
        <strong>no display fields in the data model</strong>. There is no <Code>color</Code>, no{' '}
        <Code>typeName</Code>, no drawable shape.
      </p>

      <p>
        A colour in the model looks convenient and forces a UI decision at the moment you are
        describing your world. It also stops being usable the day the project needs a dark theme, a
        colourblind mode, or a fixed brand palette. The mapping is one line, written where the
        context to write it exists:
      </p>

      <CodeBlock
        code={`const COLORS: Record<string, string> = { terran: '#4fae6a', gas: '#d8a06a' }`}
      />

      <p>
        What stays in the model are <strong>facts about the world</strong>: geometry, topology,
        identity, and gameplay attributes like <Code>security</Code>, <Code>docks</Code>,{' '}
        <Code>habitable</Code>, <Code>resources</Code>, <Code>richness</Code>. Nothing that assumes
        how you look at them.
      </p>

      <Callout title="Two mechanisms enforce this, so it does not rely on review">
        A purity test walks every source file and rejects non-relative imports, browser globals,{' '}
        <Code>Math.random</Code>, <Code>Date</Code>, and any trace of <Code>color</Code>,{' '}
        <Code>#rrggbb</Code>, <Code>svg</Code>, <Code>canvas</Code> or <Code>viewBox</Code>. And the
        TypeScript config drops <Code>DOM</Code> from <Code>lib</Code>, so a stray{' '}
        <Code>document.</Code> does not even compile.
      </Callout>

      <Heading id="no-judge">It checks, but does not judge</Heading>
      <p>
        Validation covers <strong>structural and referential integrity</strong> — the things that
        are unambiguously broken:
      </p>

      <ul>
        <li>
          the format: a galaxy built for another <Code>FORMAT_VERSION</Code> is reported as such —
          one issue, and nothing else checked, because its shape belongs to another contract;
        </li>
        <li>
          runtime types and shapes, for every field the types promise: <Code>x</Code> really is a
          finite number, <Code>name</Code> a non-empty string, <Code>habitable</Code> a boolean,{' '}
          <Code>planets</Code> an array of objects;
        </li>
        <li>ids unique across the whole galaxy, hyperlanes and local routes included;</li>
        <li>
          documented ranges: <Code>security</Code> and <Code>density</Code> in <Code>[0, 1]</Code>,{' '}
          <Code>arcSweep</Code> in <Code>[0, 360]</Code>, radii and orbits strictly positive;
        </li>
        <li>
          every reference by id resolves to an object that exists and has the right kind — and a
          hyperlane or a local route never links something to itself;
        </li>
        <li>
          the counters in <Code>meta</Code> match the real contents.
        </li>
      </ul>

      <Heading level={3} id="accepted">
        What is accepted
      </Heading>
      <p>
        Everything else. Orbits that shrink as they go outward, planets that overlap, a gate inside
        its own star, a network split in two — all of it passes.
      </p>

      <blockquote>
        Those are design choices, and they are yours to make. A library that rejects a
        &ldquo;wrong&rdquo; universe is a library that decides what your game is about.
      </blockquote>

      <p>
        The one you most likely care about is connectivity — and because it is a judgement call, it
        is offered as a question rather than enforced as a rule:
      </p>

      <CodeBlock
        code={`const parts = connectedComponents(galaxy)
if (parts.length > 1) throw new Error('Stranded systems')   // your rule, your call`}
      />

      <Heading level={3} id="all-errors">
        Every error, not the first
      </Heading>
      <p>
        <Code>GalaxyValidationError.issues</Code> holds <em>all</em> the problems found, each with
        the path of the offending value. Fixing five mistakes should take one run, not five.
      </p>

      <p>
        Each of them once, too. A system with no id is reported for that, and not for every planet
        inside it; a lane with no ends points at two unknown systems, and is not also a loop. An
        issue that disappears by itself only buries the one to fix.
      </p>

      <CodeBlock
        code={`// GalaxyValidationError: Invalid universe (3 problem(s)):
//   • systems[0].planets[1].orbit: must be strictly positive
//   • systems[2].id: duplicate id: "vega"
//   • lanes[4].to: unknown system: "nowhere"`}
      />

      <Heading id="frozen">Frozen terrain</Heading>
      <p>
        A <Code>Galaxy</Code> describes what the world <em>is</em>, never what is happening in it.
        No ownership, no stock, no visited flag.
      </p>

      <p>That single rule pays for itself repeatedly:</p>

      <ul>
        <li>
          <strong>an index never goes stale</strong>, because the thing it indexes never changes;
        </li>
        <li>
          <strong>a save file is small</strong> — your state, not a copy of the universe;
        </li>
        <li>
          <strong>a generated universe rebuilds from its seed</strong>, so you can ship the recipe
          instead of the result;
        </li>
        <li>
          <strong>nothing needs to be defensively cloned</strong>, because nothing writes — and{' '}
          <Code>createGalaxy()</Code> copies every object and array of your description, so the
          galaxy cannot change behind your back when that description does.
        </li>
      </ul>

      <p>
        The practical shape of this is in{' '}
        <Link href={routes.page('starmap', 'recipes')}>Keep game state alongside</Link>.
      </p>

      <Heading id="tradeoffs">What this costs you</Heading>
      <p>
        Every one of these lines buys something and costs something. Being honest about the second
        half:
      </p>

      <ul>
        <li>
          <strong>You write the generator.</strong> There is no{' '}
          <Code>generateGalaxy(seed, 40)</Code> to call on day one. The Quickstart is longer than it
          would be otherwise.
        </li>
        <li>
          <strong>You write the renderer</strong>, or reach for{' '}
          <Link href={routes.library('starmap-render')}>starmap-render</Link>. The library hands you
          numbers, not pixels.
        </li>
        <li>
          <strong>An invalid-but-accepted universe is on you.</strong> Overlapping orbits will not
          be caught. If your game cares, assert it yourself.
        </li>
        <li>
          <strong>Circles only.</strong> No ellipses, no inclination, no n-body anything. If you are
          writing an orbital-mechanics simulator, this is the wrong model.
        </li>
      </ul>

      <p>
        If those trades sound wrong for what you are building, that is useful information early —
        which is the point of writing them down.
      </p>
    </>
  )
}
