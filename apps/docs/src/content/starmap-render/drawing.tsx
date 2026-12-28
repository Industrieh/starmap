import { indexSystems } from '@industrieh/starmap'
import { renderGalaxy, renderSystem } from '@industrieh/starmap-render'
import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { RenderCompare, RenderPreview } from '../../site/drawing'
import { routes } from '../../site/route'
import { outlineElement } from '../../site/svg-outline'
import type { TocEntry } from '../registry'
import { GALAXY, RIGEL, SOL } from './fixture'

const T = 4

const FULL = renderSystem(SOL, { t: T, idPrefix: 'dr-full' })
const BARE = renderSystem(SOL, { t: T, idPrefix: 'dr-bare', backdrop: 0, labels: false })
const GATE_LABELLED = renderSystem(SOL, {
  t: T,
  idPrefix: 'dr-gate',
  systems: indexSystems(GALAXY),
})
const MAP = renderGalaxy(GALAXY, { idPrefix: 'dr-map' })
const EMPTY_SYSTEM = renderSystem(RIGEL, { idPrefix: 'dr-empty' })

/** What a planet's group holds, in emitted order — folded from the real output. */
const PLANET_PARTS: readonly [test: (tag: string) => boolean, note: string][] = [
  [(tag) => tag.startsWith('<ellipse'), 'the ring of a giant'],
  [(tag) => tag.includes('-shade)'), 'the shading'],
  [(tag) => tag.startsWith('<circle') && tag.includes('stroke='), 'the habitable ring'],
  [(tag) => tag.startsWith('<circle'), 'the disc'],
  [(tag) => tag.startsWith('<text'), 'the label'],
  [(tag) => tag.includes('data-kind="station"'), 'a station, placed relative to its planet'],
]

const PLANET_LISTING = outlineElement(renderSystem(SOL, { t: T }), {
  match: (tag) => tag.includes('data-id="sol-p1"'),
  parentOf: (tag) => tag.includes('data-layer="planets"'),
  note: (tag) => PLANET_PARTS.find(([test]) => test(tag))?.[1],
})

