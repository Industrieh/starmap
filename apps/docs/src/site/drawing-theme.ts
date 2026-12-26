import type { ThemeInput } from '@industrieh/starmap-render'

/**
 * The drawings of the home page, in the colors of the site. A theme takes any
 * CSS color, so a variable too: the same string then follows the light and the
 * dark theme, with nothing to draw again.
 *
 * Only the home page uses it. The pages of `starmap-render` show the theme that
 * comes with the package.
 */
export const SITE_THEME: ThemeInput = {
  background: 'transparent',
  backdropStar: 'var(--ih-muted)',
  label: 'var(--ih-muted)',
  font: 'inherit',
  orbit: 'var(--ih-button-line)',
  gateOrbit: 'var(--ih-button-line)',
  lane: 'var(--ih-control)',
  highlight: 'var(--ih-accent)',
  gate: 'var(--ih-ink)',
  habitable: 'var(--ih-ink)',
  field: 'var(--ih-control)',
  rock: 'var(--ih-control)',
  factions: { default: 'var(--ih-control)', consortium: 'var(--ih-control)' },
}
