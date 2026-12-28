/**
 * Geometry that only a renderer needs: framing, arcs, and a decorative star
 * field.
 *
 * The core library computes where things *are* — `systemPositions()`,
 * `fieldCenter()`. It stops there on purpose, because an arc path is a shape to
 * draw rather than a fact about the world. Those pieces live here.
 *
 * Everything is pure and deterministic. The same system always frames the same
 * way, and the same seed always seeds the same backdrop.
 */

import {
  hashSeed,
  mulberry32,
  round,
  toRad,
  type Galaxy,
  type StarSystem,
} from '@industrieh/starmap'

/** A rectangle of world units, in SVG `viewBox` order. */
export interface ViewBox {
  x: number
  y: number
  w: number
  h: number
}

/** Empty space kept around a system's edge, as a fraction of `outerLimit`. */
export const SYSTEM_MARGIN = 0.45

/** Empty space kept around a galaxy, as a fraction of its largest dimension. */
export const GALAXY_MARGIN = 0.12

/**
 * How many decimals the numbers of something `span` units across need: enough for
 * a step of a ten-thousandth of it, a tenth of a pixel on a thousand.
 *
 * That is two from 100 units up, so nearly always. But world units are yours: the
 * inner planets described in astronomical units make a view 4 units wide, where
 * two decimals round every stroke width down to `0` and move a planet by jumps of
 * several pixels.
 *
 * @internal Not part of the public API.
 */
export function decimalsFor(span: number): number {
  if (!Number.isFinite(span) || span <= 0) return 2
  return Math.min(Math.max(Math.ceil(4 - Math.log10(span)), 2), 20)
}

/**
 * A number, ready to be written down. One that is not finite becomes `0`: no SVG
 * reader accepts the word `NaN`.
 *
 * @internal Not part of the public API.
 */
export const written = (value: number, decimals: number): number =>
  Number.isFinite(value) ? round(value, decimals) : 0

/** The longer side of a view: what sizes and precision are relative to. */
const spanOf = (view: ViewBox): number => Math.max(view.w, view.h)

/**
 * {@link decimalsFor} a whole view.
 *
 * @internal Not part of the public API.
 */
export const decimalsIn = (view: ViewBox): number => decimalsFor(spanOf(view))

/**
 * Format a {@link ViewBox} as the `viewBox` attribute.
 *
 * Two decimals, and more in a view under 100 units across — so zooming far into a
 * large map stays smooth instead of moving by hundredths of a unit.
 */
export function viewBoxAttr(view: ViewBox): string {
  const decimals = decimalsIn(view)
  return [view.x, view.y, view.w, view.h].map((n) => written(n, decimals)).join(' ')
}

/**
 * Framing for one system: its edge, plus a margin.
 *
 * A system's star sits at `(0, 0)` and `outerLimit` is how far its contents
 * reach, so the box is square and centred on the origin.
 *
 * @param margin extra space as a fraction of `outerLimit` — `0` crops to the
 * outermost object
 */
export function systemViewBox(system: StarSystem, margin: number = SYSTEM_MARGIN): ViewBox {
  // A system whose outerLimit is 0 or nonsense still has to produce a valid
  // document, so fall back to something a reader can display.
  const limit =
    Number.isFinite(system.outerLimit) && system.outerLimit > 0 ? system.outerLimit : 100
  const reach = limit * (1 + marginOf(margin, SYSTEM_MARGIN))
  return { x: -reach, y: -reach, w: reach * 2, h: reach * 2 }
}

/** A margin that can be drawn: `0` at least, and the usual one when it is not a number. */
const marginOf = (margin: number, usual: number): number =>
  Number.isFinite(margin) ? Math.max(margin, 0) : usual

/**
 * Side of the view of a galaxy that has no size: no system, or a single one. Any
 * value would do, since everything drawn there is a fraction of the view.
 */
const NO_SIZE = 200

/**
 * Framing for a whole galaxy: the bounding box of its systems, plus a margin.
 *
 * Unlike a system, a galaxy is not centred on the origin — `createGalaxy()`
 * keeps the positions you gave it.
 *
 * A galaxy with a single system has no size to frame: it gets a box 200 units
 * across, centred on that system. So does an empty one, centred on the origin.
 *
 * @param margin extra space as a fraction of the largest dimension
 */
