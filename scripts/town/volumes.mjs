// Compact survey products only. The metre grids are not required for a bake.
import { isArnadoShell } from '../../lib/town/arnado542.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { isAdro14, isOchre } from '../../lib/town/besideCasaMedieval.ts';
import { frontOf } from '../../lib/town/fronts.ts';
import { isNumberEight } from '../../lib/town/sargentoMor.ts';
import { isPavilion } from '../../lib/town/pavilion.ts';
import { compoundFaces, elevation, roofFaces } from '../../lib/town/roofPlanes.ts';
import { drawnGround } from './ground.mjs';
import { outlineSeed } from './plots.mjs';
import { todayOutlines } from './seen.mjs';
import { ruaVelha, joinVelha } from './trace/rua-velha.mjs';
import { ferreiraBorges } from './trace/ferreira-borges.mjs';
import { arcoAlmedina } from './trace/arco-almedina.mjs';
import { quebraCostas } from './trace/quebra-costas.mjs';
import { cabido } from './trace/cabido.mjs';
import { carqueja } from './trace/carqueja.mjs';
import { couraca } from './trace/couraca.mjs';
import { couracaLisboa } from './trace/couraca-lisboa.mjs';
import { largoDomDinis } from './trace/largo-dom-dinis.mjs';
import { ruaJoseFalcao } from './trace/rua-jose-falcao.mjs';
import { pedroRocha } from './trace/pedro-rocha.mjs';
import { sameWalls } from './sameWalls.mjs';
import { compoundFit, photoFit, municipalFit, registeredFit, repeatedFit, neighbourSurvey, shadowFit, silhouetteFit, multiFit } from './compound.mjs';

const survey = JSON.parse(gunzipSync(readFileSync(new URL('../../data/roof-parts.json.gz', import.meta.url))));
export const openings = survey.openings;
const buildings = new Map(survey.buildings.map(b => [b.seed, b]));
buildings.set(ruaVelha.seed, ruaVelha);

export function canSurvey(h) {
  return h.outline && !h.front && !frontOf(h, 2026) && !isOchre(h, 2026) && !isAdro14(h, 2026) && !isNumberEight(h, 2026) && !isArnadoShell(h);
}

// A seed identifies a plot, not its shape. Reject stale subdivisions, even
// if only the edge order changed (it would move the entrance and windows).
export function matches(h, observation) {
  return canSurvey(h) && JSON.stringify(h.outline) === JSON.stringify(observation.outline);
}

function clearsTerrain({ ring, eaves }, land) {
  return ring.every(([x,z], i) => {
    const [u,v] = ring[(i+1)%ring.length], n = Math.ceil(Math.hypot(u-x,v-z));
    for (let k=0; k<n; k++) if (land(x+(u-x)*k/n, z+(v-z)*k/n) > eaves-.6) return false;
    return true;
  });
}

// A row is keyed by plot, then by the position of its volume. Check the
// actual ring too: a plane's intercept is relative to that ring's first point.
let slopes;
function slopeRows() {
  if (!slopes) {
    const file = new URL('../../data/roof-planes.json.gz', import.meta.url);
    const { roofs } = JSON.parse(gunzipSync(readFileSync(file)));
    slopes = new Map(roofs.map(([seed, index, ring, planes]) => [seed*4+index, { ring, planes }]));
  }
  return slopes;
}

function measured(h, index, ring, old, land) {
  const row = slopeRows().get(h.seed*4+index);
  const same = row && JSON.stringify(row.ring) === JSON.stringify(ring), shift = !row || same ? null : sameWalls(ring, row.ring);
  if (!same && !shift || old.ridge<=old.eaves) return;
  const planes = shift ? row.planes.map(shift) : row.planes;
  const faces = roofFaces(ring,planes);
  const ys = faces.flatMap(({ plane, outline }) => outline.map(p => elevation(plane,ring[0],p)));
  if (!ys.length || !ys.every(Number.isFinite)) return;
  const eaves = Math.floor(Math.min(...ys)*100)/100, ridge = Math.ceil(Math.max(...ys)*100)/100;
  // The actual wall must fit under the lowest corner of this roof.
  // Reject a bad extrapolation instead of shifting a plane or moving the door.
  if (ridge-eaves>9 || ridge-eaves<.45 || Math.abs(old.ridge-ridge)>2 ||
      Math.abs(old.eaves-eaves)>2 || eaves<=h.foot+.6) return;
  if (!index && eaves<h.floor+2.45*h.floors) return;
  if (!clearsTerrain({ ring, eaves }, land)) return;
  return { eaves, ridge, planes };
}

