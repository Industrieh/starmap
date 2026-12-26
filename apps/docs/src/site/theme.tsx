import { Segmented } from '@industrieh/ui-react'
import { type JSX, useSyncExternalStore } from 'react'

/**
 * The key of the choice in the browser. The site of Industrieh UI uses the same
 * one, on the same domain: whoever reads one in light reads the other in light.
 * `index.html` reads it too, before the first paint.
 */
const KEY = 'ih-site-theme'

const THEMES = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
]

/** The attribute on `<html>` is the only place that holds the theme. */
const subscribe = (change: () => void) => {
  const observer = new MutationObserver(change)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

const choose = (theme: string) => {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // The browser keeps nothing: the choice lasts until the page is closed.
  }
}

export function ThemeChoice(): JSX.Element {
  const theme = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme,
    () => 'dark',
  )
  return <Segmented label="Theme" value={theme} onChange={choose} options={THEMES} />
}
