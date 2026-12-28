import { renderSystem, renderSystemContent } from '@industrieh/starmap-render'
import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { RenderCompare, RenderPreview } from '../../site/drawing'
import { routes } from '../../site/route'
import type { TocEntry } from '../registry'
import { SOL } from './fixture'

const T = 4

// Each drawing below names its own prefix even though most need none: the same
// Sol appears on this page several times, and that is the one case where two
// drawings could share gradient ids.

const DEFAULT_MARGIN = renderSystem(SOL, { t: T, idPrefix: 'fr-default' })
const LETTERBOXED = renderSystem(SOL, { t: T, idPrefix: 'fr-letterbox' })
const NO_MARGIN = renderSystem(SOL, { t: T, idPrefix: 'fr-crop', margin: 0 })
const BIG_MARGIN = renderSystem(SOL, { t: T, idPrefix: 'fr-room', margin: 1.2 })
const TITLED = renderSystem(SOL, {
  t: T,
  idPrefix: 'fr-titled',
  title: `${SOL.name} — ${SOL.planets.length} planets`,
})

/** The first id that a system called `alpha centauri` declares, read in its drawing. */
const ODD_ID = /id="([^"]+)"/.exec(
  renderSystemContent({ ...SOL, id: 'alpha centauri' }, { layers: ['defs'] }),
)?.[1]