export function galaxyViewBox(galaxy: Galaxy, margin: number = GALAXY_MARGIN): ViewBox {
  // A loop, not `Math.min(...xs)`: a call takes about 120 000 arguments at most.
  let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity]
  for (const { x, y } of galaxy.systems) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, y)
    bottom = Math.max(bottom, y)
  }

  const [width, height] = [right - left, bottom - top]
  const largest = Math.max(width, height)
  if (largest <= 0) {
    const [x, y] = Number.isFinite(largest) ? [left, top] : [0, 0]
    return { x: x - NO_SIZE / 2, y: y - NO_SIZE / 2, w: NO_SIZE, h: NO_SIZE }
  }

  // Systems in a straight line give a box with no width or no height, which would
  // render as nothing at all. The thin side is widened on both sides of the line.
  const w = Math.max(width, largest / 1000)
  const h = Math.max(height, largest / 1000)
  const pad = largest * marginOf(margin, GALAXY_MARGIN)

  return {
    x: left - (w - width) / 2 - pad,
    y: top - (h - height) / 2 - pad,
    w: w + pad * 2,
    h: h + pad * 2,
  }
}

/**
 * The `d` of a circular arc centred on the origin.
 *
 * Used for asteroid belts, which are arcs rather than full rings.
 *
 * A single SVG arc cannot describe a complete circle — its end point would be
 * its start point, and the arc would be empty — so past 359.5° it becomes two
 * half circles.
 *
 * @param r radius
 * @param startDeg where the arc starts
 * @param sweepDeg how far it spans, clockwise — counter-clockwise when negative
 */
export function arcPath(r: number, startDeg: number, sweepDeg: number): string {
  const decimals = decimalsFor(r * 2)
  const n = (value: number): number => written(value, decimals)
  const point = (deg: number): string =>
    `${n(Math.cos(toRad(deg)) * r)} ${n(Math.sin(toRad(deg)) * r)}`

  const clockwise = sweepDeg < 0 ? 0 : 1
  const span = Math.abs(sweepDeg)
  if (span >= 359.5) {
    const half = `A ${n(r)} ${n(r)} 0 1 ${clockwise}`
    return `M ${n(r)} 0 ${half} ${n(-r)} 0 ${half} ${n(r)} 0`
  }
  const large = span > 180 ? 1 : 0
  return `M ${point(startDeg)} A ${n(r)} ${n(r)} 0 ${large} ${clockwise} ${point(startDeg + sweepDeg)}`
}

/**
 * The sizes a system drawing derives from its view.
 *
 * A system can be 300 world units across or 30 000. Sizing a gate glyph or a
 * label in absolute units would make it fill the view in one system and vanish
 * in the next, so they are fractions of the view instead. Only the objects
 * themselves — star radius, planet radius, orbits — keep their real size.
 *
 * Exported so that an overlay drawn on top — a selection ring, a ship — can be
 * sized exactly like the drawing under it.
 */
export interface SystemScale {
  /** Spacing unit: a 200th of the view's width. Glyphs and gaps are multiples of it. */
  u: number
  /** Stroke unit: a stroke of `1` is a thin, always-visible line. */
  k: number
  /** Label font size. */
  font: number
}

/** The sizes {@link renderSystem} uses for a given view. */
export function systemScale(view: ViewBox): SystemScale {
  return { u: view.w / 200, k: view.w / 800, font: view.w / 65 }
}

/**
 * The sizes a galaxy drawing derives from its view: a galaxy may be 200 units
 * across or 200 000, and a system dot has to stay a dot in both.
 */
export interface GalaxyScale {
  /** Radius of a system's dot. */
  dot: number
  /** Radius of the faction ring around it. */
  ring: number
  /** Radius of its halo. */
  glow: number
  /** Stroke unit. */
  k: number
  /** Label font size. */
  font: number
}

/** The sizes {@link renderGalaxy} uses for a given view. */
export function galaxyScale(view: ViewBox): GalaxyScale {
  const span = spanOf(view)
  return {
    dot: span * 0.004,
    ring: span * 0.011,
    glow: span * 0.022,
    k: span * 0.0005,
    font: span * 0.0133,
  }
}

/** One star of the decorative backdrop. */
export interface BackdropStar {
  x: number
  y: number
  /** Radius, in world units. */
  r: number
  /** Opacity, `0` to `1`. */
  o: number
}

/**
 * A field of decorative stars, sown in a square centred on the origin.
 *
 * It is scenery, so it runs on its own seed rather than on the galaxy's. A
 * generator that shares one sequence with its backdrop would shift its whole
 * universe by changing the number of background stars.
 *
 * @param count how many
 * @param radius half-side of the square they are sown in
 * @param seed anything stable — a string is hashed, a number is used as is
 * @param scale multiplies each dot's radius. Dots are sized in world units, so
 * a galaxy-wide view needs bigger ones than a single system to look the same.
 */
export function backdropStars(
  count: number,
  radius: number,
  seed: string | number,
  scale = 1,
): BackdropStar[] {
  const next = mulberry32(typeof seed === 'string' ? hashSeed(seed) : seed)
  return Array.from({ length: Math.max(count, 0) }, () => ({
    x: (next() * 2 - 1) * radius,
    y: (next() * 2 - 1) * radius,
    r: (0.4 + next() * 1.4) * scale,
    o: 0.12 + next() * 0.55,
  }))
}
