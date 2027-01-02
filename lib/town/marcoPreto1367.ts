import { Vector3 } from 'three';
import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { plan } from './surveyKit.ts';
import { flue, whole } from './azevedo601.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';

// Travessa do Marco Preto, 2026. See dossiers/today/marco-preto-vasconcelos-1367.
// Coordinates follow the retained plot wall, including where the lower street is a return.
type Survey = {
  outline:P[]; base:number; floors:number[];
  roof:(s:ReturnType<typeof plan>)=>NonNullable<House['lidar']>;
  facade:()=>Omit<Front,'floors'>;
};
const white:Partial<Look>={wall:'white',band:'white',frame:'ironWhite',wide:.065,
  paintSides:true,lowerStoreys:0,seenDoors:undefined,fixedReturnEntries:true,deep:.12};
const shutter=(x:number,drop:number)=>w(x,.48,.75,1.94,{grid:[2,1],rollerDrop:drop});

function corner():Omit<Front,'floors'> {
  // The door uphill starts 45 cm above the middle floor. Keep the top windows
  // at their original heights when moving the break between the two rows.
  const window=(x:number,drop:number,top=false,head=1.94)=>
    w(x,.48,top ? .45 : .75,head-(top ? .3 : 0),{grid:[2,3],rollerDrop:drop});
  return {look:{...white,measuredStoreys:true},rows:{
    0:[[],[shutter(1.91,.4),d(5.24,.49,2.4,{colour:'doorGreen',y0:.45,raisedEntry:true})],
      [window(1.91,.42,true),window(5.24,.41,true,1.81)]],
    1:[[],[],[]],
    2:[[window(1.69,.75),d(4.99,.53,2.09,{colour:'doorGreen',glazed:true})],
      [window(1.69,.84),window(4.99,.22)],[window(1.69,.11,true),window(4.99,.1,true)]],
    3:[[],[window(1.08,.54)],[window(1.08,.96,true)]],
  },draw:({kit,side,levels,detail})=>{
    const f=side(3);
    kit.material='stoneOld';
    f.slab(f.l-.17,f.l-.07,86.84,93.01,.028,.13);
    const laneWall=side(0);
    laneWall.block(4.65,5.83,87.7,levels[1]+.44,0,.34);
    const street=side(2);
    const y=levels[0];
    kit.material='white';
    for(const [level,height] of [[0,1.94],[1,1.94],[2,1.64]]){
      const head=levels[level]+height;
      street.block(1.14,2.24,head,head+.095,0,.125);
      if(level){
        street.block(4.44,5.54,head,head+.095,0,.125);
        f.block(.53,1.63,head,head+.095,0,.125);
      }
    }
    // A solid foot, the three narrow iron bars over the glass, then a two-light transom.
    kit.material='doorGreen';
    street.block(4.54,5.44,y+.42,y+.84,-.095,-.065);
    street.block(4.53,5.45,y+1.79,y+1.85,-.095,-.065);
    street.block(4.965,5.015,y+1.85,y+1.97,-.095,-.065);
    street.block(4.73,4.78,y+.84,y+1.79,-.095,-.065);
    if(!detail)for(const x of [4.67,4.99,5.31]) street.block(x-.014,x+.014,y+.83,y+1.8,-.095,-.042);
  }};
}

// One storey visible on the high side. Both rear bays of 7139 fall wholly
// behind the party wall of 4498, including their frames.
function lane(upper:boolean):Omit<Front,'floors'> {
  const door=d(upper?1.62:5.24,.48,upper?2.27:2.04,{y0:upper?.33:.17,raisedEntry:true});
  const win=w(upper?4.7:1.92,.49,.79,1.85);
  return {look:{lowerStoreys:0,wide:.06,fixedReturnEntries:true,seenDoors:undefined},rows:{
    0:[[],upper?[door,win]:[win,door]],1:[[],[]],
    2:[[],upper?[w(2.32,.46,.74,1.83)]:[]],3:[[],[]],
  },draw:({kit,side,levels})=>{
    kit.material='stoneOld';
    side(0).block(door.u-.55,door.u+.55,levels[1]-1.25,levels[1]+door.y0-.01,0,.32);
  }};
}
function wedge():Omit<Front,'floors'> {
  return {look:{lowerStoreys:0,seenDoors:undefined,fixedReturnEntries:true},rows:{
    0:[[d(2.33,.5,1.3,{y0:-.71,raisedEntry:true})],[w(2.33,.78,.34,1.26,{grid:[2,1]})]],
    1:[[],[1.84,5].map(x=>w(x,.62,.35,1.44))],
    2:[[],[]],3:[[],[]],
  },draw:({kit,side,levels})=>{
    kit.material='stoneOld';
    side(0).block(1.75,2.91,91.87,levels[0]-.72,0,.4);
  }};
}

