# @industrieh/starmap

## 0.1.0-beta.3

### Minor Changes

- b39b9b4: Fixes from a second full review: what the library promises about any input now holds.

  Before you upgrade: a galaxy saved without a field that the types promise, such as
  a gate with no `status`, is now reported; a seed that is not a string and a
  `randInt()` with no integer between its bounds now throw; and lengths under 10
  units are written with more digits, so they differ from the ones in an old save.

  - `validateGalaxy()` **never throws**, for real. JSON can hold an object that
    `String()` refuses to print, and a message quoting one crashed; so did the
    arithmetic of `createGalaxy()`. A list with holes no longer passes as valid
    either.
  - Validation checks **every field the types promise**: `gate.status`,
    `star.class`, `planet.type`, `resources`, `habitable`, `station.type`,
    `richness`, `localRoute.type`, `meta.seed` and `meta.generatedAt`. A gate with no
    status used to come out of `assertValidGalaxy()` typed as having one. The radius
    of a rock has to be strictly positive, like every other radius.
  - **One mistake gives one issue.** A system with no id or no name, a position that
    is not a number or a lane with no ends no longer drag along a duplicate id, a
    star with no name, a broken length or a loop that was never written, and a list
    that is not one no longer brings every counter of `meta` with it. A number where
    an id was expected is quoted as a number: `unknown system: 12`, not `"12"`.
  - `null` counts as left out on **every** optional field of the input. It already
    did on some; on others it was an error, or it ended up in the galaxy.
  - Universes in small units work. Lane lengths, `outerLimit` and `galaxyRadius` keep
    4 significant digits under 10 units: with 2 decimals, a galaxy that fits in
    `[0, 1]` had lanes of length `0`, and every route was free.
  - The types accept an explicit `undefined` on every optional field. A project made
    with `tsc --init` has `exactOptionalPropertyTypes` on, and
    `habitable: isTerran ? true : undefined` did not compile there.
  - `rng.randInt()` never leaves its bounds: `randInt(0.5, 2.5)` used to give `0` and
    `3`. It throws a `RangeError` when no integer fits, as in `randInt(5, 1)`.
    `weighted()` can no longer pick an entry of weight `0`, and a seed that is not a
    string throws a `TypeError` — every number used to give the same sequence. Text
    seeds and integer bounds draw exactly what they drew before.
  - `round()` never gives `-0`.

### Patch Changes

- db525fa: The install commands of the READMEs ask for `@beta`. Without it, npm installs the
  first beta instead of the newest. Nothing changes in the code.

## 0.1.0-beta.2

### Patch Changes

- ec1e91b: The documentation moved to <https://industrieh.github.io/starmap/>, and the
  READMEs link to `llms.txt` and `llms-full.txt` there. Nothing changes in the code.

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

## 0.1.0-beta.0

### Minor Changes

- First public beta.

  `@industrieh/starmap` describes, validates and queries a star universe:
  `createGalaxy()`, the input schema, routes and indexes, orbital positions over
  time, and a deterministic RNG for writing your own generator.

  `@industrieh/starmap-render` turns that universe into SVG strings:
  `renderSystem()`, `renderGalaxy()`, a theme layer, and the framing helpers
  needed to embed a drawing or make it interactive.
