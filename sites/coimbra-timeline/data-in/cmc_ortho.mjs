// Municipal true orthophotos, 2024. Only the local cache contains images.
// Local x,z are metres east/south from the forum, as in lidar_tiles.py.
import { existsSync, mkdirSync, writeFileSync, renameSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const cells=[[400,0],[200,-400],[-200,-400],[-400,-200],[0,0],[-400,0],[0,-400],[-200,-200],[-600,-400],[1400,1200],[1400,1000],[600,1400],[1600,1200],[-400,-400],[1000,1200],[400,1400],[400,-400],[800,0],[-800,1400],[1000,800],[200,-1400],[0,-200],[-200,0],[200,0]];
const previous=process.argv.includes('--2021');
const root='node_modules/.cache/coimbra-lidar/cmc/';
const cache=previous?root+'2021/':root;
const service='https://sig.cm-coimbra.pt/arcgis/rest/services/ORTOS/ORTOS_'+(previous?'2021':'2024')+'/MapServer/export';
const a=Math.PI/180,r=6378137,scale=Math.cos(40.2091*a)*40075016.7/(2*Math.PI*r);
const cx=r*(-8.4257)*a,cy=Math.log(Math.tan(Math.PI/4+40.2091*a*.5))*r;
mkdirSync(cache,{recursive:true});
const centre=process.argv.includes('--centre');
if(previous){
  // Match exactly the reference survey's grid, even if the street index has since changed.
  cells.splice(0,cells.length,...JSON.parse(readFileSync(root+'centre.json')).cells);
}else if(centre){
  const {readOutlines}=await import('../../../scripts/town/outlines.mjs');
  const {outlineSeed}=await import('../../../scripts/town/plots.mjs');
  const os=readOutlines();
  const list=JSON.parse(readFileSync(new URL('../next/codex-centre/houses.json', import.meta.url)));
  const blocks=new Map(), locations=[];
  const include=ring=>{
    const cell=[0,1].map(i=>Math.floor(ring.reduce((s,p)=>s+p[i],0)/ring.length/200)*200);
    blocks.set(cell.join('_'),cell);
    if(ring.every(p=>p.every((v,i)=>v-cell[i]>=-21&&v-cell[i]<221)))return;
    const first=[0,1].map(i=>Math.floor((Math.min(...ring.map(p=>p[i]))-3)/200)*200);
    const last=[0,1].map(i=>Math.floor((Math.max(...ring.map(p=>p[i]))+3)/200)*200);
    for(let x=first[0];x<=last[0];x+=200)for(let z=first[1];z<=last[1];z+=200)
      blocks.set(x+'_'+z,[x,z]);
  };
  for(const street of list)for(const {no,at} of street.houses){
    const o=os[no];
    if(!o || Math.hypot(o.m[0]-at[0],o.m[1]-at[1])>1)throw Error('Refresh centre index at '+no);
    include(o.ring);
    locations.push([outlineSeed(o.m),o.zone,street.street,o.ring]);
  }
  const baseline=process.argv.find(s=>s.startsWith('--town='))?.slice(7)??'public/today/town.json.gz';
  const town=JSON.parse(gunzipSync(readFileSync(baseline)));
  const seeds=new Set(locations.map(r=>r[0]));
  for(const h of town.houses)if(seeds.has(h.seed)&&h.outline){
    include(h.outline);
  }
  cells.splice(0,cells.length,...blocks.values());
  writeFileSync(cache+'centre.json',JSON.stringify({locations,cells}));
  console.log(locations.length,'locations',cells.length,'cells');
}
for(const [x,z] of cells) {
  // 24 metre margins to include a roof spanning the 200 m block edge.
  const path=cache+x+'_'+z;
  const bbox=[cx+(x-24)/scale,cy-(z+224)/scale,cx+(x+224)/scale,cy-(z-24)/scale]
    .map(v=>v.toFixed(5)).join(',');
  const url=service+'?bbox='+bbox+'&bboxSR=3857&imageSR=3857&size=2480,2480&format=jpg&f=image';
  if(!existsSync(path+'.jpg')){
    if(!process.argv.includes('--fetch')) throw Error('Missing local tile '+path);
    execFileSync('curl',['--silent','--show-error','--fail','--max-time','90','--retry','1','--max-filesize','12000000',url,'-o',path+'.part']);
    const meta=await sharp(path+'.part').metadata();
    if(meta.width!==2480||meta.height!==2480||meta.format!=='jpeg') throw Error('Check response for '+path);
    renameSync(path+'.part',path+'.jpg');
  }
  if(!existsSync(path+'.rgb')){
    const {info,data}=await sharp(path+'.jpg').removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
    if(info.channels!==3 || info.width!==2480 || info.height!==2480) throw Error('Tile size '+path);
    writeFileSync(path+'.rgb',data);
  }
  console.log(x,z);
}
if(!centre||previous)writeFileSync(cache+'cells.json',JSON.stringify(cells));
