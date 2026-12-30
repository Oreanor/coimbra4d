import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import {
  belfry, crossOn, facade, finial, footOf, front, ledge, pilaster, ring,
  shaped, steps, v3, window, wing, within, type Detail, type Ground,
  type MeshKit, type Skin
} from './modernParts.ts';

// 138, 35, 1028. Origin along the east front, not the centre of the nave.
// Dossier 52: SIPA 4240, Marburg 81/82, the 1990s survey and CMC/DGT.
const white:Skin={wall:'white',trim:'stoneOld',roof:'tile'};
const up=v3(0,1,0);

function church(k:MeshKit,g:Ground,d:Detail) {
  const nave=[-1.7,-43.5,23.5,-.35] as const;
  const f=facade(k,10.9,-.35,0,1), foot=footOf(g,nave);
  wing(k,{box:nave,eaves:14.42,rise:7.1,along:'z',roof:'gable',skin:white,
    rows:[window(10,2.4,.74,{bars:[2,4]})],step:6.4,cellar:false,
    hide:'f',faces:{b:[]},leave:(face,u)=>face==='r' && u>9},g,d);
  wing(k,{box:[2.6,-54.8,20.25,-43.42],eaves:15.61,rise:5.12,along:'z',roof:'gable',
    hide:'f',skin:white,rows:[window(10.2,2.6,.68,{bars:[2,3]})],step:5.6,cellar:false},g,d);
  wing(k,{box:[8.3,-58.85,16.15,-54.72],eaves:13.6,rise:1.55,
    hide:'f',skin:white,roof:'gable',cellar:false},g,d);
  // The five arches have a wider central entrance and two small outer bays.
  const axes=[-9.83,-5.43,0,5.43,9.83];
  const openings=axes.map((u,i)=>({
    u,half:i===2?2.16:1.22,y0:.16,spring:i===2?4.7:3.13,rise:i===2?2.16:1.22
  }));
  k.material='white';
  f.wall(-12.6,12.6,foot,8.05,openings,d===0?12:5,{depth:.8,reveal:'stoneOld',back:'door'});
  const div=[-12.6,-7.68,-3.22,3.22,7.68,12.6];
  for(let i=0;i<5;i++){
    const side=i===0||i===4;
    front(f,div[i],div[i+1],8.05,14.42,[window(side?9:10,side?1.98:3.23,side?.81:1.18,
      {deep:true,bars:[3,4],head:'ledge'})],white,d,{n:1,cellar:false});
    if(d===2) continue;
    k.material='stoneOld';
    const u=axes[i];
    f.surround(openings[i],.24,.13,d===0?12:5);
    if(i!==2){
      f.block(u-.86,u+.86,5.42,7.27,0,.14);
      k.material='white';
      f.panel(u-.66,u+.66,5.62,7.07,.15);
    }
  }
  k.material='stone';
  if(d<2){
    for (const u of [-12.03,-7.68,-3.22,3.22,7.68,12.03]) {
      pilaster(f,u,.47,.12,7.72,.34,d);
      pilaster(f,u,.43,8.13,14.18,.32,d);
    }
    ledge(f,-12.6,12.6,7.73,8.1,.45,d);
    ledge(f,-12.6,12.6,14.12,14.56,.52,d);
  }
  // Seats and niche only. The figures and the relief belong to the sculpture pass.
  k.material='white';
  shaped(f,0,[[12.6,14.42],[12.6,15.2],[9.1,15.6],[5.3,18.3],[4.63,19.5],
    [4.63,23.82],[0,26.61]],-1.52,.1,true);
  k.material='stoneOld';
  if(d<2){
    for(const side of [-1,1]){
      const u=side*6.79;
      f.block(u-.68,u+.68,16.65,18.71,-1.3,.51);
      f.block(u-.81,u+.81,18.64,18.94,-1.45,.64);
      finial(k,10.9+side*11.87,-1,15.2,3.5,d);
    }
    ledge(f,-4.73,4.73,23.65,24.01,.5,d);
    const niche={u:0,y0:17.65,spring:20.33,rise:1.69,half:1.69};
    f.surround(niche,.34,.45,10);
    k.material='dark';f.fill(niche,.12,10);
    k.material='stone';
    f.block(-1.83,1.83,17.35,17.65,.12,.58);
    crossOn(f,0,26.43,3.19,-.66,d);
    k.material='paving';
    steps(f,0,11.86,.16,g,d,{landing:1.83,run:.34});
  }
  // The tower grows out of the junction with the long range.
  belfry(k,20.33,-11.45,1.66,13.7,18.8,23.26,'flat',0,white,d);
}

