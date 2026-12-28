/**
 * Whether two drawings are the same picture in different units.
 *
 * World units belong to whoever describes the universe. A system written in
 * astronomical units and the same one written a thousand times larger have to come
 * out alike, down to the width of a stroke — which is what a rounding tuned for one
 * size of numbers silently breaks.
 */

import { expect } from 'vitest'

/** What grows with the units. Opacities and angles do not. */
const LENGTHS =
  /\s(?:viewBox|x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|d|width|height|font-size|stroke-width|stroke-dasharray)="([^"]*)"|translate\(([^)]*)\)/g

/** Every length of a drawing, in the order they are written. */
const lengthsOf = (svg: string): number[] =>
  // Without the gradients: theirs are fractions of the shape they fill.
  [...svg.replace(/<defs>.*?<\/defs>/s, '').matchAll(LENGTHS)].flatMap(
    ([, attribute, translate]) => {
      // In a path, `A` takes a radius twice, an angle and two flags: only the lengths are kept.
      const text = (attribute ?? translate ?? '').replaceAll(/(A \S+ \S+) \S+ \S+ \S+/g, '$1')
      return [...text.matchAll(/-?[\d.]+(?:e-?\d+)?/g)].map(([number]) => Number(number))
    },
  )

/** `small` is `large` with every length divided by `ratio`, to a few ten-thousandths of the view. */
export function expectSameShape(small: string, large: string, ratio: number): void {
  const [a, b] = [lengthsOf(small), lengthsOf(large)]
  expect(a.length).toBeGreaterThan(50)
  expect(a).toHaveLength(b.length)
  const view = Number(/viewBox="\S+ \S+ (\S+)/.exec(large)?.[1])
  const worst = Math.max(...a.map((length, i) => Math.abs(length * ratio - (b[i] ?? 0))))
  expect(worst / view).toBeLessThan(2e-4)
}
