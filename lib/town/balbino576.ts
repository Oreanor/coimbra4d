import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { plan } from './surveyKit.ts';
import { balusters, flue, level, on, whole, type Wall } from './azevedo601.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { poly, rails } from './bandeira540.ts';
import { d, roll, w } from './flores483.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { strip } from '../../src/world3d/landmarks/parts.ts';

// 2026. Surveys and camera bearings in dossiers/today/balbino-576.
type Block = {
  id:number; start:P; end:P; count:number; rear:number; entry:number;
  floor:number; first:number; eaves:number; ridge:number; finish:string;
  pitches:[number,number,number][]; stacks:number[]; stackTop:number;
  // Absolute heights at the uphill jamb of each bay, including the apron.
  gates:number[]; landing:number; mid:number; enclosed:number[][];
};
const blocks=new Map<number,Block>([
  [723787124,{id:1456,start:[-1233.5,976.2],end:[-1234.4,958.9],count:5,rear:2,entry:0,
    floor:103.68,first:106.52,eaves:117.6,ridge:120.25,finish:'limeSmoke',
    pitches:[[118.126,.37,-.002],[122.36,-.371,.001]],stacks:[2,18.7],stackTop:120.8,
    gates:[104.14,104.09,104.02,103.9,103.81,103.77],landing:104.18,mid:7.65,enclosed:[[2,3],[0]]}],
  [832908236,{id:1503,start:[-1235.3,989],end:[-1215.2,987.6],count:5,rear:0,entry:2,
    floor:102.52,first:106.27,eaves:117.77,ridge:120.2,finish:'blue',
    pitches:[[118.115,.357,.004],[122.32,-.364,-.005]],stacks:[1,9.4,18],stackTop:120.8,
    gates:[103.25,103.17,103.08,103,102.88,102.7],landing:104,mid:9.84,enclosed:[[0,2,3],[0,1,2,3]]}],
  [1503801233,{id:1534,start:[-1266.8,994.4],end:[-1279.5,994.4],count:6,rear:1,entry:5,
    floor:103.08,first:105.68,eaves:117,ridge:119.45,finish:'green',
    pitches:[[117.269,.365,-.002],[121.621,-.362,.002]],stacks:[1.9,19.1],stackTop:119.75,
    gates:[103.3,103.23,103.2,103.18,103.17,103.15],landing:103.74,mid:10.05,enclosed:[[],[]]}],
  [1654257440,{id:1647,start:[-1281.4,1012.2],end:[-1281.4,1031.8],count:6,rear:0,entry:2,
    floor:103.04,first:105.93,eaves:116.96,ridge:119.5,finish:'green',
    pitches:[[117.292,.369,.006],[121.659,-.369,-.007]],stacks:[2.78,19],stackTop:119.8,
    gates:[103.14,103.23,103.29,103.37,103.44,103.79],landing:103.92,mid:9.82,enclosed:[[],[]]}],
]);

// The staggered row north of the roundabout. Its upper openings follow the
// same module, but the ends stand clear on opposite sides of each joint.
const staggered=new Map<number,Block>([
  [1542752634,{id:1538,start:[-1297.8,950.2],end:[-1297.3,932.4],count:6,rear:2,entry:0,
    floor:102.45,first:105.57,eaves:117.03,ridge:119.48,finish:'limeApricot',
    pitches:[[117.186,.377,.013],[121.709,-.367,-.013]],stacks:[2.15,18.75],stackTop:119.97,
    gates:[102.55,102.65,102.77,102.8,102.85,102.87],landing:104.15,mid:8.55,enclosed:[[0,1,2,3],[0,1]]}],
  [839703767,{id:1594,start:[-1302.3,952],end:[-1302.8,970.3],count:8,rear:0,entry:4,
    floor:102.93,first:105.65,eaves:116.96,ridge:119.5,finish:'wall',
    pitches:[[117.424,.37,.004],[121.484,-.365,-.001]],stacks:[.82,17.26],stackTop:119.85,
    gates:[103.41,103.34,103.27,103.22,103.17,103.08],landing:103.94,mid:9.25,enclosed:[[1],[]]}],
  [154385749,{id:1440,start:[-1295.5,970.3],end:[-1295.9,988.5],count:6,rear:0,entry:2,
    floor:102.84,first:105.56,eaves:116.93,ridge:119.5,finish:'limeButter',
    pitches:[[117.289,.363,.001],[121.691,-.361,-.002]],stacks:[.74,17.33],stackTop:119.96,
    gates:[103.22,103.17,103.1,103.05,102.99,102.93],landing:103.78,mid:10.1,enclosed:[[0],[0]]}],
]);

function staggeredFront(b:Block,o:P[]):Front {
  const front=blockFront(b,o),{rows,draw}=front;
  const slots:[number,number][]=b.id===1538?[[3,6.36]]:b.id===1594?[[1,5.55],[5,4.76]]:[[1,7.36]];
  const length=(k:number)=>Math.hypot(o[k][0]-o[k+1][0],o[k][1]-o[k+1][1]);
  const sides=front.look.sideBase!;
  for(const [k,x] of slots) {
    sides[k]={ground:'',rows:[],wall:b.finish};
    rows[k]=[[],...Array.from({length:4},()=>[w(x,.48,1.56,1.94,{grid:[2,1]})])];
  }
  if(b.id===1538) sides[1]={ground:'',rows:[],wall:b.finish};
  const base=rows[b.rear][0]!.map((gate,j)=>{
    if (b.id===1538 && j===1) return w(gate.u,.51,.92,2.4,{grille:'bars',rollerDrop:.36});
    return b.id===1440 && j>=3 ? {...gate,colour:['limeTan','door','terracotta'][j-3]}:gate;
  });
  rows[b.rear]=[base,...rows[b.rear].slice(1)];
  // The cut-out of the following house leaves only the first 7 m of
  // the south end visible from the service lane.
  return {...front,draw:ctx=>{
    draw!(ctx);
    const {kit,side,levels}=ctx;
    for(const [k,x] of slots) {
      const wall=side(k);
      for(const y of levels.slice(1)) {
        if(b.id!==1594) {
          kit.material='white';
          wall.block(x-.57,x+.57,y,y+1.48,0,.03);
          wall.block(x-.57,x+.57,y+2.02,y+front.floors[1],0,.03);
        }
        // The highlight band turns onto the projecting end of the block.
        if(k===1 && b.id===1440 || k===5 && b.id===1594) {
          const left=k===1?length(k)-1.5:.02;
          kit.material='glass';
          wall.panel(left,left+1.48,y+2.03,y+2.39,.025);
          kit.material='ironWhite';
          wall.block(left+.72,left+.76,y+2.03,y+2.39,.025,.045);
        }
      }
    }
    if (b.id===1538) {
      const g=side(b.rear),x=g.l/2+6.57,y=levels[2];
      kit.material='glassFrost';
      g.slab(x-1,x+1,y+.99,levels[3]-.16,0,1.04);
      kit.material='ironWhite';
      for(const u of [x-.98,x,x+.98]) g.slab(u-.03,u+.03,y+.99,levels[3]-.16,1.04,1.09);
      g.slab(x-1,x+1,y+2.25,y+2.3,1.04,1.09);
      for(const u of [x-1,x+1]) {
        g.slab(u-.025,u+.025,y+.99,levels[3]-.16,0,.06);
        g.slab(u-.025,u+.025,y+2.25,y+2.3,0,1.04);
      }
    }
    if(b.id===1440 && !ctx.detail) {
      const g=side(b.rear);
      for (const gate of base.slice(3)) {
        const a=gate.u-gate.half+.06,c=gate.u+gate.half-.06;
        const bottom=b.floor+gate.y0+.06,top=b.floor+gate.y1-.06;
        kit.material='dark';
        if (gate.colour==='door') {
          for(let t=bottom+.22;t<top;t+=.22) g.panel(a,c,t,t+.018,-.075);
        } else {
          g.panel(a,c,top-.24,top-.045,-.075);
          for(const x of [a+(c-a)/3,c-(c-a)/3]) g.block(x-.018,x+.018,bottom,top,-.1,-.05);
        }
      }
    }
  }};
}

