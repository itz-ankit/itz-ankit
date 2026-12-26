import fs from 'node:fs';

/** Everything on the profile is drawn on one grid of pixels. */
export const CELL = 18;
export const BLOCK = 16;
export const RX = 1;

/** Colours are sampled from the profile picture. `tones` runs from its lit hair to its shadows. */
export const THEMES = {
  dark: { bg: '#190c12', slot: '#2c1820', block: '#ffffff', accent: '#fb6575', blush: '#f6b8b4', text: '#ffffff', dim: '#b39fab', ink: '#36191f', tones: ['#ffffff', '#e4dce0', '#beafb9', '#94808d'] },
  light: { bg: '#f9f4f7', slot: '#ebe1e7', block: '#36191f', accent: '#ee4f63', blush: '#f6b8b4', text: '#36191f', dim: '#7b6471', ink: '#ffffff', tones: ['#36191f', '#4a2a33', '#6a4c58', '#866f7c'] },
};

const font = (name) => fs.readFileSync(new URL(`./fonts/${name}.woff2`, import.meta.url)).toString('base64');
/** SVGs used as images can't load anything, so the fonts travel inside. */
export const FONTS = [['G', 500, 'geist-500'], ['P', 400, 'jersey-15']]
  .map(([family, w, name]) => `@font-face{font-family:${family};font-weight:${w};src:url(data:font/woff2;base64,${font(name)}) format("woff2")}`)
  .join('');

export const rect = (x, y, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${BLOCK}" height="${BLOCK}" rx="${RX}" fill="${fill}"${extra}/>`;

export function svg({ w, h, t, title, css = '', body, bare = false }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title>
<style>${FONTS}text{font-family:G,system-ui,sans-serif;font-weight:500}.b{font-family:P,G,system-ui,sans-serif;font-weight:400}${css}</style>
<clipPath id="c"><rect width="${w}" height="${h}" rx="6"/></clipPath>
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
