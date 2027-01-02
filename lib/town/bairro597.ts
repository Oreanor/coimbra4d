import { Vector3 } from 'three';
import type { CompoundRoof, Ground, House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { balcony, chimney, rail } from './queiros596.ts';
import { sheet, type Draw } from './seaSheet.ts';
import { apron597Plan, pair597 as pair, row597 as row, villa597 as villa, villa597Plan, verandaDepth, villaDepth } from './bairro597Plan.ts';
import { inRing } from '../../src/geometry/planar.ts';

// Bairro Dom Manuel Bastos Pina. See dossiers/today/bairro-dom-manuel-bastos-pina.
// The front of the double garage is edge 2. Survey coordinates always start at edge 0.
const single=700645564;
const four=1568003289, end=1091088146, orange=73697266, pale=1022876116;
const terrace=new Set([end,orange,pale]);
const starts:Record<number,[number,number]>={
  [villa]:[-990.9,1254.8],[row]:[-1042.4,1267.1],[pair]:[-1025.1,1273.1],[single]:[-1034.6,1282.7],
  [end]:[-1047.3,1275.6],[four]:[-1034.6,1287.7],[orange]:[-1054.2,1279.5],[pale]:[-1061.4,1283.8]
};
function aligned(h:House) {
  const a=starts[h.seed], r=h.outline;
  return a && r && r.length===(h.seed===villa ? 8 : 4) && Math.hypot(r[0][0]-a[0],r[0][1]-a[1])<=1.5;
}

export function bairro597House(h:House):House {
  const r=h.outline;
  if (!r || !aligned(h) || h.front || h.lidar?.compound || h.lidar?.parts) return h;
  const p=plan(r), {pitch}=p;
  if(terrace.has(h.seed)) {
    const roof=h.lidar;
    if(roof?.planes?.length!==2) return h;
    // Keep the measured pitches of each property. The three peaks are at
    // the same offset from the east party wall on successive rear slopes.
    const [u,v,y]=h.seed===end ? [6.82,8.44,126.05] : h.seed===orange ? [6.8,8.79,126.24] : [6.78,9.12,126.21];
    return {...h,lidar:{...roof,planes:undefined,compound:{slopes:roof.planes,groups:[[0,1]],
      caps:[chimney(p,u-.32,u+.32,v-.38,v+.38,y)]}}};
  }
  if(h.lidar?.planes) return h;
  // The high side of the slope is at the villa's eaves. Move the floor datum,
  // leaving the absolute ground samples and the foot of the walls in place.
  const measured=(floor:number,floors:number,eaves:number,ridge:number,compound:CompoundRoof):House=>{
    const shift=(y:number)=>y+h.floor-floor;
    return {...h,floor,floors,land:h.land?.map(y=>typeof y==='number' ? shift(y) : y.map(shift)),lidar:{eaves,ridge,compound}};
  };
  if (h.seed===villa) {
    const body=villa597Plan(h,2026);
    if(!body) return h;
    const house=measured(94.7,2,100.11,103.43,{
      slopes:[pitch(101.184,.41649),pitch(105.684,-.41746),pitch(100.835,0,.41395),pitch(109.191,0,-.42932),
        pitch(108.059,-.50849),pitch(96.684,0,.51635),pitch(108.252,0,-.47659),pitch(101.067,.14336)],
      groups:[[0,1,2,3],[4,5,6,7]],
      caps:[chimney(p,2.1,3.8,4.1,5.1,104.16),chimney(p,8,8.95,.85,2.12,103.51),chimney(p,8.95,9.78,11.06,12.2,102.94)]
    });
    return {...house,d:villaDepth,outline:body.outline};
  }
  if (h.seed===row) return measured(h.floor,1,121.33,121.76,{slopes:[pitch(121.3255,.05575,.00223)],groups:[[0]],finish:'gravel'});
  if (h.seed===pair) return measured(118.5,1,121.48,121.88,{slopes:[pitch(121.875,-.05847,.00035)],groups:[[0]],finish:'white'});
  if (h.seed===four) return measured(h.floor,1,122.01,122.13,{slopes:[pitch(122.013,.00355,.00563)],groups:[[0]],finish:'gravel'});
  return measured(h.floor,1,121.8,121.92,{slopes:[pitch(121.922,-.00875,-.01334)],groups:[[0]],finish:'gravel'});
}

type Gate={u:number; half:number; white?:boolean; roller?:boolean; light?:boolean; wicket?:boolean; lattice?:boolean; brown?:boolean};
const gates:Record<number,Gate[]>={
  [row]:[1.94,5.82,9.7,13.58,17.46].map((u,i)=>({u,half:1.32,white:i===3,roller:i===3,light:i<3})),
  [pair]:[{u:1.84,half:1.14,white:true},{u:5.63,half:1.32,light:true,wicket:true,lattice:true}],
  [single]:[{u:2.17,half:1.33,light:true,wicket:true,lattice:true}],
  [four]:[{u:1.94,half:1.31,light:true,lattice:true},{u:5.85,half:1.32,light:true},
    {u:9.75,half:1.28,light:true},{u:13.65,half:1.28,brown:true,wicket:true}]
};

function garage(h:House,land:Look['land'],apron:ReturnType<typeof apron597Plan>) {
  const edge=h.seed===pair ? 2 : 0, eave=h.seed===pair ? 121.49 : h.seed===row ? 121.34 : h.seed===four ? 122.02 : 121.89;
  const top=eave-.45, bays=gates[h.seed];
  const frame=plan(h.outline!,edge);
  const sillAt=(g:Gate)=>{
    const height=(du:number)=>land?.(...frame.at(g.u+du,-.5)) ?? 0;
    return Math.max(height(0)+(apron ? .025 : .045),height(-g.half)+.015,height(g.half)+.015);
  };
  const holes=bays.map(g=>boards(g.u,g.half,top,g.white ? 'white' : g.brown ? 'door' : 'iron',{entryLeaf:'tilting'}));
  const draw:Draw=({kit,f,v,detail})=>{
    if(apron) {
      // The first vertex sees every edge of its own half, including the
      // return at the corner of the smaller garage. No wall across the join.
      const {ring,slope,shared,levels}=apron;
      const upper=ring.map(([x,z],i)=>new Vector3(x,levels[i],z));
      const lower=ring.map(([x,z])=>new Vector3(x,115,z));
      kit.material='asphalt';
      kit.fan(upper,new Vector3(0,1,0));
      kit.material='concrete';
      kit.fan(lower,new Vector3(0,-1,0));
      for(let i=0;i<ring.length;i++) if(i!==shared) {
        const j=(i+1)%ring.length, a=upper[i], b=upper[j];
        kit.quad(a,b,lower[j],lower[i],new Vector3(b.z-a.z,0,a.x-b.x));
      }
      if(detail>1) return;
      // The standard garage bevel is only drawn on edge zero. Here the
      // double garage faces into the yard from edge two.
      if(h.seed===pair) for(const g of bays) {
        const y=h.floor+sillAt(g), a=g.u-g.half-.06, b=g.u+g.half+.06;
        const lip=(u:number,d:number)=>{
          const [x,z]=f.point(u,d);
          return new Vector3(x,d ? slope(x,z) : y,z);
        };
        const top=[lip(a,0),lip(b,0),lip(b,.32),lip(a,.32)];
        kit.loft(top.map(p=>p.clone().setY(y-.12)),top,[true,true]);
      }
    }
    kit.material=h.seed===row ? 'limeSmoke' : 'limeOld';
    if(h.seed===four) {
      kit.material='iron';
      f.block(0,11.7,v(eave-.18),v(eave-.025),0,.19);
      kit.material='limeOld';
      f.block(11.7,f.l,v(eave-.16),v(eave-.02),0,.19);
      const {u,half}=bays[2];
      kit.material='limeRose';
      f.panel(7.8,u-half-.04,v(h.foot),v(eave-.18),.008);
      f.panel(u+half+.04,11.7,v(h.foot),v(eave-.18),.008);
      f.panel(u-half-.04,u+half+.04,v(top+.04),v(eave-.18),.008);
    } else f.block(0,f.l,v(eave-.19),v(eave-.05),0,h.seed===row ? .1 : .29);
    if(detail>1) return;
    for(const g of bays) {
      const a=g.u-g.half+.06,b=g.u+g.half-.06,to=v(top-.06),bottom=v(h.floor+sillAt(g)+.06),head=g.light ? to-.27 : to;
      kit.material=g.white ? 'limeGrey' : 'dark';
      if(!detail) {
        if(g.roller) for(let y=bottom+.09;y<head;y+=.09) f.panel(a,b,y,y+.012,-.084);
        else for(let u=a+.075;u<b;u+=.085) f.panel(u,u+.016,bottom,head,-.084);
      }
      if(g.wicket) {
        kit.material='dark';
        const x=g.brown ? a+.1 : b-.92;
        for(const u of [x,x+.82]) f.block(u,u+.035,bottom,head,-.09,-.054);
        f.block(x,x+.86,head-.04,head,-.09,-.054);
      }
      if(!g.light) continue;
      kit.material='glass';
      f.panel(a,b,head,to,-.08);
      kit.material='iron';
      if(g.lattice && !detail) {
        const point=(u:number,y:number)=>{
          const [x,z]=f.point(u,-.064);
          return new Vector3(x,y,z);
        };
        const normal=new Vector3(f.n[0],0,f.n[1]);
        const n=Math.round((b-a)/.19), step=(b-a)/n;
        for(let i=0;i<n;i++) for(const y of [head,to]) {
          const x=a+step*i, other=y===head ? to : head;
          kit.quad(point(x,y),point(x+.015,y),point(x+step,other),point(x+step-.015,other),normal);
        }
      }
      for(let i=1;i<3;i++) {
        const x=a+(b-a)*i/3;
        f.block(x-.024,x+.024,head,to,-.085,-.04);
      }
      f.block(a,b,head-.03,head+.02,-.09,-.04);
    }
  };
  const rows:Record<number,Hole[]>={0:[],1:[],2:[],3:[]};
  rows[edge]=holes;
  const front=sheet(h,[eave],rows,{wall:'limeOld',band:'limeAsh',wide:.04,deep:.12,onSteps:false,frontAfar:apron ? true : undefined},draw,{},edge);
  front.rows[edge]=[holes.map((o,i)=>({...o,y0:sillAt(bays[i]),y1:top-h.floor,raisedEntry:true}))];
  return front;
}

function hillside(h:House) {
  const upper=(u:number)=>w(u,.53,98.58,99.87,{frame:'timber',grid:[2,3]});
  const lower=(u:number)=>w(u,.51,95.67,97.13,{frame:'timber',grid:[2,3]});
  const french=(u:number)=>w(u,.62,97.97,99.91,{frame:'timber',grid:[2,4]});
  // The projecting hip has the lowest eave. The first group alone (the main
  // roof extended to the balcony wall) would place its head below the windows.
  return sheet({...h,lidar:undefined},[97.92,100.11],{
    0:[],1:[],2:[upper(1.43)],3:[upper(2.94)],
    4:[lower(2.84),lower(5.75),french(2.84),french(5.75)],
    5:[],6:[boards(2.05,.51,96.98,'timber',{raisedEntry:true,y0:94.74}),upper(2.05),upper(5.36)],7:[]
  },{wall:'limeOld',band:'white',frame:'timber',wide:.075,deep:.16},d=>{
    const {kit,v}=d, f=d.side(4);
    // At the recessed leaf the ground rises 33 cm above the approach.
    const side=d.side(6);
    kit.material='stone';
    side.slab(1.42,2.68,v(94.35),v(94.74),-.16,.24);
    side.slab(1.42,2.68,v(94.29),v(94.55),.24,.51);
    balcony({...d,f},.09,f.l-.09,97.94,.98,'timber','iron',.95);
    kit.material='iron';
    for(const u of [.18,1.63,3.98,6.45,f.l-.21]) f.slab(u,u+.03,v(98.84),v(100.19),.89,.92);
    rail({...d,f},.15,f.l-.15,94.82,.85,'iron',.92);
    for(const u of [.15,f.l-.18]) {
      f.slab(u,u+.03,v(95.69),v(95.74),0,.87);
      if(d.detail<2) for(let x=.14;x<.84;x+=.14) f.slab(u,u+.02,v(94.82),v(95.7),x,x+.02);
    }
    for(const u of [.15,1.63,3.98,6.45,f.l-.15]) f.slab(u,u+.03,v(95.69),v(97.76),.83,.86);
    kit.material='limeOld';
    f.slab(0,f.l,v(h.foot-.4),v(94.64),-.03,verandaDepth);
    kit.material='limeAsh';
    f.slab(0,f.l,v(94.62),v(94.82),-.03,verandaDepth);
    kit.material='timber';
    f.slab(-.19,f.l+.19,v(100.14),v(100.29),-.05,.95);
    // Continue the measured fall across the overhang, to the laser edge.
    const line=(u:number,out:number,dy:number)=>{
      const [x,z]=f.point(u,out);
      return new Vector3(x,v(100.8-.50849*out+dy),z);
    };
    const cover=(dy:number)=>[line(-.19,-.02,dy),line(f.l+.19,-.02,dy),line(f.l+.19,.95,dy),line(-.19,.95,dy)];
    kit.material='tile';
    kit.loft(cover(-.085),cover(0),[true,true]);
  });
}

// Narrow sloping covers at the first floor line. Seen from behind, edge 2
// runs from the east end to the west. At the end house only half is covered.
function rearCover(h:House,{kit,side,v}:Parameters<Draw>[0]) {
  const f=side(2), a=.12, b=h.seed===end ? 4.55 : f.l-.13, out=h.seed===end ? 1.53 : 1.19;
  const point=(u:number,d:number,y:number)=>{
    const [x,z]=f.point(u,d);
    return new Vector3(x,v(y),z);
  };
  const skin=(y:number)=>[point(a,-.01,y),point(b,-.01,y),point(b,out,y-.29),point(a,out,y-.29)];
  kit.material='limeGrey';
  kit.loft(skin(121.48),skin(121.57),[true,true]);
  kit.material='iron';
  f.slab(a,b,v(121.14),v(121.2),out-.08,out);
  for(const u of [a,b-.06]) f.slab(u,u+.06,v(117),v(121.19),out-.07,out-.01);
  if(h.seed!==pale) return;
  // The lower plane lies over the yard, clear of the main house. No photo
  // establishes closed walls under it, so only its covering and supports.
  const x=1.1,t=f.l-.43;
  kit.material='limeAsh';
  f.slab(x,t,v(118.97),v(119.07),1.24,4.7);
  kit.material='iron';
  for(const u of [x+.04,t-.12]) for(const d of [1.32,4.54])
    f.slab(u,u+.08,v(116.38),v(118.99),d,d+.08);
}

function cottages(h:House) {
  const l=plan(h.outline!).l, left=.19*l, right=.806*l, entry=l*.485;
  const open=h.seed===pale, wall=h.seed===orange ? 'render' : 'limeOld';
  const shade=(u:number,half:number,sill:number,head:number,drop:number)=>w(u,half,sill,head,
    {frame:'timber',pane:'casement',rollerDrop:drop,rollerFinish:'white',rollerSlit:'limeGrey'});
  const front=[shade(left,.66,119.78,121.07,.95),boards(entry,.47,121.12,open ? 'timber' : 'dark'),
    shade(right,.72,119.78,121.07,.98),shade(left,.62,122.42,123.67,open ? .46 : .97),
    shade(right,.68,121.61,123.67,open ? .33 : .93)];
  // Keep the provisional windows on the hidden gable and rear elevations.
  // The new survey covers only the street and the roof.
  return sheet(h,[121.57,124.4],{0:front},{wall,wide:.045,band:wall,deep:.12,frame:'timber'},d=>{
    const {kit,f,v}=d;
    balcony(d,right-.98,right+.98,121.58,.65,'white','iron',.88);
    if(open) {
      kit.material='timber';
      f.panel(right-.64,right+.64,v(121.63),v(122.24),-.065);
      kit.material='door';
      f.block(right-.021,right+.021,v(121.63),v(122.24),-.07,-.04);
      kit.material='glass';
      f.panel(entry-.08,entry+.08,v(119.94),v(120.99),-.06);
    }
    kit.material='white';
    for(const o of front) if(o.pane!=='door') f.block(o.u-o.half-.108,o.u+o.half+.108,v(o.y1),v(o.y1+.25),0,.095);
    const at=(u:number,out:number,y:number)=>{
      const [x,z]=f.point(u,out);
      return new Vector3(x,v(y),z);
    };
    const hood=(a:number,b:number,y:number)=>[at(a,-.02,y),at(b,-.02,y),at(b,.87,y-.32),at(a,.87,y-.32)];
    kit.material='tile';
    kit.loft(hood(entry-.82,entry+.82,121.42),hood(entry-.82,entry+.82,121.50),[true,true]);
    if(!d.detail) {
      kit.material='tilePale';
      for(let i=0;i<9;i++) {
        const u=entry-.78+i*.19;
        kit.loft(hood(u,u+.065,121.49),hood(u+.012,u+.053,121.535),[true,true]);
      }
    }
    kit.material='white';
    f.block(0,f.l,v(124.01),v(124.1),0,.22);
    rearCover(h,d);
  });
}

export function bairro597(h:House,look:Look,ground?:Ground):Look {
  if (!aligned(h) || h.front || !h.lidar?.compound) return look;
  const base=ground ? (x:number,z:number)=>ground(x,z)-h.floor : look.land;
  const apron=apron597Plan(h,2026);
  const land=apron ? (x:number,z:number)=>inRing(x,z,apron.ring)
    ? Math.max(base?.(x,z) ?? -Infinity,apron.slope(x,z)-h.floor) : base?.(x,z) ?? 0 : base;
  const front=h.seed===villa ? hillside(h) : terrace.has(h.seed) ? cottages(h) : garage(h,land,apron);
  return {...dress(h,look,front),land,lowerStoreys:0,measuredStoreys:true,seam:undefined,parapet:undefined,seenDoors:'pavement'};
}
