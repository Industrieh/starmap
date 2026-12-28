import type { JSX } from 'react'

import { ApiEntry } from '../../site/api-entry'
import { Callout } from '../../site/callout'
import { PropsTable } from '../../site/props'
import { A, C, H2, Lead, P } from '../../site/prose'
import { routes } from '../../site/route'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'rendering', title: 'Rendering', depth: 2 },
  { id: 'renderSystem', title: 'renderSystem', depth: 3 },
  { id: 'renderSystemContent', title: 'renderSystemContent', depth: 3 },
  { id: 'renderGalaxy', title: 'renderGalaxy', depth: 3 },
  { id: 'renderGalaxyContent', title: 'renderGalaxyContent', depth: 3 },
  { id: 'layers', title: 'SYSTEM_LAYERS / GALAXY_LAYERS', depth: 3 },
  { id: 'options', title: 'Options', depth: 2 },
  { id: 'framing', title: 'Framing', depth: 2 },
  { id: 'systemViewBox', title: 'systemViewBox', depth: 3 },
  { id: 'galaxyViewBox', title: 'galaxyViewBox', depth: 3 },
  { id: 'viewBoxAttr', title: 'viewBoxAttr', depth: 3 },
  { id: 'svgDocument', title: 'svgDocument', depth: 3 },
  { id: 'scales', title: 'systemScale / galaxyScale', depth: 3 },
  { id: 'shapes', title: 'Shapes', depth: 2 },
  { id: 'arcPath', title: 'arcPath', depth: 3 },
  { id: 'backdropStars', title: 'backdropStars', depth: 3 },
  { id: 'theme', title: 'Theme', depth: 2 },
  { id: 'resolveTheme', title: 'resolveTheme', depth: 3 },
  { id: 'pickColor', title: 'pickColor / pickRouteStyle', depth: 3 },
  { id: 'primitives', title: 'String primitives', depth: 2 },
  { id: 'svgPrimitives', title: 'svgPrimitives', depth: 3 },
  { id: 'types', title: 'Types', depth: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <Lead>
        Every export of <C>@industrieh/starmap-render</C>, with its signature. Everything comes from
        the package root.
      </Lead>

      <Callout tone="note" title="Looking for explanations rather than signatures?">
        <A href={routes.page('starmap-render', 'drawing')}>Drawing</A> covers the layers,{' '}
        <A href={routes.page('starmap-render', 'theming')}>Theming</A> the colours,{' '}
        <A href={routes.page('starmap-render', 'framing')}>Framing</A> the viewBox and embedding.
      </Callout>

      <H2 id="rendering">Rendering</H2>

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
                One system — <C>galaxy.systems[0]</C>, not the galaxy.
              </>
            ),
          },
          {
            name: 'options',
            type: 'RenderSystemOptions',
            description: <A href="#options">See the table below.</A>,
          },
        ]}
        returns={
          <>
            A complete <C>&lt;svg&gt;…&lt;/svg&gt;</C> string — write it to a file, inline it, or
            put it in a <C>data:</C> URI.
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
            The same drawing, without the <C>&lt;svg&gt;</C> around it. This is what an interactive
            application wants: it owns the root element, so it owns the <C>viewBox</C> — and pan and
            zoom are then nothing more than changing it.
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
            <C>t</C> — at galaxy scale a planet is smaller than a rounding error.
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
            The galaxy&apos;s layers alone. Pair it with <C>galaxyViewBox()</C> when your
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
            subset as the <C>layers</C> option and only those are computed, still in this order.
          </>
        }
        example={`// Only routes and planets depend on t: draw the rest once…
const still = renderSystemContent(system, {
  layers: ['defs', 'background', 'backdrop', 'orbits', 'fields'],
})
// …and redraw just what moves, every frame.
const moving = renderSystemContent(system, { t, layers: ['routes', 'planets'] })`}
      >
        <Callout tone="note" title="Layers stack, so a split needs care">
          The <C>star</C> and the <C>gates</C> sit above the routes, and the gates above the
          planets. Splitting a drawing into a still part and a moving part therefore means three
          still groups around the two moving ones — or accepting that the routes pass over the star.
        </Callout>
      </ApiEntry>

      <H2 id="options">Options</H2>
      <P>
        Both option types extend <C>DocumentOptions</C>, so <C>width</C>, <C>height</C>,{' '}
        <C>title</C> and <C>role</C> are available on all four functions — the two <C>…Content</C>{' '}
        ones ignore them, since they emit no root element.
      </P>

      <PropsTable
        rows={[
          {
            name: 't',
            type: 'number',
            defaultValue: '0',
            description: (
              <>
                Simulation time, in seconds. <strong>System only</strong> — compared against each
                object&apos;s <C>period</C>, the same way <C>systemPositions()</C> does it.
              </>
            ),
          },
          {
            name: 'theme',
            type: 'ThemeInput',
            defaultValue: 'DEFAULT_THEME',
            description: (
              <>
                Colours. Anything left out is merged from the default —{' '}
                <A href={routes.page('starmap-render', 'theming')}>Theming</A>. A theme returned by{' '}
                <C>resolveTheme()</C> is used as is, with no merge.
              </>
            ),
          },
          {
            name: 'margin',
            type: 'number',
            defaultValue: '0.45 / 0.12',
            description:
              'Empty space around the drawing, as a fraction. 0.45 of outerLimit for a system; 0.12 of the largest dimension for a galaxy.',
          },
          {
            name: 'labels',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Names of planets and gates, or of systems on the galaxy map.',
          },
          {
            name: 'backdrop',
            type: 'number',
            defaultValue: '260 / 400',
            description: (
              <>
                How many decorative background stars. <C>0</C> draws none — worth doing for a
                thumbnail or an animation.
              </>
            ),
          },
          {
            name: 'idPrefix',
            type: 'string',
            defaultValue: "`starmap-<system id>` / 'starmap'",
            description: (
              <>
                Prefix of the gradient ids this drawing declares. The system default is built from
                the system&apos;s id, so two systems inlined on one page never collide; pass your
                own only to draw the <em>same</em> system twice with different themes —{' '}
                <A href={routes.page('starmap-render', 'framing', 'ids')}>why it matters</A>.
                Characters other than <C>[A-Za-z0-9_-]</C> become <C>_</C>, a leading non-letter
                gets a <C>_</C> in front, and a prefix that had to change also gets a short hash of
                the original, so that two of them stay apart.
              </>
            ),
          },
          {
            name: 'systems',
            type: 'SystemsById',
            description: (
              <>
                <strong>System only.</strong> From <C>indexSystems(galaxy)</C>. When given, a gate
                label names where it leads.
              </>
            ),
          },
          {
            name: 'highlight',
            type: 'readonly string[]',
            description: (
              <>
                <strong>Galaxy only.</strong> An ordered path — exactly what <C>findRoute()</C>{' '}
                returns in <C>systemIds</C>. Consecutive entries light the lane between them.
              </>
            ),
          },
          {
            name: 'layers',
            type: 'readonly SystemLayer[] / GalaxyLayer[]',
            defaultValue: 'every layer',
            description: (
              <>
                Draw only these, always in their usual order — <A href="#layers">the lists</A>. The
                others are not even computed, which is what lets an animation draw the still layers
                once and redraw only <C>routes</C> and <C>planets</C>.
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
                Adds a <C>&lt;title&gt;</C> child and <C>role=&quot;img&quot;</C>, so a screen
                reader announces the drawing instead of skipping it.
              </>
            ),
          },
          {
            name: 'role',
            type: 'string | false',
            defaultValue: "'img' with a title",
            description: (
              <>
                The root element&apos;s <C>role</C>. Pass <C>false</C> for an interactive drawing
                whose objects you make reachable yourself — <C>role=&quot;img&quot;</C> hides
                everything inside it from assistive technology. Any other string is written as is.
              </>
            ),
          },
        ]}
      />

      <H2 id="framing">Framing</H2>

      <ApiEntry
        id="systemViewBox"
        name="systemViewBox"
        kind="function"
        signature={`function systemViewBox(system: StarSystem, margin?: number): ViewBox
const SYSTEM_MARGIN = 0.45`}
        summary={
          <>
            The framing <C>renderSystem()</C> would use. Square and centred on the origin, because a
            system&apos;s star is always at <C>(0, 0)</C>.
          </>
        }
        returns={
          <>
            <C>{`{ x, y, w, h }`}</C> in world units. A system whose <C>outerLimit</C> is <C>0</C>{' '}
            or nonsense falls back to <C>100</C>.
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
            An empty galaxy returns <C>-100 -100 200 200</C>, and one with a single system a box of
            that size centred on it. Several systems in a straight line would give a box with no
            width or no height: the thin side is widened, on both sides of the line.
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
            Wrap finished layers in a standalone document. Writes <C>xmlns</C>, which is what makes
            the string usable outside an HTML parser — a <C>.svg</C> file, a <C>data:</C> URI, an{' '}
            <C>&lt;img src&gt;</C>. A <C>title</C> brings <C>role=&quot;img&quot;</C> with it,
            unless <C>role</C> says otherwise.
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
                The drawing&apos;s framing — <C>systemViewBox()</C> or <C>galaxyViewBox()</C>, with
                the same margin you render with.
              </>
            ),
          },
        ]}
        returns={
          <>
            For a system: <C>u</C>, the spacing unit (a 200th of the view&apos;s width), <C>k</C>,
            the stroke unit, and <C>font</C>. For a galaxy: the radii of a system&apos;s <C>dot</C>,{' '}
            <C>ring</C> and <C>glow</C>, the stroke unit <C>k</C>, and <C>font</C>.
          </>
        }
        example={`const view = galaxyViewBox(galaxy)
const { ring, k } = galaxyScale(view)
const sol = galaxy.systems[0]

// A selection ring just outside the faction ring, at the drawing's own stroke width.
el('circle', { cx: sol.x, cy: sol.y, r: ring * 1.8, fill: 'none', stroke: '#fff', 'stroke-width': k * 3 })`}
      />

      <H2 id="shapes">Shapes</H2>

      <ApiEntry
        id="arcPath"
        name="arcPath"
        kind="function"
        signature={`function arcPath(r: number, startDeg: number, sweepDeg: number): string`}
        summary={
          <>
            The <C>d</C> of a circular arc centred on the origin. Used for asteroid belts, which are
            arcs rather than full rings. A positive sweep turns clockwise, a negative one the other
            way.
          </>
        }
        example={`arcPath(220, 0, 120)
// 'M 220 0 A 220 220 0 0 1 -110 190.53'

arcPath(220, 0, 360)
// 'M 220 0 A 220 220 0 1 1 -220 0 A 220 220 0 1 1 220 0'`}
      >
        <Callout tone="note" title="Past 359.5° it becomes two arcs">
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
            <C>{`{ x, y, r, o }[]`}</C> — position, radius, opacity.
          </>
        }
      >
        <Callout tone="tip" title="It runs on its own seed, not the galaxy's">
          A generator sharing one sequence with its backdrop would shift its whole universe by
          changing the number of background stars.
        </Callout>
      </ApiEntry>

      <H2 id="theme">Theme</H2>

      <ApiEntry
        id="resolveTheme"
        name="resolveTheme"
        kind="function"
        signature={`function resolveTheme(input?: ThemeInput): Theme
const DEFAULT_THEME: Theme`}
        summary={
          <>
            Fill a <C>ThemeInput</C> in from the default. Tables are merged key by key, so{' '}
            <C>{`{ planets: { terran: '#7ee787' } }`}</C> keeps every other planet colour. A theme
            it returned before is handed back as is: resolve once, pass the result to every frame,
            and no frame merges anything.
          </>
        }
        returns="A complete Theme — every field filled in, every table carrying its default entry."
        example={`const theme = resolveTheme({ background: '#000', planets: { terran: '#7ee787' } })

theme.background      // '#000'      yours
theme.planets.terran  // '#7ee787'   yours
theme.planets.gas     // '#d8a06a'   still the default`}
      >
        <Callout tone="warning" title="Nothing is merged deeper than a table">
          A <C>RouteStyle</C> is replaced whole, because a dash pattern without its width is not a
          style. And a field explicitly set to <C>undefined</C>, in the theme or in one of its
          tables, falls back to the default rather than leaving a hole in the drawing.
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
            Look a key up, falling back to the table&apos;s <C>default</C>. The core&apos;s
            vocabularies are open unions, so a table can never be exhaustive — which is why{' '}
            <C>default</C> is required by the type. Only the table&apos;s own keys count: a planet
            type named <C>constructor</C> gets the default, not something inherited from{' '}
            <C>Object.prototype</C>.
          </>
        }
        example={`pickColor(theme.planets, 'terran')        // '#7ee787'
pickColor(theme.planets, 'shattered')     // '#8b8377' — the default
pickColor(theme.planets, undefined)       // '#8b8377' — the default too
pickColor(theme.planets, 'constructor')   // '#8b8377' — own keys only`}
      />

      <H2 id="primitives">String primitives</H2>
      <P>
        The functions the whole package writes its output through, exported so your own overlay gets
        the same escaping and number formatting. See{' '}
        <A href={routes.page('starmap-render', 'recipes', 'overlay')}>Draw your own overlay</A>.
      </P>

      <PropsTable
        rows={[
          {
            name: 'el(name, attrs, children?)',
            type: '=> string',
            description: (
              <>
                One element, self-closing when it has no children. An attribute that is{' '}
                <C>undefined</C>, <C>null</C> or <C>false</C> is dropped.
                <br />
                <C>el(&apos;circle&apos;, {`{ r: 4.005 }`})</C> →{' '}
                <C>&lt;circle r=&quot;4&quot;/&gt;</C>
              </>
            ),
          },
          {
            name: 'group(attrs, parts)',
            type: '=> string',
            description: (
              <>
                A <C>&lt;g&gt;</C> around several parts. Empty parts are dropped, and a group left
                with nothing returns <C>&apos;&apos;</C> — which is why an empty layer is never
                emitted.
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
                Two decimals, no trailing zeros. A non-finite value becomes <C>&apos;0&apos;</C>{' '}
                rather than <C>&apos;NaN&apos;</C>, which no SVG reader accepts.
              </>
            ),
          },
          {
            name: 'dash(...lengths)',
            type: '=> string',
            description: (
              <>
                A <C>stroke-dasharray</C> value. Dash lengths are written into a string rather than
                an attribute, so they would otherwise escape <C>num()</C>.
              </>
            ),
          },
          {
            name: 'escapeXml(value)',
            type: '=> string',
            description: (
              <>
                Escapes <C>&amp;</C>, <C>&lt;</C>, <C>&gt;</C>, <C>&quot;</C> and <C>&apos;</C>, and
                drops what XML cannot hold at all: control characters, and half an emoji, on which{' '}
                <C>encodeURIComponent()</C> would throw. Every name in a galaxy is user data.
              </>
            ),
          },
          {
            name: 'background(view, fill)',
            type: '=> string',
            description: (
              <>
                The oversized rectangle behind everything —{' '}
                <A href={routes.page('starmap-render', 'framing', 'letterbox')}>why three times</A>.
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

      <H2 id="types">Types</H2>
      <PropsTable
        rows={[
          {
            name: 'RenderSystemOptions, RenderGalaxyOptions',
            type: 'options',
            description: (
              <>
                Both extend <C>DocumentOptions</C>. <A href="#options">The table above.</A>
              </>
            ),
          },
          {
            name: 'DocumentOptions',
            type: 'options',
            description: (
              <>
                <C>{`{ width?, height?, title?, role? }`}</C> — the root element.
              </>
            ),
          },
          {
            name: 'SystemLayer, GalaxyLayer',
            type: 'options',
            description: (
              <>
                The layer names, for the <C>layers</C> option — <A href="#layers">the lists</A>.
              </>
            ),
          },
          {
            name: 'SystemScale, GalaxyScale',
            type: 'geometry',
            description: (
              <>
                What <C>systemScale()</C> and <C>galaxyScale()</C> return.
              </>
            ),
          },
          {
            name: 'ViewBox',
            type: 'geometry',
            description: (
              <>
                <C>{`{ x, y, w, h }`}</C>, in SVG <C>viewBox</C> order.
              </>
            ),
          },
          {
            name: 'BackdropStar',
            type: 'geometry',
            description: (
              <>
                <C>{`{ x, y, r, o }`}</C>.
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
                A colour per key, plus a required <C>default</C>.
              </>
            ),
          },
          {
            name: 'RouteStyle, RouteStyleMap',
            type: 'theme',
            description: (
              <>
                <C>{`{ stroke, dash, width }`}</C>, and a table of them. <C>dash</C> follows{' '}
                <C>stroke-dasharray</C> syntax — lengths separated by spaces and/or commas; empty,{' '}
                <C>none</C> or anything unreadable draws a solid line.
              </>
            ),
          },
          {
            name: 'SvgPrimitives',
            type: 'primitives',
            description: (
              <>
                What <A href="#svgPrimitives">svgPrimitives()</A> returns.
              </>
            ),
          },
          {
            name: 'Attrs, AttrValue',
            type: 'primitives',
            description: (
              <>
                What <C>el()</C> accepts. <C>AttrValue</C> includes <C>undefined</C>, <C>null</C>{' '}
                and <C>false</C>, all of which drop the attribute.
              </>
            ),
          },
        ]}
      />
    </>
  )
}
