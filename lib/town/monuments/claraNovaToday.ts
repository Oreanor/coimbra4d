import { turned } from '../../../src/world3d/landmarks/parts.ts';
import {
  courtFaces, crossOn, facade, finial, footOf, front, ledge, pilaster,
  portal, rail, ring, shaped, steps, v3, window, wing, within,
  type Box, type Detail, type Ground, type MeshKit, type Skin
} from './modernParts.ts';

// Keep the coordinates of CLARA_PART. The datum is 65.3 m.
// Dossier 52: SIPA 2678, survey 10119, aerial 400, CMC and DGT.
const white:Skin={wall:'white',trim:'stone',roof:'tile'};
const stone:Skin={wall:'stone',trim:'stoneOld',roof:'gravel'};
const up=v3(0,1,0);
const cells=[window(1.47,1.35,.55,{bars:[2,2]}),window(6.6,1.91,.63,{bars:[2,3]})];

function church(k:MeshKit,g:Ground,d:Detail){
  const body:Box=[-102.5,-45.95,-42.48,-24.12];
  const f=facade(k,0,body[3],0,1),foot=footOf(g,body);
  const bays=[-102.35,-96.51,-92.64,-86.68,-82.63,-76.65];
  wing(k,{box:body,eaves:20.63,rise:5.68,roof:'gable',along:'x',over:.19,skin:white,
    hide:'f',step:4.7,faces:{b:[],r:[],l:[window(15,4.45,1.03,{bars:[3,5]})]}},g,d);
  for(let i=0;i<5;i++){
    front(f,i?bays[i]:body[0],bays[i+1],foot,20.63,
      [window(12.05,3.54,1.04,{deep:true,bars:[3,5],head:'ledge'})],
      white,d,{n:1,cellar:false});
  }
  front(f,bays[5],body[2],foot,20.63,[
    window(3.21,2.77,.91,{bars:[3,4],only:i=>i!==4}),
    window(12.05,3.54,1.04,{deep:true,bars:[3,5]})
  ],white,d,{n:5,cellar:false});
  k.material='stone';
  if(d<2){
    for (const x of bays){
      pilaster(f,x,.54,0,17.92,.4,d);
      f.block(x-.62,x+.62,17.94,20.67,-.51,.45);
      finial(k,x,-24.35,20.67,1.99,d,true);
    }
    ledge(f,body[0],body[2],.01,.71,.18,d);
    ledge(f,bays[5],body[2],10.31,10.64,.18,d);
    ledge(f,body[0],body[2],17.67,18.16,.41,d);
    rail(f,body[0],body[2],20.63,.93,-.14,'stone',d);
    const door=(bays[2]+bays[3])/2;
    portal(f,{u:door,half:1.26,y0:1.04,top:5.13,beam:6.19,columns:2,gable:'none'},'stone',d);
    // Panel for the carved arms. The angels and relief are a separate task.
    k.material='stone';
    shaped(f,door,[[1.88,6.17],[1.68,9.82],[2.12,9.97],[1.72,10.26],[0,11.06]],0,.42);
    for(const sign of [-1,1]) pilaster(f,door+sign*1.63,.2,6.25,9.88,.5,d);
    crossOn(f,door,10.96,.97,.22,d);
    if(d===0)for(let j=0;j<4;j++) {
      k.material='dark';f.panel(-77.91,-77.66,1.75+j*2.08,2.99+j*2.08,.04);
    }
    k.material='paving';
    steps(f,door,12.79,1.04,g,d,{landing:1.32,run:.36});
    k.material='stone';
    for(const x of [-101.52,-42.95])crossOn(f,x,26.06,2.86,-10.93,d);
  }
  // The sanctuary steps down to the lower roofs at the south end.
  wing(k,{box:[-115.3,-41.6,-102.45,-29.4],eaves:13.21,rise:3.76,skin:white,
    step:3.22,rows:cells,hide:'r',bands:[[4.85,.29,.12],[10,.32,.14]],roof:'gable'},g,d);
  if(d<2)for(let n=0;n<5;n++){
    const x=-115.12+n*3.1;
    const face=facade(k,x,-29.4,0,1);
    k.material='stone';
    pilaster(face,0,.32,0,13.3,.24,d);
    finial(k,x,-29.46,13.3,1.68,d,true);
  }
  wing(k,{box:[-126.7,-44.5,-115.3,-23.24],eaves:13.35,rise:3.02,skin:white,
    step:3.58,rows:cells,faces:{r:[]},quoins:.53},g,d);
  wing(k,{box:[-152.9,-34.84,-126.66,-24.1],eaves:15.72,rise:2.99,skin:white,
    step:3.4,rows:[...cells,window(11.25,2,.61)],hide:'r',roof:'gable'},g,d);
  wing(k,{box:[-152.98,-42.37,-142.47,-34.81],eaves:14,rise:2.2,skin:white,hide:'f'},g,d);
  wing(k,{box:[-125.77,-56.4,-121.35,-44.32],eaves:9.57,rise:1.06,skin:white,hide:'f'},g,d);
}

