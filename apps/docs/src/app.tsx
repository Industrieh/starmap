import { AppBar, Button, Page as PageBody, UiProvider } from '@industrieh/ui-react'
import type { JSX, ReactNode } from 'react'

import { SITE_NAME } from '@/lib/pages'
import { isTabActive, LIBRARIES, NAV_TABS, routes } from '@/lib/routes'
import { ThemeChoice } from '@/site/theme'

const ELSEWHERE = {
  GitHub: routes.github,
  ...Object.fromEntries(
    LIBRARIES.map(({ name, packageName }) => [`${name} on npm`, routes.npm(packageName)]),
  ),
  'llms.txt': routes.llms,
  'Industrieh UI': 'https://industrieh.github.io/ui/',
}

/** What every page has around it: the bar, the width, the footer. */
export function App({ path, children }: { path: string; children: ReactNode }): JSX.Element {
  return (
    <UiProvider locale="en-GB">
      <AppBar
        name={SITE_NAME}
        homeHref={routes.home}
        nav={NAV_TABS.map((tab) => ({
          label: tab.label,
          href: tab.href,
          current: isTabActive(tab, path),
        }))}
      >
        <ThemeChoice />
        <div className="hidden sm:block">
          <Button href={routes.github} icon="external">
            GitHub
          </Button>
        </div>
      </AppBar>
      <PageBody title="">{children}</PageBody>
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
