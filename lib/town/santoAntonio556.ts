import { facade, type Facade } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { box } from './canoFronts.ts';
import type { Ground, House, P } from './city.ts';
import type { Look } from './houses.ts';

// Rua de Santo António, Santa Clara. Street views of March 2022 and the
// measured roofs in santo-antonio-2026.json. The courts hide the sills.
// u is measured from the middle of the street wall as seen from outside.
type Bay = { u: number; half: number; door?: string; roller?: string; narrow?: boolean; shutters?: string };
type Home = { bays: Bay[]; gate?: 'openwork' | 'slots' | 'wall' | 'pickets'; depth: number; hood?: 'tile' | 'slab' | 'posts' | 'metal' | 'shared' };
const west: Home = { gate: 'openwork', depth: .93, hood: 'tile', bays: [
  { u: -3.14, half: .61, roller: 'lead' }, { u: -1.12, half: .61, roller: 'lead' },
  { u: 1.04, half: .48, door: 'timberDark' }, { u: 3.08, half: .61, roller: 'lead' },
] };
const east: Home = { gate: 'slots', depth: 1.18, bays: [
  { u: -3.12, half: .52, roller: 'red' }, { u: -1.76, half: .46, door: 'timber' },
  { u: -.78, half: .145, narrow: true }, { u: .8, half: .58, roller: 'red' },
  { u: 2.92, half: .58, roller: 'red' },
] };

const bend: Home = { gate: 'wall', depth: 1.83, hood: 'posts', bays: [
  { u: -3.08, half: .57 }, { u: -1.05, half: .49, door: 'red' },
  { u: .99, half: .57 }, { u: 3.03, half: .57 },
] };
const cream: Home = { depth: 1.58, hood: 'slab', bays: [
  { u: -3.27, half: .6 }, { u: -1.1, half: .6 },
  { u: 1.09, half: .5, door: 'timber' }, { u: 3.26, half: .6 },
] };
const uphill: Home = { gate:'pickets', depth:1.55, hood:'metal', bays:[
  {u:-1.55,half:.55,roller:'ironWhite'}, {u:.8,half:.45,door:'timberDark'}, {u:2.37,half:.47,roller:'ironWhite'},
]};
// The green louvres and the open side of the garden are uphill at 7202.
const louvres: Home = { depth:1.6, hood:'metal', bays:[
  {u:-2.02,half:.54,shutters:'doorGreen'}, {u:0,half:.44,door:'white'}, {u:2.02,half:.54,shutters:'doorGreen'},
]};
const ochre: Home = {depth:1.24, hood:'shared', bays:[
  {u:-2.14,half:.56,roller:'doorGreen'}, {u:0,half:.47,door:'white'}, {u:2.14,half:.56,roller:'doorGreen'},
]};
const lower: Home = {depth:0, bays:[
  {u:-2.05,half:.58,roller:'ironWhite'}, {u:0,half:.58,roller:'ironWhite'}, {u:2.04,half:.48,door:'timber'},
]};

function shutters(f: Facade, bay: Bay, y: number, close: boolean) {
  const { u, half, roller } = bay;
  if (bay.shutters) {
    f.kit.material=bay.shutters;
    for (const sign of [-1,1]) {
      const x=u+sign*(half+.295);
      f.block(x-.195,x+.195,y+.9,y+2.04,.02,.085);
      if (close) for (let h=y+.96;h<y+2;h+=.085)
        f.block(x-.18,x+.18,h,h+.02,.084,.098);
    }
  }
  if (!roller) return;
  const { kit } = f, bottom = y + 1.77, head = y + 2.04;
  kit.material = roller;
  f.block(u - half, u + half, bottom, head, .012, .045);
  if (close) for (let at = bottom; at < head; at += .065)
    f.block(u - half, u + half, at, at + .015, .044, .055);
}

