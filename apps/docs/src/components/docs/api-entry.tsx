import { Tag } from '@industrieh/ui-react'
import type { JSX, ReactNode } from 'react'

import { CodeBlock } from '@/components/code-block'

import { PropsTable } from './props-table'
import { Anchor } from './prose'

/**
 * One export of the public API: its signature, what it takes, what it gives
 * back, what it throws, and an example you can paste.
 *
 * Every section is optional except the signature — a type alias has no
 * parameters and a pure function throws nothing, and printing empty headings
 * for them would be noise.
 */

export type ApiParam = {
  name: string
  type: string
  description: ReactNode
}

export function ApiEntry({
  id,
  name,
  kind,
  signature,
  summary,
  params,
  returns,
  throws,
  example,
  children,
}: {
  id: string
  name: string
  kind: 'function' | 'type' | 'interface' | 'class' | 'constant'
  signature: string
  summary: ReactNode
  params?: ApiParam[]
  returns?: ReactNode
  throws?: ReactNode
  example?: string
  /** Anything else worth saying — caveats, complexity, related entries. */
  children?: ReactNode
}): JSX.Element {
  return (
    <section id={id} className="mt-10 scroll-mt-6">
      <div className="flex flex-wrap items-center gap-2.5">
        <h3 className="group min-w-0 font-mono text-base font-semibold [overflow-wrap:anywhere]">
          <Anchor id={id}>{name}</Anchor>
        </h3>
        <Tag>{kind}</Tag>
      </div>
      <div className="mt-2 max-w-[72ch] leading-relaxed text-muted">{summary}</div>

      <CodeBlock code={signature} label={`the signature of ${name}`} className="mt-4" noCopy />
      {params?.length ? (
        <Detail title="Parameters">
          <PropsTable rows={params} label={`Parameters of ${name}`} />
        </Detail>
      ) : null}
      {returns ? <Detail title="Returns">{returns}</Detail> : null}
      {throws ? <Detail title="Throws">{throws}</Detail> : null}
      {children}
      {example ? <CodeBlock code={example} label={`an example of ${name}`} /> : null}
    </section>
  )
}

/** A titled part of an entry. A table brings its own margin. */
function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-5 [&>.ih-box]:mt-2">
      <h4 className="text-sm font-medium text-muted">{title}</h4>
      <div className="mt-1 max-w-[72ch] leading-relaxed has-[>.ih-box]:max-w-none [&>.ih-box]:mt-2">
        {children}
      </div>
    </div>
  )
}
