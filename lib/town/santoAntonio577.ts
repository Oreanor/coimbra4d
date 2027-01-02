import { facade, type Facade } from '../../src/world3d/landmarks/parts.ts';
import { box } from './canoFronts.ts';
import type { Ground, House } from './city.ts';
import type { Hole, Look } from './houses.ts';

// Rua de Santo António, Santa Clara. June 2026 street views, measurements
// in santo-antonio-577-2026.json. u runs to the viewer's right in metres.
type Land = Look['land'];
type Front = {
  wall: string; band?: string; base?: string; edge?: number;
  rows: Hole[][]; hood?: 'metal'|'cream'|'frame';
};
const windowAt = (u:number,half:number,extra:Partial<Hole>={}):Hole =>
  ({u,half,y0:.88,y1:2.08,pane:'casement',sill:true,...extra});
const door = (u:number,colour:string,extra:Partial<Hole>={}):Hole =>
  ({u,half:.48,y0:.025,y1:2.095,pane:'door',colour,raisedEntry:true,surveyedEntry:true,...extra});
const closed = {rollerDrop:1, rollerFinish:'ironWhite', rollerSlit:'limeGrey'};
const glazed = {glazed:true, grid:[3,4]} as const;
const rose:Front = {wall:'limeRose',base:'limeGrey',rows:[[
  windowAt(-2.04,.34,closed), door(-.86,'lead',{glazed:true,pairedLights:'small'}),
  windowAt(1.48,1.01,{grid:[2,1]}),
]]};
const garden:Front = {wall:'white',hood:'metal',rows:[[
  door(-.87,'ironWhite',glazed), windowAt(1.39,.7,closed),
]]};
const lattice:Front = {wall:'white',rows:[[
  windowAt(-1.57,.69,{grid:[3,3]}),door(1.57,'timber'),
]]};
const alley:Front = {wall:'white',base:'limeSmoke',hood:'cream',rows:[[
  windowAt(-2.13,.37,closed),door(-.92,'ironWhite',{glazed:true,grid:[3,1]}),windowAt(1.41,.7,closed),
]]};
const cream:Front = {wall:'limeCream',hood:'cream',rows:[[
  windowAt(-1.97,.59,closed),door(0,'white'),windowAt(1.97,.59,closed),
]]};
const fold:Front = {wall:'white',rows:[[
  door(-.15,'doorGreen',{half:1.75,y1:1.84,recess:.075,walk:'stone',blind:true,own:true}),
]]};
const stairs:Front = {wall:'white',band:'limeSmoke',rows:[[
  windowAt(-1.97,.65),door(-.05,'ironWhite',{glazed:true}),windowAt(1.64,.96,{grid:[2,1]}),
]]};
const circle:Front = {wall:'white',rows:[[
  windowAt(-2.27,.47,{y0:1.19,y1:2.51,pane:'plain'}),door(-.87,'timberDark',{y1:2.51,glazed:true}),
  windowAt(1.46,.51,{y0:.91,y1:2.34,pane:'plain'}),
],[windowAt(1.46,.51,{y0:1.04,y1:2.15,pane:'plain'})]]};
const slit = windowAt(.01,.14,{y0:.47,y1:2.62,pane:'plain',sill:false});
const yellow:Front = {wall:'yellow',band:'limeGrey',edge:5,hood:'frame',rows:[[
  windowAt(-3.16,.65),door(-1.44,'lead'),slit,windowAt(1.46,.72),windowAt(3.21,.44),
],[
  windowAt(-3.16,.65),windowAt(-1.44,.65),slit,windowAt(1.46,.72),windowAt(3.21,.44),
]]};

const bend:Front = {wall:'limeRose',base:'limeGrey',hood:'cream',rows:[[
  windowAt(-2.01,.57,{pane:'shutter',colour:'ironWhite'}),door(0,'white'),windowAt(2.01,.57,{pane:'shutter',colour:'ironWhite'}),
]]};

const fronts = new Map<number,Front>([
  [1628230939,rose], [660421596,garden], [1979256077,lattice], [330408621,alley], [1272932051,cream],
  [671236167,fold], [1795947435,stairs], [558804846,circle], [81168433,yellow], [2058710766,bend],
]);

