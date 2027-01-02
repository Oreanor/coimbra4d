import test from 'node:test';
import assert from 'node:assert/strict';
import { RESERVOIR, reservoirPoint } from '../lib/town/monuments/botanicReservoir.ts';
import { fileCoordinate, plantClearance } from '../scripts/town/plantClearance.mjs';

test('a stem rounded across a grid boundary cannot be stored inside a wall or path', () => {
  const town = {
    walls: [
      {
        line: [
          [64, 0],
          [64, 5],
        ],
        thick: 0.1,
      },
    ],
    streets: [
      {
        kind: 'lane',
        line: [
          [-5, -64],
          [0, -64],
        ],
        width: 0.1,
      },
    ],
    monuments: [],
  };
  const collision = plantClearance(town, 1500);
  assert.equal(collision(63.94, 2), null);
  assert.equal(collision(fileCoordinate(63.94, 7), 2), 'wall');
  assert.equal(collision(-2, fileCoordinate(-64.06, 7)), 'road');
  assert.equal(collision(63.99, 2), 'wall');
  assert.equal(collision(64, 5.2), null);
});

test('open grounds keep their trees, the true outline takes precedence over a building box', () => {
  const plot = { at: [0, 0], turn: 0, size: [10, 10] };
  const collision = plantClearance(
    {
      walls: [],
      streets: [],
      monuments: [
        { ...plot, id: 'yard', kind: 'university' },
        { ...plot, id: 'garden', look: { open: true } },
        {
          ...plot,
          id: 'wing',
          outline: [
            [0, 0],
            [4, 0],
            [4, 4],
            [0, 4],
          ],
        },
      ],
    },
    1873,
  );
  assert.equal(collision(-2, 2), null);
  assert.equal(collision(2, 2), 'wing');
});

test('no tree is rooted under the ground that the reservoir in the Botanical Garden draws before its wall', () => {
  const reservoir = { id: 'botanic-reservoir', kind: 'botanicReservoir', at: RESERVOIR.at, turn: RESERVOIR.turn, size: [RESERVOIR.half * 2, 2] };
  const collision = plantClearance({ walls: [], streets: [], monuments: [reservoir] }, 2026);
  // on the level ground and on the bank, where two stood 0.9 and 1.3 m deep, and past the end of the wall
  for (const [x, z] of [[11.8, 3.5], [5.9, 6.2], [-24, 4], [0, 8.8]]) assert.equal(collision(...reservoirPoint(x, z)), 'botanic-reservoir', `${x} ${z}`);
  for (const [x, z] of [[0, 9.5], [28, 4]]) assert.equal(collision(...reservoirPoint(x, z)), null, `${x} ${z}`);
  assert.equal(plantClearance({ walls: [], streets: [], monuments: [] }, 1873)(...reservoirPoint(5.9, 6.2)), null);
});
