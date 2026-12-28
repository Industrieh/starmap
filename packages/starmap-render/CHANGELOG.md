# @industrieh/starmap-render

## 0.1.0-beta.3

### Minor Changes

- b9eccf6: Fixes from a second full review: a drawing no longer depends on the units a
  universe is described in.

  Before you upgrade: every drawing of a system gains one attribute,
  `data-layer="star"`, so snapshots have to be updated; and an `idPrefix` with
  anything but ASCII letters, digits, `-` and `_` now ends with a hash.

  - **A galaxy with a single system is drawn.** It came out in a corner of the view,
    with no star and no sky: everything was rounded down to `0`. It is now in the
    middle of a view 200 units across.
  - **Small units work.** In a system measured in astronomical units, orbits were `0`
    wide and planets moved by jumps of several pixels. Numbers are written with two
    decimals from 100 units across up, as before, and with more below. Larger
    drawings are unchanged.
  - New `svgPrimitives(view)`: `num`, `el`, `group`, `text` and `dash` at the
    precision of a view, for an overlay on such a universe. `viewBoxAttr()` follows
    the same rule, so zooming far into a map stays smooth.
  - **Two systems never share gradients**, whatever alphabet their ids are written in.
    `Вега` and `Лира` had the same `idPrefix`, and the second one wore the colour of
    the first. A prefix that has to be cleaned up now ends with a short hash.
  - The group of the star carries `data-layer="star"`, as documented: it can be
    hidden or styled like the other layers.
  - The types accept an explicit `undefined` on every option and in every table of a
    theme: `renderGalaxy(galaxy, { highlight: route?.systemIds })`, the first example
    of the README, did not compile in a project made with `tsc --init`. An
    `undefined` colour in a table falls back to the default one instead of black.
  - A name cut in the middle of an emoji no longer makes `encodeURIComponent()` throw
    on the drawing.
  - `galaxyViewBox()` takes more than 125 000 systems on Node, a margin that is not a
    number falls back to the default one, and `arcPath()` understands a negative
    sweep.

### Patch Changes

- db525fa: The install commands of the READMEs ask for `@beta`. Without it, npm installs the
  first beta instead of the newest. Nothing changes in the code.
- Updated dependencies [b39b9b4]
- Updated dependencies [db525fa]
  - @industrieh/starmap@0.1.0-beta.3

## 0.1.0-beta.2

### Patch Changes

- ec1e91b: The documentation moved to <https://industrieh.github.io/starmap/>, and the
  READMEs link to `llms.txt` and `llms-full.txt` there. Nothing changes in the code.
- Updated dependencies [ec1e91b]
  - @industrieh/starmap@0.1.0-beta.2

## 0.1.0-beta.1

### Minor Changes

- 2971a48: Fixes from a full review of the libraries, and the APIs they called for.

  `@industrieh/starmap`

  - **Node 18 works again**, as `engines` promises: the ES2023 `toSorted()` calls
    that crashed `createGalaxy()` on any galaxy with a lane are gone, and the
    package now typechecks against ES2022 so they cannot come back.
  - `createGalaxy()` answers a malformed description — an entry that is not an
    object, a collection that is not an array, a missing star, an unknown field
    kind — with a `GalaxyValidationError` naming every problem, instead of an
    internal `TypeError`. The galaxy no longer shares the input's rock arrays.
  - A computed `outerLimit` now reaches the stations around the outermost planet,
    and rocks placed outside their field.
  - `validateGalaxy()` takes `unknown` and truly never throws (a `null` system
    used to crash it). `assertValidGalaxy()` narrows its argument to `Galaxy`.
  - Validation now rejects duplicate local route ids, a local route linking an
    object to itself, and reports a galaxy built for another `FORMAT_VERSION` as
    exactly that — one issue, nothing else checked.
  - New `indexNetwork()`: build the hyperlane network once and pass it to
    `findRoute()`, `neighboursOf()`, `lanesOf()` and `connectedComponents()`.
    `findRoute()` now uses a binary heap — same routes, `O((V + E) log V)`.
  - `rng.fork(label)` gives a mechanic its own sequence. `pick([])` and a weighted
    table nothing can be picked from now throw a `RangeError`.

  `@industrieh/starmap-render`

  - The galaxy backdrop is sown around the centre of the view: a galaxy not
    centred on the origin used to get an empty or lopsided sky.
  - `renderSystem()`'s default `idPrefix` is built from the system's id, so
    several systems on one page no longer share gradients, and every prefix is
    made safe for an XML id (`alpha centauri` used to make the star disappear).
  - Route dash patterns accept the full `stroke-dasharray` syntax — commas
    included — and theme lookups ignore keys inherited from `Object.prototype`.
  - New `layers` option and `SYSTEM_LAYERS` / `GALAXY_LAYERS`: draw what never
    moves once, and only `routes` and `planets` each frame.
  - New theme fields `light`, `shade` and `ringed`; a theme returned by
    `resolveTheme()` is reused without being merged again.
  - Lanes and local routes carry `data-kind`; `role: false` drops `role="img"`
    for interactive drawings; `systemScale()` and `galaxyScale()` expose the size
    units of each drawing; `escapeXml()` drops characters XML cannot hold.
  - The dependency on `@industrieh/starmap` is now a caret range, so an
    application shares one copy of the core.

### Patch Changes

- Updated dependencies [2971a48]
  - @industrieh/starmap@0.1.0-beta.1

## 0.1.0-beta.0

### Minor Changes

- First public beta.

  `@industrieh/starmap` describes, validates and queries a star universe:
  `createGalaxy()`, the input schema, routes and indexes, orbital positions over
  time, and a deterministic RNG for writing your own generator.

  `@industrieh/starmap-render` turns that universe into SVG strings:
  `renderSystem()`, `renderGalaxy()`, a theme layer, and the framing helpers
  needed to embed a drawing or make it interactive.

### Patch Changes

- Updated dependencies
  - @industrieh/starmap@0.1.0-beta.0
