import type { EngineInterface, Register, ThemeSetArgs, Timer } from 'claude-code'

import { makeColors } from './make-colors.js'

// Parchment & Ink: Flexoki-inspired. Warm yellowed paper with near-black text by day;
// true-ish black with a faint warm tint and soft white text by night.
const { theme, problems } = makeColors({
  label: 'Parchment & Ink',
  roles: { accent: '#1f7a78', danger: '#b02f2a', success: '#5b7a10', warning: '#a87a05', pro: '#6a4aa8' },
  light: {
    roles: { accent: '#17696a', danger: '#a82a25', success: '#4f6d0c', warning: '#7f5a08', pro: '#5c3f99' },
    gray: {
      anchors: {
        'surface-0': '#f4ecd8',
        'surface-1': '#f8f2e2',
        'surface-2': '#fcf8ec',
        'text-primary': '#15120d',
        'text-secondary': '#3d3628',
        'text-muted': '#5e5442',
      },
    },
    git: { added: '#3f6812', removed: '#962420', modified: '#7f5a04', merged: '#52368f', closed: '#962420', conflicting: '#a0430c', draft: '#5a5140' },
  },
  dark: {
    roles: { accent: '#4fc1bd', danger: '#f0716a', success: '#b0d65a', warning: '#e6b43c', pro: '#b79af0' },
    gray: {
      anchors: {
        'surface-0': '#0d0c0b',
        'surface-1': '#161514',
        'surface-2': '#1e1d1b',
        'surface-3': '#252422',
        'text-primary': '#f7f4ec',
        'text-secondary': '#d3cec0',
        'text-muted': '#a8a294',
      },
    },
    git: { added: '#abd152', removed: '#f78a84', modified: '#eebd48', merged: '#c4acf5', closed: '#f78a84', conflicting: '#f59b62', draft: '#a09a8c' },
  },
})
// Living parchment: a flat page in exactly the surface-1 color (the one the app paints the chat header with, so
// there is no seam) with faint drifting dust motes. Pure vector, so the engine accepts it; colors follow the app's mode.
// When a turn fails, the backdrop washes warm orange for three seconds, fading in and out, then settles back.
type Moment = 'calm' | 'error'

const SCENE_NAME: Record<Moment, string> = { calm: 'parchment', error: 'parchment-error' }
// How long a moment lasts before the scene settles back to calm.
const ERROR_MS = 3000

// FOR PEOPLE SENSITIVE TO FLASHING LIGHT: the wash is one slow fade in and out, played once.
function makeScene(moment: Moment): string {
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647

    return seed / 2147483647
  }
  const motes = Array.from({ length: 26 }, () => {
    const x = Math.round(rand() * 1600)
    const y = Math.round(500 + rand() * 500)
    const r = (1 + rand() * 2.2).toFixed(1)
    const dur = Math.round(38 + rand() * 40)
    const delay = -Math.round(rand() * dur)
    const dx = Math.round(-40 + rand() * 80)

    return `<circle class="m" cx="${x}" cy="${y}" r="${r}" style="--dx:${dx}px;animation-duration:${dur}s;animation-delay:${delay}s"/>`
  }).join('')
  const wash = moment === 'error' ? '<rect class="wash" width="1600" height="1000"/>' : ''

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.bg{fill:#f8f2e2}
.m{fill:#b59a5c;opacity:0;animation:rise linear infinite}
.wash{fill:#e8923c;opacity:0;animation:wash 3s ease-in-out both}
@keyframes rise{0%{opacity:0;transform:translate(0px,0px)}15%{opacity:0.2}85%{opacity:0.17}100%{opacity:0;transform:translate(var(--dx),-520px)}}
@keyframes wash{0%{opacity:0}50%{opacity:0.3}100%{opacity:0}}
@media (prefers-color-scheme: dark){
.bg{fill:#161514}
.m{fill:#d9bd7a}
.wash{fill:#c8641e;opacity:0}
}
@media (prefers-reduced-motion: reduce){.wash{animation:none;opacity:0}}
</style>
<rect class="bg" width="1600" height="1000"/>
${motes}
${wash}
</svg>`
}

const SCENES: Record<string, string> = Object.fromEntries(
  (Object.keys(SCENE_NAME) as Moment[]).map(moment => [SCENE_NAME[moment], makeScene(moment)]),
)

const look = (moment: Moment): ThemeSetArgs => ({ colors: theme, backdrop: { scene: SCENE_NAME[moment], glass: false } })

// The timer that settles the scene back to calm; a newer moment replaces it.
let settle: Timer | undefined

/** Shows a moment, and settles back to calm after it. */
async function show($: EngineInterface, moment: Moment): Promise<void> {
  settle?.cancel()
  try {
    await $.theme.set(look(moment))
  } catch {
    return
  }

  if (moment === 'error') {
    settle = $.clock.after(ERROR_MS, () => {
      void show($, 'calm')
    })
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(look('calm'))

    // At session start the desktop or phone may not have attached yet; the theme still stands (it has a requestId)
    // and draws once one does, so only a theme that won't stand at all is worth a status line.
    if (!set.isDrawn && set.requestId === undefined) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.reason === 'error' || e.reason === 'refusal') {
      void show($, 'error')
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const source = SCENES[e.props.scene]

    if (source === undefined || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={source} alt="Slowly drifting parchment" />
  })
}
