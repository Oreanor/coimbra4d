// node --experimental-strip-types sites/coimbra-timeline/fit/ribela.mjs
// Pixel measurements on the CAPOCUC overlay, reproduced by S. Constantino, fig. 5.13.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import { frameOf } from '../../../lib/town/build.ts';
import { laid, SHEETS } from '../../../scripts/town/trace/fits.mjs';

const data = file => readFileSync(new URL('../../../data/' + file, import.meta.url));
const { houses } = JSON.parse(gunzipSync(data('outlines.json.gz')));
const house = JSON.parse(data('monuments.json')).find(m => m.id === 'casa-de-campo-do-prior');
const pairs = [
  // Cantina, then Casa das Caldeiras. The outline vertices are in decimetres.
  [301, 354, 117, -3], [333, 697, 117, -2], [394, 695, 117, -1],
  [716, 555, 374, 0], [780, 506, 374, 1],
].map(([u, v, id, i]) => {
  const xy = houses[id].slice(3);
  return { from: [u, v], to: [xy.at(2 * i) / 10, xy.at(2 * i + 1) / 10] };
});

const gap = ([x, z], [u, v]) => Math.hypot(x - u, z - v);
const cap = laid(pairs), centre = cap.there([508, 570]), other = laid(SHEETS.alvao).there([141, 510.6]);
console.log('metres per pixel', cap.scale, 'residuals (m)', cap.off);
console.log('held out in turn (m)', pairs.map(({ from, to }, i) => gap(laid(pairs.filter((_, j) => i !== j)).there(from), to)));
console.log('courtyard CAPOCUC / Alvão (m)', centre, other, 'distance (m)', gap(centre, other));
const [x, z] = cap.there([541, 657]), [u, v] = cap.there([591, 455]);
console.log('direction of outward normal (degrees)', (360 + Math.atan2(z - v, x - u) * 180 / Math.PI) % 360);
console.log('depth (m)', gap([x, z], cap.there([436, 628])));
const frame = frameOf(house.at, house.turn, house.floor), [width, depth] = house.size;
function pixel(x, z) {
  const p = new Vector3(x, 0, z).applyMatrix4(frame);
  return cap.back([p.x, p.z]).map(Math.round);
}
console.log('model corners on fig. 5.13 (px)', pixel(-width / 2, 0), pixel(width / 2, 0), pixel(width / 2, -depth), pixel(-width / 2, -depth));