export function withRoofPlanes(town, ground, plots, fitCompound = true) {
  if (town.year !== 2026) return town;
  const land = drawnGround(ground);
  // A local incremental build may still have the previous surface when
  // an individual street survey has just been added to the source files.
  plots ??= new Map(todayOutlines().map(o => [outlineSeed(o.m),o]));
  for (const h of town.houses) {
    const old = h.lidar;
    const plot = plots.get(h.seed);
    if (!old || old.compound || !plot || plot.front || h.courts || !canSurvey(h) || isPavilion(h,2026)) continue;
    if (!old.parts) {
      const fit = measured(h,0,h.outline,old,land);
      if (fit) h.lidar = { ...old, ...fit };
      if (fitCompound) {
        const roof = compoundFit(h,h.lidar);
        if (roof && clearsTerrain({ring:h.outline,eaves:roof.eaves},land)) {
          const {planes,...rest} = h.lidar;
          h.lidar = {...rest,...roof};
        }
      }
      continue;
    }
    // Never edit the cached subdivision in place. The comparison bake
    // needs the original eaves and ridge of each wing.
    const parts = old.parts.map((w,i) => {
      const fit = measured(h,i,w.ring,w,land);
      return fit ? { ...w, ...fit } : w;
    });
    h.lidar = { ...old, parts, eaves: parts[0].eaves, ridge: parts[0].ridge };
  }
  return town;
}

export function withPhotoRoofs(town, ground, plots, fine = false) {
  return applySurvey(town,ground,plots,fine ? municipalFit : photoFit);
}

export function withRegisteredRoofs(town, ground, plots) {
  return applySurvey(town,ground,plots,registeredFit);
}

export function withRepeatedRoofs(town, ground, plots) {
  return applySurvey(town,ground,plots,repeatedFit);
}

// The measurement a house had before it received a neighbour's detail.
// Later surveys were recorded against either of the two (see present.mjs).
export const ownSurvey = new WeakMap();

export function withNeighbourRoofs(town, ground, plots) {
  if (town.year !== 2026) return town;
  const own = town.houses.map(h => h.lidar);
  applySurvey(town,ground,plots,neighbourSurvey(town.houses, h => !!h.front || !!tracedRoof(h.seed)));
  town.houses.forEach((h,i) => { if (h.lidar !== own[i]) ownSurvey.set(h,own[i]); });
  return town;
}

export function withShadowRoofs(town,ground,plots) {
  return applySurvey(town,ground,plots,shadowFit);
}

export function withMultiRoofs(town,ground,plots) {
  return applySurvey(town,ground,plots,multiFit);
}

export function withSilhouettes(town,ground,plots) {
  return applySurvey(town,ground,plots,silhouetteFit);
}

export const tracedRoof = seed => ferreiraBorges.get(seed) ?? arcoAlmedina.get(seed) ??
  quebraCostas.get(seed) ?? cabido.get(seed) ?? carqueja.get(seed) ?? couraca.get(seed) ??
  couracaLisboa.get(seed) ?? largoDomDinis.get(seed) ?? ruaJoseFalcao.get(seed) ??
  pedroRocha.get(seed);