// On the slope one jamb can be below the pavement even if the centre is
// clear. Sample both the wall and the approach, including both jambs.
function threshold(f: Facade, u: number, half: number, land: Land, depth=0) {
  if (!land) return .035;
  const n=Math.ceil(half*20);
  let high=-Infinity;
  for(let i=0;i<=n;i++) for(const d of [depth,depth+.5]) {
    const p=f.at(u-half+2*half*i/n,0,d);
    high=Math.max(high,land(p.x,p.z));
  }
  return high+.035;
}
function entry(f:Facade,o:Hole,land:Land):Hole {
  if(o.pane!=='door' && !(o.pane==='shop' && o.y0<.3)) return o;
  const y0=Math.max(o.y0,threshold(f,o.u,o.half,land));
  return {...o,y0,y1:o.y1+y0-o.y0,raisedEntry:true,surveyedEntry:true};
}

// 2026: the narrow pavement rises above drawnGround in front of this pair.
// Keep the observed head height clear of the eaves as the sill comes up.
function atPavement(o:Hole,h:House,level:number):Hole {
  if(o.pane!=='door' || o.y0+h.floor>=level)return o;
  return {...o,y0:level-h.floor,y1:Math.max(o.y1,level-h.floor+1.98),raisedEntry:true,surveyedEntry:true};
}

// The entrances of 3020 share a wall but the small front courts step uphill.
function rowCourts(f:Facade,h:House,y:number,land:Land,half:number,close:boolean) {
  const {kit}=f, foot=h.foot-.42;
  function wall(a:number,b:number,d:number,high:number,rail=false) {
    kit.material='white';
    box(f,a,b,foot,high,d-.07,d+.07);
    if(!rail)return;
    kit.material='iron';
    for(const level of [high,high+.32])box(f,a,b,level,level+.03,d-.024,d+.024);
    if(close)for(let u=a+.042;u<b;u+=.14)
      box(f,u-.013,u+.013,high,high+.34,d-.014,d+.014);
  }
  const sill=y+threshold(f,5.51,.49,land,1.52);
  const mid=sill+1.24;
  wall(-2.39,.33,1.35,mid-.58,true);
  wall(.33,4.99,1.58,mid);
  wall(6.03,6.62,1.58,mid);
  kit.material='white';
  for(const u of [.33,6.62])box(f,u-.064,u+.064,foot,mid,0,1.64);
  kit.material='stone';
  box(f,4.99,6.03,foot,sill+.06,1.39,1.78);
  kit.material='ironWhite';
  box(f,5.003,6.017,sill+.066,mid-.02,1.51,1.57);
  const endTop=y+threshold(f,10.32,1.85,land,1.58)+.78;
  wall(6.62,8.0,1.58,endTop);
  wall(9.12,half-.44,1.58,endTop);
  kit.material='white';
  box(f,half-.45,half-.31,foot,endTop,.05,1.63);
  for(const u of [6.69,7.93,9.19,half-.47])
    box(f,u-.065,u+.065,foot,endTop+.26,1.5,1.66);
  for(const [a,b] of [[6.69,7.93],[9.19,half-.47]])
    box(f,a,b,endTop+.19,endTop+.23,1.56,1.6);
}

function canopy(f:Facade,u:number,y:number,hood:Front['hood']) {
  const {kit,at}=f, w=hood==='frame' ? .92 : .78, deep=hood==='cream' ? .65 : .85;
  kit.material=hood==='metal' ? 'lead' : 'limeCream';
  box(f,u-w,u+w,y+.1,y+.18,0,deep);
  if(hood==='cream') return;
  kit.material='iron';
  for(const x of [u-.58,u+.58]){
    box(f,x-.026,x+.026,y+.045,y+.1,0,deep-.04);
    kit.beam(at(x,y-.33,.01),at(x,y+.05,deep-.16),.046,.046,at(1,0,0).sub(at(0,0,0)));
  }
}
function diamond(f:Facade,u:number,y:number,r:number,d:number) {
  const {kit,at}=f;
  for(const i of [-1,1]) for(const j of [-1,1])
    kit.beam(at(u+i*r,y,d),at(u,y+j*r,d),.03,.036,f.out);
}
function ball(f:Facade,u:number,y:number,d:number) {
  const ring=(j:number)=>Array.from({length:8},(_,i)=>{
    const a=-i*Math.PI/4,b=j*Math.PI/5,r=Math.max(.004,.125*Math.sin(b));
    return f.at(u+r*Math.cos(a),y-.125*Math.cos(b),d+r*Math.sin(a));
  });
  for(let j=0;j<5;j++)f.kit.loft(ring(j),ring(j+1),[false,false]);
}

