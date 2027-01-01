import { fitAltaLanes } from '../../lib/town/altaLanes.ts';
import type { Town as TownData } from '../../lib/town/city.ts';
import { altaSurvey } from '../../lib/town/monuments/altaSurvey.ts';
import { flightSurvey } from '../../lib/town/monuments/flightSurvey.ts';
import { restoreMilitares } from '../../lib/town/monuments/militaresPlan.ts';
import { portalSites } from '../../lib/town/monuments/portalSites.ts';
import { viaLatinaSites } from '../../lib/town/monuments/viaLatinaSites.ts';
import { especiosaSites } from '../../lib/town/monuments/especiosaSites.ts';
import { cruzSites } from '../../lib/town/monuments/cruzSites.ts';
import { astoriaSites } from '../../lib/town/monuments/astoriaSites.ts';
import { novaSites } from '../../lib/town/monuments/novaSites.ts';
import { sofiaSites } from '../../lib/town/monuments/sofiaSites.ts';
import { novoSites } from '../../lib/town/monuments/novoSites.ts';
import { loiosSites } from '../../lib/town/monuments/loiosSites.ts';

export function restore(town: TownData) {
  fitAltaLanes(town);
  restoreMilitares(town);
  portalSites(town);
  // Lobo pp.157–165 and figs. 168–175. Keep later roof surveys and
  // storey counts. The dates refer to the first hospital buildings.
  if (town.year === 1934 || town.year === 1960 || town.year === 2026) for (const h of town.houses) {
    if (h.seed === 1758904567) { h.built = 1931; h.age = [1927, 1931, 'B']; }
    if (h.seed === 1461031692) { h.built = 1933; h.age = [1930, 1933, 'B']; }
  }
  for (const m of town.monuments) {
    const [w, d] = m.size;
    // Existing packed snapshots use the lower Couraça as the datum.
    if (m.id==='pedreira' && m.floor===73.5) {
      m.floor=81.55;
      m.floorFrom='DGT ground returns in the claustrim, estimated historically';
      m.source='Rua Dr. Guilherme Moreira, municipal inventory fig. 54, alta-295/296 and DGT. Portal axis and connecting rooms inferred.';
    }
    // Turned with the front of the great hall (laser of 2024, dossier palace-lines.md).
    if (m.id === 'via-latina') { m.at = [-34.3, 141.1]; m.turn = 171.4; }
    if (m.id === 'caldeiras') { m.from = 1944; m.size = [w, d, 17.8]; }
    if (m.id === 'jesus-college') m.size = [w, d, town.year >= 1777 ? 16.3 : 12.22];
    if (m.id === 'se-nova-cloister') m.size = [w, d, town.year >= 1777 ? 22 : 11.72];
    if (m.id === 'se-nova') m.size = [w, 60, 41];
    if (m.id === 'se-nova-nave') m.size = [w, 60, 38];
    if (m.id === 'se-nova-sacristy') m.size = [w, d, town.year >= 1920 ? 18.3 : 15.9];
    if (m.id === 'natural-history') m.size = [w, d, 17.4];
    if (m.id === 'sao-jeronimo-1720') m.size = [w, d, town.year >= 1928 ? 20 : 16.6];
    if (m.id === 'sao-jeronimo-dormitory-1920' && town.year >= 1931) m.size = [w, d, 20.3];
  }
  viaLatinaSites(town); // after the portico has its true place
  especiosaSites(town);
  cruzSites(town);
  novaSites(town);
  sofiaSites(town);
  novoSites(town);
  loiosSites(town);
  astoriaSites(town);
  // From the garden end towards the castle the retaining wall rises.
  // A constant 5.5 m above the DEM sealed the entire two-storey loggia.
  // Estimated garden coping (alta-59, 61, 129), adjoining ends unchanged.
  const garden = town.walls?.find(w => w.id === 'wall-militares');
  if (garden && garden.line.length === 5) garden.level = [105.8, 100.05, 97.74, 97.9, 95];
  // The snapshot records the original massing. Picking, labels and camera
  // clearance also need the service rooms and the chimney added at runtime.
  if (town.year === 2026) for (const m of town.monuments) {
    const [w, d] = m.size;
    if (m.id === 'physics') m.size = [w, d, Math.max(altaSurvey.westRoom, altaSurvey.eastRoom)];
    if (m.id === 'general-library') m.size = [w, d, flightSurvey.library[1]];
    if (m.id === 'sao-jeronimo-wards-1920') m.size = [w, d, 20 + altaSurvey.chimney];
    // DGT roof returns, in the old ridge frame. The 123 m terrace runs
    // from +7.4 to -14.1. Beyond it only the central stem reaches -37.
    // Its ends lie at -32.0 and +34.9 (laser of 2024, dossier faculty-mathematics.md).
    // Keep the two records for picking, clearance and the map compiler.
    if (m.id === 'mathematics') {
      m.at = [236.33, 149.84]; m.size = [66.9, 21.3, 31.3];
    }
    if (m.id === 'mathematics-low') {
      m.at = [238.98, 171.18]; m.turn = 352.8; m.size = [21.1, 22.4, 26.3];
    }
  }
}
