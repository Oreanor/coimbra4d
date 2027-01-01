import { turned } from '../../../src/world3d/landmarks/parts.ts';
import {
  crossOn, facade, finial, footOf, front, ledge, pilaster,
  rail, shaped, steps, v3, window, wing, within,
  type Box, type Detail, type Ground, type MeshKit, type Skin
} from './modernParts.ts';
import { openStore } from '../claraStores.ts';
import { blocks, churchDoor, cone, grating, porchDoors, spire } from './claraNovaDoors.ts';

// Keep the coordinates of CLARA_PART. The datum is 65.3 m.
// Dossier 52: SIPA 2678, survey 10119, aerial 400, CMC and DGT.
const white:Skin={wall:'white',trim:'stone',roof:'tile'};
const stone:Skin={wall:'stone',trim:'stoneOld',roof:'gravel'};
const up=v3(0,1,0);
// Where a range meets another its wall is blank, not left out: the neighbour's roof is seldom as high.
const cells=[window(1.47,1.35,.55,{bars:[2,2]}),window(6.6,1.91,.63,{bars:[2,3]})];

function church(k:MeshKit,g:Ground,d:Detail,year:number){
  const body:Box=[-102.5,-45.95,-42.48,-24.12];
  const f=facade(k,0,body[3],0,1),foot=footOf(g,body);
  const bays=[-101.86,-96.51,-92.64,-86.68,-82.63,-76.65];
  wing(k,{box:body,eaves:20.63,rise:5.68,roof:'gable',along:'x',over:.04,skin:white,
    hide:'f',step:4.7,faces:{b:[],r:[],l:[]}},g,d);
  // Heights off two photographs of the front (world-41, portugal-57) and the laser: windows stand on the band, over the cornice a blind wall of stone.
  const high=window(11.65,3.54,1.04,{deep:true,bars:[1,1]}),gate=body[3],TOP=21.35,CORNICE=18.6;
  for(let i=0;i<5;i++)front(f,i?bays[i]:body[0],bays[i+1],foot,CORNICE,[high],white,d,{n:1,cellar:false});
  // five windows 6.2 m apart (books-24 between the pilasters; drawing gaps1-138: 6.06), the end of the wall blank on both sides
  front(f,bays[5],-75,foot,CORNICE,[],white,d,{n:1,cellar:false});front(f,-44,body[2],foot,CORNICE,[],white,d,{n:1,cellar:false});
  front(f,-75,-44,foot,CORNICE,[window(3.6,3.1,.91,{bars:[1,1],deep:true,only:i=>i!==4}),high],white,d,{n:5,cellar:false});
  for(let i=0;i<5;i++)grating(f,((i?bays[i]:body[0])+bays[i+1])/2,1.04,11.65,15.19,-.22,.17,d);
  // The other long side, over the cloister: a cornice and a blind wall like the front's, windows only by the choir (makers-373; plan gaps1-177; laser).
  if(d<2){
    const north=facade(k,0,body[1],0,-1),sill=year<1934?13.05:12.25; // over the tiles of the gallery, later over its terrace
    k.material='stone';north.block(-body[2],-body[0],19.62,19.86,0,.4);north.block(-body[2],-body[0],19.86,20.12,0,.95);
    k.box((body[0]+body[2])/2,body[1]+.35,20.1,21.36,(body[2]-body[0])/2,.45);
    for(const u of [65.7,59.5,53.3,47.1]){const o={u,half:1.04,y0:sill,spring:15.19,rise:0};k.material='dark';north.fill(o,.03,1);k.material='stone';north.surround(o,.26,.14,1);if(!d)grating(north,u,1.04,sill,15.19,.05,.17,d);}
  }
  k.material='stone';
  k.box((body[0]+body[2])/2,gate-.43,CORNICE-.5,TOP-.14,(body[2]-body[0])/2,.5);
  k.box((body[0]+body[2])/2,gate-.43,TOP-.14,TOP,(body[2]-body[0])/2+.05,.6);
  if(d<2){
    const piers=[...bays,-43.02];
    ledge(f,body[0],body[2],.01,1.46,.12,d);
    ledge(f,body[0],body[2],11.1,11.45,.16,d);
    ledge(f,body[0],body[2],17.3,17.72,.16,d);ledge(f,body[0],body[2],17.72,18.12,.1,d);ledge(f,body[0],body[2],18.12,CORNICE,.55,d);
    for(const [i,x] of piers.entries()){
      k.material='stone';if(d)f.block(x-.54,x+.54,0,17.3,0,.4);else pilaster(f,x,.54,0,16.5,.4,d);
      if(d===0){f.block(x-.72,x+.72,0,1.04,0,.56);for(const [a,b,w,o] of [[16.5,16.72,.6,.46],[16.72,17.02,.54,.4],[17.02,17.3,.7,.56]] as const)f.block(x-w,x+w,a,b,0,o);}
      f.block(x-.6,x+.6,17.3,18.12,0,.46);f.block(x-.84,x+.84,18.12,CORNICE,0,.86);
      f.block(x-.58,x+.58,CORNICE,TOP,0,.34);f.block(x-.7,x+.7,TOP-.14,TOP+.1,-.9,.46);
      if(i<6)cone(k,x,gate-.2,TOP+.1,1.95,d);
    }
    // the corner turns: the same pilaster, cornice and parapet pier on the end wall
    const turn=facade(k,body[0],gate-.6,-1,0);
    k.material='stone';if(d)turn.block(-.54,.54,foot,16.5,0,.3);else pilaster(turn,0,.54,foot,16.5,.3,d);turn.block(-.6,.6,16.5,17.3,0,.42);turn.block(-.6,.6,17.3,18.12,0,.36);turn.block(-.84,.84,18.12,CORNICE,0,.7);
    // the end gable: one broad arched light in three parts, slatted
    const gable=facade(k,body[0],-33.3,-1,0),light={u:0,half:3.25,y0:18.05,spring:21.4,rise:1.85};
    k.material='dark';gable.fill(light,.04,d?6:12);k.material='stone';gable.surround(light,.28,.14,d?6:12);gable.block(-3.6,3.6,17.75,18.05,0,.2);
    for(const s of [-1,1])gable.block(s*1.15-.2,s*1.15+.2,18.05,22.9,.04,.14);
    if(d===0){k.material='door';const wide=(y:number)=>y<21.4?3.25:3.25*Math.sqrt(Math.max(0,1-((y-21.4)/1.85)**2));
      for(let y=18.3;y<23;y+=.3){const w=wide(y+.05);for(const [a,b] of [[-w,-1.35],[-.95,.95],[1.35,w]])if(b-a>.1&&w>.95)gable.panel(a,b,y,y+.07,.08);}}
    const door=(bays[2]+bays[3])/2;
    churchDoor(f,door,1.04,d);
    if(d===0)for(const y of [4.2,6.7,9.15,12.2]){k.material='stone';f.panel(-78.17,-77.63,y-.78,y+.78,.03);k.material='dark';f.panel(-78.03,-77.77,y-.62,y+.62,.05);}
    k.material='paving';
    steps(f,door,12.79,1.04,g,d,{landing:1.32,run:.36});
    k.material='stone';
    for(const x of [-101.52,-42.95])crossOn(f,x,26.06,2.86,-10.93,d);
  }
  // The sanctuary steps down to the lower roofs at the south end.
  wing(k,{box:[-115.3,-41.6,-102.45,-29.4],eaves:13.21,rise:3.76,skin:white,
    step:3.22,rows:cells,bands:[[4.85,.29,.12],[10,.32,.14]],roof:'gable',faces:{r:[]}},g,d);
  if(d<2)for(let n=0;n<5;n++){
    const x=-114.88+n*3.05;
    const face=facade(k,x,-29.4,0,1);
    k.material='stone';
    pilaster(face,0,.32,0,13.3,.24,d);
    finial(k,x,-29.46,13.3,1.68,d,true);
  }
  // The lodging south of here, with the low sacristy on the street, is a model of its own: claraLodging.
}