function gardens(k:MeshKit,g:Ground,d:Detail){
  const court:Box=[-92.68,-102.06,-42.66,-53.63];
  ring(k,{box:[-101.6,-110.9,-33.5,-45.89],court,eaves:11.66,rise:.2,
    skin:{...white,roof:'gravel'},innerSkin:stone,step:5.9,rows:[],courtFloor:0,
    innerStep:8.17,inner:[window(6.66,3.09,.87,{bars:[2,4],deep:true})],
    arcades:[{step:7,spring:3.33,rise:2.1,w:2.17,top:6.08,deep:4.76}]},g,d);
  for(const {f,half} of courtFaces(k,court)){
    if(d===2)continue;
    k.material='stoneOld';
    ledge(f,-half,half,5.84,6.21,.21,d);
    rail(f,-half,half,11.68,.78,-.2,'stone',d);
    if(!d){
      // The gallery is accessible. Close the inner face of the shallow reveals
      // at the actual soffit of the arcade in modernParts.
      const a=f.at(0,0,-.45);
      facade(k,a.x,a.z,-f.out.x,-f.out.z).wall(-half,half,0,5.73,
        Array.from({length:7},(_,i)=>({u:(i-3)*2*half/7,half:2.17,y0:0,spring:3.33,rise:2.1})),8);
      f.block(-half,half,5.65,5.87,0,.91);
    }
    // Double shafts on the arcade piers, then the smaller stone balconies.
    if(!d)for(let i=0;i<=7;i++)for(const side of [-1,1]){
      const u=(i-3.5)*(2*half/7)+side*.57;
      if(Math.abs(u)>half)continue;
      const p=f.at(u,0,.37);
      f.block(u-.54,u+.54,.04,.48,0,.89);
      turned(k,p.x,p.z,[[.5,.04],[.5,.52],[.35,.65],[.28,5.2],[.47,5.34],[.47,5.69]],10);
    }
    for(let i=0;i<6;i++){
      const u=(i-2.5)*(2*half/6);
      k.material='stoneOld';
      f.block(u-1.23,u+1.23,6.34,6.62,-.09,.62);
      for(const sign of [-1,1]){
        const x=u+sign*1.1;
        f.block(x-.12,x+.12,6.62,7.54,0,.54);
      }
      rail(f,u-1.1,u+1.1,6.62,.92,.54,'stoneOld',d);
    }
    if(!d)for(let j=-2;j<=2;j++){
      const u=j*(2*half/6),niche={u,half:.61,y0:7.02,spring:9.07,rise:.61};
      k.material='stoneOld';f.surround(niche,.23,.22,7);
      k.material='rough';f.fill(niche,.02,7);
      k.material='stone';
      for(const sign of [-1,1]){
        const c=f.at(u+sign*1.02,0,.26);
        turned(k,c.x,c.z,[[.32,6.19],[.32,6.47],[.23,6.56],[.19,9.78],[.32,9.92],[.32,10.06]],8);
      }
      shaped(f,u,[[1.23,9.99],[1.28,10.21],[0,10.99]],0,.4);
      const p=f.at(u,0,.19);
      finial(k,p.x,p.z,10.88,.65,d);
    }
  }
  const x=-67.67,z=-77.845;
  for(const a of [-1,1]) for(const b of [-1,1]){
    const p=(u:number,v:number)=>v3(x+a*u,.34,z+b*v);
    k.material='green';
    for(const flip of [true,false]){
      const t=flip?[p(1,3.08),p(1,18.97),p(16.89,18.97)]:[p(3.08,1),p(19.51,1),p(19.51,17.43)];
      k.material='green';k.tri(t[0],t[1],t[2],up);
      k.material='stone';
      if(d<2) t.forEach((v,i)=>k.beam(v,t[(i+1)%3],.3,.57,up));
    }
    if(d<2){
      k.material='stone';
      turned(k,x+a*22.08,z+b*21.49,[[1.42,.01],[1.61,.62],[1.78,.74],[1.59,.84],[1.37,.41]],12);
    }
  }
  k.material='stone';
  turned(k,x,z,[[1.68,.04],[1.68,.23],[1.35,.26],[1.35,.61],[.82,.77],[.82,1.53],
    [.4,1.79],[.35,4.27],[.61,4.4],[.61,4.65]],d===0?12:6);
}

