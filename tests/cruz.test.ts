import assert from 'node:assert/strict';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import { stands, type Monument } from '../lib/town/city.ts';
import { CRUZ_PARISH } from '../lib/town/monuments/cruzParish.ts';
import { LEFT_BANK } from '../lib/town/monuments/leftBank.ts';
import { SOFIA } from '../lib/town/monuments/sofia.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { YEARS } from '../lib/town/years.ts';
import { readCity } from '../scripts/town/bake.mjs';
import { bounds, holes } from './solid.ts';

// Santa Cruz's neighbours, the colleges' churches of Rua da Sofia, and what the river took on the left bank.
const KINDS = { ...CRUZ_PARISH, ...SOFIA, ...LEFT_BANK }, all: Monument[] = readCity().monuments, own = all.filter((m) => m.kind in KINDS), by = (id: string) => all.find((m) => m.id === id)!;
const LANDS: [string, (x: number, z: number) => number][] = [['flat', () => 0], ['a slope', (x, z) => Math.max(-3, Math.min(3, x * 0.04 + z * 0.03))]];
function drawn(m: Monument, detail: 0 | 1 | 2, year: number, land = LANDS[0][1]) {
  const kit = new MeshKit(); KINDS[m.kind](kit, m, land, detail, year); const parts = [...kit.finish()], out: number[] = [];
  for (const [matter, g] of parts) { assert.ok(PALETTE[matter], `${m.id}: ${matter} is no name of the palette`); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push(p.getX(i), p.getY(i), p.getZ(i)); }
  return out;
}
const each = (check: (m: Monument, year: number, detail: 0 | 1 | 2, tris: number[], land: string) => string | undefined) => {
  const amiss: string[] = [];
  for (const m of own) { const year = YEARS.find((y) => stands(m, y.year))?.year ?? m.from; for (const detail of [0, 1, 2] as const) for (const [land, ground] of LANDS) { const what = check(m, year, detail, drawn(m, detail, year, ground), land); if (what) amiss.push(`${m.id} ${year}, detail ${detail}, ${land}: ${what}`); } }
  assert.deepEqual(amiss, []);
};

