import type { Town } from '../city.ts';
import type { Subject } from './portalFigures.ts';

export const pedroAxis = -35.8;
export const pedroBase = -1.74 + .0107 * 32 - .0169 * pedroAxis + .63;
export const pedroStep = (Math.min(7.21, pedroBase + 6.93) - pedroBase) / 7;

// Each statue has its own near mesh. A figure stands at x in the frame
// of the carved front. y is measured up from the common palace datum.
type Statue = { front: string; x: number; y: number; depth: number; height: number; subject: Subject; side?: number };
const street = 'ferrea-street-carving', court = 'ferrea-court-carving', pedro = 'sao-pedro-carving';
const niche = { y: 3.066, depth: .633, height: 1.934 };
const royal = { x: 0, y: 8.813, depth: .847, height: 2.13 };
const crest = { x: 0, y: 12.86, depth: .756, height: 1.447 };
const support = { front: pedro, y: pedroBase + 1.353 * pedroStep, depth: .607, height: 2.463 * pedroStep };
const seat = { front: pedro, y: pedroBase + 4.79 * pedroStep + .118, depth: .417, height: 1.493 };
export const portalStatues: Record<string, Statue> = {
  'ferrea-law': { ...niche, front: street, x: -3.155, subject: 'law' },
  'ferrea-medicine': { ...niche, front: street, x: 3.155, subject: 'medicine' },
  'ferrea-theology': { ...niche, front: court, x: -2.955, subject: 'theology' },
  'ferrea-canons': { ...niche, front: court, x: 2.955, subject: 'canons' },
  'ferrea-dinis': { ...royal, front: street, subject: 'dinis' },
  'ferrea-joao': { ...royal, front: court, subject: 'joao' },
  'ferrea-university': { ...crest, front: street, subject: 'university' },
  'ferrea-wisdom': { ...crest, front: court, subject: 'wisdom' },
  'pedro-support-left': { ...support, x: -1.41, subject: 'support', side: -1 },
  'pedro-support-right': { ...support, x: 1.41, subject: 'support', side: 1 },
  'pedro-seated-left': { ...seat, x: -1.579, subject: 'seated', side: -1 },
  'pedro-seated-right': { ...seat, x: 1.579, subject: 'seated', side: 1 },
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
        size: [1.32, 1.32, statue.y + statue.height + .09],
      });
    }
  };
  add('porta-ferrea', 'ferrea-street-carving', 0, 0, 0, 9.2, 12.3);
  add('porta-ferrea', 'ferrea-court-carving', 0, -13, 180, 8.6, 12.3);
  // São Pedro stands at (32.4, -35.8) in the palace frame, the
  // university-ranges origin is (-11.8, 2.6). Its normal is local -x.
  if (town.year >= 1860) add('university-ranges', 'sao-pedro-carving', 44.2, pedroAxis - 2.6, 90, 4.7, 7.4);
}
