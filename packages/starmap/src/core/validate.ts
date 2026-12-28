/**
 * Checking a universe.
 *
 * Two ways in:
 *
 * 1. {@link createGalaxy} always checks what it just built, so you cannot end up
 *    with a structurally broken `Galaxy`;
 * 2. {@link validateGalaxy} runs on a galaxy you read back — `JSON.parse` of a
 *    save file, a server response, a content file edited by hand. TypeScript's
 *    guarantees do not survive serialization; these checks do.
 *
 * ## What is checked
 *
 * Structural and referential integrity:
 *
 * - the format: a galaxy built for another `FORMAT_VERSION` is reported as such,
 *   and nothing else is checked — migrate it first;
 * - runtime types, for **every** field the types promise (`x` really is a finite
 *   number, `name` a non-empty string, `status` a string, a planet an object, a
 *   collection an array). An optional field is checked when it is there;
 * - ids are unique across the whole galaxy — local routes and hyperlanes
 *   included;
 * - documented ranges: `security` and `density` in `[0, 1]`, `arcSweep` in
 *   `[0, 360]`, radii and orbits strictly positive;
 * - every reference by id resolves to an object that exists and has the right
 *   kind;
 * - a link never loops back: no hyperlane from a system to itself, no local
 *   route from an object to itself, no gate reaching its own system;
 * - the counters in `meta` match the real contents.
 *
 * ## What is not checked
 *
 * Whether the world makes sense. Orbits that shrink outward, overlapping
 * planets, a gate inside its star, a network split in two — all accepted. Those
 * are design choices, and they are yours to make.
 *
 * The one you most likely care about is connectivity: use
 * {@link connectedComponents} and decide for yourself whether an unreachable
 * system is an error.
 *
 * ## One mistake, one issue
 *
 * A check that builds on another stays quiet once that one has spoken. Two lanes
 * with no ends are four unknown systems, not two loops and a duplicate on top:
 * what goes away by itself, once the real mistake is fixed, only buries it.
 */

import { FORMAT_VERSION } from './format'
import type {
  AsteroidField,
  Galaxy,
  Gate,
  Hyperlane,
  LocalRoute,
  ObjectKind,
  ObjectRef,
  Planet,
  StarSystem,
  Station,
} from './types'

/** One problem, located by its path in the structure. */
export interface GalaxyIssue {
  /** Path of the offending value, e.g. `systems[3].planets[0].orbit`. */
  path: string
  message: string
}

/** Thrown by {@link createGalaxy} and {@link assertValidGalaxy}. */
export class GalaxyValidationError extends Error {
  readonly issues: readonly GalaxyIssue[]

  constructor(issues: readonly GalaxyIssue[]) {
    const detail = issues.map((i) => `  • ${i.path}: ${i.message}`).join('\n')
    super(`Invalid universe (${issues.length} problem(s)):\n${detail}`)
    this.name = 'GalaxyValidationError'
    this.issues = issues
  }
}

/** Object kinds an {@link ObjectRef} may point at. */
const OBJECT_KINDS = new Set<ObjectKind>(['system', 'star', 'planet', 'station', 'gate', 'field'])

/**
 * Check a galaxy and return the list of its problems, empty if there are none.
 * Never throws, whatever you pass it — which is why it takes `unknown`: hand it
 * `JSON.parse(...)` straight away.
 *
 * @example Loading a save file
 * ```ts
 * const data: unknown = JSON.parse(json)
 * const issues = validateGalaxy(data)
 * if (issues.length) console.error(issues)
 * ```
 */