export const toc: readonly TocEntry[] = [
  { id: 'world-units', title: 'Nothing is ever a pixel', level: 2 },
  { id: 'viewbox', title: 'The two viewBoxes', level: 2 },
  { id: 'margins', title: 'Margins', level: 3 },
  { id: 'size', title: 'Giving it a size', level: 2 },
  { id: 'letterbox', title: 'Why the background is oversized', level: 2 },
  { id: 'embedding', title: 'Four ways to embed it', level: 2 },
  { id: 'ids', title: 'Two drawings on one page', level: 2 },
  { id: 'a11y', title: 'Accessibility', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        How a drawing decides what to show, how it scales to the space it is given, and the four
        places a string can go.
      </p>

      <Heading id="world-units">Nothing is ever a pixel</Heading>
      <p>
        Every coordinate the renderer writes is in <strong>world units</strong> — the same units
        your galaxy is described in. A planet at <Code>orbit: 150</Code> is drawn at 150.
      </p>

      <blockquote>
        The viewBox does the scaling. That is the whole reason one string is both a 32-pixel
        thumbnail and a full-screen map.
      </blockquote>

      <p>
        Which means resizing costs nothing: the same document, in a bigger box, is bigger. There is
        no re-render, no recalculation, no second string.
      </p>

      <Heading id="viewbox">The two viewBoxes</Heading>
      <p>Each renderer frames differently, because a system and a galaxy are shaped differently.</p>

      <Heading level={3} id="margins">
        Margins
      </Heading>
      <PropsTable
        label="The default margins"
        rows={[
          {
            name: 'systemViewBox',
            type: '(system, margin?) => ViewBox',
            default: 'SYSTEM_MARGIN = 0.45',
            description: (
              <>
                Square, centred on the origin — a system&apos;s star is always at{' '}
                <Code>(0, 0)</Code>. The span is <Code>outerLimit</Code> plus the margin, as a
                fraction of it.
              </>
            ),
          },
          {
            name: 'galaxyViewBox',
            type: '(galaxy, margin?) => ViewBox',
            default: 'GALAXY_MARGIN = 0.12',
            description: (
              <>
                The bounding box of the systems, plus a margin as a fraction of the largest
                dimension. <strong>Not centred</strong> — a galaxy keeps the coordinates you gave
                it.
              </>
            ),
          },
        ]}
      />

      <CodeBlock
        code={`import { systemViewBox, galaxyViewBox, viewBoxAttr } from '@industrieh/starmap-render'

// Sol's outerLimit is 300, and the default margin adds 45%.
systemViewBox(system)
// { x: -435, y: -435, w: 870, h: 870 }

systemViewBox(system, 0)          // crop to the outermost object
// { x: -300, y: -300, w: 600, h: 600 }

// Two systems at (0,0) and (420,160).
galaxyViewBox(galaxy)
// { x: -50.4, y: -50.4, w: 520.8, h: 260.8 }   ← wider than tall, like the galaxy

viewBoxAttr(systemViewBox(system))   // '-435 -435 870 870'`}
      />

      <p>
        <Code>viewBoxAttr()</Code> writes two decimals, and more in a view under 100 units across. A
        map you zoom far into therefore keeps moving smoothly, instead of jumping by hundredths of a
        unit.
      </p>

      <RenderCompare
        left={{
          svg: NO_MARGIN,
          alt: 'The Sol system cropped tight to its gate orbit, with no margin around it.',
          label: (
            <>
              <Code>margin: 0</Code> — cropped to the outermost object, which here is the
              gate&apos;s orbit.
            </>
          ),
        }}
        right={{
          svg: DEFAULT_MARGIN,
          alt: 'The Sol system with the default margin around it.',
          label: (
            <>
              The default <Code>0.45</Code>. The same drawing, with room to breathe around it.
            </>
          ),
        }}
      />

      <Callout title="A bigger margin is how you leave room for your own overlay">
        Ship names, range circles, a selection ring — anything you draw yourself needs somewhere to
        go. Raising the margin gives it space without touching the model.
      </Callout>

      <RenderPreview
        svg={BIG_MARGIN}
        alt="The Sol system small in the middle of the frame, a wide empty margin around it."
        height="sm"
        code={`renderSystem(system, { margin: 1.2 })`}
        caption="margin: 1.2 — the system now occupies less than half the frame, and everything outside it is yours."
      />

      <p>Two degenerate cases are handled rather than left to break:</p>

      <ul>
        <li>
          a system whose <Code>outerLimit</Code> is <Code>0</Code> or nonsense frames at{' '}
          <Code>100</Code>;
        </li>
        <li>
          a galaxy with one system has no size to frame: it gets a view 200 units across, centred on
          that system. Several systems in a straight line would give a box with no width or no
          height, which renders as nothing, so the thin side is widened.
        </li>
      </ul>

      <Heading id="size">Giving it a size</Heading>
      <p>
        By default the root <Code>&lt;svg&gt;</Code> carries no <Code>width</Code> and no{' '}
        <Code>height</Code>, so it fills whatever container it is put in. Pass them when you want a
        fixed size:
      </p>

      <CodeBlock
        code={`renderSystem(system)                              // fills its box
renderSystem(system, { width: 700, height: 700 }) // exactly 700×700 pixels`}
      />

      <p>
        The document is always <Code>preserveAspectRatio=&quot;xMidYMid meet&quot;</Code>: the
        drawing is centred, and scaled until it fits entirely. It is never cropped and never
        stretched.
      </p>

      <Heading id="letterbox">Why the background is oversized</Heading>
      <p>
        This is the one piece of the output that looks like a mistake and is not. The background
        rectangle is <strong>three times the viewBox</strong>, centred on it:
      </p>

      <CodeBlock
        copy={false}
        code={`viewBox="-435 -435 870 870"
<rect x="-1305" y="-1305" width="2610" height="2610" fill="#070b16"/>
       ↑ three times as wide, and offset by one viewBox`}
      />

      <p>
        The reason is <Code>preserveAspectRatio</Code>. When the box you give a drawing does not
        have the same shape as its <Code>viewBox</Code>, the renderer letterboxes it — and{' '}
        <strong>those bands sit outside the viewBox</strong>. A rectangle of exactly the right size
        would leave them transparent, showing the page through them.
      </p>

      <Callout title="What you would see without it">
        A square system drawn in a wide container would have two vertical strips of your page&apos;s
        own background down the sides. It reads as a rendering bug, and it is the first thing you
        notice on a non-square container — which is why it is worth testing one.
      </Callout>

      <RenderPreview
        svg={LETTERBOXED}
        alt="The Sol system in a frame wider than it is tall, its dark background running edge to edge."
        height="sm"
        caption="This frame is wider than it is tall, and the system inside it is square — so it is letterboxed. The reason you cannot tell is the oversized rectangle: the dark background runs edge to edge instead of stopping at the viewBox."
      />

      <Heading id="embedding">Four ways to embed it</Heading>
      <p>It is a string, so there is no single right answer.</p>

      <CodeBlock
        code={`// 1. A file — the drawing is standalone, xmlns and all.
await Bun.write('sol.svg', renderSystem(system))

// 2. Inline in a page — the SVG becomes part of the DOM, so CSS and
//    event listeners reach inside it. This is what you want for interaction.
container.innerHTML = renderSystem(system)

// 3. An <img> — the browser never parses it into your document. Cheapest,
//    isolated from your CSS, and nothing inside is clickable.
img.src = \`data:image/svg+xml,\${encodeURIComponent(renderSystem(system))}\`

// 4. A server response — rendered where the data is, cached like an image.
return new Response(renderSystem(system), {
  headers: { 'content-type': 'image/svg+xml' },
})`}
      />

      <PropsTable
        label="The ways to embed a drawing"
        rows={[
          {
            name: 'File',
            type: 'standalone',
            description: 'Assets, exports, documentation. Open it in anything.',
          },
          {
            name: 'Inline',
            type: 'in the DOM',
            description: (
              <>
                The only one where <Code>data-id</Code> is reachable. Costs a parse per render.
              </>
            ),
          },
          {
            name: 'data: URI',
            type: 'isolated',
            description:
              'Cheap and safe, but a sealed box: no clicks, no hover, no styling from outside.',
          },
          {
            name: 'Response',
            type: 'server-rendered',
            description: 'Cacheable like any image. The client ships no renderer at all.',
          },
        ]}
      />

      <Callout tone="warn" title="encodeURIComponent, not raw">
        A raw SVG in a <Code>data:</Code> URI breaks on the first <Code>#</Code> — which every hex
        colour in the theme contains. Encode it, always.
      </Callout>

      <Heading id="ids">Two drawings on one page</Heading>
      <p>
        A drawing declares gradients in <Code>&lt;defs&gt;</Code>, and{' '}
        <strong>SVG ids are global to the page</strong>. Two drawings inlined side by side with the
        same prefix would both reference the first one&apos;s gradients — and the gradients carry
        the star&apos;s colour, so the second would wear the first one&apos;s.
      </p>

      <p>
        That is why a system&apos;s prefix defaults to <Code>starmap-</Code> followed by its own id:
        two different systems never collide, with nothing to pass. The one case left is the{' '}
        <em>same</em> system drawn twice, in themes that change its gradients — its star colours, or{' '}
        <Code>light</Code> and <Code>shade</Code>.
      </p>

      <CodeBlock
        code={`// Two systems: nothing to do.
container.innerHTML = renderSystem(sol) + renderSystem(vega)
// → #starmap-sol-glow and #starmap-vega-glow

// The same system twice, its star recoloured in one: give that one a prefix.
container.innerHTML =
  renderSystem(sol) +
  renderSystem(sol, { theme: { stars: { G: '#ff9d5c' } }, idPrefix: 'sol-warm' })`}
      />

      <p>
        A prefix is cleaned up on the way in: anything but ASCII letters, digits, <Code>-</Code> and{' '}
        <Code>_</Code> becomes <Code>_</Code>, a leading non-letter gets one in front, and a short
        hash of the original follows — a system called <Code>alpha centauri</Code> declares{' '}
        <Code>#{ODD_ID}</Code>, not a broken reference, and two ids written in Cyrillic or in
        Chinese do not end up as the same run of <Code>_</Code>. The galaxy map keeps a fixed
        default, <Code>starmap</Code>; two maps on one page need prefixes of their own only if their
        themes differ.
      </p>

      <Callout title="It only matters when inlining">
        A <Code>data:</Code> URI and an <Code>&lt;img&gt;</Code> each get their own document, so ids
        cannot collide. This is an inline-SVG problem exclusively.
      </Callout>

      <Heading id="a11y">Accessibility</Heading>
      <p>
        Pass <Code>title</Code> and the document gains a <Code>&lt;title&gt;</Code> child and{' '}
        <Code>role=&quot;img&quot;</Code> — which is what makes a screen reader announce it instead
        of skipping it.
      </p>

      <CodeBlock
        code={`renderSystem(system, { title: \`\${system.name} — \${system.planets.length} planets\` })

// <svg … role="img">
//   <title>Sol — 2 planets</title>`}
      />

      <RenderPreview
        svg={TITLED}
        alt="The Sol system."
        height="sm"
        caption="Visually identical, and announced as “Sol — 2 planets” instead of skipped. Hover it and your browser will show the title too."
      />

      <p>
        Without it there is no <Code>role</Code> and no title, which is the right default for a
        purely decorative drawing. Say something useful, or say nothing.
      </p>

      <p>
        An interactive drawing wants something else again. <Code>role=&quot;img&quot;</Code>{' '}
        presents the drawing as one picture and hides everything inside it from assistive technology
        — the right call for an illustration, the wrong one for a map whose systems can be selected.
        Pass <Code>role: false</Code> to keep the title and drop the role, then make the objects
        reachable yourself:
      </p>

      <CodeBlock
        code={`renderSystem(system, { title: 'Sol', role: false })   // a <title>, no role="img"`}
      />

      <p>
        Colour is not the only channel:{' '}
        <Link href={routes.page('starmap-render', 'theming', 'routes')}>route styles</Link> carry
        distinct dash patterns for the same reason.
      </p>
    </>
  )
}
