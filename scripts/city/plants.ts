import { LEAF_CELLS, type Species, type Form } from '../../lib/species.ts';
import { SQUARE } from '../../lib/plantData.ts';
import { dice } from '../../lib/town/dice.ts';
import type { Input } from './project.ts';

const forms: Form[] = ['dome', 'oval', 'candle', 'umbrella', 'willow', 'stems', 'olive', 'palm', 'shrub', 'wands', 'reeds', 'block', 'tiers'];
const colour = (s: string) => typeof s === 'string' && /^#[a-f0-9]{6}$/i.test(s);
export function checkSpecies(list: Species[]) {
  // One byte in plantData holds a five-bit species and a three-bit shape.
  if (!Array.isArray(list) || list.length > 32) throw new Error('Invalid species list');
  for (const s of list) {
    if (!s || typeof s.latin !== 'string' || !s.latin.trim() || !forms.includes(s.form) ||
        !Object.hasOwn(LEAF_CELLS, s.leaf) || !colour(s.colour) || !colour(s.bark) ||
        (s.flower !== undefined && !colour(s.flower)) || (s.plates !== undefined && s.plates !== true) ||
        ![s.height, s.spread, s.spray].every(n => Number.isFinite(n) && n > 0) ||
        !Number.isFinite(s.from) || s.from < 0 || s.from >= 1 ||
        (s.stem !== undefined && !(s.stem > 0 && s.stem < 0.5)) ||
        !Number.isInteger(s.shapes) || s.shapes < 1 || s.shapes > 8) throw new Error('Invalid species ' + s?.id);
  }
}

/** Match readPlants and keep each square and each shape together for instancing. */
export function packPlants(plants: NonNullable<Input['plants']>, species: Species[], ground: (x: number, z: number) => number) {
  const n = plants.length;
  if (n > 0xffffff) throw new Error('Too many plants');
  const bytes = Buffer.alloc(4 + n * 10);
  bytes.writeUInt32LE(n + 10 * 0x1000000);
  const rows = plants.map(p => {
    const [x, z] = p.at.map(m => Math.round(m * 10));
    const square = Math.floor((z/10 + 4096) / SQUARE) * 64 + Math.floor((x/10 + 4096) / SQUARE);
    const kind = species.findIndex(s => s.id === p.species) * 8 + (p.shape ?? 0);
    return { p, x, z, square, kind };
  }).sort((a,b) => a.square - b.square || a.kind - b.kind);
  rows.forEach(({ p, x, z, kind }, i) => {
    const height = Math.round((ground(...p.at) + 50) * 50);
    if (!Number.isFinite(height) || height < 0 || height > 65535) throw new Error('Invalid plant elevation ' + p.id);
    const seed = [...p.id].reduce((v, c) => Math.imul(v, 31) + c.charCodeAt(0), 0);
    bytes.writeInt16LE(x, 4 + 2*i);
    bytes.writeInt16LE(z, 4 + 2*n + 2*i);
    bytes.writeUInt16LE(height, 4 + 4*n + 2*i);
    bytes[4 + 6*n + i] = kind;
    bytes[4 + 7*n + i] = Math.round((p.size ?? 1) * 127);
    bytes[4 + 8*n + i] = Math.floor(dice(seed, 1) * 256);
    bytes[4 + 9*n + i] = Math.floor(dice(seed, 2) * 256);
  });
  return bytes;
}
