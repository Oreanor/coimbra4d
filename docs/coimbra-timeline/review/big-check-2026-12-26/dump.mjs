import {readFileSync,writeFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {footOf} from 'file:///C:/work/coimbra/scripts/town/widths.mjs';
const o={};for(const y of ['y1873','y1934','today']){const t=JSON.parse(gunzipSync(readFileSync(`public/${y}/town.json.gz`)));o[y]={h:t.houses.map(h=>({f:h.floors,r:footOf(h)})),s:t.streets.map(w=>({id:w.id,l:w.line,w:w.width})),m:t.monuments.map(m=>({id:m.id,at:m.at,turn:m.turn,size:m.size}))}}
writeFileSync(process.argv[2],JSON.stringify(o));