function vasconcelos():Omit<Front,'floors'> {
  const opening=(x:number)=>w(x,.59,.9,2.29,{rollerDrop:.96,grid:[2,1]});
  const balcony=()=>[...[3.43,5.75].map(x=>w(x,.6,.07,2.32,{lowSill:true,grid:[2,3],rollerDrop:.08})),opening(8.02)];
  return {look:{...white,wall:'limeAsh',band:'limeSand',wide:.085},rows:{
    0:[[d(1.17,.54,2.55,{colour:'door',blind:true}),...[3.43,5.75,8.02].map(opening)],balcony(),balcony()],
    1:[[],[],[]],
    3:[[],[],[w(1.51,.9,.05,2.3,{pane:'loggia'})]],4:[[],[],[]],
  },draw:({kit,side,levels,detail})=>{
    const f=side(0),y=levels[0];
    kit.material='limeRose';
    f.block(0,.54,84.8,y+.69,0,.021);
    f.block(1.8,f.l,84.8,y+.69,0,.021);
    kit.material='stoneOld';
    f.block(.49,1.85,84.9,y-.015,0,.31);
    f.block(.48,1.86,84.9,y-.16,.31,.52);
    const back=side(2);
    back.block(1.29,2.43,88.36,89.95,0,.41);
    back.block(1.29,2.43,88.36,89.79,.41,.72);
    kit.material='door';
    f.block(.655,1.685,y+.02,y+2.07,-.09,-.052);
    for(let i=0;i<5;i++){
      const b=y+.31+i*.35;
      for(const x of [.93,1.58]) f.block(x,x+.03,b,b+.3,-.06,.004);
      for(const t of [b,b+.27]) f.block(.93,1.61,t,t+.03,-.06,.004);
    }
    kit.material='glass';
    f.panel(.69,1.65,y+2.08,y+2.42,-.07);
    kit.material='ironWhite';
    for(const t of [2.08,2.42]) f.block(.68,1.66,y+t-.012,y+t+.012,-.07,-.03);
    if(!detail){
      const normal=new Vector3(f.n[0],0,f.n[1]);
      const point=(u:number,v:number)=>{
        const [x,z]=f.point(u,-.045);
        return new Vector3(x,y+v,z);
      };
      for(let i=0;i<8;i++){
        const u=.69+i*.12;
        for(const v of [2.08,2.42]){
          const tip=point(u+.06,v);
          for(const x of [u,u+.12]) kit.beam(point(x,2.25),tip,.014,.014,normal);
        }
      }
    }
    for(const [i,level] of levels.slice(0,3).entries()){
      kit.material='white';
      for(const x of [3.43,5.75,8.02]){
        const toFloor=i>0 && x!==8.02;
        const head=level+(toFloor ? 2.32 : 2.29);
        f.block(x-.66,x+.66,head-.02,head+.11,0,.135);
        if(toFloor){
          f.block(x-.59,x+.59,level+.07,level+.73,-.094,-.054);
          f.block(x-.026,x+.026,level+.07,level+.73,-.054,-.031);
        } else f.block(x-.7,x+.7,level+.79,level+.9,0,.16);
      }
    }
    const a=levels[1]+.35,b=levels[2]+2.31;
    kit.material='limeSand';
    f.block(.69,1.65,a-.07,b+.07,0,.058);
    kit.material='glass';
    f.panel(.77,1.57,a,b,.065);
    kit.material='ironWhite';
    for(let i=0;i<=7;i++){
      const t=a+(b-a)*i/7;
      f.block(.75,1.59,t-.022,t+.022,.065,.092);
    }
    for(const x of [.75,1.59])f.block(x-.024,x+.024,a,b,.065,.092);
    for(const level of levels.slice(1,3)){
      const lo=2.23,hi=6.96;
      kit.material='stoneOld';
      f.block(lo,hi,level-.12,level+.05,0,.89);
      for(const x of [2.46,4.59,6.73]){
        f.block(x-.12,x+.12,level-.46,level-.12,0,.45);
        f.block(x-.14,x+.14,level-.32,level-.12,.45,.68);
        f.block(x-.16,x+.16,level-.2,level-.12,.68,.82);
      }
      kit.material='rust';
      for(const dz of [.12,.99])f.slab(lo,hi,level+dz,level+dz+.033,.81,.85);
      for(let j=0;j<=32;j++){
        const x=lo+(hi-lo)*j/32;
        f.slab(x-.013,x+.013,level+.05,level+1.01,.818,.842);
      }
      for(const x of [lo,hi]){
        for(const dz of [.12,.99])f.block(x-.016,x+.016,level+dz,level+dz+.033,0,.84);
        for(let j=1;j<=5;j++)f.slab(x-.013,x+.013,level+.05,level+1.01,j*.14-.013,j*.14+.013);
      }
    }
  }};
}