// The white return on Urbanização Santa Isabel and the two garden roofs.
const yardPlans=new Map<number,[number,P,P,number,number]>([
  [372021404,[6028,[-1384,805.2],[-1373,804.3],4,97.45]],
  [902372160,[7218,[-1362.1,799.7],[-1373.5,799.7],4,95.38]],
  [477114351,[701,[-1286.4,776],[-1304.2,775.5],8,87.43]],
  [955494472,[4184,[-1310.1,846.2],[-1315.6,859],8,95.99]],
  [1338112126,[5043,[-1316.5,861.3],[-1318.8,866.7],5,97.02]],
  [706818167,[2888,[-1312.8,865.4],[-1311.9,869.5],8,97.59]],
  [1853680402,[8367,[-1313.5,874.7],[-1308.9,880.2],5,98.64]],
  [757226655,[767,[-1331.1,1048.2],[-1312.4,1062.4],13,107.56]],
  [2131557592,[5749,[-1341.1,1022.7],[-1345.2,1016.3],4,105.17]],
  [847599870,[3568,[-1327,967.1],[-1336.5,973],8,102.66]],
  [775159032,[7600,[-1303.7,1004.5],[-1306.4,999.9],4,102.83]],
  [1492682340,[6008,[-1297.8,1013.1],[-1303.7,1004.5],4,102.89]],
  [803850776,[6208,[-1351.1,992.6],[-1340.2,986.7],4,103.81]],
]);

function yardId(h:House) {
  const b=yardPlans.get(h.seed),o=h.outline;
  if(!o || h.front || !b || o.length!==b[3] || Math.abs(h.floor-b[4])>1.5) return;
  if(Math.hypot(o[0][0]-b[1][0],o[0][1]-b[1][1])<.3 &&
     Math.hypot(o[1][0]-b[2][0],o[1][1]-b[2][1])<.3) return b[0];
}

function yardHouse(h:House,id:number):House {
  const o=h.outline!,s=plan(o);
  if(id===6028) return {...h,lidar:whole(100.12,101.27,[s.pitch(100.207,.212,-.011)],
    {finish:'tile',caps:[flue(s,3.98,4.37,101.54,.18,.17),flue(s,3.88,2.1,101.23,.18,.17)]})};
  if(id===7218) return {...h,lidar:whole(98.62,99.3,[s.pitch(99.197,-.2,.009)],{finish:'tile'})};
  if(id===701) return {...h,open:[0,1,7],lidar:whole(91.31,91.31,[level(91.31)],{finish:'slate'})};
  if(id===4184){
    const a=s.at(4.95,0),b=on(s,o[5],o[6],'n',4.6);
    return {...h,open:[0],lidar:{eaves:97.57,ridge:100.08,openingEaves:97.57,parts:[
      {ring:[a,...o.slice(1,6),b],edges:[0,1,2,3,4,5,-1],eaves:97.57,ridge:100.08,
        planes:[s.pitch(95.019,.124,.532,a),s.pitch(105.006,-.209,-.529,a)],
        caps:[flue(s,8.8,4.87,100.32,.10,.10)]},
      {ring:[o[0],a,b,o[6],o[7]],edges:[0,-1,5,6,7],eaves:97.24,ridge:98.02,
        planes:[s.pitch(98.013,-.183,-.016)]},
    ]}};
  }
  if(id===5043) return {...h,open:[],lidar:whole(97.51,98.82,
    [plan(o,1).pitch(98.722,-.261,.004)],{finish:'tile'})};
  if(id===8367) return {...h,open:[],lidar:whole(99.97,100.51,
    [s.pitch(100.5,-.22)],{finish:'tile'})};
  if(id===2888) {
    const a=on(s,o[7],o[0],'n',6.55),b=on(s,o[3],o[4],'n',14.37);
    return {...h,open:[1,2,3,7],lidar:{eaves:103.36,ridge:105.15,parts:[
      {ring:[o[0],o[1],o[2],a],edges:[0,1,-1,7],base:97.74,eaves:100.34,ridge:101.4,
        storeys:[2.6],planes:[s.pitch(99.937,.221,-.006)],caps:[{...flue(s,.87,3.33,102.88,.255,.24),cheeks:'white'}]},
      {ring:[a,o[2],o[3],b,o[7]],edges:[-1,2,3,-1,7],over:[[0,101.34]],base:97.59,eaves:103.36,ridge:105.15,
        storeys:[3.35,2.42],planes:[s.pitch(102.631,.010,.391,a),s.pitch(108.486,.003,-.586,a)],
        caps:[{...flue(s,2.9,12.87,105.27,.23,.22),cheeks:'white'}]},
      {ring:[b,o[4],o[5],o[6],o[7]],edges:[3,4,5,6,-1],base:98.27,eaves:103.36,ridge:105.15,
        storeys:[2.67,2.42],planes:[s.pitch(101.979,-.030,.576,b),s.pitch(108.482,.020,-.622,b)]},
    ]}};
  }
  if(id===5749 && h.lidar?.planes) return {...h,lidar:whole(110.51,113.7,h.lidar.planes,
    {finish:'tile',caps:[flue(s,.37,2.39,114.32,.29,.26)]})};
  if(id===5749) return h;
  if(id===767) {
    const b=on(s,o[10],o[11],'n',11.72);
    const floor=107.23, offset=h.floor-floor;
    const land=h.land?.map(v=>typeof v==='number'?v+offset:v.map(y=>y+offset)) as House['land'];
    return {...h,floor,land,floors:1,open:[0],lidar:{eaves:110.1,ridge:112.24,parts:[
      {ring:[...o.slice(0,4),b,o[11],o[12]],edges:[0,1,2,-1,10,11,12],eaves:110.1,ridge:112.24,
        planes:[s.pitch(110.197,.401,.004),s.pitch(114.334,-.404,-.007),s.pitch(119.717,.005,-.418)],
        panels:[{kind:'solar',corner:s.at(1.3,2.2),across:[1.15*s.u[0],1.15*s.u[1]],up:[1.8*s.n[0],1.8*s.n[1]]}],
        caps:[flue(s,1.3,7,114.71,.36,.33)]},
      {ring:[...o.slice(3,11),b],edges:[3,4,5,6,7,8,9,10,-1],eaves:109.12,ridge:110.8,base:106.42,storeys:[2.7],
        planes:[s.pitch(108.996,-.005,.459,o[3]),s.pitch(112.557,0,-.423,o[3])]},
    ]}};
  }
  if(id===3568) {
    // The veranda opens over the white gate. Its canopy continues the measured red pitch.
    const a=on(s,o[4],o[5],'u',1.66),b=on(s,o[6],o[3],'u',1.66);
    const porch=[b,a,o[5],o[6]],pitch=s.pitch(110.484,-.226,.003,o[3]);
    const corners=porch.map(([x,z]):[number,number,number]=>[x,z,pitch[2]+pitch[0]*(x-o[3][0])+pitch[1]*(z-o[3][1])]);
    return {...h,floors:3,open:[7,5],lidar:{eaves:108.79,ridge:111.61,parts:[
      {ring:[...o.slice(0,4),o[6],o[7]],edges:[0,1,2,-1,6,7],eaves:108.79,ridge:111.61,finish:'slate',
        planes:[s.pitch(108.788,.005,.431),s.pitch(114.297,.005,-.422)],caps:[flue(s,9.5,8.45,111.1,.22,.21)]},
      {ring:[o[3],o[4],a,b],edges:[3,4,-1,-1],eaves:107.95,ridge:108.48,storeys:[2.65,2.64],
        over:[[2,106.41]],planes:[pitch]},
      {ring:porch,edges:[-1,4,5,-1],eaves:106.41,ridge:106.41,finish:'white',
        planes:[level(106.41)],covers:[{corners,finish:'tile'}]},
    ]}};
  }
  if(id===6008) {
    // The existing laser slopes are accurate away from the southern hip.
    const lidar=whole(105.62,107.27,[[-.3904,.2548,105.62],[.4525,-.2831,109.14],s.pitch(105.64,0,.54)],
      {finish:'tile',caps:[flue(s,5.83,4.52,107.4,.22,.21)]});
    return {...h,lidar,open:[0]};
  }
  const split=id===7600?3.96:5.04;
  const a=s.at(split,0),b=on(s,o[2],o[3],'u',split);
  if(id===7600) return {...h,open:[0],lidar:{eaves:106.04,ridge:106.68,openingEaves:106.68,parts:[
    {ring:[o[0],a,b,o[3]],edges:[0,-1,2,3],eaves:106.68,ridge:106.68,
      planes:[level(106.68)],finish:'gravel',caps:[flue(s,3.54,4.36,107.28,.26,.23)]},
    {ring:[a,o[1],o[2],b],edges:[0,1,2,-1],eaves:106.04,ridge:106.04,planes:[level(106.04)],finish:'gravel'},
  ]}};
  return {...h,lidar:{eaves:106.02,ridge:107.06,openingEaves:106.7,parts:[
    {ring:[o[0],a,b,o[3]],edges:[0,-1,2,3],eaves:106.86,ridge:106.86,planes:[level(106.86)],finish:'gravel'},
    {ring:[a,o[1],o[2],b],edges:[0,1,2,-1],eaves:106,ridge:107.06,
      planes:[s.pitch(106.153,.24,-.014,a)]},
  ]}};
}

