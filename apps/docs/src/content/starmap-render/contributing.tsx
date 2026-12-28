import { Link } from '@industrieh/ui-react'
import {
  Callout,
  Code,
  CodeBlock,
  Heading,
  PropsTable,
  Step,
  Steps,
} from '@industrieh/ui-react/docs'
import type { JSX } from 'react'

import { source } from '../../site/links'
import { routes } from '../../site/route'
import { SectionLink } from '../../site/section-link'
import type { TocEntry } from '../registry'

export const toc: readonly TocEntry[] = [
  { id: 'setup', title: 'Get set up', level: 2 },
  { id: 'commands', title: 'The commands', level: 2 },
  { id: 'house-rule', title: 'The house rule', level: 2 },
  { id: 'belongs', title: 'What belongs here', level: 2 },
  { id: 'checklists', title: 'Checklists', level: 2 },
  { id: 'look', title: 'Change how an object looks', level: 3 },
  { id: 'colour', title: 'Add a colour', level: 3 },
  { id: 'option', title: 'Add a render option', level: 3 },
  { id: 'object', title: 'Add a drawable object', level: 3 },
  { id: 'primitives', title: 'Touch the string primitives', level: 3 },
  { id: 'looking', title: 'Looking at what you changed', level: 2 },
  { id: 'tests', title: 'Writing tests', level: 2 },
  { id: 'comments', title: 'Comments and docs', level: 2 },
  { id: 'style', title: 'Style', level: 2 },
  { id: 'changeset', title: 'Add a changeset', level: 2 },
  { id: 'sending', title: 'Sending a change', level: 2 },
  { id: 'bugs', title: 'Reporting a bug', level: 2 },
]

