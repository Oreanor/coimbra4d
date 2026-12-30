import type { Project, Words } from '../../cities/project.ts';
import { evidenceLink, references, type Appearance, type EvidenceEntry, type References } from '../../cities/evidence.ts';
import { checkClimate, type Climate } from '../../cities/climate.ts';
import { checkSpecies, packPlants } from './plants.ts';
import { extent, finishes, type Block, type Finish } from '../../lib/town/structures.ts';
import { reach as mounts } from '../../lib/town/lampFixtures.ts';
import type { Species } from '../../lib/species.ts';
import type { Trust, View } from '../../cities/places.ts';
import { layouts, validateArchitecture, type FacadeProfile, type RegionalStyle, type LayoutId } from '../../lib/architecture/styles.ts';
import { pavingMaterials, stands, type Age, type P, type PavingMaterial, type Street, type Town } from '../../lib/town/city.ts';
import { latFrom01, lngFrom01, mercatorX01, mercatorY01 } from '../../src/world3d/map/camera.ts';
import { supportedLanguages, translated, type Lang, type LanguageSet } from '../../src/i18n/languages.ts';
import type { LngLat } from '../../src/world3d/mercator.ts';

type Local = Partial<Words>;
const pavedKinds = ['road', 'street', 'lane', 'square', 'bridge'] as const;
type PeriodPaving = Partial<Record<typeof pavedKinds[number], PavingMaterial>>;
type Terrain = References & { step: number; rows: number[][] };
type Dated = References & { id: string; from: number; to?: number; trust: Trust; appearance?: Appearance };
export type Input = {
  prebuild?: boolean;
  ageScale?: { to: number; colour: string }[];
  climate?: Climate;
  species?: Species[];
  plants?: (Dated & { at: P; species: string; shape?: number; size?: number })[];
  architecture?: Partial<Record<LayoutId, RegionalStyle>>;
  models?: { id: string; blocks: Block[] }[];
  monuments?: (Dated & { at: P; turn: number; model: string })[];
  walls?: (Dated & { line: P[]; height: number; thick: number; face: Finish })[];
  id: string; region: string; timeZone: string; origin: LngLat; radius: number; ceiling: number;
  languages: LanguageSet; primaryLanguage: Lang; title: Local; intro: Local;
  views: (Omit<View, 'at'> & { at: P })[];
  terrain: Terrain;
  sources: { id: string; title: string; note: string; url?: string }[];
  periods: {
    id: string; year: number; paving?: PeriodPaving; yards?: Town['yards']; lighting?: Town['lighting'];
    terrain?: Terrain;
    vectors?: References & { id: string; format?: 'mvt' | 'geojson' };
    name: Local; heading?: { town: Local; time: Local }; text: Local; note: Local; map: Local; plain: number; water: number;
  }[];
  presentEpoch?: string;
  streets: (Dated & Pick<Street, 'kind' | 'width' | 'line' | 'paving' | 'bridgeStyle'>)[];
  houses: (Dated & { at: P; turn: number; w: number; d: number; floors: number; seed: number;
    built?: number; age?: Age;
    profile: Omit<FacadeProfile, 'variant'>; label?: { name: Local; about: Local; today: Local; up: number } })[];
};

function check(ok: unknown, what: string): asserts ok {
  if (!ok) throw new Error('Invalid city data: ' + what);
}
export function checkId(id: string) {
  check(typeof id === 'string' && /^[a-z][a-z0-9-]{0,62}$/.test(id) && !Object.hasOwn(Object.prototype, id), 'id ' + id);
}
const positive = (n: number) => Number.isFinite(n) && n > 0;
const text = (s?: string) => typeof s === 'string' && !!s.trim();
function unique(items: { id: string }[], key: string) {
  for (const { id } of items) checkId(id);
  check(new Set(items.map(o => o.id)).size === items.length, 'duplicate ' + key);
}

