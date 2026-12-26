/** A page as HTML, without a browser: `tests/site.test.tsx` reads the links of all of them. */
import { UiProvider } from '@industrieh/ui-react'
import { renderToStaticMarkup } from 'react-dom/server'

import { Shown } from '../src/app'
import type { Route } from '../src/site/route'

export const renderPage = (route: Route): string =>
  renderToStaticMarkup(
    <UiProvider locale="en-GB">
      <Shown route={route} />
    </UiProvider>,
  )
