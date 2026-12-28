/**
 * Building a universe from a description.
 *
 * `createGalaxy()` is the entry point of the library. It takes the object you
 * give it (see {@link GalaxyInput}), fills in what can be computed, checks the
 * result, and returns a {@link Galaxy} ready to query, serialize or render.
 *
 * One rule explains every default in this file:
 *
 * > Compute what is derivable. Never invent a value that carries meaning.
 *
 * An id, a counter, a lane length or a system's edge all follow from what you
 * provided, so the library fills them in. A planet's type, a system's faction or
 * a field's richness do not, so they stay `undefined`.
 *
 * "Left out" means the same thing on every optional field: a missing key, an
 * `undefined`, or the `null` that JSON writes in its place. Hence the `??` on each
 * of them, `?? undefined` included.
 *
 * A second rule keeps the errors useful: **normalization never guesses at a
 * shape.** An entry that is not an object, or a collection that is not an
 * array, is passed through untouched, and validation then reports it with its
 * path. A description read from a JSON file therefore fails with a
 * `GalaxyValidationError` naming every problem, not with the first `TypeError`
 * the normalization would have tripped on.
 *
 * What is derived from a broken value must not add a problem of its own. A lane
 * between two systems whose positions make no sense gets a length of `0`, an
 * object whose parent has no id gets one from its place in the arrays, and the
 * star of a system with no name is called by the id: the only thing reported is
 * the position, the missing id or the missing name.
 *
 * @example A minimal universe
 * ```ts
 * const galaxy = createGalaxy({
 *   systems: [
 *     { id: 'sol', name: 'Sol', x: 0, y: 0, star: { radius: 18 },
 *       planets: [{ name: 'Earth', orbit: 120, radius: 6, period: 20 }] },
 *     { id: 'alpha', name: 'Alpha', x: 300, y: 80, star: { radius: 14 } },
 *   ],
 *   lanes: [{ from: 'sol', to: 'alpha' }],
 * })
 *
 * galaxy.systems[0].planets[0].id  // 'sol-p0'  — derived
 * galaxy.lanes[0].length           // 310.48    — derived from the positions
 * galaxy.meta.planetCount          // 1
 * ```
 */

import { FORMAT_VERSION } from './format'
import { roundLength } from './geometry'
import type {
  AsteroidFieldInput,
  GalaxyInput,
  GateInput,
  LaneInput,
  LocalRouteInput,
  PlanetInput,
  StationInput,
  SystemInput,
} from './input'
import type {
  AsteroidField,
  Galaxy,
  Gate,
  Hyperlane,
  LocalRoute,
  ObjectRef,
  Planet,
  Rock,
  Star,
  StarSystem,
  Station,
} from './types'
import { assertValidGalaxy, countContents, isId, isObject } from './validate'

export interface CreateGalaxyOptions {
  /**
   * Check the finished galaxy and throw a {@link GalaxyValidationError} listing
   * every problem found. Only turn this off on a hot path whose input you have
   * already validated: without it, a malformed description comes back as a
   * malformed galaxy.
   * @default true
   */
  validate?: boolean | undefined
}

/**
 * Build a complete universe from its description.
 *
 * The result shares nothing with `input`: every object and array is a copy, so
 * changing your description afterwards never changes the galaxy.
 *
 * @throws {GalaxyValidationError} when the finished galaxy is inconsistent —
 * duplicate id, dangling reference, value out of range, an entry of the wrong
 * shape. `error.issues` holds **every** problem found, not just the first one.
 */
export function createGalaxy(input: GalaxyInput, options: CreateGalaxyOptions = {}): Galaxy {
  if (!input || typeof input !== 'object' || !Array.isArray(input.systems)) {
    throw new TypeError('createGalaxy expects an object of the form { systems: SystemInput[] }')
  }

  const systems = normalizeList(input.systems, normalizeSystem)
  const byId = new Map(systems.filter(isObject).map((s) => [s.id, s]))
  const lanes = normalizeList(input.lanes, (l, i) => normalizeLane(l, i, byId))

  const galaxy: Galaxy = {
    meta: {
      seed: input.seed ?? undefined,
      generatedAt: input.generatedAt ?? undefined,
      formatVersion: FORMAT_VERSION,
      ...countContents(systems, lanes),
      galaxyRadius: galaxyRadiusOf(systems),
    },
    systems,
    lanes,
  }

  if (options.validate !== false) assertValidGalaxy(galaxy)
  return galaxy
}

// ---------------------------------------------------------------- internals

