/**
 * Six small scenes for what I'm into right now, all made of the same blocks.
 *   node scripts/now.mjs
 */
import { BLOCK, CELL, RX, THEMES, grid, rect, save, svg } from './lib.mjs';

/** Scenes are drawn on 21 x 9 cells. */
const W = 21 * CELL, H = 9 * CELL;
const at = (c, r, fill, extra) => rect(c * CELL, r * CELL, fill, extra);
const box = (c, r, w, h, fill, extra = '') =>
  `<rect x="${c * CELL}" y="${r * CELL}" width="${w * CELL - (CELL - BLOCK)}" height="${h * CELL - (CELL - BLOCK)}" rx="${RX + 1}" fill="${fill}"${extra}/>`;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

/** One hub hands blocks to four workers and gets them back. */
function agents(t) {
  const track = mix(t.slot, t.block, 0.22);
  const rail = [...range(15).map((i) => [i + 3, 4]), ...[3, 17].flatMap((c) => [2, 3, 5, 6].map((r) => [c, r]))];
  const jobs = [[-1, -1], [1, 1], [1, -1], [-1, 1]];
  const css = jobs.map(([x, y], i) => `
.ag${i}{animation:ag${i} 5s ${i * 1.25}s infinite both}
@keyframes ag${i}{0%{transform:translate(0,0)}14%,100%{transform:translate(0,0)}
26%{transform:translate(${x * 7 * CELL}px,0)}34%,50%{transform:translate(${x * 7 * CELL}px,${y * 3 * CELL}px)}58%{transform:translate(${x * 7 * CELL}px,0)}70%{transform:translate(0,0)}}
.wk${i}{animation:wk 5s ${i * 1.25}s infinite both}`).join('') + `@keyframes wk{0%,33%,54%,100%{fill:${t.block}}36%,50%{fill:${t.accent}}}`;
  const worker = ([x, y], i) => [0, 1].flatMap((a) => [0, 1].map((b) => at((x < 0 ? 2 : 17) + a, (y < 0 ? 0 : 7) + b, t.block, ` class="wk${i}"`))).join('');
  return { css, body: rail.map(([c, r]) => at(c, r, track)).join('') + jobs.map((j, i) => at(10, 4, t.accent, ` class="ag${i}"`)).join('') + jobs.map(worker).join('')
    + range(9).map((i) => at(9 + (i % 3), 3 + Math.floor(i / 3), t.accent)).join('') };
}

/** A scan line turns solid blocks into the first bytes of a Windows program. */
function reverse(t) {
  const bytes = '4D 5A 90 00 03 00 00 00 04 00 00 00 FF FF 00 00 B8 00 00 00 40 00 00 00 0E 1F BA 0E 00 B4 09 CD 21 B8 01 4C CD 21 54 68'.split(' ');
  const cw = W / 8, ch = H / 5;
  const css = `.rv{animation:rv 7s infinite both;transform-box:fill-box;transform-origin:center}
@keyframes rv{0%,8%{transform:scaleY(1)}13%,66%{transform:scaleY(0)}71%,100%{transform:scaleY(1)}}
.sc{animation:sc 7s infinite both}@keyframes sc{0%,6%{transform:translateX(-8px);opacity:0}8%{opacity:1}30%{transform:translateX(${W}px);opacity:1}31%,100%{transform:translateX(${W}px);opacity:0}}
@media (prefers-reduced-motion:reduce){.rv:nth-of-type(n+1){transform:scaleY(0)}.sc{opacity:0}}`;
  const text = bytes.map((b, i) => `<text class="b" x="${((i % 8) + 0.5) * cw - 1.5}" y="${Math.floor(i / 8) * ch + ch * 0.68}" font-size="19" text-anchor="middle" fill="${i < 2 ? t.accent : b === '00' ? t.dim : t.text}">${b}</text>`).join('');
  const cover = bytes.map((_, i) => `<rect class="rv" style="animation-delay:${((i % 8) * 0.21).toFixed(2)}s" x="${(i % 8) * cw}" y="${Math.floor(i / 8) * ch}" width="${cw - 3}" height="${ch - 3}" rx="${RX}" fill="${t.block}"/>`).join('');
  return { css, solid: true, body: `<rect width="${W - 3}" height="${H - 3}" fill="${t.bg}"/>${text}${cover}<rect class="sc" y="-4" width="4" height="${H + 5}" rx="2" fill="${t.accent}"/>` };
}