// Stepped front gardens at 7073 and 7068, the short row of bars at
// 6072 and the yellow fence facing the end of the lane at 4944.
function yard(f:Facade,h:House,home:Front,y:number,half:number,land:Land,close:boolean) {
  const {kit}=f, step=home===rose, side=home===alley, gold=home===yellow;
  const d=step ? 1.21 : side ? 1.83 : gold ? .96 : 1.37;
  const foot=h.foot-.55, wall=gold ? 'yellow' : 'white', gates=home===stairs ? [-2.4,-.05] : [home.rows[0].find(o=>o.pane==='door')!.u];
  const high=(x:number)=>y+threshold(f,x,.54,land,d)+.64;
  let start=-half;
  for(const u of [...gates,half+.62]){
    const end=u-.62, count=Math.max(1,Math.ceil((end-start)/1.62));
    for(let i=0;i<count;i++){
      const a=start+i*(end-start)/count, b=start+(i+1)*(end-start)/count, m=(a+b)/2;
      if(b-a<.025)continue;
      const top=high(m);
      kit.material=wall;
      box(f,a,b,foot,top,d-.095,d+.095);
      box(f,a,b,top,top+.055,d-.115,d+.115);
      if(step){
        box(f,a,b,top+.37,top+.45,d-.085,d+.085);
        const n=Math.max(1,Math.round((b-a)/.33));
        for(let j=0;j<n;j++)diamond(f,a+(j+.5)*(b-a)/n,top+.21,.16,d);
      }else{
        kit.material='iron';
        for(const z of [.09,.52]) box(f,a,b,top+z,top+z+.028,d-.025,d+.025);
        if(close) for(let x=a+.05;x<b-.02;x+=.115)box(f,x-.014,x+.014,top+.045,top+.57,d-.014,d+.014);
      }
    }
    if(u>=half)break;
    start=u+.62;
    const low=y+threshold(f,u,.52,land,d), head=low+1.23;
    kit.material=wall;
    for(const x of [u-.57,u+.57]){
      box(f,x-.075,x+.075,foot,head+.045,d-.13,d+.13);
      if(step)ball(f,x,head+.16,d);
    }
    kit.material='stone';
    box(f,u-.51,u+.51,foot,low-.012,d-.17,d+.095);
    if(side) {
      // The gate is two risers below the landing at the door.
      const rise=(y+.025-low)/2;
      if(rise>.025) for(const j of [1,2])
        box(f,u-.53,u+.53,foot,low+j*rise-.01,d-.17-j*.34,d-.17-(j-1)*.34);
    }
    kit.material=step?'latticeRust':gold?'lead':'iron';
    for(const x of [u-.47,u+.47])box(f,x-.021,x+.021,low,head,d-.03,d+.03);
    for(const z of [low,head-.05])box(f,u-.47,u+.47,z,z+.05,d-.03,d+.03);
    if(gold||step)box(f,u-.46,u+.46,low+.05,low+.68,d-.02,d+.02);
    if(close)for(let x=u-.4;x<u+.41;x+=.1)
      box(f,x-.015,x+.015,low+(gold||step ? .68 : .05),head,d-.015,d+.015);
  }
  if(!side)return;
  kit.material='white';
  box(f,-half-.06,-half+.06,foot,y+1.82,0,d);
  // The drive turns towards the alley. Its two leaves are beyond the
  // right jamb of 7068, clear of the separate green building (6444).
  const a=half+.11,b=a+2.42,depth=-.82,mid=(a+b)/2;
  const low=y+threshold(f,mid,(b-a)/2,land,depth),top=low+1.72;
  kit.material='stone';
  for(const x of [a-.085,b+.085])box(f,x-.085,x+.085,foot,top+.1,depth-.13,depth+.13);
  box(f,a,b,foot,low-.012,depth-.12,depth+.12);
  box(f,half-.06,half+.06,foot,y+1.26,depth,d);
  kit.material='iron';
  for(const x of [a,mid]){
    box(f,x+.012,x+1.198,low,top-.31,depth-.038,depth+.038);
    box(f,x+.012,x+1.198,top-.035,top,depth-.038,depth+.038);
    for(const end of [x+.028,x+1.182])box(f,end-.016,end+.016,top-.31,top,depth-.035,depth+.035);
    if(close)for(let j=0;j<4;j++)diamond(f,x+.185+j*.28,top-.173,.14,depth);
  }
}

