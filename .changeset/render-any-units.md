---
'@industrieh/starmap-render': minor
---

Fixes from a second full review: a drawing no longer depends on the units a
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
