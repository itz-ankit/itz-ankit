/**
 * The stack wall. Icons are from Simple Icons (CC0).
 *   node scripts/stack.mjs
 */
import fs from 'node:fs';
import { THEMES, save, svg } from './lib.mjs';

const GROUPS = {
  Languages: { typescript: 'TypeScript', javascript: 'JavaScript', python: 'Python', rust: 'Rust', cplusplus: 'C++', c: 'C', openjdk: 'Java' },
  Web: { react: 'React', nextdotjs: 'Next.js', tailwindcss: 'Tailwind', vite: 'Vite', gsap: 'GSAP', framer: 'Motion', threedotjs: 'three.js' },
  'Apps and AI': { 'react#native': 'React Native', electron: 'Electron', firebase: 'Firebase', claude: 'Claude', openai: 'OpenAI', googlegemini: 'Gemini', modelcontextprotocol: 'MCP' },
  Backend: { nodedotjs: 'Node.js', express: 'Express', fastify: 'Fastify', postgresql: 'PostgreSQL', supabase: 'Supabase', prisma: 'Prisma', redis: 'Redis' },
  'Design and ship': { figma: 'Figma', canva: 'Canva', docker: 'Docker', git: 'Git', githubactions: 'Actions', vercel: 'Vercel', netlify: 'Netlify' },
};
const path = (name) => fs.readFileSync(new URL(`./icons/${name.split('#')[0]}.svg`, import.meta.url), 'utf8').match(/ d="([^"]+)"/)[1];

function stack(t, { w, perRow, pad, gap, th, icon, size, side, label }) {
  const tw = (w - pad * 2 - side - gap * (perRow - 1)) / perRow;
  let y = pad, n = 0;
  const body = Object.entries(GROUPS).map(([group, items]) => {
    const names = Object.keys(items), rows = Math.ceil(names.length / perRow);
    let out = '';
    if (side) out += `<text class="b" x="${pad + 8}" y="${y + th / 2 + label / 3}" font-size="${label}" fill="${t.text}">${group}</text>`;
    else { out += `<text class="b" x="${pad}" y="${y + label}" font-size="${label}" fill="${t.text}">${group}</text>`; y += label + 18; }
    names.forEach((name, i) => {
      const x = pad + side + (i % perRow) * (tw + gap), ty = y + Math.floor(i / perRow) * (th + gap);
      out += `<g class="i" style="animation-delay:${(n++ * 0.025).toFixed(2)}s"><rect x="${x.toFixed(1)}" y="${ty}" width="${tw.toFixed(1)}" height="${th}" rx="3" fill="${t.slot}"/>`
        + `<path transform="translate(${(x + tw / 2 - icon / 2).toFixed(1)} ${(ty + th * 0.38 - icon / 2).toFixed(1)}) scale(${(icon / 24).toFixed(3)})" fill="${name === 'rust' ? t.accent : t.block}" d="${path(name)}"/>`
        + `<text x="${(x + tw / 2).toFixed(1)}" y="${(ty + th * 0.84).toFixed(1)}" font-size="${size}" fill="${t.text}" text-anchor="middle">${items[name]}</text></g>`;
    });
    y += rows * (th + gap) + (side ? 0 : 20);
    return out;
  }).join('\n');
  const css = '.i{animation:i .5s both cubic-bezier(.2,.7,.2,1)}@keyframes i{from{opacity:0;transform:translateY(-14px)}}@media (prefers-reduced-motion:reduce){.i{animation:none}}';
  return svg({ w, h: Math.round(y - gap - (side ? 0 : 20) + pad), t, title: `Stack. ${Object.entries(GROUPS).map(([g, i]) => `${g}: ${Object.values(i).join(', ')}`).join('. ')}`, css, body });
}

for (const [name, t] of Object.entries(THEMES)) {
  save(`stack-${name}.svg`, stack(t, { w: 1280, perRow: 7, pad: 20, gap: 10, th: 100, icon: 36, size: 19, side: 190, label: 30 }));
  save(`stack-${name}-phone.svg`, stack(t, { w: 640, perRow: 4, pad: 18, gap: 10, th: 98, icon: 36, size: 21, side: 0, label: 38 }));
}
