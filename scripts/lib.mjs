import fs from 'node:fs';

/** Everything on the profile is drawn on one grid of rounded blocks. */
export const CELL = 18;
export const BLOCK = 15;
export const RX = 3;

export const THEMES = {
  dark: { bg: '#0d0c0b', slot: '#1d1a18', block: '#ebe5d8', accent: '#ff5b2e', text: '#ebe5d8', dim: '#8a8378' },
  light: { bg: '#f1ece1', slot: '#e2dbcd', block: '#1b1816', accent: '#e8481c', text: '#1b1816', dim: '#756d61' },
};

const font = (w) => fs.readFileSync(new URL(`./fonts/geist-${w}.woff2`, import.meta.url)).toString('base64');
/** SVGs used as images can't load anything, so the font travels inside. */
export const FONTS = [500, 700]
  .map((w) => `@font-face{font-family:G;font-weight:${w};src:url(data:font/woff2;base64,${font(w)}) format("woff2")}`)
  .join('');

export const rect = (x, y, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${BLOCK}" height="${BLOCK}" rx="${RX}" fill="${fill}"${extra}/>`;

export function svg({ w, h, t, title, css = '', body, bare = false }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title>
<style>${FONTS}text{font-family:G,system-ui,sans-serif;font-weight:500}.b{font-weight:700}${css}</style>
<clipPath id="c"><rect width="${w}" height="${h}" rx="14"/></clipPath>
<g clip-path="url(#c)">${bare ? '' : `<rect width="${w}" height="${h}" fill="${t.bg}"/>`}${body}</g>
</svg>
`;
}

/** The empty slots behind the blocks. */
export const grid = (id, x, y, fill) =>
  `<pattern id="${id}" x="${x}" y="${y}" width="${CELL}" height="${CELL}" patternUnits="userSpaceOnUse"><rect width="${BLOCK}" height="${BLOCK}" rx="${RX}" fill="${fill}"/></pattern>`;

export function save(name, text) {
  const dir = new URL('../assets/', import.meta.url);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(new URL(name, dir), text);
  console.log(name, `${(text.length / 1024).toFixed(0)} KB`);
}
