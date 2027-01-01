import type { Town } from '../city.ts';

/** The marbles of Claude Laprade's workshop at Via Latina and the two statues of Wisdom. x, z in the frame of the host: from the middle
 * of its front and out of it. Metres, see dossiers/via-latina-sculpture.md. Every figure is a mesh of its own, near at hand only. The host
 * draws the masses for the distance. */
export const PORTICO = { x: 1.75, z: -2.3, deck: 3.6, back: -4.1, ridge: 15.6 };
export const GATE = { x: -10, z: -4.6, fan: 2.6 };
const group = { host: 'via-latina', x: PORTICO.x, z: PORTICO.z + PORTICO.back, turn: 0, size: [3.2, 1.6, 10.7] as const };
const gable = { host: 'via-latina', x: PORTICO.x, z: PORTICO.z, turn: 0 };
type Marble = { host: string; x: number; z: number; turn: number; size: readonly [number, number, number] };
export const viaLatinaMarbles: Record<string, Marble> = {
  'via-latina-frame': group, 'via-latina-king': group, 'via-latina-atlas-left': group, 'via-latina-atlas-right': group,
  'via-latina-fortitude': group, 'via-latina-justice': group, 'via-latina-putti': group,
  'via-latina-arms': { ...gable, size: [2.6, .7, 14.7] }, 'via-latina-scrolls': { ...gable, size: [8.7, .4, 13.4] },
  'via-latina-wisdom': { ...gable, size: [1.1, .9, 17.6] }, 'via-latina-urns': { ...gable, size: [12.4, 1.3, 16.7] },
  'minerva-wisdom': { host: 'minerva-stair', x: GATE.x, z: GATE.z, turn: -90, size: [1.1, .9, 6] },
};

export function viaLatinaSites(town: Town) {
  for (const [id, { host, x, z, turn, size }] of Object.entries(viaLatinaMarbles)) {
    const m = town.monuments.find(it => it.id === host);
    if (!m || m.look?.state === 'old') continue;
    const t = m.turn * Math.PI / 180, nx = Math.sin(t), nz = -Math.cos(t);
    town.monuments.push({
      id, kind: 'viaLatinaMarble', site: m.site, from: m.from, to: m.to, model: 'fine', trust: 'restored', floor: m.floor, floorFrom: m.id,
      at: [m.at[0] + nz * x + nx * z, m.at[1] - nx * x + nz * z], turn: (m.turn - turn + 360) % 360, size, look: { pad: false, open: true },
      source: 'Carved after the plates of Marques Abreu and the photographs listed in dossiers/via-latina-sculpture.md',
    });
  }
}