export function validateGalaxy(galaxy: unknown): GalaxyIssue[] {
  const issues: GalaxyIssue[] = []
  const add: Add = (path, message) => void issues.push({ path, message })

  if (!isObject(galaxy)) {
    add('', 'expected an object')
    return issues
  }
  const g = galaxy as Partial<Galaxy>

  // --- 0. The format. A galaxy built for another version of the contract is
  //        expected to break every rule below, and listing those breaks would
  //        only bury the one message that matters.
  const version: unknown = isObject(g.meta) ? g.meta.formatVersion : undefined
  if (typeof version === 'number' && Number.isFinite(version) && version !== FORMAT_VERSION) {
    add(
      'meta.formatVersion',
      `built for format ${version}, but this library reads format ${FORMAT_VERSION} — migrate it first`,
    )
    return issues
  }

  if (!Array.isArray(g.systems)) {
    add('systems', 'expected an array')
    return issues
  }
  const systems: readonly StarSystem[] = g.systems
  if (!Array.isArray(g.lanes)) add('lanes', 'expected an array')
  const lanes: readonly Hyperlane[] = each(g.lanes)

  // --- 1. Index every object, reporting duplicate ids along the way. The index
  //        is what later steps use to resolve references by id.
  const check = createCheck(add)
  for (const [i, s] of systems.entries()) {
    if (isObject(s)) claimContents(s, `systems[${i}]`, check)
  }

  // --- 2. Contents of each system.
  checkEach(systems, 'systems', check, checkSystem)

  // --- 3. The inter-system network.
  const linked = new Set<string>()
  checkEach(lanes, 'lanes', check, (lane, path) => checkLane(lane, path, check, linked))

  // --- 4. Metadata.
  checkMeta(g.meta, isCountable(systems, g.lanes) ? countContents(systems, lanes) : {}, add)

  return issues
}

/**
 * Same as {@link validateGalaxy}, but throws a {@link GalaxyValidationError}.
 * Once it returns, TypeScript knows the value is a `Galaxy`.
 *
 * @example
 * ```ts
 * const data: unknown = JSON.parse(json)
 * assertValidGalaxy(data)
 * data.systems   // typed: data is a Galaxy from here on
 * ```
 */
export function assertValidGalaxy(galaxy: unknown): asserts galaxy is Galaxy {
  const issues = validateGalaxy(galaxy)
  if (issues.length) throw new GalaxyValidationError(issues)
}

/** The counters of {@link GalaxyMeta}, as computed from the contents. */
export interface ContentCounts {
  systemCount: number
  laneCount: number
  planetCount: number
  stationCount: number
  gateCount: number
  asteroidFieldCount: number
}

/**
 * Count what a galaxy holds. `createGalaxy()` writes these counters and
 * `validateGalaxy()` checks them, both through this one function — so the two
 * can never disagree, malformed entries included.
 *
 * @internal Not part of the public API.
 */
export function countContents(
  systems: readonly StarSystem[],
  lanes: readonly Hyperlane[],
): ContentCounts {
  const planets = systems.flatMap((s) => each(s?.planets))
  return {
    systemCount: systems.length,
    laneCount: each(lanes).length,
    planetCount: planets.length,
    stationCount: planets.reduce((n, p) => n + each(p?.stations).length, 0),
    gateCount: systems.reduce((n, s) => n + each(s?.gates).length, 0),
    asteroidFieldCount: systems.reduce((n, s) => n + each(s?.asteroidFields).length, 0),
  }
}

/**
 * Whether everything that {@link countContents} counts can be read. A list that is
 * not one, or an entry that is not an object, has been reported for that: the
 * counters are off because of it, and saying so of each would only bury it.
 */
function isCountable(systems: readonly StarSystem[], lanes: unknown): boolean {
  return (
    isReadable(systems) &&
    isReadable(lanes) &&
    systems.every(
      (s) =>
        [s.planets, s.gates, s.asteroidFields].every(isReadable) &&
        s.planets.every((p) => isReadable(p.stations)),
    )
  )
}

/** Whether this is a list, and a list of objects. */
const isReadable = (list: unknown): boolean => Array.isArray(list) && list.every(isObject)

/** A usable id: a non-empty string. @internal Not part of the public API. */
export const isId = (v: unknown): v is string => typeof v === 'string' && v.length > 0

/**
 * A plain object: not `null`, and not an array where an object was expected.
 *
 * @internal Not part of the public API.
 */
export const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

// ---------------------------------------------------------------- internals

type Add = (path: string, message: string) => void

/** What an id stands for. `system` is the object it belongs to, or is. */
interface Owner {
  kind: ObjectKind
  system: StarSystem
}

/** What the checks share: where problems go, and which ids exist. */
interface Check {
  add: Add
  owners: ReadonlyMap<string, Owner>
  /** Record the id of a referenceable object, or report it. */
  claim: (path: string, id: unknown, owner: Owner) => void
  /**
   * The same for a local route or a hyperlane. Their ids count towards global
   * uniqueness but they are not referenceable objects, so they stay out of
   * `owners` — otherwise a gate could "reach" a hyperlane.
   */
  claimLink: (path: string, id: unknown) => void
}

