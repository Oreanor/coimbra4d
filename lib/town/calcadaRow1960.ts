import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P } from './city.ts';
import { wallOf } from './castro479.ts';
import { plan } from './surveyKit.ts';

// The row of the Bairro Sousa Pinto under the Calçada Martim de Freitas, 37 to 57, as portugal-866 (after 1959) has it where it is not the row of today. The camera of the picture is worked out from the
// corners of the plan together with the heights the panoramas of today gave (ticket 1251): the two houses by the square come out to 0.15 m, those farther off to some 0.4 m.
// No. 37 had two storeys under tiles, the dark third one is later. Nos. 39-47 share one cornice, today as well; over it stood an attic, with three small windows on 39-41 and a tiled eaves on 43-47, where
// the balusters are now. 55-57 was hipped on three sides. The chimneys stand where the picture has them; how deep they go behind the gable is a guess.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/arcos-do-jardim.md.

export const ROW = { two: 798095700, attic: 1416250380, tall: 724762912, low: 476089143, end: 1117372914 } as const;
/** The cornice that 39-41 and 43-47 share, and the top of the attic over it. */
export const CORNICE = 93.75, ATTIC = 95.05;
/** 37: its eaves, and the ridge so far behind the street. */
export const LOW = { belt: 87, eaves: 90.5, ridge: 92.1, back: 6 } as const;
/** The three windows in the attic of 39-41: metres from its left corner, half the breadth, over the sea. */
export const ATTIC_WINDOWS = [[1.8, 0.33], [3.1, 0.34], [4.5, 0.35]] as const, ATTIC_LIGHT = [94.12, 94.76] as const;
type Chimney = { wall: number; from: number; to: number; foot: number; top: number; deep: number; slots?: number; low?: true };
/** Along the gable towards the square, from the street backwards. */
export const CHIMNEYS: Readonly<Record<number, readonly Chimney[]>> = {
  [ROW.tall]: [{ wall: 1, from: 4.46, to: 5.34, foot: 95.6, top: 97.1, deep: 0.55, slots: 4 }, { wall: 1, from: 6.97, to: 7.5, foot: 95.2, top: 96.9, deep: 0.55, slots: 2 }, { wall: 0, from: 4.1, to: 4.65, foot: 95, top: 96, deep: 1.3, low: true }],
  [ROW.low]: [{ wall: 1, from: 4.32, to: 4.84, foot: 92.1, top: 93.55, deep: 0.5, slots: 2 }, { wall: 1, from: 2.8, to: 3.65, foot: 91.5, top: 92.4, deep: 0.5, low: true }],
};

export function calcadaRow1960Plot(h: House): House {
  const o = h.outline as P[] | undefined, f = h.front, p = f?.profile; if (!h.drawnAs || !o || !f || !p) return h;
  const under = (eaves: number, ridge: number, slopes: ReturnType<ReturnType<typeof plan>['pitch']>[], more: object): House => ({ ...h, front: { ...f, roof: 'eaves', ...more, profile: { eaves, ridge, fullDepth: true, measured: { outline: o, roof: { slopes, groups: [slopes.map((_, i) => i)] } } } } });
  if (h.seed === ROW.two) {
    const g = plan(o), k = (LOW.ridge - LOW.eaves) / LOW.back;
    return { ...under(LOW.eaves, LOW.ridge, [g.pitch(LOW.eaves, k), g.pitch(LOW.ridge + k * LOW.back, -k)], { topWall: undefined, rows: ['wllw'], rowRise: [0.3], storeyWeights: [LOW.belt - h.floor, LOW.eaves - LOW.belt], upperTop: 2.9, tileLip: [0] }), floors: 2 };
  }
  if (h.seed === ROW.attic) return { ...h, front: { ...f, parapetHeight: ATTIC - 0.08 - p.eaves, parapetPanels: undefined } };
  if (h.seed === ROW.tall) {
    const g = plan(o), [first = 1, second = 1] = f.storeyWeights ?? [];
    return under(ATTIC, 96.4, [g.pitch(ATTIC, 0.25), g.pitch(96.4 + 0.38 * 5.4, -0.38)], { parapetHeight: undefined, storeyWeights: [first, second, ATTIC - h.floor - first - second], upperTop: 2.3, tileLip: [0] });
  }
  if (h.seed === ROW.end) return under(88.9, 90.7, [[1, 0.7], [2, 0.42], [3, 0.42], [4, 0.9]].map(([edge, k]) => plan(o, edge).pitch(88.9, k, 0, o[0])), { shapedEnd: undefined, tileLip: [1, 2, 3, 4] });
  return h;
}

/** A plastered shaft; under its slab a row of narrow mouths, or nothing when it is low. */
function chimney(kit: MeshKit, h: House, { wall, from, to, foot, top, deep, slots, low }: Chimney, detail: number) {
  const w = wallOf(kit, h.outline!, wall), d1 = wall ? -0.03 : -deep + 0.55, d0 = wall ? -deep : -deep; kit.material = low ? 'terracottaBrown' : 'white';
  if (!slots || detail > 1) { w.slab(from, to, foot, top, d0, d1); return; }
  const mouth = top - 0.36; w.slab(from, to, foot, mouth, d0, d1); w.slab(from - 0.05, to + 0.05, top - 0.07, top, d0 - 0.05, d1 + 0.05);
  const step = (to - from - 0.09) / slots; for (let i = 0; i <= slots; i++) w.slab(from + i * step, from + i * step + 0.09, mouth, top - 0.07, d0, d1);
  kit.material = 'dark'; w.slab(from + 0.09, to - 0.09, mouth, top - 0.07, d0 + 0.12, d1 - 0.12);
}

export function calcadaRow1960Trim(kit: MeshKit, h: House, detail: number) {
  if (!h.drawnAs || !h.outline) return; const save = kit.material;
  for (const c of CHIMNEYS[h.seed] ?? []) chimney(kit, h, c, detail);
  if (h.seed === ROW.attic && detail < 2) {
    const w = wallOf(kit, h.outline, 0), [y0, y1] = ATTIC_LIGHT;
    for (const [u, half] of ATTIC_WINDOWS) {
      kit.material = 'glass'; w.panel(u - half, u + half, y0, y1, 0.05); kit.material = 'white';
      for (const v of [u - half, u - 0.025, u + half - 0.05]) w.block(v, v + 0.05, y0, y1, 0.05, 0.08);
      for (const y of [y0, y1 - 0.05]) w.block(u - half, u + half, y, y + 0.05, 0.05, 0.08);
    }
  }
  if (h.seed === ROW.tall) { const w = wallOf(kit, h.outline, 0); kit.material = h.front?.band ?? 'white'; w.block(0, w.l, CORNICE - 0.3, CORNICE - 0.12, 0, 0.14); w.block(0, w.l, CORNICE - 0.12, CORNICE, 0, 0.3); }
  kit.material = save;
}
