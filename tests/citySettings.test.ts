import test from 'node:test';
import assert from 'node:assert/strict';
import { CITY, CITY_ORIGIN } from '../cities/active.ts';
import { FORUM, HOME, nearTiles, SNAPSHOTS } from '../lib/coimbra.ts';
import { townAt, toLngLat } from '../lib/town/coordinates.ts';
import { YEARS } from '../lib/town/years.ts';
import { snapshotsFor } from '../lib/snapshots.ts';

test('Map overrides belong to the city even when epoch IDs coincide', () => {
  const other = snapshotsFor({
    timeline: [{ id: 'y1570', year: 1570 }, { id: 'today', year: 2026 }],
    maps: {
      standard: { width: 900, height: 600 },
      byEpoch: { today: { src: '/survey.webp', width: 500, height: 400 } },
    },
  });
  assert.deepEqual(other.map(s => s.sheet), [
    { id: 'y1570', src: '/y1570/map.webp', width: 900, height: 600 },
    { id: 'today', src: '/survey.webp', width: 500, height: 400 },
  ]);
  assert.equal(SNAPSHOTS.find(s => s.id === 'y1570')?.sheet.src, '/views/hoefnagel-1598.webp');
  assert.equal(SNAPSHOTS.find(s => s.id === 'today')?.sheet.width, 1800);
});

test('Coimbra settings preserve the existing tile grid and local axes', () => {
  assert.equal(FORUM, CITY_ORIGIN);
  assert.deepEqual(toLngLat(0, 0).map(n => +n.toFixed(6)), [-8.4257, 40.2091]);
  assert.deepEqual(HOME, { z: 14, x: 7808, y: 6190 });
  assert.equal(nearTiles().length, 22);
  const [x, z] = townAt(CITY.geography.nearCenter);
  assert.ok(Math.abs(x - 600) < 1 && Math.abs(z - 500) < 1);
});

test('Coimbra snapshots keep their historical folder names and order', () => {
  assert.equal(YEARS, CITY.timeline);
  assert.deepEqual(SNAPSHOTS.map(s => [s.id, s.year]), [
    ['aeminium', 100], ['y650', 650], ['qulumriya', 1000], ['kingdom', 1185],
    ['y1395', 1395], ['y1500', 1500], ['y1570', 1570], ['y1660', 1660],
    ['y1777', 1777], ['y1873', 1873], ['y1934', 1934], ['y1960', 1960], ['today', 2026],
  ]);
});