/** A building under one slope, high towards the court (z1) and low outwards (z0), as the laser has them west of the cloister. */
function lean(k:MeshKit,g:Ground,[x0,z0,x1,z1]:Box,high:number,low:number){
  const y=footOf(g,[x0,z0,x1,z1]),a=v3(x0,low,z0),b=v3(x1,low,z0),c=v3(x1,high,z1),e=v3(x0,high,z1),at=(x:number,z:number)=>v3(x,y,z);
  k.material='white';k.quad(at(x0,z0),at(x1,z0),b,a,v3(0,0,-1));k.quad(at(x0,z1),at(x1,z1),c,e,v3(0,0,1));
  k.quad(at(x0,z0),at(x0,z1),e,a,v3(-1,0,0));k.quad(at(x1,z0),at(x1,z1),c,b,v3(1,0,0));
  k.material='tile';k.quad(v3(x0-.15,low-.03,z0-.35),v3(x1+.15,low-.03,z0-.35),v3(x1+.15,high+.08,z1),v3(x0-.15,high+.08,z1),up);
  k.quad(v3(x0-.15,low-.03,z0-.35),v3(x1+.15,low-.03,z0-.35),v3(x1+.15,high+.08,z1),v3(x0-.15,high+.08,z1),v3(0,-1,0));
}
/** The nuns' choir behind the church, the older ranges west of the cloister and the pent roofs behind its blank wall. */
function westRanges(k:MeshKit,g:Ground,d:Detail,year:number){
  wing(k,{box:[-42.56,-47.48,-36.36,-24.96],eaves:13.93,rise:0,
    roof:'none',skin:{...white,trim:'white'},step:3.5,rows:cells,hide:'lr'},g,d);
  // The choir meets the ridge of the long range in one uninterrupted pitch.
  const end=(z:number)=>[v3(-42.56,20.23,z),v3(-28.09,14.94,z)] as const;
  const [a,b]=end(-47.48), [c,e]=end(-24.96);
  k.material='tile';
  k.quad(a,b,e,c,up);
  k.material='white';
  // the choir stands a metre and a half further back than the church, and its side shows there
  k.quad(v3(-42.56,-1,-47.48),v3(-42.56,-1,-45.9),v3(-42.56,20.23,-45.9),v3(-42.56,20.23,-47.48),v3(-1,0,0));
  for(const [z,s] of [[-47.48,-1],[-24.96,1]]){
    const [l,r]=end(z);
    const m=v3(-36.36,20.23-5.29*6.2/14.47,z);
    k.quad(l,m,v3(-36.36,13.93,z),v3(-42.56,13.93,z),v3(0,0,s));
    k.quad(m,r,v3(-28.09,10.94,z),v3(-36.36,10.94,z),v3(0,0,s));
  }
  wing(k,{box:[-113.35,-89.7,-99.32,-63.32],eaves:16.87,rise:3.56,skin:white,
    roof:'gable',step:4.3,rows:[...cells,window(12,2)],faces:{r:[]}},g,d);
  wing(k,{box:[-107.32,-63.44,-100.86,-45.8],eaves:11.44,rise:2,
    skin:white,step:4.3,rows:cells,faces:{r:[]}},g,d);
  wing(k,{box:[-107.96,-111.12,-101.47,-89.48],eaves:12.41,rise:2.9,
    skin:white,step:5.12,rows:cells,faces:{r:[]}},g,d);
  // behind the blank wall west of the cloister, which is claraNova's
  lean(k,g,[-70.76,-117.9,-58.28,-110.9],15.9,14);
  lean(k,g,[-44.4,-122.6,-35.9,-110.2],18,14.3);
  if(d<2){const f=facade(k,-40,-110.2,0,1);k.material='stone';f.panel(-.75,.75,12.75,14.7,.04);f.panel(1.4,3,11.85,15.05,.04);k.material='glass';f.panel(-.55,.55,12.95,14.5,.06);k.material='dark';f.panel(1.6,2.8,11.85,14.85,.06);}
  // small additions Gröer's plan of 1932-1938 does not have yet
  if(year===2026){
    wing(k,{box:[-125.77,-56.4,-121.35,-44.32],eaves:9.57,rise:1.06,skin:white,faces:{f:[]}},g,d);
    wing(k,{box:[-113.15,-102.01,-107.95,-94.89],eaves:10.34,rise:1.74,skin:white,faces:{r:[]}},g,d);
    lean(k,g,[-90.86,-118.2,-70.9,-110.9],16.8,14);
  }
}
/** The long range on the city's side of the cloister, the kitchen with its flue and the blank wall opposite. */
function cloisterRanges(k:MeshKit,g:Ground,d:Detail,year:number){
  wing(k,{box:[-36.5,-110.85,-19.68,-24.2],eaves:10.95,rise:3.99,
    roof:'gable',skin:white,step:4.5,rows:cells,faces:{l:[],b:[]}},g,d);
  // West of the cloister a blank white wall runs over the terrace, pent roofs fall away behind it; at its north end a house looks
  // over it with two windows. Laser: 15.8, 16 to 14 and 18 to 14.3 m; the same on Biel (portugal-771) and from the air (portugal-400).
  k.material='white';k.box(-73,-111.2,Math.min(0,footOf(g,[-101.6,-112.2,-44.4,-110.2])),15.75,28.6,1,[false,true]);
  // The long range rises over the terrace with a low wall, its roof lifted on that side to the same ridge.
  k.material='white';k.box(-36.65,-78.9,10.5,13.12,.25,31.4);k.tri(v3(-36.5,10.95,-110.85),v3(-36.5,13.05,-110.85),v3(-28.09,14.94,-110.85),v3(0,0,-1));
  k.material='tile';k.quad(v3(-36.6,13.05,-110.85),v3(-28.09,14.96,-110.85),v3(-28.09,14.96,-47.48),v3(-36.6,13.05,-47.48),up);
  wing(k,{box:[-28.68,-105.55,-12.97,-89.37],eaves:11.34,rise:3.4,
    skin:white,step:4.8,rows:cells,faces:{l:[]}},g,d);
  // The kitchen's flue at the north-west corner: a square stump, on it a white pyramid with a lantern until about 1905, today a stage
  // with openings. Where it stands: the stump on the laser; Biel's view out of the court crosses Laurent's and his own from the town within 7 m of it.
  const stump={box:[-30.06,-105.01,-24.26,-99.1] as Box,eaves:20.04,foot:11.08,cellar:false};
  if(year===2026)wing(k,{...stump,rise:1.43,skin:stone,step:2.03,rows:[window(16.18,2.13,.53,{rise:.52,back:'dark'})],bands:[[15.35,.35,.27]]},g,d);
  else{
    wing(k,{...stump,rise:0,roof:'none',skin:{...white,trim:'white'},rows:[]},g,d);
    const q=Math.SQRT2,cx=-27.16,cz=-102.05;
    if(d<2){k.material='tile';turned(k,cx,cz,[[3.3*q,20],[2.35*q,20.45]],4,Math.PI/4);}
    k.material='white';turned(k,cx,cz,d<2?[[2.35*q,20.4],[.8*q,26.3]]:[[2.93*q,20],[.8*q,26.3],[0,27.4]],4,Math.PI/4);
    if(d<2){k.material='stone';turned(k,cx,cz,[[.95*q,26.3],[.95*q,26.6]],4,Math.PI/4);k.material='dark';k.box(cx,cz,26.6,27.45,.55,.55);k.material='white';for(const a of [-1,1])for(const b of [-1,1])k.box(cx+a*.52,cz+b*.52,26.6,27.45,.13,.13);k.box(cx,cz,27.45,27.65,.72,.72);}
  }
}

