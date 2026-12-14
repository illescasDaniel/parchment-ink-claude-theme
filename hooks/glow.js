// glow.js: builds the backdrop scene, soft out-of-focus glows of color drifting over the parchment, in the theme's
// own colors (honey, tan, a little terracotta and a faint teal from the accent). Each glow is an ellipse filled with
// a radial gradient that fades to nothing, so the edges melt without a blur filter and it stays cheap to animate.
// The top of the page fades to exactly surface-1, the color the app paints the chat header with, so there is no seam.

const W = 1600
const H = 1000

// Colors per mode: [light, dark]. The base is surface-1.
const COLORS = {
  base: ['#f8f2e2', '#161514'],
  honey: ['#ecc777', '#5c3d17'],
  tan: ['#d6b688', '#3a2b1b'],
  clay: ['#e6a47a', '#4a2418'],
  teal: ['#a9d0c6', '#0f3b39'],
  light: ['#fffbf2', '#2b2720'],
}

// Each glow: its color, center, radii, how strong, and its slow loop (seconds; a negative delay starts mid-loop).
const GLOWS = [
  { c: 'honey', x: 1180, y: 860, rx: 720, ry: 520, o: 0.85, path: 'a', dur: 83, delay: -20 },
  { c: 'tan', x: 260, y: 780, rx: 640, ry: 480, o: 0.7, path: 'b', dur: 101, delay: -55 },
  { c: 'teal', x: 300, y: 260, rx: 620, ry: 420, o: 0.55, path: 'c', dur: 117, delay: -8 },
  { c: 'clay', x: 1420, y: 360, rx: 520, ry: 420, o: 0.45, path: 'b', dur: 93, delay: -71 },
  { c: 'light', x: 820, y: 480, rx: 620, ry: 440, o: 0.9, path: 'a', dur: 127, delay: -40 },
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

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<defs>
${grads}
<linearGradient id="g-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="c-base" stop-opacity="1"/><stop offset="0.2" class="c-base" stop-opacity="0"/></linearGradient>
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
<rect class="bg" width="${W}" height="${H}"/>
${glows}
<rect width="${W}" height="${H}" fill="url(#g-top)"/>
${wash ? `<rect class="wash" width="${W}" height="${H}"/>` : ''}
</svg>`
}