function createCheck(add: Add): Check {
  const owners = new Map<string, Owner>()
  const links = new Set<string>()

  /** Reports an id that is missing or taken, and hands back one that is free. */
  const free = (path: string, id: unknown): string | undefined => {
    if (!isId(id)) add(`${path}.id`, 'missing or empty id')
    else if (owners.has(id) || links.has(id)) add(`${path}.id`, `duplicate id: ${show(id)}`)
    else return id
    return undefined
  }

  return {
    add,
    owners,
    claim: (path, id, owner) => {
      const own = free(path, id)
      if (own !== undefined) owners.set(own, owner)
    },
    claimLink: (path, id) => {
      const own = free(path, id)
      if (own !== undefined) links.add(own)
    },
  }
}

/** Tolerates `undefined`, `null` and non-arrays: the mistake is reported elsewhere. */
function each<T>(v: readonly T[] | null | undefined): readonly T[] {
  return Array.isArray(v) ? v : []
}

/**
 * Hand every entry of a collection to `run`, and report the ones that are not
 * objects. `entries()` also stops at the holes of a sparse array, which
 * `forEach` steps over in silence.
 */
function checkEach<T>(
  list: readonly T[],
  path: string,
  check: Check,
  run: (entry: T, path: string, check: Check, index: number) => void,
): void {
  for (const [i, entry] of list.entries()) {
    if (isObject(entry)) run(entry, `${path}[${i}]`, check, i)
    else check.add(`${path}[${i}]`, 'expected an object')
  }
}

/** {@link checkEach} on a field that has to be there: anything but an array is reported. */
function checkList<T>(
  list: readonly T[],
  path: string,
  check: Check,
  run: (entry: T, path: string, check: Check, index: number) => void,
): void {
  if (Array.isArray(list)) checkEach(list, path, check, run)
  else check.add(path, 'expected an array')
}

/**
 * A value as a message quotes it: a string between quotes, so that `"12"` and
 * `12` read differently, and an object by what it is. `String()` would throw on an
 * object whose own `toString` is not a function, which JSON can hold.
 */
function show(value: unknown): string {
  if (typeof value === 'string') return JSON.stringify(value)
  if (Array.isArray(value)) return 'an array'
  return typeof value === 'object' && value !== null ? 'an object' : String(value)
}

interface NumberRule {
  min?: number
  max?: number
  /** Rejects zero on top of the `min` bound. */
  positive?: boolean
}

function number(path: string, v: unknown, add: Add, rule: NumberRule = {}): void {
  if (typeof v !== 'number' || !Number.isFinite(v)) return add(path, 'expected a finite number')
  if (rule.positive && v <= 0) add(path, 'must be strictly positive')
  if (rule.min !== undefined && v < rule.min) add(path, `must be >= ${rule.min}`)
  if (rule.max !== undefined && v > rule.max) add(path, `must be <= ${rule.max}`)
}

function optionalNumber(path: string, v: unknown, add: Add, rule: NumberRule = {}): void {
  if (v !== undefined) number(path, v, add, rule)
}

function text(path: string, v: unknown, add: Add): void {
  if (!isId(v)) add(path, 'expected a non-empty string')
}

/** Free-form text: any string will do, an empty one included. */
function label(path: string, v: unknown, add: Add): void {
  if (typeof v !== 'string') add(path, 'expected a string')
}

function optionalLabel(path: string, v: unknown, add: Add): void {
  if (v !== undefined) label(path, v, add)
}

/** Claims the id of a system, and of every object in it. */
function claimContents(system: StarSystem, p: string, { claim }: Check): void {
  claim(p, system.id, { kind: 'system', system })
  if (isObject(system.star)) claim(`${p}.star`, system.star.id, { kind: 'star', system })

  for (const [j, planet] of each(system.planets).entries()) {
    if (!isObject(planet)) continue
    claim(`${p}.planets[${j}]`, planet.id, { kind: 'planet', system })
    for (const [k, station] of each(planet.stations).entries()) {
      if (!isObject(station)) continue
      claim(`${p}.planets[${j}].stations[${k}]`, station.id, { kind: 'station', system })
    }
  }
  for (const [j, gate] of each(system.gates).entries()) {
    if (isObject(gate)) claim(`${p}.gates[${j}]`, gate.id, { kind: 'gate', system })
  }
  for (const [j, field] of each(system.asteroidFields).entries()) {
    if (isObject(field)) claim(`${p}.asteroidFields[${j}]`, field.id, { kind: 'field', system })
  }
}

