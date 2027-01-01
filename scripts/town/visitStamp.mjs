// What a survey of a house was signed with, and whether it still speaks of the house as it is now.
// A new relief lifts or lowers a whole house by a centimetre or two. That is no change of its front, so the levels are
// compared apart from the rest, each with the level the house had when it was looked at: small moves do not add up unseen.
//
//   node scripts/town/visitStamp.mjs     signs the entries of dossiers/today/facades.json that have no `body` yet
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

/** So far a level may move, m. The land by the walls is kept to 0.1 m, so there one step of it is let through. */
export const LEVEL = 0.05, LAND = 0.1;
export const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);

const near = (a, b, by) => Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((v, i) => near(v, b[i], by)) :
  typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= by + 1e-6 : a === b;
/** Two stamps { body, level } of one house: all but the levels is equal, and no level moved by more than the allowance. */
export const sameHouse = (signed, now) => !!signed?.body && signed.body === now.body &&
  Object.keys({ ...signed.level, ...now.level }).every(k => near(signed.level[k], now.level[k], k === 'land' ? LAND : LEVEL));

/** The stamp of a whole record of a town.json. `version` is the older one: every field to the last centimetre. */
export function stampOfRecord(house) {
  if (!house) return { version: digest(null), body: digest(null), level: {} };
  const { floor, foot, land, ...rest } = house;
  return { version: digest(house), body: digest(rest), level: { floor, foot, ...(land ? { land } : {}) } };
}
/** Does an entry { version, body?, level? } still hold? The older version counts as much as the newer pair. */
export const holds = (entry, now) => entry.version === now.version || sameHouse(entry, now);

/** Every small move there may have been, in metres, the smallest first. */
export const SHIFTS = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5].map(cm => cm / 100);

if (process.argv[1]?.replaceAll('\\', '/').endsWith('scripts/town/visitStamp.mjs')) {
  const file = 'sites/coimbra-timeline/dossiers/today/facades.json', text = readFileSync(file, 'utf8'), entries = JSON.parse(text);
  const houses = new Map(JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz'))).houses.map(h => [h.seed, h]));
  let signed = 0; const open = [];
  for (const e of entries) {
    if (e.body) continue;
    const now = stampOfRecord(houses.get(e.seed));
    if (e.version !== now.version) { open.push(e.no); continue; }
    e.body = now.body; e.level = now.level; signed++;
  }
  if (signed) writeFileSync(file, '[\n' + entries.map(e => '  ' + JSON.stringify(e)).join(',\n') + '\n]\n'); // one entry a line, as it was
  console.log(`Подписано ${signed}, было подписано ${entries.length - signed - open.length}` + (open.length ? `, дом изменился раньше подписи: ${open.join(', ')}` : ''));
}
