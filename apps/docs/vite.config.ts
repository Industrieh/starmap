import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

import { BASE } from './src/lib/site.ts'

/**
 * Serves `llms.txt`, `sitemap.xml` and the others while developing. A build
 * writes them to disk instead, in `scripts/prerender.tsx`.
 */
const textFiles: Plugin = {
  name: 'text-files',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const name = request.url?.split('?')[0]?.slice(BASE.length) ?? ''
      const type = /^[\w-]+\.(txt|xml)$/.exec(name)?.[1]
      if (!type) return next()
      const answer = (status: number, text: string) => {
        response.statusCode = status
        response.setHeader(
          'content-type',
          `text/${status === 200 && type === 'xml' ? 'xml' : 'plain'}`,
        )
        response.end(text)
      }
      server
        .ssrLoadModule('/scripts/text-files.ts')
        .then(({ textFiles: files }) =>
          files[name] ? answer(200, files[name]()) : answer(404, `${name} does not exist`),
        )
        .catch((error: Error) => answer(500, error.stack ?? error.message))
    })
  },
}

export default defineConfig({
  // GitHub Pages serves the site under the name of the repository. The same path
  // is used while developing, so a link that forgets it breaks here first.
  base: BASE,
  plugins: [react(), tailwindcss(), textFiles],
  // Resolves `@/*` and the packages of the repo to their sources, from
  // `tsconfig.json`: the drawings always come from the renderer as it is now.
  resolve: { tsconfigPaths: true },
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
  // Says which files each page needs. `scripts/prerender.tsx` reads it to preload
  // them, then removes it.
  build: { manifest: true },
})
