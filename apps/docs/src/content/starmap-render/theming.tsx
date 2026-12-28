import { renderSystem, type ThemeInput } from '@industrieh/starmap-render'
import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { RenderCompare } from '../../site/drawing'
import { routes } from '../../site/route'
import type { TocEntry } from '../registry'
import { SOL } from './fixture'

/** The light theme printed further down this page, and used to draw it. */
const LIGHT: ThemeInput = {
  background: '#f8fafc',
  backdropStar: '#94a3b8',
  label: '#0f172a',
  orbit: '#cbd5e1',
  gateOrbit: '#ddd6fe',
  lane: '#94a3b8',
  highlight: '#7c3aed',
  habitable: '#059669',
  gate: '#7c3aed',
  gateUnstable: '#e11d48',
  field: '#d6c9a0',
  rock: '#a8a29e',
  planets: { frozen: '#7dd3fc', terran: '#16a34a' },
}

const T = 4

const DEFAULT_SVG = renderSystem(SOL, { t: T, idPrefix: 'th-default' })
const DARK_SVG = renderSystem(SOL, { t: T, idPrefix: 'th-dark' })
const LIGHT_SVG = renderSystem(SOL, { t: T, idPrefix: 'th-light', theme: LIGHT })
const FIXED_SVG = renderSystem(SOL, { t: T, idPrefix: 'th-fixed', theme: LIGHT })
const ONE_COLOUR = renderSystem(SOL, {
  t: T,
  idPrefix: 'th-one',
  theme: { planets: { terran: '#f472b6' } },
})
const NO_BACKDROP_FIX = renderSystem(SOL, {
  t: T,
  idPrefix: 'th-trap',
  // Deliberately wrong: a light background with the default pale-blue stars.
  theme: { background: '#f8fafc', label: '#0f172a', orbit: '#cbd5e1' },
})

