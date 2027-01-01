import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, P, Street } from '../lib/town/city.ts';
import { bandstand } from '../lib/town/monuments/bandstand.ts';
import { trainSections, tramSections } from '../lib/town/monuments/tram.ts';
import { pathOf } from '../lib/town/walls.ts';

// Tickets 335 and 477; dossiers: sites/coimbra-timeline/dossiers/bandstand.md and era-details.md
const data = <T,>(name: string) => JSON.parse(readFileSync(`data/${name}.json`, 'utf8')) as T;
const stands = data<Monument[]>('monuments').filter((m) => m.kind === 'bandstand'), streets = data<Street[]>('streets');
const at = (year: number) => stands.filter((m) => m.from <= year && (m.to ?? Infinity) > year);
const middle = (m: Monument): P => { const a = m.turn * Math.PI / 180, d = m.size[1] / 2; return [m.at[0] - Math.sin(a) * d, m.at[1] + Math.cos(a) * d]; };

test('one bandstand at a time: on the avenue until the move of 1934, then in the park', () => {
  assert.equal(at(1873).length, 0);
  for (const [year, x, z] of [[1934, -442.8, 161.8], [2026, -144.3, 508.5]] as const) {
    assert.equal(at(year).length, 1);
    const [u, v] = middle(at(year)[0]);
    assert.ok(Math.hypot(u - x, v - z) < 0.3, `${year}: ${u.toFixed(1)}, ${v.toFixed(1)}`);
  }
});

test('its heights are those of the laser survey, and its steps come down to the ground', () => {
  for (const m of stands) {
    const kit = new MeshKit();
    bandstand(kit, m, () => 0, 0, 2026);
    let top = -Infinity, front = -Infinity; const eaves: number[] = [];
    for (const [material, g] of kit.finish()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i); if (material === 'lead') top = Math.max(top, y);
        if (y < 0.4 && y > 0) front = Math.max(front, p.getZ(i));
        if (material === 'ironGreen' && Math.hypot(p.getX(i), p.getZ(i) + m.size[1] / 2) > 4.05) eaves.push(y);
      }
    }
    assert.ok(Math.abs(top - 9.71) < 0.25, `ball ${top.toFixed(2)}`);
    assert.ok(Math.abs(Math.min(...eaves) - 5.8) < 0.25, `eaves ${Math.min(...eaves).toFixed(2)}`);
    assert.ok(front > 0.9, `steps ${front.toFixed(2)}`);
  }
});

test('no house of the map is left on the bandstand of the park before it came there', () => {
  const open = data<{ id: string; bare?: boolean; from: number; to: number }[]>('gone-houses').find((g) => g.id === 'bandstand-park-open')!;
  assert.ok(open.bare && open.from <= 1904 && open.to === at(2026)[0].from);
});

test('the railway to Lousã runs unbroken from the station, clear of the bandstand and of the tram', () => {
  const now = streets.filter((s) => s.from <= 1934 && (s.to ?? Infinity) > 1934), trains = now.flatMap((s) => trainSections(s).map((t) => t.line)).sort((a, b) => a[0][0] - b[0][0]), bed = now.find((s) => s.id === 'linha-da-lousa-1906')!.line;
  assert.equal(trains.length, 2);
  assert.deepEqual(trains[0].at(-1), trains[1][0]);
  assert.deepEqual(trains[1].at(-1), bed[0]);
  for (const line of [...trains, bed.slice(0, 20)]) {
    const path = pathOf(line);
    assert.ok(path.nearest(middle(at(1934)[0])).away > 12);
    for (const way of now) for (const { line: tram } of tramSections(way)) {
      const own = pathOf(tram);
      for (let s = 0; s < path.length; s += 2) { const p = path.spot(s), q = own.spot(own.nearest([p.x, p.z]).s), away = Math.hypot(p.x - q.x, p.z - q.z); assert.ok(away > 3.2 || p.x < -500, `${way.id}: ${away.toFixed(1)} m at ${p.x.toFixed(0)}, ${p.z.toFixed(0)}`); }
    }
  }
});
