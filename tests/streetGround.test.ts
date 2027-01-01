import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TILE_METRES, ORIGIN_TILE } from '../lib/town/coordinates.ts';
import { GRID } from '../lib/maps/format.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import { JUNQUEIRO_BOX, junqueiroGround } from '../scripts/town/junqueiroGround.mjs';
import { ALMEIDA_BOX, almeidaGround } from '../scripts/town/almeidaGround.mjs';
import { DEUS_BOX, deusGround } from '../scripts/town/deusGround.mjs';
import { ANTERO_BOX, anteroGround } from '../scripts/town/anteroGround.mjs';
import { BANDEIRA_BOX, bandeiraGround } from '../scripts/town/bandeiraGround.mjs';
import { MOURA_BOX, mouraGround } from '../scripts/town/mouraGround.mjs';
import { MONTEIRO_BOX, monteiroGround } from '../scripts/town/monteiroGround.mjs';

// Streets whose points of the relief were laid anew by the laser of 2024: tickets 1249, 1152, 1256, 611, 1105, 1099 and 1277.
const pace = TILE_METRES / 256, laid = [[JUNQUEIRO_BOX, junqueiroGround], [ALMEIDA_BOX, almeidaGround], [DEUS_BOX, deusGround], [ANTERO_BOX, anteroGround], [BANDEIRA_BOX, bandeiraGround], [MONTEIRO_BOX, monteiroGround], [MOURA_BOX, mouraGround]] as const;
/** Along the middle of each street: east, south, and the height the laser has there. */
const streets = {
  'Rua Guerra Junqueiro': [[111.6, -413.2, 81.81], [103.1, -415.9, 81.89], [94.3, -417.7, 81.99], [85.4, -419.4, 82.12], [76.6, -421.1, 82.3], [67.8, -422.9, 82.53], [59.0, -424.6, 82.71], [50.1, -426.3, 82.91], [41.3, -428.1, 83.1], [32.5, -429.8, 83.28], [23.6, -431.5, 83.49], [14.8, -433.2, 83.73], [6.0, -435.0, 83.9], [-2.9, -436.7, 84.14], [-11.7, -438.4, 84.36], [-20.5, -440.2, 84.55], [-29.4, -441.9, 84.81], [-38.2, -443.6, 85.06], [-47.0, -445.4, 85.36], [-55.9, -447.1, 85.66], [-63.8, -451.3, 85.89], [-71.8, -455.5, 85.95], [-79.7, -459.7, 85.93], [-87.7, -463.9, 85.74]],
  'Rua António José de Almeida': [[58.2, -475.7, 97.94], [72.2, -475.3, 98.28], [86.2, -474.9, 98.58], [100.2, -474.4, 99.06], [114.2, -474.0, 99.59], [128.2, -473.5, 100.25], [141.9, -470.9, 100.96], [155.2, -466.5, 101.75], [168.5, -462.1, 102.46], [181.8, -457.7, 103.18], [195.5, -454.9, 103.62], [209.3, -452.7, 103.98], [223.1, -450.4, 104.3], [237.0, -448.6, 104.53], [250.9, -447.2, 104.82], [264.8, -445.7, 105.18], [278.8, -444.2, 106.06], [292.7, -442.7, 107.28], [306.6, -441.3, 108.58], [320.5, -440.0, 109.84], [334.5, -438.5, 111.06]],
  'Travessa Nova': [[247.0, -506.0, 110.45], [236.5, -504.2, 110.51], [222.9, -507.6, 110.35], [209.3, -510.9, 110.01], [195.7, -514.3, 109.2], [182.1, -517.3, 108.32], [173.3, -508.4, 107.19], [169.0, -495.1, 105.43], [164.7, -481.8, 103.73], [160.4, -468.5, 102.06]],
  'Rua João de Deus': [[662.2, -220.0, 90.75], [668.1, -213.2, 89.73], [674.1, -206.4, 88.47], [680.0, -199.6, 87.21], [685.9, -192.8, 86], [691.8, -186.0, 84.63], [697.7, -179.2, 83.32], [703.6, -172.4, 82.13], [709.5, -165.6, 81.27]],
  'Rua Pedro Monteiro': [[814.7, 142.5, 101.17], [810.2, 149.2, 101.17], [804.6, 154.9, 101.17], [793, 165.9, 101.24], [780.7, 176, 101.34], [768.9, 186.8, 101.51], [763, 192.3, 101.56], [757.9, 198.4, 101.61], [754.6, 205.7, 101.58], [751.7, 213.1, 101.55], [745, 227.6, 101.44], [737.8, 241.9, 101.39], [730.8, 256.3, 101.34], [723.7, 270.7, 101.33]],
  'Rua Antero de Quental': [[504.3, -192.2, 84.84], [486.9, -196, 83.12], [470.5, -203.4, 80.88], [454.5, -211.7, 78.65], [438.6, -220, 76.73], [422.6, -228.3, 74.79], [406.6, -236.6, 74.43], [390.6, -244.9, 74.44], [374.7, -253.2, 74.47], [358.7, -261.5, 74.47], [342.7, -269.8, 74.45], [326.7, -278.1, 74.45], [310.8, -286.4, 74.42], [294.8, -294.7, 74.38], [278.8, -303, 74.37], [262.8, -311.3, 74.37], [248, -321.3, 74.37], [236.3, -334.8, 74.72], [226.1, -349.6, 75.31], [215.9, -364.4, 75.95]],
  'Avenida Sá da Bandeira, south side': [[98.2, -255.6, 38.7], [115.6, -251.2, 39.73], [133.3, -248, 40.72], [168.4, -240.1, 43.11], [185.7, -235.2, 44.32], [202.9, -230, 45.79], [218.2, -220.7, 47.12], [232.6, -209.9, 48.55], [261.4, -188.3, 50.98], [290.2, -166.7, 53.22], [319, -145.1, 55.59]],
  'Avenida Sá da Bandeira, north side': [[310.7, -210.7, 52.88], [296.3, -221.5, 51.79], [281.8, -232.3, 50.66], [267.4, -243, 49.43], [252.4, -252.9, 48.18], [236.4, -261.1, 47.1], [219.2, -266.1, 45.86], [201.4, -268.8, 44.58], [183.6, -271.1, 43.53], [165.7, -273.5, 42.48], [147.9, -275.8, 41.29], [130, -278.2, 40.17]],
  'Travessa Moura e Sá': [[274.9, -462, 105.87], [275.5, -468, 105.96], [276.1, -474, 106.03], [276.7, -480, 106.12], [277.3, -486, 106.19], [277.9, -492, 106.25], [278.5, -498, 106.35], [279, -504, 106.46], [279, -510, 106.46], [279.5, -514, 106.29], [280, -517, 105.92]],
};

