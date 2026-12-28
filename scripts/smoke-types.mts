/**
 * What a TypeScript user writes, against the packages **as they receive them**.
 * This file never runs: it only has to compile.
 *
 * The declarations of `dist/` come out of the TypeScript of this repo, and are
 * read by the one of each project. So CI compiles this file where `smoke.mjs`
 * runs, next to the installed tarballs: once with the oldest TypeScript that the
 * READMEs promise, once with ours, under the options that `tsc --init` turns on.
 * By hand, in the folder that `smoke.mjs` describes:
 *
 * ```bash
 * npm install typescript@5.0 && cp <repo>/scripts/smoke-types.mts .
 * npx tsc --noEmit --strict --noUncheckedIndexedAccess --exactOptionalPropertyTypes \
 *   --module nodenext --target es2022 --lib es2022 smoke-types.mts
 * ```
 *
 * A `@ts-expect-error` with no error under it is an error too. Those are what
 * proves that the declarations were found, and that they say something.
 */

import {
  createGalaxy,
  createRng,
  findRoute,
  type Galaxy,
  indexGalaxy,
  indexSystems,
  type PlanetInput,
  type StarSystem,
} from '@industrieh/starmap'
import { renderGalaxy, renderSystem, type ThemeInput } from '@industrieh/starmap-render'

const rng = createRng('types')

// --- describing

/** What is decided at run time may turn out to be nothing. */
const terra: PlanetInput = {
  name: 'Terra',
  orbit: 120,
  radius: 6,
  habitable: rng.chance(0.5) ? true : undefined,
}

// @ts-expect-error -- a planet has a radius
export const incomplete: PlanetInput = { name: 'Jove', orbit: 260 }

const galaxy: Galaxy = createGalaxy({
  systems: [{ id: 'sol', name: 'Sol', x: 0, y: 0, star: { radius: 18 }, planets: [terra] }],
  lanes: undefined,
})

// --- asking

/** What an entry of the index holds is known once its kind is. */
const entry = indexGalaxy(galaxy).get('sol-p0')
export const orbit: number | undefined = entry?.kind === 'planet' ? entry.obj.orbit : undefined

// @ts-expect-error -- not every object has an orbit
export const unknownOrbit = entry?.obj.orbit

const route = findRoute(galaxy, 'sol', 'vega')

// --- drawing

const theme: ThemeInput = { background: undefined, planets: { terran: '#7ee787' } }

export const drawings = (sol: StarSystem): string[] => [
  renderGalaxy(galaxy, { theme, highlight: route?.systemIds }),
  renderSystem(sol, { theme, t: 3, title: route ? 'On the way' : undefined }),
  renderSystem(sol, { systems: indexSystems(galaxy) }),
  // @ts-expect-error -- a galaxy may hold no system
  renderSystem(galaxy.systems[0]),
  // @ts-expect-error -- `time` is not an option, `t` is
  renderSystem(sol, { time: 3 }),
]
