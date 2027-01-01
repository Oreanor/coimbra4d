// A building may be more than its record in data/monuments.json: the app adds the order of a front, the figures in its niches, a wing as records of their own
// (lib/town/monuments/*Sites.ts, called by cities/<city>/restore.ts). Whoever looks at a building by its id has to put them all together.

/** The monuments of one year as the app has them after its own repairs: the records by id, and to each building of data/monuments.json the parts added to it. */
export function shownIn(all, town, restore) {
  const known = new Set(all.map((m) => m.id)), { year } = town;
  // only what stands that year, as in a baked town: a part is hung on the first record of its kind, and that may be of another century
  town.monuments = structuredClone(all.filter((m) => (m.from ?? -Infinity) <= year && year < (m.to ?? Infinity)));
  restore(town);
  const shown = new Map(town.monuments.map((m) => [m.id, m])), parts = new Map(), lost = [];
  for (const m of town.monuments) {
    if (known.has(m.id)) continue;
    // a part says whose floor it stands on; a wing that is a copy of its building's record has its kind, its place and its first year
    const host = known.has(m.floorFrom) ? shown.get(m.floorFrom) : town.monuments.find((o) => known.has(o.id) && o.kind === m.kind && o.site === m.site && o.from === m.from);
    if (!host) { lost.push(m.id); continue; }
    if (!parts.has(host.id)) parts.set(host.id, []);
    parts.get(host.id).push(m);
  }
  return { shown, parts, lost };
}
