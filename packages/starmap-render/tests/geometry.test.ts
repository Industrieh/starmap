/**
 * Framing, arcs and the backdrop.
 *
 * These are the parts with real arithmetic in them, and the parts a degenerate
 * galaxy breaks first — one system, no systems, a system with nothing in it.
 */

import { createGalaxy } from '@industrieh/starmap'
import { describe, expect, test } from 'vitest'

import {
  arcPath,
  backdropStars,
  galaxyScale,
  galaxyViewBox,
  systemScale,
  systemViewBox,
  viewBoxAttr,
} from '../src/index'
import { galaxy, sol } from './fixture'

describe('systemViewBox', () => {
  test('is square and centred on the star', () => {
    const view = systemViewBox(sol, 0)
    expect(view).toEqual({ x: -sol.outerLimit, y: -sol.outerLimit, w: 600, h: 600 })
  })

  test('the margin is a fraction of the system edge', () => {
    expect(systemViewBox(sol, 0.5).w).toBe(sol.outerLimit * 3)
  })

  test('a negative margin is treated as none, one that is no number as the default', () => {
    expect(systemViewBox(sol, -2)).toEqual(systemViewBox(sol, 0))
    expect(systemViewBox(sol, Number.NaN)).toEqual(systemViewBox(sol))
    expect(galaxyViewBox(galaxy, Number.POSITIVE_INFINITY)).toEqual(galaxyViewBox(galaxy))
  })
})

/** A galaxy with a system at each of these points. */
const at = (...points: [x: number, y: number][]) =>
  createGalaxy({
    systems: points.map(([x, y], i) => ({ id: `s${i}`, name: `S${i}`, x, y, star: { radius: 5 } })),
  })

describe('galaxyViewBox', () => {
  test('encloses every system', () => {
    const view = galaxyViewBox(galaxy, 0)
    expect(view).toEqual({ x: -250, y: 0, w: 650, h: 600 })
  })

  test('a single system sits in the middle of its box, wherever it is', () => {
    expect(galaxyViewBox(at([10, -40]))).toEqual({ x: -90, y: -140, w: 200, h: 200 })
    // Several systems on one point are no larger than one.
    expect(galaxyViewBox(at([10, -40], [10, -40]))).toEqual(galaxyViewBox(at([10, -40])))
  })

  test('systems in a straight line get a box with an area, centred on the line', () => {
    for (const unit of [0.001, 1, 1000]) {
      for (const margin of [0, 0.12]) {
        const flat = galaxyViewBox(at([0, 5 * unit], [40 * unit, 5 * unit]), margin)
        expect(flat.h).toBeGreaterThan(0)
        expect(flat.y + flat.h / 2).toBeCloseTo(5 * unit)
        expect(flat.x + flat.w / 2).toBeCloseTo(20 * unit)
        const upright = galaxyViewBox(at([5 * unit, 0], [5 * unit, 40 * unit]), margin)
        expect([upright.x, upright.y, upright.w, upright.h]).toEqual([
          flat.y,
          flat.x,
          flat.h,
          flat.w,
        ])
      }
    }
  })

  test('takes as many systems as a galaxy can hold', () => {
    // `Math.min(...xs)` overflowed the stack of Node past about 125 000 of them.
    const systems = Array.from({ length: 150_000 }, (_, i) => ({
      ...sol,
      id: `s${i}`,
      x: i,
      y: -i,
    }))
    expect(galaxyViewBox({ ...galaxy, systems }, 0)).toEqual({
      x: 0,
      y: -149_999,
      w: 149_999,
      h: 149_999,
    })
  })

  test('a galaxy with no systems still gets a box', () => {
    expect(galaxyViewBox(createGalaxy({ systems: [] }))).toEqual({
      x: -100,
      y: -100,
      w: 200,
      h: 200,
    })
  })
})

