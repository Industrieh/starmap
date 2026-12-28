import { Link } from '@industrieh/ui-react'
import { createContext, type JSX, type ReactNode, useContext } from 'react'

import { goTo } from './navigation'

/** The address of a part of the article being read, from its id: the route is in the hash. */
export const HrefOfContext = createContext<((id: string) => string) | null>(null)

/** A link, in the text, to a section of the same page. The titles have their own: `Heading`. */
export function SectionLink({ id, children }: { id: string; children: ReactNode }): JSX.Element {
  const hrefOf = useContext(HrefOfContext)
  if (!hrefOf) throw new Error('A link to a section needs the HrefOfContext of its page')
  return (
    <Link
      href={hrefOf(id)}
      // On a second click the address stays the same: `useSection` would not notice.
      onClick={() => goTo(document.getElementById(id))}
    >
      {children}
    </Link>
  )
}
