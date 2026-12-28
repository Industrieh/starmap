import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { routes } from '../../site/route'
import { SectionLink } from '../../site/section-link'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'not-here', title: 'None of it is in the package', level: 2 },
  { id: 'hooks', title: 'The three hooks', level: 2 },
  { id: 'click', title: 'Click and hover', level: 2 },
  { id: 'selection', title: 'Showing a selection', level: 2 },
  { id: 'pan-zoom', title: 'Pan and zoom', level: 2 },
  { id: 'layers', title: 'Toggling a layer', level: 2 },
  { id: 'perf', title: 'When re-rendering gets expensive', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        The package has no click handler, no hover state, no pan and no zoom. This page is how you
        build all four on top of it — which is easier than it sounds, because the drawing tells you
        what everything is.
      </p>

      <Heading id="not-here">None of it is in the package</Heading>
      <p>
        That is a decision, not an omission. Selection, hover, the camera and the clock are{' '}
        <strong>application state</strong>, and every project holds them differently — in React
        state, in a store, in a game loop, on a server.
      </p>

      <blockquote>
        The package draws one frame for one moment. What is selected, where the camera is and what
        time it is are yours.
      </blockquote>

      <p>
        What it does instead is label everything it draws, so your code can find any object without
        knowing how the drawing is built.
      </p>

      <Heading id="hooks">The three hooks</Heading>
      <PropsTable
        label="The three hooks"
        rows={[
          {
            name: 'data-layer',
            type: 'on each <g>',
            description: (
              <>
                <Code>backdrop</Code>, <Code>orbits</Code>, <Code>fields</Code>, <Code>routes</Code>
                , <Code>star</Code>, <Code>planets</Code>, <Code>gates</Code> for a system;{' '}
                <Code>backdrop</Code>, <Code>lanes</Code>, <Code>systems</Code> for a galaxy.
              </>
            ),
          },
          {
            name: 'data-kind',
            type: 'on each object',
            description: (
              <>
                <Code>star</Code>, <Code>planet</Code>, <Code>station</Code>, <Code>gate</Code>,{' '}
                <Code>field</Code>, <Code>route</Code> in a system; <Code>system</Code> and{' '}
                <Code>lane</Code> on the galaxy map.
              </>
            ),
          },
          {
            name: 'data-id',
            type: 'on each object',
            description: (
              <>
                The model&apos;s own id — the same string you would pass to{' '}
                <Code>indexGalaxy()</Code>. That is what makes the two libraries line up.
              </>
            ),
          },
        ]}
      />

      <CodeBlock
        copy={false}
        code={`<g data-layer="planets">
  <g data-kind="planet" data-id="sol-p1">
    …
    <g data-kind="station" data-id="sol-p1-st0">…</g>
  </g>
</g>`}
      />

      <Callout title="The id is the join between the two packages">
        A click gives you <Code>sol-p1</Code>.{' '}
        <Code>indexGalaxy(galaxy).get(&apos;sol-p1&apos;)</Code> gives you the object, its kind and
        its system. You never have to thread anything through the drawing. Lanes and local routes
        are the two exceptions: they are not objects of the index, so read their{' '}
        <Code>data-kind</Code> first and look them up in <Code>galaxy.lanes</Code> or the
        system&apos;s <Code>localRoutes</Code>.
      </Callout>

      <Heading id="click">Click and hover</Heading>
      <p>
        One listener on the container, and <Code>closest()</Code> to find which object was hit. No
        listener per element, and nothing to re-attach when you re-render. Listen for{' '}
        <Code>pointerdown</Code> rather than <Code>click</Code>: a click needs the press and the
        release to land on the same element, and a drawing re-rendered between the two has replaced
        that element — at sixty frames a second, an ordinary click is often simply lost.
      </p>

      <CodeBlock
        title="interaction.ts"
        code={`import { indexGalaxy } from '@industrieh/starmap'
import { renderSystem } from '@industrieh/starmap-render'

const index = indexGalaxy(galaxy)          // built once
container.innerHTML = renderSystem(system, { t: 0 })

// pointerdown, not click: it fires on the element under the pointer at the press,
// whatever the next frame does to the markup.
container.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return             // the primary button only
  const target = (event.target as Element).closest('[data-id]')
  if (!target) return

  const id = target.getAttribute('data-id')!
  const entry = index.get(id)

  if (entry?.kind === 'planet') {
    console.log(\`\${entry.obj.name} — \${entry.obj.stations.length} stations\`)
  }
})`}
      />

      <p>
        Hover is the same shape with <Code>pointerover</Code>. Because the handler sits on the
        container, it keeps working after every re-render. For a drawing you render once and never
        replace, <Code>click</Code> is fine — it is the replacing that loses it. The other way out
        is to stop replacing what is under the pointer: draw the still layers once and redraw only
        the ones that move, <SectionLink id="perf">below</SectionLink>.
      </p>

      <Callout tone="warn" title="An &lt;img&gt; is not clickable">
        A drawing embedded as a <Code>data:</Code> URI or an <Code>&lt;img src&gt;</Code> is a
        sealed document — the browser never puts its contents in your DOM, so there is nothing to
        click. Inline it if you want interaction.
      </Callout>

      <Heading id="selection">Showing a selection</Heading>
      <p>
        Two ways, and the difference is worth understanding because it decides how much work a
        selection costs.
      </p>

      <p>
        <strong>With CSS</strong> — nothing is re-rendered. The drawing is already in the DOM, so a
        stylesheet reaches it:
      </p>

      <CodeBlock
        code={`/* Your stylesheet, not the package's — it ships none. */
[data-kind='planet'][data-selected] circle {
  stroke: #fff;
  stroke-width: 2;
}`}
      />

      <CodeBlock
        code={`// Then just move an attribute around.
function select(id: string) {
  container.querySelector('[data-selected]')?.removeAttribute('data-selected')
  container.querySelector(\`[data-id="\${CSS.escape(id)}"]\`)?.setAttribute('data-selected', '')
}`}
      />

      <p>
        <strong>By drawing it yourself</strong> — when the highlight is a shape rather than a style.
        The string primitives are exported for exactly this:
      </p>

      <CodeBlock
        code={`import { systemPositions } from '@industrieh/starmap'
import {
  el,
  renderSystemContent,
  systemScale,
  systemViewBox,
  viewBoxAttr,
} from '@industrieh/starmap-render'

const view = systemViewBox(system)
const { u, k } = systemScale(view)   // the drawing's own spacing and stroke units

const at = systemPositions(system, t)
const p = at.get(selectedId)

const ring = p
  ? el('circle', { cx: p.x, cy: p.y, r: u * 4, fill: 'none', stroke: '#fff', 'stroke-width': k * 2 })
  : ''

// Your overlay goes last, so it is drawn on top.
container.innerHTML =
  \`<svg viewBox="\${viewBoxAttr(view)}">\` +
  renderSystemContent(system, { t }) +
  ring +
  '</svg>'`}
      />

      <Callout title="Your overlay is in world units too">
        The positions come from the core, in the same units the drawing uses, and{' '}
        <Code>systemScale()</Code> gives you the sizes the drawing derives from its view — so a ring
        sized in <Code>u</Code> stays in proportion in a system of any size. There is no conversion
        step, which is the point of never using pixels internally. In a view under 100 units across,
        take <Code>el</Code> from{' '}
        <Link href={routes.page('starmap-render', 'api', 'svgPrimitives')}>
          <Code>svgPrimitives(view)</Code>
        </Link>
        : it writes as many decimals as the drawing does.
      </Callout>

      <Heading id="pan-zoom">Pan and zoom</Heading>
      <p>
        This is where <Code>renderSystemContent()</Code> earns its place. Pan and zoom are{' '}
        <strong>nothing but a different viewBox</strong> — so the application owns the root element,
        and the drawing inside it never changes.
      </p>

      <CodeBlock
        title="camera.ts"
        code={`import { galaxyViewBox, renderGalaxyContent, viewBoxAttr } from '@industrieh/starmap-render'

const base = galaxyViewBox(galaxy)
const svg = document.querySelector('svg')!

// The layers are rendered once — they do not depend on the camera.
svg.innerHTML = renderGalaxyContent(galaxy)

let camera = { ...base }

function apply() {
  svg.setAttribute('viewBox', viewBoxAttr(camera))
}

function zoom(factor: number, cx: number, cy: number) {
  const w = camera.w * factor
  const h = camera.h * factor
  // Keep the point under the cursor fixed.
  camera = { x: cx - (cx - camera.x) * factor, y: cy - (cy - camera.y) * factor, w, h }
  apply()
}

function pan(dx: number, dy: number) {
  camera = { ...camera, x: camera.x - dx, y: camera.y - dy }
  apply()
}

apply()`}
      />

      <p>
        Zooming costs one attribute write. Nothing is re-rendered, no string is rebuilt, and the
        browser scales vector geometry it already has — which is why this stays smooth on a large
        galaxy.
      </p>

      <Callout title="Screen pixels to world units">
        A drag gives you pixels. Multiply by <Code>camera.w / svg.clientWidth</Code> to get world
        units, and pan by that. The ratio is also your current zoom level.
      </Callout>

      <Heading id="layers">Toggling a layer</Heading>
      <p>
        <Code>data-layer</Code> makes this a one-liner, and it needs no re-render either:
      </p>

      <CodeBlock
        code={`function setLayer(name: string, visible: boolean) {
  const layer = container.querySelector(\`[data-layer="\${name}"]\`)
  if (layer instanceof SVGElement) layer.style.display = visible ? '' : 'none'
}

setLayer('backdrop', false)   // a cleaner map for a screenshot
setLayer('orbits', false)     // just the bodies`}
      />

      <p>
        Or skip it at render time — <Code>{`{ backdrop: 0 }`}</Code> and{' '}
        <Code>{`{ labels: false }`}</Code> produce a smaller string in the first place.
      </p>

      <Heading id="perf">When re-rendering gets expensive</Heading>
      <p>
        Rebuilding the string every frame is fine for one system. It stops being fine when you have
        several on screen, or a galaxy with thousands of systems. In order of how much they buy you:
      </p>

      <ul>
        <li>
          <strong>Do not re-render what did not change.</strong> The galaxy map takes no{' '}
          <Code>t</Code> — render it once and only touch its <Code>viewBox</Code>.
        </li>
        <li>
          <strong>Redraw only the layers that move.</strong> Only <Code>routes</Code> and{' '}
          <Code>planets</Code> depend on <Code>t</Code>. The <Code>layers</Code> option draws a
          subset, so the still ones — a few hundred backdrop circles among them — can be drawn once.
        </li>
        <li>
          <strong>Move groups instead of re-rendering.</strong> Keep the SVG in the DOM and set a{' '}
          <Code>transform</Code> on each planet&apos;s group from{' '}
          <Link href={routes.page('starmap', 'animating')}>
            <Code>systemPositions()</Code>
          </Link>
          . The package is no longer involved per frame.
        </li>
        <li>
          <strong>Resolve the theme once</strong>, outside the loop — a resolved theme is used as
          is, with no merge per frame.
        </li>
      </ul>

      <CodeBlock
        code={`// Still layers once, moving layers per frame. The stack keeps its order: the star
// sits between the routes and the planets, the gates above them.
const theme = resolveTheme(myTheme)
const draw = (layers: SystemLayer[], t = 0) => renderSystemContent(system, { t, theme, layers })

svg.innerHTML =
  draw(['defs', 'background', 'backdrop', 'orbits', 'fields']) +
  '<g id="moving-routes"></g>' +
  draw(['star']) +
  '<g id="moving-planets"></g>' +
  draw(['gates'])

const routes = svg.querySelector('#moving-routes')!
const planets = svg.querySelector('#moving-planets')!

function frame(t: number) {
  routes.innerHTML = draw(['routes'], t)
  planets.innerHTML = draw(['planets'], t)
}`}
      />

      <CodeBlock
        code={`// Moving groups instead, concretely.
container.innerHTML = renderSystem(system, { t: 0 })   // once

function frame(t: number) {
  const at = systemPositions(system, t)
  for (const planet of system.planets) {
    const p = at.get(planet.id)!
    const g = container.querySelector(\`[data-id="\${CSS.escape(planet.id)}"]\`)
    g?.setAttribute('transform', \`translate(\${p.x} \${p.y})\`)
  }
}`}
      />

      <Callout tone="warn" title="Measure before you do any of this">
        One system is a few dozen objects and an 18 KB string. The naive loop is fast enough far
        longer than you would expect, and every optimisation above costs you the property that made
        the package pleasant: same input, same output.
      </Callout>
    </>
  )
}