// The folding leaves of the low garage fit below the light. The red
// coping runs on top of the parapet independently of the sloping roof.
function foldingGate(f:Facade,h:House,y:number,o:Hole,close:boolean,land:Land) {
  const {kit}=f,a=o.u-o.half,b=o.u+o.half,base=y+o.y0,top=y+1.955;
  // Match the fall across the lane instead of a horizontal doorstep.
  kit.material='stone';
  const foot=(u:number)=>{
    const p=f.at(u,0,1.05);
    p.y=y+(land?.(p.x,p.z)??0)-.025;
    return p;
  };
  const left=foot(a),right=foot(b),start=f.at(a,base,0),end=f.at(b,base,0);
  kit.quad(start,end,right,left,f.at(0,1,0).sub(f.at(0,0,0)));
  for(const [u,wall,road] of [[a,start,left],[b,end,right]] as const)
    kit.tri(wall,f.at(u,road.y-.1,0),road,f.at(Math.sign(u),0,0).sub(f.at(0,0,0)));
  kit.material='doorGreen';
  if(close)for(let x=a+.06;x<b;x+=.12)f.block(x-.018,x+.018,base,y+1.84,-.075,-.025);
  kit.material='white';
  box(f,-h.w/2,h.w/2,top,y+2.49,-.13,.08);
  kit.material='glass';
  f.block(a,b,top+.035,top+.345,.08,.105);
  kit.material='doorGreen';
  for(let i=0;i<=10;i++){
    const x=a+(b-a)*i/10;
    f.block(x-.017,x+.017,top+.033,top+.35,.105,.133);
  }
  kit.material='tile';
  box(f,-h.w/2-.035,h.w/2+.035,y+2.49,y+2.55,-.17,.125);
}

function details(f:Facade,h:House,home:Front,y:number,half:number,land:Land,close:boolean) {
  const {kit}=f, o=entry(f,home.rows[0].find(o=>o.pane==='door')!,land);
  if(home===fold)return foldingGate(f,h,y,o,close,land);
  if(home.hood) canopy(f,o.u,y+o.y1,home.hood);
  if(home===rose || home===alley || home===yellow || home===stairs)
    yard(f,h,home,y,half,land,close);
  if(home===rose) {
    kit.material='limeSmoke';
    for(const w of home.rows[0])if(w.pane!=='door')
      f.block(w.u-w.half-.06,w.u+w.half+.06,y+2.08,y+2.26,0,.135);
    const cap=h.front?.profile?.measured?.roof.caps?.[0];
    if(cap?.chimney){
      const [a,b,c]=cap.ring, dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
      const face=facade(kit,(a[0]+c[0])/2,(a[1]+c[1])/2,-dz/w,dx/w);
      kit.material='slate';
      box(face,-w/2-.04,w/2+.04,cap.plane[2],cap.plane[2]+.072,-.32,.32);
    }
  }
  if(home===bend) {
    // Small terracotta vent just inside the south corner of the front pitch.
    const slope=h.front!.profile!.measured!.roof.slopes[1];
    const p=f.at(half-.41,0,-.46),[x,z]=h.outline![0];
    const base=slope[2]+slope[0]*(p.x-x)+slope[1]*(p.z-z);
    const ring=(r:number,z:number)=>Array.from({length:8},(_,i)=>
      f.at(half-.41+r*Math.cos(i*Math.PI/4),base+z,-.46-r*Math.sin(i*Math.PI/4)));
    kit.material='tile';
    kit.loft(ring(.115,-.09),ring(.115,.19),[false,false]);
    kit.loft(ring(.142,.19),ring(.142,.26),[true,true]);
    kit.material='dark';
    kit.loft(ring(.084,.26),ring(.084,.265),[false,true]);
  }
  if(home===stairs){
    kit.material='limeSmoke';
    f.block(-.615,2.685,y+2.08,y+2.19,0,.1);
    f.block(.405,.695,y+.86,y+2.09,0,.08);
  }
  if(home===circle) {
    // White return at the change of level by the open side passage.
    kit.material='white';
    const high=y+threshold(f,-1.37,1.82,land,1.44)+.81;
    const low=y+threshold(f,1.73,1.54,land,1.44)+.78;
    box(f,-half,-1.42,h.foot-.38,high,1.38,1.5);
    box(f,-.32,.37,h.foot-.38,high,1.38,1.5);
    // The white frontage is continuous in the view. The entrance
    // alignment below the sill is inferred where the car hides it.
    const bottom=y+threshold(f,-.87,.55,land,1.44);
    kit.material='stone';
    box(f,-1.42,-.32,h.foot-.38,bottom,1.29,1.57);
    kit.material='ironWhite';
    box(f,-1.41,-.33,bottom+.01,high-.012,1.41,1.47);
    kit.material='white';
    box(f,.37,half,h.foot-.38,low,1.38,1.5);
    box(f,half-.12,half,h.foot-.38,low,0,1.38);
    // Brown boards turn around the entrance and lower window. Leave
    // the glass of the round upper light in front of this cladding.
    kit.material='timberDark';
    const top=h.front!.profile!.eaves;
    const [w,d]=home.rows[0];
    for(const hole of [w,o]){
      const a=hole.u-hole.half,b=hole.u+hole.half;
      f.block(a,b,h.foot-.11,y+hole.y0,0,.013);
      f.block(a,b,y+hole.y1,top,0,.013);
    }
    for(const [a,b] of [[-half,w.u-w.half],[w.u+w.half,d.u-d.half],[d.u+d.half,.35]])
      f.block(a,b,h.foot-.11,top,0,.013);
  }
  if(home===yellow){
    kit.material='stone';
    box(f,o.u-.56,o.u+.56,h.foot-.18,y+o.y0-.006,0,.21);
    kit.material='limeGrey';
    for(const x of [-half,half-.16]) f.block(x,x+.16,h.foot-.08,y+6.14,0,.05);
    f.block(-half,half,y+2.83,y+3.16,0,.065);
  }
}