/** Regular height grid centred on the origin, north row first. Extend the last samples to the horizon. */
export function surface({ rows, step }: Input['terrain']) {
  check(Array.isArray(rows) && rows.every(Array.isArray) && rows.length >= 2, 'elevation grid');
  const w = rows[0].length, h = rows.length;
  check(positive(step) && h >= 2 && w >= 2 && rows.every(r => r.length === w &&
    r.every(v => Number.isFinite(v) && Math.abs(v) <= 3276)), 'elevation grid');
  return (east: number, south: number) => {
    const x = Math.min(w - 1, Math.max(0, east / step + (w - 1) / 2));
    const z = Math.min(h - 1, Math.max(0, south / step + (h - 1) / 2));
    const i = Math.min(w - 2, Math.floor(x)), j = Math.min(h - 2, Math.floor(z));
    const row = (k: number) => rows[k][i] + (rows[k][i + 1] - rows[k][i]) * (x - i);
    return row(j) + (row(j + 1) - row(j)) * (z - j);
  };
}

export function prepare(input: Input, root: string) {
  if (input.climate !== undefined) checkClimate(input.climate);
  const species = input.species ?? [], plants = input.plants ?? [];
  checkSpecies(species);
  check(Array.isArray(plants), 'plants');
  unique(species, 'species');
  if (input.architecture !== undefined) validateArchitecture(input.architecture);
  const { id, origin, languages, primaryLanguage, periods, radius, views, timeZone, region, sources, presentEpoch } = input;
  checkId(id);
  check(input.prebuild === undefined || typeof input.prebuild === 'boolean', 'prebuild');
  check(id !== 'coimbra' && text(region), 'city');
  new Intl.DateTimeFormat('en', { timeZone });
  check(text(timeZone) && origin.length === 2 && Math.abs(origin[0]) < 179 && Math.abs(origin[1]) <= 80, 'origin/time zone');
  check(positive(radius) && radius <= 3000 && positive(input.ceiling), 'limits');
  check(Array.isArray(languages) && languages.includes(primaryLanguage) && new Set(languages).size === languages.length &&
    languages.every(l => supportedLanguages.includes(l)), 'languages');
  function words(value: Local): Words {
    check(languages.every(l => text(value[l])), 'translation ' + JSON.stringify(value));
    const fallback = value[primaryLanguage]!;
    return translated(id => value[id] ?? fallback);
  }
  unique(views, 'view'); unique(sources, 'source'); unique(periods, 'period');
  check(views.length && periods.length && (!presentEpoch || periods.some(p => p.id === presentEpoch)), 'views/periods');
  const span = 40_075_016.7 * Math.cos(origin[1] * Math.PI / 180);
  function point(at: P) {
    check(at.length === 2 && at.every(Number.isFinite) && Math.hypot(...at) <= radius, 'position ' + at);
    return at;
  }
  function locate(at: P): LngLat {
    const [x, z] = point(at);
    return [lngFrom01(mercatorX01(origin[0]) + x / span), latFrom01(mercatorY01(origin[1]) + z / span)];
  }
  const defaultGround = surface(input.terrain);
  const grounds = new Map<string, ReturnType<typeof surface>>();
  const project: Project = {
    climate: input.climate,
    species, planted: [],
    settings: {
      id, assetRoot: root, region, timeZone, languages, primaryLanguage, presentEpoch,
      geography: { origin, nearCenter: origin, nearRadius: radius, nearZoom: 14,
        rings: [{ half: 12, cells: 16 }, { half: 44, cells: 4 }] },
      camera: { ceiling: input.ceiling, initialView: views[0].id },
      maps: { standard: { width: 1024, height: 1024 }, byEpoch: {} },
      timeline: periods.map(({ id, year }) => ({ id, year })),
    },
    title: words(input.title), intro: words(input.intro),
    views: views.map(v => {
      check(positive(v.height) && v.height <= input.ceiling && [v.heading, v.tilt].every(Number.isFinite), v.id);
      return { ...v, at: locate(v.at) };
    }),
    periods: {}, levels: [], sources: sources.map(({ id, title, note, url }) => {
      check(text(title) && text(note) && (!url || ['https:', 'http:'].includes(new URL(url).protocol)), id);
      return { id, title, url: url || root + '/sources/' + id + '.txt' };
    }),
  };
  function source(key: string) {
    const entry = project.sources.find(s => s.id === key);
    check(entry, 'unknown source ' + key);
    return entry;
  }
  function checkRefs(refs: References) {
    check(refs.extraSources === undefined || Array.isArray(refs.extraSources), 'extraSources');
    const ids = references(refs);
    check(new Set(ids).size === ids.length, 'duplicate source ' + refs.source);
    ids.forEach(source);
  }
  checkRefs(input.terrain);
  const scale = input.ageScale;
  if (scale !== undefined) {
    check(Array.isArray(scale) && scale.length > 0 && scale.length <= 32 &&
      scale.every((e, i) => e && Number.isSafeInteger(e.to) && (!i || e.to > scale[i-1].to) &&
        typeof e.colour === 'string' && /^#[a-f0-9]{6}$/i.test(e.colour)) &&
      new Set(scale.map(e => e.colour.toLowerCase())).size === scale.length, 'ageScale');
    let reach = radius;
    for (const h of input.houses) reach = Math.max(reach, Math.hypot(...h.at) + Math.hypot(h.w/2, h.d));
    reach = Math.ceil(reach) + 2;
    const side = Math.min(4096, Math.max(256, 2 ** Math.ceil(Math.log2(2 * reach))));
    project.ages = { epochs: scale, middle: [0, 0], reach, side };
  }
  for (const h of input.houses) {
    if (h.built === undefined && h.age === undefined) continue;
    const { age, built } = h;
    check(scale && Array.isArray(age) && (age.length === 3 || age.length === 4) &&
      built !== undefined && Number.isSafeInteger(built) && built <= scale[scale.length - 1].to &&
      (age[0] === null || (Number.isSafeInteger(age[0]) && age[0] <= built)) &&
      Number.isSafeInteger(age[1]) && built <= age[1] && ['A','B','C','D','E'].includes(age[2]) &&
      (age.length === 3 || (Array.isArray(age[3]) && age[3].length === 2 &&
        age[3].every(Number.isSafeInteger) && age[3][0] <= age[3][1])), 'age ' + h.id);
  }
  for (const s of input.streets) {
    if (s.kind === 'bridge') {
      check(s.bridgeStyle === 'stone-arch' || s.bridgeStyle === 'concrete-deck', 'bridgeStyle ' + s.id);
      check(s.width > 0.7 && s.line.length >= 2 && s.line.every(([x, z], i) =>
        !i || x !== s.line[i - 1][0] || z !== s.line[i - 1][1]), 'bridge geometry ' + s.id);
    } else check(s.bridgeStyle === undefined, 'bridgeStyle ' + s.id);
    if (s.paving !== undefined) check(pavedKinds.some(k => k === s.kind) &&
      pavingMaterials.includes(s.paving), 'paving ' + s.id);
  }
  for (const plant of plants) {
    point(plant.at);
    const kind = species.find(s => s.id === plant.species);
    const shape = plant.shape ?? 0, size = plant.size ?? 1;
    check(kind && Number.isInteger(shape) && shape >= 0 && shape < kind.shapes &&
      Number.isFinite(size) && size >= 1/127 && size <= 2, 'plant ' + plant.id);
  }
  const { models = [], monuments = [], walls = [] } = input;
  unique(models, 'model');
  const registry = new Map(models.map(m => [m.id, m.blocks]));
  for (const m of models) {
    check(Array.isArray(m.blocks) && m.blocks.length && m.blocks.some(b => b.base === 0), 'model ' + m.id);
    for (const { bounds, base, top, material } of m.blocks) {
      check(Array.isArray(bounds) && bounds.length === 4 && bounds.every(Number.isFinite) &&
        bounds[0] < bounds[2] && bounds[1] < bounds[3] && bounds[3] <= 0 &&
        Number.isFinite(base) && Number.isFinite(top) && base >= 0 && top > base && finishes.includes(material), 'block ' + m.id);
    }
  }
  for (const m of monuments) {
    point(m.at);
    check(registry.has(m.model) && Number.isFinite(m.turn), 'model for ' + m.id);
    const angle = m.turn * Math.PI / 180, cos = Math.cos(angle), sin = Math.sin(angle);
    for (const { bounds: [left, back, right, front] } of registry.get(m.model)!) {
      for (const x of [left, right]) for (const z of [back, front])
        point([m.at[0] - x * cos + z * sin, m.at[1] - x * sin - z * cos]);
    }
  }
  for (const w of walls) {
    check(positive(w.height) && positive(w.thick) && finishes.includes(w.face) && w.line.length >= 2 &&
      w.line.every(([x, z], i) => !i || x !== w.line[i - 1][0] || z !== w.line[i - 1][1]), 'wall ' + w.id);
    w.line.forEach(point);
  }
  for (const obj of [...input.houses, ...input.streets, ...plants, ...monuments, ...walls]) {
    checkId(obj.id); checkRefs(obj);
    if (obj.appearance !== undefined) {
      check(obj.appearance && ['known', 'restored', 'guess'].includes(obj.appearance.trust), 'appearance ' + obj.id);
      checkRefs(obj.appearance);
    }
    check(['known', 'restored', 'guess'].includes(obj.trust) && Number.isInteger(obj.from) &&
      (obj.to === undefined || (Number.isInteger(obj.to) && obj.to > obj.from)), obj.id);
  }
  const plantFiles = new Map<string, Buffer>();
  const evidence = new Map<string, EvidenceEntry[]>();
  const towns = periods.map((p, index) => {
    const { year } = p;
    const terrain = p.terrain === undefined ? input.terrain : p.terrain;
    check(terrain && typeof terrain === 'object', 'terrain ' + p.id);
    checkRefs(terrain);
    if (p.vectors !== undefined) {
      checkId(p.vectors?.id);
      check(p.vectors.format === undefined || ['mvt', 'geojson'].includes(p.vectors.format), 'vectors format');
      checkRefs(p.vectors);
    }
    const ground = terrain === input.terrain ? defaultGround : surface(terrain);
    grounds.set(p.id, ground);
    if (p.lighting !== undefined) {
      const light = p.lighting;
      check(light && typeof light.electric === 'boolean' && Number.isFinite(light.glow) && light.glow >= 0 &&
        Number.isFinite(light.windows) && light.windows >= 0 && light.windows <= 1 &&
        (light.lamps === undefined || Array.isArray(light.lamps)), 'lighting ' + p.id);
      unique(light.lamps ?? [], 'lamp');
      for (const site of light.lamps ?? []) {
        point(site.at);
        source(site.source);
        check(Object.hasOwn(mounts, site.mount) && Number.isFinite(site.turn) &&
          (site.mount === 'post' ? !('height' in site) : positive(site.height)), 'lamp ' + site.id);
      }
    }
    if (p.yards !== undefined) {
      const y = p.yards;
      check(y && typeof y.laid === 'boolean' &&
        [y.garden, y.paved, y.vines, y.lawn, y.fallow].every(v => Number.isFinite(v) && v >= 0 && v <= 1) &&
        y.vines + y.lawn + y.fallow <= 1, 'yards ' + p.id);
    }
    if (p.paving !== undefined) {
      check(p.paving && typeof p.paving === 'object' && !Array.isArray(p.paving) &&
        Object.entries(p.paving).every(([kind, material]) =>
          pavedKinds.some(k => k === kind) && pavingMaterials.includes(material)), 'paving ' + p.id);
    }
    check(Number.isSafeInteger(year) && (!index || year > periods[index - 1].year) &&
      [p.water, p.plain].every(Number.isFinite), p.id);
    project.levels.push([year, p.water, p.plain]);
    const when = translated(() => String(year));
    const name = words(p.name);
    const heading = p.heading && { town: words(p.heading.town), time: words(p.heading.time) };
    project.periods[p.id] = { name, heading, glow: p.lighting?.glow, note: words(p.note), story: { when, text: words(p.text) },
      sheet: { name, made: words(p.map) }, places: [] };
    const houses = input.houses.filter(o => stands(o, year)), streets = input.streets.filter(o => stands(o, year));
    const planting = plants.filter(o => stands(o, year));
    const structures = monuments.filter(o => stands(o, year)), boundaries = walls.filter(o => stands(o, year));
    unique([...houses, ...streets, ...planting, ...structures, ...boundaries], 'object in ' + p.id);
    const entries = (kind: EvidenceEntry['kind'], objects: Dated[]): EvidenceEntry[] =>
      objects.map(({ id, source, extraSources, trust, appearance }) => ({
        id, kind, location: { source, extraSources, trust }, appearance,
      }));
    evidence.set(p.id, [
      { kind: 'terrain', id: 'terrain', location: { source: terrain.source, extraSources: terrain.extraSources } },
      ...(p.vectors ? [{ kind: 'vectors' as const, id: p.vectors.id,
        location: { source: p.vectors.source, extraSources: p.vectors.extraSources } }] : []),
      ...entries('street', streets), ...entries('house', houses), ...entries('plant', planting),
      ...entries('wall', boundaries), ...entries('monument', structures),
      ...(p.lighting?.lamps ?? []).map(l => ({ kind: 'lamp' as const, id: l.id, location: { source: l.source } })),
    ]);
    if (planting.length) {
      project.planted!.push(p.id);
      plantFiles.set(p.id, packPlants(planting, species, ground));
    }
    check(new Set(houses.map(o => o.seed)).size === houses.length, 'duplicate seed in ' + p.id);
    const town: Town = {
      cityId: id, year, yards: p.yards, lighting: p.lighting, houseEvidence: houses.map(h => h.trust),
      walls: boundaries.map(({ id, line, height, thick, face, from, to, source, trust }) => ({
        id: 'local/' + id, kind: 'garden', line, height, thick, face, from, to, source, trust, gates: [], towers: [], teeth: false,
      })),
      monuments: structures.map(({ id, model, at, turn, from, to, source, trust }) => {
        const blocks = registry.get(model)!;
        return { id: 'local/' + id, kind: 'local/' + model, at, turn, from, to, source, trust,
          blocks, size: extent(blocks), floor: ground(...at) };
      }),
      streets: streets.map(s => {
        check(['lane', 'street', 'road', 'steps', 'square', 'bridge'].includes(s.kind) && positive(s.width) &&
          s.line.length >= (s.kind === 'square' ? 3 : 2), s.id);
        // The snapshot carries cityId. Keep the renderer key independent of the city
        // and outside the historic street names recognised by the legacy builders.
        const paving = s.paving ?? (s.kind !== 'steps' ? p.paving?.[s.kind] : undefined);
        return { ...s, id: 'local/' + s.id, line: s.line.map(point), paving };
      }),
      houses: houses.map(({ id: objectId, source: sourceId, extraSources, appearance, at, w, d, turn, floors, seed, profile, label, trust, age, built }) => {
        check(built === undefined || built <= year, 'age ' + objectId);
        point(at);
        check(positive(w) && positive(d) && Number.isFinite(turn) && Number.isInteger(floors) && floors >= 1 &&
          Number.isSafeInteger(seed) && seed >= 0 && seed < 2 ** 31, objectId);
        check(Object.hasOwn(layouts, profile.layout) && (!profile.pitch || (profile.pitch.length === 2 &&
          profile.pitch.every(positive) && profile.pitch[0] <= profile.pitch[1])), 'profile ' + objectId);
        const floor = ground(...at);
        const angle = turn * Math.PI / 180;
        const middle: P = [at[0] - Math.sin(angle) * d / 2, at[1] + Math.cos(angle) * d / 2];
        if (label) {
          const ref = source(sourceId);
          check(positive(label.up), objectId);
          project.periods[p.id].places.push({ id: objectId, at: locate(middle), up: label.up, trust,
            called: words(label.name), about: words(label.about), today: words(label.today),
            reference: sourceId, source: { text: ref.title,
              url: extraSources?.length || appearance ? evidenceLink(p.id, 'house', objectId) : ref.url } });
        }
        const variant = input.architecture?.[profile.layout];
        const facade = { layout: profile.layout, pitch: profile.pitch, variant };
        return { objectId, sourceId, at, w, d, turn, floors, seed, profile: facade, floor, foot: floor, age, built };
      }),
    };
    return town;
  });
  return { project, towns, ground: defaultGround, grounds, span, plantFiles, evidence };
}
