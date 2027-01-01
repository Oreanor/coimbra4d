import { onFloor } from './sameFloor.ts';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';

// CMC inventory (odd side, pages 1–10). The three sets of dormers are
// particularly useful in locating the first three addresses on the ascent.
const fronts = new Map([
  [674260577,1],[345193071,7],[1120210054,13],[465911685,21],[1271049555,27]
]);
const abutments = new Map<number,Record<number,number>>([
  [674260577,{2:49.9}], [1245142004,{2:51.3,3:51.8}], [270279758,{4:57.8}],
  [1271049555,{3:64.5,5:53.5}], [465911685,{2:57.4}], [1431296081,{4:67}],
  [3449733,{2:64.7}], [1660822130,{2:57.9}], [818214877,{2:68.5,3:68}],
  [12623163,{2:67}]
]);

function bays(address:number,side:boolean,i:number,l:number,height:number):Hole[] {
  const narrow=address===21;
  const n=side ? 3 : narrow ? 2 : 4;
  if (!i) {
    const doors=side ? 'sss' : address===1 ? 'dsd' : address===7 ? 'sds' :
      address===27 ? 'ssdd' : 'sd';
    const step=l/doors.length;
    return Array.from(doors,(kind,j):Hole=>{
      const door=kind==='d';
      return {u:narrow ? (j ? .48 : -.91) : (j-(doors.length-1)/2)*step,
        half:narrow ? .48 : Math.min(step*.36,door ? .68 : 1.55),
        pane:door?'door':'shop',y0:.04,y1:Math.min(2.84,height-.33),frame:'stone',
        glazed:true,fanlight:true,surveyedEntry:true};
    });
  }
  const shared=address===7 || (i===3 && address!==1);
  const pitch=(l-.32)/n;
  const rail: [number,number] = narrow ? [-1.52,1.08] :
    address===7 && i===1 ? [-pitch,pitch] : [-l/2+.24,l/2-.24];
  return Array.from({length:n},(_,j):Hole=>{
    const door=shared && (address!==7 || j===1 || j===2);
    const start=shared && j===(address===7?1:0);
    return {u:narrow ? (j ? .48 : -.83) : (j-(n-1)/2)*pitch,half:narrow ? .43 : Math.min(.57,pitch*.31),
      pane:address===1 && i<3 || address===27 && i<3 ? 'sash':'casement',
      y0:door ? .05:.79,y1:Math.min(2.75,height-.37),frame:'stone',grid:[2,3],sill:!door,
      balcony:start?'iron':undefined,rail:start?rail:undefined};
  });
}

