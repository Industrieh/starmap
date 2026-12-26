import { Notice } from '@industrieh/ui-react'
import type { JSX, ReactNode } from 'react'

/**
 * The aside that carries what a paragraph should not: a caveat, a shortcut, a
 * trap. A color means a state, so a tip is as gray as a note: green would say
 * that something is done.
 */
const TONES = { note: 'info', tip: 'info', warning: 'warn', danger: 'danger' } as const

export type CalloutTone = keyof typeof TONES

export function Callout({
  tone = 'note',
  title,
  children,
}: {
  tone?: CalloutTone
  /** Starts the text, in bold. Its full stop is added when it has none. */
  title: string
  /** Text only: `Notice` puts it in a paragraph. */
  children: ReactNode
}): JSX.Element {
  return (
    <div className="mt-5 leading-relaxed">
      <Notice tone={TONES[tone]} title={/[.?!]$/.test(title) ? title : `${title}.`}>
        {children}
      </Notice>
    </div>
  )
}