test('their points are the points of the relief itself', () => {
  for (const [[west, north, east, south]] of laid) for (const [v, o] of [[west, ORIGIN_TILE[0]], [north, ORIGIN_TILE[1]], [east, ORIGIN_TILE[0]], [south, ORIGIN_TILE[1]]]) {
    const k = v / pace + o % 1 * 256 - .5; assert.ok(Math.abs(k - Math.round(k)) < .01, `${v}: ${k}`);
  }
});
// What a visitor sees is flat triangles over cells of 14.6 m, so the street is measured on those and not on the points.
test('each street lies where the laser has it in the grid the app draws', async () => {
  const relief = await groundOf(fileURLToPath(new URL('../public/today/dem/14', import.meta.url)), 700);
  const point = (i: number, j: number) => { const x = (i + .5 - ORIGIN_TILE[0] % 1 * 256) * pace, z = (j + .5 - ORIGIN_TILE[1] % 1 * 256) * pace; return laid.reduce((h, [, at]) => at(x, z, h), relief(x, z)); };
  const land = drawnGround((x: number, z: number) => {
    const u = x / pace + ORIGIN_TILE[0] % 1 * 256 - .5, v = z / pace + ORIGIN_TILE[1] % 1 * 256 - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    return (point(i, j) * (1 - a) + point(i + 1, j) * a) * (1 - b) + (point(i, j + 1) * (1 - a) + point(i + 1, j + 1) * a) * b;
  }, GRID.medium);
  for (const [street, places] of Object.entries(streets)) {
    const off = places.map(([x, z, h]) => Math.abs(land(x, z) - h)).sort((a, b) => a - b), middle = off[off.length >> 1];
    assert.ok(middle < .2, `${street}: ${middle.toFixed(2)} m in the middle`); assert.ok(off.at(-1)! < .5, `${street}: up to ${off.at(-1)!.toFixed(2)} m`);
  }
});
test('elsewhere the relief stays', () => {
  for (const [[west, north], at] of laid) { assert.equal(at(0, 0, 12.5), 12.5); assert.equal(at(west - 20, north, 3), 3); }
  assert.equal(junqueiroGround(-165, -494, 80.1), 80.1);
});
test('the build of the land uses them, and houses with a record keep the floor they are held at', () => {
  const build = readFileSync('scripts/land.mjs', 'utf8'); assert.match(build, /\[JUNQUEIRO_BOX, junqueiroGround\]/); assert.match(build, /\[ALMEIDA_BOX, almeidaGround\]/); assert.match(build, /\[DEUS_BOX, deusGround\]/);
  const held = readFileSync('scripts/town/plots.mjs', 'utf8'), rows = JSON.parse(readFileSync('data/republica-2026.json', 'utf8')) as { seed: number, floor: number }[];
  for (const seed of [999654415, 997818029, 1752893477, 1225983078]) {
    const row = (Array.isArray(rows) ? rows : Object.values(rows as object).flat() as typeof rows).find(r => r.seed === seed)!;
    assert.equal(Number(held.match(new RegExp(`${seed}: \\[([\\d.]+), 2026\\]`))![1]), row.floor, `${seed}`);
  }
});
