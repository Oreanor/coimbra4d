import { readFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import { fromLngLat, local, tiles } from './inputs.mjs';
import { openQuestions } from './gaps.mjs';
import { YEARS } from '../../../lib/town/years.ts';
import { PLACES_TEXT } from '../../../lib/town/placeTexts.ts';
import { evidenceIndex } from '../../../scripts/town/evidence.mjs';
import { readOutlines } from '../../../scripts/town/outlines.mjs';

export function facadeProgress(year,houses,verified,outlines) {
  const eligible=new Set(), probable=[], checked=[];
  for(const [code,id] of houses) {
    if(id==null || eligible.has(id)) continue;
    const same=verified.has(id) && outlines[id]?.built<=year;
    if(!['map','plan','A','B','C','D','known','restored'].includes(code)) continue;
    eligible.add(id);
    if(year===2026 && verified.has(id)) checked.push(id);
    else if(same) probable.push(id);
  }
  return {total:eligible.size,checked,probable};
}
export { evidenceFor } from '../../../scripts/town/evidence.mjs';

const read = file => readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));
const timeline = 'sites/coimbra-timeline/';
const normal = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();

export function sourceCounts(rows) {
  const count = items => {
    const extracts = items.filter(x => x.state === 'Есть выписки').length;
    const cards = items.filter(x => x.state === 'По карточкам').length;
    return { total: items.length, used: extracts + cards, extracts, cards,
      notes: items.filter(x => x.state === 'Есть заметки').length,
      requests: items.filter(x => x.state === 'Запрос').length };
  };
  return { ...count(rows), files: count(rows.filter(x => x.files?.length)),
    groups: [...new Set(rows.map(r => r.group))].map(group =>
      ({ group, ...count(rows.filter(x => x.group === group)) })).sort((a,b) => b.total-a.total) };
}

// Local metres, as in scripts/map.mjs. Retain the town plan around the survey area only.
const rad = Math.PI / 180;
const inside = ([x,y]) => x >= -1650 && x <= 1050 && y >= -1250 && y <= 1350;
const path = line => line.flatMap(([x,y]) => [Math.round(x),Math.round(y)]);

function landscape(id) {
  const map = { water: [], green: [] };
  for (const {file,x,y} of tiles(id)) {
    if (!existsSync(file)) continue;
    const tile = new VectorTile(new PbfReader(new Uint8Array(readFileSync(file))));
    for (const [name,layer] of Object.entries(tile.layers)) for(let i=0;i<layer.length;i++) {
      const f = layer.feature(i);
      const group = name==='water' ? map.water : ['wood','greenfield','park','grass','garden'].includes(f.properties.class) ? map.green : null;
      if (!group || f.type !== 3) continue;
      const shape = f.loadGeometry().map(ring => ring.map(p => local([x+p.x/f.extent,y+p.y/f.extent])));
      group.push(shape.map(path));
    }
  }
  return map;
}

const streetAliases = {
  'rua de fernandes tomas':'Rua Fernandes Tomás',
  'rua guilherme moreira':'Rua Doutor Guilherme Moreira',
  'rua padre antonio vieira 44':'Rua Padre António Vieira',
  'alameda dr. julio henriques, corner of rua vandelli':'Alameda Júlio Henriques',
  'avenida sa da bandeira and rua antero de quental':'Avenida Sá da Bandeira',
  'rua da alegria, yard of the tram museum':'Rua da Alegria',
  'couraca dos apostolos, by beco da anarda':'Couraça dos Apóstolos',
  'behind the houses of avenida emidio navarro, under couraca da estrela':'За Av. Emídio Navarro',
};

