// The landmark library (docs/OCR_LANDMARKS_TASKS.md): where each real landmark stands, how it
// is turned, the ground it clears of map buildings and the simple solids cars hit. Plain data
// and arithmetic, no three.js: the tile worker reads it to leave out the OSM parts a model
// replaces. The models themselves: landmarks/models.

import { hipClearance, type FaceScan } from '../../game/buildings/RoofGenerator.ts';
import { EIFFEL, eiffelInner, eiffelOuter } from './eiffelProfile.ts';
import { OSTANKINO, coneRadius, shaftRadius } from './ostankinoProfile.ts';
import { STONEHENGE_LAYOUT, ringPoint, stoneFootprint } from './stonehengeLayout.ts';
import { KREMLIN_ANCHOR } from './kremlinLayout.ts';
import { KREMLIN_PALACES_ENTRY, KREMLIN_SQUARE_ENTRY } from './kremlinInnerPlan.ts';
import { EGYPT_ENTRIES } from './egyptPlan.ts';
import { GRAND_CENTRAL_ENTRY } from './grandCentralPlan.ts';
import { ST_PANCRAS_ENTRY } from './stPancrasPlan.ts';
import { CSMT_ENTRY } from './mumbaiCsmtPlan.ts';
import { ANTWERP_CENTRAL_ENTRY } from './antwerpCentralPlan.ts';
import { TWA_ENTRY } from './twaPlan.ts';
import { DULLES_ENTRY } from './dullesPlan.ts';
import { JEWEL_CHANGI_ENTRY } from './jewelChangiPlan.ts';
import { DENVER_ENTRY } from './denverPlan.ts';
import { SANTA_CRUZ_ENTRY } from './santaCruzPlan.ts';
import { PARTHENON_ENTRY } from './parthenonPlan.ts';
import { PANTHEON_ROME_ENTRY } from './pantheonRomePlan.ts';
import { FLORENCE_CATHEDRAL_ENTRY } from './florenceCathedralPlan.ts';
import { ERECHTHEION_ENTRY, NIKE_ENTRY, PROPYLAIA_ENTRY } from './acropolisPlan.ts';
import { POTALA_PALACE_ENTRY } from './potalaPalacePlan.ts';
import { CIRCULAR_MOUND_ENTRY, IMPERIAL_VAULT_ENTRY, TEMPLE_OF_HEAVEN_ENTRY } from './templeOfHeavenPlan.ts';
import { NANDAIMON_ENTRY, TODAIJI_ENTRY } from './todaijiPlan.ts';
import { LOUVRE_ENTRY } from './louvrePlan.ts';
import { WINDSOR_CASTLE_ENTRY } from './windsorCastlePlan.ts';
import { DOGES_PALACE_ENTRY } from './dogesPalacePlan.ts';
import { ST_MARKS_BASILICA_ENTRY } from './stMarksBasilicaPlan.ts';
import { PETERHOF_ENTRIES } from './peterhofEntries.ts';
import { SCHONBRUNN_ENTRY } from './schonbrunnPlan.ts';
import { LAX_THEME_ENTRY } from './laxThemePlan.ts';
import { CDG_T1_ENTRY } from './cdgT1Plan.ts';
import { JEDDAH_HAJJ_EAST_ENTRY, JEDDAH_HAJJ_ENTRY } from './jeddahHajjPlan.ts';
import { BILBAO_ENTRY } from './bilbaoAirportPlan.ts';
import { MADRID_T4_ENTRY, MADRID_T4_NORTH_ENTRY, MADRID_T4_SOUTH_ENTRY } from './madridT4Plan.ts';
import { TEMPELHOF_EAST_ENTRY, TEMPELHOF_ENTRY, TEMPELHOF_WEST_ENTRY } from './tempelhofPlan.ts';
import { PRAGUE_CASTLE_ENTRY } from './pragueCastlePlan.ts';
import { SEVILLE_CATHEDRAL_ENTRY } from './sevilleCathedralPlan.ts';
import { ST_PAULS_CATHEDRAL_ENTRY } from './stPaulsCathedralPlan.ts';
import { MONT_SAINT_MICHEL_ENTRY } from './montSaintMichelPlan.ts';
import { RUMELI_FORTRESS_ENTRY } from './rumeliFortressPlan.ts';
import { ROSTRAL_COLUMNS_ENTRY, ROSTRAL_NORTH_ENTRY } from './rostralColumnsPlan.ts';
import { HISTORICAL_MUSEUM_ENTRY } from './historicalMuseumPlan.ts';
import { MASJID_AL_HARAM_ENTRY } from './masjidAlHaramPlan.ts';
import { PROPHETS_MOSQUE_ENTRY } from './prophetsMosquePlan.ts';
import { DERBENT_WALL_ENTRIES } from './derbentWallsPlan.ts';
import { BAHAI_ENTRIES } from './bahaiGardensPlan.ts';
import { DERBENT_NARYN_KALA_ENTRY } from './derbentNarynKalaPlan.ts';
import { NARIKALA_ENTRY } from './narikalaPlan.ts';
import { STOCK_EXCHANGE_ENTRY } from './stockExchangePlan.ts';
import { DOME_OF_THE_ROCK_ENTRY } from './domeOfTheRockPlan.ts';
import { MOUNT_WALLS_ENTRY } from './mountWallsPlan.ts';
import { WESTERN_WALL_ENTRY } from './westernWallPlan.ts';
import { AL_AQSA_MOSQUE_ENTRY } from './alAqsaMosquePlan.ts';
import { HOLY_SEPULCHRE_ENTRY } from './holySepulchrePlan.ts';
import { JERUSALEM_WALL_PIECES, JERUSALEM_WALLS_ENTRY } from './jerusalemWallsPlan.ts';
import { TOWER_OF_DAVID_ENTRY } from './towerOfDavidPlan.ts';
import { US_CAPITOL_ENTRY } from './usCapitolPlan.ts';
import { WHITE_HOUSE_ENTRY } from './whiteHousePlan.ts';
import { LINCOLN_MEMORIAL_ENTRY } from './lincolnMemorialPlan.ts';
import { WASHINGTON_MONUMENT_ENTRY } from './washingtonMonumentPlan.ts';
import { COLOGNE_ENTRY } from './cologneCathedralPlan.ts';
import { ARLES_ENTRY } from './arlesArenaPlan.ts';
import { DIOCLETIAN_ENTRY } from './diocletianPalacePlan.ts';
import { REIMS_ENTRY } from './reimsCathedralPlan.ts';
import { CHARTRES_ENTRY } from './chartresCathedralPlan.ts';
import { STRASBOURG_ENTRY } from './strasbourgCathedralPlan.ts';
import { ST_STEPHENS_ENTRY } from './stStephensCathedralPlan.ts';
import { NOTRE_DAME_ENTRY } from './notreDamePlan.ts';
import { MILAN_ENTRY } from './milanCathedralPlan.ts';
import { NEUSCHWANSTEIN_ENTRY } from './neuschwansteinPlan.ts';
import { VERSAILLES_ENTRY } from './versaillesPlan.ts';
import { BUCKINGHAM_PALACE_ENTRY } from './buckinghamPalacePlan.ts';
import { ST_BASILS_ENTRY } from './stBasilsPlan.ts';
import { HAGIA_SOPHIA_ENTRY } from './hagiaSophiaPlan.ts';
import { ST_PETERS_ENTRY } from './stPetersPlan.ts';
import { HIMEJI_CASTLE_ENTRY } from './himejiCastlePlan.ts';
import { FORBIDDEN_CITY_ENTRY } from './forbiddenCityPlan.ts';
import { GYEONGBOKGUNG_ENTRY } from './gyeongbokgungPlan.ts';
import { kremlinBounds, kremlinClear, kremlinSolids } from './kremlinPlan.ts';
import { BROOKLYN, brooklynBridgeSolids } from './brooklynBridgePlan.ts';
import { ARC, arcSolids } from './arcDeTriomphePlan.ts';
import { GATE, gateSolids } from './brandenburgGatePlan.ts';
import { pisaSolids } from './pisaTowerPlan.ts';
import { TAJ, tajSolids } from './tajMahalPlan.ts';
import { VICTORIA, westminsterSolids } from './westminsterPlan.ts';
import { ISAAC, isaacSolids } from './isaacPlan.ts';
import { KAZAN, kazanSolids } from './kazanPlan.ts';
import { winterPalaceSolids } from './winterPalacePlan.ts';
import { ADMIRALTY, admiraltySolids } from './admiraltyPlan.ts';
import { sagradaSolids } from './sagradaPlan.ts';
import { colosseumSolids } from './colosseumPlan.ts';
import { FORT, GATES, gateBox, peterPaulSolids, wallSections } from './peterPaulPlan.ts';
import { WHEEL_ENTRIES } from './bigWheelPlan.ts';
import { PERESVET_ENTRY, PERESVET_STELE_ENTRY } from './peresvetPlan.ts';
import { KURGAN_ENTRY } from './kurganImmortalityPlan.ts';
import { SOLDIER_ENTRY, RUINS_ENTRY, HALL_ENTRY, GRIEF_ENTRY } from './mamayevKurganPlan.ts';
import { PANORAMA_ENTRY, MILL_ENTRY } from './stalingradPanoramaPlan.ts';
import { PAVLOV_ENTRY } from './pavlovHousePlan.ts';
import { VOLGOGRAD_STATION_ENTRY } from './volgogradStationPlan.ts';
import { HEROES_ENTRY } from './heroesSquarePlan.ts';
import { SAINTS_ENTRY } from './allSaintsVolgogradPlan.ts';
import { NEVSKY_ENTRY } from './nevskyVolgogradPlan.ts';
import { DKSH_ENTRY, DRAMA_ENTRY, GLOBE_ENTRY, VORKUTA_STATION_ENTRY } from './vorkutaPlan.ts';
import type { PastLook } from './past.ts';
import { pyramidGround } from './pyramidGround.ts';