function court(k:MeshKit,g:Ground,d:Detail) {
  const cells=[window(1.42,1.43,.58,{bars:[2,2]}),window(5.55,1.82,.64),
    window(10.25,1.7,.58,{bars:[2,3]})];
  wing(k,{box:[23.5,-10.51,57.49,-.35],eaves:13.56,rise:3.37,roof:'gable',along:'x',
    skin:white,step:4.15,rows:cells,hide:'lr',bands:[[4.57,.26,.12],[9.48,.26,.12]]},g,d);
  ring(k,{box:[57.14,-55.47,114.73,-.35],court:[74.95,-39.76,98.61,-16.31],
    eaves:12.48,rise:4.72,skin:white,step:4.1,rows:cells,leave:(face,u)=>face==='l'&&u>16,
    arcades:[{step:4,w:1.46,spring:2.55,rise:1.46,top:4.85,deep:3}],
    inner:cells.slice(1),bands:[[4.56,.26,.12],[9.48,.26,.12]],quoins:.75},g,d);
  // Raised transverse pitch along the north side and the walk beside the lawn.
  const corner=(x:number,z:number,y:number)=>v3(x,y,z);
  k.material='tile';
  for (const [x,xr,yr] of [[56.69,65.35,17.21],[115.18,107,17.22]]) {
    const a=corner(x,-55.92,12.48), b=corner(xr,-49.3,18.23), c=corner(xr,-42.25,yr);
    k.tri(a,b,c,up);
  }
  for(const [z,y] of [[-55.92,12.48],[-43.62,15.42]]) {
    k.quad(corner(56.69,z,y),corner(115.18,z,y),corner(107,-49.3,18.23),corner(65.35,-49.3,18.23),up);
  }
  if(d<2) {
    for(const [x,z,w,l,side] of [[60.91,-34.8,2.16,5.42,1],[111.51,-8.66,1.53,8.41,-1]]){
      const point=(u:number,v:number,dy:number)=>{
        const px=x+u;
        const y=12.48+4.72*(side===1?(px-56.69)/9.355:(115.18-px)/8.51);
        return corner(px,z+v,y+dy);
      };
      for (const a of [0,.14]) {
        k.material=a?'glass':'stone';
        const u=w/2-a,v=l/2-a;
        k.quad(point(-u,-v,.06+a*.1),point(u,-v,.06+a*.1),point(u,v,.06+a*.1),point(-u,v,.06+a*.1),up);
      }
    }
    for(const [x,z] of [[81.7,-40.2],[92.3,-40.2],[81.7,-15.86],[92.3,-15.86],
      [74.5,-32.3],[74.5,-22.3],[99.1,-32.3],[99.1,-22.3]]){
      k.material='white'; k.box(x,z,12.33,13.52,.18,.18);
      k.material='stone';k.box(x,z,13.52,13.67,.24,.24);
    }
  }
  wing(k,{box:[26.22,-54.68,54.29,-43.52],eaves:10.01,rise:0,roof:'flat',
    parapet:.19,skin:{...white,roof:'gravel'},rows:cells.slice(0,2),step:4.33},g,d);
  for(const x of [28.85,39.35]){
    k.material='stone';k.box(x,-52.36,9.94,10.91,.73,1.12);
    k.material='tile';k.box(x,-52.36,10.91,11.08,.82,1.23);
  }
  k.material='paving'; k.box(40.21,-27.1,-.72,.08,16.5,16.44);
  k.material='green'; k.box(40.18,-29.45,.08,.14,13.62,11.94);
  if(d<2){
    k.material='stone';
    turned(k,40.13,-28.22,[[1.21,.12],[1.21,.33],[.92,.34],[.92,1.01],[1.06,1.03],[1.06,1.16]],16);
    for(let i=0;i<3;i++) k.box(40.19,-11.62-1.47*i,.07,.63-.17*i,15.36,.74);
  }
}

export const franciscoToday:Builder=(kit,it,land,detail)=>{
  within(kit,{u:58,v:0,nx:0,nz:1,size:it.size},land,(own,g)=>{
    church(own,g,detail);
    court(own,g,detail);
  });
};
