import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// The houses of the upper town that only the plan of 1934 has (ticket 1073): dossiers/1934/gaps-1063.
type P = [number, number];
const gone = JSON.parse(readFileSync(new URL('../data/gone-houses.json', import.meta.url), 'utf8')) as { id: string; from: number; to: number; yard?: boolean; outline: P[] }[];
const PLACES = [108, 122, 269, 323, 367, 417, 429, 448, 466, 473, 478, 511, 519, 525, 533, 534, 576, 598, 618, 647, 649, 650, 668, 673];
const mine = (id: string) => /^plan34-49[a-f]$/.test(id) || PLACES.includes(Number(id.replace('plan34-', '')));

test('the outlines traced from the plan have no spikes', () => {
  for (const { id, outline } of gone.filter((g) => mine(g.id))) for (let i = 0; i < outline.length; i++) {
    const a = outline.at(i - 1)!, b = outline[i], c = outline[(i + 1) % outline.length], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
    assert.ok(Math.hypot(...u) > 0 && Math.hypot(...v) > 0, `${id}: ${b} twice`);
    const angle = Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]) * 180 / Math.PI;
    assert.ok(angle > 40, `${id}: ${angle.toFixed(0)}° at ${b}`);
  }
});

test('the street front of place 73 has no bite where a conditional house stood (ticket 1072)', () => {
  const { outline } = gone.find((g) => g.id === 'plan34-73a')!;
  assert.ok(!outline.some(([x, z]) => x > -506 && x < -490 && z > -151 && z < -147), 'the front runs straight');
});

test('every place has its house in 1934', () => {
  for (const no of PLACES) assert.ok(gone.some((g) => g.id === `plan34-${no}` && g.from <= 1934 && g.to > 1934 && !g.yard), `place ${no}`);
});

test('the ground at the south door of the Colégio Novo is kept open', () => {
  for (const [id, year] of [['colegio-novo-south-west-wing', 1660], ['colegio-novo-south-door-open', 1934]] as const)
    assert.ok(gone.some((g) => g.id === id && g.yard && g.from <= year && g.to > year), id);
});