function porch(f: Facade, u: number, y: number, deep: number, hood: Home['hood']) {
  const tiled = hood === 'tile' || hood === 'posts' || hood==='shared';
  const { kit, at } = f, edge = at(1, 0, 0).sub(at(0, 0, 0)), w = hood==='shared' ? 1.99 : tiled ? .86 : 1.12;
  const high = y + (tiled ? 2.42 : 2.3), low = y + (tiled ? 2.17 : 2.3);
  kit.material = tiled ? 'tile' : hood==='metal' ? 'lead' : 'white';
  kit.beam(at(u, high, 0), at(u, low, deep), .09, 2 * w, edge, [true, true]);
  if (hood==='shared') return;
  kit.material = hood==='tile' ? 'timberDark' : hood==='metal' ? 'iron' : 'white';
  const support=hood==='metal' ? .505 : w-.13;
  for (const x of [u - support, u + support]) {
    if (hood==='tile' || hood==='metal') {
      kit.beam(at(x, y + 1.75, 0), at(x, low - .06, deep - .14), .073, .082, edge);
      box(f, x - .045, x + .045, low - .12, low - .04, 0, deep - .12);
    } else box(f, x - .055, x + .055, y - 1, low, deep - .2, deep - .09);
  }
}

// Each street stack has two pitched cowls. Use the actual axis and breadth
// of the measured stack. The plain stack behind 5797 stays as surveyed.
function cowls(f: Facade, h: House) {
  const cap = h.front?.profile?.measured?.roof.caps?.[0];
  if (!cap?.chimney || cap.ring.length !== 4) return;
  const { kit } = f, [a, b, c] = cap.ring;
  const dx = b[0] - a[0], dz = b[1] - a[1], w = Math.hypot(dx, dz);
  const d = Math.hypot(c[0] - b[0], c[1] - b[1]), y = cap.plane[2];
  const face = facade(kit, (a[0]+c[0])/2, (a[1]+c[1])/2, -dz/w, dx/w);
  kit.material = 'white';
  for (const u of [-w/2, 0, w/2]) box(face, u-.022, u+.022, y, y+.105, -d/2, d/2);
  for (const u of [-w/4, w/4]) for (const s of [-1, 1])
    kit.beam(face.at(u, y+.23, 0), face.at(u+s*(w/4+.018), y+.09, 0), .043, d+.065, face.out, [true, true]);
}

// The front path can cross a contour between the wall and the gate.
function sill(f: Facade, a: number, b: number, d: number, land: Look['land']) {
  if (!land) return 0;
  const n = Math.ceil((b-a)*10);
  let high = -Infinity;
  for (let i=0;i<=n;i++) for (const q of [d,d+.5]) {
    const p=f.at(a+(b-a)*i/n,0,q);
    high=Math.max(high,land(p.x,p.z));
  }
  return high;
}

// Short cross-wall between the two corners. It turns away from both
// façades, so neither street fence is the right axis for these leaves.
function drive(f: Facade, y: number, foot: number, close: boolean, land: Look['land']) {
  const {kit}=f, span=Math.hypot(2.4,.6);
  const front=facade(kit,-1026.6,1115.1,-.6/span,2.4/span);
  const low=y+sill(front,-1.09,1.09,0,land)+.04, high=low+1.97;
  kit.material='stone';
  box(front,-1.1,1.1,foot,low-.01,-.16,.06);
  kit.material='white';
  for (const x of [-1.157,1.157]) box(front,x-.067,x+.067,foot,high,-.21,.04);
  box(front,-1.224,1.224,high,high+.22,-.21,.04);
  box(front,-1.224,1.224,high+.22,high+.32,-.64,.09);
  kit.material='lead';
  for(const s of [-1,1]) {
    const u=s*.545;
    box(front,u-.539,u+.539,low,high,-.1,-.04);
    if (close) for (const x of [-.51,0,.51])
      box(front,u+x-.019,u+x+.019,low,high,-.04,-.015);
  }
  kit.material='iron';
  box(front,-1.2,1.2,high+.81,high+.855,-.06,-.01);
  const n=close?16:4;
  for(let i=0;i<=n;i++) {
    const u=2.36*i/n-1.18;
    box(front,u-.014,u+.014,high+.32,high+.81,-.052,-.022);
  }
}

