// Local review only. The municipal imagery remains in the project cache.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
const cache='node_modules/.cache/coimbra-lidar/cmc/';
const json=name=>JSON.parse(gunzipSync(read(cache+name+'.json.gz')));
const {roofs,shift}=json('proposals');
const notes=new Map(json('checks').map(([id,,n])=>[id,n]));
const mean=ring=>[0,1].map(i=>ring.reduce((s,p)=>s+p[i],0)/ring.length);
const list=[];
for(const [id,ring,base,patch] of roofs){
  const cell=mean(ring).map(x=>Math.floor(x/200)*200);
  const added=patch.compound?.caps.slice(base.compound?.caps?.length??0)??[];
  const bars=patch.parapets??[];
  for(const [i,c] of added.entries()){
    list.push({id,i,cell,ring,centre:mean(c.ring),kind:c.dormer?'window':'stack',edges:[c.ring.concat([c.ring[0]])],
               n:notes.get(id)[i][1][0],wide:12});
  }
  if(!bars.length)continue;
  const paths=bars.map(([i,a,b,s])=>{
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
    return [a,b].map(t=>[x+((u-x)*t+(v-z)*s)/l,z+((v-z)*t-(u-x)*s)/l]);
  });
  list.push({id,i:0,cell,ring,kind:'deck',centre:mean(paths.flat()),edges:paths,n:bars.length,wide:24});
}
// Audit the previous half-metre decisions against the sharper image.
for(const h of jsonTown().houses.filter(h=>h.lidar?.compound?.photo)){
  const ring=h.outline,cell=mean(ring).map(x=>Math.floor(x/200)*200);
  for(const [i,c] of (h.lidar.compound.caps??[]).entries()){
    list.push({id:h.seed,i,cell,ring,centre:mean(c.ring),kind:c.dormer?'old window':'old cap',
      edges:[c.ring.concat([c.ring[0]])],n:i,wide:12});
  }
}
function jsonTown(){
  return JSON.parse(gunzipSync(read(process.argv[2]??cache+'../before-cmc.json.gz')));
}
const size=205;
const svg=(w,h,s)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+s+'</svg>');
const frames=[];
for(const [k,f] of list.entries()){
  const d=f.wide*10;
  const origin=f.centre.map((x,j)=>Math.round((x+shift[j]-f.cell[j]+24)*10-d/2));
  const [left,top]=origin;
  const pos=p=>p.map((x,j)=>((x+shift[j]-f.cell[j]+24)*10-origin[j])*size/d).join(',');
  const outlines='<polygon points="'+f.ring.map(pos).join(' ')+'" fill="none" stroke="#fff9" stroke-width="1"/>';
  const marks=f.edges.map(r=>'<polyline points="'+r.map(pos).join(' ')+'" fill="none" stroke="#0ff" stroke-width="1.5"/>').join('');
  const input=await sharp(cache+f.cell.join('_')+'.jpg').extract({left,top,width:d,height:d}).resize(size,size)
    .composite([{input:svg(size,size,outlines+marks)}]).png().toBuffer();
  const x=k%5*212,y=Math.floor(k/5)*236;
  frames.push({input,top:y,left:x},{input:svg(size,28,'<text x="3" y="20" font-size="15" font-family="Arial">'+k+' '+f.id+' '+f.kind+' '+f.n+'</text>'),top:y+size,left:x});
}
console.log(list.length, 'proposals');
if(list.length)await sharp({create:{width:1060,height:236*Math.ceil(list.length/5),channels:3,background:'#f7f8f5'}})
  .composite(frames).png().toFile(cache+'review.png');
