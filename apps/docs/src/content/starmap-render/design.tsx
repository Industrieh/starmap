import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { routes } from '../../site/route'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'strings', title: 'Strings, not components', level: 2 },
  { id: 'no-interaction', title: 'No interaction', level: 2 },
  { id: 'pure', title: 'A drawing is a pure function', level: 2 },
  { id: 'separate', title: 'Why two packages', level: 2 },
  { id: 'svg', title: 'Why SVG', level: 2 },
  { id: 'tradeoffs', title: 'What this costs you', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        Four decisions shape this package, and each one closes a door on purpose. Here is what is
        behind each door, and what you get for not opening it.
      </p>

      <Heading id="strings">Strings, not components</Heading>
      <p>
        The obvious API would be{' '}
        <Code>
          &lt;StarSystem system={'{'}sol{'}'} /&gt;
        </Code>
        . It would also pick a framework for you, and then a version of it, and then a rendering
        model.
      </p>

      <blockquote>
        A component is consumed in one place. A string is consumed everywhere.
      </blockquote>

      <p>What a string buys, concretely:</p>

      <ul>
        <li>
          <strong>It works on a server.</strong> No DOM, no jsdom, no headless browser — render
          where the data is and send an image.
        </li>
        <li>
          <strong>It works in a worker.</strong> Off the main thread, for a galaxy big enough to
          matter.
        </li>
        <li>
          <strong>It works as a file.</strong> A build script that writes assets needs no runtime at
          all.
        </li>
        <li>
          <strong>It works in every framework</strong>, including the one you switch to next year.
        </li>
      </ul>

      <p>
        The cost is one line of glue at the boundary — <Code>innerHTML</Code>,{' '}
        <Code>dangerouslySetInnerHTML</Code>, <Code>Bun.write</Code>. See{' '}
        <Link href={routes.page('starmap-render', 'framing', 'embedding')}>
          Four ways to embed it
        </Link>
        .
      </p>

      <Heading id="no-interaction">No interaction</Heading>
      <p>
        Pan, zoom, selection, hover, the clock — none of it is here. Not because it is hard, but
        because it is <strong>application state</strong>, and every project holds it differently:
        React state, a store, a game loop, a server session.
      </p>

      <p>
        A package that owned the camera would have to own the event handling, then the state
        container, then the framework. So instead it draws <strong>one frame for one moment</strong>{' '}
        and labels everything it draws:
      </p>

      <CodeBlock
        copy={false}
        code={`<g data-layer="planets">
  <g data-kind="planet" data-id="sol-p1">…</g>
</g>`}
      />

      <p>
        Three attributes are the whole interaction API. They are enough for click, hover, selection,
        layer toggling and pan-zoom — the{' '}
        <Link href={routes.page('starmap-render', 'interactivity')}>guide</Link> builds all five,
        and none of them needs the package to change.
      </p>

      <Heading id="pure">A drawing is a pure function</Heading>
      <p>
        Same data, same <Code>t</Code>, same theme, same string — byte for byte. No clock, no{' '}
        <Code>Math.random()</Code>, no ambient state anywhere in the package.
      </p>

      <p>That is not purity for its own sake. It is what makes four things possible:</p>

      <ul>
        <li>
          <strong>caching</strong>, including HTTP caching, because the same request really does
          produce the same bytes;
        </li>
        <li>
          <strong>snapshot tests</strong>, which would be worthless against a moving target;
        </li>
        <li>
          <strong>diffing two drawings</strong> to see what a change did;
        </li>
        <li>
          <strong>a server and a client agreeing</strong> without exchanging anything but{' '}
          <Code>t</Code>.
        </li>
      </ul>

      <Callout title="Even the backdrop is deterministic">
        The decorative star field is seeded, so it does not flicker between frames. And it runs on{' '}
        <em>its own</em> seed rather than the galaxy&apos;s — otherwise changing the number of
        background stars would shift the whole universe a generator produced.
      </Callout>

      <Heading id="separate">Why two packages</Heading>
      <p>One line, and it is the reason this package exists at all:</p>

      <blockquote>No colour in the core, and no world fact in the theme.</blockquote>

      <p>
        A <Code>color</Code> field in the model looks convenient and forces a UI decision at the
        moment you are describing your world. It stops being usable the day the project needs a
        light theme, a colourblind mode, or a brand palette — and by then it is in every save file.
      </p>

      <p>
        The other direction matters just as much. This package never asks for a field to be added to
        the model for the sake of a drawing. If a value describes the universe, it belongs to the
        core; if it describes the picture, it belongs to the theme.
      </p>

      <Callout title="Two mechanisms enforce it, so it does not rely on review">
        A purity test walks every source file and rejects any import that is not the core or a
        relative path, plus browser globals, <Code>Math.random</Code> and <Code>Date</Code>. And the
        TypeScript config drops <Code>DOM</Code> from <Code>lib</Code>, so a stray{' '}
        <Code>document.</Code> does not compile.
      </Callout>

      <Heading id="svg">Why SVG</Heading>
      <p>
        Canvas would be the other obvious choice. SVG wins here for reasons that are specific to
        what this draws:
      </p>

      <ul>
        <li>
          <strong>It is text.</strong> Which is what makes the whole strings-not-components decision
          available in the first place.
        </li>
        <li>
          <strong>It scales for free.</strong> One document is a thumbnail and a wall map — the{' '}
          <Code>viewBox</Code> does the work, and zooming costs one attribute write.
        </li>
        <li>
          <strong>It is inspectable.</strong> <Code>data-id</Code> in the DOM means the browser does
          your hit-testing. On a canvas you would write that yourself, in world coordinates, per
          object.
        </li>
        <li>
          <strong>It is accessible.</strong> A <Code>&lt;title&gt;</Code> and a <Code>role</Code>{' '}
          are announced. A canvas is an opaque rectangle.
        </li>
      </ul>

      <p>
        Canvas wins on raw object count. If you are drawing a hundred thousand stars at sixty frames
        a second, this is the wrong tool — and the core, which knows nothing about rendering, is
        still the right one.
      </p>

      <Heading id="tradeoffs">What this costs you</Heading>
      <p>Being honest about the other half of each decision:</p>

      <ul>
        <li>
          <strong>You write the glue.</strong> No component to drop in. One line, but it is a line.
        </li>
        <li>
          <strong>You write the interaction.</strong> Click, hover, pan and zoom are yours — the
          guide makes them short, not free.
        </li>
        <li>
          <strong>Rebuilding a string per frame has a ceiling.</strong> Fine for one system, not for
          twelve. Past that you keep the SVG in the DOM and move groups yourself, which costs you
          the determinism that made the package pleasant.
        </li>
        <li>
          <strong>SVG has a ceiling too.</strong> Tens of thousands of elements is where a browser
          starts to struggle, and a very large galaxy gets there.
        </li>
        <li>
          <strong>No layout engine.</strong> Labels are placed by a simple rule, and in a dense
          system they can overlap. There is no collision avoidance, because doing it properly is a
          package of its own.
        </li>
      </ul>

      <p>
        If those trades sound wrong for what you are building, that is useful to know early — which
        is why they are written down rather than discovered.
      </p>
    </>
  )
}