/**
 * Normalize an optional collection, entry by entry.
 *
 * - left out (`undefined`, or `null` from JSON) → an empty array;
 * - not an array → returned untouched, for validation to report;
 * - an entry that is not an object → kept as is, for the same reason.
 */
function normalizeList<In, Out>(
  value: readonly In[] | null | undefined,
  normalize: (entry: In, index: number) => Out,
): Out[] {
  if (value === undefined || value === null) return []
  if (!Array.isArray(value)) return value as unknown as Out[]
  return value.map((entry: In, index: number) =>
    isObject(entry) ? normalize(entry, index) : (entry as unknown as Out),
  )
}

/** A copy of an optional array — same pass-through rules as {@link normalizeList}. */
function copyList<T>(value: readonly T[] | null | undefined): T[] {
  if (value === undefined || value === null) return []
  if (!Array.isArray(value)) return value as unknown as T[]
  return [...value]
}

function normalizeSystem(input: SystemInput, index: number): StarSystem {
  const { id, star, faction } = input
  // What the ids of the contents start with: the system's own id, or its place
  // when it has none — `undefined-star` twice would read as a duplicate.
  const base = isId(id) ? id : `systems[${index}]`
  const planets = normalizeList(input.planets, (p, i) => normalizePlanet(p, base, i))
  const gates = normalizeList(input.gates, (g, i) => normalizeGate(g, base, i))
  const fields = normalizeList(input.asteroidFields, (f, i) => normalizeField(f, base, i))

  return {
    id,
    name: input.name,
    x: input.x,
    y: input.y,
    faction: isObject(faction) ? { id: faction.id, name: faction.name } : (faction ?? undefined),
    security: input.security ?? undefined,
    // A missing star stays missing, so that validation says exactly that.
    star: isObject(star)
      ? {
          id: star.id ?? `${base}-star`,
          name: star.name ?? (isId(input.name) ? input.name : base),
          class: star.class ?? undefined,
          radius: star.radius,
        }
      : (star as unknown as Star),
    planets,
    asteroidFields: fields,
    gates,
    outerLimit: input.outerLimit ?? outerLimitOf(star?.radius, planets, gates, fields),
    localRoutes: normalizeList(input.localRoutes, (r, i) => normalizeLocalRoute(r, base, i)),
  }
}

function normalizePlanet(input: PlanetInput, systemBase: string, index: number): Planet {
  const derived = `${systemBase}-p${index}`
  const id = input.id ?? derived
  const base = isId(id) ? id : derived
  return {
    id,
    name: input.name,
    index,
    type: input.type ?? undefined,
    radius: input.radius,
    orbit: input.orbit,
    angle: input.angle ?? 0,
    period: input.period ?? 0,
    moons: input.moons ?? undefined,
    habitable: input.habitable ?? undefined,
    resources: input.resources ?? undefined,
    stations: normalizeList(input.stations, (s, i) => normalizeStation(s, id, base, i)),
  }
}

function normalizeStation(
  input: StationInput,
  planetId: string,
  planetBase: string,
  index: number,
): Station {
  return {
    id: input.id ?? `${planetBase}-st${index}`,
    name: input.name,
    type: input.type ?? undefined,
    planetId,
    orbit: input.orbit,
    angle: input.angle ?? 0,
    period: input.period ?? 0,
    docks: input.docks ?? undefined,
  }
}

function normalizeGate(input: GateInput, systemBase: string, index: number): Gate {
  return {
    id: input.id ?? `${systemBase}-gate${index}`,
    name: input.name,
    orbit: input.orbit,
    angle: input.angle ?? 0,
    links: copyList(input.links),
    status: input.status ?? 'nominal',
  }
}

function normalizeField(
  input: AsteroidFieldInput,
  systemBase: string,
  index: number,
): AsteroidField {
  const common = {
    id: input.id ?? `${systemBase}-ast${index}`,
    name: input.name,
    density: input.density ?? undefined,
    rocks: copyRocks(input.rocks),
    richness: input.richness ?? undefined,
  }
  if (input.kind === 'belt') {
    return {
      ...common,
      kind: 'belt',
      orbit: input.orbit,
      width: input.width,
      arcStart: input.arcStart,
      arcSweep: input.arcSweep,
    }
  }
  if (input.kind === 'cluster') {
    return { ...common, kind: 'cluster', x: input.x, y: input.y, radius: input.radius }
  }
  // An unknown kind is not quietly turned into a cluster: everything is kept,
  // and validation reports the kind itself.
  return { ...(input as object), ...common } as AsteroidField
}

