import { Button } from '@industrieh/ui-react'
import { Fragment, type JSX, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'

import { highlight, type Language } from '@/site/highlight'

export type CodeBlockProps = {
  code: string
  lang?: Language
  /** Above the code, on the left: a file name, or a choice. */
  filename?: ReactNode
  /** What the code is, for screen readers. By default, the file name. */
  label?: string
  /** Hides the copy button — for snippets that are illustrative, not runnable. */
  noCopy?: boolean
  /** No outline of its own: it is a part of something that has one. */
  bare?: boolean
  className?: string
}

/** A block of code to read and copy. */
export function CodeBlock({
  code,
  lang = 'ts',
  filename,
  label,
  noCopy,
  bare,
  className = 'mt-5',
}: CodeBlockProps): JSX.Element {
  const text = useMemo(() => code.replace(/^\n+|\s+$/g, ''), [code])
  const lines = useMemo(() => highlight(text, lang), [text, lang])
  const [scrolls, setScrolls] = useState(false)
  const pre = useRef<HTMLPreElement>(null)
  const name = label ?? (typeof filename === 'string' ? filename : 'the code')
  const copy = !noCopy && <CopyButton text={text} name={name} iconOnly={!filename} />

  // A long line scrolls in its block. The keyboard has to reach it then, and only then.
  useEffect(() => {
    const block = pre.current
    if (!block) return
    const watch = new ResizeObserver(() => setScrolls(block.scrollWidth > block.clientWidth))
    watch.observe(block)
    return () => watch.disconnect()
  }, [])

  return (
    <div
      className={`relative min-w-0 bg-block ${bare ? '' : 'overflow-hidden rounded-notice border border-line'} ${className}`}
    >
      {filename ? (
        <div className="flex min-h-11 items-center justify-between gap-3 border-b border-line bg-head py-1 pr-1.5 pl-4">
          <span className="min-w-0 text-sm text-muted [overflow-wrap:anywhere]">{filename}</span>
          {copy}
        </div>
      ) : (
        copy && <div className="absolute top-3 right-2 bg-block">{copy}</div>
      )}
      <pre
        ref={pre}
        {...(scrolls ? { tabIndex: 0, role: 'group', 'aria-label': name } : {})}
        // A command is copied, not read line by line: it wraps instead of being cut.
        className={`m-0 overflow-x-auto p-4 font-mono text-sm leading-6 focus-visible:-outline-offset-2 ${
          lang === 'bash' ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : ''
        } ${filename || noCopy ? '' : 'mr-10'}`}
      >
        <code>
          {/* The code never changes: a line and a word are their place in it. */}
          {/* oxlint-disable react/no-array-index-key */}
          {lines.map((words, i) => (
            <Fragment key={i}>
              {i > 0 && '\n'}
              {words.map((word, at) =>
                word.color ? (
                  <span key={at} className={word.color}>
                    {word.text}
                  </span>
                ) : (
                  word.text
                ),
              )}
            </Fragment>
          ))}
          {/* oxlint-enable react/no-array-index-key */}
        </code>
      </pre>
    </div>
  )
}

function CopyButton({ text, name, iconOnly }: { text: string; name: string; iconOnly: boolean }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  // The clipboard can be refused, outside HTTPS or by the browser: the button then stays as is.
  const copy = () => {
    navigator.clipboard.writeText(text).then(
      () => setCopied(true),
      () => {},
    )
  }

  const word = copied ? 'Copied' : 'Copy'
  return (
    <>
      <Button
        size="small"
        variant="ghost"
        icon={copied ? 'check' : 'copy'}
        // Several blocks on a page: "Copy" alone does not say which one.
        label={`${word} ${name}`}
        onClick={copy}
      >
        {iconOnly ? undefined : word}
      </Button>
      <output className="sr-only">{copied && 'Copied'}</output>
    </>
  )
}
