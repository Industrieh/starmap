/**
 * Where the site lives. **The only place that knows it**: `vite.config.ts` takes
 * the base path from here, and so does every link of the site.
 *
 * To move it to a domain of its own, change this line, then the links of the
 * READMEs.
 */
export const SITE_URL = 'https://industrieh.github.io/starmap/'

/** The path the site is served under, with a slash at both ends: `/starmap/`. */
export const BASE = new URL(SITE_URL).pathname

export const GITHUB_URL = 'https://github.com/Industrieh/starmap'

/** The full address of a page, from its path: what a page read elsewhere needs. */
export const absolute = (path: string): string => new URL(path, SITE_URL).href
