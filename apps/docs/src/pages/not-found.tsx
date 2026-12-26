import { Button } from '@industrieh/ui-react'
import type { JSX } from 'react'

import { routes } from '@/lib/routes'

export function NotFound(): JSX.Element {
  return (
    <div className="flex flex-col items-start gap-4 py-16">
      <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.02em]">
        This page does not exist
      </h1>
      <p className="max-w-[62ch] text-base text-muted">
        The address may have changed. Every page is listed in the documentation.
      </p>
      <Button variant="primary" href={routes.docs}>
        See every page
      </Button>
    </div>
  )
}
