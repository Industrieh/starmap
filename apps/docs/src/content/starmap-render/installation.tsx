import { Link } from '@industrieh/ui-react'
import { Callout, Code, CodeBlock, Heading } from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { PackageManagerTabs } from '../../site/install'
import { routes } from '../../site/route'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'install', title: 'Install it', level: 2 },
  { id: 'core', title: 'It needs the core', level: 2 },
  { id: 'requirements', title: 'What it needs from you', level: 2 },
  { id: 'imports', title: 'Importing', level: 2 },
  { id: 'next', title: 'Next step', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        One package, one dependency — the core. It produces SVG strings, so there is no stylesheet
        to load and no component to mount.
      </p>

      <Heading id="install">Install it</Heading>
      <PackageManagerTabs packageName="@industrieh/starmap-render" />

      <Heading id="core">It needs the core</Heading>
      <p>
        The renderer draws a <Code>Galaxy</Code>, and only{' '}
        <Link href={routes.library('starmap')}>
          <Code>@industrieh/starmap</Code>
        </Link>{' '}
        produces one. So the two are installed together:
      </p>

      <PackageManagerTabs packageName="@industrieh/starmap @industrieh/starmap-render" />

      <p>
        That is the whole dependency tree — the core has none of its own. Two packages in your
        lockfile, and nothing else added on their behalf.
      </p>

      <p>
        The renderer asks for the core with a caret range, not an exact version, so it shares the
        copy your project installs whenever the two are compatible: one data model in your program,
        not two that disagree about what a <Code>Galaxy</Code> is.
      </p>

      <Callout title="Why two packages and not one">
        The core is useful without a picture: a server computing routes, a worker generating
        universes, a test suite. Bundling a renderer into it would ship SVG-building code to every
        one of those. The split is what keeps each of them honest — no colour in the core, no world
        fact in the theme.
      </Callout>

      <Heading id="requirements">What it needs from you</Heading>
      <ul>
        <li>
          <strong>Any JavaScript runtime</strong> — Node 18 or later, Bun, Deno, a browser. The
          package never touches the DOM, so it runs on a server, in a worker, or in a build script
          just as well as in a browser.
        </li>
        <li>
          <strong>ES modules.</strong> ESM only, with type declarations alongside. No CommonJS
          build.
        </li>
        <li>
          <strong>TypeScript 5 or later</strong>, if you use TypeScript. If it says that{' '}
          <Code>galaxy.systems[0]</Code> may be <Code>undefined</Code> in an example, the{' '}
          <Link href={routes.page('starmap', 'installation', 'requirements')}>
            core&apos;s page
          </Link>{' '}
          tells why.
        </li>
        <li>
          <strong>Somewhere to put a string.</strong> That is genuinely all. A file, an{' '}
          <Code>innerHTML</Code>, an <Code>&lt;img src&gt;</Code>, a <Code>data:</Code> URI — see{' '}
          <Link href={routes.page('starmap-render', 'framing')}>Framing &amp; embedding</Link>.
        </li>
      </ul>

      <Callout title="No React, no Vue, no anything">
        The package has no peer dependency on a framework, because it does not produce components.
        If you are in React, the output goes in <Code>dangerouslySetInnerHTML</Code> or an{' '}
        <Code>&lt;img&gt;</Code> — and that is a feature, not a workaround.
      </Callout>

      <Heading id="imports">Importing</Heading>
      <p>
        Everything comes from the package root. The two functions at the top are what most projects
        ever use; the rest is there for when you want to build your own drawing on the same
        primitives.
      </p>

      <CodeBlock
        code={`import {
  renderSystem,          // one system → a complete <svg> string
  renderGalaxy,          // the whole map → a complete <svg> string

  renderSystemContent,   // the layers alone, for when you own the <svg>
  renderGalaxyContent,

  systemViewBox,         // the framing those two would have used
  galaxyViewBox,
  viewBoxAttr,

  DEFAULT_THEME,         // the colours, and how to change them
  resolveTheme,

  svgPrimitives,         // el(), group(), text()… for your own overlays
  systemScale,           // …and the sizes the drawings use, so overlays match
  type Theme,
  type RenderSystemOptions,
} from '@industrieh/starmap-render'`}
      />

      <Heading id="next">Next step</Heading>
      <p>
        The <Link href={routes.page('starmap-render', 'quickstart')}>Quickstart</Link> takes a
        galaxy to a picture on screen, then makes it move — ten minutes, and every output on it was
        produced by running the code.
      </p>
    </>
  )
}
