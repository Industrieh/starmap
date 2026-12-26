import { Box, Tag } from '@industrieh/ui-react'
import type { JSX, ReactNode } from 'react'

/**
 * The field-by-field table that every reference page needs. A field that is
 * neither `required` nor `derived`, and has no default, is optional and stays
 * `undefined` — which is stated once above the table instead of on every row.
 *
 * On a phone each row stacks, name, type, then description, instead of scrolling
 * sideways.
 */

export interface PropRow {
  name: string
  type: string
  /** Marked in the first column. Mutually exclusive with `defaultValue`. */
  required?: boolean
  /** What the library fills in when you leave the field out. */
  defaultValue?: string
  /** Filled in by `createGalaxy()` from what you provided. */
  derived?: boolean
  description: ReactNode
}

const HEAD = 'px-4 py-2 font-medium'
const ROW =
  'border-t border-line first:border-t-0 max-md:flex max-md:flex-col max-md:gap-1.5 max-md:px-4 max-md:py-3'
const CELL = 'align-baseline max-md:p-0 md:px-4 md:py-3'

const mono = 'font-mono text-sm [overflow-wrap:anywhere]'

export function PropsTable({
  rows,
  label = 'Fields',
}: {
  rows: readonly PropRow[]
  /** What the rows are, for screen readers. */
  label?: string
}): JSX.Element {
  return (
    <Box flush className="mt-5">
      <table
        aria-label={label}
        className="w-full table-fixed border-collapse text-left max-md:block"
      >
        {/* The three columns speak for themselves once stacked: only a screen reader needs them. */}
        <thead className="max-md:sr-only">
          <tr className="border-b border-line bg-head text-sm text-muted">
            <th scope="col" className={`${HEAD} w-[23%]`}>
              Name
            </th>
            <th scope="col" className={`${HEAD} w-[31%]`}>
              Type
            </th>
            <th scope="col" className={HEAD}>
              What it is
            </th>
          </tr>
        </thead>
        <tbody className="max-md:block">
          {rows.map((row) => (
            <tr key={row.name} className={ROW}>
              <th scope="row" className={`${CELL} font-normal`}>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <code className={`${mono} font-medium`}>{row.name}</code>
                  {row.required && <Tag>required</Tag>}
                  {row.derived && <Tag>derived</Tag>}
                </span>
              </th>
              <td className={`${CELL} text-muted`}>
                <code className={mono}>{row.type}</code>
                {row.defaultValue && (
                  <span className="block text-sm">
                    Default: <code className={mono}>{row.defaultValue}</code>
                  </span>
                )}
              </td>
              <td className={CELL}>{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  )
}
