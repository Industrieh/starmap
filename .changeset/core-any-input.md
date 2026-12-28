---
'@industrieh/starmap': minor
---

Fixes from a second full review: what the library promises about any input now holds.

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