const yardLook:Partial<Look>={wall:'white',band:'white',frame:'doorGreen',paintSides:true,
  wide:.045,lowerStoreys:0,seenDoors:undefined,fixedReturnEntries:true};

function roundPost(kit:MeshKit,[x,z]:P,r:number,lo:number,hi:number) {
  const end=(t:number)=>Array.from({length:12},(_,i)=>v3(x+r*Math.cos(i*Math.PI/6),t,z+r*Math.sin(i*Math.PI/6)));
  kit.loft(end(lo),end(hi),[true,true]);
}

function utility(h:House):Front {
  const y=h.floor;
  return {floors:[106.68-y],parts:'front',look:yardLook,
    rows:{0:[[d(1.98,.49,105.05-y,{y0:102.98-y,raisedEntry:true,colour:'lead',blind:true,recess:.12}),
      d(4.66,.47,105.01-y,{y0:102.87-y,raisedEntry:true,colour:'dark',recess:.31,blind:true})]],
      1:[[]],2:[[]],3:[[]]},
    draw:({kit,side,detail})=>{
      const f=side(0);
      if(!detail) {
        // The grey sheet is a single leaf, without the generic vertical boards.
        kit.material='lead';
        f.panel(1.49,2.47,102.98,105.05,-.08);
        kit.material='iron';
        f.block(4.64,4.68,102.89,104.99,-.31,-.27);
      }
      kit.material='glass';
      f.panel(.64,3.35,105.51,106.06,.025);
      kit.material='limeGrey';
      for(let j=0;j<=4;j++) f.block(.62+j*.678,.67+j*.678,105.49,106.08,.025,.055);
      for(let j=0;j<=2;j++) f.block(.62,3.38,105.49+.278*j,105.52+.278*j,.025,.055);
      kit.material='lead';
      f.block(0,3.96,106.61,106.7,0,.11);
      f.block(3.96,f.l,105.96,106.05,0,.1);
    }};
}

function pavilion(h:House):Front {
  const y=h.floor,green='doorGreen';
  return {floors:[105.62-y],look:yardLook,
    rows:{0:[[
      w(3.91,.73,104.26-y,105.12-y,{grid:[2,1]}),
      d(6.83,.47,105.39-y,{y0:103.32-y,raisedEntry:true,glazed:true,colour:green}),
      w(8.97,.79,104.21-y,105.35-y,{grid:[2,1],grille:'bars'}),
    ]],1:[[]],2:[[]],3:[[]]},
    draw:({kit,side,detail})=>{
      const f=side(0);
      kit.material='stoneOld';
      f.block(0,f.l,102.68,103.31,0,2.52);
      f.slab(.08,f.l+.32,102.72,103.19,2.52,2.84);
      f.slab(.08,f.l+.63,102.72,103.08,2.84,3.15);
      f.slab(f.l,f.l+.32,102.72,103.19,.09,2.52);
      f.slab(f.l+.32,f.l+.63,102.72,103.08,.09,2.84);
      kit.material=green;
      f.block(0,f.l,105.43,105.53,0,.2);
      for(const u of [.035,f.l-.1]) f.block(u,u+.065,103.32,105.47,0,.105);
      // A framed shelter with a clear side and an open end under the awning.
      kit.material='glassClear';
      f.slab(.09,2.2,103.91,105.07,2.29,2.34);
      f.slab(.08,.13,103.91,105.07,.04,2.29);
      kit.material=green;
      f.slab(.06,2.24,103.31,103.91,2.26,2.37);
      f.block(.06,.16,103.31,103.91,0,2.26);
      for(const u of [.06,.76,1.46,2.16]) f.slab(u,u+.08,103.89,105.12,2.25,2.39);
      for(const v of [.04,.78,1.52,2.26]) f.slab(.05,.17,103.89,105.12,v,v+.08);
      for(const t of [104.76,105.06]) {
        f.slab(.05,2.25,t,t+.055,2.25,2.39);
        f.block(.05,.17,t,t+.055,0,2.25);
      }
      f.block(.02,2.28,105.1,105.2,0,2.43);
      // The separate canopy abuts the open end. Both faces are visible from the street.
      kit.material='limeCream';
      const p=(u:number,v:number,t:number)=>{const [x,z]=f.point(u,v);return v3(x,t,z);};
      for(const up of [1,-1]) kit.quad(p(2.28,.05,105.42),p(5.99,.05,105.42),
        p(5.99,2.28,105.02),p(2.28,2.28,105.02),v3(0,up,0));
      f.slab(2.28,5.99,104.94,105.03,2.25,2.29);
      kit.material=green;
      for(const v of [.035,2.19]) f.slab(5.91,5.99,103.31,104.96,v,v+.075);
      f.slab(5.91,5.99,104.89,104.96,.035,2.265);
      if(!detail) {
        for(const u of [2.32,5.95]) kit.beam(p(u,0,105.36),p(u,2.27,105),.046,.05,v3(f.n[1],0,-f.n[0]));
        kit.material='glassClear';
        for(const sign of [-1,1]) kit.quad(p(5.95,.11,104.96),p(5.95,2.19,104.96),
          p(5.95,2.19,104.99),p(5.95,.11,105.32),v3(sign*f.n[1],0,-sign*f.n[0]));
      }
    }};
}

// The three rows on 701 stand on brackets above a level roof.
function solarRacks(kit:MeshKit,h:House,detail:number) {
  const s=plan(h.outline!);
  for(const [u,v,count,top] of [[2.24,7.36,13,92.57],[1.56,13.07,7,92.48],[9.8,16.79,3,92.69]]){
    const point=(x:number,t:number,below=0)=>{
      const [a,b]=s.at(u+x,v+t*1.83);
      return v3(a,top-(top-91.51)*t-below,b);
    };
    const normal=v3(0,1,0);
    kit.material='lead';
    for (const t of [.09,.91]) kit.beam(point(.1,t,.05),point(count*1.16-.1,t,.05),.04,.04,normal);
    for(let i=0;i<count;i++){
      const a=i*1.16,b=a+1.14;
      kit.material='lead';
      const rim=(depth:number)=>[point(a,0,depth),point(b,0,depth),point(b,1,depth),point(a,1,depth)];
      kit.loft(rim(.03),rim(0),[true,true]);
      if(i===0 || i===count-1 || (!detail && i%2===0)){
        for(const t of [.09,.91]){
          const p=point((a+b)/2,t,.04);
          kit.beam(p,v3(p.x,91.3,p.z),.045,.045,v3(1,0,0));
        }
      }
      kit.material='glass';
      kit.quad(point(a+.028,.016,-.012),point(b-.028,.016,-.012),
        point(b-.028,.984,-.012),point(a+.028,.984,-.012),normal);
    }
  }
}

