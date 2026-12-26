import { renderSystem, type ThemeInput } from '@industrieh/starmap-render'
import { Box, Button, Dial, Segmented } from '@industrieh/ui-react'
import { type JSX, useEffect, useMemo, useState } from 'react'

import { Drawing } from '@/components/docs/render-preview'
import { SOL } from '@/content/starmap-render/fixture'
import { SITE_THEME } from '@/site/drawing-theme'

/** Seconds, on the dial. */
const LAST = 60

/** The same system, three looks: none of them is in the model. */
const THEMES: Record<string, { label: string; theme?: ThemeInput }> = {
  site: { label: 'This site', theme: SITE_THEME },
  default: { label: 'Default' },
  blueprint: {
    label: 'Blueprint',
    theme: {
      background: '#0b1f4b',
      orbit: '#3f63b5',
      gateOrbit: '#3f63b5',
      field: '#3f63b5',
      rock: '#7f9ce0',
      label: '#dbe6ff',
      habitable: '#ffffff',
      gate: '#ffffff',
      stars: { G: '#ffffff' },
      planets: { rocky: '#7f9ce0', terran: '#dbe6ff' },
      stations: { trade: '#ffffff' },
      routes: { docking: { stroke: '#dbe6ff', dash: '3 4', width: 0.8 } },
    },
  },
}

/** `renderSystem()` at work: turn the time, change the look, or let it run. */
export function Orbits(): JSX.Element {
  const [look, setLook] = useState('site')
  const [t, setT] = useState(14)
  const [playing, setPlaying] = useState(false)
  const theme = THEMES[look]?.theme

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let frame = requestAnimationFrame(function draw(now) {
      const passed = (now - last) / 1000
      last = now
      setT((before) => Math.min(LAST, before + passed))
      frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])

  // It stops at the end of the dial. "Play" then starts again from zero.
  if (playing && t >= LAST) setPlaying(false)

  const svg = useMemo(
    () =>
      renderSystem(SOL, { t, theme, idPrefix: 'home-system', backdrop: look === 'site' ? 0 : 140 }),
    [t, theme, look],
  )

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <Box
        flush
        title="Sol"
        level={3}
        aside={
          <Segmented
            label="Theme of the drawing"
            variant="plain"
            value={look}
            onChange={setLook}
            options={Object.entries(THEMES).map(([value, { label }]) => ({ value, label }))}
          />
        }
        footer={
          <code className="font-mono text-sm text-muted">
            renderSystem(sol, {'{'} t: {Math.round(t)}
            {theme && `, theme: ${look}`} {'}'})
          </code>
        }
      >
        <Drawing
          svg={svg}
          alt={`The Sol system at ${Math.round(t)} seconds: two planets, a station, a gate, a belt and a cluster of asteroids.`}
          className="max-h-[520px]"
        />
      </Box>
      <Box title="Moment" level={3}>
        <div className="flex h-full flex-col justify-center gap-5">
          <Dial
            label="Time"
            unit="seconds"
            max={LAST}
            value={Math.round(t)}
            onChange={(value) => {
              setPlaying(false)
              setT(value)
            }}
          />
          <Button
            icon={playing ? 'pause' : undefined}
            className="self-center"
            onClick={() => {
              if (!playing && t >= LAST) setT(0)
              setPlaying(!playing)
            }}
          >
            {playing ? 'Pause' : 'Play'}
          </Button>
        </div>
      </Box>
    </div>
  )
}
