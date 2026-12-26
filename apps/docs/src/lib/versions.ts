/**
 * The version of each library, read from its own `package.json`.
 *
 * Read, never typed here: `changeset version` bumps the manifest, and a number
 * copied into this file would be wrong the day after a release. Only the
 * `version` field is imported, so the rest of the manifest never reaches the
 * browser.
 */

import { version as render } from '../../../../packages/starmap-render/package.json'
import { version as starmap } from '../../../../packages/starmap/package.json'

/** Keyed by library slug, the same key as `LIBRARIES` in `routes.ts`. */
const VERSIONS: Readonly<Record<string, string>> = { starmap, 'starmap-render': render }

/** The version of a library, by its slug. Throws on a slug with no manifest. */
export function versionOf(slug: string): string {
  const version = VERSIONS[slug]
  if (version === undefined) throw new Error(`versionOf: no package.json for library "${slug}"`)
  return version
}