function yard(f: Facade, home: Home, half: number, gate: number, y: number, foot: number, close: boolean, land: Look['land']) {
  const { kit, at } = f, d = home.depth, pierced = home.gate === 'slots';
  const pickets=home.gate==='pickets';
  const base = y + (pierced ? .84 : home.gate==='wall' ? .74 : .48), top = base + (pierced ? .4 : home.gate==='wall' ? .19 : pickets ? .36 : .54);
  for (const [a, b] of [[-half, gate-.64], [gate+.64, half]]) {
    kit.material = pickets?'limeRose':'white';
    box(f, a, b, foot, base, d-.14, d);
    box(f, a, a+.12, base, top, d-.14, d);
    box(f, b-.12, b, base, top, d-.14, d);
    if (pierced) {
      box(f, a, b, top-.1, top, d-.14, d);
      const n = Math.max(2, Math.round((b-a)/.33)), step = (b-a)/n;
      for (let i=1; i<n; i++) {
        const x = a+i*step;
        box(f, x-.065, x+.065, base, top-.1, d-.13, d-.01);
      }
    } else if (pickets) {
      kit.material='ironWhite';
      box(f,a+.12,b-.12,top-.045,top,d-.09,d-.05);
      if (close) for(let x=a+.18;x<b-.12;x+=.15)
        box(f,x-.013,x+.013,base,top,d-.08,d-.055);
    } else if (home.gate==='openwork') {
      kit.material = 'iron';
      box(f, a+.12, b-.12, top-.07, top-.03, d-.09, d-.05);
      if (close) for (let x=a+.2; x<b-.15; x+=.155) {
        const bend = at(x, base+.21, d+.03), normal = at(1,0,0).sub(at(0,0,0));
        kit.beam(at(x, base, d-.07), bend, .021, .021, normal);
        kit.beam(bend, at(x, top-.05, d-.07), .021, .021, normal);
      }
    }
  }
  // The gates stand down the slope from the front door. The masonry
  // beneath a leaf takes up the difference in ground between its ends.
  const step = (a:number,b:number,z:number) => {
    const level = y+sill(f,a,b,z,land)+.035;
    kit.material='stone';
    box(f,a,b,foot,level,z-.14,z+.04);
    return level+.01;
  };
  const threshold=step(gate-.64,gate+.64,d);
  kit.material = pierced ? 'latticeRust' : pickets ? 'ironWhite' : 'iron';
  for (const s of [-1,1]) {
    const x = gate+s*.32;
    if (pickets) {
      for (const y of [threshold,top-.06]) box(f,x-.31,x+.31,y,y+.045,d-.11,d-.06);
      for (const k of [-.29,-.15,0,.15,.29]) box(f,x+k-.014,x+k+.014,threshold,top-.04,d-.08,d-.05);
    } else {
      box(f, x-.31, x+.31, threshold, top-.08, d-.11, d-.06);
      if (close) for (const k of [-.24,0,.24]) box(f,x+k-.015,x+k+.015,threshold,top-.08,d-.06,d-.036);
    }
  }
  if (home===east) {
    const low=step(half,half+1.04,0);
    kit.material = 'timber';
    box(f, half, half+1.04, low, y+1.14, -.08, 0);
    if (close) for(let x=half+.065;x<half+1.04;x+=.13) box(f,x-.052,x+.052,low,y+1.14,0,.022);
  }
}