function carPark(h:House):Front {
  const y=h.floor;
  const glass=(u:number,a:number,low:number,high:number,n=1)=>
    w(u,a,low-y,high-y,{grid:[n,1],lowSill:true});
  return {floors:[91.31-y],look:{...yardLook,wall:'limeAsh',frame:'iron',band:'iron',wide:.045,parapet:false},
    rows:{0:[[glass(1.05,.67,88.19,88.98),glass(3.92,1.51,88.19,88.98),
      d(8.55,.76,90.01-y,{glazed:true,colour:'iron',recess:.16,y0:87.51-y,raisedEntry:true}),
      glass(12.99,.78,87.75,90.02),glass(14.55,.58,87.75,90.02,2)]],
      1:[[glass(4.85,1.66,88.09,90.19,2),glass(8.26,1.08,88.73,90.26,2),
        glass(11.57,1.65,88.8,90.26,2),glass(15.75,1.8,88.95,90.26,2)]],
      2:[[]],3:[[]],4:[[]],5:[[]],6:[[]],
      7:[[d(7.87,.6,90.28-y,{colour:'dark',recess:.28,y0:88.06-y,raisedEntry:true}),
        glass(9.43,.75,88.16,89.92),glass(11.98,1.04,87.98,90.28)]]},
    draw:({kit,side,detail})=>{
      const f=side(0),west=side(1),east=side(7);
      solarRacks(kit,h,detail);
      for(let k=0;k<h.outline!.length;k++){
        const wall=side(k);
        kit.material='limeAsh';
        wall.slab(0,wall.l,91.30,91.54,-.15,0);
        kit.material='lead';
        wall.slab(0,wall.l,91.54,91.58,-.16,.018);
      }
      kit.material='slate';
      for(const [wall,x0,x1,a,b,c,d,lo,hi] of [
        [f,10.18,f.l,12.21,13.77,13.97,15.13,87.75,90.02],
        [west,0,6.96,3.19,6.51,6.51,6.51,88.09,90.19],
      ] as const){
        wall.block(x0,x1,87.24,lo,0,.012);
        wall.block(x0,x1,hi,91.55,0,.012);
        wall.block(x0,a,lo,hi,0,.012);
        if(c>b) wall.block(b,c,lo,hi,0,.012);
        wall.block(d,x1,lo,hi,0,.012);
      }
      // Unequal lights at the car park and the east corner, seen from 175° and 202°.
      kit.material='iron';
      f.slab(3.14,3.19,88.19,88.98,-.15,-.045);
      east.slab(11.74,11.8,87.98,90.28,-.15,-.045);
      f.panel(7.79,9.31,87.51,90.01,-.095);
      kit.material='glass';
      f.panel(7.87,8.34,87.65,89.93,-.083);
      f.panel(8.4,9.23,87.65,89.93,-.083);
      const corner=(a:number,b:number):[number,number][]=>
        [f.point(12.18,a),f.point(f.l+b,a),west.point(6.94,b)].map(([x,z])=>[x,z]);
      const inner=corner(0,0),outer=corner(1.12,.8);
      kit.material='white';
      f.block(7.11,10.45,90.99,91.2,0,1.12);
      strip(kit,inner,outer,90.99,91.2);
      kit.material='yellow';
      strip(kit,inner,outer,90.95,90.99);
      kit.material='plasterOrange';
      east.block(10.25,10.91,87.81,90.32,0,.09);
      kit.material='limeCrimson';
      f.block(7.11,10.45,90.95,90.99,0,1.12);
      east.block(8.62,10.24,89.96,90.31,0,.085);
      east.block(6.76,7.21,87.94,90.31,0,.09);
      // The east door is open over the walk, hinged on the red pier side.
      kit.material='dark';
      east.panel(7.27,8.47,88.06,90.28,-.12);
      kit.material='iron';
      for(const t of [0,1.05]) east.slab(7.28,7.34,88.09,90.25,t,t+.07);
      for(const y of [88.09,90.17]) east.slab(7.28,7.34,y,y+.08,.07,1.05);
      kit.material='glassClear';
      east.slab(7.30,7.325,88.17,90.17,.07,1.05);
      kit.material='white';
      west.block(6.81,6.94,h.foot,90.95,0,.8);
      west.block(8.03,19.01,90.45,90.58,0,.13);
      west.slab(8.03,19.01,90.45,90.58,3.34,3.47);
      for(const u of [8.03,18.88]) west.slab(u,u+.13,h.foot,90.45,3.34,3.47);
      for(const u of [8.03,13.47,18.88]) west.slab(u,u+.13,90.45,90.58,.13,3.34);
      kit.material='limeGrey';
      west.slab(8.05,18.98,90.58,90.63,.86,3.42);
    }};
}

function barredGable(h:House,look:Look):Look {
  const y=h.floor,o=h.outline!;
  const rows:Front['rows']=Object.fromEntries(o.map((_,k)=>[k,[[]]]));
  rows[0]=[[
      w(6.88,.63,96.23-y,97.24-y,{pane:'plain',lowSill:true}),
      w(9.73,.29,96.61-y,97.15-y,{pane:'plain'}),
      w(12.32,.56,96.33-y,97.18-y,{pane:'plain',lowSill:true}),
  ]];
  const front=dress(h,look,{floors:[h.lidar!.eaves-y],parts:true,rows,
    look:{...yardLook,wall:'limeGrey',frame:'ironWhite',wide:.035}});
  return {...front,wingFront:(face,_levels,_top,detail)=>{
    // Both wings start on wall 0. Only its longer stretch is under the gable.
    const m=face.at(0,0,0);
    if(Math.hypot(m.x-o[0][0],m.z-o[0][1])<4.95) return;
    const kit=face.kit,f=wallOf(kit,o,0);
    kit.material='ironWhite';
    for(const [x,r,lo,hi,n] of [[6.88,.63,96.23,97.24,8],[12.32,.56,96.33,97.18,7]]){
      for(let j=1;j<n;j++){
        const u=x-r+2*r*j/n;
        f.slab(u-.031,u+.031,lo,hi,-.042,.034);
      }
    }
    kit.material='lead';
    roundPost(kit,f.point(f.l-.16,.052),.058,95.82,97.68);
    const centre=plan(o).at(8.8,4.87);
    kit.material='slate';
    roundPost(kit,centre,.18,99.04,100.12);
    kit.material='dark';
    roundPost(kit,centre,.176,100.12,100.28);
    kit.material='slate';
    if(!detail) for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      roundPost(kit,[centre[0]+.16*Math.cos(a),centre[1]+.16*Math.sin(a)],.038,100.12,100.28);
    }
    roundPost(kit,centre,.20,100.28,100.33);
  }};
}

function laneFront(h:House,id:number):Front {
  const y=h.floor;
  const rows:Front['rows']=Object.fromEntries(h.outline!.map((_,k)=>[k,[[]]]));
  return {floors:[h.lidar!.eaves-y],rows,
    look:{...yardLook,wall:id===8367?'white':'limeGrey',frame:'ironWhite',wide:.035},
    draw:id!==8367?undefined:({kit,side})=>{
      // Street side of the low shed follows the rising boundary wall.
      const f=side(0);
      kit.material='rubbleGrey';
      const p=(u:number,t:number,v:number)=>{const [x,z]=f.point(u,v);return v3(x,t,z);};
      const a=p(0,100.63,.045),b=p(f.l,100.98,.045),c=p(f.l,100.98,-.12),d=p(0,100.63,-.12);
      f.block(0,f.l,h.foot,100.37,0,.045);
      kit.quad(p(0,100.37,.045),p(f.l,100.37,.045),b,a,v3(f.n[0],0,f.n[1]));
      kit.quad(d,c,p(f.l,100.37,-.12),p(0,100.37,-.12),v3(-f.n[0],0,-f.n[1]));
      kit.quad(p(0,100.37,.045),a,d,p(0,100.37,-.12),v3(-f.n[1],0,f.n[0]));
      kit.quad(p(f.l,100.37,.045),b,c,p(f.l,100.37,-.12),v3(f.n[1],0,-f.n[0]));
      kit.quad(a,b,c,d,v3(0,1,0));
    }};
}

