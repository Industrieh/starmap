/**
 * The string primitives every drawing goes through.
 *
 * This package writes SVG as text. There is no DOM, no `document.createElement`,
 * and no template engine — a handful of functions do all of it, and they are the
 * only place in the package where a `<` character is written.
 *
 * Keeping them in one file is what makes escaping and number formatting
 * unmissable: a drawing function cannot forget them, because it never builds a
 * tag itself.
 *
 * Numbers are written with two decimals. That is a precision in **world units**,
 * so it only suits a drawing of a certain size: {@link svgPrimitives} hands out
 * the same functions with as many decimals as one view needs, and that is what
 * the drawings go through.
 */

import { hashSeed } from '@industrieh/starmap'

import { decimalsIn, written, type ViewBox } from './geometry'

/** A value an attribute can take. `undefined` and `false` drop the attribute. */
export type AttrValue = string | number | boolean | undefined | null

/** Attributes of one element, in the order they will be written. */
export type Attrs = Readonly<Record<string, AttrValue>>

/**
 * Characters XML 1.0 cannot carry at all, escaped or not: the C0 controls other
 * than tab, line feed and carriage return, the non-characters U+FFFE and U+FFFF,
 * and half a surrogate pair — what a name keeps of an emoji it was cut through.
 */
// oxlint-disable-next-line no-control-regex -- matching control characters is the point
const XML_FORBIDDEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|\p{Surrogate}/gu

/**
 * Escape text for XML: `&`, `<`, `>`, `"` and `'` — and drop the characters
 * XML cannot hold at all.
 *
 * Every name in a galaxy is user data. A system called `Ohm & Sons` breaks the
 * document without this, a name carrying a tag would inject markup into
 * whatever page embeds the output, a stray control character makes a `.svg` file
 * that strict XML readers refuse, and half an emoji makes `encodeURIComponent()`
 * throw on the way to a `data:` URI.
 *
 * `&` is replaced first, otherwise it would re-escape the entities added after
 * it.
 */
export function escapeXml(value: string): string {
  return value
    .replace(XML_FORBIDDEN, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

/**
 * Format a number for an attribute: two decimals, or as many as you ask for, and
 * no trailing zeros.
 *
 * Coordinates come out of trigonometry, so without rounding the document is
 * full of `130.00000000000003` and twice the size for no visible precision.
 * A non-finite value becomes `0` rather than the string `NaN`, which no SVG
 * reader accepts.
 */
export function num(value: number, decimals = 2): string {
  return String(written(value, decimals))
}

/**
 * One element, self-closing when it has no children.
 *
 * @example
 * ```ts
 * el('circle', { r: 4.005, fill: '#fff' })     // <circle r="4" fill="#fff"/>
 * el('g', { class: 'x' }, '<circle r="1"/>')   // <g class="x"><circle r="1"/></g>
 * ```
 *
 * @param decimals how many a number is written with — see {@link svgPrimitives}
 */
export function el(name: string, attrs: Attrs, children = '', decimals = 2): string {
  let out = `<${name}`
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue
    out += ` ${key}="${typeof value === 'number' ? num(value, decimals) : escapeXml(String(value))}"`
  }
  return children === '' ? `${out}/>` : `${out}>${children}</${name}>`
}

/**
 * A `<g>` wrapping several parts, one per line.
 *
 * Empty parts are dropped, and a group left with nothing to draw returns an
 * empty string — a system with no gates produces no gate layer at all, rather
 * than an empty one.
 */
export function group(attrs: Attrs, parts: readonly string[], decimals = 2): string {
  const body = parts.filter((part) => part !== '').join('\n')
  return body === '' ? '' : el('g', attrs, body, decimals)
}

/**
 * The rectangle that fills a drawing behind everything else.
 *
 * It is three times the `viewBox` and centred on it, on purpose.
 * `preserveAspectRatio` letterboxes a drawing whose box does not match the space
 * it is given, and those bands sit *outside* the `viewBox` — a rectangle of
 * exactly the right size leaves them transparent, showing the page through
 * them.
 */
export function background(view: ViewBox, fill: string): string {
  return svgPrimitives(view).el('rect', {
    x: view.x - view.w,
    y: view.y - view.h,
    width: view.w * 3,
    height: view.h * 3,
    fill,
  })
}

/**
 * A `stroke-dasharray` value.
 *
 * Dash patterns are the one place a length is written into a string instead of
 * an attribute of its own, so they would otherwise escape {@link num} and put
 * `3.2624999999999997` in the output.
 */
export function dash(...lengths: readonly number[]): string {
  return lengths.map((length) => num(length)).join(' ')
}

/** A `<text>` element. The content is escaped; callers pass raw names. */
export function text(content: string, attrs: Attrs, decimals = 2): string {
  return el('text', attrs, escapeXml(content), decimals)
}

/** The primitives that write numbers, at the precision of one view. */
export interface SvgPrimitives {
  num(value: number): string
  el(name: string, attrs: Attrs, children?: string): string
  group(attrs: Attrs, parts: readonly string[]): string
  text(content: string, attrs: Attrs): string
  dash(...lengths: readonly number[]): string
}

/**
 * {@link num}, {@link el}, {@link group}, {@link text} and {@link dash}, writing
 * as many decimals as a view needs: two from 100 units across up, more below.
 *
 * Both renderers draw with these. Take yours from here too when you add an overlay
 * to a universe in small units — astronomical units, light years — where a stroke
 * a thousandth of the view wide would be rounded down to `0`.
 *
 * @example
 * ```ts
 * const view = systemViewBox(system)
 * const { el } = svgPrimitives(view)
 * el('circle', { r: systemScale(view).u })   // r="0.0223" in a view 4.47 units wide
 * ```
 */
export function svgPrimitives(view: ViewBox): SvgPrimitives {
  const decimals = decimalsIn(view)
  return {
    num: (value) => num(value, decimals),
    el: (name, attrs, children) => el(name, attrs, children, decimals),
    group: (attrs, parts) => group(attrs, parts, decimals),
    text: (content, attrs) => text(content, attrs, decimals),
    dash: (...lengths) => lengths.map((length) => num(length, decimals)).join(' '),
  }
}

/**
 * Make a string safe to use as the start of an XML `id`, and inside the
 * `url(#…)` that references it.
 *
 * Ids are free-form in the model, so a prefix built from one may hold a space
 * or a bracket — and `url(#alpha centauri-glow)` points nowhere, silently.
 * Anything but letters, digits, `-` and `_` becomes `_`, and a prefix that does
 * not start with a letter or `_` gets one in front.
 *
 * That alone would make one prefix out of many: every id of four Cyrillic letters
 * ends up as `____`. So a prefix that had to change also gets a hash of what it
 * was, and two drawings on one page still have gradients of their own.
 */
export function idPrefixOf(raw: string): string {
  const safe = raw.replaceAll(/[^A-Za-z0-9_-]/g, '_').replace(/^(?![A-Za-z_])/, '_')
  return safe === raw ? raw : `${safe}-${hashSeed(raw).toString(36)}`
}
