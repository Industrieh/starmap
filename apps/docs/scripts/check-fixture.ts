import { createGalaxy } from '@industrieh/starmap'

import { FIXTURE_SOURCE, GALAXY } from '../src/content/starmap-render/fixture'

/**
 * The guard of `fixture.ts`: runs the source printed on the pages, and compares
 * what it builds with the galaxy they draw.
 *
 * The object literal is cut out of the text and evaluated as plain JavaScript —
 * it is a literal, with no import or variable in it, so that is all it needs.
 * This runs at build time, on our own string, never in a browser.
 */
export function checkFixture(): void {
  const start = FIXTURE_SOURCE.indexOf('createGalaxy(')
  const end = FIXTURE_SOURCE.lastIndexOf(')')
  if (start === -1 || end <= start) {
    throw new Error('fixture.ts: FIXTURE_SOURCE no longer reads `createGalaxy({ … })`')
  }
  const literal = FIXTURE_SOURCE.slice(start + 'createGalaxy('.length, end)
  const input = new Function(`return (${literal})`)() as Parameters<typeof createGalaxy>[0]

  if (JSON.stringify(createGalaxy(input)) !== JSON.stringify(GALAXY)) {
    throw new Error(
      'fixture.ts: FIXTURE_SOURCE and GALAXY describe different universes — edit both together',
    )
  }
}
