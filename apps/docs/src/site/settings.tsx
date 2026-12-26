import {
  createContext,
  type JSX,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

/** What a visitor can choose. The first choice of a list is the default. */
type Choices<Id extends string> = readonly [{ id: Id }, ...{ id: Id }[]]

export const THEMES = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
] as const

/** Choices, as a Segmented or a Select takes them. */
export const asOptions = (
  choices: readonly { id: string; label: string }[],
): { value: string; label: string }[] => choices.map(({ id, label }) => ({ value: id, label }))

// A browser can refuse to keep anything, and says so with an error: a choice then only lasts
// until the page is closed.
function load(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Nothing to do: the page still follows the choice.
  }
}

/**
 * A choice of the visitor, kept for the next visit. `index.html` reads the theme before React. The
 * site of Industrieh UI has the same keys, on the same domain: a choice made there holds here.
 */
function useSetting<Id extends string>(name: string, choices: Choices<Id>) {
  const key = `ih-site-${name}`
  const find = useCallback(
    (id: string | null) => choices.find((choice) => choice.id === id)?.id,
    [choices],
  )
  const [value, setValue] = useState<Id>(() => find(load(key)) ?? choices[0].id)

  const choose = useCallback(
    (id: string) => {
      const next = find(id)
      if (next === undefined) return
      save(key, next)
      setValue(next)
    },
    [key, find],
  )

  // A choice made in another tab reaches this one.
  useEffect(() => {
    const follow = (e: StorageEvent) => {
      const next = e.key === key ? find(e.newValue) : undefined
      if (next !== undefined) setValue(next)
    }
    addEventListener('storage', follow)
    return () => removeEventListener('storage', follow)
  }, [key, find])

  return [value, choose] as const
}

export interface Settings {
  theme: (typeof THEMES)[number]['id']
  /** Takes an id of the list. Any other text changes nothing. */
  setTheme: (id: string) => void
}

const Context = createContext<Settings | null>(null)

/** The theme of the site, which any page can change. */
export function SettingsProvider({ children }: { children: ReactNode }): JSX.Element {
  const [theme, setTheme] = useSetting('theme', THEMES)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const settings = useMemo(() => ({ theme, setTheme }), [theme, setTheme])
  return <Context value={settings}>{children}</Context>
}

export function useSettings(): Settings {
  const settings = useContext(Context)
  if (!settings) throw new Error('useSettings needs a SettingsProvider')
  return settings
}
