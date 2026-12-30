import {readFileSync} from 'node:fs';

// 2026 only. See Rua da Sofia, courts-2026.md for the wall separating the
// small return of 7208 from the court and the three heights behind 7344.
const rows = JSON.parse(readFileSync(new URL(
  '../../sites/coimbra-timeline/data-in/sofia-courts-2026.json', import.meta.url
), 'utf8'));

export function sofiaCourts(plots) {
  for (const {no, before, edge, floors, front} of rows) {
    const o = plots[no];
    if (!o || o.front || o.edge != null || o.seen || o.cleared ||
        JSON.stringify(o.ring) !== JSON.stringify(before)) continue;
    plots[no] = {...o, edge, floors, sure:true, front:structuredClone(front)};
  }
}
