/**
 * Robustness: input that is not what the types say it is.
 *
 * Both entry points meet data TypeScript never saw — a content file edited by
 * hand, a save from an older build, a server response. Three promises are pinned
 * down here:
 *
 * - `validateGalaxy()` never throws, whatever it is given;
 * - `createGalaxy()` answers a malformed description with a
 *   `GalaxyValidationError` that names the problems — never with a `TypeError`
 *   from its own internals;
 * - it names the field that is broken, and no other.
 *
 * Two tests fuzz the first two deterministically: a few nodes of a valid
 * structure, picked at random, are replaced by a value of the wrong type,
 * thousands of times over. The last two break every field in turn.
 */

import { describe, expect, test } from 'vitest'

import {
  createGalaxy,
  createRng,
  FORMAT_VERSION,
  GalaxyValidationError,
  validateGalaxy,
  type GalaxyInput,
  type GalaxyIssue,
  type Rng,
} from '../src/index'
import { universe } from './fixture'

/** What `createGalaxy()` threw — failing the test if it threw anything else, or nothing. */
function issuesOf(input: unknown): GalaxyIssue[] {
  try {
    createGalaxy(input as GalaxyInput)
  } catch (error) {
    if (error instanceof GalaxyValidationError) return [...error.issues]
    throw error
  }
  throw new Error('createGalaxy accepted a malformed description')
}

const pathsOf = (input: unknown): string[] => issuesOf(input).map((i) => i.path)

/** A structure to break, field by field. */
// oxlint-disable-next-line typescript/no-explicit-any -- the types are what the tests go against
type Mutable = any

/**
 * An object JSON can carry and `String()` cannot print: its own `toString` hides
 * the usual one, and is not a function. Reading it as a number fails the same way.
 */
function unprintable(): unknown {
  return JSON.parse('{ "toString": null, "valueOf": null }')
}

const system = (id: string, extra: object = {}) => ({
  id,
  name: id,
  x: 0,
  y: 0,
  star: { radius: 10 },
  ...extra,
})

describe('createGalaxy names what is malformed', () => {
  test('an entry that is not an object', () => {
    expect(pathsOf({ systems: [null] })).toEqual(['systems[0]'])
    expect(pathsOf({ systems: [system('a', { planets: [42] })] })).toEqual([
      'systems[0].planets[0]',
    ])
  })

  test('a collection that is not an array', () => {
    expect(pathsOf({ systems: [system('a', { planets: 'oops' })] })).toEqual(['systems[0].planets'])
    const gate = { name: 'Gate', orbit: 10, links: 'vega' }
    expect(pathsOf({ systems: [system('a', { gates: [gate] })] })).toEqual([
      'systems[0].gates[0].links',
    ])
  })

  test('a missing star is reported as missing', () => {
    expect(issuesOf({ systems: [{ id: 'a', name: 'A', x: 0, y: 0 }] })).toEqual([
      { path: 'systems[0].star', message: 'missing star' },
    ])
  })

  test('an unknown field kind is reported, not quietly turned into a cluster', () => {
    const field = { kind: 'blet', name: 'Belt', orbit: 10, width: 2, arcStart: 0, arcSweep: 90 }
    expect(pathsOf({ systems: [system('a', { asteroidFields: [field] })] })).toEqual([
      'systems[0].asteroidFields[0].kind',
    ])
  })

  test('a lane list that is not an array does not hide the other problems', () => {
    expect(pathsOf({ systems: [system('a', { x: 'far' })], lanes: 'none' })).toEqual([
      'lanes',
      'systems[0].x',
    ])
  })
})

