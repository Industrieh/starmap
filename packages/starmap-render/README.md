# @industrieh/starmap-render

Turn a [`@industrieh/starmap`](../starmap) universe into SVG.

```ts
import { createGalaxy } from '@industrieh/starmap'
import { renderSystem } from '@industrieh/starmap-render'

const galaxy = createGalaxy({
  systems: [
    {
      id: 'sol',
      name: 'Sol',
      x: 0,
      y: 0,
      star: { class: 'G', radius: 18 },
      planets: [{ name: 'Earth', type: 'terran', orbit: 150, radius: 6, period: 24 }],
    },
  ],
})

const svg = renderSystem(galaxy.systems[0], { t: 12.5 })
// '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-226.2 -226.2 452.4 452.4">…'

await Bun.write('sol.svg', svg)
```

It returns a **string**. No DOM, no framework, no stylesheet. One dependency:
the core.

## Contents

- [Install](#install)
- [What it does](#what-it-does)
- [Draw a system](#draw-a-system)
- [Draw a galaxy](#draw-a-galaxy)
- [Use the output](#use-the-output)
- [Animate it](#animate-it)
- [Theme it](#theme-it)
- [Make it interactive](#make-it-interactive)
- [API](#api)
- [Guides](#guides)
- [Working with an AI](#working-with-an-ai)

## Install

```bash
bun add @industrieh/starmap@beta @industrieh/starmap-render@beta
```

The core is a real dependency, declared as a caret range and never bundled in —
as long as your own `@industrieh/starmap` is compatible, your application ends
up with one copy of it. Like the core, it runs on Node 18 and later, Bun, Deno,
browsers and workers.

Both packages are in beta, so keep the `@beta`: without it, you get the very
first one. Until `1.0.0`, a minor version may change the API.

The types need TypeScript 5 or later. In a project made by `tsc --init`,
`noUncheckedIndexedAccess` is on and `galaxy.systems[0]` may be `undefined`: the
examples leave that check out. Write `galaxy.systems[0]!` where you know better, or
look the system up by its id with `indexSystems()`.

## What it does

| It does                                        | It does not                |
| ---------------------------------------------- | -------------------------- |
| turn a system or a galaxy into an SVG string   | touch the DOM              |
| place everything at a moment `t` you choose    | run a clock                |
| take its colours from a theme you pass         | ship a stylesheet          |
| tag every object with its id, for hit-testing  | handle clicks, pan or zoom |
| give you the layers without the `<svg>` around | pick a framework for you   |

A string is consumed everywhere: a `.svg` file, a `data:` URI, an `<img src>`, a
server-rendered thumbnail, `innerHTML`, `dangerouslySetInnerHTML`. A component
would only work in one framework.

Interaction follows the same line. Pan, zoom, selection and the clock are
application state, and every project handles them its own way. This package
draws one frame.

## Draw a system

`renderSystem(system, options)` returns a complete document.

```ts
import { indexSystems } from '@industrieh/starmap'
import { renderSystem } from '@industrieh/starmap-render'

const svg = renderSystem(galaxy.systems[0], {
  t: 12.5, // simulation seconds — where the planets are
  width: 800, // optional; without it the drawing fills its container
  height: 800,
  title: 'The Sol system', // announced by a screen reader
  systems: indexSystems(galaxy), // lets a gate label say where it leads
})
```

What ends up in the drawing, back to front: the background, a field of
decorative stars, orbit circles, asteroid fields, local routes, the star,
planets with their stations, then gates.

| option            | default              | what it does                                            |
| ----------------- | -------------------- | ------------------------------------------------------- |
| `t`               | `0`                  | simulation time, in seconds                             |
| `theme`           | dark                 | colours, merged over the default                        |
| `margin`          | `0.45`               | space around the system, as a fraction of `outerLimit`  |
| `labels`          | `true`               | draw names                                              |
| `backdrop`        | `260`                | how many background stars; `0` for none                 |
| `idPrefix`        | `starmap-<systemId>` | prefix of the gradient ids — see below                  |
| `systems`         | —                    | `indexSystems(galaxy)`, to name gate destinations       |
| `layers`          | all                  | draw only these layers — see [drawing](docs/drawing.md) |
| `width`, `height` | —                    | pixel size attributes                                   |
| `title`           | —                    | accessible name                                         |
| `role`            | `img` with a title   | the root's role; `false` for an interactive drawing     |

**Several systems on one page just work.** A page shares one id namespace, and
the gradients carry the star's colour, so their ids are prefixed with the
system's id by default. Pass `idPrefix` only to draw the same system twice with
two themes. Anything but ASCII letters, digits, `-` and `_` becomes `_`, followed
by a short hash that keeps two such prefixes apart.

## Draw a galaxy

`renderGalaxy(galaxy, options)` draws the network: systems as points, hyperlanes
as the lines between them.

```ts
import { findRoute } from '@industrieh/starmap'
import { renderGalaxy } from '@industrieh/starmap-render'

const route = findRoute(galaxy, 'sol', 'kepler')
const svg = renderGalaxy(galaxy, { highlight: route?.systemIds })
```

`highlight` takes an ordered list of system ids — exactly what `findRoute()`
returns. Every system in it is emphasised, and so is every lane between two
consecutive entries.

Nothing moves here, so there is no `t`. At galaxy scale a planet is smaller than
a rounding error.

| option                             | default     | what it does                            |
| ---------------------------------- | ----------- | --------------------------------------- |
| `theme`                            | dark        | colours, merged over the default        |
| `margin`                           | `0.12`      | space around the systems                |
| `labels`                           | `true`      | draw system names                       |
| `backdrop`                         | `400`       | how many background stars; `0` for none |
| `idPrefix`                         | `'starmap'` | prefix of the gradient id               |
| `highlight`                        | —           | a path to bring forward                 |
| `layers`                           | all         | draw only these layers                  |
| `width`, `height`, `title`, `role` | —           | same as above                           |

## Use the output

```ts
// A file
await Bun.write('sol.svg', renderSystem(system))

// An <img>, with no second request
const uri = `data:image/svg+xml,${encodeURIComponent(renderSystem(system))}`

// A page, on the server or in the browser
const html = `<figure>${renderSystem(system)}</figure>`
```

In React: `dangerouslySetInnerHTML={{ __html: renderSystem(system) }}`. The
string is built from your own data, and every name in it is escaped on the way
out.

## Animate it

`t` is simulation seconds, compared against each object's `period`. The package
keeps no clock: your loop decides how fast time moves, whether it pauses, and
whether it runs backwards.

```ts
let t = 0
let last = performance.now()
const frame = (now: number): void => {
  t += (now - last) / 1000 // real time, whatever the refresh rate of the screen
  last = now
  container.innerHTML = renderSystem(system, { t })
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
```

Rebuilding the whole string every frame is fine for a preview and wasteful for a
real map: only the `routes` and `planets` layers depend on `t`. When you get
there, draw the other layers once and redraw just those two with
`renderSystemContent(system, { t, layers: ['routes', 'planets'] })`. See
[docs/recipes.md](docs/recipes.md).

## Theme it

The core carries no colour: `planet.type → appearance` is a decision of the
project that displays it. So it enters here.

```ts
const svg = renderSystem(system, {
  theme: {
    background: '#000',
    planets: { terran: '#7ee787', shattered: '#7d7d8b' },
  },
})
```

A table you pass is merged over the default one, key by key — overriding one
colour keeps the others, and so does setting one to `undefined`. Every table has a
`default` entry, used for a value it does not list, so a project that invents a
planet type still gets a complete drawing.

The whole theme is in [docs/theming.md](docs/theming.md).

## Make it interactive

Every object is drawn in a group that says what it is and which object it is:

```html
<g data-kind="planet" data-id="earth" transform="translate(129.9 75)"></g>
```

One listener on the container is enough — no per-object handlers, and the markup
can be replaced wholesale on the next frame. Listen to `pointerdown` if it is
replaced every frame: a `click` needs the press and the release on the same
element, and a redraw in between swallows it.

```ts
container.addEventListener('pointerdown', (event) => {
  const node = (event.target as Element).closest('[data-id]')
  const id = node?.getAttribute('data-id')
  if (id) select(id)
})
```

Hyperlanes and local routes say what they are too: `data-kind="lane"` and
`data-kind="route"`. Layers carry `data-layer` (`backdrop`, `orbits`, `fields`,
`routes`, `star`, `planets`, `gates`, `lanes`, `systems`), which is what you
style or hide from CSS. An interactive drawing should pass `role: false`, so
that `role="img"` does not hide its objects from assistive technology.

For pan and zoom, take the layers without the document around them and own the
`viewBox` yourself:

```ts
import { renderSystemContent, systemViewBox, viewBoxAttr } from '@industrieh/starmap-render'

const box = systemViewBox(system)
svgElement.setAttribute('viewBox', viewBoxAttr(box)) // then change it as you zoom
svgElement.innerHTML = renderSystemContent(system, { t })
```

## API

### Drawing

| function                             | what it does                         |
| ------------------------------------ | ------------------------------------ |
| `renderSystem(system, options?)`     | one system, as a full SVG document   |
| `renderSystemContent(system, opts?)` | the same layers, without the `<svg>` |
| `renderGalaxy(galaxy, options?)`     | the network, as a full SVG document  |
| `renderGalaxyContent(galaxy, opts?)` | the same layers, without the `<svg>` |
| `svgDocument(view, body, options?)`  | wrap your own layers in a document   |
| `SYSTEM_LAYERS`, `GALAXY_LAYERS`     | every layer name, bottom to top      |

### Framing and shapes

| function                                     | what it does                       |
| -------------------------------------------- | ---------------------------------- |
| `systemViewBox(system, margin?)`             | the box a system is drawn in       |
| `galaxyViewBox(galaxy, margin?)`             | the box a galaxy is drawn in       |
| `viewBoxAttr(view)`                          | that box, as the attribute string  |
| `arcPath(r, startDeg, sweepDeg)`             | the `d` of an arc — asteroid belts |
| `backdropStars(count, radius, seed, scale?)` | a deterministic field of dots      |
| `systemScale(view)`, `galaxyScale(view)`     | the size units a drawing uses      |

### Theme

| export                       | what it is                                                                  |
| ---------------------------- | --------------------------------------------------------------------------- |
| `DEFAULT_THEME`              | the dark theme, complete                                                    |
| `resolveTheme(input?)`       | fill a partial theme in from the default — a resolved one is returned as is |
| `pickColor(table, key)`      | a colour, falling back to `default`                                         |
| `pickRouteStyle(table, key)` | a route style, same rule                                                    |

### SVG string building blocks

`el`, `group`, `text`, `escapeXml`, `num`, `dash`, `background` — the functions
this package builds every tag with. Use them to draw your own overlays in the
same document.

```ts
import { el, group } from '@industrieh/starmap-render'

const ships = group(
  { 'data-layer': 'ships' },
  fleet.map((s) => el('circle', { cx: s.x, cy: s.y, r: 3, fill: '#fff' })),
)
// A function, not a string: `replace()` gives `$&` and `$'` a meaning, a ship name does not.
const svg = renderSystem(system, { t }).replace('</svg>', () => `${ships}</svg>`)
```

They write numbers with two decimals. `svgPrimitives(view)` hands out the same
`num`, `el`, `group`, `text` and `dash`, writing as many as that view needs: two
from 100 units across up, more below. Take them from there in a universe
described in small units.

### Units and conventions

Inherited from the core, unchanged: positions in world units, Y pointing down,
angles in degrees measured clockwise with `0` pointing right, periods in
simulation seconds. A system's star sits at `(0, 0)`.

Sizes that belong to the drawing rather than to the world — glyphs, labels,
stroke widths — are fractions of the view, and numbers are written as precisely
as the view needs. So a system 30 000 units across, one 300 units across and one
measured in astronomical units look the same.

## Guides

- [docs/theming.md](docs/theming.md) — every colour, and how to replace it
- [docs/drawing.md](docs/drawing.md) — how a star, a planet and a belt are built
- [docs/recipes.md](docs/recipes.md) — files, thumbnails, React, pan and zoom,
  animation, overlays
- [docs/architecture.md](docs/architecture.md) — how the code is built, file by
  file
- [CONTRIBUTING.md](CONTRIBUTING.md) — how to work on the package

## Working with an AI

This library is younger than the training data of most assistants, so a model
asked about it cold will invent an API that looks plausible and does not exist.
Two files exist to prevent that:

| file                                                                   | what it is                                                                       |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [`/llms.txt`](https://industrieh.github.io/starmap/llms.txt)           | the map — every guide, as Markdown, with a one-line description, a few kilobytes |
| [`/llms-full.txt`](https://industrieh.github.io/starmap/llms-full.txt) | everything — both packages' READMEs and guides in one file, ~145 KB              |

In an agent that reads project instructions — Claude Code, Cursor, Copilot — one
line does it:

```md
When writing code against @industrieh/starmap-render, read
https://industrieh.github.io/starmap/llms-full.txt first. It is the complete
documentation of the renderer and of the core it draws.
```

In a chat, paste the URL. Offline, download the file and attach it — both are
plain text.

Two things worth telling a model up front, because nothing in the types says so:

- **This package returns strings, not components.** If it suggests a `<Galaxy />`
  or a hook, it is inventing. `renderGalaxy()` gives you SVG markup, and where it
  goes is your decision.
- **It draws one frame, for one moment.** Pan, zoom, hover and selection are not
  here on purpose — `data-id` and `data-kind` are the hooks, the handlers are
  yours.

## Developing

This package lives in a Bun monorepo. See the [root README](../../README.md) for
the repo-wide commands.

```
packages/starmap-render/
  src/
    index.ts            public API
    core/
      svg.ts            escaping, number formatting, element building
      theme.ts          Theme, ThemeInput, DEFAULT_THEME
      geometry.ts       framing, arcs, backdrop
      root.ts           the <svg> element
      system.ts         renderSystem()
      galaxy.ts         renderGalaxy()
  tests/                svg, theme, geometry, system, galaxy, snapshots, types, purity
  docs/                 theming, drawing, recipes, architecture
```

| command              | what it does                 |
| -------------------- | ---------------------------- |
| `bun run build`      | build to `dist/` with tsdown |
| `bun run test`       | Vitest                       |
| `bun run test:watch` | Vitest in watch mode         |
| `bun run typecheck`  | `tsc --noEmit`               |

**The house rule: `src/` imports the core and nothing else.** No DOM, no
framework, no stylesheet, no clock, no unseeded randomness.
`tests/purity.test.ts` checks that file by file, and `tsconfig.base.json` drops
`DOM` from `lib` so a slip is a compile error.