// The street rounds the garden of 7237 before straightening at 7202.
// Approximate breaks in the parapet face the two entrances.
function gardenWall(f: Facade, h: House, close: boolean, land: Look['land']) {
  const {kit}=f, material=kit.material, foot=h.foot-.8;
  const wall=(path:P[])=>{
    const section=([x,z]:P,i:number)=>{
      const a=path[Math.max(0,i-1)], b=path[Math.min(path.length-1,i+1)];
      const y=h.floor+Math.max(.65,(land?.(x,z) ?? 0)+.46);
      const dx=b[0]-a[0], dz=b[1]-a[1], k=.075/Math.hypot(dx,dz);
      return [v3(x-k*dz,y,z+k*dx),v3(x+k*dz,y,z-k*dx),
        v3(x+k*dz,foot,z-k*dx),v3(x-k*dz,foot,z+k*dx)];
    };
    const rings=path.map(section);
    for (let i=1;i<rings.length;i++) kit.loft(rings[i-1],rings[i],[i===1,i===rings.length-1]);
  };
  kit.material='white';
  const seam:P=[-1034.05,1130.32];
  if(h.seed===1706342178){
    const n=close?16:8, arc:P[]=[];
    for(let i=0;i<=n;i++){
      const a=-2.31+i*1.59/n;
      arc.push([-1026.5+4.2*Math.cos(a),1128.8+4.2*Math.sin(a)]);
    }
    wall([[-1029.92,1126.54],...arc,[-1019.55,1130.32]]);
    wall([[-1030.86,1127.4],seam]);
  } else {
    const run=(a:P,b:P)=>{
      wall([a,b]);
      kit.material='doorGreen';
      const rail=(t:number,lift:number)=>{
        const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
        return v3(x,h.floor+Math.max(.65,(land?.(x,z)??0)+.46)+lift,z);
      };
      kit.beam(rail(0,.52),rail(1,.52),.023,.022,v3(0,1,0));
      for(let j=0;j<=2;j++) kit.beam(rail(j/2,-.04),rail(j/2,.56),.038,.038,v3(1,0,0));
      if (close) for (const sign of [-1,1]) for(let i=0;i<16;i++)
        kit.beam(rail(i/16,sign<0?.52:0),rail((i+1)/16,sign<0?0:.52),.008,.008,v3(0,1,0));
      kit.material='white';
    };
    run(seam,[-1036.07,1131.95]);
    run([-1037.02,1132.74],[-1038.9,1134.4]);
    wall([[-1038.9,1134.4],[-1037.8,1135.8]]);
  }
  kit.material=material;
}

function tank(f: Facade, h: House, close: boolean) {
  const survey=h.front?.profile?.measured, panel=survey?.roof.panels?.[0];
  if (!survey || !panel || panel.kind!=='solar') return;
  const { corner, across, up }=panel, {kit}=f;
  const n=close?16:8, length=Math.hypot(...across);
  const [dx,dz,b]=survey.roof.slopes[0], [x0,z0]=survey.outline[0];
  const height=(t:number)=>b+dx*(corner[0]+up[0]+t*across[0]-x0)+dz*(corner[1]+up[1]+t*across[1]-z0);
  const ring=(t:number)=>Array.from({length:n},(_,i)=>{
    const angle=i*2*Math.PI/n, offset=.19*Math.cos(angle);
    const x=corner[0]+up[0]+across[0]*t-across[1]*offset/length;
    const z=corner[1]+up[1]+across[1]*t+across[0]*offset/length;
    return v3(x,height(t)+.32+.19*Math.sin(angle),z);
  });
  kit.material='iron';
  for (const t of [.18,.82]) {
    const x=corner[0]+up[0]+t*across[0], z=corner[1]+up[1]+t*across[1], y=height(t);
    kit.beam(v3(x,y-.04,z),v3(x,y+.22,z),.075,.07,f.out);
  }
  kit.material='ironWhite';
  kit.loft(ring(0),ring(1),[true,true]);
}

// The lean-to occupies only the strip along the side of 7081. Keep the
// passage between it and 7202. The main wall tapers towards the back.
export function annex7081(h: House, year: number) {
  if (h.seed!==361496636 || year!==2026 || h.front?.from!==2026 ||
      !h.front.profile?.measured || h.front.profile.eaves!==109.89 || h.outline?.length!==4) return;
  const [a,b,,c]=h.outline;
  if (a[0]!==-1040.6 || a[1]!==1138.5 || b[0]!==-1045.6 || b[1]!==1142.6 ||
      c[0]!==-1036.9 || c[1]!==1142.2) return;
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/length, dz=(b[1]-a[1])/length;
  const taper=((c[0]-a[0])*dx+(c[1]-a[1])*dz)/((c[0]-a[0])*dz-(c[1]-a[1])*dx);
  const at=(u:number,v:number):P=>[a[0]+u*dx+v*dz,a[1]+u*dz-v*dx];
  const front=.32, back=3.12, left=-1.52;
  const ring=[at(left,front),at(taper*front,front),at(taper*back,back),at(left,back)];
  const roof=(v:number)=>109.18+.34*v;
  return {ring,front,back,left,taper,roof,half:length/2};
}