/** A pixel crab, because Rust. */
function crab(t) {
  const art = ['.#.........#.', '##.........##', '#..#.....#..#', '##.#######.##', '.###########.', '..##o###o##..', '..#########..', '...#######...'];
  const legs = ['..#.#...#.#..', '.#.#.....#.#.'];
  const draw = (row, r, cls = '') => [...row].map((v, c) => (v === '#' ? at(c + 4, r, t.accent, cls) : v === 'o' ? at(c + 4, r, t.bg, ' class="ey"') : '')).join('');
  const css = `.cr{animation:cr 8s infinite steps(1)}@keyframes cr{${range(16).map((i) => `${(i * 6.25).toFixed(2)}%{transform:translateX(${[0, 1, 2, 3, 4, 3, 2, 1, 0, -1, -2, -3, -4, -3, -2, -1][i] * CELL}px)}`).join('')}100%{transform:none}}
.l0{animation:l0 1s infinite steps(1)}.l1{opacity:0;animation:l1 1s infinite steps(1)}@keyframes l0{0%{opacity:1}50%{opacity:0}}@keyframes l1{0%{opacity:0}50%{opacity:1}}
.ey{animation:ey 4s infinite steps(1)}@keyframes ey{0%,100%{fill:${t.bg}}92%{fill:${t.accent}}97%{fill:${t.bg}}}`;
  return { css, body: `<g class="cr">${art.map((r, i) => draw(r, i)).join('')}${legs.map((l, i) => draw(l, 8, ` class="l${i}"`)).join('')}</g>` };
}

/** A voxel model that prints itself layer by layer. */
function voxels(t) {
  const s = 15, h = 17, ox = W / 2, oy = 86;
  // Dark blocks are lit from above, light ones are shaded below.
  const faces = (fill) => (fill === t.block && t === THEMES.light
    ? [mix(fill, '#ffffff', 0.42), mix(fill, '#ffffff', 0.2), fill]
    : [fill, mix(fill, '#000000', 0.22), mix(fill, '#000000', 0.42)]);
  const cube = (x, y, z, fill, delay) => {
    const px = ox + (x - y) * s * 1.732 * 0.62, k = s * 1.732 * 0.62, py = oy + (x + y) * s * 0.62 - z * h, m = s * 0.62;
    const [a, b, c] = faces(fill);
    const f = (d, col) => `<path d="M${d.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${col}" stroke="${t.bg}" stroke-width="1.5" stroke-linejoin="round"/>`;
    return `<g class="vx" style="animation-delay:${delay.toFixed(2)}s">`
      + f([[px, py - m], [px + k, py], [px, py + m], [px - k, py]], a)
      + f([[px - k, py], [px, py + m], [px, py + m + h], [px - k, py + h]], b)
      + f([[px + k, py], [px, py + m], [px, py + m + h], [px + k, py + h]], c) + '</g>';
  };
  const levels = [5, 5, 3, 3, 1];
  let body = '', n = 0;
  levels.forEach((size, z) => {
    const o = (5 - size) / 2;
    for (let x = 0; x < size; x++) for (let y = 0; y < size; y++) body += cube(x + o - 2, y + o - 2, z, z === 4 ? t.accent : t.block, z * 0.45 + (n++ % 25) * 0.014);
  });
  const css = `.vx{animation:vx 8s infinite both}@keyframes vx{0%{transform:translateY(-70px);opacity:0;animation-timing-function:cubic-bezier(.3,0,.4,1)}5%,68%{transform:none;opacity:1}72%,100%{transform:translateY(-30px);opacity:0}}`;
  return { css, body };
}

/** A layout being tried two ways, next to its palette. */
function design(t) {
  const soft = mix(t.slot, t.block, 0.3), mid = mix(t.slot, t.block, 0.6);
  const move = (n, dx, dy) => `.d${n}{animation:d${n} 7s infinite both cubic-bezier(.6,0,.2,1)}@keyframes d${n}{0%,18%{transform:none}30%,68%{transform:translate(${dx * CELL}px,${dy * CELL}px)}80%,100%{transform:none}}`;
  const css = move(0, 4, 0) + move(1, -7, 0) + move(2, 0, 0) + move(3, 7, 0) + move(4, -7, 0)
    + `.cu{animation:cu 7s infinite both cubic-bezier(.6,0,.2,1)}@keyframes cu{0%{transform:translate(20px,40px)}12%,18%{transform:none}30%{transform:translate(${4 * CELL}px,0)}62%,68%{transform:translate(${4 * CELL}px,0)}80%{transform:none}100%{transform:translate(20px,40px)}}`;
  const swatches = [t.block, mid, soft, t.accent, mix(t.accent, t.block, 0.55)];
  return { css, solid: true, body: `<rect x="-3" y="-3" width="${11 * CELL + 3}" height="${H + 3}" rx="6" fill="${t.bg}"/>`
    + box(0, 0, 2, 1, t.accent) + box(6, 0, 5, 1, soft)
    + box(0, 1.5, 7, 4, t.block, ' class="d0"') + box(7, 1.5, 4, 4, mid, ' class="d1"')
    + box(0, 6, 4, 3, soft, ' class="d3"') + box(4, 6, 3, 3, mid) + box(7, 6, 4, 3, soft, ' class="d4"')
    + swatches.map((s, i) => box(13, i * 1.8, 2, 1.8, s)).join('')
    + `<text class="b" x="${15.8 * CELL}" y="${4.1 * CELL}" font-size="66" letter-spacing="-2" fill="${t.text}">Aa</text><text x="${16 * CELL}" y="${8.3 * CELL}" font-size="19" fill="${t.dim}">Bold 700</text>`
    + `<path class="cu" transform-origin="0 0" d="M88 76l0 27 7-6 5 12 6-2.600-5-11.500 9-.6z" fill="${t.accent}" stroke="${t.bg}" stroke-width="2.500" stroke-linejoin="round"/>` };
}

