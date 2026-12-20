// Renders the PNG app icons from public/icon.svg.
// Run after changing the SVG:  npm run icons
//
// - icon-192.png / icon-512.png: the regular icon, rounded corners, for browsers and Android.
// - maskable-512.png: full-bleed background with the artwork shrunk into the centre 80%,
//   so Android can crop it to a circle, squircle or square without cutting the drawing.
// - apple-touch-icon.png (180): full-bleed too, because iOS rounds the corners itself
//   and fills any transparency with black. iOS ignores SVG touch icons.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const svg = readFileSync('public/icon.svg', 'utf8');
const BG = '#3E363F';

// Everything drawn on top of the rounded background square.
const art = svg.slice(svg.indexOf('/>', svg.indexOf('<rect')) + 2, svg.lastIndexOf('</svg>'));

const fullBleed = scale => {
  const offset = (512 * (1 - scale)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${BG}"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})">${art}</g>
</svg>`;
};

const render = (source, size) =>
  new Resvg(source, { fitTo: { mode: 'width', value: size } }).render().asPng();

mkdirSync('public/icons', { recursive: true });
const out = {
  'public/icons/icon-192.png': render(svg, 192),
  'public/icons/icon-512.png': render(svg, 512),
  'public/icons/maskable-512.png': render(fullBleed(0.8), 512),
  'public/apple-touch-icon.png': render(fullBleed(0.86), 180)
};
for (const [file, png] of Object.entries(out)) {
  writeFileSync(file, png);
  console.log(`${file}  ${(png.length / 1024).toFixed(1)} KB`);
}
