import { AppBar, Button, Footer, Page, ThemeSwitch, UiProvider } from '@industrieh/ui-react'
import type { JSX } from 'react'

import { findLibrary, findPage, LIBRARIES } from './libraries'
import { Article } from './pages/article'
import { Docs } from './pages/docs'
import { Home } from './pages/home'
import { LibraryOverview } from './pages/library'
import { npm, REPO } from './site/links'
import { usePage, useRoute } from './site/navigation'
import { href, type Route } from './site/route'
import { Search } from './site/search'

const ELSEWHERE = [
  { label: 'GitHub', href: REPO },
  ...LIBRARIES.map(({ name, packageName }) => ({
    label: `${name} on npm`,
    href: npm(packageName),
  })),
  { label: 'llms.txt', href: 'llms.txt' },
  { label: 'Industrieh UI', href: 'https://industrieh.github.io/ui/' },
]

/** The name of the browser tab: what is on the page first, the site or the library second. */
function titleOf(route: Route): string {
  if (route.page === 'home') return 'starmap'
  if (route.page === 'docs') return 'Documentation - starmap'
  const library = findLibrary(route.library)
  const page = route.page === 'article' && library ? findPage(library, route.slug) : undefined
  return `${page?.title ?? 'Overview'} - ${library?.name ?? 'starmap'}`
}

export function App(): JSX.Element {
  const route = useRoute()
  usePage(route, titleOf(route))

  return (
    <UiProvider locale="en-GB">
      {/* As tall as the window: under a short page, the footer goes to the bottom. */}
      <div className="flex min-h-dvh flex-col">
        <AppBar
          name="starmap"
          homeHref={href({ page: 'home' })}
          nav={[
            {
              label: 'Documentation',
              href: href({ page: 'docs' }),
              current: route.page === 'docs',
            },
            // A library stays lit on every one of its pages.
            ...LIBRARIES.map(({ slug, name }) => ({
              label: name,
              href: href({ page: 'library', library: slug }),
              current: 'library' in route && route.library === slug,
            })),
          ]}
        >
          <Search />
          <ThemeSwitch />
          <div className="hidden sm:block">
            <Button href={REPO} icon="github">
              GitHub
            </Button>
          </div>
        </AppBar>
        <Page title="">
          <Shown route={route} />
        </Page>
        <Footer links={ELSEWHERE}>MIT license. The visor skull belongs to Industrieh.</Footer>
      </div>
    </UiProvider>
  )
}

/** The page of an address. */
export function Shown({ route }: { route: Route }): JSX.Element {
  if (route.page === 'home') return <Home />
  if (route.page === 'docs') return <Docs />
  const library = findLibrary(route.library)
  if (!library) return <Docs />
  const page = route.page === 'article' ? findPage(library, route.slug) : undefined
  if (route.page === 'library' || !page) return <LibraryOverview library={library} />
  return <Article library={library} page={page} section={route.section} />
}
