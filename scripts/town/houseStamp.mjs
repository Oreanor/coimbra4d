// Whether the records in output/houses still speak of the town, the code and the notes as they are now. Light: no model is loaded.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { codeStamp, reach } from '../imports.mjs';

export const OUT = 'output/houses';
export const TOWN = process.env.TOWN ?? 'public/today/town.json.gz';
export const AUDIT = 'sites/coimbra-timeline/next/codex-centre/audit.json';
export const LASER = 'node_modules/.cache/coimbra-lidar/roof.bin', ORTHO = 'node_modules/.cache/coimbra-lidar/ortho/2025-';
export const LOG = 'sites/catalog/usage-log.tsv', NOTES = ['dossiers', 'review', 'next'].map(f => 'sites/coimbra-timeline/' + f);
export const hashOf = (...parts) => { const h = createHash('sha256'); for (const p of parts) h.update(p); return h.digest('hex').slice(0, 16); };
export const fileStamp = path => { const s = statSync(path, { throwIfNoEntry: false }); return s ? s.size + ':' + Math.round(s.mtimeMs) : 'none'; };
const SHOTS = ORTHO.slice(0, ORTHO.lastIndexOf('/') + 1);
/** Every square of the photograph that is laid out for reading. */
export const pictures = () => existsSync(SHOTS) ? readdirSync(SHOTS).filter(f => /^2025-.*\.rgb$/.test(f)).sort().map(f => SHOTS + f) : [];
/** The measuring code with the survey and the photograph. */
export const methodStamp = () => hashOf(codeStamp('scripts/town/houseChecks.mjs', 'lib/town/houses.ts'), fileStamp(LASER), ...pictures().map(f => f + fileStamp(f)));
export const pagesOf = () => NOTES.flatMap(f => readdirSync(f, { withFileTypes: true, recursive: true })
  .filter(e => e.isFile() && e.name.endsWith('.md')).map(e => (e.parentPath + '/' + e.name).replaceAll('\\', '/'))).sort();
export const wholeStamp = () => hashOf(methodStamp(), fileStamp(TOWN), fileStamp(AUDIT), ...['streets', 'street-names'].map(n => fileStamp(`data/${n}.json`)), fileStamp(LOG), ...pagesOf().map(f => f + fileStamp(f)));

/** What the build of the town is made from and what was saved after it, the newest first. By time of saving: the build may lag behind, not must. */
export function newerThanTown(town = TOWN, sources = [...reach('scripts/town/bake.mjs'), ...['streets', 'quarters', 'walls', 'monuments', 'sites'].map(n => `data/${n}.json`)]) {
  const built = statSync(town, { throwIfNoEntry: false })?.mtimeMs;
  if (!built) return [];
  return sources.map(file => ({ file, at: statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0 })).filter(f => f.at > built).sort((a, b) => b.at - a.at).map(f => f.file);
}
export function townWarning(newer = newerThanTown(), town = TOWN) {
  return newer.length ? `Сборка ${town} старше исходников (${newer.length}: ${newer.slice(0, 3).join(', ')}${newer.length > 3 ? '…' : ''}). Расхождение может быть только в старой сборке. Свежая копия — methodology/05-building.md, «Перед каждой правкой модели».` : '';
}
