import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { routes } from '../../site/route'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'map', title: 'The map', level: 2 },
  { id: 'pipeline', title: 'The pipeline', level: 2 },
  { id: 'svg-ts', title: 'One file writes tags', level: 2 },
  { id: 'content-split', title: 'Why every renderer comes in two', level: 2 },
  { id: 'root-name', title: 'A file named root.ts', level: 2 },
  { id: 'adding', title: 'Adding something', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        How the source is laid out and where a change belongs. Seven files, about 1,700 lines
        including the comments.
      </p>

      <Heading id="map">The map</Heading>
      <CodeBlock
        language="text"
        copy={false}
        code={`src/
  index.ts          the public surface — exports, and nothing else
  core/
    theme.ts        the colours, and how a ThemeInput resolves
    geometry.ts     framing, the scales, precision, arcs, the decorative backdrop
    svg.ts          the string primitives: el, group, text, num, escapeXml
    root.ts         the <svg> element that wraps a drawing
    system.ts       drawing one system
    galaxy.ts       drawing the whole map`}
      />

      <p>
        That is also the reading order. Each file opens with a header comment explaining what it is
        for, and each one only knows about the ones above it.
      </p>

      <PropsTable
        label="The modules"
        rows={[
          {
            name: 'theme.ts',
            type: 'imports nothing',
            description: 'Entirely standalone — colours know nothing about drawing.',
          },
          {
            name: 'geometry.ts',
            type: 'imports: the core',
            description: (
              <>
                <Code>hashSeed</Code>, <Code>mulberry32</Code>, <Code>round</Code>,{' '}
                <Code>toRad</Code>. Framing, arcs, how many decimals a view needs, and the scales —{' '}
                <Code>systemScale()</Code> and <Code>galaxyScale()</Code>, exported so an overlay
                can size itself like the drawing.
              </>
            ),
          },
          {
            name: 'svg.ts',
            type: 'the core, geometry',
            description: 'The only file that writes a tag, as precisely as geometry.ts says.',
          },
          {
            name: 'root.ts',
            type: 'geometry, svg',
            description: 'Wraps finished layers. Knows nothing about what is inside them.',
          },
          {
            name: 'system.ts',
            type: 'all of the above',
            description: 'The largest file, and the only one that knows what a planet looks like.',
          },
          {
            name: 'galaxy.ts',
            type: 'all of the above',
            description: 'Its sibling. Shares no drawing code with it, on purpose.',
          },
        ]}
      />

      <Callout title="system.ts and galaxy.ts share nothing but primitives">
        They draw different things at different scales — a planet has a real radius, a system dot is
        a fraction of the view. Factoring their <Code>draw*</Code> functions together would produce
        one function with a flag, which is how a renderer becomes unreadable.
      </Callout>

      <Heading id="pipeline">The pipeline</Heading>
      <p>Both renderers have the same shape, and it is four steps long:</p>

      <CodeBlock
        language="text"
        copy={false}
        code={`  options
     │
     ├─► resolveTheme(input)        a complete Theme (a resolved one passes as is)
     ├─► systemViewBox(system)      the frame, in world units
     ├─► systemScale(view)          glyph, stroke and label sizes, from the frame
     ├─► svgPrimitives(view)        el, group, text… as precise as the frame needs
     └─► systemPositions(system, t) where everything is  ← from the core
             │
             ▼
     draw each requested layer      an array of strings — every layer unless
     in SYSTEM_LAYERS order         options.layers names a subset
             │
             ▼
     drop the empty ones, join      the content
             │
             ▼
     svgDocument(view, content)     the <svg> around it`}
      />

      <p>
        The theme, the scale, the primitives and the id prefix travel together, in one object the
        code calls the <Code>Pen</Code>: a <Code>draw*</Code> function takes its data, then the pen.
      </p>

      <p>
        No state, no mutation, no second pass. A layer left out of <Code>layers</Code> is never
        computed, and a layer that produces nothing is dropped before the join, which is why an
        empty group is never emitted.
      </p>

      <Heading id="svg-ts">One file writes tags</Heading>
      <p>
        <Code>svg.ts</Code> is the only place in the package where a <Code>&lt;</Code> character is
        written. That is deliberate, and it is what makes two mistakes impossible rather than merely
        discouraged:
      </p>

      <ul>
        <li>
          <strong>Forgetting to escape.</strong> Every name in a galaxy is user data. A drawing
          function never builds a tag itself, so it cannot skip <Code>escapeXml()</Code>.
        </li>
        <li>
          <strong>Forgetting to round.</strong> Coordinates come out of trigonometry.{' '}
          <Code>num()</Code> catches them all — including <Code>NaN</Code>, which becomes{' '}
          <Code>0</Code> rather than the string <Code>NaN</Code> that no SVG reader accepts. How
          much it rounds depends on the view: two decimals are plenty in a system 300 units across,
          and make every stroke <Code>0</Code> wide in one 4 units across. So the drawings take
          their <Code>el()</Code> from <Code>svgPrimitives(view)</Code>, which knows.
        </li>
      </ul>

      <CodeBlock
        code={`el('circle', { r: 4.005, fill: '#fff' })      // '<circle r="4" fill="#fff"/>'
el('circle', { r: 1, hidden: false })         // '<circle r="1"/>'  — false drops the attribute
num(130.00000000000003)                       // '130'
num(NaN)                                      // '0'
dash(3.2624999999999997, 4)                   // '3.26 4'
escapeXml('Ohm & <Sons>')                     // 'Ohm &amp; &lt;Sons&gt;'
group({ id: 'x' }, ['', ''])                  // ''  — an empty group is not emitted
svgPrimitives(view).num(1 / 3)                // '0.33', or '0.3333' in a view 4 units across`}
      />

      <Callout tone="warn" title="A change here reaches every drawing">
        Which is why a change to <Code>svg.ts</Code> comes with its tests first, and the change to
        the callers second.
      </Callout>

      <Heading id="content-split">Why every renderer comes in two</Heading>
      <p>
        <Code>renderSystem()</Code> and <Code>renderSystemContent()</Code> are the same drawing,
        wrapped differently. The split exists because of one use case:
      </p>

      <ul>
        <li>
          <strong>An application that pans and zooms owns the root element</strong>, because pan and
          zoom <em>are</em> the <Code>viewBox</Code>. It needs the layers, not a document.
        </li>
        <li>
          <strong>Everything else wants a document</strong> — a file, an <Code>&lt;img&gt;</Code>, a
          server response.
        </li>
      </ul>

      <p>
        So the content function is the real one, and the document function is three lines around it:
      </p>

      <CodeBlock
        code={`export function renderSystem(system: StarSystem, options: RenderSystemOptions = {}): string {
  const view = systemViewBox(system, options.margin ?? SYSTEM_MARGIN)
  return svgDocument(view, renderSystemContent(system, options), options)
}`}
      />

      <p>
        <Code>systemViewBox()</Code> is exported for the same reason — an application owning the
        root element still wants the framing the package would have chosen.
      </p>

      <Heading id="root-name">A file named root.ts</Heading>
      <p>
        It wraps a drawing in an <Code>&lt;svg&gt;</Code> element, so it should be called{' '}
        <Code>document.ts</Code>. It is not, and the reason is worth knowing before you rename it:
      </p>

      <Callout title="The purity test rejects the word document">
        Anywhere in the sources, <strong>import paths included</strong> — because that is how you
        catch a stray <Code>document.querySelector</Code> in a package that must never touch the
        DOM. A file named <Code>document.ts</Code> would make every import of it a false positive,
        and the check is worth more than the better file name.
      </Callout>

      <Heading id="adding">Adding something</Heading>
      <p>Four common changes, and what each one touches.</p>

      <p>
        <strong>Change how an object looks</strong> — the matching <Code>draw*</Code> function in{' '}
        <Code>system.ts</Code> or <Code>galaxy.ts</Code>. Then{' '}
        <Link href={routes.page('starmap-render', 'recipes', 'looking')}>look at it</Link>: a visual
        change needs eyes on it, not only a green test run. Sizes go through <Code>pen.scale</Code>{' '}
        — <Code>systemScale()</Code>&apos;s <Code>u</Code>, <Code>k</Code>, <Code>font</Code>, or{' '}
        <Code>galaxyScale()</Code> on the map — never in absolute units, and tags through{' '}
        <Code>pen.svg</Code>.
      </p>

      <p>
        <strong>Add a colour</strong> — it goes in <Code>theme.ts</Code>, in <strong>both</strong>{' '}
        <Code>Theme</Code> and <Code>ThemeInput</Code>, with a value in <Code>DEFAULT_THEME</Code>.
        A new keyed table also needs merging in <Code>resolveTheme()</Code> and a required{' '}
        <Code>default</Code> entry.
      </p>

      <p>
        <strong>Add a render option</strong> — the options interface, then the destructuring at the
        top of <Code>renderXContent()</Code> with its default value. An option that only one of the
        two renderers honours is a smell; if it applies to both, put it in both.
      </p>

      <p>
        <strong>Add a drawable object</strong> — a <Code>draw*</Code> function returning a string,
        and its place in the layer order: <Code>SYSTEM_LAYERS</Code> or <Code>GALAXY_LAYERS</Code>,
        and the <Code>SystemLayer</Code> or <Code>GalaxyLayer</Code> type. Order <em>is</em> the
        composition. Give its group a <Code>data-kind</Code> and a <Code>data-id</Code> so an
        application can find it, and its colour a home in the theme.
      </p>

      <p>
        The full checklists, with the tests and docs each change needs, are in{' '}
        <Link href={routes.page('starmap-render', 'contributing')}>Contributing</Link>.
      </p>
    </>
  )
}
