import { Segmented } from '@industrieh/ui-react'
import { type JSX, useState } from 'react'

import { CodeBlock } from './code'
import { installName } from './versions'

/**
 * The install command, for the package manager of the reader. Bun comes first
 * because it is what this repository uses, but a reader on npm should not have
 * to translate. The npm tag is added here — `@beta` during the beta — so the
 * pages only name the package.
 */
const MANAGERS = {
  bun: 'bun add',
  npm: 'npm install',
  pnpm: 'pnpm add',
  yarn: 'yarn add',
}

const isManager = (value: string): value is keyof typeof MANAGERS => value in MANAGERS

export function PackageManagerTabs({
  packageName,
  className,
}: {
  /** One package, or several with a space in between. */
  packageName: string
  className?: string
}): JSX.Element {
  const [manager, setManager] = useState<keyof typeof MANAGERS>('bun')
  return (
    <CodeBlock
      lang="bash"
      className={className}
      label="the install command"
      filename={
        <Segmented
          label="Package manager"
          variant="filter"
          value={manager}
          onChange={(value) => isManager(value) && setManager(value)}
          options={Object.keys(MANAGERS).map((value) => ({ value, label: value }))}
        />
      }
      code={`${MANAGERS[manager]} ${packageName.split(' ').map(installName).join(' ')}`}
    />
  )
}
