/**
 * The string primitives.
 *
 * Everything the package writes goes through these functions, so a mistake here
 * is a mistake in every drawing. They are tested on their own for that reason.
 */

import { describe, expect, test } from 'vitest'

import { idPrefixOf } from '../src/core/svg'
import { dash, el, escapeXml, group, num, svgPrimitives, text } from '../src/index'

describe('escapeXml', () => {
  test('escapes the five XML characters', () => {
    expect(escapeXml(`<a href="x">&'`)).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&apos;')
  })

  test('escapes the ampersand first, so entities are not double-escaped', () => {
    expect(escapeXml('&lt;')).toBe('&amp;lt;')
  })

  test('leaves ordinary text alone', () => {
    expect(escapeXml('Alpha Centauri')).toBe('Alpha Centauri')
  })
})

describe('num', () => {
  test('rounds to two decimals', () => {
    expect(num(130.00000000000003)).toBe('130')
    expect(num(1 / 3)).toBe('0.33')
  })

  test('turns a non-finite value into 0 rather than "NaN"', () => {
    expect(num(Number.NaN)).toBe('0')
    expect(num(Number.POSITIVE_INFINITY)).toBe('0')
  })
})

describe('el', () => {
  test('self-closes when there are no children', () => {
    expect(el('circle', { r: 4 })).toBe('<circle r="4"/>')
  })

  test('wraps children when there are some', () => {
    expect(el('g', { class: 'x' }, '<circle/>')).toBe('<g class="x"><circle/></g>')
  })

  test('drops undefined and false attributes, keeps 0', () => {
    expect(el('rect', { x: 0, y: undefined, hidden: false, fill: '#fff' })).toBe(
      '<rect x="0" fill="#fff"/>',
    )
  })

  test('formats numeric attributes and escapes string ones', () => {
    expect(el('text', { x: 0.30000000000000004, 'data-id': 'a"b' })).toBe(
      '<text x="0.3" data-id="a&quot;b"/>',
    )
  })
})

/** The primitives of a view `span` units across. */
const view = (span: number) => svgPrimitives({ x: 0, y: 0, w: span, h: span / 2 })

describe('svgPrimitives', () => {
  test('from 100 units across up, they are the plain functions', () => {
    for (const span of [100, 870, 200_000]) {
      const svg = view(span)
      expect(svg.num(1 / 3)).toBe(num(1 / 3))
      expect(svg.dash(1 / 3, 2 / 3)).toBe(dash(1 / 3, 2 / 3))
      expect(svg.el('a', { r: 1 / 3 })).toBe(el('a', { r: 1 / 3 }))
      expect(svg.text('S', { x: 1 / 3 })).toBe(text('S', { x: 1 / 3 }))
      expect(svg.group({ x: 1 / 3 }, ['<b/>'])).toBe(group({ x: 1 / 3 }, ['<b/>']))
    }
  })

  test('below, every one of them writes more decimals: a ten-thousandth of the view', () => {
    const { num: n, dash: d, el: e, text: t, group: g } = view(4.47)
    expect(n(1 / 3)).toBe('0.3333')
    expect(d(1 / 3, 2 / 3)).toBe('0.3333 0.6667')
    expect(e('a', { r: 1 / 3 }, '<b/>')).toBe('<a r="0.3333"><b/></a>')
    expect(t('S', { x: 1 / 3 })).toBe('<text x="0.3333">S</text>')
    expect(g({ x: 1 / 3 }, ['<b/>'])).toBe('<g x="0.3333"><b/></g>')
    expect(view(99).num(1 / 3)).toBe('0.333')
    expect(view(0.01).num(1 / 3)).toBe('0.333333')
  })

  test('a view with no size falls back on two decimals', () => {
    for (const span of [0, -1, Number.NaN]) expect(view(span).num(1 / 3)).toBe('0.33')
  })
})

describe('group', () => {
  test('joins parts one per line', () => {
    expect(group({ id: 'g' }, ['<a/>', '<b/>'])).toBe('<g id="g"><a/>\n<b/></g>')
  })

  test('drops empty parts', () => {
    expect(group({}, ['<a/>', '', '<b/>'])).toBe('<g><a/>\n<b/></g>')
  })

  test('returns nothing at all when there is nothing to draw', () => {
    expect(group({ id: 'g' }, ['', ''])).toBe('')
  })
})

describe('text', () => {
  test('escapes its content', () => {
    expect(text('Ohm & Sons', { x: 0 })).toBe('<text x="0">Ohm &amp; Sons</text>')
  })
})

describe('characters XML cannot hold', () => {
  test('control characters are dropped, tab and line breaks are kept', () => {
    expect(escapeXml('Bad\u0001Na\u001Fme￾')).toBe('BadName')
    expect(escapeXml('a\tb\nc\rd')).toBe('a\tb\nc\rd')
  })

  test('so a name full of them still gives well-formed text', () => {
    expect(text('Sol\u0000 & co', {})).toBe('<text>Sol &amp; co</text>')
  })

  test('half an emoji goes, a whole one stays: a data: URI can carry the result', () => {
    // What `slice()` leaves when it cuts a name in the middle of a rocket.
    const cut = 'Base 🚀'.slice(0, 6)
    expect(() => encodeURIComponent(cut)).toThrow(URIError)
    expect(escapeXml(cut)).toBe('Base ')
    expect(escapeXml('🚀 Base')).toBe('🚀 Base')
    expect(() => encodeURIComponent(text(cut, {}))).not.toThrow()
  })
})

describe('idPrefixOf', () => {
  test('keeps a safe prefix, repairs any other', () => {
    expect(idPrefixOf('starmap-sol_2')).toBe('starmap-sol_2')
    expect(idPrefixOf('alpha centauri')).toMatch(/^alpha_centauri-[a-z0-9]+$/)
    expect(idPrefixOf('a"b(c)')).toMatch(/^a_b_c_-[a-z0-9]+$/)
    expect(idPrefixOf('42')).toMatch(/^_42-[a-z0-9]+$/)
    expect(idPrefixOf('-x')).toMatch(/^_-x-[a-z0-9]+$/)
    expect(idPrefixOf('')).toMatch(/^_-[a-z0-9]+$/)
  })

  test('two prefixes stay two, even when every character has to change', () => {
    const raw = ['Вега', 'Лира', '太陽', '月光', 'a b', 'a.b', 'a_b', '42', '_42', '']
    expect(new Set(raw.map(idPrefixOf)).size).toBe(raw.length)
    // And always the same: a drawing is a pure function.
    expect(raw.map(idPrefixOf)).toEqual(raw.map(idPrefixOf))
  })
})
