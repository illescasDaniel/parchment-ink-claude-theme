import type { Register, ThemeSetArgs } from 'claude-code'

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

// Living parchment: the page color with a slow warm glow and a few drifting dust motes.
// Pure vector, so the engine accepts it; the base colors follow the app's mode.
function makeScene(): string {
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

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.bg{fill:#f4ecd8}
.g1{fill:#fbf3da;opacity:0.7;animation:breathe 26s ease-in-out infinite}
.g2{fill:#e9dcb8;opacity:0.45;animation:breathe 34s ease-in-out infinite reverse}
.m{fill:#b59a5c;opacity:0;animation:rise linear infinite}
@keyframes breathe{0%,100%{transform:translate(0px,0px) scale(1)}50%{transform:translate(40px,-24px) scale(1.08)}}
@keyframes rise{0%{opacity:0;transform:translate(0px,0px)}15%{opacity:0.35}85%{opacity:0.3}100%{opacity:0;transform:translate(var(--dx),-520px)}}
@media (prefers-color-scheme: dark){
.bg{fill:#0d0c0b}
.g1{fill:#2a2316;opacity:0.55}
.g2{fill:#1a1710;opacity:0.5}
.m{fill:#d9bd7a}
}
</style>
<defs>
<radialGradient id="a"><stop offset="0" stop-color="#ffffff" stop-opacity="1"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<mask id="ma"><ellipse cx="420" cy="260" rx="620" ry="420" fill="url(#a)"/></mask>
<mask id="mb"><ellipse cx="1200" cy="760" rx="680" ry="460" fill="url(#a)"/></mask>
</defs>
<rect class="bg" width="1600" height="1000"/>
<g mask="url(#ma)"><rect class="g1" width="1600" height="1000"/></g>
<g mask="url(#mb)"><rect class="g2" width="1600" height="1000"/></g>
${motes}
</svg>`
}

const SCENE = makeScene()

const LOOK: ThemeSetArgs = { colors: theme, backdrop: { scene: 'parchment', glass: false } }

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.scene !== 'parchment' || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Slowly drifting parchment glow" />
  })
}
