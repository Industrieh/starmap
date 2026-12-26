import { AppBar, Button, Page, Segmented, UiProvider } from '@industrieh/ui-react'
import type { JSX } from 'react'

import { findLibrary, findPage, LIBRARIES } from './libraries'
import { Article } from './pages/article'
import { Docs } from './pages/docs'
import { Home } from './pages/home'
import { LibraryOverview } from './pages/library'
import { npm, REPO } from './site/links'
import { usePage, useRoute } from './site/navigation'
import { href, type Route } from './site/route'
import { asOptions, SettingsProvider, THEMES, useSettings } from './site/settings'

const ELSEWHERE = {
  GitHub: REPO,
  ...Object.fromEntries(
    LIBRARIES.map(({ name, packageName }) => [`${name} on npm`, npm(packageName)]),
  ),
  'llms.txt': 'llms.txt',
  'Industrieh UI': 'https://industrieh.github.io/ui/',
}

/** The name of the browser tab: what is on the page first, the site or the library second. */
function titleOf(route: Route): string {
  if (route.page === 'home') return 'starmap'
  if (route.page === 'docs') return 'Documentation - starmap'
  const library = findLibrary(route.library)
  const page = route.page === 'article' && library ? findPage(library, route.slug) : undefined
  return `${page?.title ?? 'Overview'} - ${library?.name ?? 'starmap'}`
}

export function App(): JSX.Element {
  return (
    <SettingsProvider>
      <Site />
    </SettingsProvider>
  )
}

function Site() {
  const route = useRoute()
  const { theme, setTheme } = useSettings()
  usePage(route, titleOf(route))

  return (
    <UiProvider locale="en-GB">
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
        <Segmented label="Theme" value={theme} onChange={setTheme} options={asOptions(THEMES)} />
        <div className="hidden sm:block">
          <Button href={REPO} icon="external">
            GitHub
          </Button>
        </div>
      </AppBar>
      <Page title="">
        <Shown route={route} />
      </Page>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-(--ih-page-width) flex-wrap items-center justify-between gap-x-6 gap-y-2 px-3 py-6 text-sm text-muted md:px-6">
          <p>MIT license. The visor skull belongs to Industrieh.</p>
          <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-5">
            {Object.entries(ELSEWHERE).map(([label, address]) => (
              <a key={label} className="py-1 underline hover:text-ink" href={address}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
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
