import { CodeBlock, Heading, PropsTable } from '@industrieh/ui-react/docs'
import type { JSX, ReactNode } from 'react'

/**
 * One export of the public API: its signature, what it takes, what it gives
 * back, what it throws, and an example you can paste.
 *
 * Every section is optional except the signature — a type alias has no
 * parameters and a pure function throws nothing, and printing empty headings
 * for them would be noise.
 *
 * No element around them: `Prose` gives their look to the tags that it holds
 * itself.
 */

export interface ApiParam {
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
  /** A sentence or two: it goes in a paragraph, and so do `returns` and `throws`. */
  summary: ReactNode
  params?: ApiParam[]
  returns?: ReactNode
  throws?: ReactNode
  example?: string
  /** Anything else worth saying — caveats, complexity, related entries. */
  children?: ReactNode
}): JSX.Element {
  return (
    <>
      <Heading level={3} id={id}>
        <span className="font-mono">{name}</span>
      </Heading>
      <p>{summary}</p>
      <CodeBlock
        title={kind}
        code={signature}
        language="typescript"
        label={`the signature of ${name}`}
        copy={false}
      />
      {params?.length ? (
        <>
          <Part>Parameters</Part>
          <PropsTable rows={params} label={`Parameters of ${name}`} />
        </>
      ) : null}
      {returns ? <Detail title="Returns">{returns}</Detail> : null}
      {throws ? <Detail title="Throws">{throws}</Detail> : null}
      {children}
      {example ? <CodeBlock code={example} label={`an example of ${name}`} /> : null}
    </>
  )
}

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <Part>{title}</Part>
      <p>{children}</p>
    </>
  )
}

/** Smaller than the titles of `Prose`, and closer to what is above: the name of the entry leads. */
function Part({ children }: { children: string }) {
  return <h4 className="mt-5 text-sm text-muted">{children}</h4>
}
