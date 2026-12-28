import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { PackageManagerTabs } from '../../site/install'
import { routes } from '../../site/route'
import { installName, versionOf } from '../../site/versions'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'install', title: 'Install it', level: 2 },
  { id: 'requirements', title: 'What it needs from you', level: 2 },
  { id: 'imports', title: 'Importing', level: 2 },
  { id: 'no-bundler', title: 'Without a bundler', level: 2 },
  { id: 'next', title: 'Next step', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        One package, no dependencies. If your project already builds TypeScript or modern
        JavaScript, there is nothing else to set up.
      </p>

      <Heading id="install">Install it</Heading>
      <PackageManagerTabs packageName="@industrieh/starmap" />

      <p>
        That is the whole installation. The package pulls nothing else in — you can check the
        lockfile afterwards and find it alone.
      </p>

      <Heading id="requirements">What it needs from you</Heading>
      <p>
        Very little, and deliberately so. The library is pure logic: it never touches the DOM, never
        reaches for <Code>window</Code>, and never calls <Code>Math.random()</Code>.
      </p>

      <ul>
        <li>
          <strong>Any JavaScript runtime.</strong> Browser, Node 18 or later, Bun, Deno, a Web
          Worker, a server, React Native, or inside a game engine. The same code runs everywhere —
          it sticks to ES2022 built-ins, so nothing newer than Node 18 ships is ever called.
        </li>
        <li>
          <strong>ES modules.</strong> The package ships ESM only, with type declarations alongside.
          There is no CommonJS build.
        </li>
        <li>
          <strong>TypeScript 5 or later</strong>, if you use TypeScript. It is optional — the
          library is plain JavaScript at runtime — but the types are most of what makes it pleasant,
          so it would be a shame.
        </li>
      </ul>

      <Callout title="“Object is possibly undefined”, on an example?">
        A project made by <Code>tsc --init</Code> has <Code>noUncheckedIndexedAccess</Code> on, and{' '}
        <Code>galaxy.systems[0]</Code> may then be <Code>undefined</Code>. The examples of this site
        leave that check out. Write <Code>galaxy.systems[0]!</Code> where you know better, or look
        the system up by its id with{' '}
        <Link href={routes.page('starmap', 'api', 'indexSystems')}>indexSystems()</Link>.
      </Callout>

      <Callout title="No build step of your own">
        The package ships pre-built. You do not need a compiler, a plugin, or a loader to consume
        it: your bundler treats it like any other ESM dependency.
      </Callout>

      <Heading id="imports">Importing</Heading>
      <p>
        Everything comes from the package root. There are no sub-paths to remember, and the exports
        are named so your bundler can drop what you do not use.
      </p>

      <CodeBlock
        code={`import {
  createGalaxy,          // build a universe from a description
  validateGalaxy,        // check one you read back from disk
  indexGalaxy,           // id → object, for lookups
  findRoute,             // shortest path between two systems
  systemPositions,       // where everything is at time t
  createRng,             // deterministic randomness
  type Galaxy,           // the data contract
  type GalaxyInput,      // what you pass in
} from '@industrieh/starmap'`}
      />

      <p>
        Types are exported next to the functions, so <Code>{`import type { Galaxy }`}</Code> works
        the same way. The two you will reach for most are <Code>GalaxyInput</Code>, which describes
        what you write, and <Code>Galaxy</Code>, which describes what you get back.
      </p>

      <Heading id="no-bundler">Without a bundler</Heading>
      <p>
        Because it is dependency-free ESM, the library also loads straight from a CDN — handy for a
        sketch, a CodePen, or a quick check that an idea holds.
      </p>

      <CodeBlock
        title="index.html"
        code={`<script type="module">
  import { createGalaxy } from 'https://esm.sh/${installName('@industrieh/starmap')}'

  const galaxy = createGalaxy({
    systems: [{ id: 'sol', name: 'Sol', x: 0, y: 0, star: { radius: 18 } }],
  })

  console.log(galaxy.meta.systemCount) // 1
</script>`}
      />

      <Callout title="Pin the version in production">
        This URL follows every new release, which is exactly what you do not want in something you
        ship. Put the exact version in it — <Code>@industrieh/starmap@{versionOf('starmap')}</Code>{' '}
        — once the sketch becomes real.
      </Callout>

      <Heading id="next">Next step</Heading>
      <p>
        Installed. The <Link href={routes.page('starmap', 'quickstart')}>Quickstart</Link> builds a
        small universe from nothing, then queries it — about fifteen minutes, and you will have
        touched every part of the library that matters.
      </p>
    </>
  )
}