function smallWing(f: Facade,h: House,detail: number,land: Look['land']) {
  const part=annex7081(h,2026);
  if (!part) return;
  const {front,back,left,taper,roof,half}=part, {kit}=f;
  const xyz=(u:number,v:number,y:number)=>f.at(u-half,y,-v);
  const section=(v:number,cover:boolean)=>{
    const y=roof(v), bottom=cover?y-.085:h.foot-.42, top=cover?y:y-.045;
    const a=cover?left-.055:left, b=taper*v+.01;
    return [xyz(a,v,bottom),xyz(b,v,bottom),xyz(b,v,top),xyz(a,v,top)];
  };
  const saved=kit.material;
  kit.material='limeFaint';
  kit.loft(section(front,false),section(back,false),[true,true]);
  kit.material='tile';
  kit.loft(section(front-.17,true),section(back+.05,true),[true,true]);
  if (detail<2) {
    const u=-half-.61, low=h.floor+Math.max(.32,sill(f,u-.40,u+.40,-front,land)+.05);
    const top=roof(front)-.135;
    kit.material='ironWhite';
    f.block(u-.39,u+.39,low,top,-front-.01,-front+.03);
    kit.material='limeGrey';
    for (const x of [u-.405,u+.405]) f.block(x-.018,x+.018,low,top,-front,-front+.05);
    if (!detail) for(let x=u-.35;x<u+.36;x+=.07)
      f.block(x-.006,x+.006,low,top-.7,-front+.03,-front+.041);
    kit.material='glass';
    f.panel(u-.28,u+.28,top-.69,top-.14,-front+.035);
    kit.material='ironWhite';
    for (const k of [-.18,0,.18])
      f.block(u+k-.012,u+k+.012,top-.71,top-.12,-front+.035,-front+.055);
    kit.material='stone';
    box(f,u-.45,u+.45,h.foot-.1,low-.005,-front,-front+.21);
  }
  kit.material=saved;
}