// Temporary offsets for the elevated pavement. Keep the measured pitches and ridge position.
const lowerLift=1.09, upperLift=1.02;
const surveys=new Map<number,Survey>([
  [1118676493,{outline:[[278.3,-360.5],[276.1,-364.6],[272,-355.5],[273.3,-354.6]],
    base:93.94,floors:[1.61,1.4],facade:wedge,
    roof:s=>whole(96.95,97.79,[s.pitch(96.936,.254,.018),s.pitch(97.035,.132,.346),
      s.pitch(98.9,-.281,-.383)],{finish:'tile'})}],
  [805846180,{outline:[[274.7,-340],[282.4,-335],[287.5,-340.4],[285.6,-343.6],[281.1,-346.8]],
    base:85.55,floors:[2.98,2.86,2.6],facade:vasconcelos,
    roof:s=>whole(93.99,96.06,[s.pitch(94.05,.588,-.014),s.pitch(98.046,-.55,-.001)],
      {finish:'tile',caps:[flue(s,1.36,5.48,96.75,.34,.54)]})}],
  [298582792,{outline:[[289.7,-333.6],[287.5,-340.4],[282.4,-335],[288.4,-331.8]],
    base:86.22,floors:[2.29,2.59,1.98],facade:corner,
    roof:s=>whole(93.08,94.08,[s.pitch(93.09,.39,-.061),s.pitch(94.71,-.362,.259),
      s.pitch(93.08,.24,.34)],{finish:'tile',caps:[flue(s,3.54,.8,94.24,.23,.22),flue(s,1.03,.59,94.38,.33,.32)]})}],
  [161868861,{outline:[[283.8,-348.2],[280.6,-354.6],[276.1,-350.9],[280.2,-345.9]],
    base:88.58+lowerLift,floors:[2.35,2.18],facade:()=>lane(false),
    roof:s=>whole(93.11+lowerLift,94.46+lowerLift,[s.pitch(93.059+lowerLift,.351,.019),s.pitch(95.869+lowerLift,-.391,-.01)],
      {finish:'tile',caps:[flue(s,6.37,1.63,94.65+lowerLift,.31,.3)]})}],
  [1780418030,{outline:[[280.6,-354.6],[278.3,-360.5],[273.3,-354.6],[276.1,-350.9]],
    base:88.6+upperLift,floors:[2.87,2.4],facade:()=>lane(true),
    roof:s=>whole(93.87+upperLift,95.16+upperLift,[s.pitch(93.91+upperLift,.319,-.014),s.pitch(96.154+upperLift,-.314,.099)],
      {finish:'tile',caps:[flue(s,2.91,1.09,97.16+upperLift,.41,.42)]})}],
]);

function match(h:House) {
  const b=surveys.get(h.seed),o=h.outline;
  if(!b || !o || h.front || o.length!==b.outline.length ||
    !o.every(([x,z],i)=>Math.hypot(x-b.outline[i][0],z-b.outline[i][1])<1.5)) return;
  return b;
}