describe('validateGalaxy never throws', () => {
  test('on a null system next to valid metadata', () => {
    const galaxy = { meta: { formatVersion: FORMAT_VERSION }, systems: [null], lanes: [] }
    expect(() => validateGalaxy(galaxy)).not.toThrow()
    expect(validateGalaxy(galaxy).map((i) => i.path)).toContain('systems[0]')
  })

  test('on a galaxy built for another format, which is reported as that and nothing else', () => {
    const galaxy = JSON.parse(JSON.stringify(createGalaxy(universe)))
    galaxy.meta.formatVersion = FORMAT_VERSION + 1
    galaxy.systems = 'a shape this version cannot read'
    expect(validateGalaxy(galaxy)).toEqual([
      {
        path: 'meta.formatVersion',
        message: `built for format ${FORMAT_VERSION + 1}, but this library reads format ${FORMAT_VERSION} — migrate it first`,
      },
    ])
  })

  test('on objects that refuse to become text, wherever a message quotes a value', () => {
    const base = JSON.stringify(createGalaxy(universe))
    const places: ((g: Mutable) => void)[] = [
      (g) => (g.systems[0].id = unprintable()),
      (g) => (g.systems[0].planets[1].id = unprintable()),
      (g) => (g.systems[0].gates[0].links[0] = unprintable()),
      (g) => (g.systems[0].localRoutes[0].to.kind = unprintable()),
      (g) => (g.systems[0].localRoutes[0].to.id = unprintable()),
      (g) => (g.lanes[0].from = unprintable()),
      (g) => (g.lanes[0].id = unprintable()),
    ]
    for (const [i, put] of places.entries()) {
      const galaxy = JSON.parse(base)
      put(galaxy)
      expect(validateGalaxy(galaxy), `place ${i}`).not.toEqual([])
    }
  })

  test('on a list with holes, and reports each of them', () => {
    const systems = [system('a')]
    systems[2] = system('b')
    expect(pathsOf({ systems })).toEqual(['systems[1]'])

    const rocks: unknown[] = [[1, 2, 3]]
    rocks[2] = [1, 2, 3]
    const field = { kind: 'cluster', name: 'C', x: 0, y: 0, radius: 5, rocks }
    expect(pathsOf({ systems: [system('a', { asteroidFields: [field] })] })).toEqual([
      'systems[0].asteroidFields[0].rocks[1]',
    ])
  })

  test('on any corruption of a valid galaxy', () => {
    const base = JSON.stringify(createGalaxy(universe))
    const rng = createRng('fuzz:validate')
    for (let run = 0; run < 3_000; run++) {
      const galaxy = JSON.parse(base)
      corrupt(galaxy, rng)
      expect(() => validateGalaxy(galaxy)).not.toThrow()
    }
  })
})

describe('createGalaxy throws nothing but GalaxyValidationError', () => {
  test('on objects that refuse to become a number, or an id', () => {
    const planet = { name: 'P', orbit: 5, radius: 1, stations: [{ name: 'S', orbit: 1 }] }
    const rock = [1, 1, 1]
    const field = { kind: 'cluster', name: 'C', x: 0, y: 0, radius: 5, rocks: [rock] }
    for (const [i, input] of [
      {
        systems: [system('a', { x: unprintable() }), system('b')],
        lanes: [{ from: 'a', to: 'b' }],
      },
      { systems: [system('a', { id: unprintable(), planets: [planet] })] },
      { systems: [system('a', { planets: [{ ...planet, id: unprintable() }] })] },
      { systems: [system('a', { planets: [{ ...planet, orbit: unprintable() }] })] },
      { systems: [system('a', { asteroidFields: [{ ...field, x: unprintable() }] })] },
      {
        systems: [system('a', { asteroidFields: [{ ...field, rocks: [[unprintable(), 1, 1]] }] })],
      },
      { systems: [system('a')], lanes: [{ from: unprintable(), to: 'a' }] },
    ].entries()) {
      expect(issuesOf(input), `input ${i}`).not.toEqual([])
    }
  })

  test('on any corruption of a valid description', () => {
    const base = JSON.stringify(universe)
    const rng = createRng('fuzz:create')
    for (let run = 0; run < 3_000; run++) {
      const input = JSON.parse(base)
      corrupt(input, rng)
      try {
        createGalaxy(input)
      } catch (error) {
        // The one documented exception: the root itself is unusable.
        if (!Array.isArray(input.systems)) expect(error).toBeInstanceOf(TypeError)
        else expect(error).toBeInstanceOf(GalaxyValidationError)
      }
    }
  })
})