function checkSystem(s: StarSystem, p: string, check: Check): void {
  const { add } = check
  text(`${p}.name`, s.name, add)
  number(`${p}.x`, s.x, add)
  number(`${p}.y`, s.y, add)
  number(`${p}.outerLimit`, s.outerLimit, add, { min: 0 })
  optionalNumber(`${p}.security`, s.security, add, { min: 0, max: 1 })
  if (isObject(s.faction)) {
    text(`${p}.faction.id`, s.faction.id, add)
    text(`${p}.faction.name`, s.faction.name, add)
  } else if (s.faction !== undefined) add(`${p}.faction`, 'expected an object')

  if (isObject(s.star)) {
    text(`${p}.star.name`, s.star.name, add)
    optionalLabel(`${p}.star.class`, s.star.class, add)
    number(`${p}.star.radius`, s.star.radius, add, { positive: true })
  } else add(`${p}.star`, 'missing star')

  checkList(s.planets, `${p}.planets`, check, checkPlanet)
  checkList(s.gates, `${p}.gates`, check, (gate, gp) => checkGate(gate, gp, s, check))
  checkList(s.asteroidFields, `${p}.asteroidFields`, check, checkField)
  checkList(s.localRoutes, `${p}.localRoutes`, check, (r, rp) => checkLocalRoute(r, rp, s, check))
}

function checkPlanet(planet: Planet, p: string, check: Check, rank: number): void {
  const { add } = check
  text(`${p}.name`, planet.name, add)
  if (planet.index !== rank) add(`${p}.index`, `must be ${rank}, its rank in the array`)
  optionalLabel(`${p}.type`, planet.type, add)
  number(`${p}.radius`, planet.radius, add, { positive: true })
  number(`${p}.orbit`, planet.orbit, add, { positive: true })
  number(`${p}.angle`, planet.angle, add)
  number(`${p}.period`, planet.period, add, { min: 0 })
  optionalNumber(`${p}.moons`, planet.moons, add, { min: 0 })
  if (planet.habitable !== undefined && typeof planet.habitable !== 'boolean') {
    add(`${p}.habitable`, 'expected true or false')
  }
  optionalLabel(`${p}.resources`, planet.resources, add)
  checkList(planet.stations, `${p}.stations`, check, (st, sp) => checkStation(st, sp, planet, add))
}

function checkStation(station: Station, p: string, planet: Planet, add: Add): void {
  text(`${p}.name`, station.name, add)
  optionalLabel(`${p}.type`, station.type, add)
  number(`${p}.orbit`, station.orbit, add, { positive: true })
  number(`${p}.angle`, station.angle, add)
  number(`${p}.period`, station.period, add, { min: 0 })
  optionalNumber(`${p}.docks`, station.docks, add, { min: 0 })
  // A planet whose own id is broken has been reported for it.
  if (isId(planet.id) && station.planetId !== planet.id) {
    add(`${p}.planetId`, `must point at its parent planet (${show(planet.id)})`)
  }
}

function checkGate(gate: Gate, p: string, system: StarSystem, { add, owners }: Check): void {
  text(`${p}.name`, gate.name, add)
  number(`${p}.orbit`, gate.orbit, add, { positive: true })
  number(`${p}.angle`, gate.angle, add)
  label(`${p}.status`, gate.status, add)
  if (!Array.isArray(gate.links)) return add(`${p}.links`, 'expected an array')
  for (const [k, link] of gate.links.entries()) {
    if (owners.get(link)?.kind !== 'system') {
      add(`${p}.links[${k}]`, `unknown system: ${show(link)}`)
    } else if (link === system.id) {
      add(`${p}.links[${k}]`, 'a gate cannot reach its own system')
    }
  }
}