/** The piece you always wait for. */
function game(t) {
  const c0 = 5, gap = 7, mid = mix(t.slot, t.block, 0.62);
  const css = `.gp{animation:gp 5s infinite both}@keyframes gp{${range(8).map((i) => `${i * 4}%{transform:translateY(${(i - 7) * CELL}px);animation-timing-function:steps(1)}`).join('')}30%,54%{transform:none;opacity:1}58%,99%{transform:none;opacity:0}100%{transform:translateY(${-7 * CELL}px);opacity:0}}
.gr{animation:gr 5s infinite both}@keyframes gr{0%{opacity:0}4%,46%{opacity:1;fill:var(--f)}49%,52%{fill:${t.accent};opacity:1}58%,96%{opacity:0;fill:${t.accent}}100%{opacity:0;fill:var(--f)}}
.gt{animation:gt 5s infinite both}@keyframes gt{0%{opacity:0}4%,58%{transform:none;opacity:1;animation-timing-function:cubic-bezier(.5,0,.8,.5)}66%,92%{transform:translateY(${4 * CELL}px);opacity:1}97%,100%{transform:translateY(${4 * CELL}px);opacity:0}}`;
  const rows = [5, 6, 7, 8].flatMap((r) => range(11).filter((c) => c !== gap).map((c) => {
    const f = (c * 3 + r * 5) % 7 < 3 ? mid : t.block;
    return at(c0 + c, r, f, ` class="gr" style="--f:${f}"`);
  })).join('');
  const top = [[0, 4], [1, 4], [2, 4], [1, 3], [9, 4], [10, 4], [10, 3], [4, 4]].map(([c, r]) => at(c0 + c, r, mid, ' class="gt"')).join('');
  return { css, solid: true, body: `<rect x="${c0 * CELL - 6}" y="-6" width="${11 * CELL + 9}" height="${H + 9}" rx="7" fill="${t.bg}"/><rect x="${c0 * CELL}" width="${11 * CELL}" height="${H}" fill="url(#gn)"/>${rows}${top}<g class="gp">${[5, 6, 7, 8].map((r) => at(c0 + gap, r, t.accent)).join('')}</g>` };
}

const TILES = [
  [agents, 'Agentic workflows', 'Models that hand each other real work'],
  [reverse, 'Reverse engineering', 'Taking software apart to learn from it'],
  [crab, 'Learning Rust', 'MoltZip came out of this one'],
  [voxels, '3D and graphics', 'With Sculta, a Blender rebuilt in Rust'],
  [design, 'UI/UX and brand kits', 'Interfaces, websites and identities'],
  [game, 'Games', 'Enthusiast. One more round, always'],
];

function now(t, { w, perRow, gap, th, scale, title, sub }) {
  const tw = (w - gap * (perRow - 1)) / perRow;
  const rows = Math.ceil(TILES.length / perRow), h = rows * th + (rows - 1) * gap;
  let css = '';
  const defs = `<defs>${grid('gn', 0, 0, t.slot)}</defs>`;
  const body = TILES.map(([scene, name, text], i) => {
    const x = (i % perRow) * (tw + gap), y = Math.floor(i / perRow) * (th + gap);
    const s = scene(t);
    css += s.css;
    const sx = (tw - (W - 3) * scale) / 2;
    return `<g transform="translate(${x.toFixed(1)} ${y})"><rect width="${tw.toFixed(1)}" height="${th}" rx="14" fill="${t.bg}"/>`
      + `<svg x="0" y="0" width="${tw.toFixed(1)}" height="${(H * scale + sx * 1.6).toFixed(1)}"><g transform="translate(${sx.toFixed(1)} ${sx.toFixed(1)}) scale(${scale})"><rect width="${W}" height="${H}" fill="url(#gn)"/>${s.body}</g></svg>`
      + `<text class="b" x="${sx.toFixed(1)}" y="${(H * scale + sx + title * 1.75).toFixed(1)}" font-size="${title}" letter-spacing="-.4" fill="${t.text}">${name}</text>`
      + (sub ? `<text x="${sx.toFixed(1)}" y="${(H * scale + sx + title * 1.75 + sub * 1.6).toFixed(1)}" font-size="${sub}" fill="${t.dim}">${text}</text>` : '') + '</g>';
  }).join('\n');
  css += '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
  return svg({ w, h, t, bare: true, title: TILES.map(([, a, b]) => `${a}: ${b}`).join('. '), css, body: defs + body });
}

for (const [name, t] of Object.entries(THEMES)) {
  save(`now-${name}.svg`, now(t, { w: 1280, perRow: 3, gap: 16, th: 274, scale: 1, title: 25, sub: 18.5 }));
  save(`now-${name}-phone.svg`, now(t, { w: 640, perRow: 2, gap: 12, th: 206, scale: 0.75, title: 24, sub: 0 }));
}