/** Each rock is a tuple, so it is copied too. */
function copyRocks(rocks: readonly Rock[] | null | undefined): Rock[] {
  if (!Array.isArray(rocks)) return copyList(rocks)
  return rocks.map((rock: unknown) => (Array.isArray(rock) ? ([...rock] as Rock) : (rock as Rock)))
}

function normalizeLocalRoute(
  input: LocalRouteInput,
  systemBase: string,
  index: number,
): LocalRoute {
  const { from, to } = input
  return {
    id: input.id ?? linkId([from?.id, to?.id], '>', `${systemBase}-route${index}`),
    from: copyRef(from),
    to: copyRef(to),
    type: input.type ?? undefined,
  }
}

function copyRef(ref: ObjectRef): ObjectRef {
  return isObject(ref) ? { kind: ref.kind, id: ref.id } : ref
}

function normalizeLane(
  input: LaneInput,
  index: number,
  byId: ReadonlyMap<string, StarSystem>,
): Hyperlane {
  const { from, to } = input
  return {
    id: input.id ?? linkId(['lane', from, to], '-', `lanes[${index}]`),
    from,
    to,
    length: input.length ?? distanceBetween(byId.get(from), byId.get(to)),
  }
}

/** The id of a link, made of the ids at its ends — or `place`, when one of them is missing. */
function linkId(parts: readonly unknown[], separator: string, place: string): string {
  return parts.every(isId) ? parts.join(separator) : place
}

/**
 * The distance between two systems. `0` when one does not exist, or sits nowhere:
 * validation reports that on its own, so this neither fails nor hands back a `NaN`.
 */
function distanceBetween(a: StarSystem | undefined, b: StarSystem | undefined): number {
  if (!a || !b) return 0
  const distance = Math.hypot(numberOf(b.x) - numberOf(a.x), numberOf(b.y) - numberOf(a.y))
  return Number.isFinite(distance) ? roundLength(distance) : 0
}

/**
 * A field, to compute with. A malformed one must not take part: `'12' + 6` is
 * `'126'`, and an object read from JSON may refuse to become a number at all.
 */
const numberOf = (value: unknown): number => (typeof value === 'number' ? value : Number.NaN)

/** How far a point is from the origin. */
const fromOrigin = (x: unknown, y: unknown): number => Math.hypot(numberOf(x), numberOf(y))

/**
 * Radius of the disc enclosing every system, from the origin. A position that
 * is not a finite number is skipped: validation reports it on its own, and a
 * `NaN` radius would only add a second, misleading problem.
 */
function galaxyRadiusOf(systems: readonly StarSystem[]): number {
  let radius = 0
  for (const s of systems) {
    const distance = isObject(s) ? fromOrigin(s.x, s.y) : 0
    if (Number.isFinite(distance) && distance > radius) radius = distance
  }
  return roundLength(radius)
}

/** The entries of a collection that are objects. Anything else is validation's business. */
function records<T>(list: readonly T[]): T[] {
  return Array.isArray(list) ? list.filter((entry: T) => isObject(entry)) : []
}

/**
 * A system's edge: how far its contents reach, with no margin added — the
 * star, every planet **and the stations around it**, every gate, every
 * asteroid field **and its rocks**. Pass `outerLimit` yourself if you want
 * empty space past the outermost object.
 */
function outerLimitOf(
  starRadius: unknown,
  planets: readonly Planet[],
  gates: readonly Gate[],
  fields: readonly AsteroidField[],
): number {
  let edge = 0
  /** Something that reaches as far as these lengths, put end to end. */
  const reach = (...lengths: readonly unknown[]): void => {
    const end = lengths.reduce<number>((sum, length) => sum + numberOf(length), 0)
    if (Number.isFinite(end) && end > edge) edge = end
  }

  reach(starRadius)
  for (const p of records(planets)) {
    reach(p.orbit, p.radius)
    // A station circles its planet, so at its farthest it sits a full station
    // orbit beyond the planet's.
    for (const st of records(p.stations)) reach(p.orbit, st.orbit)
  }
  for (const g of records(gates)) reach(g.orbit)
  for (const f of records(fields)) {
    if (f.kind === 'belt') reach(f.orbit, numberOf(f.width) / 2)
    else reach(fromOrigin(f.x, f.y), f.radius)
    for (const rock of Array.isArray(f.rocks) ? f.rocks : []) {
      if (Array.isArray(rock)) reach(fromOrigin(rock[0], rock[1]), rock[2])
    }
  }

  return roundLength(edge)
}
