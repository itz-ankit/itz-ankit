/**
 * Project posters. The covers in assets/work are shown whole, never cropped.
 *   node scripts/work.mjs
 */
import fs from 'node:fs';
import { CELL, THEMES, grid, rect, save, svg } from './lib.mjs';

const WORK = [
  {
    file: 'moltzip', title: 'MoltZip', tags: ['Rust', 'egui', 'Open source'],
    text: 'Unpacks big archives on a nearly full disk. The archive shrinks as the files come out, and a power cut loses nothing.',
    icon: ['###...###', '...###...', '###...###', '...###...', '###...###', '...###...', '..#####..', '..##.##..', '..#####..'],
  },
  {
    file: 'zing-soda', title: 'Zing! Soda', tags: ['TypeScript', 'three.js', 'Motion'],
    text: 'A product carousel full of 3D cans and fruit, baked to images so the page ships no 3D code at all.',
    icon: ['.....###.', '....###..', '...###...', '..######.', '....###..', '...###...', '..###....', '..##.....', '..#......'],
  },
  {
    file: 'kafka', title: 'Kafka', tags: ['Electron', 'React', 'Gemini'],
    text: 'A desktop companion you talk to. It opens apps, finds files, drafts emails and answers out loud.',
    icon: ['...###...', '...###...', '...###...', '.#.###.#.', '.#.###.#.', '.#.....#.', '..#####..', '....#....', '..#####..'],
  },
  {
    file: 'judith', title: 'Judith Johnson', tags: ['Brand kit', 'Editorial', 'Print'],
    text: 'A full identity for a consciousness mentor: palette, type, icons and voice, carried through to printed guides.',
    icon: ['#########', '#.......#', '#.#####.#', '#.#...#.#', '#.#.#.#.#', '#.#.###.#', '#.#.....#', '#.#######', '#........'],
  },
];

function wrap(text, max) {
  const lines = [''];
  for (const word of text.split(' ')) {
    if ((lines.at(-1) + ' ' + word).trim().length > max) lines.push(word);
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
  }
  return lines;
}

function poster(t, p, i, phone) {
  const cover = fs.readFileSync(new URL(`../assets/work/${p.file}.webp`, import.meta.url)).toString('base64');
  const w = phone ? 640 : 1280, pad = 20;
  const cw = phone ? w - pad * 2 : 656, ch = cw * 0.625;
  const right = !phone && i % 2 === 1;
  const cx = right ? w - pad - cw : pad;
  const tx = phone ? pad + 6 : right ? 52 : cw + pad + 46;
  const s = phone ? { title: 46, text: 26, max: 43, tag: 22 } : { title: 54, text: 24, max: 40, tag: 20 };
  const lines = wrap(p.text, s.max);
  const ty = phone ? ch + pad + 74 : ch + pad - 96 - lines.length * s.text * 1.42;
  const tagY = ty + 30 + lines.length * s.text * 1.42 + (phone ? 12 : 16);
  const h = Math.round(phone ? tagY + s.tag * 2 + 26 : ch + pad * 2);

  // The project's mark, in the same blocks as everything else.
  const k = 0.72, size = 9 * CELL * k;
  const mx = phone ? w - pad - size : right ? 52 : tx, my = phone ? ch + pad + 24 : pad + 18;
  const mark = p.icon.flatMap((row, r) => [...row].map((v, c) => (v === '#' ? `<g class="m" style="animation-delay:${(0.2 + c * 0.05 + (8 - r) * 0.03).toFixed(2)}s">${rect(c * CELL, r * CELL, t.accent)}</g>` : ''))).join('');
  const ms = phone ? 0.44 : k;

  let x = tx;
  const tags = p.tags.map((tag) => {
    const tw = Math.round(tag.length * s.tag * 0.56 + s.tag * 1.5);
    const out = `<rect x="${x}" y="${tagY.toFixed(1)}" width="${tw}" height="${s.tag * 1.9}" rx="8" fill="${t.slot}"/><text x="${x + tw / 2}" y="${(tagY + s.tag * 1.28).toFixed(1)}" font-size="${s.tag}" fill="${t.text}" text-anchor="middle">${tag}</text>`;
    x += tw + 10;
    return out;
  }).join('');
  const css = `.m{animation:m .6s both cubic-bezier(.2,.9,.3,1)}@keyframes m{from{opacity:0;transform:translateY(-60px)}}@media (prefers-reduced-motion:reduce){.m{animation:none}}`;
  const gx = right ? 0 : cw + pad * 2 - 6;
  const body = `<defs>${grid('g', mx % CELL, my % CELL, t.slot)}
<linearGradient id="f" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#000"/></linearGradient><mask id="k"><rect width="${w}" height="${h}" fill="url(#f)"/></mask>
<clipPath id="v"><rect x="${cx}" y="${pad}" width="${cw}" height="${ch}" rx="10"/></clipPath></defs>
${phone ? '' : `<rect x="${gx}" width="${w - cw - pad * 2 + 6}" height="${h}" fill="url(#g)" mask="url(#k)" opacity=".7"/>`}
<image x="${cx}" y="${pad}" width="${cw}" height="${ch}" clip-path="url(#v)" href="data:image/webp;base64,${cover}"/>
<g transform="translate(${phone ? w - pad - 9 * CELL * ms : mx} ${my}) scale(${ms})">${mark}</g>
<text class="b" x="${tx - 2}" y="${ty.toFixed(1)}" font-size="${s.title}" letter-spacing="-1.500" fill="${t.text}">${p.title}</text>
${lines.map((l, n) => `<text x="${tx}" y="${(ty + 22 + (n + 1) * s.text * 1.42 - 6).toFixed(1)}" font-size="${s.text}" fill="${t.dim}">${l}</text>`).join('')}
${tags}`;
  return svg({ w, h, t, title: `${p.title}. ${p.text}`, css, body });
}

for (const [name, t] of Object.entries(THEMES)) {
  WORK.forEach((p, i) => {
    save(`work-${p.file}-${name}.svg`, poster(t, p, i, false));
    save(`work-${p.file}-${name}-phone.svg`, poster(t, p, i, true));
  });
}
