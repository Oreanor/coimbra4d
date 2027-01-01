import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cityIn, type City, type House } from '../lib/town/city.ts';
import { readCity } from '../scripts/town/bake.mjs';
import { setHouses } from '../scripts/town/plots.mjs';
import { calcadaHouses, marketHouses, praca, register, storeysWritten } from '../scripts/town/calcada.mjs';

// Ticket 1136: the register of 1532 has 32 houses on the Calçada, half of them of three storeys (Trindade 2002, pp. 139-142). Rows of four storeys there in the years after do not make those of 1570 as high.
const CALCADA = 'rua-ferreira-borges-1392', ground = (x: number, z: number) => 30 + 0.01 * x - 0.013 * z;
function row(year: number, id = CALCADA) {
  const city = cityIn(readCity() as City, year), street = city.streets.find((s) => s.id === id)!, later: House[] = [];
  street.line.slice(1).forEach((b, i) => {
    const a = street.line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], off = street.width! / 2 + 0.2;
    for (let s = 3; s < l - 3; s += 5) for (const side of [1, -1]) {
      const at = (along: number, back: number) => [a[0] + u[0] * (s + along) + n[0] * side * (off + back), a[1] + u[1] * (s + along) + n[1] * side * (off + back)], w = 2.45 * side;
      later.push({ seed: 1000 + later.length * 37, at: at(0, 0), turn: Math.atan2(-n[0] * side, n[1] * side) * 180 / Math.PI, w: 4.9, d: 9, floors: 4, kind: 'house', floor: 0, foot: 0, outline: [at(-w, 0), at(w, 0), at(w, 9), at(-w, 9)].reverse() } as unknown as House);
    }
  });
  const houses = setHouses({ ...city, streets: [street], monuments: [], walls: [], quarters: city.quarters.filter((q) => q.id.startsWith('baixa')) }, year, ground, [], null, { year: year + 100, streets: [], houses: later }) as House[];
  const count = [0, 0, 0, 0, 0, 0, 0]; for (const h of houses) count[h.floors]++;
  return { count, all: houses.length };
}

test('1570: three storeys are the most common on the Calçada, four are few', () => {
  const { count, all } = row(1570);
  assert.ok(all > 40, `${all} houses`); assert.ok(count[3] > all * 0.35, String(count)); assert.ok(count[4] + count[5] + count[6] < all * 0.4, String(count)); assert.ok(count[3] > count[4] && count[3] > count[2] && count[1] > 0, String(count));
});

test('1660: no register tells of it, the row stays as it was', () => { const { count, all } = row(1660); assert.ok(count[4] > all * 0.7, String(count)); });

test('1500: beside the plots of the register its shares hold for the Calçada too', () => {
  const { count, all } = row(1500); assert.ok(count[3] > all * 0.35 && count[4] < all * 0.4, String(count));
});

test('1570: four storeys and more stood on the Calçada alone (Trindade 2004, p. 138), Coruche has three at most', () => {
  const { count, all } = row(1570, 'rua-visconde-da-luz-1210'); assert.ok(all > 15, `${all} houses`); assert.equal(count[4] + count[5] + count[6], 0, String(count)); assert.ok(count[3] > count[2], String(count));
});

// Trindade 2004, appendix, pp. 155-157: number, storeys with the ground floor ('sobrados' and one more), width in metres (a vara of 1.1 m; 0: of an irregular form).
const REGISTER = [[10, 5, 3.3], [11, 6, 2.75], [12, 5, 7.7], [14, 5, 3.3], [30, 1, 5.2], [29, 3, 0], [25, 3, 3.85], [24, 3, 2.2], [23, 3, 4.95], [20, 3, 2.75], [15, 4, 3.3], [16, 4, 0], [47, 3, 3.3], [34, 2, 4.95], [51, 2, 4.4], [52, 3, 3.3], [44, 3, 4.4], [46, 3, 3.85],
  [13, 3, 4.4], [45, 3, 3.3], [39, 1, 9.35], [40, 3, 6.2], [41, 3, 9.9], [42, 1, 11], [49, 3, 5.1], [31, 1, 3.3], [35, 4, 4.95]];
type Lot = { seed: number; lot: string; storeys: string; outline: [number, number][]; joined: [boolean, boolean] };
const lots = register.lots as Lot[], level = () => 27, inside = (o: [number, number][], x: number, z: number) => o.reduce((odd, [a, b], i) => { const [c, d] = o[(i + 1) % o.length]; return b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a ? !odd : odd; }, false);

test('1570: each house of the register stands on the Calçada with the storeys written of it, and leaves with its slice', () => {
  const houses = new Map((marketHouses(register.before1570, 1570, level) as House[]).map((h) => [h.seed, h])), written = lots.filter((l) => l.storeys === 'document');
  assert.deepEqual(written.map((l) => Number(l.lot)).sort((a, b) => a - b), REGISTER.map(([no]) => no).sort((a, b) => a - b));
  for (const [no, floors, wide] of REGISTER) { const h = houses.get(written.find((l) => Number(l.lot) === no)!.seed)!; assert.equal(h.floors, floors, `no. ${no}`); if (wide) assert.ok(Math.abs(h.w - wide) < 1.5, `no. ${no}: ${h.w} m, ${wide} in the register`); }
  assert.deepEqual((marketHouses(register.before1570, 1660, level) as House[]).filter((h) => lots.some((l) => l.seed === h.seed && l.storeys === 'document')), []);
});

test('the plots of the register lie side by side, not over each other', () => {
  const all = [...lots, ...praca.lots as Lot[]], edge = (o: [number, number][], x: number, z: number) => Math.min(...o.map(([a, b], i) => { const [c, d] = o[(i + 1) % o.length], k = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - (c - a) * k, z - b - (d - b) * k); }));
  for (const a of all) for (const b of all) if (a !== b) a.outline.forEach((p, i) => { const q = a.outline[(i + 1) % a.outline.length]; for (const t of [0, 0.25, 0.5, 0.75]) { const x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; assert.ok(!inside(b.outline, x, z) || edge(b.outline, x, z) < 0.1, `${a.lot} over ${b.lot}`); } });
});

test('1500: a house on a plot of the register has its storeys, by its front on the Calçada or by its back', () => {
  const at = (no: number) => lots.find((l) => l.lot === String(no))!.outline, h = (x: number, z: number, turn: number, d = 9) => ({ at: [x, z], turn, d, w: 4, floors: 4, kind: 'shop', seed: 1, land: [0, 0, 0, 0] });
  const mid = (no: number) => { const [[a, b], [c, d]] = at(no); return [(a + c) / 2, (b + d) / 2]; };
  for (const no of [30, 34, 39, 42, 46]) { const [x, z] = mid(no); assert.equal(storeysWritten(h(x - 0.5, z, 278)), REGISTER.find(([n]) => n === no)![1], `no. ${no}`); }
  const [x, z] = mid(12); assert.equal(storeysWritten(h(x - 12, z, 270, 12)), 5); // its door is on the square
  assert.equal(storeysWritten(h(x - 30, z, 270, 12)), null); assert.equal(storeysWritten(h(x - 12, z, 180, 12)), null);
  const rows = calcadaHouses([h(...mid(46) as [number, number], 278)], 1500, level) as House[]; assert.equal(rows.find((r) => r.seed === 1)?.floors ?? 3, 3);
});