/**
 * The gate tower, the porch before it and the short range that ties it to the church. The porch looks south, over the churchyard, not to the river.
 * Laser survey of 2024: tower x −34…−19, z −17,5…−1, roof bulging from 19,3 to 23,6; terrace of the porch at 6,5 with its parapet at 8,4.
 * Views: Conway makers-371, Massiot world-299, Biel books-24, Laurent world-208, aerial portugal-400.
 */
function gatehouse(k:MeshKit,g:Ground,d:Detail,year:number){
  const [x0,z0,x1,z1]:Box=[-33.7,-17.45,-19.2,-1],eaves=18.65;
  const high=window(12.48,2.25,.78,{deep:true,bars:[2,4]});
  // four walls, broad stone piers at the corners, three windows between them
  const walls=[[(x0+x1)/2,z1,0,1,(x1-x0)/2],[x1,(z0+z1)/2,1,0,(z1-z0)/2],[(x0+x1)/2,z0,0,-1,(x1-x0)/2],[x0,(z0+z1)/2,-1,0,(z1-z0)/2]];
  const foot=footOf(g,[x0,z0,x1,z1]),pier=2;
  for(const [i,[cx,cz,nx,nz,half]] of walls.entries()){
    const f=facade(k,cx,cz,nx,nz),south=i===3;
    const rows=i===2?[]:south?[window(7,2.6,.72,{bars:[3,5],only:j=>j!==1}),high]:i===0?[window(8.7,1.7,.63,{bars:[2,3],only:j=>j===0}),high]:[high];
    front(f,-half+pier,half-pier,foot,eaves,rows,white,d,{n:3,cellar:false});
    k.material='stone';
    for(const s of [-1,1]){
      const u=s*(half-pier/2);
      if(d<2)f.block(u-pier/2,u+pier/2,foot,eaves-.4,0,.1);else f.panel(u-pier/2,u+pier/2,foot,eaves,0);
    }
    if(d<2){ledge(f,-half,half,10.8,11.13,.16,d);ledge(f,-half,half,16.5,16.9,.2,d);ledge(f,-half,half,16.9,17.75,.12,d);ledge(f,-half,half,17.75,eaves,.45,d);
      if(i!==2){k.material='stone';ledge(f,-half,half,eaves,eaves+.34,-.12,d);if(d===0)for(const u of [-3.4,0,3.4])f.block(u-.24,u+.24,eaves,eaves+.62,-.5,-.06);}
      if(year<1934&&i!==2)for(let j=0;j<3;j++)grating(f,(j-1)*(2*half-2*pier)/3,.78,12.48,14.73,-.22,.2,d);}
  }
  k.material='stone';
  k.quad(v3(x0,eaves,z0),v3(x1,eaves,z0),v3(x1,eaves,z1),v3(x0,eaves,z1),up);
  // the hipped roof stands within the cornice and bends in three slopes
  const cx=(x0+x1)/2,cz=(z0+z1)/2,bend=[[6.3,7.2,eaves+.05],[4.1,4.9,21.8],[2,2.7,23.15],[.25,.45,23.6]];
  k.material='tile';
  for(let i=0;i<3;i++){
    const [a,b,y]=bend[i],[p,q,t]=bend[i+1];
    for(const s of [-1,1]){
      k.quad(v3(cx-a,y,cz+s*b),v3(cx+a,y,cz+s*b),v3(cx+p,t,cz+s*q),v3(cx-p,t,cz+s*q),v3(0,b-q,s*(t-y)));
      k.quad(v3(cx+s*a,y,cz-b),v3(cx+s*a,y,cz+b),v3(cx+s*p,t,cz+q),v3(cx+s*p,t,cz-q),v3(s*(t-y),a-p,0));
    }
  }
  k.quad(v3(cx-.25,23.6,cz-.45),v3(cx+.25,23.6,cz-.45),v3(cx+.25,23.6,cz+.45),v3(cx-.25,23.6,cz+.45),up);
  if(d<2){
    k.material='stone';
    k.box(cx,cz,23.4,24.35,.42,.42);spire(k,cx,cz,24.35,1.75,d);
    for(const [x,s] of [[x0,1],[x1,-1]])for(const [z,t] of [[z0,1],[z1,-1]])for(const j of [.5,1.6]){k.material='stone';k.box(x+s*.5,z+t*j,eaves,eaves+.75,.36,.36);spire(k,x+s*.5,z+t*j,eaves+.75,2.5,d);}
  }
  // Between the tower and the church: three windows, and a low open gallery under a roof of its own.
  const tie:Box=[x0,-24.15,-29.5,z0+.02];
  wing(k,{box:tie,eaves:18.65,rise:0,roof:'none',skin:white,step:2,rows:[],bands:[[10.8,.33,.16]],
    faces:{l:[window(12.48,2.25,.6,{deep:true,bars:[2,4]})],f:[],b:[],r:[]},cellar:false},g,d);
  wing(k,{box:tie,foot:18.65,eaves:20.35,rise:.95,skin:{...stone,roof:'tile'},step:1.15,cellar:false,over:.2,
    rows:[window(19.05,.85,.36,{back:'dark',frame:0})],faces:{f:[],b:[]}},g,d);
  // Behind it one pitch falls to the yard, 15,6 to 11,2 on the laser survey.
  const slope=(z:number)=>[v3(-29.5,15.7,z),v3(-19.2,11.1,z)] as const,[h0,l0]=slope(-24.2),[h1,l1]=slope(z0);
  k.material='tile';k.quad(h0,l0,l1,h1,up);
  front(facade(k,-19.68,(z0-24.2)/2,1,0),(z0+24.2)/-2,(z0+24.2)/2,footOf(g,[-29.5,-24.2,-19.68,z0]),11.3,cells,white,d,{n:2,cellar:false});
  // The bell wall on the corner of the church.
  k.material='stone';k.box(-36.4,-27.9,17.5,22.1,2.3,.5);k.box(-36.4,-27.9,22.1,23.7,1.3,.45);
  for(const s of [-1,1]){
    const f=facade(k,-36.4,-27.9+s*.5,0,s),near=facade(k,-36.4,-27.9+s*.45,0,s);
    if(d<2){k.material='stone';shaped(f,0,[[2.3,22.1],[1.75,22.5],[1.45,23.1],[1.3,23.7]],-.5,-.05);shaped(near,0,[[1.3,23.7],[1.1,24.1],[.6,24.45],[0,24.55]],-.45,.06);}
    k.material='dark';
    for(const [u,y,top,half] of [[-1.55,19.9,21.2,.36],[0,20.6,22.5,.48],[1.55,19.9,21.2,.36]]){if(d<2)f.fill({u,half,y0:y,spring:top,rise:half},.04,d?3:6);else f.panel(u-half,u+half,y,top+half*.6,.05);}
    if(d<2){k.material='stone';ledge(f,-2.3,2.3,21.75,22.1,.16,d);ledge(near,-1.3,1.3,23.4,23.7,.16,d);}
  }
  if(d<2)for(const [u,y,h] of [[-2,22.1,1.4],[2,22.1,1.4],[-1.25,23.7,1.5],[1.25,23.7,1.5]])cone(k,-36.4+u,-27.9,y,h,d);
  porch(k,g,d);
  // The low tiled range at the foot of the tower on the river side.
  wing(k,{box:[-33.55,-1.05,-16.4,4.5],eaves:7.3,rise:.95,skin:white,roof:'gable',along:'x',step:4,rows:[cells[0]],faces:{b:[],f:[],l:[]}},g,d);
  wing(k,{box:[-33.55,4.45,-17.2,9.6],eaves:6.75,rise:1.4,skin:white,roof:'gable',along:'x',step:4,rows:[cells[0]],faces:{b:[],l:[]}},g,d);
}

