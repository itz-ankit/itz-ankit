/**
 * The banner: the name is built from blocks, breaks apart, gets packed into a crate with a face and ships.
 *   node scripts/banner.mjs
 */
import { BLOCK, CELL, RX, THEMES, rect, save, svg } from './lib.mjs';

/** 288 plain blocks plus the 18 of the I, so the crate comes out as a full 34 x 9. */
const GLYPHS = {
  A: '0111110 1111111 1100011 1100011 1111111 1111111 1100011 1100011 1100011',
  N: '1100011 1110011 1111011 1111011 1101111 1101111 1100111 1100011 1100011',
  K: '1100011 1100110 1101100 1111000 1111000 1111000 1101100 1100110 1100011',
  I: '11 11 11 11 11 11 11 11 11',
  T: '111111 111111 001100 001100 001100 001100 001100 001100 001100',
  D: '1111100 1111111 1100011 1100011 1100011 1100011 1100011 1111111 1111100',
  S: '0111111 1111111 1100000 1100000 1111110 0111111 0000011 1111111 1111110',
  ' ': '00 00 00 00 00 00 00 00 00',
};
const ROWS = 9;
const CRATE = 34;

/** One loop, in seconds. The name stands still for more than half of it. */
const LOOP = 15;
const SPREAD = 0.6;
const PHRASES = ['Building things.', 'Breaking things.', 'Shipping things.'];

/** Seeded, so a rebuild gives the same file. */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function cells(lines) {
  const out = [];
  lines.forEach((line, li) => {
    let col = 0;
    for (const ch of line) {
      const g = GLYPHS[ch].split(' ');
      g.forEach((row, r) => [...row].forEach((v, c) => v === '1' && out.push({ c: col + c, r: li * (ROWS + 2) + r, stripe: ch === 'I' })));
      col += g[0].length + 1;
    }
  });
  return out;
}

