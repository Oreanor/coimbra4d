// Check the small set of published inputs. Do not scan the photo and book archives.
import { stat } from 'node:fs/promises';
import { YEARS } from '../../../lib/town/years.ts';
import { FORUM } from '../../../lib/coimbra.ts';

export const scripts = ['report.js','library.js','map.js','controls.js','live.js'];
export const journalInputs = [
  'docs/catalog/usage-log.tsv', 'docs/catalog/alta-houses.tsv', 'docs/catalog/photo-links.tsv',
  'docs/coimbra-timeline/literature/books.json',
];
const files = [
  'data/street-names.json', 'data/sites.json', 'data/outlines.json.gz', 'data/gone-houses.json',
  'docs/coimbra-timeline/next/codex-centre/audit.json',
  'docs/coimbra-timeline/dossiers/today/facades.json',
  'docs/coimbra-timeline/data-in/seen-2026.json', 'docs/coimbra-timeline/dossiers/evidence.json',
  'docs/catalog/objects.tsv', 'docs/catalog/usage-data.js',
  ...journalInputs,
  ...['locale.js','section-labels.js','sections.js','sections.css'].map(f=>'docs/catalog/'+f),
  'lib/coimbra.ts', 'lib/town/years.ts', 'lib/town/placeTexts.ts',
  'scripts/town/outlines.mjs', 'scripts/town/plots.mjs',
  ...[...scripts,'template.html','style.css','parts.tsv','build.mjs','inputs.mjs','data.mjs','gaps.mjs'].map(f=>'docs/catalog/status/'+f),
  ...YEARS.map(({id})=>'public/'+id+'/town.json.gz'),
];

const n=2**14, rad=Math.PI/180;
const metres=40075016.7*Math.cos(FORUM[1]*rad)/n;
const tile=(lng,lat)=>[(lng+180)/360*n,(1-Math.asinh(Math.tan(lat*rad))/Math.PI)/2*n];
const origin=tile(...FORUM);
export const local=uv=>uv.map((v,i)=>Math.round((v-origin[i])*metres));
export const fromLngLat=(lng,lat)=>local(tile(lng,lat));

export function* tiles(id) {
  for(let x=Math.floor(origin[0]-2500/metres); x<=origin[0]+4200/metres; x++)
    for(let y=Math.floor(origin[1]-2500/metres); y<=origin[1]+3900/metres; y++)
      yield {x,y,file:`public/${id}/14/${x}/${y}.pbf`};
}
const optional = YEARS.flatMap(({id})=>Array.from(tiles(id), t=>t.file));
async function stamp(path, required) {
  try {
    const s = await stat(path);
    return s.mtimeMs+':'+s.size;
  } catch (e) {
    if (!required && e.code==='ENOENT') return '-';
    throw e;
  }
}
export async function inputStamp() {
  const values = await Promise.all([...files.map(f=>stamp(f,true)), ...optional.map(f=>stamp(f,false))]);
  return values.join('|');
}