/** The porch of 1769 after Mardel's design: a stone front with paired columns between two plain ends, a terrace over the whole with a railing and vases. Lines off the laser of 2024: its wall at x -40,1, the ends at -38,9, the terrace from the church to z 7,7. */
function porch(k:MeshKit,g:Ground,d:Detail){
  const x=-38.9,out=-40.1,mid=-8.25,half=8.1,ends:Box=[x,-24.15,-33.55,7.7],body:Box=[out,mid-half,x+.05,mid+half];
  const land=(q:Box)=>footOf(g,q),flat={roof:'none' as const,rise:0,cellar:false};
  wing(k,{box:ends,eaves:6.5,...flat,skin:stone,rows:[],hide:'l'},g,d);
  wing(k,{box:body,eaves:6.5,...flat,skin:stone,rows:[],hide:'lr'},g,d);
  k.material='paving';
  k.quad(v3(x,6.5,ends[1]),v3(ends[2],6.5,ends[1]),v3(ends[2],6.5,ends[3]),v3(x,6.5,ends[3]),up);
  k.quad(v3(out,6.5,body[1]),v3(x,6.5,body[1]),v3(x,6.5,body[3]),v3(out,6.5,body[3]),up);
  const side=facade(k,x,mid,-1,0),f=facade(k,out,mid,-1,0),low=ends[1]-mid,far=ends[3]-mid,foot=land(ends),plain:Skin={wall:'stone',trim:'stoneOld',roof:'tile'};
  // the plain ends: barred windows, a door in one, the carriage way in the other
  front(side,low,-half,foot,6.5,[],plain,d,{cellar:false});front(side,half,far,foot,6.5,[],plain,d,{cellar:false});
  const pane=(u:number,w:number,y0:number,y1:number)=>{k.material='stoneOld';side.panel(u-w-.18,u+w+.18,y0-.16,y1+.18,.04);k.material='glass';side.panel(u-w,u+w,y0,y1,.06);grating(side,u,w,y0,y1,.08,.19,d);};
  for(const [u,w,y0,y1] of [[-13.8,.57,3.95,4.9],[-13.8,.57,.85,2.75],[-9.75,.57,3.95,4.9],[10.2,.68,4,5.1],[14.25,.68,4,5.1],[14.25,.68,1.1,3.05]] as const)pane(u,w,y0,y1);
  const way=Math.min(0,g(x-.4,mid+10.2)),arch={u:10.2,half:1.17,y0:way+.05,spring:2.95,rise:.3},small={u:-9.75,half:.57,y0:.05,spring:2.85,rise:.2};
  k.material='dark';if(d<2)side.fill(arch,.05,6);else side.panel(arch.u-1.17,arch.u+1.17,way,3.2,.05);
  if(d<2){
    k.material='door';side.fill(small,.05,5);k.material='glass';side.panel(-10.26,-9.24,2.32,2.86,.08);
    k.material='stoneOld';side.surround(arch,.28,.12,d?4:6);side.surround(small,.2,.12,d?3:5);side.block(-10.32,-9.18,2.2,2.32,.05,.12);
    for(const [u,w] of [[-12,.42],[12.15,.42],[half+.42,.2]])blocks(side,u,w,.3,5.95,d);
  }
  k.material='stone';f.panel(-half,half,land(body),6.5,0);
  if(d===2){k.material='door';f.panel(-1,1,0,3.7,.06);k.material='glass';f.panel(-1,1,4,5.4,.06);k.material='stone';k.box(out+.25,mid-6.2,6.5,7.3,.15,1.9);k.box(out+.25,mid+6.2,6.5,7.3,.15,1.9);return;}
  ledge(f,-half,half,6.05,6.5,.4,d);ledge(f,-half,half,.01,.7,.14,d);
  ledge(side,low,-half,6.05,6.5,.3,d);ledge(side,half,far,6.05,6.5,.3,d);
  steps(f,0,2.75,.3,g,d,{landing:1.9,run:.35});
  porchDoors(f,facade(k,out,mid,1,0),d);
  // a pier: closed on all sides, for the terrace is walked on
  const pier=(front:typeof f,u:number,deep=0,vase=true)=>{const p=front.at(u,0,-.42-deep);k.material='stone';k.box(p.x,p.z,6.5,d?8.45:8.3,.32,.32);if(!d)k.box(p.x,p.z,8.3,8.45,.38,.38);if(vase)spire(k,p.x,p.z,8.45,1.75,d);};
  for(const u of [-7.75,-5.85,-2.75,-1.9,1.9,2.75,5.85,7.75])pier(f,u);
  for(const s of [-1,1]){pier(f,s*7.75,.95);for(const u of [12,15.6])pier(side,s*u);}
  const stretch=(front:typeof f,a:number,b:number)=>{rail(front,a,b,6.9,1.4,-.42,'iron',d,false);k.material='stone';const p=front.at((a+b)/2,0,-.42),l=(b-a)/2;k.box(p.x,p.z,6.5,6.9,.2,l);k.box(p.x,p.z,8.28,8.4,.17,l);if(d===0&&l>1.4)k.box(p.x,p.z,6.9,8.28,.14,.13);};
  for(const [a,b] of [[1.9,1.9],[2.75,5.85],[5.85,7.75]])for(const s of a===b?[]:[-1,1])stretch(f,Math.min(s*a,s*b)+.3,Math.max(s*a,s*b)-.3);
  for(const [a,b] of [[-15.6,-12],[-12,-half],[half,12],[12,15.6]])stretch(side,a+(a===half?0:.3),b-(b===-half?0:.3));
  // the river end of the terrace: the same railing, turned
  const end=facade(k,-36,ends[3],0,1);stretchAlong(k,end,-2.2,2.4,d);
  // over the terrace, on the wall of the tower: the queen's niche, a glazed arch behind a small gable, over the middle window
  const t=facade(k,-33.7,-9.22,-1,0),niche={u:0,half:.9,y0:8.95,spring:9.95,rise:.88};
  k.material='glass';t.panel(-.72,.72,6.6,8.1,.05);grating(t,0,.72,6.6,8.1,.07,.24,d);t.fill(niche,.04,d?5:8);grating(t,0,.62,9,10.6,.06,.24,d);
  k.material='stone';t.surround(niche,.22,.2,d?5:8);for(const s of [-1,1])t.block(s*.86-.14,s*.86+.14,6.5,8.8,0,.16);t.block(-1,1,8.1,8.3,0,.18);t.block(-.72,.72,8.3,8.8,0,.1);t.block(-1.12,1.12,8.8,8.95,0,.34);shaped(t,0,[[1.12,8.95],[0,9.55]],0,.3);t.block(-.2,.2,9.5,9.75,0,.34);
}
/** The railing across a terrace's end, facing along z. */
function stretchAlong(k:MeshKit,f:ReturnType<typeof facade>,a:number,b:number,d:Detail){
  rail(f,a,b,6.9,1.4,-.35,'iron',d,false);k.material='stone';const p=f.at((a+b)/2,0,-.35),l=(b-a)/2;k.box(p.x,p.z,6.5,6.9,l,.2);k.box(p.x,p.z,8.28,8.4,l,.17);
}

