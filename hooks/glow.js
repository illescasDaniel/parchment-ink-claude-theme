// glow.js: builds the backdrop scene, soft out-of-focus glows of color drifting over the parchment, in the theme's
// own colors (white and a very light peach, high on the page and in the corners). Each glow is an ellipse filled with
// a radial gradient that fades to nothing, so the edges melt without a blur filter and it stays cheap to animate.
// The app paints its header and the strip under the message box in flat surface-1, so the scene is exactly that color
// in a band at the top and the bottom, measured in screen pixels (not stretched with the picture), and the glows fade
// in beyond them. Without those bands the glows stop at a hard edge where the app's flat strips begin.

const W = 1600
const H = 1000
// Flat bands at the top and bottom (screen px), wider than the app's header and footer, and the fade beyond each.
const FLAT = 130
const FADE = 220

// Colors per mode: [light, dark]. The base is surface-1.
const COLORS = {
  base: ['#f8f2e2', '#161514'],
  white: ['#fffdf8', '#24221f'],
  peach: ['#f9dfc6', '#33241a'],
}

// Each glow: its color, center, radii, how strong, and its slow loop (seconds; a negative delay starts mid-loop).
// They sit high on the page and in the corners, leaving the middle, where the words are, calm.
const GLOWS = [
  { c: 'peach', x: 1430, y: 220, rx: 640, ry: 440, o: 0.75, path: 'a', dur: 89, delay: -20 },
  { c: 'peach', x: 150, y: 250, rx: 560, ry: 420, o: 0.55, path: 'c', dur: 113, delay: -60 },
  { c: 'white', x: 780, y: 290, rx: 720, ry: 400, o: 0.95, path: 'b', dur: 127, delay: -35 },
  { c: 'white', x: 1500, y: 930, rx: 560, ry: 400, o: 0.85, path: 'b', dur: 101, delay: -8 },
  { c: 'peach', x: 110, y: 950, rx: 520, ry: 380, o: 0.45, path: 'a', dur: 97, delay: -74 },
]

/** The scene's SVG. `wash` adds the one slow warm fade shown when a turn fails. */
export function makeGlow(wash) {
  const grads = Object.keys(COLORS)
    .filter(k => k !== 'base')
    .map(
      k =>
        `<radialGradient id="g-${k}"><stop offset="0" class="c-${k}" stop-opacity="1"/><stop offset="0.35" class="c-${k}" stop-opacity="0.62"/><stop offset="0.65" class="c-${k}" stop-opacity="0.2"/><stop offset="1" class="c-${k}" stop-opacity="0"/></radialGradient>`,
    )
    .join('')
  const glows = GLOWS.map(
    g =>
      `<ellipse class="glow p-${g.path}" cx="${g.x}" cy="${g.y}" rx="${g.rx}" ry="${g.ry}" fill="url(#g-${g.c})" opacity="${g.o}" style="animation-duration:${g.dur}s;animation-delay:${g.delay}s"/>`,
  ).join('')
  const css = mode =>
    Object.entries(COLORS)
      .filter(([k]) => k !== 'base')
      .map(([k, v]) => `.c-${k}{stop-color:${v[mode]}}`)
      .join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<defs>
${grads}
<linearGradient id="g-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="c-base" stop-opacity="1"/><stop offset="0.25" class="c-base" stop-opacity="0.85"/><stop offset="0.5" class="c-base" stop-opacity="0.5"/><stop offset="0.75" class="c-base" stop-opacity="0.15"/><stop offset="1" class="c-base" stop-opacity="0"/></linearGradient>
<linearGradient id="g-bot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" class="c-base" stop-opacity="1"/><stop offset="0.25" class="c-base" stop-opacity="0.85"/><stop offset="0.5" class="c-base" stop-opacity="0.5"/><stop offset="0.75" class="c-base" stop-opacity="0.15"/><stop offset="1" class="c-base" stop-opacity="0"/></linearGradient>
</defs>
<style>
.bg{fill:${COLORS.base[0]}}
.c-base{stop-color:${COLORS.base[0]}}
${css(0)}
.glow{transform-box:fill-box;transform-origin:center;animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate}
.p-a{animation-name:pa}
.p-b{animation-name:pb}
.p-c{animation-name:pc}
.wash{fill:#e8923c;opacity:0;animation:wash 3s ease-in-out both}
@keyframes pa{0%{transform:translate(0px,0px) scale(1)}50%{transform:translate(-180px,-90px) scale(1.12)}100%{transform:translate(120px,-140px) scale(0.92)}}
@keyframes pb{0%{transform:translate(0px,0px) scale(1)}50%{transform:translate(160px,-110px) scale(0.9)}100%{transform:translate(-90px,70px) scale(1.1)}}
@keyframes pc{0%{transform:translate(0px,0px) scale(1)}50%{transform:translate(140px,120px) scale(1.15)}100%{transform:translate(-110px,60px) scale(0.95)}}
@keyframes wash{0%{opacity:0}50%{opacity:0.3}100%{opacity:0}}
@media (prefers-color-scheme: dark){
.bg{fill:${COLORS.base[1]}}
.c-base{stop-color:${COLORS.base[1]}}
${css(1)}
.wash{fill:#c8641e;opacity:0}
}
@media (prefers-reduced-motion: reduce){.wash{animation:none;opacity:0}}
</style>
<rect class="bg" width="100%" height="100%"/>
<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${glows}</svg>
<rect class="bg" width="100%" height="${FLAT}"/>
<rect y="${FLAT}" width="100%" height="${FADE}" fill="url(#g-top)"/>
<svg y="100%" width="100%" height="1" overflow="visible"><rect class="bg" y="-${FLAT}" width="100%" height="${FLAT + 1}"/><rect y="-${FLAT + FADE}" width="100%" height="${FADE}" fill="url(#g-bot)"/></svg>
${wash ? '<rect class="wash" width="100%" height="100%"/>' : ''}
</svg>`
}
