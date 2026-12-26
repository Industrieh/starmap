import type { JSX, ReactNode } from 'react'

/**
 * A numbered walkthrough. The numbers come from a CSS counter on the list, so
 * inserting a step in the middle renumbers everything without touching a single
 * other step.
 */
export function Steps({ children }: { children: ReactNode }): JSX.Element {
  // An empty marker, not `none`: with `none`, Safari no longer says that it is a list.
  return <ol className="mt-6 mb-0 pl-0 [counter-reset:step] [list-style-type:'']">{children}</ol>
}

export function Step({ title, children }: { title: string; children: ReactNode }): JSX.Element {
  return (
    <li className="group/step relative pb-9 pl-11 [counter-increment:step] last:pb-0">
      {/* The line goes from one number to the next, and stops at the last one. */}
      <span
        aria-hidden
        className="absolute top-8 bottom-0 left-3.5 w-px bg-line group-last/step:hidden"
      />
      <span
        aria-hidden
        className="absolute top-0 left-0 flex size-7 items-center justify-center rounded-full border border-control text-sm font-medium tabular-nums before:content-[counter(step)]"
      />
      <h3 className="pt-0.5 text-base font-semibold">{title}</h3>
      <div className="min-w-0 [&>:first-child]:mt-2">{children}</div>
    </li>
  )
}