// Nº 59, also reached from the gate at the bottom of the garden (#1455).
// The low shed has its own wall on the street. Only span the gaps at its ends.
function garden2888(kit:MeshKit,detail:number) {
  const face=(a:P,b:P)=>wallOf(kit,[a,b,[-1304,874]],0);
  const run=(f:Wall,l:number,r:number,foot:number,top:number,end:number,finish='rubbleGrey')=>{
    kit.material=finish;
    poly(kit,f,[[l,foot],[r,foot],[r,end-.08],[l,top-.08]],-.22,0);
    kit.material='limeSmoke';
    poly(kit,f,[[l,top-.08],[r,end-.08],[r,end],[l,top]],-.247,.018);
  };
  const lower=face([-1318.8,866.7],[-1313.5,874.7]);
  // A solid slab between two cross-sections. Its street end follows the
  // oblique outer edge of the paving, clear of the carriageway.
  type Edge = readonly [number,number,number,number,number,number];
  const ramp=(f:Wall,a:Edge,b:Edge)=>{
    const section=([l,v,y,r,w,t]:Edge)=>{
      const [x,z]=f.point(l,v),[xx,zz]=f.point(r,w);
      return [v3(x,y,z),v3(xx,t,zz),v3(xx,t-.78,zz),v3(x,y-.78,z)];
    };
    kit.material='limeGrey';
    kit.loft(section(a),section(b),[true,true]);
  };
  // The concrete sill climbs with the kerb, including the higher threshold
  // on the right. A level low edge would disappear into the pavement.
  const sill=(u:number)=>97.36+.095*u;
  ramp(lower,[.4,-.22,sill(.4),3.44,-.22,sill(3.44)],[.4,.568,sill(.4),3.44,.399,sill(3.44)]);
  ramp(lower,[.4,-.22,sill(.4),3.44,-.22,sill(3.44)],[1.42,-3,96.99,3.8,-3,97.355]);
  ramp(lower,[3.53,-.22,sill(3.53)+.14,4.44,-.22,sill(4.44)+.14],
    [3.53,.39,sill(3.53)+.14,4.44,.34,sill(4.44)+.14]);
  kit.material='limeGrey';
  for(let i=0;i<2;i++) lower.slab(3.53,4.44,97.05,97.72-i*.16,-.54-i*.32,-.22-i*.32);
  const slope=(l:number,r:number,step:number)=>{
    kit.material='ironGreen';
    const head=step?99.21:99.115,bar=head-.46;
    poly(kit,lower,[[l,sill(l)+step+.036],[r,sill(r)+step+.036],[r,bar],[l,bar]],-.07,-.016);
    for(const x of [l+.018,r-.018]) lower.slab(x-.017,x+.017,sill(x)+step+.019,head,-.079,-.006);
    for(const y of [bar,head-.034]) lower.slab(l,r,y,y+.034,-.078,-.007);
    const bars=detail?3:step?10:6;
    for(let i=1;i<bars;i++) {
      const u=l+(r-l)*i/bars;
      lower.slab(u-.009,u+.009,bar,head,-.056,-.036);
    }
    if(!step&&!detail) for(const rise of [.13,.23,.33]) lower.slab(l,r,bar+rise,bar+rise+.016,-.054,-.034);
  };
  run(lower,0,.4,96.62,99.18,99.18,'limeGrey');
  for(let i=0;i<4;i++) slope(.4+.76*i,.4+.76*(i+1),0);
  kit.material='ironGreen';
  lower.slab(3.44,3.53,97.16,99.23,-.125,0);
  slope(3.53,4.44,.14);
  run(lower,4.44,lower.l,97.13,99.54,100.63);
  const turn:P[]=[[-1308.9,880.2],[-1305.34,884.78],[-1303.68,885.75],[-1301.52,885.94],[-1298.85,885.7]];
  const heights=[100.98,101.74,102.13,102.4,102.89];
  for(let i=1;i<turn.length;i++) {
    const f=face(turn[i-1],turn[i]);
    run(f,-.016,f.l+.016,98.46,heights[i-1],heights[i]);
  }
  const up=face(turn[4],[-1297.39,885.7]);
  kit.material='limeGrey';
  up.slab(.24,1.22,101,102.035,-.44,.08);
  ramp(up,[.24,.08,102.035,1.22,.08,102.035],[.24,.79,101.89,1.22,.58,101.986]);
  for(let i=0;i<3;i++) up.slab(.24,1.22,100.8,101.865-i*.17,-.74-i*.3,-.44-i*.3);
  poly(kit,up,[[.24,100.8],[1.22,100.8],[1.22,101.405],[.24,101.32]],-1.64,-1.34);
  for(const u of [.12,1.34]) {
    kit.material='white';
    up.slab(u-.12,u+.12,100.8,103.21,-.24,.01);
    kit.material='limeSmoke';
    up.slab(u-.146,u+.146,103.21,103.26,-.266,.036);
    poly(kit,up,[[u-.146,103.26],[u+.146,103.26],[u+.082,103.32],[u-.082,103.32]],-.266,.036);
  }
  kit.material='ironGreen';
  up.slab(.24,1.22,102.07,102.73,-.148,-.1);
  for(const y of [102.75,103.135]) up.slab(.24,1.22,y,y+.032,-.147,-.093);
  for(let i=-4;i<=4;i++) {
    const u=.73+i*.111,t=103.19+.108*(1-i*i/16);
    kit.material='ironGreen';
    up.slab(u-.012,u+.012,102.7,t,-.132,-.108);
    if(!detail) {
      kit.material='gold';
      poly(kit,up,[[u-.032,t],[u+.032,t],[u,t+.086]],-.137,-.103);
    }
  }
  const brick=face([-1297.39,885.7],[-1296.56,885.54]);
  run(brick,0,brick.l+.025,100.88,103.12,103.22,'brick');
  // The next driveway and its green leaves belong to Augusto de Matos.
  const end=face([-1296.56,885.54],[-1294.88,881.9]);
  run(end,-.015,end.l,100.83,103.25,103.25);
  kit.material='ironGreen';
  rails(end,0,end.l-.095,103.25,104.17,-.104,detail,.11);
  end.slab(end.l-.095,end.l+.03,101.27,104.2,-.18,.042);
}

function bendHouse(h:House,look:Look):Look {
  const o=h.outline!,s=plan(o),split=on(s,o[3],o[4],'n',14.37);
  const length=Math.hypot(split[0]-o[3][0],split[1]-o[3][1]);
  const front:Front={parts:true,floors:[100.94-h.floor,2.42],
    look:{...yardLook,wall:'limeSand',frame:'ironWhite'},
    rows:{[-1]:[[],[]],0:[[]],1:[[
      w(1.11,.48,.89,2.15,{grid:[2,1]}),
      d(2.48,.46,2.35,{colour:'ironWhite',y0:.04,raisedEntry:true}),
      roll(4.44,.58,1.06,2.45,.48),roll(5.96,.38,1.15,2.45,.94),
    ]],2:[[w(.63,.39,.99,1.96,{pane:'shutter',colour:'doorGreen'}),w(2.91,.37,1.22,2.04,{pane:'shutter',colour:'doorGreen'})],[]],
    3:[[w(6.59,.36,2.27,2.91,{grid:[2,1]})],
      [roll(2.2,.53,.76,2.03,.96),d(4.32,.45,2.1,{colour:'door'}),
        roll(6.27,.45,.8,2.05,.94),roll(9.4,.62,.75,2.06,.53),
        d(11.57,.5,2.13,{colour:'ironWhite',glazed:true,grid:[3,5]}),roll(13.45,.52,.78,2.04,.93)]],
    4:[[],[]],5:[[],[]],6:[[],[]],7:[[],[w(4.34,2.59,.65,2.01,{grid:[5,1]})]]},
    draw:({kit,side,y,detail})=>{
      if(Math.abs(y-97.59)>.1) return;
      garden2888(kit,detail);
      const f=side(3),g=side(2);
      kit.material='white';
      f.block(3.43,8.52,100.79,100.94,0,1.26);
      // Short transition to the garden slope past the second door.
      f.block(8.52,13.2,99.41,100.94,0,1.06);
      f.block(7.53,8.52,99.32,100.79,0,1.26);
      // Narrow descent beyond the lower window. The number of risers is inferred from the ground.
      for(let j=0;j<4;j++) f.slab(7.53,8.52,99.69,100.76-j*.18,1.26+j*.28,1.54+j*.28);
      kit.material='iron';
      const step=(v:number,t:number)=>{const [x,z]=f.point(7.51,v);return v3(x,t,z);};
      for(const z of [101.02,101.31,101.61,101.9]){
        f.slab(3.46,7.53,z,z+.034,1.18,1.22);
        f.block(3.46,3.5,z,z+.034,0,1.22);
        kit.beam(step(1.2,z+.017),step(2.36,z-.703),.034,.034,v3(f.n[1],0,-f.n[0]));
      }
      for(const x of [3.46,4.49,5.51,6.53,7.49]) f.slab(x,x+.04,100.94,101.94,1.18,1.22);
      for(const [v,t] of [[1.78,100.58],[2.36,100.22]]) f.slab(7.49,7.55,t-.02,t+1,v-.02,v+.02);
      // Continue the west gable on the line of wall 2 across the lean-to.
      kit.material='white';
      g.block(-2.87,-1.89,101.43,102.7,0,.065);
      kit.material='ironWhite';
      g.block(-2.82,-1.94,101.47,102.61,.065,.09);
      kit.material='limeSmoke';
      for(let t=101.55;t<102.6;t+=.1) g.slab(-2.81,-1.95,t,t+.012,.09,.095);
      kit.material='doorGreen';
      g.block(1.52,2.04,103.92,104.66,0,.055);
      kit.material='glass';
      g.block(1.59,1.97,103.99,104.6,.055,.064);
    }};
  const dressed=dress(h,look,front);
  return {...dressed,holes:(wall,i,l)=>{
    if(wall.edge!==3) return dressed.holes(wall,i,l);
    // Both halves of the long wall have a different roof and the same raised entrance level.
    const mid=wall.f.at(0,0,0);
    const offset=Math.hypot(mid.x-o[3][0],mid.z-o[3][1])>length?length:0;
    return dressed.holes(wall,i,l).map(q=>({...q,u:q.u-offset})).filter(q=>Math.abs(q.u)+q.half<l/2);
  }};
}

