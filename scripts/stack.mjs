/**
 * The stack strip. Icons are from Simple Icons (CC0).
 *   node scripts/stack.mjs
 */
import fs from 'node:fs';
import { THEMES, save, svg } from './lib.mjs';

const STACK = {
  typescript: 'TypeScript', react: 'React', nextdotjs: 'Next.js', tailwindcss: 'Tailwind', gsap: 'GSAP', threedotjs: 'three.js', vite: 'Vite',
  nodedotjs: 'Node.js', express: 'Express', supabase: 'Supabase', postgresql: 'PostgreSQL', electron: 'Electron', rust: 'Rust', python: 'Python',
};
const path = (name) => fs.readFileSync(new URL(`./icons/${name}.svg`, import.meta.url), 'utf8').match(/ d="([^"]+)"/)[1];

function stack(t, { w, perRow, pad, gap, th, icon, size }) {
  const names = Object.keys(STACK);
  const tw = (w - pad * 2 - gap * (perRow - 1)) / perRow;
  const rows = Math.ceil(names.length / perRow);
  const h = pad * 2 + rows * th + (rows - 1) * gap;
  const css = `.i{animation:i .5s both cubic-bezier(.2,.7,.2,1)}@keyframes i{from{opacity:0;transform:translateY(-14px)}}@media (prefers-reduced-motion:reduce){.i{animation:none}}`;
  const body = names.map((n, i) => {
    const row = Math.floor(i / perRow), inRow = Math.min(perRow, names.length - row * perRow);
    const x = pad + (i % perRow) * (tw + gap) + ((perRow - inRow) * (tw + gap)) / 2, y = pad + row * (th + gap);
    return `<g class="i" style="animation-delay:${(i * 0.05).toFixed(2)}s"><rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="10" fill="${t.slot}"/>`
      + `<path transform="translate(${x + tw / 2 - icon / 2} ${y + th * 0.4 - icon / 2}) scale(${icon / 24})" fill="${t.block}" d="${path(n)}"/>`
      + `<text x="${x + tw / 2}" y="${y + th * 0.83}" font-size="${size}" fill="${t.text}" text-anchor="middle">${STACK[n]}</text></g>`;
  }).join('\n');
  return svg({ w, h, t, title: `Stack: ${Object.values(STACK).join(', ')}`, css, body });
}

for (const [name, t] of Object.entries(THEMES)) {
  save(`stack-${name}.svg`, stack(t, { w: 1280, perRow: 7, pad: 20, gap: 12, th: 118, icon: 42, size: 21 }));
  save(`stack-${name}-phone.svg`, stack(t, { w: 640, perRow: 4, pad: 16, gap: 12, th: 128, icon: 44, size: 22 }));
}
