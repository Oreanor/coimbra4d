import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { dice } from './dice.ts';

// A house with an upper floor over one of its two rooms, the «meio sobrado»: Trindade 2002, p. 72 (PDF 68: over the room behind, or, in the better places, over the one on the street) and the drawing on p. 76
// (PDF 72). In the crown's register of 1395 it is 2 of about 87 houses (PDF 152-153; 87 from the shares on p. 126), in the town's of 1532 a house and a stable (PDF 170-171). Houses deeper than 10.5 m have a lower part behind in houses.ts (`cut`);
// these are the shallower ones, free on both sides, so more of them stand on the edges of the town. The share is a guess by the 2 of 87. Ticket 1137, dossiers/era-details.md.
type P = readonly [number, number];
export const SHARE = 0.9; // (of the shallow houses free on both sides, 26 to 56 in a town: with it 1 to 2.5 % of all houses are such. It was 0.16 before every party wall was measured, ticket 1244)
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Which room has the upper floor, if this house is one of these. */
export function halfFloor(h: House, year: number): 'street' | 'behind' | undefined {
  if (year < 1300 || year > 1700 || h.floors !== 2 || (h.kind !== 'house' && h.kind !== 'shop')) return;
  if (h.open || h.onWall || h.beside || h.joined?.some(Boolean) || h.d < 6 || h.d > 10.5 || h.w < 3 || (h.outline && h.outline.length !== 4)) return;
  if (dice(h.seed, 111) >= SHARE) return;
  return dice(h.seed, 112) < 0.5 ? 'street' : 'behind';
}

/** The house in two parts, each under a roof of its own: the lower one leans on the wall of the other. */
export function meioSobrado(h: House, year: number, look: Look): Look {
  const over = halfFloor(h, year);
  if (!over || look.splitVolumes || look.posts || look.second || look.setback || look.formEarly || look.retained || look.floors.length !== 2) return look;
  const at = over === 'street' ? mix(0.5, 0.58, dice(h.seed, 113)) : mix(0.44, 0.52, dice(h.seed, 113)), rooms = look.holes;
  // (the lean-to stays under the eaves of the higher part)
  const lean = h.d * (over === 'street' ? 1 - at : at), pitch = Math.min(look.roof.pitch, (look.floors[1] - 0.45) / lean);
  const low: Look = { ...look, floors: look.floors.slice(0, 1), jetty: 0, chimneys: 0, dormer: false, stair: undefined, low: undefined, wall: look.low ?? look.wall };
  // (the room upstairs looks out behind, if over the one behind: its wall to the street is under the lean-to)
  const light = (row: ReturnType<Look['holes']>, needed: boolean): ReturnType<Look['holes']> => row.length || !needed ? row : [{ u: 0, half: 0.34, y0: 0.95, y1: 1.72, pane: 'shutter', colour: 'timber' }];
  return { ...look, splitVolumes(ring: P[]) {
    const line = (t: number): [P, P] => [0, 1].map((s) => { const a = ring[s], b = ring[3 - s]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] as P; }) as [P, P], [p, q] = line(at);
    const front: Look = { ...(over === 'street' ? look : low), splitVolumes: undefined, holes: (s, i, l) => s.edge === 2 ? [] : rooms(s, i, l), roof: over === 'street' ? { ...look.roof, flushEnd: 2 } : { ...look.roof, form: 'shed', pitch, flushEnd: 2 } };
    const back: Look = { ...(over === 'street' ? low : { ...look, jetty: 0, stair: undefined }), splitVolumes: undefined, room: 0, door: undefined, holes: (s, i, l) => s.edge === 0 ? [] : light(rooms(s, i, l), s.edge === 2 && i === 1), roof: over === 'street' ? { ...look.roof, form: 'shed', shedBack: true, pitch, flushEnd: 0 } : { ...look.roof, flushEnd: 0 } };
    return [{ ring: [ring[0], ring[1], q, p], look: front }, { ring: [p, q, ring[2], ring[3]], look: back }];
  } };
}