function dormitory(k:MeshKit,g:Ground,d:Detail){
  const tower=[...cells,window(12.48,2.25,.78,{deep:true})];
  const dorm:Box=[-19.3,-17.82,139.61,-.39],lights=[18.65,59.42,100.16];
  wing(k,{box:dorm,eaves:10.9,rise:4.49,roof:'gable',skin:white,step:4.1,rows:cells,
    bands:[[5.2,.26,.1]],faces:{l:[],r:[]},far:10,leave:(face,u)=>face==='b'?Math.abs(u)<9:lights.some(x=>Math.abs(u+60.155-x)<1.3)},g,d);
  // Under each gabled light a tall window ends the passage behind it; below two of them a round-headed door (photograph of 1869).
  if(d<2)for(const x of lights){
    const f=facade(k,x,-.39,0,1),door={u:0,half:.68,y0:.1,spring:2.75,rise:.68};
    k.material='stone';f.block(-.92,.92,5.5,10.35,0,.12);k.material='glass';f.panel(-.68,.68,5.75,10.1,.13);
    if(!d){k.material='white';for(const u of [-.03])f.panel(u,u+.06,5.75,10.1,.15);for(let y=6.6;y<10;y+=.87)f.panel(-.68,.68,y,y+.05,.15);}
    if(x!==lights[0]){k.material='stone';f.surround(door,.24,.12,d?4:8);k.material='door';f.fill(door,.05,d?4:8);}
  }
  wing(k,{box:[51,-28.61,67.98,-17.79],eaves:11.19,rise:2.86,skin:white,
    step:4.8,rows:cells,faces:{f:[]}},g,d);
  for(const x of lights){
    const half=x===lights[1]?3.94:2.99;
    wing(k,{box:[x-half,-17.97,x+half,-.26],eaves:13.17,rise:2.38,skin:white,roof:'gable',
      along:'z',foot:10.17,rows:[],cellar:false,over:.16},g,d);
    if(d<2)for(const side of [-1,1]){
      const f=facade(k,x,side===1?-.26:-17.97,0,side);
      const o={u:0,half:.71,y0:11.86,spring:12.7,rise:.71};
      k.material='stone';f.surround(o,.17,.13,d?4:9);
      k.material='glass';f.fill(o,.06,d?4:9);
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

/** The barracks' stores and workshops behind, which Gröer's plan of 1932-1938 does not have yet. */
function rear(k:MeshKit,g:Ground,d:Detail){
  openStore(k,d);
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
  wing(k,{box:[-16.56,-89.48,-10.05,-81.83],eaves:6.25,rise:1.91,roof:'gable',along:'z',skin:white,step:3.41,rows:[cells[0]],faces:{b:[]}},g,d);
  // 90: a long independent building. The west end is well below the convent.
  within(k,{u:90.35225,v:38.46129,nx:.94983982,nz:.31273681,size:[16,112.5,10]},g,(own,land)=>{
    wing(own,{box:[-7.76,-112.42,7.63,-10.74],eaves:-.29,rise:3.99,skin:white,step:5.36,
      rows:[window(-2.51,1.24,.58,{bars:[2,2]})],roof:'gable',along:'z',over:.16,cellar:false,faces:{f:[]}},land,d);
    wing(own,{box:[-7.77,-10.81,7.67,-.01],eaves:4.04,rise:2.6,skin:white,step:4.13,
      rows:[window(.75,1.73,.63)],faces:{b:[]},over:.23,cellar:false,quoins:.45},land,d);
  });
}

/**
 * Every year from 1777 on: the towers stood by December 1695, the church by 1696, the cloister was finished in 1760 and the porch by 1769
 * (SIPA 2678). It is four entries in data/monuments.json, each with its own share of triangles; the cloister and the lodging are two more.
 * Laurent's photograph of 1869 and Gröer's plan show the same church, towers and ranges that the survey of 2024 measured.
 */
export function claraNova(k:MeshKit,g:Ground,d:Detail,year:number) { cloisterRanges(k,g,d,year); dormitory(k,g,d); }
export function claraChurch(k:MeshKit,g:Ground,d:Detail,year:number) { church(k,g,d,year); westRanges(k,g,d,year); }
export { gatehouse as claraGate, rear as claraStores };
