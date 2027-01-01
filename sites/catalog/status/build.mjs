// Publish only complete snapshots. The small revision file is also readable over file://.
import { readFileSync, writeFileSync, renameSync, unlinkSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { inputStamp, journalInputs, scripts } from './inputs.mjs';
import { snapshot } from './data.mjs';

const read = file => readFileSync(new URL(file,import.meta.url),'utf8');
const publish = (name, text) => {
  const file = new URL(name,import.meta.url);
  if (existsSync(file) && read(name)===text) return;
  const temp = new URL(name+'.'+process.pid+'.tmp',import.meta.url);
  writeFileSync(temp, text);
  try { renameSync(temp,file); }
  finally { if (existsSync(temp)) unlinkSync(temp); }
};

const start = await inputStamp();
const js = scripts.map(read).join('\n');
new Script(js); // One classic script, including when opened via file://
// The library log may have been saved since the last full journal export.
// Preview it through the same validator and counting rules, without writing it.
const exported = statSync('sites/catalog/usage-data.js',{throwIfNoEntry:false})?.mtimeMs;
const preview = exported && process.argv.includes('--live') && existsSync('sites/catalog/usage.py') &&
  journalInputs.every(f=>existsSync(f)) && journalInputs.some(f=>statSync(f).mtimeMs>exported);
const data = snapshot(preview ? JSON.parse(execFileSync(process.platform==='win32'?'python':'python3',
  ['-X','utf8','sites/catalog/usage.py','--status'],{windowsHide:true,encoding:'utf8',maxBuffer:64*1024*1024})) : undefined);
const ui = ['locale.js', 'section-labels.js', 'status/labels.js', 'sections.js'].map(file=>read('../'+file)).join('\n');
new Script(ui);
const html = read('template.html')
  .replace('</head>',()=>'<style>'+read('../sections.css')+'</style></head>')
  .replace('</body>',()=>'<script data-section="status">'+ui+'</script></body>')
  .replace('/* STYLE */',()=>read('style.css'))
  .replace('/* SCRIPT */',()=>js)
  .replace('/* DATA */',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
const revision = createHash('sha256').update(html).digest('hex').slice(0,20);
if (start!==await inputStamp()) throw new Error('Входные данные изменились во время сборки сводки');
if(exported) publish('source-summary.json',JSON.stringify({sources:data.sources,wanted:data.wanted})+'\n');
publish('../status.html', html.replace('<!-- VERSION -->',
  '<meta name="status-version" content="'+revision+'">'));
publish('version.js', 'window.coimbraStatusVersion="'+revision+'";\n');
console.log(data.years.length,'эпох,',data.map.houses.length,'участков,',data.sources.used,'из',data.sources.total,'источников');