function checkField(f: AsteroidField, p: string, { add }: Check): void {
  text(`${p}.name`, f.name, add)
  optionalNumber(`${p}.density`, f.density, add, { min: 0, max: 1 })
  optionalLabel(`${p}.richness`, f.richness, add)

  if (f.kind === 'belt') {
    number(`${p}.orbit`, f.orbit, add, { positive: true })
    number(`${p}.width`, f.width, add, { min: 0 })
    number(`${p}.arcStart`, f.arcStart, add)
    number(`${p}.arcSweep`, f.arcSweep, add, { min: 0, max: 360 })
  } else if (f.kind === 'cluster') {
    number(`${p}.x`, f.x, add)
    number(`${p}.y`, f.y, add)
    number(`${p}.radius`, f.radius, add, { positive: true })
  } else {
    add(`${p}.kind`, `must be 'belt' or 'cluster'`)
  }

  if (!Array.isArray(f.rocks)) return add(`${p}.rocks`, 'expected an array')
  for (const [k, rock] of f.rocks.entries()) checkRock(rock, `${p}.rocks[${k}]`, add)
}

function checkRock(rock: unknown, p: string, add: Add): void {
  const [x, y, radius] = Array.isArray(rock) && rock.length === 3 ? rock : []
  if ([x, y, radius].every((n) => Number.isFinite(n))) {
    number(`${p}[2]`, radius, add, { positive: true })
  } else add(p, 'expected a [x, y, radius] tuple of finite numbers')
}

function checkLocalRoute(route: LocalRoute, p: string, system: StarSystem, check: Check): void {
  check.claimLink(p, route.id)
  optionalLabel(`${p}.type`, route.type, check.add)
  checkRef(route.from, `${p}.from`, system, check)
  checkRef(route.to, `${p}.to`, system, check)
  // Ids are unique across the galaxy, so one id on both ends is one object.
  if (isObject(route.from) && isId(route.from.id) && route.from.id === route.to?.id) {
    check.add(p, 'a local route cannot link an object to itself')
  }
}

function checkRef(ref: ObjectRef, p: string, system: StarSystem, { add, owners }: Check): void {
  if (!isObject(ref)) return add(p, 'expected a { kind, id } reference')
  if (!OBJECT_KINDS.has(ref.kind)) return add(`${p}.kind`, `unknown kind: ${show(ref.kind)}`)
  const owner = owners.get(ref.id)
  if (!owner) return add(`${p}.id`, `unknown object: ${show(ref.id)}`)
  if (owner.kind !== ref.kind) {
    add(`${p}.kind`, `${show(ref.id)} is a ${owner.kind}, not a ${ref.kind}`)
  }
  if (owner.system !== system) {
    const there = isId(owner.system.id) ? owner.system.id : 'another system'
    const here = isId(system.id) ? system.id : 'this one'
    add(`${p}.id`, `${show(ref.id)} belongs to ${there}, not to ${here}`)
  }
}

function checkLane(lane: Hyperlane, p: string, check: Check, linked: Set<string>): void {
  const { add, owners, claimLink } = check
  claimLink(p, lane.id)
  for (const end of ['from', 'to'] as const) {
    if (owners.get(lane[end])?.kind !== 'system') {
      add(`${p}.${end}`, `unknown system: ${show(lane[end])}`)
    }
  }
  number(`${p}.length`, lane.length, add, { min: 0 })

  // What follows compares the two ends, so it takes two of them.
  const { from, to } = lane
  if (!isId(from) || !isId(to)) return
  if (from === to) return add(p, 'a hyperlane cannot link a system to itself')

  // Undirected: the pair is the same whichever end comes first. JSON keeps the
  // key unambiguous whatever characters the ids contain.
  const [a, b] = from < to ? [from, to] : [to, from]
  const pair = JSON.stringify([a, b])
  if (linked.has(pair)) add(p, `these two systems are already linked: ${show(a)} and ${show(b)}`)
  linked.add(pair)
}

function checkMeta(meta: unknown, expected: Partial<ContentCounts>, add: Add): void {
  if (!isObject(meta)) return add('meta', 'missing metadata')

  optionalLabel('meta.seed', meta.seed, add)
  optionalLabel('meta.generatedAt', meta.generatedAt, add)
  for (const [key, value] of Object.entries(expected)) {
    if (meta[key] !== value) add(`meta.${key}`, `does not match the contents: expected ${value}`)
  }
  number('meta.formatVersion', meta.formatVersion, add, { min: 0 })
  number('meta.galaxyRadius', meta.galaxyRadius, add, { min: 0 })
}