/** The issues that stand neither in what was broken, nor on what holds it: a rock is one tuple. */
const elsewhere = (issues: GalaxyIssue[], path: string): GalaxyIssue[] =>
  issues.filter(
    (issue) =>
      !issue.path.startsWith(path) &&
      !path.startsWith(issue.path) &&
      // Written by hand, a reference to what is no longer there is a problem of its own.
      !/^unknown (system|object): /.test(issue.message),
  )

describe('what is broken is reported, and nothing that follows from it', () => {
  test('by createGalaxy', () => {
    for (const { copy, path, label } of brokenEverywhere(universe, GARBAGE)) {
      // Without its list of systems, the description is a `TypeError`: see above.
      if (path === 'systems') continue
      const issues = validateGalaxy(createGalaxy(copy, { validate: false }))
      const at = path === 'seed' || path === 'generatedAt' ? `meta.${path}` : path
      expect(elsewhere(issues, at), label).toEqual([])
    }
  })

  test('by validateGalaxy, on a galaxy read back', () => {
    // An empty list and another id are changes, not mistakes: the counters have a right to complain
    // about the first, and the stations of a planet about the second.
    const mistakes = GARBAGE.filter((value) => JSON.stringify(value) !== '[]' && value !== 'text')
    for (const { copy, path, label } of brokenEverywhere(createGalaxy(universe), mistakes)) {
      expect(elsewhere(validateGalaxy(copy), path), label).toEqual([])
    }
  })
})

// ---------------------------------------------------------------- the fuzzer

/** Values of every wrong type, including two JSON cannot carry. */
const GARBAGE: unknown[] = [
  null,
  undefined,
  0,
  -1,
  Number.NaN,
  '',
  'text',
  true,
  [],
  [null],
  {},
  { id: 7 },
  unprintable(),
]

/** Where a value stands in a structure, and the path that an issue would give it. */
interface Slot {
  parent: Record<string, unknown>
  key: string
  path: string
}

/** Every place of a structure, the containers before what they hold. */
function slotsOf(root: object): Slot[] {
  const slots: Slot[] = []
  const walk = (node: unknown, inside: string): void => {
    if (node === null || typeof node !== 'object') return
    const parent = node as Record<string, unknown>
    for (const key of Object.keys(parent)) {
      const path = Array.isArray(node) ? `${inside}[${key}]` : `${inside}.${key}`.replace(/^\./, '')
      slots.push({ parent, key, path })
      walk(parent[key], path)
    }
  }
  walk(root, '')
  return slots
}

/** A copy of a structure for each place in it and each of these values, put there. */
function* brokenEverywhere(
  structure: object,
  values: readonly unknown[],
): Generator<{ copy: Mutable; path: string; label: string }> {
  const json = JSON.stringify(structure)
  for (const [n, { path }] of slotsOf(JSON.parse(json)).entries()) {
    for (const value of values) {
      const copy = JSON.parse(json)
      const { parent, key } = slotsOf(copy)[n]!
      parent[key] = structuredClone(value)
      yield { copy, path, label: `${path} = ${JSON.stringify(value)}` }
    }
  }
}

/** Replace one to three nodes, picked anywhere in the tree, by a value of the wrong type. */
function corrupt(root: object, rng: Rng): void {
  for (let n = rng.randInt(1, 3); n > 0; n--) {
    const slots = slotsOf(root)
    if (slots.length === 0) return
    const { parent, key } = rng.pick(slots)
    // A fresh copy every time: a shared object could end up inside itself.
    parent[key] = structuredClone(rng.pick(GARBAGE))
  }
}