// 3020 covers a row under one ridge. Its street wall is the long NW
// return. The ground falls by about 0.8 m from the corner to the east.
const streetDoors=[
  door(-3.1,'timberDark'),
  door(3.38,'white'),
  door(9.63,'ironWhite',{glazed:true,pairedLights:'small'}),
];
function landing(f:Facade,o:Hole,land:Land) {
  return threshold(f,o.u,o.half+.1,land)+.075;
}
function rowFront(h:House,look:Look,land:Land):Look {
  const [,a,b,c]=h.outline!, dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  const westDoor=door(1.24,'doorGreen',{half:.5});
  return {...look,wall:'white',low:'white',base:undefined,band:'limeSmoke',
    frame:'ironWhite',wide:.085,measuredStoreys:true,lowStoreys:false,
    holes(s,i,length){
      if(i)return look.holes(s,i,length);
      // Changing the outline's first wall must not erase the bays
      // outside the panoramas. Keep the two gables and the east pair.
      const retained=(u:number,closed:boolean)=>{
        const lift=103.46-h.floor;
        return windowAt(u,.74,{pane:closed?'shutter':'plain',colour:'white',y0:lift,y1:lift+1.25});
      };
      if(s.first)return [retained(0,true)];
      if(s.edge===2) {
        const y0=landing(s.f,westDoor,land);
        return [retained(-1.24,true),{...westDoor,y0,y1:y0+2.1}];
      }
      if(s.edge!==1)return look.holes(s,i,length);
      const eastern=[retained(-11.29,true),retained(-7.86,false)];
      return eastern.concat(streetDoors.flatMap((o,i)=>{
        const y0=landing(s.f,o,land),y1=y0+2.08;
        return [windowAt(o.u-1.97,.59,{y0:y0+.88,y1,lowSill:true,...(i===1?{pane:'shutter',colour:'ironWhite'}:closed)}),
          {...o,y0,y1},windowAt(o.u+1.97,.59,{y0:y0+.88,y1,lowSill:true,...(i===2?{grid:[3,3] as const}:i===1?{pane:'shutter',colour:'ironWhite'}:closed)})];
      }));
    },
    front(first,levels,top,detail,settled){
      look.front?.(first,levels,top,detail,settled);
      if(detail>=2)return;
      const {kit}=first,old=kit.material;
      const f=facade(kit,(a[0]+b[0])/2,(a[1]+b[1])/2,-dz/l,dx/l);
      rowCourts(f,h,levels[0],land,l/2,!detail);
      const {at}=f, endWidth=Math.hypot(c[0]-b[0],c[1]-b[1]);
      const end=facade(kit,(b[0]+c[0])/2,(b[1]+c[1])/2,(b[1]-c[1])/endWidth,(c[0]-b[0])/endWidth);
      kit.material='stone';
      box(end,westDoor.u-.59,westDoor.u+.59,h.foot-.37,levels[0]+landing(end,westDoor,land)-.012,0,.32);
      for(const [i,o] of streetDoors.entries()){
        const {u,half}=o, y=levels[0]+landing(f,o,land);
        kit.material='stone';
        box(f,u-half-.09,u+half+.09,h.foot-.37,y-.012,0,.32);
        if(i){
          const from=i===1 ? .33 : 6.62, to=i===1 ? 6.62 : l/2;
          kit.material=i===1?'rough':'limeGrey';
          for(const [a,b] of [[from,u-half-.09],[u+half+.09,to]])f.block(a,b,h.foot-.27,y+.62,0,.042);
        }
        if(i!==2){
          kit.material=i===0?'iron':'limeCream';
          for(let j=0;j<10;j++){
            const rib=(j:number)=>at(u+.82*Math.cos(j*Math.PI/10),y+2.14+.29*Math.sin(j*Math.PI/10),.41);
            kit.beam(rib(j),rib(j+1),.053,.82,f.out,[true,true]);
          }
        }else{
          kit.material='limeCream';
          box(f,u-1.09,u+1.09,y+2.17,y+2.31,0,.86);
        }
      }
      kit.material=old;
    }};
}

