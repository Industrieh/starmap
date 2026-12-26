import { useEffect, useRef, useSyncExternalStore } from 'react'

import { href, parse, type Route, sectionOf } from './route'

const subscribe = (change: () => void) => {
  addEventListener('hashchange', change)
  return () => removeEventListener('hashchange', change)
}

/** The current route. */
export function useRoute(): Route {
  return parse(useSyncExternalStore(subscribe, () => location.hash))
}

/** Moves the reader, eyes and keyboard, to a place that is not a control. */
export function goTo(element: HTMLElement | null, scroll = true): void {
  if (!element) return
  element.tabIndex = -1
  element.focus({ preventScroll: true })
  if (scroll) element.scrollIntoView()
}

/**
 * What a browser does by itself between two pages: names the tab, starts at the top, and lets the
 * keyboard and screen readers start again from the title.
 */
export function usePage(route: Route, title: string): void {
  const section = sectionOf(route)
  const page = href('section' in route ? { ...route, section: undefined } : route)
  const shown = useRef(page)

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (shown.current === page) return
    shown.current = page
    // The page goes to its section by itself.
    if (section) return
    scrollTo(0, 0)
    goTo(document.querySelector('main h1'), false)
  }, [page, section])
}

/** Goes to a part of the page, by its id, when the address points to it. */
export function useSection(section: string | undefined): void {
  useEffect(() => {
    if (section) goTo(document.getElementById(section))
  }, [section])
}