function applySurvey(town, ground, plots, fit) {
  if (town.year !== 2026) return town;
  const land=drawnGround(ground);
  plots ??= new Map(todayOutlines().map(o=>[outlineSeed(o.m),o]));
  for (const h of town.houses) {
    if (!h.lidar || (fit===photoFit && !h.lidar.planes && !h.lidar.compound)) continue;
    // Keep the hand-traced glazing and caps when refining automatic roofs.
    const trace = tracedRoof(h.seed);
    if (trace && h.lidar.compound?.slopes === trace.slopes) continue;
    const plot=plots.get(h.seed);
    if (!plot || plot.front || h.courts || !canSurvey(h) || isPavilion(h,2026)) continue;
    const measured=fit(h);
    if (!measured || !clearsTerrain({ring:h.outline,eaves:measured.eaves},land)) continue;
    const {planes,...rest}=h.lidar;
    h.lidar={...rest,...measured};
  }
  return town;
}

export function withVolumes(town, ground, fitPlanes = true, plots, fitCompound = true) {
  if (town.year !== 2026) return town;
  const land = drawnGround(ground);
  for (const h of town.houses) {
    const survey = tracedRoof(h.seed);
    // These surveyed pitches coexist with the location-based fronts in
    // fronts.ts. Keep the general canSurvey exclusion for automatic fits.
    if (survey && !h.front && !h.courts && !h.streetWalls &&
        (JSON.stringify(h.outline) === JSON.stringify(survey.outline) ||
         (survey.sourceOutline && JSON.stringify(h.outline) === JSON.stringify(survey.sourceOutline)))) {
      const { outline, slopes, panels, caps, groups = [slopes.map((_,i) => i)] } = survey;
      const heights = compoundFaces(outline,{slopes,groups}).flatMap(face =>
        face.outline.map(p => elevation(face.plane,outline[0],p)));
      const eaves = Math.floor(Math.min(...heights)*100)/100;
      // The highest measured part, as for the fitted roofs: a stack or a
      // raised room can stand above the main ridge.
      const ridge = Math.ceil(Math.max(...compoundFaces(outline,{slopes,groups,caps}).flatMap(face =>
        face.outline.map(p => elevation(face.plane,outline[0],p))))*100)/100;
      const floors = survey.floors ?? h.floors;
      // On steep streets some measured storeys start at the
      // downhill landing. Preserve the absolute pavement at every sample.
      const datum = h.land && survey.datum >= h.foot ? survey.datum : h.floor;
      if (eaves >= datum + 2.48*floors && clearsTerrain({ring:outline,eaves},land)) {
        if (survey.sourceOutline) Object.assign(h, structuredClone({outline,...survey.frame}));
        if (datum !== h.floor) {
          const shift = value => value + h.floor - datum;
          h.land = h.land.map(v => Array.isArray(v) ? v.map(shift) : shift(v));
          h.floor = datum;
        }
        const previous = h.lidar?.previous ?? h.floors;
        h.lidar = { eaves, ridge, compound:{ slopes, groups, panels, caps } };
        // A lower courtyard wing must not pull the windows of the street front down.
        if (survey.openingEaves) h.lidar.openingEaves = survey.openingEaves;
        if (previous !== floors) h.lidar.previous = previous;
        h.floors = floors;
        continue;
      }
    }
    const row = buildings.get(h.seed);
    if (!row || h.courts || isPavilion(h, 2026)) continue;
    if (!matches(h,row) && !(row === ruaVelha && matches(h,{outline:ruaVelha.rim}))) continue;
    if (row === ruaVelha && (h.open || h.streetWalls || h.land?.some(v => typeof v !== 'number'))) continue;
    const { parts } = row, { eaves, ridge } = parts[0];
    const storey = (eaves-h.floor)/h.floors;
    if (storey < 2.48 || storey > (h.floors === 1 ? 10 : 5)) continue;
    if (!parts.every(p => p.eaves > h.foot + .6 && clearsTerrain(p, land))) continue;
    h.lidar = { ...h.lidar, eaves, ridge, parts };
    if (row === ruaVelha) {
      joinVelha(h);
      h.lidar.openingEaves = row.openingEaves;
    }
  }
  return fitPlanes ? withRoofPlanes(town, ground, plots, fitCompound) : town;
}