describe('viewBoxAttr', () => {
  test('is the four numbers in order, with two decimals', () => {
    expect(viewBoxAttr({ x: -100.005, y: 0, w: 250.5, h: 300.1234 })).toBe('-100 0 250.5 300.12')
  })

  test('keeps more decimals in a small view, so that zooming in stays smooth', () => {
    expect(viewBoxAttr({ x: 12.3456, y: 0, w: 50, h: 20 })).toBe('12.346 0 50 20')
    expect(viewBoxAttr({ x: 0.01234567, y: 0, w: 0.5, h: 0.5 })).toBe('0.01235 0 0.5 0.5')
  })

  test('never says NaN, which no SVG reader accepts', () => {
    expect(viewBoxAttr({ x: Number.NaN, y: 0, w: Number.POSITIVE_INFINITY, h: 100 })).toBe(
      '0 0 0 100',
    )
  })
})

describe('arcPath', () => {
  test('a quarter turn starts on the right and ends at the bottom', () => {
    expect(arcPath(100, 0, 90)).toBe('M 100 0 A 100 100 0 0 1 0 100')
  })

  test('past half a turn it sets the large-arc flag', () => {
    expect(arcPath(50, 0, 270)).toContain('A 50 50 0 1 1')
  })

  test('a full ring becomes two half circles, because one arc cannot close', () => {
    const path = arcPath(80, 0, 360)
    expect(path.match(/A/g)).toHaveLength(2)
    expect(path).toBe('M 80 0 A 80 80 0 1 1 -80 0 A 80 80 0 1 1 80 0')
  })

  test('a negative sweep turns the other way: the same arc, walked backwards', () => {
    expect(arcPath(100, 90, -90)).toBe('M 0 100 A 100 100 0 0 0 100 0')
    expect(arcPath(100, 0, -270)).toBe('M 100 0 A 100 100 0 1 0 0 100')
    expect(arcPath(80, 0, -360)).toBe('M 80 0 A 80 80 0 1 0 -80 0 A 80 80 0 1 0 80 0')
  })

  test('an arc a fraction of a unit wide is as round as a large one', () => {
    expect(arcPath(0.387, 30, 60)).toBe('M 0.33515 0.1935 A 0.387 0.387 0 0 1 0 0.387')
  })
})

describe('backdropStars', () => {
  test('the same seed gives the same sky', () => {
    expect(backdropStars(5, 100, 'sol')).toEqual(backdropStars(5, 100, 'sol'))
  })

  test('two seeds give two skies', () => {
    expect(backdropStars(5, 100, 'sol')).not.toEqual(backdropStars(5, 100, 'vega'))
  })

  test('a string seed and its own hash are interchangeable in kind, not in value', () => {
    expect(backdropStars(3, 10, 7)).toHaveLength(3)
    expect(backdropStars(3, 10, 'seven')).not.toEqual(backdropStars(3, 10, 7))
  })

  test('stays inside the square it is given', () => {
    for (const star of backdropStars(200, 100, 'sol')) {
      expect(Math.abs(star.x)).toBeLessThanOrEqual(100)
      expect(Math.abs(star.y)).toBeLessThanOrEqual(100)
      expect(star.o).toBeGreaterThan(0)
    }
  })

  test('scale multiplies the dots, not their positions', () => {
    const plain = backdropStars(1, 100, 'sol')[0]!
    const scaled = backdropStars(1, 100, 'sol', 4)[0]!
    expect(scaled.x).toBe(plain.x)
    expect(scaled.r).toBeCloseTo(plain.r * 4)
  })

  test('a count of zero draws no sky', () => {
    expect(backdropStars(0, 100, 'sol')).toEqual([])
  })
})

describe('scales', () => {
  test('a system scale is a fraction of the view width', () => {
    const view = systemViewBox(sol)
    expect(systemScale(view)).toEqual({ u: view.w / 200, k: view.w / 800, font: view.w / 65 })
  })

  test('a galaxy scale follows the larger side of the view', () => {
    const wide = galaxyScale({ x: 0, y: 0, w: 1000, h: 10 })
    const tall = galaxyScale({ x: 0, y: 0, w: 10, h: 1000 })
    expect(wide).toEqual(tall)
    expect(galaxyScale(galaxyViewBox(galaxy)).dot).toBeGreaterThan(0)
  })
})