export function quebraLook(h:House,look:Look):Look {
  // Beco de Cima, 2026. Preserve the local origins used for the DGT
  // planes and defer to a later measured profile or split volume.
  if ((h.seed===46531562 || h.seed===1317349432) && h.floors===4 &&
      h.lidar && !h.lidar.parts && !h.lidar.planes && !h.lidar.compound && !h.lidar.parapets &&
      !h.front && !h.courts && !h.streetWalls && !h.towers && h.outline) {
    const same=(points:number[][])=>h.outline!.length===points.length &&
      h.outline!.every(([x,z],i)=>x===points[i][0] && z===points[i][1]);
    // 1897. The shallow east wing crosses the higher hipped roof.
    if (h.seed===46531562 && onFloor(h,38.85) && h.lidar.eaves===50.5 &&
        same([[-231.1,42.2],[-233.8,54.5],[-227.9,56.8],[-227.4,55.4],[-217.4,59.5],
          [-213.7,53.6],[-223.8,50.4],[-221,39.9],[-223.3,37.2]]))
      return {...look,floors:[3.08,2.96,2.51,2.42],jetty:0,dormer:false,chimneys:0,
        holes(s,i,l) {
          const row=look.holes(s,i,l);
          // 7725 covers the western end of the third storey.
          return s.edge===3 && i===2 ? row.filter(o=>o.own || o.u>0) : row;
        },
        tileLip:[0,5,8],
        roof:{...look.roof,form:'eaves',tile:'tile',compound:{
          slopes:[[-.11835,.33872,48.069],[.13255,-.32481,54.281],
            [-.6058,-.17489,56.088],[.57792,.14062,50.903],[.34881,.53754,50.438],[-.4,-.17,55]],
          groups:[[0,1],[2,3,4,5]],
          caps:[
            {ring:[[-219.95,58.39],[-219.12,58.73],[-218.82,57.97],[-219.65,57.63]],
              plane:[0,0,55.52],chimney:true,inferred:true},
            {ring:[[-228.5,54.24],[-227.49,54.66],[-227.12,53.68],[-228.13,53.26]],
              plane:[0,0,53.45],chimney:true},
            {ring:[[-226.62,51.57],[-225.49,51.93],[-225.2,51],[-226.33,50.64]],
              plane:[0,0,53.44],chimney:true},
          ],
        }}};
    // 5891. The broad raised roof on the street slope appears on both
    // municipal flights. Its glazing is an estimate.
    if (h.seed===1317349432 && onFloor(h,40.71) && h.lidar.eaves===54 &&
        same([[-217.4,36.3],[-220.1,42.2],[-211.5,44],[-210.5,40.4],[-215.1,34]]))
      return {...look,floors:[3.22,2.93,2.9,2.9],jetty:0,dormer:false,chimneys:0,tileLip:0,
        roof:{...look.roof,form:'eaves',tile:'tile',compound:{
          slopes:[[-.33939,-.13779,56.961],[.49179,.27623,52.687]],groups:[[0,1]],
          caps:[
            {ring:[[-218.14,41.07],[-215.26,42.39],[-213.91,39.44],[-216.79,38.12]],
              plane:[.08,.04,55.53],dormer:true,gable:.27},
            {ring:[[-213.62,43.04],[-213.07,43.16],[-212.95,42.61],[-213.5,42.49]],
              plane:[0,0,55.54],chimney:true,inferred:true},
          ],
          panels:[{kind:'skylight',corner:[-212.3,40.8],across:[-.29,.86],up:[-1.11,-.37]}],
        }}};
  }
  const address=fronts.get(h.seed),limits=abutments.get(h.seed);
  if ((!address && !limits && h.seed!==1480040701) || !h.lidar?.compound || h.front || h.streetWalls) return look;
  // Keep the head of the uphill door clear of the first floor slab.
  const total=h.lidar.eaves-h.floor;
  const floors=h.seed===3449733 ? [3.1,total-3.1] :
    address===27 ? [3.56,...Array(3).fill((total-3.56)/3)] : look.floors;
  return {...look,floors,...(address ? {wall:address===1?'white':'plaster'} : {}),holes:(s,i,l)=>{
    const k=s.edge;
    if (address && (k===0 || address===1 && k===3)) {
      const row=bays(address,k===3,i,l,floors[i]);
      if (!i && look.land) for(const o of row) {
        const p=s.f.at(o.u,0,.5);
        o.y0=look.land(p.x,p.z)+.05;
        o.raisedEntry=true;
        o.y1=Math.max(o.y0+1.93,o.y1);
      }
      return row;
    }
    if (h.seed===3449733 && k===0) {
      // The two low two-storey fronts on the climb each have two upper
      // windows (CMC, odd side, pp. 15–18). Entry positions are provisional.
      if (i) return [-1.03,1.03].map((u):Hole=>({u,half:.45,y0:.46,
        y1:floors[i]-.28,pane:'casement',frame:'stone',grid:[2,2]}));
      const p=s.f.at(-1.22,0,.5);
      return [{u:-1.22,half:.5,y0:(look.land?.(p.x,p.z)??0)+.04,y1:2.74,
        pane:'door',raisedEntry:true,surveyedEntry:true,frame:'stone'}];
    }
    if (h.seed===1480040701 && k===0 && !i) {
      const p=s.f.at(-1.27,0,.5),q=s.f.at(1.27,0,.5);
      return [{u:-1.27,half:.53,y0:(look.land?.(p.x,p.z)??0)+.04,y1:2.48,
        pane:'door',raisedEntry:true,surveyedEntry:true,frame:'stone'},
        {u:1.27,half:.74,y0:(look.land?.(q.x,q.z)??0)+.25,y1:2.5,
          pane:'casement',frame:'stone',grid:[2,2]}];
    }
    const row=look.holes(s,i,l);
    if (k==null || !limits?.[k]) return row;
    const base=h.floor+floors.slice(0,i).reduce((a,b)=>a+b,0);
    return row.flatMap((o):Hole[]=>{
      if (h.seed===270279758 && o.u>=0 || h.seed===1431296081 && o.u<=0 ||
          h.seed===1660822130 && o.u>1) return [o];
      const top=h.seed===1660822130 && o.u> -1 ? 57.12 : limits[k];
      if(base+o.y0>=top) return [o];
      const sill=top+.17-base;
      return o.y1-sill>=.54 ? [{...o,y0:sill,balcony:undefined,rail:undefined}] : [];
    });
  }};
}

// Polygonal light behind the four street dormers at no. 13. The ribs
// follow the photograph. The rise above the sloping roof is estimated.
export function quebraLantern(kit:MeshKit,h:House) {
  if (h.seed!==1120210054 || h.lidar?.compound?.caps?.length!==6) return;
  const saved=kit.material,up=v3(0,1,0),tip=v3(-224.17,60.09,20.86);
  const at=(i:number,y:number)=>v3(tip.x+.72*Math.cos(i*Math.PI/4),y,tip.z+.72*Math.sin(i*Math.PI/4));
  for(let i=0;i<8;i++) {
    const p=at(i,59.65),q=at(i+1,59.65);
    kit.material='white';
    kit.quad(at(i,58.3),p,q,at(i+1,58.3),p.clone().sub(at(i+4,59.65)).normalize());
    kit.material='glassRoof';
    kit.tri(p,q,tip,up);
    kit.material='ironWhite';
    kit.beam(p,q,.06,.06,up);
    kit.beam(p,tip,.05,.05,up);
  }
  kit.material=saved;
}