export const toc: readonly TocEntry[] = [
  { id: 'why', title: 'Why colour lives here', level: 2 },
  { id: 'merging', title: 'How a theme merges', level: 2 },
  { id: 'flat', title: 'The flat colours', level: 2 },
  { id: 'ringed', title: 'Which planets wear a ring', level: 3 },
  { id: 'tables', title: 'The keyed tables', level: 2 },
  { id: 'default-entry', title: 'Every table needs a default', level: 3 },
  { id: 'routes', title: 'Route styles', level: 3 },
  { id: 'writing', title: 'Writing a light theme', level: 2 },
  { id: 'resolve', title: 'Resolving once', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        Every colour the renderer reads, where it comes from, and how to replace one without
        restating the other twenty.
      </p>

      <Heading id="why">Why colour lives here</Heading>
      <p>
        The core carries no <Code>color</Code> and no display label. Mapping{' '}
        <Code>planet.type</Code> to an appearance is a decision of the project that displays it —
        and a colour written into the model stops being usable the day that project needs a light
        theme, a colourblind mode, or a fixed brand palette.
      </p>

      <blockquote>
        No colour in the core, and no world fact in the theme. That line is why the two packages are
        separate.
      </blockquote>

      <p>
        So the theme is a <strong>parameter</strong>. It enters at the call, and the same universe
        can be drawn three different ways on the same page.
      </p>

      <Heading id="merging">How a theme merges</Heading>
      <p>
        There are two layers, exactly like the core&apos;s <Code>GalaxyInput</Code> and{' '}
        <Code>Galaxy</Code>: <Code>ThemeInput</Code> is what you write and every field is optional;{' '}
        <Code>Theme</Code> is what the drawing functions read and everything is filled in.
      </p>

      <p>
        Tables merge <strong>key by key</strong>, so overriding one colour keeps the rest:
      </p>

      <CodeBlock
        code={`renderSystem(system, {
  theme: { background: '#000', planets: { terran: '#7ee787' } },
})

// background        → '#000'      yours
// planets.terran    → '#7ee787'   yours
// planets.gas       → '#d8a06a'   still the default
// planets.default   → '#8b8377'   still the default`}
      />

      <RenderCompare
        left={{
          svg: DEFAULT_SVG,
          alt: 'The Sol system in the default dark theme.',
          label: <>The default theme, untouched.</>,
        }}
        right={{
          svg: ONE_COLOUR,
          alt: 'The same system with one colour changed: Vesper, the terran planet, is pink.',
          label: (
            <>
              One key changed — <Code>{`{ planets: { terran: '#f472b6' } }`}</Code>. Vesper is pink;
              Aurelia, the star, the belt and the gate are all still the default.
            </>
          ),
        }}
      />

      <Callout tone="warn" title="A RouteStyle is replaced whole">
        Merging stops at the table level. <Code>{`{ routes: { mining: { … } } }`}</Code> replaces
        the whole mining style, because a dash pattern without its width is not a style. Give all
        three fields.
      </Callout>

      <Callout title="Setting a field to undefined does not erase it">
        <Code>{`{ background: undefined }`}</Code> falls back to the default rather than leaving a
        hole in the drawing, and so does <Code>{`{ planets: { terran: undefined } }`}</Code>. That
        is deliberate — a spread would otherwise let an optional variable blank out a colour, and a
        shape with no <Code>fill</Code> comes out black.
      </Callout>

      <Heading id="flat">The flat colours</Heading>
      <p>Fifteen single values. Every one of them is a string, passed straight into SVG.</p>

      <PropsTable
        label="The flat colours of a theme"
        rows={[
          {
            name: 'background',
            type: 'string',
            default: '#070b16',
            description: 'Fills the whole view.',
          },
          {
            name: 'backdropStar',
            type: 'string',
            default: '#cdd9ff',
            description: 'The decorative star field behind everything.',
          },
          { name: 'label', type: 'string', default: '#dbe4f5', description: 'Text colour.' },
          {
            name: 'font',
            type: 'string',
            default: 'ui-sans-serif, system-ui, sans-serif',
            description:
              'A font stack, written onto the label groups. Not a colour, but it belongs with them.',
          },
          {
            name: 'orbit',
            type: 'string',
            default: '#2b3d63',
            description: 'Planet orbit circles.',
          },
          {
            name: 'gateOrbit',
            type: 'string',
            default: '#43356e',
            description: 'Gate orbit circles, which are dashed.',
          },
          {
            name: 'lane',
            type: 'string',
            default: '#39507a',
            description: 'Hyperlanes, on the galaxy map.',
          },
          {
            name: 'highlight',
            type: 'string',
            default: '#9a7bff',
            description: (
              <>
                Systems and lanes on the path passed as <Code>highlight</Code>.
              </>
            ),
          },
          {
            name: 'habitable',
            type: 'string',
            default: '#4fd8a5',
            description: (
              <>
                The ring around a planet whose <Code>habitable</Code> is true.
              </>
            ),
          },
          { name: 'gate', type: 'string', default: '#9a7bff', description: 'The gate body.' },
          {
            name: 'gateUnstable',
            type: 'string',
            default: '#ff6b81',
            description: (
              <>
                The ring around a gate whose <Code>status</Code> is <Code>unstable</Code>.
              </>
            ),
          },
          {
            name: 'field',
            type: 'string',
            default: '#6b5a2a',
            description: 'Outline of an asteroid belt or cluster.',
          },
          {
            name: 'rock',
            type: 'string',
            default: '#a89468',
            description: 'The rocks inside a field.',
          },
          {
            name: 'light',
            type: 'string',
            default: '#ffffff',
            description: (
              <>
                The light of the drawing: the core of a star, the lit side of a planet, the centre
                of a system&apos;s glow on the galaxy map. On a light background, a softer value
                keeps stars from washing out.
              </>
            ),
          },
          {
            name: 'shade',
            type: 'string',
            default: '#000000',
            description: 'The dark side of a planet.',
          },
        ]}
      />

      <Heading level={3} id="ringed">
        Which planets wear a ring
      </Heading>
      <p>
        One value in the theme is not a colour: <Code>ringed</Code>, the planet types drawn with a
        ring — for a planet with three <Code>moons</Code> or more, <Code>moons</Code> standing in
        for size, since moons are never drawn. Your own types belong here as much as the core&apos;s
        suggestions do, and the list you pass replaces the default whole.
      </p>

      <CodeBlock
        code={`DEFAULT_THEME.ringed                                 // ['gas', 'ice-giant']

renderSystem(system, { theme: { ringed: ['gas', 'ice-giant', 'gas-dwarf'] } })`}
      />

      <Heading id="tables">The keyed tables</Heading>
      <p>
        Four colour tables, each keyed by a value from the model. Here they are with their defaults:
      </p>

      <CodeBlock
        code={`stars: {          // by star.class
  O: '#9bb0ff',  B: '#aabfff',  A: '#cad7ff',  F: '#f8f7ff',
  G: '#ffe9a8',  K: '#ffc16f',  M: '#ff8f5a',
  default: '#ffe9a8',
}

planets: {        // by planet.type
  lava: '#e2542c',      rocky: '#a08d7d',   desert: '#d9a45b',
  barren: '#8b8377',    terran: '#4fae6a',  ocean: '#2f8fd8',
  toxic: '#9ac93b',     gas: '#d8a06a',     'ice-giant': '#6fb6d9',
  frozen: '#cfe4f0',
  default: '#8b8377',
}

stations: {       // by station.type
  trade: '#61d6c4',     mining: '#c9a227',  military: '#ff6b81',
  research: '#7fb3ff',  shipyard: '#d0a6ff',
  default: '#9fb4d8',
}

factions: {       // by faction.id — drawn as the ring around a system
  neutral: '#8e9bb3',   consortium: '#4ea3ff',  covenant: '#ff5c72',
  syndicate: '#c78bff', pilgrims: '#4fd8a5',
  default: '#8e9bb3',
}`}
      />

      <Heading level={3} id="default-entry">
        Every table needs a default
      </Heading>
      <p>
        This is the part people trip on. The core&apos;s vocabularies are{' '}
        <Link href={routes.page('starmap', 'data-model', 'open-unions')}>open unions</Link>: a
        project can invent <Code>type: &apos;shattered&apos;</Code> and the model accepts it. A
        colour table therefore <strong>cannot be exhaustive</strong>.
      </p>

      <CodeBlock
        code={`import { pickColor, resolveTheme } from '@industrieh/starmap-render'

const theme = resolveTheme({ planets: { terran: '#7ee787' } })

pickColor(theme.planets, 'terran')        // '#7ee787'
pickColor(theme.planets, 'shattered')     // '#8b8377' — the default
pickColor(theme.planets, undefined)       // '#8b8377' — the default too
pickColor(theme.planets, 'constructor')   // '#8b8377' — own keys only`}
      />

      <p>
        <Code>default</Code> is required by the type, so a table you build by hand cannot forget it.
        That is what guarantees a drawing is never missing a colour. And only a table&apos;s own
        keys count: a type you happened to call <Code>constructor</Code> or <Code>toString</Code>{' '}
        gets the default, not something inherited from <Code>Object.prototype</Code>.
      </p>

      <Heading level={3} id="routes">
        Route styles
      </Heading>
      <p>
        Local routes are the one table whose values are objects rather than strings — a route needs
        a stroke, a dash pattern and a width.
      </p>

      <CodeBlock
        code={`routes: {         // by localRoute.type
  orbital:     { stroke: '#5f7fa8', dash: '6 8',  width: 1.1 },
  shortcut:    { stroke: '#43607f', dash: '2 10', width: 0.9 },
  docking:     { stroke: '#61d6c4', dash: '3 4',  width: 0.8 },
  'jump-lane': { stroke: '#9a7bff', dash: '10 6', width: 1.4 },
  mining:      { stroke: '#c9a227', dash: '4 6',  width: 0.9 },
  default:     { stroke: '#5f7fa8', dash: '6 8',  width: 1.1 },
}`}
      />

      <p>
        <Code>dash</Code> is a <Code>stroke-dasharray</Code> value, in that syntax: lengths
        separated by spaces and/or commas — <Code>&apos;6 8&apos;</Code>,{' '}
        <Code>&apos;6,8&apos;</Code> and <Code>&apos;6, 8&apos;</Code> are the same pattern. An
        empty string, <Code>&apos;none&apos;</Code>, or anything that does not read as numbers draws
        a solid line.
      </p>

      <Callout title="The dash patterns are an accessibility decision">
        Each route type gets a <em>distinct</em> pattern, not just a distinct colour — so the map
        stays readable in greyscale, and to a reader who cannot tell two of the colours apart.
        Changing a colour is safe; collapsing two patterns into one costs that.
      </Callout>

      <Heading id="writing">Writing a light theme</Heading>
      <p>
        The default theme is dark. Nothing in the renderer assumes that — a light theme is the same
        object with different values.
      </p>

      <CodeBlock
        title="theme-light.ts"
        code={`import type { ThemeInput } from '@industrieh/starmap-render'

export const LIGHT: ThemeInput = {
  background: '#f8fafc',
  backdropStar: '#94a3b8',
  label: '#0f172a',
  orbit: '#cbd5e1',
  gateOrbit: '#ddd6fe',
  lane: '#94a3b8',
  highlight: '#7c3aed',
  habitable: '#059669',
  gate: '#7c3aed',
  gateUnstable: '#e11d48',
  field: '#d6c9a0',
  rock: '#a8a29e',
  // The tables merge, so only the colours that need to change are listed.
  planets: { frozen: '#7dd3fc', terran: '#16a34a' },
}

renderSystem(system, { theme: LIGHT })`}
      />

      <RenderCompare
        left={{
          svg: DARK_SVG,
          alt: 'The Sol system in the default dark theme.',
          label: <>The default, dark.</>,
        }}
        right={{
          svg: LIGHT_SVG,
          alt: 'The same system in the light theme above: a pale background, grey stars, dark labels.',
          label: <>The theme above. Same system, same t — twelve values and one table.</>,
        }}
      />

      <Callout tone="warn" title="Check the backdrop when you go light">
        <Code>backdropStar</Code> is the one that catches people out. Left at its default it is a
        pale blue, which all but disappears on a pale background — and you get a drawing that looks
        oddly empty for no obvious reason.
      </Callout>

      <RenderCompare
        left={{
          svg: NO_BACKDROP_FIX,
          alt: 'The Sol system on a pale background with the default pale-blue backdrop stars, which are barely visible.',
          label: (
            <>
              <strong>The trap.</strong> Background, label and orbit changed —{' '}
              <Code>backdropStar</Code> forgotten. The star field is still there, and you can barely
              see it.
            </>
          ),
        }}
        right={{
          svg: FIXED_SVG,
          alt: 'The same system in the full light theme, its grey backdrop stars clearly visible.',
          label: (
            <>
              <strong>Fixed.</strong> One more line, <Code>backdropStar: &apos;#94a3b8&apos;</Code>,
              and the sky comes back.
            </>
          ),
        }}
      />

      <Heading id="resolve">Resolving once</Heading>
      <p>
        <Code>resolveTheme()</Code> is cheap but not free — it builds five merged tables. If you
        render every frame, resolve once outside the loop and pass the result: a theme{' '}
        <Code>resolveTheme()</Code> returned is recognised and used as is, so no frame merges
        anything.
      </p>

      <CodeBlock
        code={`import { resolveTheme } from '@industrieh/starmap-render'

// Once.
const theme = resolveTheme(LIGHT)

// Then per frame — recognised as already resolved, so it is used as is, with no merge.
function frame(t: number) {
  container.innerHTML = renderSystemContent(system, { t, theme })
}`}
      />

      <ul>
        <li>
          <Code>DEFAULT_THEME</Code> is exported, so you can read a value or spread from it.
        </li>
        <li>
          <Code>pickColor(table, key)</Code> and <Code>pickRouteStyle(table, key)</Code> are
          exported too — useful when you draw your own overlay and want it to match.
        </li>
      </ul>
    </>
  )
}