function streetMap(town, audit) {
  const streetNames = json('data/street-names.json').streets.filter(s=>s.now);
  const names = new Map(streetNames.map(s=>[normal(s.now),s.now]));
  const lines = new Map(streetNames.flatMap(s=>s.lines.map(id=>[id,s.now])));
  const roads = town.streets.filter(s=>s.line.some(inside)).map(s=>[lines.get(s.id) || '',path(s.line), Math.round(s.width)]);
  const houses = audit.houses.map(h=>[h.no,h.street,h.status,...h.at.map(Math.round)]);
  const views = [];
  function add(no, street, status, view, at, outside = false) {
    const key = normal(street);
    const name = names.get(key) || streetAliases[key] || street;
    const point = view && /^-?[\d.]+,-?[\d.]+$/.test(view) ? fromLngLat(...view.split(',').map(Number).reverse()) : null;
    views.push({no, name, status, at:point || at.map(Math.round), camera:!!point, outside});
  }
  for (const h of audit.houses) {
    if (h.status !== 'todo') add(h.no,h.viewStreet,h.status,h.view,h.at);
  }
  const scheduled = new Set(houses.map(h=>h[0]));
  // The roof sample overlaps the centre and extends beyond the drawing
  // area. Include its visits without enlarging the centre denominator.
  const centre = new Map(audit.houses.map(h=>[h.no,h]));
  const models = new Map(town.houses.map(h=>[h.seed,h]));
  const survey = json(timeline+'dossiers/today/facades.json').map(h=>{
    const version=createHash('sha256').update(JSON.stringify(models.get(h.seed)??null)).digest('hex').slice(0,16);
    const status=centre.get(h.no)?.status ?? (version===h.version ? h.status : 'stale');
    const outside=!scheduled.has(h.no);
    if (outside && status!=='todo' && inside(h.at)) {
      add(h.no,h.street,status,h.views[0].at.join(','),h.at,true);
      scheduled.add(h.no);
    }
    return {no:h.no,status,outside,edited:!!h.change && status!=='stale' && status!=='cleared'};
  });
  for (const h of json(timeline+'data-in/seen-2026.json').houses) {
    if (!scheduled.has(h.no) && h.seen && h.street && inside(h.at)) add(h.no,h.street,'lead',h.view,h.at,true);
  }
  return { roads, houses, views, survey };
}

function ring(h) {
  if (h.outline?.length >= 3) return path(h.outline);
  const [w,d] = h.size || [h.w,h.d], a=h.turn*rad, dx=Math.sin(a), dz=-Math.cos(a);
  return path([[-w/2,0],[w/2,0],[w/2,d],[-w/2,d]].map(([u,v])=>
    [h.at[0]+dz*u-dx*v,h.at[1]-dx*u-dz*v]));
}

function historyLayer(id, town, evidence) {
  const houses = town.houses.map(h=>{
    const {code,id}=evidence(h);
    return [code,id,ring(h),...(h.courts?.rings||[]).map(path)];
  });
  const named = town.monuments.map(m=>[m.trust,m.id,ring(m)]);
  const roads = id==='today'?[]:town.streets.map(s=>path(s.line));
  return { ...landscape(id), roads, houses, named };
}

// Candidate IDs are Portuguese. Many of the corresponding site IDs in the scene are English.
// Avoid counting a second name for the same place as untouched.
const represented = new Set(`
arco-da-alegria arco-da-barbaca arco-do-ivo avenida-navarro cais-de-coimbra camara-municipal
capela-de-sao-martinho-perdida capela-de-sao-miguel carmelo-de-santa-teresa casa-das-caldeiras
casa-medieval-sargento-mor castelo-de-coimbra cerca-de-coimbra chafariz-dos-olivais
colegio-de-santo-antonio-da-estrela colegio-de-sao-boaventura-sofia colegio-de-sao-jose-dos-marianos
colegio-de-sao-pedro-dos-terceiros colegio-do-carmo convento-de-sao-francisco couraca-de-lisboa
couraca-dos-apostolos cruzeiro-de-celas cruzeiro-dos-olivais edificio-da-acm escola-brotero
estacao-nova estadio-municipal estadio-universitario estatua-de-d-dinis estatua-de-d-joao-iii
fabrica-do-gas faculdade-de-letras faculdade-de-medicina forum-de-aeminium hospital-real
igreja-de-sao-bartolomeu igreja-de-sao-cristovao igreja-de-sao-domingos igreja-de-sao-pedro
igreja-de-sao-tiago judiaria-velha largo-da-portagem largo-do-castelo-e-rua-larga liceu-infanta-d-maria
matadouro mercado-d-pedro-v misericordia-velha mosteiro-de-celas mosteiro-de-santana
parque-de-santa-cruz parque-verde-do-mondego patio-do-castilho penitenciaria ponte-de-ferro
ponte-de-santa-clara ponte-pedro-e-ines ponte-rainha-santa ponte-velha porta-e-torre-de-almedina
porta-e-torre-de-belcouce reservatorio-do-botanico santa-justa-nova santa-justa-velha santana-velha
sao-francisco-da-ponte sao-joao-de-almedina seminario-maior teatro-sousa-bastos terreiro-da-erva
`.trim().split(/\s+/));

