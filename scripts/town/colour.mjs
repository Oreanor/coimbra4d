// Which colour of the palette is nearest to one measured on a photograph?
//   npm run colour -- "#c9c4b2"            the nearest of every material
//   npm run colour -- "#c9c4b2" limeDove   only those drawn like limeDove
// The palette has room for 255 colours, and a new front often needs none: look here before adding one.
import { pathToFileURL } from 'node:url';
import { finishOf } from '../../lib/looks/surfaces.ts';
import { MASONRY } from '../../lib/looks/masonry.ts';
import { AS, CANDLE, MIRRORS, PALETTE, SHEEN, TILE } from '../../lib/town/palette.ts';
import { matterOf } from '../../src/world3d/landmarks/surface.ts';

export const ROOM = 255;
/** Two colours of one material nearer than this are the same to the eye (CIE 1976). */
export const SAME = 2.5;

/** All that the town's material is told of a colour besides the colour itself (lib/town/paint.ts): equal for two names, they are drawn alike. */
export function madeLike(name) {
  const matter = matterOf(AS[name] ?? name, PALETTE[name]);
  return JSON.stringify([{ ...matter, tile: TILE[name] ?? matter.tile }, SHEEN[name] ?? matter.glass * (MIRRORS[name] ?? 1), CANDLE[name] ?? 0, name in MASONRY ? name : '', finishOf(name)]);
}

/** @param {string} hex */
function lab(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const [x, y, z] = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883].map(t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
/** @param {string} a @param {string} b */
export const apart = (a, b) => { const [p, q] = [lab(a), lab(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

/** Names that nobody can tell apart in the town. */
export function twins(limit = SAME) {
  const names = Object.keys(PALETTE), like = new Map(names.map(name => [name, madeLike(name)])), out = [];
  names.forEach((a, i) => { for (const b of names.slice(i + 1)) if (like.get(a) === like.get(b) && apart(PALETTE[a], PALETTE[b]) < limit) out.push([a, b]); });
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [hex, like] = process.argv.slice(2), names = Object.keys(PALETTE);
  if (!/^#[0-9a-f]{6}$/i.test(hex ?? '') || (like && !(like in PALETTE))) {
    console.log('npm run colour -- "#c9c4b2" [имя краски с нужной фактурой]');
    process.exitCode = 1;
  } else {
    const near = names.filter(name => !CANDLE[name] && !/^capTile/.test(name) && (!like || madeLike(name) === madeLike(like))).map(name => ({ name, d: apart(hex, PALETTE[name]) })).sort((a, b) => a.d - b.d).slice(0, 8);
    for (const { name, d } of near) console.log(`${d.toFixed(1).padStart(5)}  ${name}  ${PALETTE[name]}${AS[name] ? `  как ${AS[name]}` : ''}`);
    console.log(`Отличие до ${SAME} на глаз не видно. Занято ${names.length} из ${ROOM}.`);
  }
}
