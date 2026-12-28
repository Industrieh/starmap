import { Preview } from '@industrieh/ui-react/docs'
import type { JSX, ReactNode } from 'react'

/**
 * A drawing produced by the renderer, shown as itself: the same call the code
 * under it shows, so what a reader sees is the real output rather than a
 * screenshot that will drift.
 *
 * `dangerouslySetInnerHTML` is the right tool and not a risk: the string comes
 * from our own fixture, and the renderer escapes every name it is given anyway.
 *
 * Every drawing takes an `alt`, for the same reason an `<img>` does: the frame
 * is announced as one image with that name, rather than skipped — or read out
 * as a run of planet labels in document order. A drawing rendered with a
 * `title` already names itself (`role="img"` and a `<title>` child), and then
 * keeps its own name: wrapping it would hide the very thing the Framing page
 * demonstrates.
 */
export function Drawing({
  svg,
  alt,
  className = '',
}: {
  /** The drawing itself, already rendered. */
  svg: string
  /** What the drawing shows, for a screen reader. */
  alt: string
  className?: string
}): JSX.Element {
  return (
    <div
      {...(svg.includes('<title>') ? {} : { role: 'img', 'aria-label': alt })}
      // The frame takes the shape of the drawing. Where `className` caps its height, the drawing
      // stays in the middle, and its background goes on to both edges: the renderer paints it wider.
      style={{ aspectRatio: aspectOf(svg) }}
      className={`w-full [&>svg]:block [&>svg]:size-full ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

/** Width ÷ height of a drawing, from its `viewBox`, or `1` without a usable one. */
function aspectOf(svg: string): number {
  const match = /viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg)
  const width = Number(match?.[3])
  const height = Number(match?.[4])
  return height > 0 && width > 0 ? width / height : 1
}

/** Caps, not heights: the shape comes from the drawing. */
const MAX_HEIGHTS = { sm: 'max-h-64', md: 'max-h-[28rem]', lg: 'max-h-[38rem]' } as const

export interface RenderPreviewProps {
  svg: string
  alt: string
  /** The call that produced it. Omit for a bare picture. */
  code?: string
  /** A line under the frame — what to look at, usually. */
  caption?: ReactNode
  /** How tall the drawing is allowed to get. */
  height?: keyof typeof MAX_HEIGHTS
}

/** The drawing and the code that made it in one frame: they are one statement. */
export function RenderPreview({
  svg,
  alt,
  code,
  caption,
  height = 'lg',
}: RenderPreviewProps): JSX.Element {
  return (
    // The drawing says what it shows: the frame around it does not say it again.
    <Preview
      label={code ? 'A drawing and its code' : 'A drawing'}
      flush
      caption={caption}
      {...(code ? { code } : {})}
    >
      <Drawing svg={svg} alt={alt} className={MAX_HEIGHTS[height]} />
    </Preview>
  )
}

/** Two drawings next to each other, for a before/after or a light/dark pair. */
export function RenderCompare(
  props: Record<'left' | 'right', { svg: string; alt: string; label: ReactNode }>,
): JSX.Element {
  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      {(['left', 'right'] as const).map((side) => (
        <Preview key={side} label="A drawing" flush caption={props[side].label}>
          <Drawing svg={props[side].svg} alt={props[side].alt} />
        </Preview>
      ))}
    </div>
  )
}
