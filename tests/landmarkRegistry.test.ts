import assert from 'node:assert/strict';
import test from 'node:test';
import { oldTown } from '../src/world3d/landmarks/past.ts';
import {
  lookKey,
  lookOf,
  looksOf,
  PAST_LOOKS,
  tilesOfLooks,
  townOf,
} from '../src/world3d/landmarks/pastLooks.ts';
import {
  clearedByLandmark,
  freeUnderLandmarks,
  fromLandmarkFrame,
  LANDMARKS,
  landmarkDistance,
  landmarkGround,
  landmarkReach,
  landmarksNear,
  landmarksOnGround,
  landmarkSolidsAt,
  landmarkSolidsNear,
  stand,
  toLandmarkFrame,
} from '../src/world3d/landmarks/registry.ts';

test('landmark bounds, collision rings and ground stay in the same frame in every era', () => {
  for (const l of [...LANDMARKS, ...PAST_LOOKS.flatMap((look) => look.shows)]) {
    const [west, , north, east, , south] = l.bounds;
    const reach = landmarkReach(l);
    assert.ok(Number.isFinite(reach) && reach > 0, l.id);
    for (const x of [west, east])
      for (const z of [north, south]) {
        const point = fromLandmarkFrame(l, x, z);
        const [a, b] = toLandmarkFrame(l, ...point);
        assert.ok(Math.hypot(x - a, z - b) < 1e-6, l.id);
        assert.ok(landmarkDistance(l, ...point) < 1e-6, l.id);
        assert.ok(reach >= Math.hypot(x, z), l.id);
      }
    const outside = fromLandmarkFrame(l, east + 3, south + 4);
    assert.ok(Math.abs(landmarkDistance(l, ...outside) - 5) < 1e-6, l.id);
    assert.equal(
      landmarkGround(l, () => null),
      null,
      l.id,
    );
    assert.equal(
      landmarkGround(l, () => 25),
      25 - (l.sink ? 0 : (l.seat?.[2] ?? 0)),
      l.id,
    );
    for (const solid of l.collider) {
      assert.ok(
        solid.rings[0].length >= 3 && solid.rings.flat().every((p) => p.every(Number.isFinite)),
        l.id,
      );
    }
    const solid = l.collider[0];
    if (solid) {
      const [x, z] = solid.rings[0][0];
      assert.ok(landmarkSolidsNear(l, ...fromLandmarkFrame(l, x, z), 0.1).includes(solid), l.id);
    }
  }
});

test('each historical selection has a unique key and a chronologically ordered menu', () => {
  assert.equal(lookOf('missing@100'), null);
  assert.equal(lookOf(null), null);
  assert.equal(oldTown(null), null);
  for (const look of PAST_LOOKS) {
    assert.equal(lookOf(lookKey(look)), look);
    const years = looksOf(look.of).map((option) => option.year);
    assert.ok(years.includes(look.year));
    assert.deepEqual(
      years,
      [...new Set(years)].sort((a, b) => a - b),
    );
  }
});

test('visiting Coimbra in 1650 changes both landmarks and restores modern collision on return', (t) => {
  t.after(() => stand(null));
  const church = 'santa_cruz_coimbra',
    tower = 'coimbra_university_tower';
  const at = LANDMARKS.find((l) => l.id === tower)!.anchor;
  const nearby = () => landmarksNear(...at, 500).map((l) => l.id);
  assert.ok(clearedByLandmark(...at));
  assert.equal(freeUnderLandmarks(...at), false);
  assert.ok(landmarkSolidsAt(...at).some(({ landmark }) => landmark.id === tower));
  assert.deepEqual(townOf(tower), [tower, church]);
  const options = looksOf(church);
  const old = options.find((l) => l.year === 1650)!;
  assert.deepEqual(oldTown(old), { houses: 3, streets: 2 });
  assert.deepEqual(new Set(looksOf(tower).find((l) => l.year === 1650)!.shows), new Set(old.shows));
  const tiles = tilesOfLooks(options);
  assert.ok(tiles.length && tiles.every((tile) => /^14\/\d+\/\d+$/.test(tile)));
  stand(old, options);
  assert.ok(!nearby().includes(tower) && !nearby().includes(church));
  for (const l of old.shows) assert.ok(nearby().includes(l.id) && landmarksOnGround().includes(l));
  assert.ok(!landmarkSolidsAt(...at).some(({ landmark }) => landmark.id === tower));
  stand(null);
  assert.ok(nearby().includes(tower) && nearby().includes(church));
  assert.equal(landmarksOnGround(), LANDMARKS);
  assert.ok(landmarkSolidsAt(...at).some(({ landmark }) => landmark.id === tower));
});
