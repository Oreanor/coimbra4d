import { caisSurvey } from '../../lib/town/cais.ts';
import { onFloor } from '../../lib/town/sameFloor.ts';
import { adroJoins } from './adroSaragoca.mjs';
import { pintoAbreuPodium } from './pintoAbreu.mjs';
import { applyReviewedFacades } from './reviewedFacades.mjs';
import { ownSurvey } from './volumes.mjs';
import { readOutlines } from './outlines.mjs';
import { outlineSeed } from './plots.mjs';
import { builtWallColours } from './walls.mjs';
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
  // OpenStreetMap leads Rua da Ilha through the corner house. On the air photo and the laser of
  // 2024-25 it goes round it, between its walls and the terrace of the cathedral.
  const ilha = town.streets.find(s => s.id === 'rua-da-ilha');
  if (ilha?.line[7]?.[0] === -125.6) {
    ilha.line = [...ilha.line.slice(0, 7), [-125.5, 64.6], [-121.9, 61], [-122.1, 58.3], [-126, 53], [-129.8, 48], [-132.2, 45], ilha.line[8]];
    if (ilha.room) ilha.room = [...ilha.room.filter((_, i, all) => all[i - i % 3] < 142), 143, -1.6, 1.8, 185, -1.6, 1.8];
  }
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
    if (!h?.outline || h.front || h.lidar || h.courts || h.podium != null || (h.foot ?? h.floor) >= podium ||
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
  applyReviewedFacades(town, read('../../data/reviewed-facades.json'), lots);
  // The floor is fitted anew with every bake (lib/town/sameFloor.ts). The survey
  // gives absolute heights and stays valid; a real change of ground does not.
  const sameFloor = onFloor;
  // See dossiers/today/republica. The view and any local roof coordinates
  // are tied to the exact first edge, including its direction and datum.
  const lost = [];
  for (const {no, seed, outline, floor, floors, podium, streetWalls, lidar, front, open, roofFit} of read('../../data/republica-2026.json')) {
    const h = lots.get(seed);
    if (!h || h.front || h.streetWalls || h.courts || h.podium != null) continue;
    if (!sameFloor(h,floor) || JSON.stringify(h.outline) !== JSON.stringify(outline)) { lost.push(no); continue; }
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
        // A deep plan with a lower wing behind: two roofs in place of the one between them (3551, 3966, 4149).
        else if (!roof && roofFit?.parts && roofFit.eaves === eaves && roofFit.ridge === ridge) front.profile.parts = roofFit.parts;
        if (roof) front.profile.measured = {outline, roof};
        // Keep surveyed planes, caps and panels. A local fit is tied to both
        // original heights and the exact footprint checked above.
        if (roofFit && !old.parts && roofFit.eaves === eaves && roofFit.ridge === ridge && ridge > eaves) {
          if (!roof && roofFit.roof) front.profile.measured = {outline, roof: roofFit.roof};
          // The first fit took the ridge across the house, so its eaves were off as well (3317).
          // Eaves averaged over a lower back do not give the height of the street front (3689).
          if (roofFit.level != null) front.profile.eaves = roofFit.level;
          if (roof && !roof.panels && roofFit.panels) {
            front.profile.measured = {outline, roof: {...roof, panels: roofFit.panels}};
          }
        }
        if (ridge === eaves) front.roof = 'flat';
        delete h.lidar;
      }
      if (front.profile) front.profile.fullDepth = true;
      h.front = {...front, from:2026};
      if (open) h.open = open;
    // (6057: a rough reading of the same deck is no roof of its own, the reviewed podium goes first)
    } else if (h.lidar && !(podium != null && h.lidar.previous && h.lidar.eaves === podium && h.lidar.ridge === podium)) continue;
    else if (podium != null && podium > h.foot) {
      delete h.lidar;
      h.podium = podium;
      h.streetWalls = streetWalls;
    } else if (lidar && lidar.eaves >= floor + 2.45 * floors) h.lidar = lidar;
    else continue;
    if (floors) h.floors = floors;
  }
  // One house may have been measured anew. Many at once mean that the build no longer knows them again: on 31.12.2026
  // the ground moved by 2 cm and 82 photographed fronts went from the city without a word.
  if (lost.length > 8) throw new Error(`Записи о домах не применились (data/republica-2026.json), домов ${lost.length}: ${lost.slice(0, 12).join(', ')}. Пол или контур разошлись с записью.`);
  // Castro Matoso 11D (2079): the plan was drawn round its top storey. The street wall below stands
  // a metre further out (laser survey of 2024: 97.3 m there, 99.2 m over the top storey).
  const matoso = lots.get(2071192388);
  if (matoso && JSON.stringify(matoso.outline?.slice(0,2))==='[[398.3,149.4],[406,158]]') {
    matoso.outline = [[397.6,150], [405.3,158.6], ...matoso.outline.slice(2)];
    matoso.at = [401.5,154.3];
    matoso.d = +(matoso.d+.95).toFixed(1);
  }
  // São Salvador 9-11 (4391): the photograph of CMC 2008 shows its short east wall free, over
  // the terrace of door 11. Its neighbours stand behind a yard six metres wide.
  const salvador = lots.get(1210229718);
  if (salvador && !salvador.front && JSON.stringify(salvador.outline?.slice(1,3))==='[[-35,-46.7],[-34.1,-50.4]]' &&
      !salvador.open?.includes(1)) salvador.open = [1,...(salvador.open ?? [])];
  // Only supersede the exact coarse fit used for the courtyard and uphill surveys.
  const surveys = [
    ...read('../../sites/coimbra-timeline/data-in/luz-court-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/couraca-da-estrela-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/corpo-rise-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/olimpio-matematica-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/matematica-apostolos-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/sota-esteireiros-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/azeiteiras-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/sargento-romal-poco-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/becos-2026.json'),
  ];
  const off = [];
  // Eaves and ridge alone, without a plane: the automatic fit, which every new reading of the laser moves by some centimetres
  // or drops. A survey by hand goes before it, whatever its numbers. Seven fronts were lost that way without a word, 31.12.2026.
  const coarse = roof => !roof || Object.keys(roof).every(k => ['eaves','ridge','previous'].includes(k));
  for (const {seed,outline,floor,profile,baseline,sourceFloors,floors,facade} of surveys) {
    const h=lots.get(seed);
    // A roof detail taken from a similar house gives way to a survey of
    // this one, whether or not it had arrived when the survey was made.
    const roofs=h ? [h.lidar,...(ownSurvey.has(h) ? [ownSurvey.get(h)] : [])] : [];
    if (!h || h.front || h.courts || h.streetWalls || h.towers) continue;
    if (!sameFloor(h,floor) || (sourceFloors!=null && h.floors!==sourceFloors && h.floors!==floors) ||
        !(coarse(h.lidar) || roofs.some(roof=>JSON.stringify(roof)===JSON.stringify(baseline))) ||
        JSON.stringify(h.outline)!==JSON.stringify(outline)) { off.push(seed); continue; }
    delete h.lidar;
    if (floors) h.floors=floors;
    h.front={...facade,profile};
  }
  if (off.length > 8) throw new Error(`Обмеры не применились (sites/coimbra-timeline/data-in), домов ${off.length}: ${off.slice(0, 12).join(', ')}. Пол, контур или этажи разошлись с записью.`);
  if (off.length) console.warn(`Обмеры не применились, дома ${off.join(', ')}: пол, контур или этажи разошлись с записью.`);
  // The surveys above bring fronts that the table of wall colours has not seen.
  const plots = readOutlines();
  builtWallColours(lots, no => plots[no] && outlineSeed(plots[no].m));
  // Keep the existing elevations and roof data on the other side of a shared wall.
  const joins = [
    ...read('../../sites/coimbra-timeline/data-in/sota-joins-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/azeiteiras-joins-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/romal-joins-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/becos-joins-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/padeiras-joins-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/sobre-ribas-joins-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/almoxarife-joins-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/velha-joins-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/adelino-veiga-joins-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/direita-joins-2026.json'),
    ...read('../../sites/coimbra-timeline/data-in/padeiras-paco-joins-2026.json'),
  ];
  for (const {seed, floor, outline, neighbors, adjoining} of joins) {
    const h = lots.get(seed);
    if (!h || !sameFloor(h,floor) || h.adjoining || JSON.stringify(h.outline)!==JSON.stringify(outline)) continue;
    if (neighbors.every(n=>JSON.stringify(lots.get(n.seed)?.outline)===JSON.stringify(n.outline))) h.adjoining=adjoining;
  }
  // A re-surveyed gallery must have the same edges in the stored plan,
  // collision volumes, and the final drawing. Simple roofs stay procedural.
  for (const house of town.houses) {
    if (!house.lidar?.parts) continue;
    const updated = caisSurvey(house);
    if (updated !== house) house.lidar = updated.lidar;
  }
  adroJoins(lots);
  pintoAbreuPodium(lots);
  return town;
}
