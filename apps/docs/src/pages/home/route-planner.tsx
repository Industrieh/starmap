import { findRoute, indexNetwork, indexSystems } from '@industrieh/starmap'
import { renderGalaxy } from '@industrieh/starmap-render'
import { Box, Figure, Select, Tag } from '@industrieh/ui-react'
import { type JSX, type MouseEvent, useMemo, useState } from 'react'

import { heroGalaxy, longestRoute } from '../../../../../scripts/hero-galaxy'
import { Drawing } from '../../site/drawing'
import { SITE_THEME } from '../../site/drawing-theme'

const network = indexNetwork(heroGalaxy)
const systems = indexSystems(heroGalaxy)

const CHOICES = heroGalaxy.systems
  .map(({ id, name }) => ({ value: id, label: name }))
  .toSorted((a, b) => a.label.localeCompare(b.label, 'en'))

/** The longest one there is: the most to look at. */
const START = longestRoute() ?? []

/** `findRoute()` at work: choose two systems, and see the way between them. */
export function RoutePlanner(): JSX.Element {
  const [from, setFrom] = useState<string | null>(START.at(0) ?? null)
  const [to, setTo] = useState<string | null>(START.at(-1) ?? null)

  const route = useMemo(() => (from && to ? findRoute(network, from, to) : null), [from, to])
  const svg = useMemo(
    () =>
      renderGalaxy(heroGalaxy, {
        theme: SITE_THEME,
        highlight: route?.systemIds ?? [from, to].filter((id) => id !== null),
        idPrefix: 'home-map',
        margin: 0.07,
        backdrop: 0,
      }),
    [route, from, to],
  )

  // Every object of a drawing carries its id: that is all a click needs.
  const goTo = (event: MouseEvent) => {
    const system = (event.target as Element).closest('[data-kind="system"]')
    const id = system?.getAttribute('data-id')
    if (id) setTo(id)
  }

  const names = [from, to].map((id) => (id && systems.get(id)?.name) || '…')
  return (
    <Box screen title="Plan a route" aside={<Tag>{heroGalaxy.meta.systemCount} systems</Tag>}>
      <div className="grid grid-cols-2 gap-3 px-4 pb-4">
        {/* A list this long asks for a Combobox. The one of Industrieh UI 0.1.0-beta.3 closes as soon
            as it opens, when the chosen row is further down than what the list shows. */}
        <Select label="From" options={CHOICES} value={from} onChange={setFrom} />
        <Select label="To" options={CHOICES} value={to} onChange={setTo} />
      </div>
      <div aria-live="polite">
        {route ? (
          <Figure
            value={route.jumps}
            label={`${route.jumps === 1 ? 'jump' : 'jumps'} from ${names[0]} to ${names[1]}`}
            trend={`${Math.round(route.distance).toLocaleString('en-GB')} units`}
            trendTone="muted"
          />
        ) : (
          <Figure
            value="–"
            label={
              from && to
                ? `No lane leads from ${names[0]} to ${names[1]}`
                : 'Choose where the route starts and ends'
            }
            // Always a second line, or the map would jump.
            trend="Choose another system above, or on the map"
            trendTone="muted"
          />
        )}
      </div>
      {/* The mouse has a shortcut here. The two fields above do the same with the keyboard. */}
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div onClick={goTo} className="mt-auto [&_[data-kind=system]]:cursor-pointer">
        <Drawing
          svg={svg}
          alt={`A map of ${heroGalaxy.systems.length} star systems, with the way from ${names[0]} to ${names[1]} highlighted.`}
        />
      </div>
    </Box>
  )
}