export function santoAntonio556(h: House, look: Look, ground?: Ground): Look {
  if (h.front?.from!==2026 || !h.front.profile?.measured || !h.outline) return look;
  // The guessed concrete plinth cuts through the two low lean-to roofs.
  if (h.seed===784190246 || h.seed===1114837306) return {...look,base:undefined};
  // 7058 abuts 9.26 m of this 10.51 m edge. Even the last generated
  // window would straddle its corner. The three end windows stay.
  if (h.seed===1456659967) return {...look,holes:(s,i,l)=>s.first ? [] : look.holes(s,i,l)};
  if (h.seed===1719221068) return {...look,wall:'green',low:'green',base:undefined};
  const garden=h.seed===1706342178;
  const home = h.seed===279494010 ? west : h.seed===1533823625 ? east :
    h.seed===997152976 ? bend : h.seed===1090764775 ? cream : h.seed===361496636 ? uphill : h.seed===1175951401 ? louvres :
    h.seed===787150082 ? ochre : h.seed===1897065778 ? lower : undefined;
  if (!home && !garden && h.seed!==2029171654) return look;
  const land = ground ? (x:number,z:number)=>ground(x,z)-h.floor : look.land;
  if (!home) {
    const paint=garden ? {wall:'teotonioPale',low:'teotonioPale',band:'limeCream',frame:'white',base:['limeCream',.38] as const} : {};
    return {...look,...paint,front(f,levels,top,detail,settled){
      look.front?.(f,levels,top,detail,settled);
      if(garden && detail<2) gardenWall(f,h,!detail,land);
    }, holes(s,i,l) {
      const row=look.holes(s,i,l);
      if (i || !s.first) return row;
      return row.map(o=>{
        if(o.pane!=='door') return o;
        const y0=Math.max(o.y0,sill(s.f,o.u-o.half,o.u+o.half,0,land)+.035);
        return {...o,y0,y1:o.y1+y0-o.y0,raisedEntry:true};
      });
    }};
  }
  // These two entrances are on the long east side, not the gable.
  const side=home===ochre || home===lower, edge=side ? 1 : 0;
  const a=h.outline[edge], b=h.outline[edge+1], dx=b[0]-a[0], dz=b[1]-a[1], length=Math.hypot(dx,dz);
  const door = home.bays.find(b=>b.door)!;
  const paint = side ? {
    wall:'white',low:'white',band:home===ochre?'orange':'white',wide:.095,frame:'white',
    base:[home===ochre?'orange':'white',home===ochre ? .8 : .41] as const,
  } : {};
  return { ...look, ...paint, measuredStoreys:true, frontAfar:home===uphill || look.frontAfar, holes(s,i,l) {
    if ((side && s.first) || (home===louvres && s.edge===1)) return [];
    if (i || s.edge!==edge) return look.holes(s,i,l);
    return home.bays.map(({u,half,door,narrow})=>{
      if (!door) return {u,half,y0:narrow ? .66 : .9,y1:2.04,pane:narrow?'plain':'casement',sill:true,
        grid:home===louvres ? [2,3] as const : undefined,
        rollerDrop:home===uphill?1:home===lower && u<0 ? .94 : undefined,rollerFinish:'ironWhite'};
      const y0 = Math.max(home===uphill ? .21 : 0,sill(s.f,u-half,u+half,0,land)) + .025;
      return {u,half,y0,y1:y0+2.03,pane:'door',colour:door,glazed:home===east || home===ochre,pairedLights:home===ochre,
        climb:home===uphill ? .33 : undefined,raisedEntry:true};
    });
  }, front(first, levels, top, detail, settled) {
    look.front?.(first,levels,top,detail,settled);
    if (home===uphill) smallWing(first,h,detail,land);
    if (detail>=2) return;
    if (home===louvres) gardenWall(first,h,!detail,land);
    const f=side ? facade(first.kit,(a[0]+b[0])/2,(a[1]+b[1])/2,-dz/length,dx/length) : first;
    const { kit } = f, material = kit.material, y = levels[0];
    if (side) {
      // Automatic doorsteps are only built on the first edge.
      const {u,half}=door;
      const threshold=y+Math.max(0,sill(f,u-half,u+half,0,land))+.025;
      kit.material='stone';
      box(f,u-half-.07,u+half+.07,h.foot-.24,threshold-.008,0,.13);
      if (home===lower) box(f,u-half-.07,u+half+.07,h.foot-.24,threshold-.13,.13,.43);
    }
    for (const bay of home.bays)
      if (home!==uphill && !(home===lower && bay.u<0)) shutters(f,bay,y,!detail);
    if (home.hood) porch(f,home===ochre?1.07:door.u,y+(home===uphill ? .15 : home===louvres ? .12 : 0),home.depth-.2,home.hood);
    if (home===east && !detail) {
      kit.material = 'iron';
      for(let x=door.u-.33;x<=door.u+.34;x+=.165) box(f,x-.012,x+.012,y+1.1,y+1.9,.026,.05);
      for(const v of [1.1,1.9]) box(f,door.u-.38,door.u+.38,y+v-.014,y+v+.014,.02,.055);
    }
    if (home.gate) yard(f,home,length/2,door.u,y,h.foot-.6,!detail,land);
    if (home===uphill && annex7081(h,2026)) {
      // The white side gate and the wall face the street, below the small red pitch.
      const edge=-length/2;
      kit.material='limeRose';
      box(f,edge-1.6,edge-1.25,h.foot-.46,y+.74,1.41,1.55);
      box(f,edge-1.61,edge-1.49,h.foot-.46,y+.78,-.32,1.51);
      const low=y+sill(f,edge-1.25,edge,1.5,land)+.04;
      kit.material='ironWhite';
      for(const h of [low,y+.94]) box(f,edge-1.25,edge,h,h+.04,1.46,1.5);
      for(let x=edge-1.22;x<edge;x+=.12) box(f,x-.014,x+.014,low,y+.98,1.46,1.5);
    }
    if (home===west) drive(f,y,h.foot-.6,!detail,land);
    cowls(f,h);
    if (home===bend) tank(f,h,!detail);
    kit.material = material;
  }};
}
