import test from 'node:test';
import assert from 'node:assert/strict';
import { bayAt, bayPitch, facadeBays, layouts, buildTypicalHouse, type LayoutId, type TypicalHouse } from '../lib/architecture/index.ts';
import { MeshKit } from '../lib/town/build.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { profiles } from '../cities/coimbra/architecture.ts';
import { houseProfile } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import type { Side } from '../lib/town/houses.ts';
import { prepare, type Input } from '../scripts/city/project.ts';
import { readFileSync } from 'node:fs';

test('Local profiles keep the historic spacing of window axes', () => {
  const pitch = Object.fromEntries(Object.entries(profiles).map(([id, p]) => [id, bayPitch(p)]));
  assert.deepEqual(pitch, {
    roman: [2.9, 3.7], andalusi: [3.4, 4.6], medieval: [2.3, 3.1], modest: [2.2, 3.1],
    iron: [2, 2.6], villa: [2.8, 3.6], block: [2.9, 3.7], farm: [3, 4],
  });
  assert.deepEqual(bayPitch({layout: 'regularFront', pitch: [3, 4]}), [3, 4]);
  assert.deepEqual(layouts.regularFront.pitch, [2.2, 3.1]);
});

test('Generic houses and dedicated builders remain distinguishable', () => {
  const h: House = { at: [0, 0], turn: 0, w: 5, d: 8, floor: 0, foot: 0, floors: 1, seed: 1, kind: 'house' };
  assert.deepEqual(houseProfile(h, 650), { builder: 'reused', style: 'roman', layout: 'broadBays' });
  assert.deepEqual(houseProfile({ ...h, built: 2000 }, 2026), { builder: 'pavilion' });
  assert.deepEqual(houseProfile({ ...h, kind: 'hall', built: 2000 }, 2026), { builder: 'hall' });
  assert.deepEqual(houseProfile({ ...h, built: 2000, floors: 5 }, 2026),
    { builder: 'block', style: 'block', layout: 'apartment' });
});

test('The same profile can serve another city with its own local spacing', () => {
  const local = { layout: 'regularFront', pitch: [2, 2] } as const;
  const { n, door } = facadeBays(local, 10.5, 23, true);
  assert.equal(n, 5);
  assert.equal(door, 2);
  assert.deepEqual(Array.from({ length: n }, (_, i) => +bayAt(10.5, n, i).toFixed(8)), [-4, -2, 0, 2, 4]);
  assert.deepEqual(facadeBays(local, 1.5, 23), { n: 1, door: 0 });
});

const plot: TypicalHouse = {
  at: [0, 0], turn: 180, floor: 0, foot: 0, w: 10, d: 9, seed: 103, floors: 2, kind: 'house',
};

test('Two cities share a facade layout but choose their own walls, windows, roofs and details', () => {
  const data: Input = JSON.parse(readFileSync('cities/demo/project.json', 'utf8'));
  const front = { face: 'front', first: true } as Side;
  function draw(id: string, architecture: Input['architecture']) {
    const town = prepare({ ...data, id, architecture }, '/test').towns[1];
    const site = JSON.parse(JSON.stringify(town.houses.find(h => h.profile?.layout === 'regularFront'))) as House;
    const kit = new MeshKit();
    const look = buildTypicalHouse(kit, site.profile!, site, 0);
    const parts = kit.finish();
    assert.ok(parts.has(look.wall));
    assert.ok(parts.has(look.roof.tile));
    for (const [material, geometry] of parts) {
      assert.ok(Object.hasOwn(PALETTE, material));
      assert.ok(geometry.getAttribute('position').array.every(Number.isFinite));
      geometry.dispose();
    }
    return { wall: look.wall, roof: look.roof.form, tile: look.roof.tile, pitch: look.roof.pitch,
      chimneys: look.chimneys, dormer: look.dormer, upper: look.holes(front, 1, site.w),
      doors: look.holes(front, 0, site.w).filter(h => h.pane === 'door') };
  }
  const a = draw('first', { regularFront: { walls: ['stone'], roofs: ['hip'], tiles: ['slate'],
    windows: ['casement'], chimneyShare: 1, dormerShare: 1 } });
  const b = draw('second', { regularFront: { walls: ['white'], roofs: ['flat'],
    windows: ['shutter'], chimneyShare: 0, dormerShare: 1 } });
  assert.deepEqual([a.wall, a.roof, a.tile, a.chimneys, a.dormer], ['stone', 'hip', 'slate', 1, true]);
  assert.deepEqual([b.wall, b.roof, b.tile, b.pitch, b.chimneys, b.dormer], ['white', 'flat', 'gravel', 0, 0, false]);
  assert.ok(a.upper.length && a.upper.every(h => h.pane === 'casement'));
  assert.ok(b.upper.length && b.upper.every(h => h.pane === 'shutter'));
  assert.ok(a.doors.length);
  assert.deepEqual(b.doors, a.doors);
});

test('Every generic profile produces a finite mesh at all three detail levels', () => {
  for (const layout of Object.keys(layouts) as LayoutId[]) {
    const site = { ...plot, kind: layout === 'closedFront' ? 'court' as const : plot.kind };
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit();
      const look = buildTypicalHouse(kit, { layout }, site, detail);
      assert.equal(look.floors.length, site.floors);
      const parts = kit.finish();
      assert.ok(parts.size, layout);
      for (const [material, geometry] of parts) {
        assert.ok(Object.hasOwn(PALETTE, material), layout + ' / ' + material);
        const positions = geometry.getAttribute('position');
        assert.ok(positions.count > 0 && positions.array.every(Number.isFinite), layout);
        geometry.dispose();
      }
    }
  }
});

test('Regional palettes and roof forms work at every detail level for all eight layouts', () => {
  for (const layout of Object.keys(layouts) as LayoutId[]) {
    for (const form of ['eaves', 'gable', 'hip', 'flat'] as const) {
      for (const detail of [0, 1, 2] as const) {
        const kit = new MeshKit();
        const look = buildTypicalHouse(kit, { layout, variant: {
          walls: ['stone'], roofs: [form], tiles: ['slate'], windows: ['sash'], chimneyShare: 1, dormerShare: 1,
        } }, plot, detail);
        assert.equal(look.roof.form, form);
        assert.equal(look.wall, 'stone');
        const parts = kit.finish();
        assert.ok(parts.size);
        for (const [material, geometry] of parts) {
          assert.ok(Object.hasOwn(PALETTE, material), layout + ' / ' + material);
          assert.ok(geometry.getAttribute('position').array.every(Number.isFinite));
          geometry.dispose();
        }
      }
    }
  }
});

test('Local observations do not leak into a prototype with the same seed', () => {
  const look = buildTypicalHouse(new MeshKit(), {layout: 'narrowFront'}, {
    ...plot, at: [-305, 10], seed: 428547559, kind: 'shop',
  }, 0);
  assert.equal(look.streetJoinery, false);
  assert.throws(() => buildTypicalHouse(new MeshKit(), {layout: 'apartment', pitch: [0, 0]}, plot, 0), RangeError);
  assert.throws(() => buildTypicalHouse(new MeshKit(), {layout: 'lowRise'}, {...plot, floors: 0}, 0), RangeError);
});