function cloisterRanges(k:MeshKit,g:Ground,d:Detail){
  wing(k,{box:[-36.5,-110.85,-19.68,-17.84],eaves:10.95,rise:3.99,
    roof:'gable',skin:white,step:4.5,rows:cells,faces:{l:[],b:[]}},g,d);
  wing(k,{box:[-42.56,-47.48,-36.36,-24.96],eaves:13.93,rise:0,
    roof:'none',skin:white,step:3.5,rows:cells,hide:'lr'},g,d);
  // The choir meets the ridge of the long range in one uninterrupted pitch.
  const end=(z:number)=>[v3(-42.56,20.23,z),v3(-28.09,14.94,z)] as const;
  const [a,b]=end(-47.48), [c,e]=end(-24.96);
  k.material='tile';
  k.quad(a,b,e,c,up);
  k.material='white';
  for(const [z,s] of [[-47.48,-1],[-24.96,1]]){
    const [l,r]=end(z);
    const m=v3(-36.36,20.23-5.29*6.2/14.47,z);
    k.quad(l,m,v3(-36.36,13.93,z),v3(-42.56,13.93,z),v3(0,0,s));
    k.quad(m,r,v3(-28.09,10.94,z),v3(-36.36,10.94,z),v3(0,0,s));
  }
  wing(k,{box:[-113.35,-89.7,-99.32,-63.32],eaves:16.87,rise:3.56,skin:white,
    roof:'gable',step:4.3,rows:[...cells,window(12,2)],faces:{r:[]}},g,d);
  wing(k,{box:[-107.32,-63.44,-100.86,-45.8],eaves:11.44,rise:2,
    skin:white,step:4.3,rows:cells,hide:'r'},g,d);
  wing(k,{box:[-107.96,-111.12,-101.47,-89.48],eaves:12.41,rise:2.9,
    skin:white,step:5.12,rows:cells,hide:'r'},g,d);
  wing(k,{box:[-113.15,-102.01,-107.95,-94.89],eaves:10.34,rise:1.74,skin:white,hide:'r'},g,d);
  wing(k,{box:[-90.86,-117.09,-70.11,-110.84],eaves:12.1,rise:2.02,
    skin:white,step:4.31,rows:cells,hide:'f'},g,d);
  wing(k,{box:[-70.76,-117.9,-58.28,-110.84],eaves:12.12,rise:2.93,skin:white,hide:'f'},g,d);
  wing(k,{box:[-44.16,-121.93,-35.13,-110.82],eaves:13.91,rise:2.67,skin:white,
    roof:'gable',rows:cells,hide:'f'},g,d);
  wing(k,{box:[-28.68,-105.55,-12.97,-89.37],eaves:11.34,rise:3.4,
    skin:white,step:4.8,rows:cells,faces:{l:[]}},g,d);
  // Square bell stage at the north-west junction.
  wing(k,{box:[-30.06,-105.01,-24.26,-99.1],eaves:20.04,rise:1.43,skin:stone,
    foot:11.08,step:2.03,rows:[window(16.18,2.13,.53,{rise:.52,back:'dark'})],
    cellar:false,bands:[[15.35,.35,.27]]},g,d);
}

