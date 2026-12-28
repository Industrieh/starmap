# apps/docs

The **documentation site** of the monorepo: one site gathering the documentation
of _every_ package, at **<https://industrieh.github.io/starmap/>**.

```bash
bun run docs        # from the root: http://localhost:5173/
bun run build:docs  # writes the site in apps/docs/dist
```

When the port is taken, by the playground for instance, Vite uses the next one and
prints it.

## What is here

A [Vite](https://vite.dev) app — React, TypeScript, Tailwind CSS v4 — drawn with
[Industrieh UI](https://github.com/Industrieh/ui), and made like
[its own site](https://github.com/Industrieh/ui/tree/main/apps/web). **Both
packages are documented in full**: 21 pages, every code example checked against
the real libraries.

There is no server and **one HTML file**. The route lives in the hash,
`#/docs/starmap/quickstart`, because GitHub Pages has no fallback for the paths it
does not know. A link changes the page without loading the site again, so nothing
flashes between two pages.

That has a price: without JavaScript there is nothing to read, and a search engine
sees a single page. Whoever reads without a browser has `llms.txt`,
`llms-full.txt` and the Markdown of the packages.

```
index.html              the only page that GitHub serves
vite.config.ts          the base path, and where the packages are read from
scripts/text/           llms.txt and llms-full.txt, a plugin of Vite
scripts/render.tsx      a page as HTML, for the tests
src/libraries.ts        which pages exist, and the shape of the navigation
src/content/            the prose, one module per page
src/pages/              the home page, the lists of pages, the frame of an article
src/site/route.ts       from an address to a page, and back
src/site/navigation.ts  what follows the address: the title, the scroll, the focus
src/site/search.tsx     what the search of the bar finds: pages, sections, functions
src/site/               the rest is what the pages use on top of Industrieh UI
```

## Adding a page

Two files decide what a documentation page is:

- [`src/libraries.ts`](src/libraries.ts) — **which pages exist**, how they are
  grouped, and their one-line descriptions. The side menu, the lists of pages, the
  search and `llms.txt` all read it.
- [`src/content/registry.ts`](src/content/registry.ts) — **what is in them**. A
  page is a module exporting a `toc` and a default component, under
  `src/content/<library>/<slug>.tsx`.

One entry in each. With only one of the two, `bun run test` fails and names the
page.

The content is TSX rather than Markdown, and that is a real trade. Markdown is
faster to write and anyone can edit it; TSX gives typechecked components
(`PropsTable`, `ApiEntry`, `Steps`, `Callout`), and a check that fails when a
component signature changes. For a reference site where most pages are structured
tables rather than paragraphs, the second set of guarantees won.

### What a page is written with

The text is in **bare tags**, `<p>`, `<ul>`, `<blockquote>`: the `Prose` of
Industrieh UI, around every page, gives them their look. It only does so for the
tags it holds itself, so a page returns a fragment, not a `<div>`. The first
paragraph is the lead.

The rest comes from `@industrieh/ui-react/docs`, and
[its site](https://industrieh.github.io/ui/) shows each one: `Heading`, `Code`,
`CodeBlock`, `Callout`, `Steps`, `PropsTable`. `Link` is in
`@industrieh/ui-react`.

[`src/site/`](src/site/) only holds what is about starmap:

| component                        | file               | what it is for                                        |
| -------------------------------- | ------------------ | ----------------------------------------------------- |
| `SectionLink`                    | `section-link.tsx` | a link, in the text, to a section of the same page    |
| `ApiEntry`                       | `api-entry.tsx`    | signature, params, returns, throws, example           |
| `PackageManagerTabs`             | `install.tsx`      | one command, four package managers, the npm tag added |
| `RenderPreview`, `RenderCompare` | `drawing.tsx`      | a drawing of the renderer, or two, in a `Preview`     |

`Heading` takes its `id` as a required prop rather than deriving it from the
text. The table of contents and the search link to those ids, and a derived id
breaks silently the day someone rewords a heading.

## Links cannot break

- **An address is never typed.** [`src/site/route.ts`](src/site/route.ts) makes
  them all: `routes.page('starmap', 'quickstart', 'build')` is the section `build`
  of a page. Inside a page, `<SectionLink id="build">` leads to one of its own
  sections.
- **The tests follow every link.** [`tests/site.test.tsx`](../../tests/site.test.tsx)
  renders all the pages. A link to a page, or to a section, that does not exist
  fails `bun run test` and says which. So does a line of "On this page" that is not
  at the level of its title.

GitHub Pages serves the site under the name of the repository.
[`pages.yml`](../../.github/workflows/pages.yml) says so to the build with
`BASE_PATH`, and nothing in the app depends on it. A domain of its own only
changes that variable, `SITE` in [`src/site/links.ts`](src/site/links.ts), and the
links of the READMEs.

## The design

It comes from [Industrieh UI](https://industrieh.github.io/ui/), the design system
of every Industrieh app: `@industrieh/ui-react` for the components,
`@industrieh/ui-styles` for the colors, sizes and Tailwind theme. Read its
[guidelines](https://github.com/Industrieh/ui/blob/main/docs/guidelines.md) before
you change how something looks.

- **Use its components first.** A color is a variable (`text-muted`,
  `border-line`, `var(--ih-…)`), never a hex value: both themes then work.
- **A component it does not have is made there**, not here. What was written here
  first, the blocks of code, the props tables, the table of contents, is now in
  its `0.1.0-beta.4`, and the copies are gone.
- **Look at both themes, and at 390px wide.** Dark is the default. `ThemeSwitch`
  keeps the choice in the browser under `ih-theme`, the same key as the site of
  Industrieh UI, which is on the same origin: it follows the reader from one to
  the other. `index.html` reads it before the first paint, and still reads
  `ih-site-theme`, its name before.

## The drawings are real

The pictures on the `starmap-render` pages are not screenshots. Each one is
produced by calling the renderer, from the fixture in
[`src/content/starmap-render/fixture.ts`](src/content/starmap-render/fixture.ts):

```tsx
const FIRST = renderSystem(SOL, { t: 3, idPrefix: 'qs-first' })
// …
<RenderPreview svg={FIRST} alt="The Sol system at t = 3." caption="…" />
```

A drawing that stops matching the code cannot happen, because there is only one
of them. The same goes for the listings of what a call returns: `svg-outline.ts`
folds the real output instead of a copy being typed next to it. The home page goes
one step further and draws again in the browser at every choice.

Three things to respect when adding one:

- **Give every preview its own `idPrefix`**, and show each drawing once. A drawing
  declares gradients in `<defs>`, and SVG ids are global to the page. A system's
  default prefix comes from its id, so two _different_ systems never collide — but
  these pages draw the same Sol over and over, re-themed, and the same system twice
  on a page is the one case where two previews would share gradient ids. The
  Framing page documents it, and a test finds an id used twice.
- **Show the fixture, not a retyped literal.** The Quickstart prints
  `FIXTURE_SOURCE`, which is the source of the universe the drawings are made
  from. It is written twice — as text, and as the code that builds `GALAXY` — so
  a test checks that the text still builds that exact galaxy, and fails if the two
  have drifted.
- **Give it an `alt`.** It is what a screen reader announces instead of the
  drawing — required by both components, the way it should be on an `<img>`.

> **This app depends on the two packages, and imports resolve to their
> sources**, through the aliases of [`vite.config.ts`](vite.config.ts). A change to
> a library shows up at once in `bun run docs`; there is no package to build first.

## Going online

[`pages.yml`](../../.github/workflows/pages.yml) builds the site and deploys it to
GitHub Pages. It runs in two cases:

- **with each release**, once the packages are on npm, so the site describes the
  version people install;
- **by hand**, to correct a page between two releases: Actions → Pages → "Run
  workflow".

The settings it needs, once, are written at the top of that file. A push to `main`
does not deploy anything; the `check` job of CI still tests and builds the site, so
a broken page never gets that far.

## Two copies of the documentation

Each package still carries its own Markdown — `README.md`, `CONTRIBUTING.md`
and `docs/` — and that is what a reader gets on GitHub and npm, and what
`llms-full.txt` serves (relative links rewritten to GitHub URLs on the way
through). The pages of this site are **not** generated from it: they are TSX
under `src/content/`, written for the site, and they cover much of the same
ground.

| package                                                       | its own Markdown                           | its pages here                     |
| ------------------------------------------------------------- | ------------------------------------------ | ---------------------------------- |
| [`@industrieh/starmap`](../../packages/starmap)               | `README.md`, `CONTRIBUTING.md` and `docs/` | `src/content/starmap/*.tsx`        |
| [`@industrieh/starmap-render`](../../packages/starmap-render) | `README.md`, `CONTRIBUTING.md` and `docs/` | `src/content/starmap-render/*.tsx` |

So the two can disagree, and they have: a change to a guide usually wants the
same change on the matching page. What keeps them honest today is narrower than
a single source — the drawings and the output listings are generated, the
fixture checks itself — and the prose is kept in step by hand.

Still to settle is whether to go further:

- **Render the Markdown** — the site reads each package's `docs/` instead of
  its own TSX. One copy, but the structured components (`PropsTable`,
  `ApiEntry`, live drawings) would need an MDX layer to survive.
- **Generate the API reference from the sources** (TypeDoc or equivalent, over
  the public entries). The packages' JSDoc is already written for it —
  examples included, `{@link}` in place. Richer for the reference, but no
  replacement for the guides.