const graded = new Set([
  562013877, // 7839
  1408584688, // 7065
  396817848, // 7499
  48012665, // 7263
  1758870101, // 6956
  845336283, // 8459
  883585273, // 8299
  1945114245, // 7249
]);

export function santoAntonio577(h:House,look:Look,ground?:Ground):Look {
  if(!h.outline || h.front?.from!==2026 || !h.front.profile?.measured) return look;
  const home=fronts.get(h.seed);
  if(!home && !graded.has(h.seed) && h.seed!==1749308450)return look;
  const land=ground ? (x:number,z:number)=>ground(x,z)-h.floor : look.land;
  if(h.seed===1749308450)return rowFront(h,look,land);
  if(!home)return {...look,lowStoreys:false,holes(s,i,l){
    const row=look.holes(s,i,l);
    if(i)return row;
    if(h.seed===1408584688 && s.first)
      return row.map(o=>atPavement(entry(s.f,o,land),h,103.79));
    // The full length of this return is the party wall with 7065.
    if(h.seed===883585273 && s.edge===2)return [];
    if(h.seed===883585273 || h.seed===1945114245) {
      // The low lean-tos need the clearance under the measured edge.
      // Let the sill follow the ground here, including below floor zero.
      return row.map(o=>{
        if(o.pane==='door' && s.first) return {
          ...o,y0:threshold(s.f,o.u,o.half,land),raisedEntry:true,surveyedEntry:true,
        };
        return h.seed===883585273 && o.pane==='plain' ? {...o,y0:.42,y1:1.09} : o;
      });
    }
    return s.first ? row.map(o=>entry(s.f,o,land)) : row;
  }};
  const edge=home.edge ?? 0, a=h.outline[edge],b=h.outline[(edge+1)%h.outline.length];
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  return {...look,wall:home.wall,low:home.wall,frame:'ironWhite',band:home.band??'white',wide:.08,
    measuredStoreys:true,lowStoreys:false,base:home.base?[home.base,.44]:undefined,
    roundLights:home===circle?[[2,.276,0,.52]]:look.roundLights,
    holes(s,i,length){
      if((home===cream && s.edge===3) || (home===bend && s.edge===1))return [];
      if(s.edge===edge && home.rows[i])return home.rows[i].map(o=>{
        const hole=entry(s.f,o,land);
        return home===bend ? atPavement(hole,h,104.28) : hole;
      });
      const row=look.holes(s,i,length);
      // The former automatic main door of 4944 is on the west return.
      return home===yellow && !i && s.first ? row.filter(o=>o.pane!=='door') : row;
    },front(first,levels,top,detail,settled){
      look.front?.(first,levels,top,detail,settled);
      if(detail>=2)return;
      const f=edge ? facade(first.kit,(a[0]+b[0])/2,(a[1]+b[1])/2,-dz/l,dx/l) : first;
      const old=f.kit.material;
      details(f,h,home,levels[0],l/2,land,!detail);
      f.kit.material=old;
    }};
}
