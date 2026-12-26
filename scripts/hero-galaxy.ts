/**
 * The galaxy at the top of the root README, and on the home page of the
 * documentation: 33 systems scattered from a fixed seed, joined by hyperlanes.
 *
 * It is generated rather than hand-written, through `createRng()`. That makes it
 * reproducible — the same seed gives the same sky, today and next year — and it
 * makes it an honest demonstration of the libraries rather than an illustration
 * of them.
 */

// By relative path rather than by name: there is no `tsconfig.json` at the repo
// root, so Bun has no `paths` to resolve here. It also means no build to run.
import { createGalaxy, createRng, findRoute, type GalaxyInput } from '../packages/starmap/src/index'

const SEED = 'starmap-hero-001'
const SYSTEM_COUNT = 44

/** How far apart two systems have to be. Below this, one of them is dropped. */
const MIN_DISTANCE = 90
/** How close two systems have to be for a hyperlane to join them. */
const LANE_DISTANCE = 235

const NAMES = [
  'Sol',
  'Vega',
  'Rigel',
  'Altair',
  'Lyra',
  'Draco',
  'Orion',
  'Cygnus',
  'Perseus',
  'Auriga',
  'Corvus',
  'Hydra',
  'Lupus',
  'Mensa',
  'Norma',
  'Octans',
  'Pictor',
  'Sagitta',
  'Tucana',
  'Volans',
  'Aquila',
  'Bootes',
  'Carina',
  'Dorado',
  'Eridani',
  'Fornax',
  'Gemini',
  'Hercules',
  'Indus',
  'Janus',
  'Kepler',
  'Libra',
  'Musca',
  'Nashira',
  'Ophiuchi',
  'Pyxis',
  'Quadrans',
  'Reticuli',
  'Serpens',
  'Triangulum',
  'Ursa',
  'Vela',
  'Wezen',
  'Xanthe',
]

const STAR_CLASSES = [
  { w: 1, id: 'O' },
  { w: 2, id: 'B' },
  { w: 4, id: 'A' },
  { w: 7, id: 'F' },
  { w: 9, id: 'G' },
  { w: 8, id: 'K' },
  { w: 6, id: 'M' },
] as const

const PLANET_TYPES = [
  { w: 6, id: 'rocky' },
  { w: 4, id: 'terran' },
  { w: 5, id: 'gas' },
  { w: 3, id: 'ice' },
  { w: 2, id: 'lava' },
] as const

/**
 * Systems scattered in an ellipse, thinning out towards the edge.
 *
 * `** 0.62` on the radius pushes points outward against the natural clustering
 * of a uniform draw in polar coordinates — without it half the galaxy piles up
 * in the middle and the map reads as a blob.
 */
function scatter(rng: ReturnType<typeof createRng>): GalaxyInput['systems'] {
  const placed: { x: number; y: number }[] = []
  const systems: GalaxyInput['systems'] = []

  for (let i = 0; i < NAMES.length && systems.length < SYSTEM_COUNT; i += 1) {
    const angle = rng.rand(0, Math.PI * 2)
    const radius = rng.next() ** 0.62

    const x = Math.round(Math.cos(angle) * radius * 780)
    const y = Math.round(Math.sin(angle) * radius * 430)

    if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < MIN_DISTANCE)) continue
    placed.push({ x, y })

    const planetCount = rng.randInt(0, 3)
    const planets = Array.from({ length: planetCount }, (_unused, p) => ({
      name: `${NAMES[i]} ${'IVX'[p] ?? p}`,
      type: rng.weighted(PLANET_TYPES).id,
      orbit: 70 + p * rng.randInt(45, 80),
      radius: rng.randInt(4, 11),
      period: rng.randInt(8, 60),
    }))

    systems.push({
      id: NAMES[i].toLowerCase(),
      name: NAMES[i],
      x,
      y,
      star: { class: rng.weighted(STAR_CLASSES).id, radius: rng.randInt(11, 26) },
      planets,
    })
  }

  return systems
}

/** One lane per near-enough pair, each pair considered once. */
function connect(systems: GalaxyInput['systems']): GalaxyInput['lanes'] {
  const lanes: GalaxyInput['lanes'] = []

  for (let i = 0; i < systems.length; i += 1) {
    for (let j = i + 1; j < systems.length; j += 1) {
      const a = systems[i]
      const b = systems[j]
      if (Math.hypot(a.x - b.x, a.y - b.y) < LANE_DISTANCE) {
        lanes.push({ from: a.id, to: b.id })
      }
    }
  }

  return lanes
}

const systems = scatter(createRng(SEED))

export const heroGalaxy = createGalaxy({ seed: SEED, systems, lanes: connect(systems) })

/**
 * The longest route the network holds, as the ids of its systems.
 *
 * A picture of a map is prettier than a map, but a picture of a map *answering a
 * question* is the argument. Searching for the longest one rather than naming
 * two systems keeps this working if the seed or the thresholds ever change.
 */
export function longestRoute(): string[] | undefined {
  let best: { ids: string[]; jumps: number } | undefined

  for (const from of heroGalaxy.systems) {
    for (const to of heroGalaxy.systems) {
      if (from.id === to.id) continue
      const route = findRoute(heroGalaxy, from.id, to.id)
      if (route && (best === undefined || route.jumps > best.jumps)) {
        best = { ids: route.systemIds, jumps: route.jumps }
      }
    }
  }

  return best?.ids
}