function collectorHall(h:House):Front {
  const y=h.floor,s=plan(h.outline!);
  return {parts:'front',floors:[110.1-y],look:{...yardLook,wall:'limeCream',frame:'blueSteel'},
    // The entire end of the rear wing is a party wall with 1923.
    rows:{6:[[]],7:[[]],11:[[]],12:[[]],0:[[d(10.1,2.3,109.48-y,{glazed:true,colour:'frameNavy',grid:[4,1],recess:.14}),
      w(16.05,2.12,107.76-y,109.43-y,{grid:[4,4]}),w(21.6,1.3,107.76-y,109.43-y,{grid:[4,4]})]]},
    draw:({kit,side,detail})=>{
      const f=side(0);
      kit.material='white';
      f.block(7.46,12.76,109.53,109.7,0,1.2);
      f.block(7.55,12.65,106.68,y,0,1.22);
      kit.material='frameNavy';
      f.slab(7.89,12.31,108.98,109.04,-.12,-.077);
      if(!detail) {
        kit.material='ironWhite';
        for(let i=0;i<=10;i++) f.slab(8.99+i*.22,9.01+i*.22,107.27,109,-.06,-.035);
        for(const z of [107.27,108.96]) f.slab(8.985,11.02,z,z+.034,-.066,-.03);
      }
      kit.material='iron';
      f.block(0,f.l,110,110.12,0,.14);
      kit.material='ironWhite';
      const end=(u:number)=>Array.from({length:16},(_,i)=>{
        const a=i*Math.PI/8,[x,z]=s.at(u,4.13+.34*Math.cos(a));
        return v3(x,112.224+.34*Math.sin(a),z);
      });
      kit.loft(end(.96),end(2.84),[true,true]);
    }};
}

function tiledGable(h:House):Front {
  const width=plan(h.outline!,4).l;
  const wingRow=Array.from({length:3},(_,j)=>w((j+.5)*width/3,.49,.91,2.13,{pane:'plain'}));
  return {parts:'front',floors:[104.71-h.floor,2.12,1.96],
    look:{...yardLook,wall:'azulejoUmber',frame:'ironWhite'},
    rows:{0:[[],[],[]],6:[[],[],[]],7:[[d(6.78,1.37,104.53-h.floor,{colour:'door',entryLeaf:'tilting'})],
      [w(.93,.31,.41,1.8,{grid:[3,6]}),roll(2.48,.57,.79,1.79,.24),
        d(4.44,.52,1.92,{glazed:true,grille:'bars',colour:'ironWhite'}),roll(6.83,.64,.79,1.79,.41)],
      [roll(2.1,.87,.04,1.81,.2,{lowSill:true}),roll(6.85,.87,.04,1.81,.35,{lowSill:true})]],
      [-1]:[[],[],[]],4:[wingRow,wingRow],5:[[],[],[]]},
    draw:({kit,side,detail})=>{
      const f=side(7),g=side(0);
      kit.material='white';
      const tip=(u:number,t:number)=>{const [x,z]=g.point(u,.018);return v3(x,t,z);};
      kit.tri(tip(0,108.76),tip(g.l,108.76),tip(6.46,111.51),v3(g.n[0],0,g.n[1]));
      // Short return underneath the tiled lean-to, too narrow for a generated bay.
      const wing=side(5);
      wing.block(.08,wing.l-.08,102.54,104.52,0,.048);
      kit.material='ironWhite';
      for(let x=.12;x<wing.l-.14;x+=.12) wing.block(x,x+.03,102.56,104.5,.048,.069);
      // Only the short return over the gate has an open, lower gallery.
      const rear=wallOf(kit,h.lidar!.parts![1].ring,2), flank=wallOf(kit,h.lidar!.parts![2].ring,1);
      kit.material='white';
      wing.block(0,wing.l,106.27,106.41,0,.105);
      balusters(kit,wing,.02,wing.l-.025,106.41,detail,-.09,.075,.82,'white');
      roundPost(kit,wing.point(.11,-.085),.085,106.41,108.02);
      kit.material='glass';
      rear.panel(.045,rear.l-.045,106.44,107.99,.038);
      kit.material='ironWhite';
      for(const x of [0,rear.l/2-.024,rear.l-.05]) rear.block(x,x+.05,106.42,108.01,0,.064);
      kit.material='white';
      rear.slab(0,rear.l,107.83,107.97,0,.078);
      flank.slab(0,flank.l,107.83,108,-.065,.02);
      flank.slab(0,flank.l,106.29,106.96,-.065,.02);
      kit.material='glassClear';
      flank.slab(.03,flank.l-.05,106.96,107.84,-.045,-.012);
      kit.material='white';
      for(const x of [0,flank.l-.06]) flank.slab(x,x+.06,106.96,107.85,-.06,.02);
      if(!detail) {
        kit.material='timber';
        for(let i=1;i<17;i++) f.slab(5.41+i*.161-.01,5.41+i*.161+.01,102.71,104.47,-.09,-.058);
      }
      kit.material='white';
      for(const face of [f,g]){
        for(const x of [0,face.l-.23]) face.block(x,x+.23,102.36,108.75,0,.03);
        face.block(0,face.l,104.56,104.7,0,.045);
        face.block(0,face.l,108.68,108.78,0,.07);
      }
      f.block(.02,f.l-.02,106.69,106.83,0,.95);
      f.block(3.64,5.19,104.53,104.7,0,1.33);
      for(let i=0;i<12;i++){
        const x=3.64-i*.28,t=104.71-(i+1)*.177;
        f.slab(x-.28,x,t-.18,t,.18,1.33);
      }
      kit.material='ironWhite';
      for(const x of [.09,f.l/2-.035,f.l-.16]) f.slab(x,x+.07,106.83,107.81,.855,.925);
      for(const y of [106.9,107.76]){
        f.slab(.09,f.l-.09,y,y+.05,.86,.92);
        for(const x of [.09,f.l-.15]) f.block(x,x+.06,y,y+.05,0,.92);
      }
      if(detail===0) for(let x=.1;x<f.l-.08;x+=.13) f.slab(x,x+.024,106.93,107.76,.876,.9);
      kit.material='iron';
      for(let i=0;i<=12;i++){
        const x=3.64-i*.28,t=104.71-i*.177;
        f.slab(x-.02,x+.02,t-.05,t+.89,1.25,1.29);
      }
      const at=(u:number,t:number)=>{const [x,z]=f.point(u,1.27);return v3(x,t,z);};
      kit.beam(at(.28,103.476),at(3.64,105.6),.055,.055,v3(0,1,0));
      f.slab(3.64,5.19,105.55,105.6,1.24,1.3);
      f.slab(5.13,5.19,104.7,105.58,1.24,1.3);
      kit.material='limeSmoke';
      g.block(6.13,6.86,102.36,104.65,0,.38);
      kit.material='brickRed';
      g.block(6.13,6.86,104.65,111.57,0,.38);
      kit.material='limeGrey';
      g.slab(6.05,6.94,111.57,111.98,-.08,.46);
      kit.material='iron';
      g.slab(6.01,6.98,111.98,112.08,-.12,.50);
    }};
}

