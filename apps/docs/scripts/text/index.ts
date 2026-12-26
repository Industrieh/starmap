/**
 * The documentation for language models: `llms.txt` and `llms-full.txt`, next to the page. A plugin of
 * Vite: they are read again at each request while developing, and written with the build.
 */
import type { Plugin } from 'vite'

import { llms } from './llms'
import { llmsFull } from './llms-full'

/** By file name. */
export const FILES: Readonly<Record<string, () => string>> = {
  'llms.txt': llms,
  'llms-full.txt': llmsFull,
}

export function textPlugin(): Plugin {
  return {
    name: 'industrieh-text',
    configureServer({ middlewares }) {
      middlewares.use((request, response, next) => {
        const file = FILES[request.url?.split('?')[0]?.split('/').at(-1) ?? '']
        if (!file) return next()
        response.setHeader('content-type', 'text/plain; charset=utf-8')
        response.end(file())
      })
    },
    generateBundle() {
      for (const [fileName, text] of Object.entries(FILES))
        this.emitFile({ type: 'asset', fileName, source: text() })
    },
  }
}