test('São João in 2026 has a glazed street corner and two lights below the low parapet', () => {
  const cafe=all.find(m=>m.kind==='saoJoaoCruz' && m.look?.front==='cafe')!;
  for (const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    CRUZ_PARISH.saoJoaoCruz(kit,cafe,()=>0,detail,2026);
    const glass=kit.finish().get('glass')!.getAttribute('position');
    const side=Array.from({length:glass.count},(_,i)=>[glass.getX(i),glass.getZ(i)])
      .filter(([x])=>x>8).map(([,z])=>z);
    for (const centre of [-1.1,-6.45,-12.05]) assert.ok(side.some(z=>Math.abs(z-centre)<1.4));
    const result=drawn(cafe,detail,2026);
    assert.ok(bounds(result,0)[1]<8.9);
    assert.ok(bounds(drawn(cafe,detail,1934),0)[1]<7.3);
    for (const view of [[1,0,0],[1,.7,1],[1,.7,-1]]) assert.ok(holes(result,view)<.012);
  }
});
test('every kind is used, whole, and cheap enough', () => {
  assert.deepEqual(Object.keys(KINDS).filter((k) => !own.some((m) => m.kind === k)), []);
  each((m, year, detail, t) => !t.every(Number.isFinite) ? 'a number is missing' : t.length / 9 < 8 || t.length / 9 > [15000, 3000, 400][detail] ? `${t.length / 9} triangles` : undefined);
});
test('it reaches into the ground and keeps to its outline and its height', () => {
  // what stands out before the front on purpose: the landing of Graça, the chapel and the passage of the queen's houses
  // and the sacristy of the Carmo, measured, which stands out of the width of its front on the side of the lane (ticket 1338)
  const beside = (m: Monument) => m.id === 'carmo-church' ? 1.1 : 0;
  const front: Record<string, number> = { graca: 4.2, queensPalace: 7.4, queensHospice: 5.5, saoJoaoCruz: 4, dominicanHead: 6, plainRange: 5 };
  each((m, year, detail, t, land) => {
    const [w, d, h] = m.size, [x0, x1] = bounds(t, 0), [y0, y1] = bounds(t, 1), [z0, z1] = bounds(t, 2), out = front[String(m.look?.front ?? '')] ?? front[m.kind] ?? 3;
    if (y0 > -0.3) return `its foot is at ${y0.toFixed(2)}`; if (y1 > h + 3.2) return `${y1.toFixed(1)} high of ${h}`;
    const side = land === 'flat' ? 1.6 : 4.5; if (x0 < -w / 2 - side || x1 > w / 2 + side + beside(m) || z0 < -d - 1.6 || z1 > out + (land === 'flat' ? 0 : 3)) return `x ${x0.toFixed(1)} … ${x1.toFixed(1)}, z ${z0.toFixed(1)} … ${z1.toFixed(1)} of ${w} × ${d}`;
  });
});
test('nobody looks into a building from outside', () => {
  const sides = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [1, 0.7, 1], [-1, 0.7, 1], [1, 0.7, -1], [-1, 0.7, -1]];
  each((m, year, detail, t, land) => { if (land !== 'flat') return; for (const s of sides) { const share = holes(t, s); if (share > [0.012, 0.012, 0.03][detail]) return `${(share * 100).toFixed(1)}% of it is seen from inside, looked at from ${s}`; } });
});
test('what a building is, year by year', () => {
  const at = (ids: string[], year: number) => ids.filter((id) => by(id) && stands(by(id), year));
  // (1934 and the map of 1960 both show the garage)
  const saints = ['sao-domingos-begun', 'sao-domingos-head', 'sao-domingos-garage', 'sao-domingos', 'sao-domingos-friary'];
  assert.deepEqual(YEARS.map(({ year }) => at(saints, year).join('+')), ['', '', '', '', '', '', 'sao-domingos-begun+sao-domingos-friary', 'sao-domingos-head+sao-domingos-friary', 'sao-domingos-head+sao-domingos-friary', 'sao-domingos-head', 'sao-domingos-garage', 'sao-domingos-garage', 'sao-domingos']);
  const sick = ['enfermaria-de-santa-cruz-first', 'enfermaria-de-santa-cruz']; assert.deepEqual(YEARS.map(({ year }) => at(sick, year).length), [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]);
  for (const [id, years] of [['paco-da-rainha', [1395, 1500]], ['hospicio-da-rainha', [1395, 1500]], ['sao-francisco-ponte-church', [1395, 1500, 1570]]] as const) assert.deepEqual(YEARS.filter(({ year }) => stands(by(id), year)).map(({ year }) => year), years, id);
});
test('one building keeps its place and its floor through its looks', () => {
  // (the street before São Domingos rose by 1.1 m in the 19th century, and the doors broken through its wall later are laid on that)
  for (const [a, b, up = 0] of [['sao-domingos-head', 'sao-domingos-garage', 1.1], ['sao-domingos-head', 'sao-domingos', 1.1], ['enfermaria-de-santa-cruz-first', 'enfermaria-de-santa-cruz'], ['carmo-first', 'carmo']] as const) { assert.deepEqual(by(a).at, by(b).at, a); assert.equal(by(a).turn, by(b).turn, a); assert.equal(by(b).floor, by(a).floor === undefined ? undefined : by(a).floor! + up, b); assert.equal(by(a).size[0], by(b).size[0], a); if (up) assert.ok(Math.abs(by(a).size[2] - up - by(b).size[2]) < 1e-9, b); }
  // its walls did not move with the floor: the gable's stones between the two piers lie at one height over the sea
  const gable = (id: string) => { const m = by(id), t = drawn(m, 0, m.from), high: number[] = []; for (let i = 0; i < t.length; i += 3) if (Math.abs(t[i] - 0.46) < 4 && Math.abs(t[i] - 0.46) > 1 && t[i + 2] > -0.05 && t[i + 2] < 0.05 && t[i + 1] > 16) high.push(t[i + 1] + m.floor!); return Math.max(...high); };
  for (const id of ['sao-domingos-garage', 'sao-domingos']) assert.ok(Math.abs(gable(id) - gable('sao-domingos-head')) < 0.01, `${id}: ${gable(id)} and ${gable('sao-domingos-head')}`);
});
test('doors reach the ground before them, where it lies lower or higher than the floor', () => {
  // the lowest and the highest point of what is made of `door` on the front, near a place along it
  const door = (id: string, u: number, land: (x: number, z: number) => number, wide = 1.3) => { const m = by(id), kit = new MeshKit(); KINDS[m.kind](kit, m, land, 0, m.from); let low = Infinity; for (const [matter, g] of kit.finish()) if (matter === 'door') { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) - u) < wide && p.getZ(i) > -0.9 && p.getZ(i) < 0.3) low = Math.min(low, p.getY(i)); } return low; };
  // measured on the built land: the street before São Domingos (1934, today) lies level with its floor, the square before the Donas falls to the north
  const flat = () => 0, square = (x: number) => x < -8 ? -0.44 + (x + 8) * 0.1 : x < 5 ? -0.4 : -0.45;
  for (const id of ['sao-domingos-garage', 'sao-domingos']) for (const u of [-3.39, 0.46, 4.31]) assert.ok(Math.abs(door(id, u, flat, 1.5)) < 0.2, `${id} at ${u}: ${door(id, u, flat, 1.5)}`); // the middle door is 2.95 m wide
  for (const u of [-13.4, -3.8]) assert.ok(Math.abs(door('donas-convent', u, square) - square(u)) < 0.15, `donas-convent at ${u}: ${door('donas-convent', u, square)}`);
  const falls = (x: number) => -0.4 - (x - 12) * 0.05; for (const u of [12, -6]) assert.ok(Math.abs(door('santa-cruz-guest-house', u, falls, 1.7) - falls(u)) < 0.15, `santa-cruz-guest-house at ${u}: ${door('santa-cruz-guest-house', u, falls, 1.7)}`);
});