// Keep the recorded front of 4068 from ticket 474. Replace just the two-plane
// approximation, and only while that same measurement is in use.
function original4068(h:House) {
  const m=h.front?.profile?.measured;
  return h.seed===2018134850 && h.front?.from===2026 && m && h.outline?.length===4 &&
    m.outline.length===4 && h.outline.every(([x,z],i)=>Math.hypot(x-m.outline[i][0],z-m.outline[i][1])<.08) &&
    !m.roof.caps && !m.roof.panels && m.roof.groups.length===1 &&
    m.roof.slopes.length===2 && m.roof.slopes[0].every((v,k)=>v===[-.22,.095,104.22][k]) &&
    m.roof.slopes[1].every((v,k)=>v===[.063,-.139,105.84][k]);
}

export function marcoPreto1367House(h:House):House {
  if(original4068(h) && h.outline && h.front?.profile?.measured){
    const s=plan(h.outline),p=h.front.profile,m=h.front.profile.measured;
    const roof={...m.roof,slopes:[s.pitch(104.074,.358,-.0022),s.pitch(107.712,-.52,.029),
      s.pitch(104.153,.337,-.174),s.pitch(106.566,-.248,.145)],groups:[[0,1],[2,3]],
      caps:[flue(s,6.21,2.36,106.11,.51,.36),flue(s,2.75,8.35,106.14,.49,.42)]};
    const floor=95.84,shift=h.floor-floor;
    const land=h.land?.map(v=>typeof v==='number'?v+shift:v.map(x=>x+shift));
    return {...h,floor,land,front:{...h.front,profile:{...p,measured:{...m,roof}}}};
  }
  const b=match(h);
  if(!b || !h.outline) return h;
  const shift=h.floor-b.base;
  const land=h.land?.map(v=>typeof v==='number'?v+shift:v.map(x=>x+shift));
  return {...h,land,floor:b.base,floors:b.floors.length,lidar:b.roof(plan(h.outline))};
}

export function marcoPreto1367(h:House,look:Look):Look {
  if(h.seed===2018134850 && h.front?.profile?.measured?.roof.caps?.length===2 &&
    h.front.profile.measured.roof.slopes[0]?.[2]===104.074){
    const {holes,front}=look;
    return {...look,lowerStoreys:1,second:s=>s.edge===3,
      opposite:()=>({offset:-2.7,look:{...look,land:undefined,floors:[2.7,...look.floors],
        holes:(s,i,l)=>i===0?[d(-1.553,.5,2.15,{y0:.05,raisedEntry:true,colour:'shutter'})]:
          holes(s,i-1,l).map(o=>i===1 && o.pane==='shop' ? w(o.u,o.half,1,2.15,{pane:'plain'}) : o)}}),
      holes:(s,i,l)=>holes(s,i,l).map(o=>{
        if(s.edge!==0 || i!==0) return o;
        return o.pane==='shop' ? {...o,y0:96.09-h.floor,y1:98.1-h.floor,raisedEntry:true,surveyedEntry:true}
          : {...o,y0:1.22,y1:2.41};
      }),
      front:(f,...args)=>{
        front?.(f,...args);
        f.kit.material='stoneOld';
        f.block(-4.64,-3.08,94.8,96.08,0,.44);
        f.block(-4.64,-3.84,94.8,95.93,.44,.74);
        if(h.outline){
          const wall=wallOf(f.kit,h.outline,3);
          // The last step meets the rising ground before the far jamb.
          for(let j=0;j<4;j++)wall.block(1.23,2.38,92.18,93.18-j*.15,j*.31,(j+1)*.31);
        }
      }};
  }
  const b=match(h);
  if(!b || !h.lidar?.compound) return look;
  const face=dress(h,look,{...b.facade(),floors:b.floors});
  if(h.seed!==805846180) return face;
  // The door on the lane is halfway up a storey on the lower street.
  return {...face,second:s=>s.edge===2,opposite:()=>({offset:89.96-h.floor,
    look:{...face,land:undefined,floors:[2.32,1.71],holes:(_,i)=>i===0?
      [d(0,.5,2.07,{raisedEntry:true})]:[w(0,.5,.24,1,{rollerDrop:.32})]}})};
}
