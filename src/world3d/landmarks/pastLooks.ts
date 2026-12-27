import { LANDMARKS, fromLandmarkFrame } from './registry.ts';
import type { PastLook } from './past.ts';
import { colosseumPast } from './colosseumPastPlan.ts';
import { kremlinPast } from './kremlinPastPlan.ts';
import { SANTA_CRUZ_PAST } from './santaCruzPastPlan.ts';
import { COIMBRA_CASTLE_PAST } from './coimbraCastlePastPlan.ts';
import { PARTHENON_PAST } from './parthenonPastPlan.ts';
import { PANTHEON_ROME_PAST } from './pantheonRomePastPlan.ts';
import { FLORENCE_CATHEDRAL_PAST } from './florenceCathedralPastPlan.ts';
import { POTALA_PALACE_PAST } from './potalaPalacePastPlan.ts';
import { TEMPLE_OF_HEAVEN_PAST } from './templeOfHeavenPastPlan.ts';
import { TODAIJI_PAST } from './todaijiPastPlan.ts';
import { LOUVRE_PAST } from './louvrePastPlan.ts';
import { WINDSOR_CASTLE_PAST } from './windsorCastlePastPlan.ts';
import { ST_MARKS_BASILICA_PAST } from './stMarksBasilicaPastPlan.ts';
import { KARNAK_PAST } from './karnakPastPlan.ts';
import { GIZA_PAST } from './gizaPastPlan.ts';
import { GIZA_LATER } from './gizaLaterPlan.ts';
import { DJOSER_PAST } from './djoserPastPlan.ts';
import { MONT_SAINT_MICHEL_PAST } from './montSaintMichelPastPlan.ts';
import { RUMELI_FORTRESS_PAST } from './rumeliFortressPastPlan.ts';
import { MASJID_AL_HARAM_PAST } from './masjidAlHaramPastPlan.ts';
import { PROPHETS_MOSQUE_PAST } from './prophetsMosquePastPlan.ts';
import { DERBENT_NARYN_KALA_PAST } from './derbentPastPlan.ts';
import { ST_PAULS_CATHEDRAL_PAST } from './stPaulsCathedralPastPlan.ts';
import { SEVILLE_CATHEDRAL_PAST } from './sevilleCathedralPastPlan.ts';
import { PRAGUE_CASTLE_PAST } from './pragueCastlePastPlan.ts';
import { HAGIA_SOPHIA_PAST } from './hagiaSophiaPastPlan.ts';
import { COLOGNE_CATHEDRAL_PAST } from './cologneCathedralPastPlan.ts';
import { BAHAI_GARDENS_PAST } from './bahaiGardensPastPlan.ts';
import { HOLY_SEPULCHRE_PAST } from './holySepulchrePastPlan.ts';
import { arlesArenaPast } from './arlesArenaPastPlan.ts';
import { DIOCLETIAN_PAST } from './diocletianPalacePastPlan.ts';
import { JERUSALEM_30_PAST } from './jerusalemAges30Plan.ts';
import { JERUSALEM_570_PAST } from './jerusalemAges570Plan.ts';
import { JERUSALEM_1150_PAST } from './jerusalemAges1150Plan.ts';
import { JERUSALEM_1545_PAST } from './jerusalemAges1545Plan.ts';

// Every old look of a landmark (plain data, for the page and for the tile workers; the models: pastModels).

const frame = (id: string) => { const { anchor, heading } = LANDMARKS.find((l) => l.id === id)!; return { anchor, heading }; };

