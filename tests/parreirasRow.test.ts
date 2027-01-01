import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { parreirasRow } from '../lib/town/parreirasRow.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[];

test('the north row of Rua das Parreiras has the openings of the street view of 2026', () => {
  for (const [seed, want] of [[1763969730, [1, 1]], [1229688821, [2, 2]], [358025442, [2, 2]], [1482677190, [3, 2, 2]], [2102123814, [2, 1]], [444810930, [2, 1]], [603404276, [2, 2]],
    [1222843897, [2, 2]], [431759847, [2, 1]], [1145956408, [3, 3]], [1248855635, [2, 1]], [364760059, [1, 2]]] as const) {
    const front = openings(new MeshKit(), houses.find((h) => h.seed === seed)!, 2026)[0];
    assert.deepEqual(front.floors.map((f) => f.length), want, String(seed));
    assert.ok(front.floors.flat().every((o) => o.balcony !== 'solid'), String(seed));
  }
});

test('Nos. 43 to 47 have a window, a door and a window under one roof and the last door under its own', () => {
  const walls = openings(new MeshKit(), houses.find((h) => h.seed === 1679807748)!, 2026).filter((s) => s.floors.flat().length && s.floors[0][0].y0 < 0.9 && (Math.abs(s.l - 5.6) < 0.05 || Math.abs(s.l - 4.89) < 0.05));
  assert.deepEqual(walls.map((s) => s.floors[0].map((o) => o.pane)), [['casement', 'door', 'casement'], ['door']]);
});

test('the raised rear of Nos. 43 to 47 reaches as far to the street as the laser of 2024 has it', () => {
  const parts = parreirasRow(houses.find((h) => h.seed === 1679807748)!).front!.profile!.parts!;
  const inside = (ring: readonly (readonly number[])[], x: number, z: number) => ring.reduce((odd, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax ? !odd : odd; }, false);
  // 0.6 m before the old wall line the laser has 26.1 to 26.5 m, 2 m before it 23.4 to 23.7
  for (const [x, z, part] of [[-552.3, 927.6, 2], [-549, 925.1, 2], [-551.5, 928.7, 0], [-546.5, 925, 1]] as const) assert.deepEqual(parts.map((p, i) => inside(p.ring, x, z) ? i : -1).filter((i) => i >= 0), [part], `${x} ${z}`);
  // the planes are counted from the first corner, it stays where the slice has it
  assert.deepEqual(parts[2].ring[0], [-547.6, 923.3]);
});

test('the yard wall closes the gap between Nos. 41 and 43 and the garden wall goes on along the street', () => {
  const kit = new MeshKit(); buildHouse(kit, houses.find((h) => h.seed === 1679807748)!, 2026, 0);
  const near = (finish: string, x: number, z: number) => { const p = kit.finish().get(finish)!.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => Math.hypot(p.getX(i) - x, p.getZ(i) - z)).some((d) => d < 0.4); };
  assert.ok(near('limeCream', -553, 935.1));
  assert.ok(near('plaster', -505, 902.8));
});
