import { join } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { textPlugin } from './scripts/text/index.ts'

const source = (path: string) => join(import.meta.dirname, '../../packages', path)

export default defineConfig({
  // GitHub Pages serves the site under the name of the repository: `/starmap/`.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), textPlugin()],
  resolve: {
    // The libraries are read from their sources, not from their last build.
    alias: [
      { find: /^@industrieh\/starmap$/, replacement: source('starmap/src/index.ts') },
      {
        find: /^@industrieh\/starmap-render$/,
        replacement: source('starmap-render/src/index.ts'),
      },
    ],
  },
})