function dormitory(k:MeshKit,g:Ground,d:Detail){
  const gate:Box=[-36.42,-18.31,-17.17,-1];
  const tower=[...cells,window(12.48,2.25,.78,{deep:true})];
  wing(k,{box:gate,eaves:18.65,rise:5.41,skin:white,step:5.07,rows:tower,
    quoins:.78,bands:[[10.8,.33,.15],[16.36,.42,.26]],faces:{b:[],r:[]}},g,d);
  wing(k,{box:[-36.65,-1.05,-17.08,4.03],eaves:6.57,rise:0,roof:'flat',parapet:.68,
    skin:stone,rows:[window(.85,2.82,.68,{bars:[2,4],only:i=>i!==2})],step:3.92,hide:'b'},g,d);
  if(d<2){
    const f=facade(k,-26.86,4.03,0,1);
    portal(f,{half:1.24,top:3.92,beam:5.4,columns:2,gable:'round'},'stone',d);
    k.material='stone'; crossOn(f,0,23.91,2.16,-12.75,d);
    rail(f,-9.79,9.79,7.23,.87,-.23,'stone',d);
    for(const x of [-35.99,-17.62])for(const z of [-17.62,-1.59])finial(k,x,z,18.8,2,d,true);
  }
  const dorm:Box=[-17.24,-17.82,139.61,-.39],lights=[18.65,59.42,100.16];
  wing(k,{box:dorm,eaves:10.9,rise:4.49,roof:'gable',skin:white,step:4.1,rows:cells,
    bands:[[5.2,.26,.1]],hide:'lr',far:10,leave:(face,u)=>face==='b'&&Math.abs(u)<9},g,d);
  wing(k,{box:[51,-28.61,67.98,-17.79],eaves:11.19,rise:2.86,skin:white,
    step:4.8,rows:cells,hide:'f'},g,d);
  for(const x of lights){
    const half=x===lights[1]?3.94:2.99;
    wing(k,{box:[x-half,-17.97,x+half,-.26],eaves:13.17,rise:2.38,skin:white,roof:'gable',
      along:'z',foot:10.17,rows:[],cellar:false,over:.16},g,d);
    if(d<2)for(const side of [-1,1]){
      const f=facade(k,x,side===1?-.26:-17.97,0,side);
      const o={u:0,half:.71,y0:11.86,spring:12.7,rise:.71};
      k.material='stone';f.surround(o,.17,.13,9);
      k.material='glass';f.fill(o,.06,9);
    }
  }
  wing(k,{box:[139.53,-18.01,152.96,-.44],eaves:18.88,rise:4.85,skin:white,
    step:4.5,rows:tower,faces:{l:[]},quoins:1,bands:[[7.81,.33,.18],[13.07,.35,.15]]},g,d);
  if(d<2) {
    k.material='stone';
    for(const x of [140,152.52])for(const z of [-17.53,-.94])finial(k,x,z,19.01,2.21,d);
    finial(k,145.52,-10.61,23.65,2.48,d,true);
  }
}

function rear(k:MeshKit,g:Ground,d:Detail){
  // 339: a low paved yard. Only the adjoining strip is classified as roof.
  k.material='rough';k.box(-6.19,-64.23,-3.9,.05,10.06,15.28);
  k.material='stone';k.box(3.8,-64.23,.04,.32,.08,15.29);
  // 541: five narrow ridges with three breaks visible in both aerials.
  for(let j=0;j<5;j++){
    const z=-48.97+j*4.57;
    const series=j===1?[[-16.23,-9.5],[-5.37,3.61]]:j===2?[[-16.23,1.32]]:
      j===3?[[-14.64,3.61]]:[[-16.23,3.61]];
    for(const [a,b] of series)wing(k,{box:[a,z,b,z+4.49],eaves:1.04,rise:.89,over:.04,
      roof:'gable',along:'x',skin:stone,cellar:false},g,d);
  }
  // 6059 adjoins the tower but is not part of its tall roof.
  wing(k,{box:[-16.56,-89.48,-10.05,-81.83],eaves:6.25,rise:1.91,roof:'gable',along:'z',
    hide:'b',skin:white,step:3.41,rows:[cells[0]]},g,d);
  // 90: a long independent building. The west end is well below the convent.
  within(k,{u:90.35225,v:38.46129,nx:.94983982,nz:.31273681,size:[16,112.5,10]},g,(own,land)=>{
    wing(own,{box:[-7.76,-112.42,7.63,-10.74],eaves:-.29,rise:3.99,skin:white,step:5.36,
      rows:[window(-2.51,1.24,.58,{bars:[2,2]})],roof:'gable',along:'z',over:.16,cellar:false,hide:'f'},land,d);
    wing(own,{box:[-7.77,-10.81,7.67,-.01],eaves:4.04,rise:2.6,skin:white,step:4.13,
      rows:[window(.75,1.73,.63)],faces:{b:[]},over:.23,cellar:false,quoins:.45},land,d);
  });
}

export function claraNovaToday(k:MeshKit,g:Ground,d:Detail) {
  church(k,g,d);
  gardens(k,g,d);
  cloisterRanges(k,g,d);
  dormitory(k,g,d);
  rear(k,g,d);
}