function exportedJournal() {
  if(!existsSync('sites/catalog/usage-data.js')) return null;
  const journal = read('sites/catalog/usage-data.js');
  return JSON.parse(journal.slice(journal.indexOf('['),journal.lastIndexOf(']')+1));
}

export function snapshot(rows = exportedJournal()) {
  const audit = json(timeline+'next/codex-centre/audit.json');
  const sites = new Map(json('data/sites.json').map(s=>[s.id,s.name]));
  const evidence = new Map(json(timeline+'dossiers/evidence.json').map(s=>[s.id,s.name]));
  const labels = new Map(read('sites/catalog/status/parts.tsv').trim().split(/\r?\n/).slice(1).map(s=>s.split('\t')));
  const parts = new Map(), years = YEARS.map(s=>s.year);
  const houseEvidence=evidenceIndex(json('data/gone-houses.json')), layers={};
  let map;
  for (const {id,year} of YEARS) {
    const town = JSON.parse(gunzipSync(readFileSync('public/'+id+'/town.json.gz')));
    if (town.year !== year) throw new Error('Проверьте год сборки '+id);
    if (id==='today') map = streetMap(town,audit);
    layers[year]=historyLayer(id,town,houseEvidence(year));
    for (const m of town.monuments) {
      const key = [m.id,m.model,m.trust,m.site].join('/');
      if (!parts.has(key)) {
        const name = PLACES_TEXT[m.id]?.name;
        parts.set(key,{ id:m.id, site:m.site, name:name?.ru || evidence.get(m.id) || labels.get(m.id) || m.id,
          en:name?.en, pt:name?.pt, level:m.model, trust:m.trust, years:[] });
      }
      parts.get(key).years.push(year);
    }
  }
  const records=[...map.houses.map(([no,,status])=>({no,status})),...map.survey];
  const verified=new Set(records
    .filter(h=>['match','adjusted'].includes(h.status)).map(h=>h.no));
  const active=new Set(records.filter(h=>['partial','stale','recorded','ask'].includes(h.status)).map(h=>h.no));
  const present=new Set(layers[2026].houses.map(h=>h[1]));
  const republica=json('data/republica-2026.json').filter(h=>present.has(h.no) && !verified.has(h.no));
  for(const h of republica) active.add(h.no);
  map.republica=republica.length;
  map.inProgress=[...active].filter(no=>present.has(no) && !verified.has(no));
  const outlines=readOutlines();
  for(const year of years) layers[year].facades=facadeProgress(year,layers[year].houses,verified,outlines);
  const places = Array.from(sites, ([id, name]) => ({id, ...name,
    parts:[...parts.values()].filter(p=>p.site===id)})).filter(s=>s.parts.length);
  const ids = new Set([...sites.keys(),...Array.from(parts.values(),p=>p.id)]);
  const queue = read('sites/catalog/objects.tsv').trim().split(/\r?\n/).slice(1).map(s=>s.split('\t'))
    .filter(r=>r[5]==='candidate' && !ids.has(r[0]) && !represented.has(r[0]))
    .map(([id,pt,ru])=>({id,pt,ru}));
  const summary=rows ? {sources:sourceCounts(rows),wanted:rows.filter(r=>r.state==='Запрос').map(r=>r.title)}
    : json('sites/catalog/status/source-summary.json');
  return { generated:audit.generated, years, places, queue, map, layers, ...summary,
    questions:openQuestions(read('sites/catalog/usage-log.tsv'),map.houses) };
}
