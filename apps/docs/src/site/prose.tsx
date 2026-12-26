import { type ComponentProps, createContext, type JSX, type ReactNode, useContext } from 'react'

import { goTo } from './navigation'
import { href, type Route } from './route'

/**
 * The typographic primitives of a documentation page.
 *
 * They exist instead of a `prose` plugin for one reason: **headings need stable
 * ids**. The menu on the right links to them, and a heading whose id is derived
 * from its text silently breaks that link the day the wording changes. Here the
 * id is a required prop, declared next to the entry in the page's `toc`.
 */

/** The article being read. Its sections are written `#id`, and their address starts with its own. */
export const ArticleContext = createContext<Extract<Route, { page: 'article' }> | null>(null)

/** A link to a section of this page, by its id. */
export function SectionLink({
  id,
  onFollow,
  children,
  ...props
}: Omit<ComponentProps<'a'>, 'href' | 'onClick' | 'id'> & {
  id: string
  onFollow?: (() => void) | undefined
}): JSX.Element {
  const article = useContext(ArticleContext)
  if (!article) throw new Error('A link to a section needs the ArticleContext of its page')
  return (
    <a
      {...props}
      href={href({ ...article, section: id })}
      // On a second click the address stays the same: `useSection` would not notice.
      onClick={() => {
        onFollow?.()
        goTo(document.getElementById(id))
      }}
    >
      {children}
    </a>
  )
}

/** A line of text stays readable up to here. */
const MEASURE = 'max-w-[72ch]'

/** The lead paragraph under the title. */
export function Lead({ children }: { children: ReactNode }): JSX.Element {
  return <p className={`${MEASURE} text-base leading-relaxed text-muted`}>{children}</p>
}

export function H2({ id, children }: { id: string; children: ReactNode }): JSX.Element {
  return (
    <h2
      id={id}
      className="group mt-12 scroll-mt-4 border-t border-line pt-8 text-2xl font-semibold"
    >
      <Anchor id={id}>{children}</Anchor>
    </h2>
  )
}

export function H3({ id, children }: { id: string; children: ReactNode }): JSX.Element {
  return (
    <h3 id={id} className="group mt-9 scroll-mt-6 text-base font-semibold">
      <Anchor id={id}>{children}</Anchor>
    </h3>
  )
}

/** The text of a heading, and a `#` on hover: the usual way to take a link to a section. */
export function Anchor({ id, children }: { id: string; children: ReactNode }): JSX.Element {
  return (
    <SectionLink id={id}>
      {children}
      <span aria-hidden className="ml-2 text-muted opacity-0 group-hover:opacity-100">
        #
      </span>
    </SectionLink>
  )
}

export function P({ children }: { children: ReactNode }): JSX.Element {
  return <p className={`mt-4 ${MEASURE} leading-relaxed text-pretty`}>{children}</p>
}

export function UL({ children }: { children: ReactNode }): JSX.Element {
  return (
    <ul className={`mt-4 flex ${MEASURE} list-disc flex-col gap-2 pl-5 leading-relaxed`}>
      {children}
    </ul>
  )
}

export function LI({ children }: { children: ReactNode }): JSX.Element {
  return <li className="pl-1 marker:text-control">{children}</li>
}

/** Up to this many characters, a code stays in one piece: a line never cuts it. */
const WHOLE = 24

/** Inline code. The one element that shows up in almost every sentence. */
export function C({ children }: { children: ReactNode }): JSX.Element {
  const whole = typeof children === 'string' && children.length <= WHOLE
  return (
    <code
      className={`rounded-[5px] border border-line bg-head px-[3px] py-px font-mono text-[0.9em] text-ink ${
        whole ? 'whitespace-nowrap' : 'box-decoration-clone [overflow-wrap:anywhere]'
      }`}
    >
      {children}
    </code>
  )
}

const LINK = 'font-medium underline decoration-control underline-offset-3 hover:decoration-ink'

/** A link in a text. `#id` is a section of the same page. */
export function A({ href: to = '', children }: ComponentProps<'a'>): JSX.Element {
  if (to.startsWith('#') && !to.startsWith('#/'))
    return (
      <SectionLink id={to.slice(1)} className={LINK}>
        {children}
      </SectionLink>
    )
  return (
    <a href={to} className={LINK}>
      {children}
    </a>
  )
}

/** The one sentence to remember from a section. */
export function Quote({ children }: { children: ReactNode }): JSX.Element {
  return (
    <blockquote
      className={`mx-0 mt-5 ${MEASURE} border-l-2 border-accent pl-4 text-base leading-relaxed font-medium text-balance`}
    >
      {children}
    </blockquote>
  )
}
