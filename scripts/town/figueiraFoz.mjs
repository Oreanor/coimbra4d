import {readFileSync} from 'node:fs';

// 2026 only. Keep the three fronts on the same line, including their two
// common corners. The measured wall is between the cadastral footprint and
// the automatic pavement extension. See dossiers/today/rua-da-figueira-da-foz.
const rows = JSON.parse(readFileSync(new URL(
  '../../sites/coimbra-timeline/data-in/figueira-foz-2026.json', import.meta.url
), 'utf8'));

export function figueiraFoz(plots) {
  for (const {no, before} of rows) {
    const o = plots[no];
    if (!o || o.front || o.seen || o.cleared || o.edge != null ||
        JSON.stringify(o.ring) !== JSON.stringify(before)) return;
  }
  for (const {no, edge, floors, front} of rows) {
    const [left, right] = front.profile.measured.outline;
    const ring = plots[no].ring.slice();
    ring[edge] = left.slice();
    ring[edge + 1] = right.slice();
    plots[no] = {...plots[no], ring, edge, floors, front: structuredClone(front)};
  }
}