function isWorkshop(h:House) {
  const o=h.outline;
  if(h.seed!==1869703361 || h.front || o?.length!==8 || Math.abs(h.floor-103.03)>=1.5) return false;
  const near=(i:number,x:number,z:number)=>Math.hypot(o[i][0]-x,o[i][1]-z)<.3;
  // Snapshots from before the survey still have the road-side pair of corners.
  return (near(0,-1298.6,997.4) && near(1,-1308.2,968.7)) ||
    (near(0,-1299.3,997.7) && near(1,-1309.3,969.1));
}
function workshopHouse(h:House):House {
  // The roof was fitted in the original coordinates. Keep it fixed in world space.
  const s=plan([[-1298.6,997.4],[-1308.2,968.7],h.outline![2]]);
  return {...h,floors:1,open:[0],lidar:whole(105.19,107.2,[s.pitch(105.254,.1382,-.00225,h.outline![0])],{finish:'limeSmoke'})};
}
function workshop(h:House):Front {
  const width=plan(h.outline!).l/10;
  const gates=Array.from({length:10},(_,i)=>d(width*(i+.5),1.14,104.96-h.floor,{
    colour:i===2?'ochre':'terracottaBrown',entryLeaf:'tilting',recess:i===3?1.55:.24,
    y0:102.86-h.floor,raisedEntry:true,...(i===3 && {colour:'dark'})}));
  const rows:Front['rows']=Object.fromEntries(h.outline!.map((_,k)=>[k,[k===0?gates:[]]]));
  return {floors:[105.19-h.floor],rows,look:{wall:'limePeach',paintSides:true,band:'limePeach',wide:.05,
    seenDoors:undefined,fixedReturnEntries:true},draw:({kit,side,detail})=>{
    const f=side(0);
    kit.material='limeGrey';
    f.block(0,f.l,105.06,105.19,0,.19);
    for(const u of [.2,width*5,f.l-.2]) f.block(u-.055,u+.055,102.64,105.08,0,.14);
    if(detail) return;
    for (const [j,g] of gates.entries()) if (j!==3) {
      kit.material='dark';
      f.panel(g.u-1.11,g.u+1.11,104.81,104.92,-.19);
      for(const u of [g.u-.38,g.u+.38]) {
        kit.material='door';
        f.block(u-.018,u+.018,102.87,104.92,-.22,-.17);
      }
    }
    for (const [a,c,mat] of [[width*2,width*3,'white'],[width*3,width*5,'iron']] as const) {
      kit.material=mat;
      f.block(a,c,104.98,105.055,0,.46);
      for(const u of [a+.05,c-.05]) f.block(u-.025,u+.025,104.68,105,0,.4);
    }
  }};
}

function match(h:House) {
  const b=blocks.get(h.seed) ?? staggered.get(h.seed),o=h.outline;
  if (!o || !b || h.front || o.length!==b.count) return;
  // 1538 is indexed by the upper street, 1.40 m above the garage datum.
  if (Math.abs(h.floor-b.floor)>1.5 && !(b.id===1538 && Math.abs(h.floor-103.85)<.7)) return;
  const near=(p:P,q:P)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.3;
  if (near(o[0],b.start) && near(o[1],b.end)) return b;
}

export function balbino576House(h:House):House {
  const yard=yardId(h);
  if(yard) return yardHouse(h,yard);
  if(isWorkshop(h)) return workshopHouse(h);
  const b=match(h),o=h.outline;
  if (!b || !o) return h;
  // The common corner with 1538 moved by 0.1 m. Keep the 1594 survey axes for both pitches and stacks.
  const s=plan(b.id===1594 ? [b.start,b.end,o[2]] : o,b.rear), offset=h.floor-b.floor;
  const land=h.land?.map(v=>typeof v==='number'?v+offset:v.map(y=>y+offset)) as House['land'];
  const lidar=whole(b.eaves,b.ridge,b.pitches.map(p=>s.pitch(...p,o[0])),{finish:'slate',
    caps:b.stacks.map(u=>flue(s,u,7.2,b.stackTop,.42,.33))});
  return {...h,floor:b.floor,land,lidar,floors:5,open:[b.entry,b.rear]};
}

function rowOfGates(b:Block,length:number) {
  const bay=length/6;
  return b.gates.map((height,i)=>{
    const u=(i+.5)*bay,y0=height-b.floor;
    const pedestrian=b.id===1456 && i===3;
    if (b.id===1503 && (i===0 || i===5)) return w(u,1.43,y0+.11,3.22,{pane:'plain',grid:[3,2],lowSill:true});
    if (pedestrian || b.id===1503 && (i===2 || i===3))
      return d(u,pedestrian?1.09:.89,b.first-b.floor-.36,{y0,raisedEntry:true,glazed:true,grille:pedestrian?'bars':undefined});
    return d(u,bay*.403,b.first-b.floor-.29,{y0,raisedEntry:true,colour:'ironWhite',entryLeaf:'tilting',recess:.11});
  });
}

// The broad openings contain two doors at the back. The aluminium frames
// of the enclosed balconies are in a second plane behind the guard.
function gallery(kit:MeshKit,f:Wall,a:number,b:number,y:number,high:number,closed:boolean,detail:number,frame:string) {
  const m=(a+b)/2,span=b-a;
  kit.material='white';
  f.block(a-.08,b+.08,y-.16,y+.065,0,.24);
  kit.material='iron';
  f.slab(a,b,y+.97,y+1.025,.11,.17);
  for (const x of [a,b]) f.slab(x-.02,x+.02,y+.98,y+1.02,0,.16);
  const bars=Math.ceil(span/(detail?.46:.145));
  for (let i=0;i<=bars;i++) {
    const x=a+span*i/bars;
    f.slab(x-.015,x+.015,y+.06,y+.98,.12,.15);
  }
  if (!detail) {
    kit.material='limeGrey';
    f.panel(a,b,y+.08,high,-1.07);
    for(const x of [m-span*.25,m+span*.25]) {
      const r=Math.min(.74,span*.2);
      kit.material='glass';
      f.panel(x-r,x+r,y+.08,y+2.17,-1.04);
      kit.material='ironWhite';
      for(const u of [x-r,x,x+r]) f.block(u-.033,u+.033,y+.08,y+2.2,-1.04,-.99);
      f.block(x-r,x+r,y+1.84,y+2.21,-1.04,-.98);
    }
  }
  if (closed) {
    kit.material='glassFrost';
    f.panel(a,b,y+.07,high,.018);
    kit.material=frame;
    for(let i=0;i<=6;i++){
      const u=a+i*span/6;
      f.block(u-.026,u+.026,y+.07,high,.02,.065);
    }
    for(const t of [y+.09,y+.94,high-.42,high-.05]) f.block(a,b,t,t+.05,.02,.065);
  }
}

function stairs(kit:MeshKit,f:Wall,b:Block) {
  const c=b.mid,top=b.first+.065,n=Math.round((top-b.landing)/.17);
  kit.material='stoneOld';
  f.block(c-1.42,c+1.42,b.landing-.42,top,0,.93);
  for (let i=1;i<=n;i++) {
    const y=top-i*(top-b.landing)/n,t=.93+(i-1)*.285;
    kit.material='stone';
    f.slab(c-1.42,c+1.42,b.landing-.5,y,t,t+.285);
    kit.material='iron';
    for (const x of [c-1.34,c+1.34]) {
      f.slab(x-.024,x+.024,y,y+.95,t+.24,t+.285);
    }
  }
  kit.material='iron';
  for(const x of [c-1.34,c+1.34]) {
    const [a,z]=f.point(x,.93),[u,v]=f.point(x,.93+n*.285);
    kit.beam(v3(a,top+.925,z),v3(u,b.landing+.925,v),.055,.055,v3(f.n[1],0,-f.n[0]),[true,true]);
    f.block(x-.027,x+.027,top+.9,top+.95,0,.93);
    f.slab(x-.024,x+.024,top,top+.91,.87,.92);
  }
}

