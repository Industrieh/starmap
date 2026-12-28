/**
 * The galaxy at the top of the root README, and on the home page of the
 * documentation: 33 systems scattered from a fixed seed, joined by hyperlanes.
 *
 * It is generated rather than hand-written, through `createRng()`. That makes it
 * reproducible — the same seed gives the same sky, today and next year — and it
 * makes it an honest demonstration of the libraries rather than an illustration
 * of them.
 */

// The names lead to the sources of the packages, with no build to run: through the
// `paths` of `tsconfig.json` for Bun, through the aliases of `apps/docs` for Vite.
import {
  createGalaxy,
  createRng,
  findRoute,
  type GalaxyInput,
  type LaneInput,
  type Rng,
  type SystemInput,
} from '@industrieh/starmap'
import { renderGalaxy } from '@industrieh/starmap-render'

const SEED = 'starmap-hero-001'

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

const ROMAN = ['I', 'II', 'III']

/**
 * Systems scattered in an ellipse, thinning out towards the edge.
 *
 * `** 0.62` on the radius pushes points outward against the natural clustering
 * of a uniform draw in polar coordinates — without it half the galaxy piles up
 * in the middle and the map reads as a blob.
 */
function scatter(rng: Rng): SystemInput[] {
  const systems: SystemInput[] = []

  for (const name of NAMES) {
    const angle = rng.rand(0, Math.PI * 2)
    const radius = rng.next() ** 0.62

    const x = Math.round(Math.cos(angle) * radius * 780)
    const y = Math.round(Math.sin(angle) * radius * 430)

    if (systems.some((s) => Math.hypot(s.x - x, s.y - y) < MIN_DISTANCE)) continue

    const planetCount = rng.randInt(0, ROMAN.length)
    const planets = ROMAN.slice(0, planetCount).map((rank, p) => ({
      name: `${name} ${rank}`,
      type: rng.weighted(PLANET_TYPES).id,
      orbit: 70 + p * rng.randInt(45, 80),
      radius: rng.randInt(4, 11),
      period: rng.randInt(8, 60),
    }))

    systems.push({
      id: name.toLowerCase(),
      name,
      x,
      y,
      star: { class: rng.weighted(STAR_CLASSES).id, radius: rng.randInt(11, 26) },
      planets,
    })
  }

  return systems
}

/** One lane per near-enough pair, each pair considered once. */
function connect(systems: readonly SystemInput[]): LaneInput[] {
  return systems.flatMap((a, i) =>
    systems
      .slice(i + 1)
      .filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < LANE_DISTANCE)
      .map((b) => ({ from: a.id, to: b.id })),
  )
}

function describe(): GalaxyInput {
  const systems = scatter(createRng(SEED))
  return { seed: SEED, systems, lanes: connect(systems) }
}

export const heroGalaxy = createGalaxy(describe())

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

/** The size of the picture of the README. */
export const HERO_SIZE = { width: 1600, height: 900 } as const

/**
 * The picture of the README, as SVG. `hero-image.ts` writes it to `assets/`, and
 * `tests/site.test.tsx` checks that the file there is still what this returns.
 */
export const heroImage = (): string =>
  renderGalaxy(heroGalaxy, {
    ...HERO_SIZE,
    idPrefix: 'hero',
    highlight: longestRoute(),
    margin: 0.06,
    backdrop: 700,
  })