export type LandmarkStatus = 'pending' | 'in_progress' | 'awaiting_asset' | 'review_needed' | 'done';

/**
 * A collider in the model's own frame: a footprint (metres, x and z) raised from `base` to `top` over the ground;
 * `lift`: the ground under it over the anchor's (m, with the relief), for a model that follows the ground (the Kremlin);
 * `hip`: its top is a pyramid, climbing from `top` all along its outline to `peak` over `apex`, and stood on where the
 * model draws it, steps and all (RoofProfile.hip).
 */
export type LandmarkSolid = { rings: [number, number][][]; base: number; top: number; lift?: number; hip?: { peak: number; apex: [number, number]; scan: FaceScan } };

/** The top of a solid over a point inside it (m over its base level): its face there, if it has one. */
export function landmarkSolidTop(solid: LandmarkSolid, x: number, z: number) {
  if (!solid.hip) return solid.top;
  return hipClearance(x, z, solid.rings[0], solid.hip.peak, solid.hip.scan);
}

export type Landmark = {
  id: string;
  /** A piece of another landmark (its id): that one's pin and panel stand for both. */
  part?: string;
  name: string;
  city: string;
  country: string;
  sourceRefs: string[];
  /** width (x), height, depth (z) of the whole model, metres */
  dimensionsMeters: [number, number, number];
  /** the model's origin on the map: lng, lat (the centre of its footprint, at the ground) */
  anchor: [number, number];
  /** the turn about the vertical, radians counter-clockwise seen from above, of the model's +x from east */
  heading: number;
  /** the model's box in its own frame: min x, y, z, max x, y, z */
  bounds: [number, number, number, number, number, number];
  /** LOD switch distances (m from the camera): LOD0 nearer than [0], LOD1 nearer than [1], else LOD2 */
  lods: [number, number];
  /** OSM building parts whose middle falls in this ring (model frame) are not drawn by the tiles */
  clear: [number, number][];
  /** More such rings, for a model spread out along a line (the Kremlin's wall and towers) */
  clearRings?: [number, number][][];
  /** Ground the model lays out itself, paths, steps, beds and trees: strips along a line (model frame), `half` metres to
   *  either side. The map's own footpaths and plants stay out of it (tiles/landmarkGrounds); `under`: streets with their
   *  pavements pass beneath, only the map's footbridges over them go. */
  grounds?: readonly { from: [number, number]; to: [number, number]; half: number; under?: boolean }[];
  /** Leave larger structures around the replaced parts, such as Fort Wood. */
  clearMaxSpan?: number;
  /** People travel from it: the tickets are sold at its panel, and the map's own point of that kind beside it is not shown. */
  hub?: 'airport' | 'port' | 'station';
  /** Where the height data took the building's roof for ground: rings (model frame) with the true ground's height above
   *  the sea at each corner; the relief inside is stretched between them (tiles/levelGround). */
  level?: readonly (readonly (readonly [x: number, z: number, height: number])[])[];
  /** On an old look: rings (model frame) that were sea in that year, up to the shore of then; today's quays and roads there are gone (tiles/oldShore). Houses go by `clear`. */
  sea?: readonly (readonly [x: number, z: number][])[];
  /** An attached building: keep openings on neighbouring facades outside its clear ring. */
  attached?: boolean;
  /** OSM building parts left standing whose middle falls in this ring (model frame) are bare stone walls in this
   *  colour: no windows, doors or roof, a flat top a shade darker (Fort Wood's granite star under the statue) */
  stone?: { ring: [number, number][]; rgb: [number, number, number] };
  /** An imported model that tapers to the top (a pyramid) set this many metres into the ground: grown so that its
   *  cut at the ground is still `dimensionsMeters` wide, and its top stands at the given height. */
  sink?: number;
  /** the place in its frame whose ground is its zero (or `y` over it), if not the anchor: the front door of a church on a slope */
  seat?: readonly [x: number, z: number, y?: number];
  collider: LandmarkSolid[];
  status: LandmarkStatus;
  assetRequests: string[];
};