function blockFront(b:Block,o:P[]):Front {
  const length=(i:number)=>Math.hypot(o[i][0]-o[(i+1)%o.length][0],o[i][1]-o[(i+1)%o.length][1]);
  const l=length(b.rear),r=length(b.entry),m=b.mid,storey=(b.eaves-b.first)/4;
  const floors=[b.first-b.floor,...Array(4).fill(storey)];
  const rows:Record<number,Hole[][]>=Object.fromEntries(o.map((_,k)=>[k,floors.map(()=>[])]));
  const rear=rows[b.rear],front=rows[b.entry],back=b.id===1534?9.8:l/2;
  const doorAxes=[back-6.57,back+6.57],windows=[back-4,back-2.1,back+2.1,back+4];
  rear[0]=rowOfGates(b,l);
  const bays=[[Math.max(1.84,m-7.15),m-1.26],[m+1.26,Math.min(r-1.84,m+7.15)]];
  const wings=[bays[0][0]/2,(r+bays[1][1])/2];
  const openCorner=(i:number,j:number)=>b.id===1647 && j===1 && i===2;
  const span=(i:number,j:number)=>[bays[j][0],openCorner(i,j)?r-.18:bays[j][1]];
  for(const [a,c] of bays) for (const x of [a+(c-a)*.25,a+(c-a)*.75])
    front[0].push(w(x,.77,floors[0]-.89,floors[0]-.44,{grid:[3,1]}));
  for(let i=0;i<4;i++) {
    rear[i+1]=[...doorAxes.map(x=>roll(x,.68,.06,2.24,.15,{surveyedEntry:true})),
      ...windows.map((x,j)=>roll(x,.52,.86,2.23,[.18,.5,.13,.32][(j+i)%4]))].sort((a,c)=>a.u-c.u);
    const row=front[i+1];
    if(!i) row.push(d(m,.95,2.33,{y0:.065,glazed:true,recess:.58}));
    for(let j=0;j<2;j++) {
      const [a,c]=span(i,j);
      row.push(w((a+c)/2,(c-a)/2,.08,storey-.24,{pane:'bare',recess:1.12,surveyedEntry:true}));
      if(!openCorner(i,j)) row.push(w(wings[j],.52,.83,1.88,{grid:[2,1]}));
    }
    row.sort((a,c)=>a.u-c.u);
    if(b.id===1456 || b.id===1503) {
      const k=b.id===1456?3:4;
      rows[k][i+1]=[w(length(k)*.48,.57,1.78,2.19,{grid:[2,1]})];
      if(i===3 && b.id===1503) rows[k][i+1].unshift(w(1.4,.62,1.79,2.18));
    }
  }
  const section:[number,number,string]=[bays[0][0]/r,bays[1][1]/r,b.finish];
  const sideBase:NonNullable<Look['sideBase']>={
    // On a return, draw the plinth separately so wallSection colours the upper storeys.
    [b.entry]:{ground:'',rows:[],low:b.entry===0?undefined:'white',wall:'white',wallSection:section},
    [b.rear]:{ground:'',rows:[],wall:b.id===1503?'limeButter':b.finish},
  };
  if(b.id===1503 || b.id===1456) sideBase[b.id===1503?4:3]={ground:'',rows:[],wall:b.finish};
  return {floors,rows,follow:true,look:{wall:b.entry===0?'white':b.id===1503?'limeButter':b.finish,
    wallSection:b.entry===0?section:undefined,sideBase,
    paintSides:true,band:'white',frame:'ironWhite',wide:.065,fixedReturnEntries:true,seenDoors:undefined},
    draw:({kit,side,levels,detail})=>{
      const f=side(b.entry),g=side(b.rear);
      stairs(kit,f,b);
      kit.material='white';
      if(b.id===1456 || b.id===1503) {
        const end=side(b.id===1456?3:4),x=end.l*.48;
        for(const y of levels.slice(1)) {
          end.block(x-.74,x+.74,y,y+1.7,0,.045);
          end.block(x-.74,x+.74,y+2.27,y+storey,0,.045);
          for(const u of [x-.74,x+.64]) end.block(u,u+.1,y+1.7,y+2.27,0,.045);
        }
      }
      for(const wall of [f,g]) wall.block(0,wall.l,b.eaves-.13,b.eaves+.05,0,.24);
      // Read the final bays: the stepped row replaces a garage with a barred window.
      for(const gate of rows[b.rear][0]) if(gate.entryLeaf==='tilting' && !detail) {
        if (b.id===1440 && gate.colour!=='ironWhite') continue;
        const a=gate.u-gate.half+.11,c=gate.u+gate.half-.11,y=b.floor+gate.y1;
        kit.material='dark';
        g.panel(a,c,y-.38,y-.11,-.065);
        kit.material='ironWhite';
        for(let x=a+.1;x<c;x+=.13)g.block(x-.015,x+.015,y-.38,y-.11,-.064,-.037);
      }
      for(let i=0;i<4;i++) {
        const y=levels[i+1];
        kit.material='white';
        if(b.id!==1594) for(const x of windows) {
          g.block(x-.65,x+.65,y,y+.79,0,.035);
          g.block(x-.65,x+.65,y+2.3,y+storey,0,.035);
          for(const u of [x-.65,x+.59]) g.block(u,u+.06,y+.79,y+2.3,0,.035);
        }
        for(const x of doorAxes) {
          g.block(x-1.01,x+1.01,y-.16,y+.04,0,1.08);
          g.slab(x-1.01,x+1.01,y+.04,y+.99,.96,1.08);
          for(const u of [x-1.01,x+.9]) g.block(u,u+.11,y+.04,y+.99,0,.96);
        }
        for(let j=0;j<2;j++) {
          const [a,c]=span(i,j);
          gallery(kit,f,a,c,y,y+storey-.24,b.enclosed[j].includes(i),detail,b.id===1594?'door':'ironWhite');
          if(openCorner(i,j)) continue;
          const left=j?c+.06:.05,right=j?r-.05:a-.06;
          const x=wings[j];
          kit.material='white';
          f.block(left,right,y,y+.76,0,.26);
          f.block(left,right,y+1.95,y+2.03,0,.26);
          f.block(left,right,y+2.39,y+storey,0,.26);
          f.block(left,x-.59,y+.76,y+1.95,0,.26);
          f.block(x+.59,right,y+.76,y+1.95,0,.26);
          kit.material='glass';
          f.block(left,right,y+2.03,y+2.39,0,.23);
          kit.material='ironWhite';
          for(let t=0;t<=4;t++){
            const x=left+(right-left)*t/4;
            f.block(x-.025,x+.025,y+2.03,y+2.39,.23,.26);
          }
        }
      }
    }};
}

export function balbino576(input:House,look:Look):Look {
  // facadeMaterials can ask for the finishes on a raw plot, before surveyedPlot runs.
  const yard=yardId(input),h=yard && !input.lidar ? yardHouse(input,yard) : input;
  if(yard===701) return dress(h,look,carPark(h));
  if(yard===6028 || yard===7218){
    const white=yard===6028;
    return dress(h,look,{floors:[h.lidar!.eaves-h.floor],rows:white?{1:[[]],2:[[]],3:[[]]}:{0:[[]],1:[[]],3:[[]]},
      look:{...yardLook,wall:white?'white':'limeDark',frame:'ironWhite'},
      draw:({kit,side})=>{
        const f=side(white?2:0);
        kit.material='limeDark';
        f.block(0,f.l,h.foot,white?98.97:97.74,0,.035);
        kit.material='terracotta';
        f.block(white?0:.12,white?1.3:f.l,97.50,97.75,0,.05);
      }});
  }
  if(yard===4184) return barredGable(h,look);
  if(yard===5043 || yard===8367) return dress(h,look,laneFront(h,yard));
  if(yard===2888) return bendHouse(h,look);
  if(yard===767) return dress(h,look,collectorHall(h));
  if(yard===3568) return dress(h,look,tiledGable(h));
  if(yard===5749) return {...look,holes:(s,i,l)=>look.holes(s,i,l).map(o=>!i && s.edge===0 && o.pane==='door'
    ? {...o,y0:105.29-h.floor,raisedEntry:true,surveyedEntry:true}:o)};
  if(h.seed===315656227 && !h.front && h.outline?.length===6 &&
     Math.hypot(h.outline[0][0]+1336.1,h.outline[0][1]-1009.9)<.3 &&
     Math.hypot(h.outline[1][0]+1340.2,h.outline[1][1]-1012.7)<.3 && Math.abs(h.floor-104.11)<.5)
    return {...look,holes:(s,i,l)=>look.holes(s,i,l).map(o=>!i && s.edge===0 && o.pane==='shop'
      ? {...o,y0:104.21-h.floor,raisedEntry:true}:o)};
  if(yard===7600) return dress(h,look,utility(h));
  if(yard===6008) return dress(h,look,pavilion(h));
  // Neither garden front can be seen. Preserve the provisional openings,
  // keeping both panes clear of the roof break and both jambs above ground.
  if(yard===6208) return {...look,holes:(s,i,l)=>{
    const row=look.holes(s,i,l);
    if(i || s.edge!==0) return row;
    return row.map(o=>o.pane==='shop'?{...o,u:o.u+1.85}:o);
  }};
  if(h.seed===1200258680 && !h.front && h.outline?.length===6 &&
     Math.hypot(h.outline[0][0]+1347.5,h.outline[0][1]-1006.7)<.3 &&
     Math.hypot(h.outline[1][0]+1337.9,h.outline[1][1]-1000.8)<.3 && Math.abs(h.floor-103.7)<.5)
    return {...look,holes:(s,i,l)=>look.holes(s,i,l).map(o=>!i && s.edge===0 && o.pane==='door'
      ? {...o,y0:103.77-h.floor,raisedEntry:true,surveyedEntry:true}:o)};
  if(isWorkshop(h)) return dress(h,look,workshop(h));
  const b=match(h);
  if(b && h.outline && staggered.has(h.seed)) return dress(h,look,staggeredFront(b,h.outline));
  return b && h.outline?dress(h,look,blockFront(b,h.outline)):look;
}
