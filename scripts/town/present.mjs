import { readFileSync } from 'node:fs';

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));

// Keep the transit survey independent of the streets that set the blocks and
// the frontages. A bus lane shares their surface, it doesn't create new lots.
export function present(town) {
  if (town.year !== 2026) return town;
  const { busway } = read('../../sites/coimbra-timeline/data-in/metrobus-2026.json');
  // Already traced in wingOld.mjs, including the two joined at Parque.
  const traced = new Set(['1379011132', '1547568560', '155716681', '14489825']);
  const ids = new Set(town.streets.map(s => s.id));
  // The old station forecourt now ends along the two-lane alignment
  // of 472730034, four metres to the northeast of its centreline.
  const forecourt = town.streets.find(s => s.id === 'largo-das-ameias');
  if (forecourt?.line[4]?.[0] === -562) {
    forecourt.line = [...forecourt.line.slice(0,4), [-543.3,53.4], [-554.8,41.8], ...forecourt.line.slice(5)];
  }
  // Keep the northwestern corner of the pedestrian square behind the
  // inside kerb of the bend from Rua da Sofia (1360759212 / 1360759213).
  const maio = town.streets.find(s => s.id === 'praca-8-de-maio');
  if (maio?.line[0]?.[0] === -318) {
    maio.line = [[-314,-256], [-310,-261], ...maio.line.slice(1)];
  }
  for (const { way, state, lanes, line } of busway) {
    const id = 'metrobus-' + way;
    if (state !== 'built' || traced.has(way) || ids.has(id)) continue;
    town.streets.push({ id, from: 2026, kind: 'road', trust: 'known',
      source: '© OpenStreetMap contributors, way ' + way + ', 25 Dec 2026. Physical busway, service may not yet be open.',
      width: lanes === '2' ? 7 : 3.5, line });
  }
  const lots = new Map(town.houses.map(h => [h.seed, h]));
  for (const { seed, anchor, podium, towers } of read('../../data/upper-floors.json')) {
    const h = lots.get(seed);
    if (!h?.outline || h.front || h.lidar || h.courts || h.floor >= podium ||
        h.outline[0].some((v,i) => v !== anchor[i])) continue;
    h.podium = podium;
    h.towers = towers;
    h.floors = Math.max(...towers.map(t => t.levels));
  }
  // Individually surveyed roofs. Many high returns on the edges of these
  // plans belong to the neighbouring block. See dossiers/today/roofs.md.
  for (const { seed, outline, podium, towers, eaves, ridge, floors, kind } of read('../../data/reviewed-roofs.json')) {
    const h = lots.get(seed);
    if (!h?.outline || h.front || h.lidar || h.courts || h.podium != null ||
        JSON.stringify(h.outline) !== JSON.stringify(outline)) continue;
    if (podium != null) {
      if (podium <= h.foot) continue;
      h.podium = podium;
      if (towers) h.towers = towers;
    } else {
      if (eaves < h.floor + 2.45 * floors) continue;
      h.lidar = { eaves, ridge };
    }
    if (kind) h.kind = kind;
    if (floors) h.floors = floors;
  }
  // Street survey follows the roof pass. Edge indices are only meaningful for
  // the exact footprint and upper volumes that were inspected.
  for (const {seed, outline, rings, floors, volumes, cleared} of read('../../data/reviewed-facades.json')) {
    const h = lots.get(seed);
    if (!h?.outline || h.front || h.courts || JSON.stringify(h.outline)!==JSON.stringify(outline) ||
        JSON.stringify(h.towers?.map(t=>t.ring) ?? [])!==JSON.stringify(rings)) continue;
    if (cleared) {
      town.houses = town.houses.filter(lot=>lot!==h);
      continue;
    }
    if (floors) h.floors = floors;
    h.streetWalls = volumes;
  }
  // See dossiers/today/republica. The view and any local roof coordinates
  // are tied to the exact first edge, including its direction and datum.
  for (const {seed, outline, floor, floors, podium, streetWalls, lidar, front, open} of read('../../data/republica-2026.json')) {
    const h = lots.get(seed);
    if (!h || h.floor !== floor || h.front || h.streetWalls || h.courts || h.podium != null ||
        JSON.stringify(h.outline) !== JSON.stringify(outline)) continue;
    if (front) {
      // Move the existing survey into the dated facade, as for the centre.
      // Keep every registered plane and cap in its original reference frame.
      const old = h.lidar;
      if (old?.parapets || (old && front.profile)) continue;
      if (old) {
        const {eaves, ridge, compound, planes} = old;
        const roof = compound ?? (planes && {slopes:planes, groups:[planes.map((_,i)=>i)]});
        front.profile = {eaves, ridge};
        if (old.parts) front.profile.parts = old.parts;
        if (roof) front.profile.measured = {outline, roof};
        if (ridge === eaves) front.roof = 'flat';
        delete h.lidar;
      }
      if (front.profile) front.profile.fullDepth = true;
      h.front = {...front, from:2026};
      if (open) h.open = open;
    } else if (h.lidar) continue;
    else if (podium != null && podium > h.foot) {
      h.podium = podium;
      h.streetWalls = streetWalls;
    } else if (lidar && lidar.eaves >= floor + 2.45 * floors) h.lidar = lidar;
    else continue;
    if (floors) h.floors = floors;
  }
  return town;
}
