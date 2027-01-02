import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, Town } from '../lib/town/city.ts';
import { frontOf, onCalcada } from '../lib/town/fronts.ts';
import { buildHouse, styleOf } from '../lib/town/houses.ts';
import { isPavilion } from '../lib/town/pavilion.ts';

const read = (id: string) => JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town;

test('the known fronts of Rua Ferreira Borges each find their house', () => {
  for (const [id, year, least] of [['y1934', 1934, 20], ['today', 2026, 20]] as const) {
    const houses = read(id).houses, known = houses.filter((h) => !h.front && frontOf(h, year) && !frontOf(h, year)!.whole); // (whole: the palace of Bandeira de Neiva, another street; h.front: seen elsewhere on the tour, data-in/seen-2026.json)
    assert.ok(known.length >= least, `${year}: ${known.length} known fronts`);
    assert.ok(known.every(onCalcada), `${year}: a known front that is not on the main street: ${known.filter((h) => !onCalcada(h)).map((h) => h.at.join())}`);
    assert.equal(new Set(known.map((h) => frontOf(h, year))).size, known.length, `${year}: one front on two houses`);
  }
});
test('a narrow building that stands alone is a low pavilion, and never a tower', () => {
  const houses = read('today').houses, low = houses.filter((h) => isPavilion(h, 2026));
  assert.ok(low.length > 40, `${low.length} pavilions`); assert.ok(low.every((h) => h.floors === 1));
  // the one on the quay by the bridge is a building of its own now, by the laser and the photographs (ticket 528), and as low
  const quay = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as { id: string; at: [number, number]; size: number[] }[]).find((m) => m.id === 'quay-pavilion')!;
  assert.ok(quay && Math.hypot(quay.at[0] + 304, quay.at[1] - 288) < 8 && quay.size[2] < 5, 'none by the bridge');
});
test('a town is not rebuilt at once: in 1660 some houses of the old quarters keep their old fronts, in 1777 hardly any', () => {
  const plain = (h: House) => !h.built && (h.kind === 'house' || h.kind === 'shop'), share = (id: string) => { const all = read(id).houses.filter(plain); return all.filter((h) => h.old).length / all.length; };
  assert.ok(share('y1660') > 0.2 && share('y1660') < 0.45, `1660: ${share('y1660')}`); assert.ok(share('y1777') < 0.08, `1777: ${share('y1777')}`); assert.equal(share('y1873'), 0);
  const old = read('y1660').houses.filter((h) => h.old), then = new Set(old.map((h) => h.seed)), there = new Set(read('y1660').houses.map((h) => h.seed));
  assert.ok(old.every((h) => styleOf(h, 1660) === 'medieval')); assert.ok(read('y1777').houses.every((h) => !h.old || !there.has(h.seed) || then.has(h.seed)), 'a new front has turned old');
});
test('a house between the market square and the main street has a face to both: shops and windows, never a bare back', () => {
  for (const [id, year] of [['y1500', 1500], ['y1660', 1660], ['y1777', 1777], ['y1873', 1873], ['y1934', 1934], ['today', 2026]] as const) {
    let met = 0;
    for (const h of read(id).houses) {
      if (onCalcada(h) || !h.outline || (h.kind !== 'house' && h.kind !== 'shop')) continue;
      const sides = h.outline.map((p, i) => { const q = h.outline![(i + 1) % h.outline!.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { i, l, at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as [number, number], out: [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] as const }; });
      // (the row between the square and the street, whose backs are to the east)
      const back = sides.find((s) => s.i && s.l > 3.5 && s.at[0] < -288 && s.at[1] > -24 && s.at[1] < 140 && s.out[0] > 0.85 && onCalcada({ at: s.at, turn: Math.atan2(s.out[0], -s.out[1]) * 180 / Math.PI })); if (!back) continue;
      met++;
      const kit = new MeshKit(); buildHouse(kit, h, year, 0); const street = h.land ? [h.land[back.i]].flat()[0] : 0, tri = new THREE.Triangle(), out = new THREE.Vector3(), mid = new THREE.Vector3(); let shop = 0, above = 0;
      for (const [name, g] of kit.finish()) {
        if (!/glass|door|dark|timber|iron|leaf|shutter/i.test(name)) continue; const v = g.getAttribute('position'), index = g.getIndex();
        for (let k = 0, m = index ? index.count : v.count; k < m; k += 3) { const [a, b, c] = [0, 1, 2].map((j) => index ? index.getX(k + j) : k + j); tri.setFromAttributeAndIndices(v, a, b, c); tri.getNormal(out); tri.getMidpoint(mid); if (out.x * back.out[0] + out.z * back.out[1] < 0.9 || Math.abs((mid.x - back.at[0]) * back.out[0] + (mid.z - back.at[1]) * back.out[1]) > 0.7) continue; if (mid.y - (h.floor ?? 0) - street < 3.2) shop += tri.getArea(); else above += tri.getArea(); }
      }
      assert.ok(shop > 1.5 && above > (year < 1700 ? 0.6 : 1.5), `${year}: the house at ${h.at.join()} turns a bare wall to the street: ${shop.toFixed(1)} m2 of openings at the street, ${above.toFixed(1)} above`);
    }
    assert.ok(met >= (year < 1900 ? 5 : 9), `${year}: ${met} such houses`);
  }
});
