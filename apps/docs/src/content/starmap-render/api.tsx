import { Link } from '@industrieh/ui-react'
import { Callout, Code, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { ApiEntry } from '../../site/api-entry'
import { routes } from '../../site/route'
import { SectionLink } from '../../site/section-link'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'rendering', title: 'Rendering', level: 2 },
  { id: 'renderSystem', title: 'renderSystem', level: 3 },
  { id: 'renderSystemContent', title: 'renderSystemContent', level: 3 },
  { id: 'renderGalaxy', title: 'renderGalaxy', level: 3 },
  { id: 'renderGalaxyContent', title: 'renderGalaxyContent', level: 3 },
  { id: 'layers', title: 'SYSTEM_LAYERS / GALAXY_LAYERS', level: 3 },
  { id: 'options', title: 'Options', level: 2 },
  { id: 'framing', title: 'Framing', level: 2 },
  { id: 'systemViewBox', title: 'systemViewBox', level: 3 },
  { id: 'galaxyViewBox', title: 'galaxyViewBox', level: 3 },
  { id: 'viewBoxAttr', title: 'viewBoxAttr', level: 3 },
  { id: 'svgDocument', title: 'svgDocument', level: 3 },
  { id: 'scales', title: 'systemScale / galaxyScale', level: 3 },
  { id: 'shapes', title: 'Shapes', level: 2 },
  { id: 'arcPath', title: 'arcPath', level: 3 },
  { id: 'backdropStars', title: 'backdropStars', level: 3 },
  { id: 'theme', title: 'Theme', level: 2 },
  { id: 'resolveTheme', title: 'resolveTheme', level: 3 },
  { id: 'pickColor', title: 'pickColor / pickRouteStyle', level: 3 },
  { id: 'primitives', title: 'String primitives', level: 2 },
  { id: 'svgPrimitives', title: 'svgPrimitives', level: 3 },
  { id: 'types', title: 'Types', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        Every export of <Code>@industrieh/starmap-render</Code>, with its signature. Everything
        comes from the package root.
      </p>

      <Callout title="Looking for explanations rather than signatures?">
        <Link href={routes.page('starmap-render', 'drawing')}>Drawing</Link> covers the layers,{' '}
        <Link href={routes.page('starmap-render', 'theming')}>Theming</Link> the colours,{' '}
        <Link href={routes.page('starmap-render', 'framing')}>Framing</Link> the viewBox and
        embedding.
      </Callout>

      <Heading id="rendering">Rendering</Heading>

      <ApiEntry
        id="renderSystem"
        name="renderSystem"
        kind="function"
        signature={`function renderSystem(
  system: StarSystem,
  options?: RenderSystemOptions,
): string`}
        summary="Draw one system as a standalone SVG document, at a given moment."
        params={[
          {
            name: 'system',
            type: 'StarSystem',
            description: (
              <>
                One system — <Code>galaxy.systems[0]</Code>, not the galaxy.
              </>
            ),
          },
          {
            name: 'options',
            type: 'RenderSystemOptions',
            description: <SectionLink id="options">See the table below.</SectionLink>,
          },
        ]}
        returns={
          <>
            A complete <Code>&lt;svg&gt;…&lt;/svg&gt;</Code> string — write it to a file, inline it,
            or put it in a <Code>data:</Code> URI.
          </>
        }
        example={`const svg = renderSystem(galaxy.systems[0], { t: 12.5, width: 700, height: 700 })
await Bun.write('sol.svg', svg)`}
      />

      <ApiEntry
        id="renderSystemContent"
        name="renderSystemContent"
        kind="function"
        signature={`function renderSystemContent(
  system: StarSystem,
  options?: RenderSystemOptions,
): string`}
        summary={
          <>
            The same drawing, without the <Code>&lt;svg&gt;</Code> around it. This is what an
            interactive application wants: it owns the root element, so it owns the{' '}
            <Code>viewBox</Code> — and pan and zoom are then nothing more than changing it.
          </>
        }
        example={`const body = renderSystemContent(system, { t })
const box = systemViewBox(system)
container.innerHTML = \`<svg viewBox="\${viewBoxAttr(box)}">\${body}</svg>\``}
      />

      <ApiEntry
        id="renderGalaxy"
        name="renderGalaxy"
        kind="function"
        signature={`function renderGalaxy(
  galaxy: Galaxy,
  options?: RenderGalaxyOptions,
): string`}
        summary={
          <>
            Draw the whole map: systems as points, hyperlanes as the network between them.{' '}
            <strong>Takes no </strong>
            <Code>t</Code> — at galaxy scale a planet is smaller than a rounding error.
          </>
        }
        example={`const route = findRoute(galaxy, 'sol', 'vega')
const map = renderGalaxy(galaxy, { highlight: route?.systemIds })`}
      />

      <ApiEntry
        id="renderGalaxyContent"
        name="renderGalaxyContent"
        kind="function"
        signature={`function renderGalaxyContent(
  galaxy: Galaxy,
  options?: RenderGalaxyOptions,
): string`}
        summary={
          <>
            The galaxy&apos;s layers alone. Pair it with <Code>galaxyViewBox()</Code> when your
            application owns the root element.
          </>
        }
      />

      <ApiEntry
        id="layers"
        name="SYSTEM_LAYERS, GALAXY_LAYERS"
        kind="constant"
        signature={`const SYSTEM_LAYERS: readonly SystemLayer[]
// ['defs', 'background', 'backdrop', 'orbits', 'fields', 'routes', 'star', 'planets', 'gates']

const GALAXY_LAYERS: readonly GalaxyLayer[]
// ['defs', 'background', 'backdrop', 'lanes', 'systems']`}
        summary={
          <>
            Every layer of each drawing, bottom to top — the order they are always drawn in. Pass a
            subset as the <Code>layers</Code> option and only those are computed, still in this
            order.
          </>
        }
        example={`// Only routes and planets depend on t: draw the rest once…
const still = renderSystemContent(system, {
  layers: ['defs', 'background', 'backdrop', 'orbits', 'fields'],
})
// …and redraw just what moves, every frame.
const moving = renderSystemContent(system, { t, layers: ['routes', 'planets'] })`}
      >
        <Callout title="Layers stack, so a split needs care">
          The <Code>star</Code> and the <Code>gates</Code> sit above the routes, and the gates above
          the planets. Splitting a drawing into a still part and a moving part therefore means three
          still groups around the two moving ones — or accepting that the routes pass over the star.
        </Callout>
      </ApiEntry>

      <Heading id="options">Options</Heading>
      <p>
        Both option types extend <Code>DocumentOptions</Code>, so <Code>width</Code>,{' '}
        <Code>height</Code>, <Code>title</Code> and <Code>role</Code> are available on all four
        functions — the two <Code>…Content</Code> ones ignore them, since they emit no root element.
      </p>

      <PropsTable
        label="Options of the drawing functions"
        rows={[
          {
            name: 't',
            type: 'number',
            default: '0',
            description: (
              <>
                Simulation time, in seconds. <strong>System only</strong> — compared against each
                object&apos;s <Code>period</Code>, the same way <Code>systemPositions()</Code> does
                it.
              </>
            ),
          },
          {
            name: 'theme',
            type: 'ThemeInput',
            default: 'DEFAULT_THEME',
            description: (
              <>
                Colours. Anything left out is merged from the default —{' '}
                <Link href={routes.page('starmap-render', 'theming')}>Theming</Link>. A theme
                returned by <Code>resolveTheme()</Code> is used as is, with no merge.
              </>
            ),
          },
          {
            name: 'margin',
            type: 'number',
            default: '0.45 / 0.12',
            description:
              'Empty space around the drawing, as a fraction. 0.45 of outerLimit for a system; 0.12 of the largest dimension for a galaxy.',
          },
          {
            name: 'labels',
            type: 'boolean',
            default: 'true',
            description: 'Names of planets and gates, or of systems on the galaxy map.',
          },
          {
            name: 'backdrop',
            type: 'number',
            default: '260 / 400',
            description: (
              <>
                How many decorative background stars. <Code>0</Code> draws none — worth doing for a
                thumbnail or an animation.
              </>
            ),
          },
          {
            name: 'idPrefix',
            type: 'string',
            default: "`starmap-<system id>` / 'starmap'",
            description: (
              <>
                Prefix of the gradient ids this drawing declares. The system default is built from
                the system&apos;s id, so two systems inlined on one page never collide; pass your
                own only to draw the <em>same</em> system twice with different themes —{' '}
                <Link href={routes.page('starmap-render', 'framing', 'ids')}>why it matters</Link>.
                Characters other than <Code>[A-Za-z0-9_-]</Code> become <Code>_</Code>, a leading
                non-letter gets a <Code>_</Code> in front, and a prefix that had to change also gets
                a short hash of the original, so that two of them stay apart.
              </>
            ),
          },
          {
            name: 'systems',
            type: 'SystemsById',
            description: (
              <>
                <strong>System only.</strong> From <Code>indexSystems(galaxy)</Code>. When given, a
                gate label names where it leads.
              </>
            ),
          },
          {
            name: 'highlight',
            type: 'readonly string[]',
            description: (
              <>
                <strong>Galaxy only.</strong> An ordered path — exactly what{' '}
                <Code>findRoute()</Code> returns in <Code>systemIds</Code>. Consecutive entries
                light the lane between them.
              </>
            ),
          },
          {
            name: 'layers',
            type: 'readonly SystemLayer[] / GalaxyLayer[]',
            default: 'every layer',
            description: (
              <>
                Draw only these, always in their usual order —{' '}
                <SectionLink id="layers">the lists</SectionLink>. The others are not even computed,
                which is what lets an animation draw the still layers once and redraw only{' '}
                <Code>routes</Code> and <Code>planets</Code>.
              </>
            ),
          },
          {
            name: 'width, height',
            type: 'number',
            description:
              'On the root element, in pixels. Left out by default, so the drawing fills its container.',
          },
          {
            name: 'title',
            type: 'string',
            description: (
              <>
                Adds a <Code>&lt;title&gt;</Code> child and <Code>role=&quot;img&quot;</Code>, so a
                screen reader announces the drawing instead of skipping it.
              </>
            ),
          },
          {
            name: 'role',
            type: 'string | false',
            default: "'img' with a title",
            description: (
              <>
                The root element&apos;s <Code>role</Code>. Pass <Code>false</Code> for an
                interactive drawing whose objects you make reachable yourself —{' '}
                <Code>role=&quot;img&quot;</Code> hides everything inside it from assistive
                technology. Any other string is written as is.
              </>
            ),
          },
        ]}
      />

      <Heading id="framing">Framing</Heading>

      <ApiEntry
        id="systemViewBox"
        name="systemViewBox"
        kind="function"
        signature={`function systemViewBox(system: StarSystem, margin?: number): ViewBox
const SYSTEM_MARGIN = 0.45`}
        summary={
          <>
            The framing <Code>renderSystem()</Code> would use. Square and centred on the origin,
            because a system&apos;s star is always at <Code>(0, 0)</Code>.
          </>
        }
        returns={
          <>
            <Code>{`{ x, y, w, h }`}</Code> in world units. A system whose <Code>outerLimit</Code>{' '}
            is <Code>0</Code> or nonsense falls back to <Code>100</Code>.
          </>
        }
        example={`systemViewBox(system)      // { x: -435, y: -435, w: 870, h: 870 }  — outerLimit 300 + 45%
systemViewBox(system, 0)   // { x: -300, y: -300, w: 600, h: 600 }  — cropped to the edge`}
      />

      <ApiEntry
        id="galaxyViewBox"
        name="galaxyViewBox"
        kind="function"
        signature={`function galaxyViewBox(galaxy: Galaxy, margin?: number): ViewBox
const GALAXY_MARGIN = 0.12`}
        summary={
          <>
            The bounding box of the systems, plus a margin. <strong>Not centred</strong> — a galaxy
            keeps the coordinates you gave it.
          </>
        }
        returns={
          <>
            An empty galaxy returns <Code>-100 -100 200 200</Code>, and one with a single system a
            box of that size centred on it. Several systems in a straight line would give a box with
            no width or no height: the thin side is widened, on both sides of the line.
          </>
        }
        example={`galaxyViewBox(galaxy)   // { x: -50.4, y: -50.4, w: 520.8, h: 260.8 }`}
      />

      <ApiEntry
        id="viewBoxAttr"
        name="viewBoxAttr"
        kind="function"
        signature={`function viewBoxAttr(view: ViewBox): string`}
        summary="Format a ViewBox as the attribute value: two decimals, and more in a view under 100 units across, so that zooming far into a map stays smooth."
        example={`viewBoxAttr(systemViewBox(system))   // '-435 -435 870 870'`}
      />

      <ApiEntry
        id="svgDocument"
        name="svgDocument"
        kind="function"
        signature={`function svgDocument(
  view: ViewBox,
  body: string,
  options?: DocumentOptions,
): string`}
        summary={
          <>
            Wrap finished layers in a standalone document. Writes <Code>xmlns</Code>, which is what
            makes the string usable outside an HTML parser — a <Code>.svg</Code> file, a{' '}
            <Code>data:</Code> URI, an <Code>&lt;img src&gt;</Code>. A <Code>title</Code> brings{' '}
            <Code>role=&quot;img&quot;</Code> with it, unless <Code>role</Code> says otherwise.
          </>
        }
        example={`svgDocument({ x: 0, y: 0, w: 10, h: 10 }, '<circle r="1"/>', { title: 'T' })
// <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"
//      preserveAspectRatio="xMidYMid meet" role="img">
// <title>T</title>
// <circle r="1"/>
// </svg>`}
      />

      <ApiEntry
        id="scales"
        name="systemScale, galaxyScale"
        kind="function"
        signature={`function systemScale(view: ViewBox): SystemScale   // { u, k, font }
function galaxyScale(view: ViewBox): GalaxyScale   // { dot, ring, glow, k, font }`}
        summary={
          <>
            The exact sizes a drawing derives from its view — glyphs, strokes, labels are fractions
            of it, so they hold up at any scale. Exported so an overlay drawn on top, a selection
            ring or a ship, matches the drawing under it.
          </>
        }
        params={[
          {
            name: 'view',
            type: 'ViewBox',
            description: (
              <>
                The drawing&apos;s framing — <Code>systemViewBox()</Code> or{' '}
                <Code>galaxyViewBox()</Code>, with the same margin you render with.
              </>
            ),
          },
        ]}
        returns={
          <>
            For a system: <Code>u</Code>, the spacing unit (a 200th of the view&apos;s width),{' '}
            <Code>k</Code>, the stroke unit, and <Code>font</Code>. For a galaxy: the radii of a
            system&apos;s <Code>dot</Code>, <Code>ring</Code> and <Code>glow</Code>, the stroke unit{' '}
            <Code>k</Code>, and <Code>font</Code>.
          </>
        }
        example={`const view = galaxyViewBox(galaxy)
const { ring, k } = galaxyScale(view)
const sol = galaxy.systems[0]

// A selection ring just outside the faction ring, at the drawing's own stroke width.
el('circle', { cx: sol.x, cy: sol.y, r: ring * 1.8, fill: 'none', stroke: '#fff', 'stroke-width': k * 3 })`}
      />

      <Heading id="shapes">Shapes</Heading>

      <ApiEntry
        id="arcPath"
        name="arcPath"
        kind="function"
        signature={`function arcPath(r: number, startDeg: number, sweepDeg: number): string`}
        summary={
          <>
            The <Code>d</Code> of a circular arc centred on the origin. Used for asteroid belts,
            which are arcs rather than full rings. A positive sweep turns clockwise, a negative one
            the other way.
          </>
        }
        example={`arcPath(220, 0, 120)
// 'M 220 0 A 220 220 0 0 1 -110 190.53'

arcPath(220, 0, 360)
// 'M 220 0 A 220 220 0 1 1 -220 0 A 220 220 0 1 1 220 0'`}
      >
        <Callout title="Past 359.5° it becomes two arcs">
          A single SVG arc cannot describe a complete circle — its end point would be its start
          point, and the arc would collapse to nothing.
        </Callout>
      </ApiEntry>

      <ApiEntry
        id="backdropStars"
        name="backdropStars"
        kind="function"
        signature={`function backdropStars(
  count: number,
  radius: number,
  seed: string | number,
  scale?: number,
): BackdropStar[]`}
        summary="A field of decorative stars, sown in a square centred on the origin — renderGalaxy() then shifts it onto the centre of its view. Deterministic: the same seed always gives the same sky."
        params={[
          { name: 'count', type: 'number', description: 'How many.' },
          {
            name: 'radius',
            type: 'number',
            description: 'Half-side of the square they are sown in.',
          },
          {
            name: 'seed',
            type: 'string | number',
            description: 'Anything stable. A string is hashed, a number is used as is.',
          },
          {
            name: 'scale',
            type: 'number = 1',
            description:
              'Multiplies each dot radius. Dots are sized in world units, so a galaxy-wide view needs bigger ones than a single system to look the same.',
          },
        ]}
        returns={
          <>
            <Code>{`{ x, y, r, o }[]`}</Code> — position, radius, opacity.
          </>
        }
      >
        <Callout title="It runs on its own seed, not the galaxy's">
          A generator sharing one sequence with its backdrop would shift its whole universe by
          changing the number of background stars.
        </Callout>
      </ApiEntry>

      <Heading id="theme">Theme</Heading>

      <ApiEntry
        id="resolveTheme"
        name="resolveTheme"
        kind="function"
        signature={`function resolveTheme(input?: ThemeInput): Theme
const DEFAULT_THEME: Theme`}
        summary={
          <>
            Fill a <Code>ThemeInput</Code> in from the default. Tables are merged key by key, so{' '}
            <Code>{`{ planets: { terran: '#7ee787' } }`}</Code> keeps every other planet colour. A
            theme it returned before is handed back as is: resolve once, pass the result to every
            frame, and no frame merges anything.
          </>
        }
        returns="A complete Theme — every field filled in, every table carrying its default entry."
        example={`const theme = resolveTheme({ background: '#000', planets: { terran: '#7ee787' } })

theme.background      // '#000'      yours
theme.planets.terran  // '#7ee787'   yours
theme.planets.gas     // '#d8a06a'   still the default`}
      >
        <Callout tone="warn" title="Nothing is merged deeper than a table">
          A <Code>RouteStyle</Code> is replaced whole, because a dash pattern without its width is
          not a style. And a field explicitly set to <Code>undefined</Code>, in the theme or in one
          of its tables, falls back to the default rather than leaving a hole in the drawing.
        </Callout>
      </ApiEntry>

      <ApiEntry
        id="pickColor"
        name="pickColor, pickRouteStyle"
        kind="function"
        signature={`function pickColor(table: ColorMap, key: string | undefined): string
function pickRouteStyle(table: RouteStyleMap, key: string | undefined): RouteStyle`}
        summary={
          <>
            Look a key up, falling back to the table&apos;s <Code>default</Code>. The core&apos;s
            vocabularies are open unions, so a table can never be exhaustive — which is why{' '}
            <Code>default</Code> is required by the type. Only the table&apos;s own keys count: a
            planet type named <Code>constructor</Code> gets the default, not something inherited
            from <Code>Object.prototype</Code>.
          </>
        }
        example={`pickColor(theme.planets, 'terran')        // '#7ee787'
pickColor(theme.planets, 'shattered')     // '#8b8377' — the default
pickColor(theme.planets, undefined)       // '#8b8377' — the default too
pickColor(theme.planets, 'constructor')   // '#8b8377' — own keys only`}
      />

      <Heading id="primitives">String primitives</Heading>
      <p>
        The functions the whole package writes its output through, exported so your own overlay gets
        the same escaping and number formatting. See{' '}
        <Link href={routes.page('starmap-render', 'recipes', 'overlay')}>
          Draw your own overlay
        </Link>
        .
      </p>

      <PropsTable
        label="The string primitives"
        rows={[
          {
            name: 'el(name, attrs, children?)',
            type: '=> string',
            description: (
              <>
                One element, self-closing when it has no children. An attribute that is{' '}
                <Code>undefined</Code>, <Code>null</Code> or <Code>false</Code> is dropped.
                <br />
                <Code>el(&apos;circle&apos;, {`{ r: 4.005 }`})</Code> →{' '}
                <Code>&lt;circle r=&quot;4&quot;/&gt;</Code>
              </>
            ),
          },
          {
            name: 'group(attrs, parts)',
            type: '=> string',
            description: (
              <>
                A <Code>&lt;g&gt;</Code> around several parts. Empty parts are dropped, and a group
                left with nothing returns <Code>&apos;&apos;</Code> — which is why an empty layer is
                never emitted.
              </>
            ),
          },
          {
            name: 'text(content, attrs)',
            type: '=> string',
            description: 'A <text> element. The content is escaped; pass raw names.',
          },
          {
            name: 'num(value)',
            type: '=> string',
            description: (
              <>
                Two decimals, no trailing zeros. A non-finite value becomes{' '}
                <Code>&apos;0&apos;</Code> rather than <Code>&apos;NaN&apos;</Code>, which no SVG
                reader accepts.
              </>
            ),
          },
          {
            name: 'dash(...lengths)',
            type: '=> string',
            description: (
              <>
                A <Code>stroke-dasharray</Code> value. Dash lengths are written into a string rather
                than an attribute, so they would otherwise escape <Code>num()</Code>.
              </>
            ),
          },
          {
            name: 'escapeXml(value)',
            type: '=> string',
            description: (
              <>
                Escapes <Code>&amp;</Code>, <Code>&lt;</Code>, <Code>&gt;</Code>,{' '}
                <Code>&quot;</Code> and <Code>&apos;</Code>, and drops what XML cannot hold at all:
                control characters, and half an emoji, on which <Code>encodeURIComponent()</Code>{' '}
                would throw. Every name in a galaxy is user data.
              </>
            ),
          },
          {
            name: 'background(view, fill)',
            type: '=> string',
            description: (
              <>
                The oversized rectangle behind everything —{' '}
                <Link href={routes.page('starmap-render', 'framing', 'letterbox')}>
                  why three times
                </Link>
                .
              </>
            ),
          },
        ]}
      />

      <ApiEntry
        id="svgPrimitives"
        name="svgPrimitives"
        kind="function"
        signature={`function svgPrimitives(view: ViewBox): SvgPrimitives

interface SvgPrimitives {
  num(value: number): string
  el(name: string, attrs: Attrs, children?: string): string
  group(attrs: Attrs, parts: readonly string[]): string
  text(content: string, attrs: Attrs): string
  dash(...lengths: readonly number[]): string
}`}
        summary={
          <>
            The functions above that write numbers, at the precision of one view: two decimals from
            100 units across up, and one more each time it gets ten times smaller. Both renderers
            draw with these. Yours need them only in a universe described in small units, such as
            astronomical units.
          </>
        }
        example={`const view = systemViewBox(system)      // 4.47 units wide
const { el } = svgPrimitives(view)

el('circle', { r: systemScale(view).u })   // '<circle r="0.0223"/>', not '<circle r="0.02"/>'`}
      />

      <Heading id="types">Types</Heading>
      <PropsTable
        label="The exported types"
        rows={[
          {
            name: 'RenderSystemOptions, RenderGalaxyOptions',
            type: 'options',
            description: (
              <>
                Both extend <Code>DocumentOptions</Code>.{' '}
                <SectionLink id="options">The table above.</SectionLink>
              </>
            ),
          },
          {
            name: 'DocumentOptions',
            type: 'options',
            description: (
              <>
                <Code>{`{ width?, height?, title?, role? }`}</Code> — the root element.
              </>
            ),
          },
          {
            name: 'SystemLayer, GalaxyLayer',
            type: 'options',
            description: (
              <>
                The layer names, for the <Code>layers</Code> option —{' '}
                <SectionLink id="layers">the lists</SectionLink>.
              </>
            ),
          },
          {
            name: 'SystemScale, GalaxyScale',
            type: 'geometry',
            description: (
              <>
                What <Code>systemScale()</Code> and <Code>galaxyScale()</Code> return.
              </>
            ),
          },
          {
            name: 'ViewBox',
            type: 'geometry',
            description: (
              <>
                <Code>{`{ x, y, w, h }`}</Code>, in SVG <Code>viewBox</Code> order.
              </>
            ),
          },
          {
            name: 'BackdropStar',
            type: 'geometry',
            description: (
              <>
                <Code>{`{ x, y, r, o }`}</Code>.
              </>
            ),
          },
          {
            name: 'Theme, ThemeInput',
            type: 'theme',
            description:
              'What the drawing reads, and what you write. The same two-layer split as the core.',
          },
          {
            name: 'ColorMap',
            type: 'theme',
            description: (
              <>
                A colour per key, plus a required <Code>default</Code>.
              </>
            ),
          },
          {
            name: 'RouteStyle, RouteStyleMap',
            type: 'theme',
            description: (
              <>
                <Code>{`{ stroke, dash, width }`}</Code>, and a table of them. <Code>dash</Code>{' '}
                follows <Code>stroke-dasharray</Code> syntax — lengths separated by spaces and/or
                commas; empty, <Code>none</Code> or anything unreadable draws a solid line.
              </>
            ),
          },
          {
            name: 'SvgPrimitives',
            type: 'primitives',
            description: (
              <>
                What <SectionLink id="svgPrimitives">svgPrimitives()</SectionLink> returns.
              </>
            ),
          },
          {
            name: 'Attrs, AttrValue',
            type: 'primitives',
            description: (
              <>
                What <Code>el()</Code> accepts. <Code>AttrValue</Code> includes{' '}
                <Code>undefined</Code>, <Code>null</Code> and <Code>false</Code>, all of which drop
                the attribute.
              </>
            ),
          },
        ]}
      />
    </>
  )
}