const square = (half: number): [number, number][] => [[-half, -half], [half, -half], [half, half], [-half, half]];
const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The tower's solids: each leg in steps (it leans in), the floors as rings a car can stand on, the shaft. */
function eiffelSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [];
  const legs = (y0: number, y1: number) => {
    const ym = (y0 + y1) / 2, o = eiffelOuter(ym), i = Math.max(0, eiffelInner(ym));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      out.push({ rings: [box(Math.min(sx * i, sx * o), Math.min(sz * i, sz * o), Math.max(sx * i, sx * o), Math.max(sz * i, sz * o))], base: y0, top: y1 });
    }
  };
  // under the first floor the legs stand apart: a car drives between them under the arches
  legs(0, 20); legs(20, 38); legs(38, 48);
  const f1 = EIFFEL.floor1Side / 2, f2 = EIFFEL.floor2Side / 2, f3 = EIFFEL.floor3Side / 2;
  out.push({ rings: [square(f1), square(14).reverse()], base: 48, top: EIFFEL.floor1 + 1.2 });
  // the glass pavilions along the first floor's sides
  for (const s of [-1, 1]) {
    out.push({ rings: [box(-16, s * f1 - (s > 0 ? 11.5 : -4.5), 16, s * f1 - (s > 0 ? 4.5 : -11.5))], base: EIFFEL.floor1, top: EIFFEL.floor1 + 5.5 });
    out.push({ rings: [box(s * f1 - (s > 0 ? 11.5 : -4.5), -16, s * f1 - (s > 0 ? 4.5 : -11.5), 16)], base: EIFFEL.floor1, top: EIFFEL.floor1 + 5.5 });
  }
  legs(EIFFEL.floor1 + 1.2, 86); legs(86, 108);
  out.push({ rings: [square(f2)], base: 108, top: EIFFEL.floor2 + 1.2 });
  out.push({ rings: [square(13)], base: EIFFEL.floor2, top: EIFFEL.floor2 + 6.1 });
  legs(EIFFEL.floor2 + 6.1, 150);
  for (const [y0, y1] of [[150, 185], [185, 230], [230, EIFFEL.shaftTop]]) {
    out.push({ rings: [square(eiffelOuter((y0 + y1) / 2))], base: y0, top: y1 });
  }
  out.push({ rings: [square(f3)], base: EIFFEL.shaftTop, top: EIFFEL.floor3 + 8.5 });
  out.push({ rings: [square(4.2)], base: EIFFEL.floor3 + 8.5, top: EIFFEL.ironTop });
  out.push({ rings: [square(1.2)], base: EIFFEL.ironTop, top: EIFFEL.top });
  return out;
}

/** A circle as a polygon (n corners) round the middle. */
const circle = (r: number, n = 12): [number, number][] =>
  Array.from({ length: n }, (_, k) => [Math.cos(k / n * Math.PI * 2) * r, Math.sin(k / n * Math.PI * 2) * r] as [number, number]);
const ellipse = (x: number, z: number) => circle(1, 32).map(([a, b]): [number, number] => [x * a, z * b]);

/** A Giza pyramid from the one imported model: base (x by z) and height as they stand today, its middle (OSM's
 *  outline), set `sink` metres into the plateau so a sloping ground shows no gap under an edge (it stands on the mean of its
 *  corners: the sink is at least how far the lowest lies under it). */
function gizaPyramid(id: 'pyramid_khufu' | 'pyramid_khafre' | 'pyramid_menkaure', name: string, base: [number, number], height: number, anchor: [number, number], sink: number, source: string): Landmark {
  const [hx, hz] = [base[0] / 2, base[1] / 2];
  // the slope in steps, each its half-way cut of the faces, some 6 m high (no more: a step's base stays within
  // 3 m over the face below it, so no one stands under it); stood on, each is the face as the model draws it,
  // its stone steps and worn blocks some metres over a smooth pyramid's (scripts/pyramid-face.mjs), and a shot
  // or a web meets the face there; the foot of the face, from the outline in to the first step, too
  const steps = Math.ceil(height / 6);
  const collider: LandmarkSolid[] = Array.from({ length: steps + 1 }, (_, i) => {
    const t = Math.max(0, (i - 0.5) / steps);
    return { rings: [box(-hx * (1 - t), -hz * (1 - t), hx * (1 - t), hz * (1 - t))], base: height * Math.max(0, i - 1) / steps,
      top: height * t, hip: { peak: height, apex: [0, 0], scan: { span: 1 - t, sink } } };
  });
  return {
    id,
    name,
    city: 'Giza',
    country: 'Egypt',
    sourceRefs: [source, `OpenStreetMap outline of the pyramid (Nominatim): anchor; the model pyramid.glb, supplied by the user, stretched to the size and set ${sink} m in`],
    dimensionsMeters: [base[0], height, base[1]],
    anchor,
    // the sides face the quarters within a few minutes of arc
    heading: 0,
    bounds: [-hx, -sink, -hz, hx, height, hz],
    lods: [900, 3000],
    clear: box(-hx - 6, -hz - 6, hx + 6, hz + 6),
    level: pyramidGround(id),
    sink,
    collider,
    status: 'review_needed',
    assetRequests: [],
  };
}

/** Ostankino's solids: the legs' feet, the inner shaft, the hollow cone over the arches (a car drives in), the shaft in steps, its rings. */
function ostankinoSolids(): LandmarkSolid[] {
  const O = OSTANKINO;
  const out: LandmarkSolid[] = [];
  for (let k = 0; k < O.legs; k++) {
    const a = k / O.legs * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    // a leg's foot: from 29 to 35.5 m out, 5 m wide
    const at = (r: number, t: number): [number, number] => [c * r - s * t, s * r + c * t];
    out.push({ rings: [[at(28.5, -2.6), at(35.5, -2.6), at(35.5, 2.6), at(28.5, 2.6)]], base: 0, top: 14 });
  }
  out.push({ rings: [circle(3.75, 8)], base: 0, top: O.coneTop });
  for (const [y0, y1] of [[O.archApex, 32], [32, 48], [48, O.coneTop]]) {
    const r = coneRadius(y0);
    out.push({ rings: [circle(r, 16), circle(r - 2.5, 16).reverse()], base: y0, top: y1 });
  }
  for (const [y0, y1] of [[O.coneTop, 150], [150, 250], [250, O.concreteTop]]) out.push({ rings: [circle(shaftRadius(y0))], base: y0, top: y1 });
  out.push({ rings: [circle(shaftRadius(147) + 3.2)], base: 146.5, top: 150.4 });
  out.push({ rings: [circle(9.6)], base: 243, top: 253 });
  out.push({ rings: [circle(9.0)], base: 268.4, top: 273 });
  out.push({ rings: [circle(11.5, 16)], base: 323, top: 364 });
  out.push({ rings: [circle(6)], base: 384, top: 388 });
  out.push({ rings: [circle(2, 8)], base: 388, top: O.top });
  return out;
}

/** Stonehenge's solids: every stone bigger than a stump where it stands or lies, the lintels up on their uprights. */
function stonehengeSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [];
  for (const s of STONEHENGE_LAYOUT.stones) {
    if (s.ghost) continue;
    const { ring, top } = stoneFootprint(s);
    out.push({ rings: [ring], base: s.lift ?? 0, top });
  }
  for (const l of STONEHENGE_LAYOUT.lintels) {
    let ring: [number, number][];
    if (l.kind === 'arc') {
      const at = (r: number) => [0, 0.5, 1].map((t) => ringPoint(r, l.a0 + (l.a1 - l.a0) * t));
      ring = [...at(l.r - l.width / 2), ...at(l.r + l.width / 2).reverse()];
    } else {
      const ux = Math.cos(l.yaw), uz = -Math.sin(l.yaw), a = l.length / 2, b = l.width / 2;
      ring = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [l.x + ux * u + uz * v, l.z + uz * u - ux * v] as [number, number]);
    }
    out.push({ rings: [ring], base: l.y0, top: l.y1 });
  }
  return out;
}

