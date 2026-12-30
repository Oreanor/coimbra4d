// The heavy point cloud is needed only for offline work in sites/coimbra-timeline/data-in.
// All elevations are metres above sea level, in the same datum as the DGT terrain.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { canSurvey, withVolumes, withPhotoRoofs, withRegisteredRoofs, withRepeatedRoofs, withNeighbourRoofs, withShadowRoofs, withSilhouettes, withMultiRoofs } from './volumes.mjs';
import { isPavilion } from '../../lib/town/pavilion.ts';
import { outlineSeed } from './plots.mjs';
import { montarroioLights } from './montarroio.mjs';
import { todayOutlines } from './seen.mjs';

let survey;
const data = () => survey ??= JSON.parse(gunzipSync(readFileSync(new URL('../../data/lidar.json.gz', import.meta.url))));
const round = m => Math.round(m * 10) / 10;

/** Class 6 elevations at the 8th, 50th and 92nd percentiles, inside the walls.
 * Trim the influence of chimneys, overhanging trees and lower annexes. The
 * bounds describe the principal roof, not the top and bottom of every wing. */
export function fitRoof(h, [, count, coverage, low, middle, high], known) {
  if (count < 10 || coverage < 65 || high < middle || middle < low || high - low > 9) return null;
  const pavilion = isPavilion(h, 2026);
  const flat = h.courts ? h.courts.roof === 'flat' : pavilion || high - low <= 0.6;
  const fall = flat ? 0 : Math.min(1.9, (high - low) * 0.6, (middle - low) * 0.85 + 0.35);
  const uphill = h.floor + Math.max(0, ...(h.land ?? []).flat());
  const eaves = round(Math.max(middle - fall, uphill + 0.5, (h.courts?.high ?? -Infinity) + 0.9));
  if (eaves > middle + 0.5 || middle - h.floor < 2.45 || middle - h.floor > 65) return null;
  const height = eaves - h.floor;
  let floors = h.floors;
  // A floor count from a map or observation wins. Change a guess only
  // where its implied storey heights are implausible for ordinary housing.
  const ordinary = h.kind === 'house' || h.kind === 'shop' || h.kind === 'palace';
  if (!known && !pavilion && ordinary && (height / floors < 2.6 || height / floors > 4.1)) {
    const typical = h.built < 1935 ? 3.45 : 3.05;
    floors = Math.max(1, Math.min(18, Math.round(height / typical)));
    // On a surviving pre-war house a low roof alone is not evidence that
    // a floor was demolished. Keep the count or decline the measurement.
    if (h.built < 1935) floors = Math.max(h.floors, floors);
  }
  if (height / floors < 2.48 || height / floors > (ordinary && floors > 1 ? 5 : 10)) return null;
  const ridge = flat ? eaves : round(Math.max(eaves + 0.35, middle + Math.min(2.5, high - middle + 0.15)));
  return { eaves, ridge, floors };
}

export function withLidar(town, ground, fitPlanes = true, fitCompound = true, fitPhoto = true, fine = true, local = true, repeated = true, neighbours = true, shadows = true, silhouettes = true, multi = true) {
  if (town.year !== 2026) return town;
  const plots = new Map(todayOutlines().map(o => [outlineSeed(o.m), o]));
  const measurements = new Map(data().roofs.map(r => [r[0], r]));
  for (const h of town.houses) {
    const o = plots.get(h.seed), row = measurements.get(h.seed);
    if (!row || !o || h.lidar || !canSurvey(h)) continue;
    const fit = fitRoof(h, row, o.sure);
    if (!fit) continue;
    h.lidar = { eaves: fit.eaves, ridge: fit.ridge };
    if (fit.floors !== h.floors) {
      h.lidar.previous = h.floors;
      h.floors = fit.floors;
    }
  }
  if (!ground) return town;
  withVolumes(town, ground, fitPlanes, plots, fitCompound);
  if (fitPlanes && fitCompound && fitPhoto) {
    withPhotoRoofs(town,ground,plots);
    if (fine) withPhotoRoofs(town,ground,plots,true);
    if (fine && local) withRegisteredRoofs(town,ground,plots);
    if (fine && local && repeated) withRepeatedRoofs(town,ground,plots);
    if (fine && local && repeated && neighbours) {
      withNeighbourRoofs(town,ground,plots);
      if (shadows) withShadowRoofs(town,ground,plots);
      if (shadows && silhouettes) {
        withSilhouettes(town,ground,plots);
        if (multi) withMultiRoofs(town,ground,plots);
      }
    }
  }
  if (fitPlanes && fitCompound && fitPhoto && fine && local && repeated) montarroioLights(town.houses);
  return town;
}

/** Keys refer to the unshifted crown centres in decimetres on the photograph. */
export function canopyHeights(year) {
  if (year !== 2026) return undefined;
  return new Map(data().trees.map(([x, z, height]) => [x * 100000 + z, height / 10]));
}
