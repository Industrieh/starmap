/**
 * Where the prose of each documentation page lives.
 *
 * [`libraries.ts`](../libraries.ts) says which pages exist and how they are
 * grouped; this file says what is *in* them. A page is a plain module with two
 * exports: a `toc`, and a default component.
 *
 * **Adding a page** takes two edits: an entry in `LIBRARIES`, and an entry here.
 * `tests/site.test.tsx` fails when there is one without the other.
 */

import type { ComponentType } from 'react'

import * as renderApi from './starmap-render/api'
import * as renderArchitecture from './starmap-render/architecture'
import * as renderContributing from './starmap-render/contributing'
import * as renderDesign from './starmap-render/design'
import * as renderDrawing from './starmap-render/drawing'
import * as renderFraming from './starmap-render/framing'
import * as renderInstallation from './starmap-render/installation'
import * as renderInteractivity from './starmap-render/interactivity'
import * as renderQuickstart from './starmap-render/quickstart'
import * as renderRecipes from './starmap-render/recipes'
import * as renderTheming from './starmap-render/theming'
import * as modelAnimating from './starmap/animating'
import * as modelApi from './starmap/api'
import * as modelArchitecture from './starmap/architecture'
import * as modelDataModel from './starmap/data-model'
import * as modelDesign from './starmap/design'
import * as modelInstallation from './starmap/installation'
import * as modelQuerying from './starmap/querying'
import * as modelQuickstart from './starmap/quickstart'
import * as modelRandomness from './starmap/randomness'
import * as modelRecipes from './starmap/recipes'

/**
 * One line of the "On this page" menu, which the search reads too. `level` is `2`
 * for a section and `3` for a subsection — the only two levels a reader can hold
 * in their head at once.
 */
export interface TocEntry {
  id: string
  title: string
  level: 2 | 3
}

export interface DocContent {
  toc: readonly TocEntry[]
  default: ComponentType
}

/** Keyed by `<library>/<slug>`: the end of the address, and the path of the file. */
export const CONTENT: Readonly<Record<string, DocContent>> = {
  'starmap/installation': modelInstallation,
  'starmap/quickstart': modelQuickstart,
  'starmap/data-model': modelDataModel,
  'starmap/querying': modelQuerying,
  'starmap/animating': modelAnimating,
  'starmap/randomness': modelRandomness,
  'starmap/recipes': modelRecipes,
  'starmap/design': modelDesign,
  'starmap/architecture': modelArchitecture,
  'starmap/api': modelApi,
  'starmap-render/installation': renderInstallation,
  'starmap-render/quickstart': renderQuickstart,
  'starmap-render/drawing': renderDrawing,
  'starmap-render/theming': renderTheming,
  'starmap-render/framing': renderFraming,
  'starmap-render/interactivity': renderInteractivity,
  'starmap-render/recipes': renderRecipes,
  'starmap-render/design': renderDesign,
  'starmap-render/architecture': renderArchitecture,
  'starmap-render/contributing': renderContributing,
  'starmap-render/api': renderApi,
}