function banner(t, { w, h, lines, top, phrases, role }) {
  seed = 7;
  const list = cells(lines).sort((a, b) => a.c - b.c || a.r - b.r);
  const cols = Math.max(...list.map((b) => b.c)) + 1;
  const rows = Math.max(...list.map((b) => b.r)) + 1;
  const left = Math.round((w - cols * CELL + (CELL - BLOCK)) / 2);
  const cx = left + Math.round((cols - CRATE) / 2) * CELL;
  const cy = top + Math.floor((rows - ROWS) / 2) * CELL;
  if (list.length !== CRATE * ROWS) throw new Error(`${list.length} blocks don't fill the crate`);

  // The I becomes the crate's two cheeks, 3 x 3 each. The rest fill it around them.
  const cheek = (c, r) => r >= 5 && r <= 7 && ((c >= 7 && c <= 9) || (c >= 24 && c <= 26));
  const spots = Array.from({ length: CRATE * ROWS }, (_, i) => [Math.floor(i / ROWS), i % ROWS]);
  // Lit from above like the hair in the picture, with a ragged edge between the tones.
  for (const b of list) b.tone = Math.max(0, Math.min(3, Math.floor(((b.r % (ROWS + 2)) + rnd() * 2.6 - 2.2) / 2.3)));
  // The lightest blocks go to the top of the crate, so its face is shaded the same way.
  const byRow = spots.filter(([c, r]) => !cheek(c, r)).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  list.filter((b) => !b.stripe).sort((a, b) => a.tone - b.tone || a.c - b.c).forEach((b, i) => { b.spot = byRow[i]; });
  const pink = spots.filter(([c, r]) => cheek(c, r));
  const blocks = list.map(({ c, r, stripe: s, tone: shade, spot }) => {
    const x = left + c * CELL, y = top + r * CELL;
    const [kc, kr] = s ? pink.shift() : spot;
    const px = cx + kc * CELL - x, py = cy + kr * CELL - y;
    const tone = t.tones[shade];
    const a = rnd() * Math.PI * 2;
    const far = 45 + rnd() * 115;
    const bx = Math.cos(a) * far;
    // Pieces stay above the text.
    const by = Math.min(Math.sin(a) * far * 0.9, top + (rows + 1) * CELL - y);
    const spin = (rnd() - 0.5) * 320;
    const delay = (c / cols) * SPREAD * 0.8 + rnd() * SPREAD * 0.2;
    return rect(x, y, s ? t.accent : tone,
      ` class="k" style="--bx:${bx.toFixed(0)}px;--by:${by.toFixed(0)}px;--s:${spin.toFixed(0)}deg;--px:${px}px;--py:${py}px;animation-delay:${delay.toFixed(2)}s"`);
  });

  // The face shows once everything is packed.
  const face = [[11, 2], [12, 2], [11, 3], [12, 3], [11, 4], [12, 4], [21, 2], [22, 2], [21, 3], [22, 3], [21, 4], [22, 4],
    [13, 5], [16, 5], [17, 5], [20, 5], [14, 6], [15, 6], [18, 6], [19, 6]]
    .map(([c, r]) => `<rect x="${cx + c * CELL - 1}" y="${cy + r * CELL - 1}" width="${CELL}" height="${CELL}" fill="${t.ink}"/>`).join('');

  const css = `
.fc{opacity:0;animation:fc ${LOOP}s infinite steps(1)}@keyframes fc{0%{opacity:0}84.5%{opacity:1}95%{opacity:0}}
.k{transform-box:fill-box;transform-origin:center;animation:k ${LOOP}s both infinite}
.ship{animation:ship ${LOOP}s infinite}
@keyframes k{
0%{transform:translate(0,-${top + 60}px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.5,1)}
1%{opacity:1}
6%{transform:translate(0,0);animation-timing-function:cubic-bezier(.2,.6,.4,1)}
7.4%{transform:translate(0,-5px);animation-timing-function:cubic-bezier(.6,0,.8,.4)}
8.6%,62%{transform:translate(0,0);animation-timing-function:cubic-bezier(.05,.8,.2,1)}
72%{transform:translate(var(--bx),var(--by)) rotate(var(--s));animation-timing-function:cubic-bezier(.7,0,.2,1)}
80%,95.4%{transform:translate(var(--px),var(--py));opacity:1}
95.5%,100%{transform:translate(0,-${top + 60}px);opacity:0}}
@keyframes ship{
0%,86%{transform:translateX(0);animation-timing-function:cubic-bezier(.4,0,.6,1)}
88.5%{transform:translateX(-26px);animation-timing-function:cubic-bezier(.7,0,.9,.5)}
94.5%,99.9%{transform:translateX(${w}px)}
100%{transform:translateX(0)}}
.p{fill:${t.dim};animation:p0 ${LOOP}s infinite}.p1{animation-name:p1}.p2{animation-name:p2}
@keyframes p0{0%,61%{fill:${t.text}}63%,98%{fill:${t.dim}}100%{fill:${t.text}}}
@keyframes p1{0%,61%{fill:${t.dim}}63%,77%{fill:${t.accent}}79%,100%{fill:${t.dim}}}
@keyframes p2{0%,77%{fill:${t.dim}}79%,97%{fill:${t.text}}99%,100%{fill:${t.dim}}}
@media (prefers-reduced-motion:reduce){.k,.ship,.p,.fc{animation:none}.p{fill:${t.text}}}`;

  const ox = left % CELL, oy = top % CELL;
  const body = `
<defs>
<pattern id="g" x="${ox}" y="${oy}" width="${CELL}" height="${CELL}" patternUnits="userSpaceOnUse"><rect width="${BLOCK}" height="${BLOCK}" rx="${RX}" fill="${t.slot}"/></pattern>
<linearGradient id="f" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="${((top + rows * CELL) / h).toFixed(2)}" stop-color="#fff"/><stop offset="${((top + (rows + 3) * CELL) / h).toFixed(2)}" stop-color="#000"/></linearGradient>
<mask id="m"><rect width="${w}" height="${h}" fill="url(#f)"/></mask>
</defs>
<rect width="${w}" height="${h}" fill="url(#g)" mask="url(#m)"/>
<g class="ship">${blocks.join('')}<g class="fc">${face}</g></g>
${PHRASES.map((p, i) => `<text class="b p p${i}" x="${phrases.x[i] ?? left}" y="${phrases.y[i]}" font-size="${phrases.size}">${p}</text>`).join('\n')}
<text x="${role.x}" y="${role.y}" font-size="${role.size}" fill="${t.dim}" text-anchor="${role.anchor}">SDE at Forge IT Systems</text>`;
  return svg({ w, h, t, title: 'Ankit Das. Building things. Breaking things. Shipping things.', css, body });
}

for (const [name, t] of Object.entries(THEMES)) {
  save(`banner-${name}.svg`, banner(t, {
    w: 1280, h: 400, lines: ['ANKIT DAS'], top: 92,
    phrases: { size: 42, x: [101, 359, 632], y: [343, 343, 343] },
    role: { x: 1178, y: 343, size: 22, anchor: 'end' },
  }));
  save(`banner-${name}-phone.svg`, banner(t, {
    w: 640, h: 720, lines: ['ANKIT', 'DAS'], top: 72,
    phrases: { size: 58, x: [24, 24, 24], y: [536, 590, 644] },
    role: { x: 24, y: 690, size: 26, anchor: 'start' },
  }));
}
