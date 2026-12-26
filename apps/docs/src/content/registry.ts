/**
 * Where the prose of each documentation page lives.
 *
 * [`routes.ts`](../lib/routes.ts) says which pages exist and how they are
 * grouped; this file says what is *in* them. The split is deliberate — the
 * navigation is data the whole site reads, the content is a React tree only one
 * page renders.
 *
 * A page is a plain module with two exports: a `toc`, and a default component.
 * The imports below are dynamic so that a visitor only downloads the page they
 * read. They are still checked: by TypeScript, and by the build, which renders
 * every one of them.
 *
 * **Adding a page** takes two edits: an entry in `LIBRARIES`, and an entry here.
 * One without the other fails the build.
 */

import type { ComponentType } from 'react'

/**
 * One line of the "On this page" menu. `depth` is `2` for a section and `3` for
 * a subsection — the only two levels a reader can hold in their head at once.
 */
export type TocEntry = {
  id: string
  title: string
  depth: 2 | 3
}

export type DocContent = {
  toc: readonly TocEntry[]
  default: ComponentType
}

/** Keyed by `<library>/<slug>`: the last two segments of the URL, and the path of the module. */
export const CONTENT: Readonly<Record<string, () => Promise<DocContent>>> = {
  'starmap/installation': () => import('./starmap/installation'),
  'starmap/quickstart': () => import('./starmap/quickstart'),
  'starmap/data-model': () => import('./starmap/data-model'),
  'starmap/querying': () => import('./starmap/querying'),
  'starmap/animating': () => import('./starmap/animating'),
  'starmap/randomness': () => import('./starmap/randomness'),
  'starmap/recipes': () => import('./starmap/recipes'),
  'starmap/design': () => import('./starmap/design'),
  'starmap/architecture': () => import('./starmap/architecture'),
  'starmap/api': () => import('./starmap/api'),

  'starmap-render/installation': () => import('./starmap-render/installation'),
  'starmap-render/quickstart': () => import('./starmap-render/quickstart'),
  'starmap-render/drawing': () => import('./starmap-render/drawing'),
  'starmap-render/theming': () => import('./starmap-render/theming'),
  'starmap-render/framing': () => import('./starmap-render/framing'),
  'starmap-render/interactivity': () => import('./starmap-render/interactivity'),
  'starmap-render/recipes': () => import('./starmap-render/recipes'),
  'starmap-render/design': () => import('./starmap-render/design'),
  'starmap-render/architecture': () => import('./starmap-render/architecture'),
  'starmap-render/contributing': () => import('./starmap-render/contributing'),
  'starmap-render/api': () => import('./starmap-render/api'),
}
