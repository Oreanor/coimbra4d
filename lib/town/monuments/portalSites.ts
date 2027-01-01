import type { Town } from '../city.ts';
import { GATE_AXIS, layWing, lean } from './palaceLines.ts';

export const pedroAxis = -35.8;
export const pedroBase = -1.74 + .0107 * 32 - .0169 * pedroAxis + .63;
export const pedroStep = (Math.min(7.21, pedroBase + 6.93) - pedroBase) / 7;

/** The moved portal was first drawn too small. By the laser's eaves the photograph portugal-96 puts its cornice 5.5 m and the shield 8.3 m over the sill,
 *  and the elevations DES.00041306 and 41359 make it 5.2-5.4 m wide: a sixth more than drawn, evenly (dossiers/porta-ferrea-size.md). */
export const pedroGrow = 1.17;
export const pedroUp = (y: number) => pedroBase + (y - pedroBase) * pedroGrow;

// Each statue has its own near mesh. A figure stands at x in the frame
// of the carved front. y is measured up from the common palace datum.
// Heights come from the casts, see dossiers/portal-sculpture.md.
type Statue = { front: string; x: number; y: number; depth: number; height: number; /** by how much the cast is made smaller: the gate itself was first drawn too large (portaFerreaFrame.ts) */ scale?: number };
const street = 'ferrea-street-carving', court = 'ferrea-court-carving', pedro = 'sao-pedro-carving';
const sized = (height: number, scale: number) => ({ height: height * scale, scale });
const low = { front: street, y: 3.478, depth: .6 }, inner = { front: court, y: 3.478, depth: .6 };
const royal = { x: 0, depth: .847 }, crest = { x: 0, y: 11.598, depth: .756 };
const support = { front: pedro, y: pedroUp(pedroBase + 1.36 * pedroStep), depth: .56 * 1.1, ...sized(2.51, pedroGrow) };
const seat = { front: pedro, y: pedroUp(pedroBase + 4.79 * pedroStep + .037), depth: .5 * 1.1, ...sized(1.46, pedroGrow) };
export const portalStatues: Record<string, Statue> = {
  'ferrea-law': { ...low, x: -2.83, ...sized(1.69, .911) },
  'ferrea-medicine': { ...low, x: 2.83, ...sized(1.74, .911) },
  'ferrea-theology': { ...inner, x: -2.635, ...sized(1.57, .9) },
  'ferrea-canons': { ...inner, x: 2.635, ...sized(1.55, .9) },
  'ferrea-dinis': { ...royal, front: street, y: 8.2, ...sized(1.73, .91) },
  'ferrea-joao': { ...royal, front: court, y: 8.08, ...sized(1.75, .85) },
  'ferrea-university': { ...crest, front: street, ...sized(1.68, .893) },
  'ferrea-wisdom': { ...crest, front: court, ...sized(1.83, .82) },
  'pedro-support-left': { ...support, x: -1.41 * pedroGrow },
  'pedro-support-right': { ...support, x: 1.41 * pedroGrow },
  'pedro-seated-left': { ...seat, x: -1.62 * pedroGrow },
  'pedro-seated-right': { ...seat, x: 1.62 * pedroGrow },
};

/** Three groups of applied sculpture. Keep the fine mesh local to the
 * portal instead of the centre of the 118 m palace. The host already
 * supplies the pavement, collision, name and distant silhouettes. */
export function portalSites(town: Town) {
  const add = (host: string, id: string, offset: number, along: number, angle: number, w: number, h: number) => {
    const m = town.monuments.find(it => it.id === host);
    if (!m) return;
    const t = m.turn * Math.PI / 180, nx = Math.sin(t), nz = -Math.cos(t);
    town.monuments.push({
      id, kind: 'portalCarving', site: m.site, from: Math.max(m.from, id === 'sao-pedro-carving' ? 1860 : 1634),
      to: m.to, model: 'fine', trust: 'restored', floor: m.floor, floorFrom: m.id,
      at: [m.at[0] + nz * offset + nx * along, m.at[1] - nx * offset + nz * along],
      turn: (m.turn + angle + 360) % 360, size: [w, 1.32, h], look: { pad: false, open: true },
      source: 'Applied sculpture, reconstructed from the photographs in dossiers/portal-closeups.md',
    });
    const front = town.monuments.at(-1)!;
    const angleRad = front.turn * Math.PI / 180;
    for (const [key, statue] of Object.entries(portalStatues)) {
      if (statue.front !== id) continue;
      town.monuments.push({
        ...front, kind: 'portalStatue', id: key,
        at: [front.at[0] - Math.cos(angleRad) * statue.x, front.at[1] - Math.sin(angleRad) * statue.x],
        size: [1.32 * Math.max(1, statue.scale ?? 1), 1.32 * Math.max(1, statue.scale ?? 1), statue.y + statue.height + .09],
      });
    }
  };
  // The fronts stand on their true lines, a little askew to the court.
  add('porta-ferrea', 'ferrea-street-carving', 0, layWing(45.4, -82.5)[0] - 45.4, -lean(45.4, -82.5), 9.2, 12.9);
  add('porta-ferrea', 'ferrea-court-carving', GATE_AXIS.street - GATE_AXIS.court, layWing(32.4, GATE_AXIS.court)[0] - 45.4, 180 - lean(32.4, GATE_AXIS.court), 8.6, 12.9);
  // São Pedro is drawn at (32.4, -35.8) in the palace frame, the
  // university-ranges origin is (-11.8, 2.6). Its normal is local -x.
  if (town.year >= 1860) add('university-ranges', 'sao-pedro-carving', layWing(32.4, pedroAxis)[0] + 11.8, pedroAxis - 2.6, 90 - lean(32.4, pedroAxis), 5.5, 8.7);
}