export const toc: readonly TocEntry[] = [
  { id: 'layers', title: 'Order is the composition', level: 2 },
  { id: 'system-layers', title: 'The system layers', level: 3 },
  { id: 'galaxy-layers', title: 'The galaxy layers', level: 3 },
  { id: 'scale', title: 'Two kinds of size', level: 2 },
  { id: 'objects', title: 'How each object is built', level: 2 },
  { id: 'star', title: 'The star', level: 3 },
  { id: 'planets', title: 'Planets and stations', level: 3 },
  { id: 'gates', title: 'Gates', level: 3 },
  { id: 'fields', title: 'Asteroid fields', level: 3 },
  { id: 'galaxy-objects', title: 'Systems and lanes', level: 3 },
  { id: 'empty', title: 'The empty cases', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        What the renderer actually puts on screen: the layers, the order they are stacked in, and
        how each object is constructed out of circles and paths.
      </p>

      <Heading id="layers">Order is the composition</Heading>
      <p>
        SVG has no <Code>z-index</Code>. What is written later is drawn on top — so the order of the
        layers <em>is</em> the composition, and changing it is a visual change.
      </p>

      <blockquote>
        Each layer is a <Code>&lt;g&gt;</Code> carrying its name in <Code>data-layer</Code>. That
        attribute is not decoration: it is how an application dims, hides or restyles a whole class
        of thing without the package knowing anything about it.
      </blockquote>

      <RenderCompare
        left={{
          svg: FULL,
          alt: 'The Sol system with every layer drawn: backdrop stars, orbits, fields, the star, planets, the gate and their labels.',
          label: <>Everything on. This is the default.</>,
        }}
        right={{
          svg: BARE,
          alt: 'The same Sol system without the backdrop stars and without any label.',
          label: (
            <>
              <Code>{`{ backdrop: 0, labels: false }`}</Code> — the same drawing without the
              backdrop layer and without the labels, which is the easiest way to see what the rest
              is doing.
            </>
          ),
        }}
      />

      <Heading level={3} id="system-layers">
        The system layers
      </Heading>
      <p>
        Bottom to top, exactly as they are emitted — and as <Code>SYSTEM_LAYERS</Code> lists them.
        The <Code>layers</Code> option draws a subset, still in this order; only <Code>routes</Code>{' '}
        and <Code>planets</Code> depend on <Code>t</Code>, so an animation can draw the others once.
      </p>

      <PropsTable
        label="The layers of a system"
        rows={[
          {
            name: 'defs',
            type: 'not a layer',
            description: (
              <>
                Three radial gradients — the star&apos;s halo, its core, and the shading on a
                planet. Their ids are prefixed, see <Code>idPrefix</Code>.
              </>
            ),
          },
          {
            name: 'background',
            type: 'a bare <rect>',
            description: (
              <>
                Fills the view. Three times the <Code>viewBox</Code> and centred on it, on purpose —{' '}
                <Link href={routes.page('starmap-render', 'framing', 'letterbox')}>
                  the letterboxing story
                </Link>
                .
              </>
            ),
          },
          {
            name: 'backdrop',
            type: 'data-layer',
            description: 'The decorative star field. Seeded, so it never flickers between frames.',
          },
          {
            name: 'orbits',
            type: 'data-layer',
            description: 'The circles planets and gates travel on.',
          },
          {
            name: 'fields',
            type: 'data-layer',
            description: 'Asteroid belts and clusters, with their rocks.',
          },
          {
            name: 'routes',
            type: 'data-layer',
            description:
              'Local routes, each stroked with its own dash pattern, each a line carrying data-kind="route" and its data-id.',
          },
          {
            name: 'star',
            type: 'data-layer',
            description:
              'Its halo and its disc. The one layer that is a single object, so its group carries data-kind="star" and its data-id too.',
          },
          {
            name: 'planets',
            type: 'data-layer',
            description: 'Planets, their stations, their labels.',
          },
          {
            name: 'gates',
            type: 'data-layer',
            description: 'Last, so a gate is never hidden behind a planet that drifts over it.',
          },
        ]}
      />

      <Heading level={3} id="galaxy-layers">
        The galaxy layers
      </Heading>
      <p>Shorter, because at galaxy scale there is less to say:</p>

      <PropsTable
        label="The layers of a galaxy"
        rows={[
          {
            name: 'defs',
            type: 'not a layer',
            description: (
              <>
                One radial gradient, the halo every system dot shares — <Code>theme.light</Code> at
                its centre. Its id is prefixed, see <Code>idPrefix</Code>.
              </>
            ),
          },
          { name: 'background', type: 'a bare <rect>', description: 'Same as above.' },
          {
            name: 'backdrop',
            type: 'data-layer',
            description:
              'The star field, sown around the centre of the view and across its longer side — wherever your coordinates put the galaxy.',
          },
          {
            name: 'lanes',
            type: 'data-layer',
            description: 'The hyperlane network. Highlighted lanes are drawn in the same layer.',
          },
          {
            name: 'systems',
            type: 'data-layer',
            description: 'A dot per system, its faction ring, its halo, its label.',
          },
        ]}
      />

      <RenderPreview
        svg={MAP}
        alt="The galaxy map: five systems joined by five hyperlanes, nothing highlighted."
        height="md"
        caption={
          <>
            Five systems, five lanes, nothing highlighted. Sol and Vega wear their faction&apos;s
            colour; Rigel, Altair and Lyra have no faction, so their ring falls back to{' '}
            <Code>factions.default</Code>.
          </>
        }
      />

      <Callout title="Nothing moves on the galaxy map">
        <Code>renderGalaxy()</Code> takes no <Code>t</Code>. At galaxy scale a planet is smaller
        than a rounding error, so there is nothing to animate — the systems are where{' '}
        <Code>createGalaxy()</Code> put them.
      </Callout>

      <Heading id="scale">Two kinds of size</Heading>
      <p>
        A system can be 30 000 world units across, or 300 — or 3, when you describe it in
        astronomical units. That single fact shapes every number in the renderer, and it splits them
        into two families:
      </p>

      <ul>
        <li>
          <strong>Real sizes stay real.</strong> A star&apos;s radius, a planet&apos;s radius, an
          orbit — those come from the model and are drawn as they are. A planet twice as big looks
          twice as big.
        </li>
        <li>
          <strong>Everything else is a fraction of the view.</strong> Gate glyphs, stroke widths,
          label sizes, the gaps between things. Sizing those in absolute units would make them fill
          the screen in a small system and vanish in a large one.
        </li>
      </ul>

      <p>
        That second family is computed by <Code>systemScale(view)</Code> — <Code>u</Code> for
        spacing (a 200th of the view), <Code>k</Code> for strokes, <Code>font</Code> for labels —
        and <Code>galaxyScale(view)</Code> on the map. Both are exported: an overlay drawn with them
        is sized exactly like the drawing under it, and that is why either holds up at any size.
      </p>

      <p>
        The precision follows the same rule. Numbers are written with two decimals from 100 units
        across up, and with one more each time the view gets ten times smaller, so that a step is
        never more than a ten-thousandth of the drawing. In a system 4 units across, two decimals
        would make every stroke <Code>0</Code> wide.
      </p>

      <Callout title="This is what makes a thumbnail work">
        Render a system at 64 pixels and everything keeps its proportions, because a label was never
        12 pixels high — it was a fraction of the frame. It also becomes too small to read, which is
        why a <Link href={routes.page('starmap-render', 'recipes', 'thumbnails')}>thumbnail</Link>{' '}
        turns the labels off.
      </Callout>

      <Heading id="objects">How each object is built</Heading>

      <Heading level={3} id="star">
        The star
      </Heading>
      <p>
        Two circles stacked: a wide halo on the glow gradient, six times the radius of the star, and
        the disc itself, filled with the core gradient — <Code>theme.light</Code> at the centre, the
        star&apos;s colour at the edge. The halo is what reads as brightness rather than as a bigger
        star.
      </p>
      <p>
        Its colour comes from <Code>theme.stars</Code>, keyed by <Code>star.class</Code>. A class
        the table does not list falls back to the table&apos;s <Code>default</Code>.
      </p>

      <Heading level={3} id="planets">
        Planets and stations
      </Heading>
      <p>
        A planet is a disc filled from <Code>theme.planets</Code> by its <Code>type</Code>, with a
        shading gradient over it — <Code>theme.light</Code> on the lit side,{' '}
        <Code>theme.shade</Code> on the dark one — so it does not read as a flat dot. Three optional
        additions:
      </p>

      <ul>
        <li>
          a tilted ring around a planet with three <Code>moons</Code> or more whose type is listed
          in <Code>theme.ringed</Code> — <Code>gas</Code> and <Code>ice-giant</Code> by default —
          drawn before the disc, so the disc hides its near half;
        </li>
        <li>
          a ring in <Code>theme.habitable</Code> when <Code>planet.habitable</Code> is true;
        </li>
        <li>
          a label with its name, when <Code>labels</Code> is on.
        </li>
      </ul>

      <p>
        Stations are drawn <strong>inside the planet&apos;s group</strong>, because they travel with
        it. Each is a small mark coloured from <Code>theme.stations</Code> by its <Code>type</Code>.
      </p>

      {/* Folded from the real output, so the order and the attributes are the
          renderer's, not a memory of them. */}
      <CodeBlock language="html" copy={false} code={PLANET_LISTING} />

      <Heading level={3} id="gates">
        Gates
      </Heading>
      <p>
        A glyph on its orbit circle, which is dashed to tell it apart from a planet&apos;s. A gate
        whose <Code>status</Code> is <Code>unstable</Code> gets a second ring in{' '}
        <Code>theme.gateUnstable</Code>.
      </p>

      <Callout title="A gate label can name where it leads">
        Pass <Code>systems: indexSystems(galaxy)</Code> and the label adds the destination&apos;s
        name after the gate&apos;s — <Code>Sol Gate → Vega</Code>. The renderer cannot know it
        otherwise — a system does not carry its neighbours.
      </Callout>

      <RenderPreview
        svg={GATE_LABELLED}
        alt="The Sol system, its gate at the top right labelled Sol Gate → Vega."
        height="md"
        code={`import { indexSystems } from '@industrieh/starmap'

renderSystem(system, { systems: indexSystems(galaxy) })`}
        caption="The gate at the top right reads “Sol Gate → Vega”: its own name, then where it leads. Without the index the label stops at “Sol Gate” — a system does not carry its neighbours."
      />

      <Heading level={3} id="fields">
        Asteroid fields
      </Heading>
      <p>Two shapes, chosen by the field&apos;s discriminant:</p>

      <ul>
        <li>
          <strong>A belt</strong> is an arc, stroked at the width of the ring. It is a path rather
          than a circle because a belt is usually a partial arc.
        </li>
        <li>
          <strong>A cluster</strong> is a circle at its own position.
        </li>
      </ul>

      <p>
        Either way, the <Code>rocks</Code> you provided are drawn inside it. The renderer never
        invents any — an empty <Code>rocks</Code> array draws the outline and nothing else.
      </p>

      <p>
        A full ring is a special case worth knowing about: a single SVG arc cannot describe a
        complete circle, because its end point would be its start point and the arc would collapse
        to nothing. Past 359.5° the path becomes two half-circles instead.
      </p>

      <CodeBlock
        code={`import { arcPath } from '@industrieh/starmap-render'

arcPath(220, 0, 120)
// 'M 220 0 A 220 220 0 0 1 -110 190.53'

arcPath(220, 0, 360)
// 'M 220 0 A 220 220 0 1 1 -220 0 A 220 220 0 1 1 220 0'
//   ↑ two arcs, because one cannot close a circle`}
      />

      <Heading level={3} id="galaxy-objects">
        Systems and lanes
      </Heading>
      <p>On the galaxy map, a system is three things stacked, and a fourth when labels are on:</p>

      <ul>
        <li>a halo, so a dense cluster still reads as points of light;</li>
        <li>
          a ring in <Code>theme.factions</Code>, keyed by <Code>faction.id</Code> — always drawn: a
          system with no faction gets <Code>factions.default</Code>;
        </li>
        <li>the dot itself, coloured by its star&apos;s class;</li>
        <li>its name, when labels are on.</li>
      </ul>

      <p>
        A lane is a line between two systems, in <Code>theme.lane</Code> — or in{' '}
        <Code>theme.highlight</Code> when it is part of the highlighted path — carrying{' '}
        <Code>data-kind=&quot;lane&quot;</Code> and its <Code>data-id</Code>, like every object an
        application may want to hit.
      </p>

      <Callout title="The faction ring is dashed until it is highlighted">
        A highlighted system gets a <em>solid</em> ring in <Code>theme.highlight</Code>; every other
        one is dashed, in its faction&apos;s colour. Two channels rather than one, so the path is
        still obvious in greyscale — the same reasoning as the{' '}
        <Link href={routes.page('starmap-render', 'theming', 'routes')}>route dash patterns</Link>.
      </Callout>

      <Heading id="empty">The empty cases</Heading>
      <p>
        The core makes most fields optional, so the renderer meets them constantly. All of these
        produce a valid document:
      </p>

      <PropsTable
        label="The empty cases"
        rows={[
          {
            name: 'No planets',
            type: 'a system',
            description: 'No planets layer at all — an empty group is never emitted.',
          },
          {
            name: 'No type on a planet',
            type: 'undefined',
            description: (
              <>
                Falls back to <Code>theme.planets.default</Code>. Not a bug — the core never invents
                a value, so every table has a fallback.
              </>
            ),
          },
          {
            name: 'No systems',
            type: 'an empty galaxy',
            description: (
              <>
                A fallback <Code>viewBox</Code> of <Code>-100 -100 200 200</Code>, so the document
                is still displayable.
              </>
            ),
          },
          {
            name: 'One system',
            type: 'a galaxy',
            description:
              'Its bounding box has no size. It gets a view 200 units across, centred on the system.',
          },
          {
            name: 'Systems in a line',
            type: 'a galaxy',
            description:
              'The box would have no width, or no height, and render as nothing. The thin side is widened, on both sides of the line.',
          },
          {
            name: 'outerLimit of 0',
            type: 'a system',
            description: (
              <>
                Falls back to <Code>100</Code>. A drawing that cannot be framed is worse than one
                framed arbitrarily.
              </>
            ),
          },
        ]}
      />

      <RenderPreview
        svg={EMPTY_SYSTEM}
        alt="Rigel: a lone blue-white star on its backdrop, nothing orbiting it."
        height="sm"
        caption="Rigel: a star and nothing else. No planets layer, no fields layer, no gates layer — and still a perfectly valid document."
      />

      <Callout title="A name with an ampersand does not break the document">
        Every name in a galaxy is user data, and it goes through XML escaping before it reaches a
        string — what XML cannot hold at all is dropped on the way: control characters, and the half
        of an emoji that a name cut too short ends with. A system called <Code>Ohm &amp; Sons</Code>{' '}
        comes out as <Code>Ohm &amp;amp; Sons</Code> — which is also what stops a name carrying a
        tag from injecting markup into the page that embeds the drawing.
      </Callout>
    </>
  )
}