export const PAST_LOOKS: readonly PastLook[] = [
  ...colosseumPast(frame('colosseum')),
  ...kremlinPast(frame('moscow_kremlin')),
  ...SANTA_CRUZ_PAST,
  ...COIMBRA_CASTLE_PAST,
  ...PARTHENON_PAST,
  ...PANTHEON_ROME_PAST,
  ...FLORENCE_CATHEDRAL_PAST,
  ...POTALA_PALACE_PAST,
  ...TEMPLE_OF_HEAVEN_PAST,
  ...TODAIJI_PAST,
  ...LOUVRE_PAST,
  ...WINDSOR_CASTLE_PAST,
  ...ST_MARKS_BASILICA_PAST,
  ...KARNAK_PAST,
  ...GIZA_PAST,
  ...GIZA_LATER,
  ...DJOSER_PAST,
  ...MONT_SAINT_MICHEL_PAST,
  ...RUMELI_FORTRESS_PAST,
  ...MASJID_AL_HARAM_PAST,
  ...PROPHETS_MOSQUE_PAST,
  ...DERBENT_NARYN_KALA_PAST,
  ...ST_PAULS_CATHEDRAL_PAST,
  ...SEVILLE_CATHEDRAL_PAST,
  ...PRAGUE_CASTLE_PAST,
  ...HAGIA_SOPHIA_PAST,
  ...COLOGNE_CATHEDRAL_PAST,
  ...HOLY_SEPULCHRE_PAST,
  ...BAHAI_GARDENS_PAST,
  ...JERUSALEM_30_PAST,
  ...JERUSALEM_570_PAST,
  ...JERUSALEM_1150_PAST,
  ...JERUSALEM_1545_PAST,
  ...arlesArenaPast(frame('arles_amphitheatre')),
  ...DIOCLETIAN_PAST,
];

export const lookKey = (look: PastLook) => `${look.of}@${look.year}`;
export const lookOf = (key: string | null | undefined) => key ? PAST_LOOKS.find((look) => lookKey(look) === key) ?? null : null;

/** Landmarks of one old town: a year chosen at any of them changes them all, so that there is a town to drive through and not one house. */
export const TOWNS: readonly (readonly string[])[] = [
  ['santa_cruz_coimbra', 'coimbra_university_tower'],
  ['western_wall', 'dome_of_the_rock', 'al_aqsa_mosque', 'holy_sepulchre', 'tower_of_david', 'jerusalem_walls'],
];
/** The landmarks whose past is the same as this one's, itself first. */
export const townOf = (id: string): readonly string[] => [id, ...(TOWNS.find((town) => town.includes(id)) ?? []).filter((other) => other !== id)];

const looks = new Map<string, PastLook[]>();
/** A landmark's old looks, the oldest first; in a town, those of the whole of it. */
export function looksOf(id: string): PastLook[] {
  let own = looks.get(id);
  if (own) return own;
  const town = townOf(id), all = PAST_LOOKS.filter((look) => town.includes(look.of));
  own = town.length === 1 ? all : [...new Set(all.map(({ year }) => year))].map((year) => {
    const then = town.flatMap((of) => all.filter((look) => look.year === year && look.of === of)), [first] = then;
    if (then.length === 1 && first.of === id) return first;
    // what is gone: all that each of them takes away, and the others themselves with their parts
    const gone = (look: PastLook) => [...look.hides ?? [], ...LANDMARKS.filter((l) => l.id === look.of || l.part === look.of && !look.keeps?.includes(l.id)).map((l) => l.id)];
    const mine = first.of === id ? first : undefined;
    return { of: id, year, until: first.until, about: then.some(({ about }) => about) || undefined, words: first.of, shows: then.flatMap(({ shows }) => shows),
      hides: [...new Set(then.flatMap((look) => look === mine ? look.hides ?? [] : gone(look)))],
      // it has no look of its own for the year: unless the town takes it away, it stands as today, parts and all
      keeps: mine ? mine.keeps : LANDMARKS.filter((l) => l.part === id).map((l) => l.id), stays: mine ? undefined : true };
  });
  looks.set(id, own.sort((a, b) => a.year - b.year));
  return own;
}

/** The z14 tiles whose houses these looks take away: those under the rings of what they show. */
export function tilesOfLooks(looks: readonly PastLook[], z = 14): string[] {
  const keys = new Set<string>(), size = 2 ** z;
  for (const l of looks.flatMap(({ shows }) => shows)) for (const ring of [l.clear, ...(l.clearRings ?? [])]) {
    if (!ring.length) continue;
    const at = ring.map(([x, y]) => fromLandmarkFrame(l, x, y));
    const x = at.map(([lng]) => (lng + 180) / 360 * size);
    const y = at.map(([, lat]) => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * size);
    for (let i = Math.floor(Math.min(...x)); i <= Math.floor(Math.max(...x)); i++) {
      for (let j = Math.floor(Math.min(...y)); j <= Math.floor(Math.max(...y)); j++) keys.add(`${z}/${i}/${j}`);
    }
  }
  return [...keys];
}