export default function Content(): JSX.Element {
  return (
    <>
      <p>
        Thanks for taking the time. Everything below is specific to the renderer — the core has{' '}
        <Link href={source('packages/starmap/CONTRIBUTING.md')}>its own guide</Link>, and most of
        what makes a change good here comes down to one thing: a visual change needs eyes on it.
      </p>

      <Heading id="setup">Get set up</Heading>
      <CodeBlock
        language="shell"
        code={`git clone https://github.com/Industrieh/starmap.git
cd starmap
bun install
bun run check`}
      />

      <p>
        <Link href="https://bun.com">Bun</Link> is the only thing you need installed —{' '}
        <Code>bun install</Code> resolves the whole workspace.
      </p>

      <Callout title="You never have to build the core first">
        This package depends on the core through <Code>workspace:^</Code>, and its tests alias{' '}
        <Code>@industrieh/starmap</Code> to the core&apos;s <strong>sources</strong>. Change
        something in the core and the renderer&apos;s tests see it immediately.
      </Callout>

      <Heading id="commands">The commands</Heading>
      <PropsTable
        label="The commands"
        rows={[
          {
            name: 'bun run test',
            type: 'from the package',
            description: 'Vitest, this package only.',
          },
          {
            name: 'bun run test:watch',
            type: 'from the package',
            description: 'The same, in watch mode.',
          },
          { name: 'bun run typecheck', type: 'from the package', description: 'tsc --noEmit.' },
          {
            name: 'bun run build',
            type: 'from the package',
            description: 'Typecheck, then build dist/ with tsdown.',
          },
          {
            name: 'bun run check',
            type: 'from the root',
            description: 'Format, lint, types and tests over everything. Run it before you push.',
          },
        ]}
      />

      <Heading id="house-rule">The house rule</Heading>
      <blockquote>
        <Code>src/</Code> imports <Code>@industrieh/starmap</Code>, or something relative. Nothing
        else.
      </blockquote>

      <p>
        No DOM, no framework, no stylesheet, no clock, no unseeded randomness, no <Code>.tsx</Code>,
        no <Code>.css</Code>. A purity test checks every source file, and the TypeScript config
        drops <Code>DOM</Code> from <Code>lib</Code> — so a stray <Code>document.</Code> does not
        even compile.
      </p>

      <p>Two consequences worth stating on their own.</p>

      <p>
        <strong>A drawing is a pure function of its arguments.</strong> Same data, same{' '}
        <Code>t</Code>, same theme, same string — byte for byte. That is what lets a caller cache
        it, diff it or snapshot it, and it is why <Code>Math.random()</Code> and{' '}
        <Code>Date.now()</Code> are banned rather than discouraged.
      </p>

      <p>
        <strong>The package returns strings and never touches the page.</strong> If a change needs
        an element, a listener or a stylesheet, it belongs in the application — and the
        package&apos;s job is to give it the hooks it needs, which today are <Code>data-id</Code>,{' '}
        <Code>data-kind</Code> and <Code>data-layer</Code>.
      </p>

      <Heading id="belongs">What belongs here</Heading>
      <PropsTable
        label="What belongs in the renderer"
        rows={[
          {
            name: 'Drawing',
            type: 'belongs here',
            description: 'Shapes, layers, framing, colours.',
          },
          {
            name: 'Interaction',
            type: 'does not',
            description:
              'Pan, zoom, selection, hover, the clock — application state, handled differently by every project. The package draws one frame for one moment.',
          },
          {
            name: 'Anything about the world',
            type: 'does not',
            description: (
              <>
                If a value describes the universe rather than its picture, it goes in the{' '}
                <Link href={routes.page('starmap', 'data-model')}>core&apos;s data model</Link>.
                This package reads the model; it never asks for a field to be added to it for the
                sake of a drawing.
              </>
            ),
          },
        ]}
      />

      <Callout title="The line, in one sentence">
        No colour in the core, and no world fact in the theme. That is the reason the two packages
        are separate.
      </Callout>

      <Heading id="checklists">Checklists</Heading>
      <p>
        Read the code first, in this order:{' '}
        <Link href={routes.page('starmap-render', 'architecture')}>Architecture</Link> for the
        module map, <Link href={routes.page('starmap-render', 'drawing')}>Drawing</Link> for what
        each object is made of, <Link href={routes.page('starmap-render', 'theming')}>Theming</Link>{' '}
        for the colours. Then the sources: <Code>svg.ts</Code>, <Code>theme.ts</Code>,{' '}
        <Code>geometry.ts</Code>, <Code>root.ts</Code>, <Code>system.ts</Code>,{' '}
        <Code>galaxy.ts</Code>.
      </p>

      <Heading level={3} id="look">
        Change how an object looks
      </Heading>
      <Steps>
        <Step title="Edit the draw function">
          <p>
            <Code>src/core/system.ts</Code> or <Code>galaxy.ts</Code>, the matching{' '}
            <Code>draw*</Code>.
          </p>
        </Step>
        <Step title="Look at it">
          <p>
            <SectionLink id="looking">Below.</SectionLink> A visual change needs eyes on it, not
            only a green test run.
          </p>
        </Step>
        <Step title="Assert on what must be true">
          <p>
            In <Code>tests/system.test.ts</Code> — that a ring is there, that an id is there. Not on
            the exact markup.
          </p>
        </Step>
        <Step title="Update the description">
          <p>
            <Code>docs/drawing.md</Code>, if the construction changed.
          </p>
        </Step>
      </Steps>

      <Callout tone="warn" title="Sizes go through the scale">
        <Code>systemScale()</Code>&apos;s <Code>u</Code>, <Code>k</Code>, <Code>font</Code> — or{' '}
        <Code>galaxyScale()</Code> on the map — never absolute units. And tags go through{' '}
        <Code>pen.svg</Code>, not through an <Code>el</Code> imported from <Code>svg.ts</Code>,
        which writes two decimals whatever the size of the view. A drawing has to hold up in a
        system 30 000 units across, in one 300 units across, and in one 3 units across:{' '}
        <Code>expectSameShape()</Code>, in <Code>tests/shape.ts</Code>, compares two of them.
      </Callout>

      <Heading level={3} id="colour">
        Add a colour
      </Heading>
      <ul>
        <li>
          <Code>src/core/theme.ts</Code> — add it to <strong>both</strong> <Code>Theme</Code> and{' '}
          <Code>ThemeInput</Code>, and give it a value in <Code>DEFAULT_THEME</Code>.
        </li>
        <li>Use it in the drawing.</li>
        <li>
          <Code>docs/theming.md</Code> — add the row, and the value in the defaults block.
        </li>
      </ul>
      <p>
        A new <em>keyed table</em> also needs merging in <Code>resolveTheme()</Code> and a required{' '}
        <Code>default</Code> entry.
      </p>

      <Heading level={3} id="option">
        Add a render option
      </Heading>
      <ul>
        <li>
          The options interface in <Code>system.ts</Code> or <Code>galaxy.ts</Code>, with a{' '}
          <Code>@default</Code> tag, written <Code>{'name?: Type | undefined'}</Code>: under{' '}
          <Code>exactOptionalPropertyTypes</Code>, <Code>?</Code> alone refuses{' '}
          <Code>{'highlight: route?.systemIds'}</Code>. <Code>bun run typecheck</Code> names the one
          that is not.
        </li>
        <li>
          The destructuring at the top of <Code>renderXContent()</Code>, with the default value.
        </li>
        <li>One test that it does something, one that the default is unchanged.</li>
        <li>
          The option table in <Code>README.md</Code>.
        </li>
      </ul>
      <p>
        An option that only some drawings honour is a smell. If it applies to both, put it in both.
      </p>

      <Heading level={3} id="object">
        Add a drawable object
      </Heading>
      <ul>
        <li>
          A <Code>draw*</Code> function returning a string, and its place in the layer order —{' '}
          <Code>SYSTEM_LAYERS</Code> or <Code>GALAXY_LAYERS</Code>, and the matching layer type.
          Order <em>is</em> the composition, SVG has no <Code>z-index</Code>.
        </li>
        <li>
          <Code>data-kind</Code> and <Code>data-id</Code> on its group, so an application can find
          it.
        </li>
        <li>Its colour in the theme.</li>
        <li>
          <Code>tests/fixture.ts</Code> — one of them, so every other test sees it too.
        </li>
        <li>
          <Code>docs/drawing.md</Code> — how it is built.
        </li>
      </ul>

      <Heading level={3} id="primitives">
        Touch the string primitives
      </Heading>
      <p>
        <Code>src/core/svg.ts</Code> is the only file that writes a tag. A change there reaches
        every drawing, so it comes with tests in <Code>tests/svg.test.ts</Code>{' '}
        <strong>first</strong>, and the change to the callers second.
      </p>

      <Heading id="looking">Looking at what you changed</Heading>
      <p>Tests do not tell you whether a drawing looks right. Render one and open it:</p>

      <CodeBlock
        language="shell"
        code={`# from packages/starmap-render/
bun -e '
  import { renderSystem } from "./src/index"
  import { sol } from "./tests/fixture"
  await Bun.write("/tmp/sol.svg", renderSystem(sol, { t: 3, width: 700, height: 700 }))
' && open /tmp/sol.svg`}
      />

      <p>Worth a look every time:</p>

      <ul>
        <li>a large system and a small one;</li>
        <li>a system with no planets, a galaxy with a single system;</li>
        <li>the drawing at 64 pixels;</li>
        <li>
          a non-square <Code>width</Code>/<Code>height</Code> — that last one is what catches a
          background that does not cover the letterboxed bands.
        </li>
      </ul>

      <Heading id="tests">Writing tests</Heading>
      <p>
        Vitest, in <Code>tests/</Code>. Assert on <strong>what must be true</strong>, not on the
        markup:
      </p>

      <CodeBlock
        code={`// good — survives any visual change that keeps the meaning
expect(svg).toContain('data-kind="planet" data-id="earth"')
expect(svg.match(/data-kind="planet"/g)).toHaveLength(3)

// bad — fails the next time a stroke width is tuned
expect(svg).toContain('<circle r="6" fill="#4fae6a" stroke-width="0.87"/>')`}
      />

      <p>
        <Code>tests/fixture.ts</Code> holds one universe carrying one of everything drawable. Start
        there; build a galaxy inline only for a case the fixture cannot express — a degenerate one,
        usually.
      </p>

      <p>Two habits that pay for themselves:</p>

      <ul>
        <li>
          <strong>Check well-formedness</strong> with <Code>xmlProblems()</Code> whenever you add
          markup. It catches an unclosed tag and an unescaped name, which are the two ways a string
          renderer breaks.
        </li>
        <li>
          <strong>Cover the degenerate case.</strong> An empty galaxy, a system with nothing in it,
          a planet with no <Code>type</Code>. The model makes most fields optional, so the drawing
          meets them.
        </li>
      </ul>

      <Heading id="comments">Comments and docs</Heading>
      <p>
        Every exported symbol has JSDoc: what it does in one line, then what a caller needs to know
        — what it returns when it finds nothing, what it costs, what has to be unique.
      </p>

      <p>
        Comments in the body explain <strong>why</strong>. In this package that usually means why a
        number is what it is:
      </p>

      <CodeBlock
        code={`// The halo is six times the disc. It is what reads as brightness.
el('circle', { r: star.radius * 6, fill: \`url(#\${prefix}-glow)\` })`}
      />

      <Callout title="A magic number with no comment">
        It is the one thing a reviewer will ask about, every time. Write the sentence while you
        still remember the answer.
      </Callout>

      <p>
        The prose style is short sentences, code example first, explanation after. One idea per
        sentence.
      </p>

      <PropsTable
        label="Where each thing is documented"
        rows={[
          {
            name: 'README.md',
            type: 'file',
            description: 'What the package is, and how to use it.',
          },
          {
            name: 'docs/theming.md',
            type: 'file',
            description: 'Every colour, and how to replace it.',
          },
          { name: 'docs/drawing.md', type: 'file', description: 'How each object is constructed.' },
          { name: 'docs/recipes.md', type: 'file', description: 'How-to answers, task by task.' },
          {
            name: 'docs/architecture.md',
            type: 'file',
            description: 'How the code is built, for contributors.',
          },
        ]}
      />

      <Heading id="style">Style</Heading>
      <p>
        Formatting and lint are automatic — <Code>oxfmt</Code> and <Code>oxlint</Code>, configured
        at the root. No semicolons, single quotes, 100 columns. Run <Code>bun run fmt</Code>.
      </p>

      <p>Two things the tools cannot decide:</p>

      <ul>
        <li>
          <strong>Explicit types on exports.</strong> <Code>isolatedDeclarations</Code> is on, so
          every exported declaration carries its type — including a parameter with a default value.
        </li>
        <li>
          <strong>One dependency.</strong> The core, and nothing else. A change that adds a second
          one needs a very good reason.
        </li>
      </ul>

      <Heading id="changeset">Add a changeset</Heading>
      <p>
        <strong>
          A pull request that changes what the published package draws or exposes carries a
          changeset.
        </strong>{' '}
        Without one, the change is merged and never released. From the repo root:
      </p>

      <CodeBlock language="shell" code="bun run changeset" />

      <p>
        It asks which packages changed, how big the bump is, and for a summary, then writes a
        Markdown file in <Code>.changeset/</Code> — commit it along with your change. Pick the bump
        by what the change does to the output or the API:
      </p>

      <ul>
        <li>
          <strong>patch</strong> — a drawing fix, a tuned number, a colour correction; same API.
        </li>
        <li>
          <strong>minor</strong> — a new render option, a new theme key, a new drawable object.
        </li>
        <li>
          <strong>major</strong> — a removed or renamed export or option, a changed{' '}
          <Code>data-*</Code> contract.
        </li>
      </ul>

      <p>
        <strong>
          Until <Code>1.0.0</Code>, a break is a <Code>minor</Code> too.
        </strong>{' '}
        That is what the READMEs tell users, and a <Code>major</Code> would release{' '}
        <Code>1.0.0-beta.N</Code>. Open the summary with what breaks.
      </p>

      <p>
        A visual change is a real change. Someone snapshot-testing their drawings will see it, so it
        gets a changeset even when no signature moved. The summary lands in the CHANGELOG, where it
        is read by someone upgrading — say what changed <em>for them</em>, not what you did to the
        code:
      </p>

      <CodeBlock
        language="text"
        code={`---
'@industrieh/starmap-render': minor
---

\`renderSystem()\` now takes a \`labels\` option. Set it to \`false\` to draw a system
without any text — useful for thumbnails.`}
      />

      <p>
        Some pull requests need no changeset: docs, tests, CI, tooling, and anything touching only{' '}
        <Code>apps/</Code> or <Code>examples/</Code> — those are private and never published. When
        in doubt, add one; an extra patch entry costs nothing.
      </p>

      <Callout title="Why the version is not the one you picked">
        The repo is in pre-release mode (<Code>.changeset/pre.json</Code>, tag <Code>beta</Code>),
        so bumps come out as <Code>0.1.0-beta.N</Code>. What happens next is not yours to do:
        pushing to <Code>main</Code> opens or updates a <Code>chore: version packages</Code> pull
        request, merging it bumps the versions and writes the CHANGELOGs, and publishing a GitHub
        release ships to npm. <Code>bun run changeset:status</Code> lists what is waiting.
      </Callout>

      <Heading id="sending">Sending a change</Heading>
      <CodeBlock
        language="shell"
        code={`git checkout -b feat/short-description
bun run check
bun run changeset
git commit -m "feat: draw rings on ice giants"`}
      />

      <p>
        Commits follow <Link href="https://www.conventionalcommits.org">Conventional Commits</Link>.
      </p>

      <Callout tone="warn" title="Show the drawing in the pull request">
        Before and after. A visual change is not reviewable from a diff — nobody can tell what{' '}
        <Code>r * 6</Code> becoming <Code>r * 5.5</Code> looks like by reading it.
      </Callout>

      <Heading id="bugs">Reporting a bug</Heading>
      <p>Include the smallest galaxy that reproduces it, and say what you expected to see:</p>

      <CodeBlock
        code={`const galaxy = createGalaxy({
  systems: [{ id: 'a', name: 'A', x: 0, y: 0, star: { radius: 10 } }],
})
renderSystem(galaxy.systems[0])   // expected …, got …`}
      />

      <p>
        If the output is malformed, paste it. If it merely looks wrong, attach the rendered image —
        that is faster than describing it.
      </p>

      <p>Two things that are not bugs:</p>

      <ul>
        <li>
          <strong>
            A field left <Code>undefined</Code> drawing as the fallback.
          </strong>{' '}
          The core never invents a value, so the drawing has one for every table.
        </li>
        <li>
          <strong>A drawing that does not react to a click.</strong> There is no interaction here on
          purpose — <Code>data-id</Code> is the hook, and{' '}
          <Link href={routes.page('starmap-render', 'interactivity')}>the handler is yours</Link>.
        </li>
      </ul>
    </>
  )
}