/** The box round all of Stonehenge's solids. */
function stonehengeBounds(solids: LandmarkSolid[]): [number, number, number, number, number, number] {
  const b: [number, number, number, number, number, number] = [Infinity, -1, Infinity, -Infinity, -Infinity, -Infinity];
  for (const s of solids) for (const [x, z] of s.rings[0]) {
    b[0] = Math.min(b[0], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[5] = Math.max(b[5], z); b[4] = Math.max(b[4], s.top);
  }
  // (the stones' worn edges reach a little past their solids)
  b[0] -= 0.1; b[2] -= 0.1; b[3] += 0.1; b[5] += 0.1; b[4] += 0.7;
  return b.map((n) => Math.round(n * 100) / 100) as typeof b;
}

const STONEHENGE_SOLIDS = stonehengeSolids();
const STONEHENGE_BOUNDS = stonehengeBounds(STONEHENGE_SOLIDS);

export const LANDMARKS: readonly Landmark[] = [
  {
    id: 'eiffel_tower',
    name: 'Эйфелева башня',
    city: 'Paris',
    country: 'France',
    sourceRefs: [
      'SETE dimension drawing (heights 57.64 / 115.73 / 276.13 / 300 / 330 m, base 124.90 m, inner gap 74.24 m, floor sides 70.69 / 40.96 / 18.65 m) — supplied by the user',
      'front photo from the Champ de Mars and a wire model — supplied by the user',
      'OpenStreetMap building:part outlines of the tower (OpenFreeMap tiles): anchor and turn from the first floor outline',
    ],
    dimensionsMeters: [124.9, 330, 124.9],
    // the first floor's outline in OSM, its middle (the parts of the second floor agree within 0.5 m)
    anchor: [2.294497, 48.85826],
    // its edges run 45.9° and 135.9° from east
    heading: 45.9 * Math.PI / 180,
    bounds: [-64.55, -0.8, -64.55, 64.55, EIFFEL.top + 0.2, 64.55],
    lods: [800, 2600],
    clear: square(66),
    collider: eiffelSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'ostankino_tower',
    name: 'Останкинская башня',
    city: 'Moscow',
    country: 'Russia',
    sourceRefs: [
      'RIA Novosti infographic «Останкинская телебашня», 2012 (heights, diameters, ten legs, 60.6 m between them) — supplied by the user',
      'photo from the Ostankino pond — supplied by the user',
      'OpenStreetMap building:part rings of the tower (OpenFreeMap tiles): anchor, ring heights agree',
    ],
    dimensionsMeters: [71, 540, 71],
    // the tower's POI and the middle of its OSM parts (within a metre)
    anchor: [37.611657, 55.819729],
    // NOT verified: the legs' bearing is in no source at hand (a tenfold shape: at most 18° off)
    heading: 0,
    bounds: [-36, -1.1, -35.5, 36, OSTANKINO.top, 35.5],
    lods: [900, 3000],
    clear: circle(38, 16),
    collider: ostankinoSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'stonehenge',
    name: 'Стоунхендж',
    city: 'Amesbury, Wiltshire',
    country: 'United Kingdom',
    sourceRefs: [
      'aerial photos of the monument today (two) and a 19th-century plan of the circles and trilithons — supplied by the user',
      'the published plan: sarsen ring 29.6 / 32.9 m across, 30 uprights 4.1 m high, trilithons 6.0 / 6.5 / 7.3 m, which stones stand today — from memory of the standard references, NOT surveyed (landmarks/stonehengeLayout)',
      'OpenStreetMap way 37118074 (historic=archaeological_site, Nominatim): the henge round the stones; anchor within a few metres',
    ],
    dimensionsMeters: [
      STONEHENGE_BOUNDS[3] - STONEHENGE_BOUNDS[0],
      STONEHENGE_BOUNDS[4],
      STONEHENGE_BOUNDS[5] - STONEHENGE_BOUNDS[2],
    ],
    // the middle of the sarsen circle (OSM's henge centroid −1.826183, 51.178829; the circle sits a little north of it)
    anchor: [-1.82615, 51.17887],
    // +z along the solstice axis, 49.9° east of north (to the Heel Stone)
    heading: (180 - 49.9) * Math.PI / 180,
    bounds: STONEHENGE_BOUNDS,
    lods: [320, 1200],
    clear: circle(18, 16),
    collider: STONEHENGE_SOLIDS,
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'moscow_kremlin',
    name: 'Московский Кремль',
    city: 'Moscow',
    country: 'Russia',
    sourceRefs: [
      'OpenFreeMap tiles (OSM): the twenty towers\' POIs and the ground-level building part under each (size, turn), baked by scripts/kremlin-layout.mjs; terrarium DEM for the ground',
      'heights of the towers and the wall: published figures from memory of the standard references, NOT surveyed (landmarks/kremlinPlan)',
      'infographic «Что можно увидеть в главной крепости нашей страны» — supplied by the user: colours, tiers, stars, merlons',
    ],
    dimensionsMeters: [kremlinBounds[3] - kremlinBounds[0], kremlinBounds[4], kremlinBounds[5] - kremlinBounds[2]],
    anchor: KREMLIN_ANCHOR,
    heading: 0,
    bounds: kremlinBounds,
    // one model 800 m across, measured from its middle: the near one wherever the walls are close
    lods: [650, 2200],
    // nothing round the middle: only along the wall (clearRings)
    clear: [],
    clearRings: kremlinClear,
    collider: kremlinSolids,
    status: 'review_needed',
    assetRequests: [],
  },
  KREMLIN_SQUARE_ENTRY,
  KREMLIN_PALACES_ENTRY,
  ...EGYPT_ENTRIES,
  COLOGNE_ENTRY,
  WASHINGTON_MONUMENT_ENTRY,
  LINCOLN_MEMORIAL_ENTRY,
  WHITE_HOUSE_ENTRY,
  US_CAPITOL_ENTRY,
  TOWER_OF_DAVID_ENTRY,
  JERUSALEM_WALLS_ENTRY,
  ...JERUSALEM_WALL_PIECES,
  HOLY_SEPULCHRE_ENTRY,
  AL_AQSA_MOSQUE_ENTRY,
  WESTERN_WALL_ENTRY,
  MOUNT_WALLS_ENTRY,
  DOME_OF_THE_ROCK_ENTRY,
  STOCK_EXCHANGE_ENTRY,
  ARLES_ENTRY,
  DIOCLETIAN_ENTRY,
  NARIKALA_ENTRY,
  DERBENT_NARYN_KALA_ENTRY,
  ...DERBENT_WALL_ENTRIES,
  ...BAHAI_ENTRIES,
  PROPHETS_MOSQUE_ENTRY,
  MASJID_AL_HARAM_ENTRY,
  HISTORICAL_MUSEUM_ENTRY,
  ROSTRAL_COLUMNS_ENTRY, ROSTRAL_NORTH_ENTRY,
  RUMELI_FORTRESS_ENTRY,
  MONT_SAINT_MICHEL_ENTRY,
  ST_PAULS_CATHEDRAL_ENTRY,
  SEVILLE_CATHEDRAL_ENTRY,
  PRAGUE_CASTLE_ENTRY,
  TEMPELHOF_EAST_ENTRY,
  TEMPELHOF_WEST_ENTRY,
  TEMPELHOF_ENTRY,
  MADRID_T4_SOUTH_ENTRY,
  MADRID_T4_NORTH_ENTRY,
  MADRID_T4_ENTRY,
  BILBAO_ENTRY,
  JEDDAH_HAJJ_EAST_ENTRY,
  JEDDAH_HAJJ_ENTRY,
  CDG_T1_ENTRY,
  LAX_THEME_ENTRY,
  SCHONBRUNN_ENTRY,
  ...PETERHOF_ENTRIES,
  ST_MARKS_BASILICA_ENTRY,
  DOGES_PALACE_ENTRY,
  WINDSOR_CASTLE_ENTRY,
  LOUVRE_ENTRY,
  NANDAIMON_ENTRY,
  TODAIJI_ENTRY,
  CIRCULAR_MOUND_ENTRY,
  IMPERIAL_VAULT_ENTRY,
  TEMPLE_OF_HEAVEN_ENTRY,
  POTALA_PALACE_ENTRY,
  FLORENCE_CATHEDRAL_ENTRY,
  PANTHEON_ROME_ENTRY,
  NIKE_ENTRY,
  ERECHTHEION_ENTRY,
  PROPYLAIA_ENTRY,
  PARTHENON_ENTRY,
  SANTA_CRUZ_ENTRY,
  DENVER_ENTRY,
  JEWEL_CHANGI_ENTRY,
  DULLES_ENTRY,
  TWA_ENTRY,
  ANTWERP_CENTRAL_ENTRY,
  CSMT_ENTRY,
  ST_PANCRAS_ENTRY,
  GRAND_CENTRAL_ENTRY,
  REIMS_ENTRY, CHARTRES_ENTRY, STRASBOURG_ENTRY, ST_STEPHENS_ENTRY,
  NOTRE_DAME_ENTRY,
  MILAN_ENTRY,
  NEUSCHWANSTEIN_ENTRY,
  VERSAILLES_ENTRY,
  BUCKINGHAM_PALACE_ENTRY,
  ST_BASILS_ENTRY,
  HAGIA_SOPHIA_ENTRY,
  ST_PETERS_ENTRY,
  HIMEJI_CASTLE_ENTRY,
  FORBIDDEN_CITY_ENTRY,
  GYEONGBOKGUNG_ENTRY,
  {
    id: 'brooklyn_bridge',
    name: 'Бруклинский мост',
    city: 'New York',
    country: 'USA',
    sourceRefs: [
      'OpenFreeMap tile 14/4824/6160, bridge outline 3751572622 and road 1226604500. Towers and cables stylised to fit the in-game decks.',
    ],
    anchor: [-73.99635715, 40.7056919],
    heading: -0.80843,
    dimensionsMeters: [BROOKLYN.anchors[1] - BROOKLYN.anchors[0], BROOKLYN.crown, 47],
    bounds: [BROOKLYN.anchors[0], -4, -23.5, BROOKLYN.anchors[1], BROOKLYN.crown, 23.5],
    lods: [780, 1900],
    clear: [],
    collider: brooklynBridgeSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'coimbra_university_tower',
    name: 'Часовая башня Университета Коимбры',
    city: 'Coimbra',
    country: 'Portugal',
    sourceRefs: [
      'OpenStreetMap way 115574903, OpenFreeMap tile 14/7808/6190: footprint, orientation and 34 m height',
      'Pátio das Escolas photo supplied by the user: stonework, belfry, dials, railing and flagpoles (proportions estimated)',
    ],
    // The tower shares the north-west corner of the court with the two palace wings.
    anchor: [-8.42648, 40.207796],
    heading: 11.3 * Math.PI / 180,
    // 34 m to the railing. Only the thin flagpoles rise above it.
    dimensionsMeters: [6.6, 39, 6.6],
    bounds: [-3.3, -3, -3.3, 3.3, 39, 3.3],
    lods: [180, 650],
    clear: square(3),
    clearMaxSpan: 12,
    attached: true,
    collider: [
      { rings: [square(2.96)], base: 0, top: 4.2 },
      { rings: [square(2.8)], base: 4.2, top: 22.4 },
      { rings: [square(2.65)], base: 22.4, top: 33.2 },
    ],
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'colosseum',
    name: 'Колизей',
    city: 'Rome',
    country: 'Italy',
    sourceRefs: ['Parco archeologico del Colosseo: 189 × 156 m, about 49 m high, eighty arches a storey', 'OpenStreetMap building outlines'],
    dimensionsMeters: [189, 49, 156],
    anchor: [12.49232, 41.89025],
    heading: 160 * Math.PI / 180,
    bounds: [-94.5, -3.1, -78, 98.9, 49, 78],
    lods: [800, 2600],
    clear: ellipse(98, 81),
    collider: colosseumSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'statue_of_liberty',
    name: 'Статуя Свободы',
    city: 'New York',
    country: 'United States',
    sourceRefs: ['National Park Service: 93 m overall, 46.05 m from base to torch', 'OpenStreetMap pedestal outlines'],
    dimensionsMeters: [40, 93, 40],
    anchor: [-74.044531, 40.689254],
    heading: 38 * Math.PI / 180,
    bounds: [-20, 10, -20, 20, 93, 20],
    lods: [800, 2600],
    clear: square(28),
    clearMaxSpan: 63,
    // Fort Wood: an eleven-pointed star of granite walls, the pedestal on its terrace
    stone: { ring: square(28), rgb: [176, 172, 162] },
    collider: [
      { rings: [square(20)], base: 10, top: 14 },
      { rings: [square(12.5)], base: 14, top: 23 },
      { rings: [square(8)], base: 23, top: 47 },
      { rings: [square(4)], base: 47, top: 73 },
    ],
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'sagrada_familia',
    name: 'Саграда Фамилия',
    city: 'Barcelona',
    country: 'Spain',
    sourceRefs: ['Basílica de la Sagrada Família, information booklets 4 and 10: the towers, their heights and years', 'OpenStreetMap building outlines'],
    dimensionsMeters: [108, 172.5, 97],
    anchor: [2.17428, 41.40353],
    heading: -47 * Math.PI / 180,
    bounds: [-54, -3.4, -52, 55, 172.5, 48],
    lods: [900, 2800],
    clear: box(-59, -50, 59, 46),
    collider: sagradaSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'great_sphinx',
    name: 'Большой Сфинкс',
    city: 'Giza',
    country: 'Egypt',
    sourceRefs: ['Egyptian Ministry of Tourism and Antiquities: limestone bedrock', 'OpenStreetMap monument location'],
    dimensionsMeters: [19, 20, 73],
    anchor: [31.13759, 29.97529],
    heading: 88 * Math.PI / 180,
    bounds: [-9.5, 0, -36.5, 9.5, 20, 36.5],
    lods: [600, 1600],
    clear: box(-10, -37, 10, 37),
    // to the fitted model's height map (sphynx2.glb at 19 × 20 × 73 m): the back stands 10–11 m, the head
    // 17–20 m, the paws ahead and the tail behind 3–4 m
    collider: [
      { rings: [box(-8, -36.5, 8, -33)], base: 0, top: 3.5 },
      { rings: [box(-5, -35, 5, -31)], base: 0, top: 8 },
      { rings: [box(-8, -33, 8, -11)], base: 0, top: 5 },
      { rings: [box(-6.5, -33, 6.5, 22)], base: 0, top: 7 },
      { rings: [box(-5, -31, 5, 5)], base: 0, top: 10.5 },
      { rings: [box(-5, 5, 5, 16)], base: 0, top: 17 },
      { rings: [box(-3.5, 6, 3.5, 19)], base: 0, top: 19.5 },
      { rings: [box(-2, 19, 2, 21.5)], base: 0, top: 15 },
      { rings: [box(-8, 21, 8, 36)], base: 0, top: 3.5 },
    ],
    status: 'review_needed',
    assetRequests: [],
  },
  gizaPyramid('pyramid_khufu', 'Пирамида Хеопса', [230.3, 230.3], 138.5, [31.134212, 29.979170], 8,
    'Great Pyramid: base 230.3 m, 138.5 m high today (146.6 m built), sides to the quarters'),
  gizaPyramid('pyramid_khafre', 'Пирамида Хефрена', [215.3, 215.3], 136.4, [31.130737, 29.975990], 6,
    "Pyramid of Khafre: base 215.3 m, 136.4 m high today (143.5 m built), on rock about 10 m higher than Khufu's"),
  gizaPyramid('pyramid_menkaure', 'Пирамида Микерина', [102.2, 104.6], 61, [31.128261, 29.972510], 4,
    'Pyramid of Menkaure: base 102.2 × 104.6 m, 61 m high today (65.5 m built)'),
  {
    id: 'christ_the_redeemer',
    name: 'Статуя Христа-Искупителя',
    city: 'Rio de Janeiro',
    country: 'Brazil',
    sourceRefs: [
      'Santuário Cristo Redentor: 38 m with the pedestal (30 m figure, 8 m pedestal), on the summit of Corcovado',
      'Faces east, over the city to Guanabara Bay; the model christ_redeemer.glb (docs/jesus.glb), supplied by the user, scaled whole to 38 m',
    ],
    // the model's own proportions at 38 m: arms 25.1 m across, the slab 12.8 m deep
    dimensionsMeters: [25.12, 38, 12.75],
    anchor: [-43.210457, -22.951917],
    // the model looks along +z: +x north puts its face to the east
    heading: 90 * Math.PI / 180,
    bounds: [-12.56, -8, -6.38, 12.56, 38, 6.38],
    lods: [800, 2600],
    clear: square(10),
    collider: [
      { rings: [square(6.3)], base: 0, top: 1.7 },
      { rings: [square(5)], base: 1.7, top: 9.65 },
      { rings: [circle(3.2)], base: 9.65, top: 30 },
      { rings: [box(-12.5, -1.5, 12.5, 1.5)], base: 30, top: 32.5 },
    ],
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'the_motherland_calls',
    name: 'Родина-мать зовёт!',
    city: 'Volgograd',
    country: 'Russia',
    sourceRefs: [
      'Mamayev Kurgan memorial: the figure 85 m to the tip of the sword, on a 2 m slab',
      'Faces the Volga (east-south-east); the model motherland.glb (docs/mother.glb), supplied by the user, scaled whole to 87 m with its plinth',
    ],
    // the model's own proportions at 87 m: 40 m from the sword hand to the outstretched one, the plinth 25 m deep
    dimensionsMeters: [39.99, 87, 25.03],
    anchor: [44.537113, 48.742382],
    // +z ahead: her face to the Volga, bearing about 110°
    heading: 70 * Math.PI / 180,
    bounds: [-20, -3, -12.52, 20, 87, 12.52],
    lods: [900, 3000],
    clear: square(16),
    collider: [
      { rings: [box(-12.2, -12.4, 12.2, 12.4)], base: 0, top: 3.4 },
      { rings: [circle(7)], base: 3.4, top: 34 },
      { rings: [circle(5)], base: 34, top: 55 },
    ],
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'arc_de_triomphe',
    name: 'Триумфальная арка',
    city: 'Paris',
    country: 'France',
    sourceRefs: [
      'OpenFreeMap tile 14/8296/5635 (OSM building parts): anchor and turn; the passages and heights agree with the published ones (landmarks/arcDeTriomphePlan)',
    ],
    dimensionsMeters: [ARC.hx * 2, ARC.top, ARC.hz * 2],
    anchor: [2.29504, 48.873778],
    // +z down the Champs-Élysées
    heading: 64.6 * Math.PI / 180,
    bounds: [-23.9, -1.5, -13.13, 23.9, ARC.top, 13.13],
    lods: [280, 1000],
    clear: circle(34, 16),
    collider: arcSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'brandenburg_gate',
    name: 'Бранденбургские ворота',
    city: 'Berlin',
    country: 'Germany',
    sourceRefs: [
      'OpenFreeMap tile 14/8800/5373 (OSM building parts): anchor, turn, the columns, walls and side houses, heights (landmarks/brandenburgGatePlan); mouldings by eye',
    ],
    dimensionsMeters: [66.6, GATE.top, 30.5],
    anchor: [13.377703, 52.516275],
    // +z, the way the quadriga drives, east to Pariser Platz
    heading: 96.1 * Math.PI / 180,
    bounds: [-33.3, -1.5, -6.95, 33.3, GATE.top, 23.5],
    lods: [240, 900],
    clear: box(-36, -10, 36, 26),
    collider: gateSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'pisa_tower',
    name: 'Пизанская башня',
    city: 'Pisa',
    country: 'Italy',
    sourceRefs: [
      'OpenFreeMap tile 14/8665/5975 (OSM building parts): anchor, width and the height of every storey (landmarks/pisaTowerPlan); the lean 3.97° to the south, published',
    ],
    dimensionsMeters: [16.2, 57.2, 19.3],
    anchor: [10.396634, 43.723006],
    heading: 0,
    bounds: [-8.1, -3.55, -8.29, 8.1, 57.19, 11.03],
    lods: [200, 700],
    clear: circle(10, 16),
    collider: pisaSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'palace_of_westminster',
    name: 'Биг-Бен и Вестминстерский дворец',
    city: 'London',
    country: 'United Kingdom',
    sourceRefs: [
      'OpenFreeMap tile 14/8186/5448 (OSM building parts): anchor, turn, the ranges and towers (landmarks/westminsterPlan); the three towers\' heights as published, the dressing by eye',
    ],
    dimensionsMeters: [288.7, VICTORIA.pole, 130],
    anchor: [-0.1246, 51.4995],
    // +x along the river to Big Ben, +z to the Thames
    heading: 82.9 * Math.PI / 180,
    bounds: [-148.36, -4, -78.7, 140.34, VICTORIA.pole, 51.35],
    lods: [420, 1300],
    clear: box(-150, -80, 142, 53),
    collider: westminsterSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'taj_mahal',
    name: 'Тадж-Махал',
    city: 'Agra',
    country: 'India',
    sourceRefs: [
      'OpenFreeMap tile 14/11743/6906 (OSM building parts): anchor, the plinth, the tomb, the minarets and the two red halls (landmarks/tajMahalPlan); heights as published',
    ],
    dimensionsMeters: [306, TAJ.top, 108],
    anchor: [78.04209, 27.175015],
    // +z south, to the gardens
    heading: 0,
    bounds: [-153.06, -3, -52.5, 153.06, TAJ.top, 55.5],
    lods: [380, 1200],
    clear: square(54),
    clearRings: [box(-154, -30, -124, 30), box(124, -30, 154, 30)],
    collider: tajSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'isaac_cathedral',
    name: 'Исаакиевский собор',
    city: 'Saint Petersburg',
    country: 'Russia',
    sourceRefs: [
      'OpenFreeMap tile 14/9571/4763 (OSM building parts): anchor, turn, the body, porticoes and bell towers (landmarks/isaacPlan); 101.5 m to the cross and the columns\' 17 m as published, the dressing by eye',
    ],
    dimensionsMeters: [96.9, ISAAC.top, 83.7],
    anchor: [30.306145, 59.934085],
    // +x to the altar, +z to St Isaac's Square
    heading: 36.7 * Math.PI / 180,
    bounds: [-50.4, -3, -41.6, 46.6, ISAAC.top, 42.2],
    lods: [320, 1100],
    clear: box(-49, -43, 49, 43),
    collider: isaacSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'kazan_cathedral',
    name: 'Казанский собор',
    city: 'Saint Petersburg',
    country: 'Russia',
    sourceRefs: [
      'OpenFreeMap tile 14/9572/4763 (OSM building parts): anchor, turn, the body, the ring the colonnade lies on and its gates (landmarks/kazanPlan); 71.5 m to the cross and the 96 columns as published, the dressing by eye',
    ],
    dimensionsMeters: [119.6, KAZAN.top, 119.2],
    anchor: [30.32457, 59.934219],
    // +z to Nevsky Prospect, +x to the west door
    heading: 163.5 * Math.PI / 180,
    bounds: [-59.9, -3, -38.2, 59.9, KAZAN.top, 81.2],
    lods: [300, 1000],
    clear: box(-34, -38, 54, 42),
    clearRings: [box(-62, 18, 62, 82)],
    collider: kazanSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'winter_palace',
    name: 'Зимний дворец',
    city: 'Saint Petersburg',
    country: 'Russia',
    sourceRefs: [
      'OpenFreeMap tile 14/9571/4763 (OSM building parts): anchor, turn, the ranges round the courts, the place of the Alexander Column (landmarks/winterPalacePlan); heights as published, the dressing by eye',
    ],
    dimensionsMeters: [226.8, 47.5, 286.5],
    anchor: [30.3138, 59.9404],
    // +z to Palace Square, +x to the Small Hermitage
    heading: 36.2 * Math.PI / 180,
    bounds: [-106.7, -3, -93.6, 120.3, 47.5, 193.1],
    lods: [380, 1200],
    clear: box(-107, -94, 120, 92),
    clearRings: [box(-6, 180, 9, 196)],
    collider: winterPalaceSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'admiralty',
    name: 'Адмиралтейство',
    city: 'Saint Petersburg',
    country: 'Russia',
    sourceRefs: [
      'OpenFreeMap tile 14/9571/4763 (OSM building parts): anchor, turn, the two brackets of ranges, the porticoes and the tower (landmarks/admiraltyPlan); 72.5 m to the ship as published, the dressing by eye',
    ],
    dimensionsMeters: [419.4, ADMIRALTY.tower.all, 175.8],
    anchor: [30.30859, 59.937491],
    // +z to the Alexander Garden, +x towards the Winter Palace
    heading: 37.8 * Math.PI / 180,
    bounds: [-209.4, -3, -160, 210.3, ADMIRALTY.tower.all, 16.1],
    lods: [420, 1300],
    // the brackets by the middles of their outlines; the houses in the yard stay
    clear: box(-16, -14, 16, 14),
    clearRings: [box(-153, -78, -145, -70), box(144, -82, 152, -74), box(168, -87, 185, -77)],
    collider: admiraltySolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  {
    id: 'peter_paul_fortress',
    name: 'Петропавловская крепость',
    city: 'Saint Petersburg',
    country: 'Russia',
    sourceRefs: [
      'OpenFreeMap tile 14/9571/4762 (OSM building parts and roads): anchor, turn, the wall\'s two lines, the gates where the roads go through, the cathedral\'s place (landmarks/peterPaulPlan); 122.5 m to the cross as published, the dressing by eye',
    ],
    dimensionsMeters: [594, FORT.tower.top, 437],
    anchor: [30.3166, 59.95],
    // +x along the island to the St Peter Gate, +z to the Neva
    heading: 25.7 * Math.PI / 180,
    bounds: [-292.7, -5, -231, 301.6, FORT.tower.top, 206],
    lods: [420, 1400],
    // the cathedral with the burial church; the wall by its own outline; the houses in the yard stay
    clear: box(-35, -62, 88, -3),
    clearRings: [...wallSections().map((s) => s.ring), ...GATES.map((g) => gateBox(g, -9, 9, -3, 24)), box(-240, -128, -208, -90), box(-27, 144, -17, 154)],
    collider: peterPaulSolids(),
    status: 'review_needed',
    assetRequests: [],
  },
  PERESVET_ENTRY, PERESVET_STELE_ENTRY, KURGAN_ENTRY,
  SOLDIER_ENTRY, RUINS_ENTRY, HEROES_ENTRY, HALL_ENTRY, GRIEF_ENTRY, PANORAMA_ENTRY, MILL_ENTRY, PAVLOV_ENTRY, VOLGOGRAD_STATION_ENTRY,
  SAINTS_ENTRY, NEVSKY_ENTRY,
  DKSH_ENTRY, DRAMA_ENTRY, VORKUTA_STATION_ENTRY, GLOBE_ENTRY,
  ...WHEEL_ENTRIES,
];

const METERS_PER_DEGREE_LAT = 111_194.9;

/** A point on the map in a landmark's own frame (metres, x and z). */
export function toLandmarkFrame(l: Pick<Landmark, 'anchor' | 'heading'>, lng: number, lat: number): [number, number] {
  const east = (lng - l.anchor[0]) * METERS_PER_DEGREE_LAT * Math.cos(l.anchor[1] * Math.PI / 180);
  const north = (lat - l.anchor[1]) * METERS_PER_DEGREE_LAT;
  // scene z is south: the frame's +x is at `heading` from east, +z at heading − 90° (to its right)
  const c = Math.cos(l.heading), s = Math.sin(l.heading);
  return [east * c + north * s, east * s - north * c];
}

/** A point of a landmark's frame on the map: lng, lat. */
export function fromLandmarkFrame(l: Pick<Landmark, 'anchor' | 'heading'>, x: number, z: number): [number, number] {
  const c = Math.cos(l.heading), s = Math.sin(l.heading);
  const east = x * c + z * s, north = x * s - z * c;
  return [
    l.anchor[0] + east / (METERS_PER_DEGREE_LAT * Math.cos(l.anchor[1] * Math.PI / 180)),
    l.anchor[1] + north / METERS_PER_DEGREE_LAT,
  ];
}

function inside(x: number, z: number, ring: [number, number][]) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

/**
 * The ground a landmark stands on, for its model and its solids alike, or null while a tile under it is not in.
 * A sunk one (a pyramid) stands on the mean of its corners: the relief there may hold the monument itself, as at
 * Giza, where the middle reads 35 m over the sand.
 */
export function landmarkGround(l: Landmark, groundAt: (lng: number, lat: number) => number | null): number | null {
  if (!l.sink) {
    if (!l.seat) return groundAt(l.anchor[0], l.anchor[1]);
    const [x, z, y = 0] = l.seat, height = groundAt(...fromLandmarkFrame(l, x, z));
    return height == null ? null : height - y;
  }
  const [x0, , z0, x1, , z1] = l.bounds;
  let sum = 0;
  for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) {
    const height = groundAt(...fromLandmarkFrame(l, x, z));
    if (height == null) return null;
    sum += height;
  }
  return sum / 4;
}

/** What stands: today's landmarks, or for a visitor of the past (game/world/PastVisit) those of that year. */
let standing: readonly Landmark[] = LANDMARKS;
/** Whose rings keep the map's houses off: today's, whatever the year, and in the past those of all the landmark's looks:
 *  one ground serves every year, so only going there and back changes it. */
let clearing: readonly Landmark[] = LANDMARKS;
/** All that takes a place on the ground now: today's landmarks and, on a visit to the past, those of its every year. */
export const landmarksOnGround = () => clearing;

/** From here on the landmarks are those of an old look; null: today's again. `looks`: all of the same landmark. Each thread has its own. */
export function stand(look: PastLook | null, looks: readonly PastLook[] = look ? [look] : []) {
  const gone = (l: Landmark) => l.id === look!.of && !look!.stays || l.part === look!.of && !look!.keeps?.includes(l.id) || look!.hides?.includes(l.id);
  standing = look ? [...LANDMARKS.filter((l) => !gone(l)), ...look.shows] : LANDMARKS;
  clearing = looks.length ? [...LANDMARKS, ...looks.flatMap(({ shows }) => shows)] : LANDMARKS;
}

/** Whether a map building whose middle is here gives way to a landmark's model. */
export function clearedByLandmark(lng: number, lat: number, span = 0, corners?: () => [number, number][]) {
  for (const l of clearing) {
    // a quick box first: a few hundred metres round the anchor
    if (Math.abs(lat - l.anchor[1]) > 0.01 || Math.abs(lng - l.anchor[0]) > 0.015) continue;
    if (l.clearMaxSpan !== undefined && span > l.clearMaxSpan) continue;
    const given = (at: [number, number]) => { const [x, z] = toLandmarkFrame(l, ...at); return inside(x, z, l.clear) || Boolean(l.clearRings?.some((ring) => inside(x, z, ring))); };
    if (given([lng, lat])) return true;
    // a wall round a corner: its middle is beside the line, nearly all its corners are on it
    if (!l.clearRings || !corners) continue;
    const all = corners();
    if (all.filter(given).length >= all.length * 0.85) return true;
  }
  return false;
}

/** The stone colour a building part left standing at (lng, lat) takes from a landmark, or null. */
export function stoneOfLandmark(lng: number, lat: number): [number, number, number] | null {
  for (const l of LANDMARKS) {
    if (!l.stone) continue;
    if (Math.abs(lat - l.anchor[1]) > 0.01 || Math.abs(lng - l.anchor[0]) > 0.015) continue;
    const [x, z] = toLandmarkFrame(l, lng, lat);
    if (inside(x, z, l.stone.ring)) return l.stone.rgb;
  }
  return null;
}

/** Each landmark's solids with the circle round each (frame metres), made when first asked. */
const solidCircles = new WeakMap<Landmark, { solid: LandmarkSolid; x: number; z: number; r: number }[]>();

/** A landmark's solids that come within `radius` metres of a point (lng, lat): all of a small one, the near pieces of a long wall. */
export function landmarkSolidsNear(l: Landmark, lng: number, lat: number, radius: number) {
  let circles = solidCircles.get(l);
  if (!circles) {
    circles = l.collider.map((solid) => {
      const ring = solid.rings[0];
      let x = 0, z = 0;
      for (const p of ring) { x += p[0]; z += p[1]; }
      x /= ring.length; z /= ring.length;
      const r = ring.reduce((m, p) => Math.max(m, Math.hypot(p[0] - x, p[1] - z)), 0);
      return { solid, x, z, r };
    });
    solidCircles.set(l, circles);
  }
  const [x, z] = toLandmarkFrame(l, lng, lat);
  return circles.filter((c) => Math.hypot(c.x - x, c.z - z) < radius + c.r).map((c) => c.solid);
}

const NO_SOLIDS: { landmark: Landmark; solids: LandmarkSolid[] }[] = [];

/** Each landmark whose footprint covers a point (lng, lat), with its solids over it (holes left out), lowest first. */
export function landmarkSolidsAt(lng: number, lat: number) {
  // (asked for every step of every beast and bot, and nearly always the answer is none)
  let out = NO_SOLIDS;
  for (const l of standing) {
    const reach = landmarkReach(l);
    if (Math.abs(lat - l.anchor[1]) * METERS_PER_DEGREE_LAT > reach) continue;
    const [x, z] = toLandmarkFrame(l, lng, lat);
    if (Math.abs(x) > reach || Math.abs(z) > reach) continue;
    const near = reach > 400 ? landmarkSolidsNear(l, lng, lat, 0) : l.collider;
    const solids = near.filter((s) => inside(x, z, s.rings[0]) && !s.rings.slice(1).some((ring) => inside(x, z, ring)));
    if (!solids.length) continue;
    if (out === NO_SOLIDS) out = [];
    out.push({ landmark: l, solids: solids.sort((a, b) => (a.lift ?? 0) + a.base - (b.lift ?? 0) - b.base) });
  }
  return out;
}

/** Whether a car fits through a landmark here: nothing of its models stands lower than a gate's arch. */
export function freeUnderLandmarks(lng: number, lat: number) {
  return landmarkSolidsAt(lng, lat).every(({ solids }) => solids.every((s) => s.base + (s.lift ?? 0) >= 2.1 || s.top + (s.lift ?? 0) <= 0.4));
}

/** How far a landmark's model reaches from its anchor (m, level). */
export function landmarkReach(l: Landmark) {
  const known = reaches.get(l);
  if (known !== undefined) return known;
  const [x0, , z0, x1, , z1] = l.bounds;
  const reach = Math.max(Math.hypot(x0, z0), Math.hypot(x1, z0), Math.hypot(x1, z1), Math.hypot(x0, z1));
  reaches.set(l, reach);
  return reach;
}
const reaches = new WeakMap<Landmark, number>();

/** Metres from a point to the box round a landmark's walls; 0 inside it. */
export function landmarkDistance(landmark: Landmark, lng: number, lat: number) {
  const [x, z] = toLandmarkFrame(landmark, lng, lat), [x0, , z0, x1, , z1] = landmark.bounds;
  return Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
}

/** The landmarks within `radius` metres of a point. */
export function landmarksNear(lng: number, lat: number, radius: number) {
  return standing.filter((l) => {
    const east = (lng - l.anchor[0]) * METERS_PER_DEGREE_LAT * Math.cos(l.anchor[1] * Math.PI / 180);
    const north = (lat - l.anchor[1]) * METERS_PER_DEGREE_LAT;
    return Math.hypot(east, north) < radius;
  });
}
