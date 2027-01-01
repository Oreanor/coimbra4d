import { Vector3 } from 'three';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { uncut } from './uncut.ts';
import { plan, rise, type Line } from './surveyKit.ts';
import { door, each, french, head, pane, sheet, shop, stepBack, whole, type Wall } from './vieira523.ts';

// Rua Rui Braga Carrington da Costa in Santa Clara, 2026 (ticket 526).
// Fronts off the Street View of 2018-2026, roofs off the laser of 2024 and the orthophoto of 2025.
// See dossiers/today/rua-rui-braga-carrington-da-costa/round-526.md. Heights are over the sea, metres along a wall from its left end.

type Roof=[had:number|undefined,eaves:number,ridge:number,slopes:RoofPlane[],groups?:number[][],finish?:CompoundRoof['finish'],house?:Partial<House>];
/** Roofs measured in the laser, planes from the first corner of the plot. First the eave the house had. */
const roofs:Record<number,Roof>={
  // The blocks of flats.
  1871946547:[116.9,116.8,118.9,[[-.02,-.374,116.78],[.024,.371,120.9]],undefined,'slate'],
  // 1572. An attic under a cross gable stands on the rear slope.
  1080952961:[103.3,102.75,105.5,[[-.002,-.4,102.75],[0,.389,108.14],[.2,0,104.09],[-.2,0,106.81],[8,0,89.6],[-8,0,192],[0,8,216]],[[0,1],[0,2,3,4,5,6]]],
  1883657590:[101,101.3,103.9,[[-.004,-.466,101.3],[-.462,.007,101.09],[.483,-.001,107.1],[.009,.449,107.88],[0,0,100.9]],[[0,1,2,3],[4]]],
  // 2251. The western half stands 0.6 m higher.
  1577459248:[105.7,105.1,108.4,[[-.008,.329,105.07],[-.008,-.33,109.9],[-.008,.329,105.7],[-.008,-.33,110.5],[-8,0,55.8]],[[0,1],[2,3,4]]],
  1304817460:[99.2,98.95,101.1,[[-.006,.349,98.95],[.011,-.531,103.87],[-.49,-.045,98.96],[.49,0,105.4]]],
  203695560:[101.5,100.85,103.9,[[-.007,.525,100.85],[.007,-.55,107.44],[-.53,-.005,100.86],[.607,.053,109.78]]],
  829654238:[94.2,93.2,96.9,[[.462,.309,93.16],[-.237,-.17,98.98]]],
  1382355240:[108.1,108.2,109.9,[[-.222,-.079,111.4],[.22,.076,108.46],[0,0,107.7]],[[0,1],[2]]],
  // Low houses and sheds.
  1457352323:[undefined,106.6,107.8,[[-.142,.153,107.76]],undefined,undefined,{floors:1,floor:103.9}],
  244235811:[undefined,101.5,102.7,[[-.162,.036,101.48]]],
  745128898:[undefined,94.8,97,[[-.066,-.044,96.88]],undefined,'slate',{floor:93}],
  916089862:[undefined,96,96,[[.031,-.065,96.23]],undefined,'slate',{floor:93}],
  66837856:[undefined,94.8,97.2,[[-.164,-.091,97.26]],undefined,'slate',{floor:91.9}],
  935049825:[undefined,93.6,94.4,[[-.086,.126,94.44]],undefined,'slate'],
  1315156298:[95.3,94.5,95.9,[[.17,-.255,94.39]]],
  748025192:[98.6,98.6,98.6,[[0,0,98.6]],undefined,'gravel'],
  345278540:[96.4,96.3,96.5,[[.035,-.034,96.53]],undefined,'red'],
  384696559:[undefined,96.7,96.7,[[0,0,96.7]],undefined,'gravel'],
  1155481990:[undefined,93.8,93.8,[[0,0,93.83]],undefined,'slate'],
  1398723511:[98.6,98.6,98.6,[[0,0,98.6]],undefined,'red'],
  1518412554:[102.4,102.6,103.2,[[.051,0,102.82],[-.082,-.003,103.72]],undefined,'white'],
  1747289683:[undefined,105.9,106.7,[[-.318,-.151,107.29],[.323,.062,105.79]]],
  2130328244:[undefined,112.1,112.5,[[-.051,.058,112.57]],undefined,'red'],
  // Garages cut into the slope: the roof lies level with the garden behind, the doors stand on the yard below.
  784804122:[undefined,97.2,97.2,[[0,0,97.2]],undefined,'slate',{floor:94.5}],
  227903674:[undefined,103,103,[[0,0,103.05]],undefined,'slate',{floor:100.4}],
  1323471569:[undefined,102.2,103.1,[[-.044,-.126,103.19]],undefined,'slate',{floor:99.5}],
};
/** Fronts that stand back from the line of the map, off the edge of the roof in the laser less its overhang. */
const back:Record<number,number>={1871946547:1.2,1454542546:1,1080952961:1,758878522:.6,1467565407:3};

/** Chimneys off the laser. */
const stacks:Record<number,CompoundRoof['caps']>={203695560:[{ring:[[-1081.2,1016.9],[-1080.5,1016.9],[-1080.5,1017.6],[-1081.2,1017.6]],plane:[0,0,104.8],chimney:true}],
  1080952961:[{ring:[[-1101.7,979.3],[-1100.8,979.3],[-1100.8,980.9],[-1101.7,980.9]],plane:[0,0,106.1],chimney:true}]};

const was=(h:House,eaves?:number)=>h.lidar?.eaves===eaves && !h.front && !h.lidar?.compound && !h.lidar?.parts;
const body=(h:House):House=>{
  const r=h.outline; if(!r) return h;
  const own=roofs[h.seed];
  if(own) { const [had,eaves,ridge,slopes,groups=[slopes.map((_,i)=>i)],finish,house]=own;
    return was(h,had) ? {...h,...house,lidar:{eaves,ridge,compound:{slopes,groups,...(finish && {finish}),...(stacks[h.seed] && {caps:stacks[h.seed]})}}} : h; }
  const mid:P=[r.reduce((s,p)=>s+p[0],0)/r.length,r.reduce((s,p)=>s+p[1],0)/r.length], line=(k:number):Line=>[r[k],r[(k+1)%r.length]], s=plan(r);
  const roof=(eaves:number,ridge:number,slopes:RoofPlane[],groups:number[][]=[slopes.map((_,i)=>i)],more:Partial<CompoundRoof>={},house:Partial<House>={}):House=>({...h,...house,lidar:{eaves,ridge,compound:{slopes,groups,...more}}});
  switch(h.seed) {
    // 2138. The four planes it had, up to the wall itself.
    case 758878522: return was(h,104.13) && h.lidar?.planes ? roof(105,107.3,h.lidar.planes) : h;
    // 1055. The rear slope of the western half stands a metre higher, and over the end by the aqueduct the front one as well.
    case 1467565407: return was(h,111.8) ? roof(110.9,115.7,[[-.01,-.375,110.86],[.004,.322,117.65],[.009,.305,118.77],[-.01,-.375,112.3],s.pitch(113+8*3.7,0,-8),s.pitch(113+8*9.6,0,-8),s.pitch(113-8*8.9,8)],[[0,1],[2,3,4],[2,5,6]]) : h;
    // 859. A wing on the yard under a cross gable.
    case 1623835892: { const e=plan(r,6); return was(h,99.8) ? roof(99.1,101.6,[[-.274,-.183,100.03],[.268,.182,103.02],e.pitch(99.4,0,.36),e.pitch(103.1,0,-.36),e.pitch(98.9,.6)],[[0,1],[0,2,3,4]],{},{floor:87.3}) : h; }
    // 570, the school. A gable, and a lean-to along the yard under its rear eave.
    case 1843789889: return was(h,112.5) ? roof(113.9,115.4,[[-.351,-.281,113.87],[.337,.269,117.08],s.pitch(113+8*7.3,-8),[.23,.184,112.94]],[[0,1,2],[3]],{caps:[{ring:s.box(8,26,7.3,9),plane:[.087,.077,114.3],finish:'tile'}]}) : h;
    // 1923. Two flat roofs, the southern one higher.
    case 219805321: return was(h,108.9) && r.length===9 ? {...h,lidar:{eaves:109.96,ridge:109.96,parts:[
      {ring:[r[0],r[1],r[2],r[3],r[4],r[8]],edges:[0,1,2,3,-1,8],eaves:109.2,ridge:109.2,planes:[[0,0,109.2]],finish:'slate'},
      {ring:[r[4],r[5],r[6],r[7],r[8]],edges:[4,5,6,7,-1],eaves:109.96,ridge:109.96,planes:[[0,0,109.96]],finish:'gravel'}]}} : h;
    // 2931. A ridge along the street, hipped towards the crossing, a raised part on the yard.
    case 937755232: return was(h,89.7) ? roof(89.9,91.7,[[.394,.332,90.48],[-.277,-.245,92.55]],undefined,{caps:[{ring:plan(r,3).box(8,11.3,.6,3.8),plane:[0,0,91.55],finish:'tile'}]}) : h;
    // 5045. Hipped all round.
    case 449341874: return was(h,112.8) ? roof(112.8,114.2,[0,2,3,4,5].map(k=>rise(r[0],line(k),mid,112.7,.27))) : h;
    // 3023. Low on the east, the main part under sheets, white on the north and red on the south.
    case 98289281: return was(h,113.8) ? roof(113.2,115.4,[[0,0,113.2]],[[0]],{finish:'white',caps:[{ring:s.box(.05,7.4,.05,7.2),plane:[0,0,115.4],finish:'white'},{ring:s.box(7.4,13.7,.05,7),plane:[0,0,115.4],finish:'red'}]}) : h;
    // 2151. A garage storey with a terrace over it; behind the terrace a storey under two low pyramids.
    case 1992329892: {
      if(!was(h,112.6) || r.length!==12) return h;
      const on=(a:P,b:P,d:number):P=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l]; }, p=on(r[1],r[2],1.8), q=on(r[0],r[11],1.8), e=plan([q,p,r[2],r[11]]);
      const tent=(d0:number,d1:number,top:number)=>[e.pitch(112.9-.33*d0,.33),e.pitch(112.9+.33*d1,-.33),e.pitch(112.9,0,.33),e.pitch(112.9+.33*8.4,0,-.33)].map(([a,b,c]):RoofPlane=>[a,b,Math.min(c,top+99)]);
      return {...h,lidar:{eaves:112.9,ridge:114.1,parts:[
        {ring:[r[0],r[1],p,q],edges:[0,1,-1,11],eaves:109.15,ridge:109.15,planes:[[0,0,109.15]],finish:'gravel',storeys:[2.02]},
        {ring:[q,p,...r.slice(2)],edges:[-1,1,2,3,4,5,6,7,8,9,10,11],eaves:112.9,ridge:114.1,planes:[[0,0,112.9],...tent(.8,8.8,114),...tent(11.5,19.5,114)],groups:[[0],[1,2,3,4],[5,6,7,8]],finish:'gravel',storeys:[2.02,3.75]},
      ]}};
    }
  }
  return h;
};
export const carrington526House=(h:House):House=>{
  const to=body(h); if(!to.outline || (to===h && !(back[h.seed] && h.lidar?.compound))) return h;
  const own=stepBack(to,back[h.seed]), y=back[h.seed] && head(own);
  return y ? {...own,lidar:{...own.lidar!,eaves:Math.round(y*100)/100}} : own;
};

/** A boxed balcony: a slab and a solid parapet from a to b. */
const tub=(kit:MeshKit,f:Wall,a:number,b:number,y:number,out:number,wall:string,high=1.05)=>{
  kit.material=wall; f.block(a,b,y-.18,y,0,out); f.block(a,b,y,y+high,out-.1,out); for(const u of [a,b-.1]) f.block(u,u+.1,y,y+high,0,out-.1);
};
/** A slab with an iron rail, bars only from near by. */
const rail=(kit:MeshKit,f:Wall,a:number,b:number,y:number,out:number,iron:string,detail:number,slab='white')=>{
  kit.material=slab; f.block(a,b,y-.18,y,0,out);
  kit.material=iron; for(const t of [.1,.95]) f.block(a,b,y+t,y+t+.05,out-.06,out-.01);
  for(const u of [a,b-.05]) for(const t of [.1,.95]) f.block(u,u+.05,y+t,y+t+.05,0,out-.06);
  const n=Math.round((b-a)/(detail>1 ? 1.2 : .16)); for(let i=0;i<=n;i++) f.block(a+(b-a-.03)*i/n,a+(b-a-.03)*i/n+.03,y,y+.95,out-.05,out-.02);
};
/** 2547. The stair on the west wall: up along it to a landing at the far end, back outside to the gallery of the second storey, on along the wall to the third. */
const climb=(kit:MeshKit,f:Wall,v:(sea:number)=>number,detail:number)=>{
  const at=(u:number,y:number,d:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,v(y),z); }, n=new Vector3(f.n[0],0,f.n[1]);
  const flight=(u0:number,y0:number,u1:number,y1:number,d0:number,d1:number,solid:boolean)=>{
    const k=Math.round(Math.abs(y1-y0)/(detail>1 ? .55 : .19)), s=(u1-u0)/k, t=(y1-y0)/k;
    kit.material='limeOld'; for(let i=0;i<k;i++) { const a=u0+i*s, y=y0+(i+1)*t; f.block(Math.min(a,a+s),Math.max(a,a+s),v(y-t-.22),v(y),d0,d1); }
    if(solid) { kit.material='limeCream'; kit.beam(at(u0,y0+.1,d1),at(u1,y1+.1,d1),.1,.75,new Vector3(0,1,0)); }
    kit.material='iron'; kit.beam(at(u0,y0+.95,d1-.05),at(u1,y1+.95,d1-.05),.05,.05,n); if(detail<2) for(let i=0;i<=5;i++) { const u=u0+(u1-u0)*i/5,y=y0+(y1-y0)*i/5; f.block(u-.02,u+.02,v(y),v(y+.95),d1-.07,d1-.03); }
  };
  const deck=(a:number,b:number,y:number,d0:number,d1:number)=>{ kit.material='limeCream'; f.block(a,b,v(y-.3),v(y),d0,d1); };
  flight(.4,91,6.8,93.5,.05,1.05,true); deck(6.8,8.2,93.5,0,2.2); flight(6.8,93.5,4.5,95,1.2,2.2,true); deck(1.7,4.5,94.95,0,2.2); flight(3.6,95,6.5,98.3,.05,1.05,true); deck(6.5,8.2,98.3,0,1.1);
  kit.material='limeCream'; for(const [u,d,y] of [[1.9,1.95,94.7],[4.3,1.95,94.7],[8,1.95,93.3]]) f.block(u-.12,u+.12,v(90.5),v(y),d-.12,d+.12); f.block(7.9,8.15,v(93.5),v(98),.85,1.1);
  f.block(1.7,4.5,v(94.95),v(95.4),2.1,2.2); f.block(1.7,1.8,v(94.95),v(95.4),0,2.1); f.block(8.1,8.2,v(93.5),v(94.4),0,2.2); f.block(8.1,8.2,v(98.3),v(99.2),0,1.1); f.block(6.5,8.2,v(98.3),v(99.2),1,1.1);
  kit.material='iron'; f.block(1.7,4.5,v(95.9),v(95.95),2.12,2.17); f.block(1.72,1.77,v(95.9),v(95.95),0,2.12); if(detail<2) for(let i=0;i<=6;i++) f.block(1.72+i*.45,1.76+i*.45,v(95.4),v(95.9),2.12,2.16);
};
/** The wide pale eave of the blocks of flats. */
const eave=(kit:MeshKit,f:Wall,y:number,out:number,a=0,b=f.l)=>{ kit.material='white'; f.block(a,b,y-.22,y,0,out); };
/** Wide glass doors onto a balcony. */
const slide=(u:number,half:number,y:number,top:number)=>w(u,half,y+.05,top,{grid:[2,1],own:true});

const sheets:Record<number,(h:House)=>Front>={
  // 1710. Five storeys, boxed balconies at both ends, two pairs of windows between; gates and shops below.
  1871946547:h=>{ const ys=[105.4,108.4,111.4,114.4];
    return sheet(h,[...ys,117.2],{0:[w(1.05,.95,103.2,104.8,{pane:'plain'}),w(4,1.15,103,104.7,{pane:'plain'}),shop(7.07,1,104.6),shop(10.3,1.85,104.8),w(13.5,.65,102.7,104.4,{pane:'plain'}),door(16,.9,104.5,{colour:'limeGrey',blind:true}),
      ...ys.flatMap(y=>[...each([4.64,6.36,10.67,12.23],u=>w(u,.53,y+1.05,y+2.2,{pane:'plain',rollerDrop:.3})),slide(1.3,.95,y,y+2.2),slide(16,.95,y,y+2.2)])]},
      {wall:'limeOld',band:'white',wide:.05},({kit,f,v})=>{ for(const y of ys) { tub(kit,f,.1,2.5,v(y),1,'white'); tub(kit,f,14.8,f.l-.1,v(y),1,'white'); } eave(kit,f,v(117.2),1.1); }); },
  // 1055. Three storeys carried out a metre over the gates: wide windows in rows, loggias at the east corner and in two bays.
  // The wall of the map is that of the ground storey; what hangs before it is built up of bands, piers and panes.
  1467565407:h=>{ const ys=[102.6,105.7,108.8], foot=102.25, l=plan(h.outline!).l, corner=15.2;
    const voids:[number,number][][]=[[[9.5,11.9],[corner,l]],[[.5,3.1],[corner,l]],[[corner,l]]];
    const bays:[number,number,number][]=[[1.8,1.3,0],[5.2,.75,.9],[7.8,1.05,.5],[10.7,1.1,0],[13.3,.95,.7]];
    return sheet(h,[...ys,112.3],{0:[door(1.6,1.4,102.1,{colour:'doorGreen',glazed:true}),door(4.8,1.25,101.8,{colour:'doorGreen',blind:true}),shop(7.7,1.1,101.8),door(9.9,.5,101.9,{glazed:true,colour:'white'}),door(12.7,1.3,101.9,{colour:'doorGreen',blind:true}),door(16,1.3,101.9,{colour:'doorGreen',blind:true}),
      ...ys.flatMap((y,i)=>voids[i].map(([a,b])=>slide((a+b)/2,(b-a)/2-.35,y,y+2.25)))]},
      {wall:'limeCream',band:'limeCream',wide:.04},({kit,f,v,detail})=>{
        const out=1, c=h.lidar!.compound!, r0=h.outline![0], at=(u:number,d:number,k:number,lift:number)=>{ const [x,z]=f.point(u,d), [a,b,y]=c.slopes[k]; return new Vector3(x,v(y+a*(x-r0[0])+b*(z-r0[1]))+lift,z); };
        kit.material='white'; f.block(0,f.l,v(foot),v(ys[0]),0,out+.02);
        for(const [i,y] of ys.entries()) {
          const gaps=[...voids[i]].sort((p,q)=>p[0]-q[0]), solid=(a:number)=>!gaps.some(([p,q])=>a>p && a<q);
          kit.material='limeCream';
          let from=0; for(const [a,b] of [...gaps,[f.l,f.l] as [number,number]]) { if(a>from) f.block(from,a,v(y),v(y+1.05),0,out); from=b; }
          for(const [a,b] of gaps) { f.block(a,b,v(y),v(y+1.05),out-.1,out); if(b>f.l-.01) f.block(b-.1,b,v(y),v(y+1.05),0,out-.1); }
          const lights=bays.filter(([u])=>solid(u)), cuts=[...lights.map(([u,half])=>[u-half,u+half]),...gaps,[f.l,f.l]].sort((p,q)=>p[0]-q[0]);
          from=0; for(const [a,b] of cuts) { if(a>from+.01) f.block(from,a,v(y+1.05),v(y+2.3),0,out); from=b; }
          if(ys[i+1]) f.block(0,f.l,v(y+2.3),v(ys[i+1]),0,out);
          for(const [u,half,roll] of lights) { pane(kit,f,u,half-.06,v(y+1.11),v(y+2.24),out-.16); kit.material='white';
            if(roll) f.block(u-half+.02,u+half-.02,v(y+2.24-roll),v(y+2.28),out-.16,out-.08); if(detail<2) for(const t of half>1 ? [-half/3,half/3] : [0]) f.block(u+t-.03,u+t+.03,v(y+1.08),v(y+2.24),out-.12,out-.09); }
        }
        // The roof runs on over it, a metre higher at the end by the aqueduct.
        kit.material='limeCream'; for(const [a,b,k] of [[0,3.7,3],[3.7,f.l,0]] as const) f.block(a,b,v(ys[2]+2.3),at(a,out,k,-.05).y,0,out);
        // The wedges between the wall and the roof that climbs over it, at both ends.
        for(const [e,k,o] of [[0,3,1],[f.l,0,-1]] as const) { const q=at(e,out,k,-.05), low=at(e,-.3,k,-.05).setY(q.y); kit.tri(q,low,at(e,-.3,k,-.05),at(e,0,0,0).sub(at(e+o,0,0,0)).setY(0)); }
        { const p=(d:number,k:number)=>at(3.7,d,k,k ? .06 : -.06); const n=p(0,0).sub(at(4.7,0,0,-.06)).setY(0).negate(); for(const side of [n,n.clone().negate()]) kit.quad(p(out+.8,0),p(-.3,0),p(-.3,3),p(out+.8,3),side); }
        for(const [a,b,k] of [[-.3,3.7,3],[3.7,f.l+.3,0]] as const) { const n=new Vector3(0,1,0);
          kit.material='tile'; kit.quad(at(a,out+.8,k,.06),at(b,out+.8,k,.06),at(b,-.3,k,.06),at(a,-.3,k,.06),n);
          kit.material='white'; kit.quad(at(a,out+.8,k,-.06),at(b,out+.8,k,-.06),at(b,0,k,-.06),at(a,0,k,-.06),n.clone().negate()); kit.quad(at(a,out+.8,k,-.06),at(b,out+.8,k,-.06),at(b,out+.8,k,.06),at(a,out+.8,k,.06),new Vector3(f.n[0],0,f.n[1])); }
        if(detail<2) { kit.material='ironWhite'; f.block(8.75,8.83,v(102.55),v(111.6),out,out+.08); }
      }); },
  // 986. Blue belts under the windows, a loggia in the middle, a canopy on struts over the door, black tiles at the foot.
  1454542546:h=>{ const us=[2,5.4,14.7,18.1], ys=[100.6,103.7];
    return sheet(h,[100.6,103.7,106.9],{0:[...each(us,u=>w(u,1,98.7,99.6,{grid:[2,1],rollerDrop:.4})),door(10.6,.65,99.5,{glazed:true,colour:'white'}),...each([8.3,12.4],u=>w(u,.65,98.7,99.6,{pane:'plain'})),
      ...ys.flatMap(y=>[...each(us,u=>w(u,1,y+1.1,y+2.05,{grid:[2,1],rollerDrop:.4})),...each([8.6,11.5],u=>slide(u,1,y,y+2.1))])]},
      {wall:'limePeach',band:'white',wide:.04},({kit,f,v,detail})=>{
        for(const [a,b] of [[.25,6.8],[13.3,f.l-.25]]) {
          kit.material='dark'; f.block(a,b,v(97),v(98.6),0,.05);
          kit.material='limeSky'; f.block(a,b,v(99.75),v(101.6),0,.08); f.block(a,b,v(102.8),v(104.7),0,.08);
          kit.material='graniteDark'; f.block(a,b,v(105.85),v(106.6),0,.05); }
        for(const y of ys) { rail(kit,f,7,13.1,v(y),1.1,'ironWhite',detail); kit.material='limePeach'; f.block(9.98,10.12,v(y),v(y+2.6),0,1); }
        kit.material='white'; f.block(8.2,12.4,v(100),v(100.15),0,1.9);
        kit.material='iron'; for(const u of [8.9,11.7]) { f.block(u,u+.06,v(97),v(100),1.2,1.26); f.block(u+.2,u+.26,v(97),v(100),1.6,1.66); }
      }); },
  // 2138. Yellow with white balconies, open corners at the right end.
  758878522:h=>{ const ys=[98.8,101.9];
    return sheet(h,[98.8,101.9,105],{0:[...each([3.6,9.6],u=>w(u,1,96.7,97.7,{pane:'plain',rollerDrop:.5})),w(13.4,1,96.7,97.7,{pane:'plain',rollerDrop:.6}),
      ...ys.flatMap(y=>[slide(3.6,.95,y,y+2.1),...each([5.85,6.95],u=>w(u,.42,y+.9,y+2.1,{pane:'plain'})),slide(9.6,1.1,y,y+2.1),slide(13.4,1.1,y,y+2.1)])]},
      {wall:'yellow',band:'white',wide:.05},({kit,f,v,detail})=>{ for(const y of ys) { rail(kit,f,2.4,11.4,v(y),1,'ironWhite',detail); tub(kit,f,11.8,f.l-.05,v(y),.35,'yellow',.95); }
        kit.material='white'; f.block(11.45,11.8,v(98.6),v(104.7),0,1); f.block(f.l-.3,f.l,v(94.5),v(104.7),0,.36); }); },
  // 1572. Pink; a grey middle with two columns of boxed balconies over two doors.
  1080952961:h=>{ const ys=[96.8,99.8];
    return sheet(h,[96.8,99.8,103.1],{0:[...each([1.8,13.4],u=>w(u,.82,95,96.3,{grid:[2,1]})),...each([5.2,9.6],u=>w(u,.5,95,96.3,{pane:'plain'})),
      ...each([6.7,7.8],u=>({...door(u,.38,96.3,{raisedEntry:true,glazed:true,colour:'white'}),y0:94.3})),
      ...ys.flatMap(y=>[...each([1.8,13.4],u=>w(u,.82,y+1.1,y+2.3,{grid:[2,1]})),...each([5.85,9.2],u=>slide(u,.8,y,y+2.2))])]},
      {wall:'limeBlush',band:'white',wide:.05},({kit,f,v,detail})=>{
        kit.material='limeGrey'; f.block(4.05,4.3,v(92.5),v(102.9),0,.12); f.block(10.8,11.05,v(92.5),v(102.9),0,.12);
        for(const y of ys) { for(const [a,b] of [[4.35,7.4],[7.7,10.75]]) tub(kit,f,a,b,v(y),1,'limeGrey');
          // Fluted sheets between the windows of the ends.
          if(detail<2) { kit.material='limeRose'; for(const u of [1.8,13.4]) for(let i=0;i<8;i++) f.block(u-.8+i*.2,u-.7+i*.2,v(y-.45),v(y+1),0,.04); } }
      }); },
  // 2055. White; balconies at the right corner on stone piers.
  1883657590:h=>{ const ys=[95.4,98.6];
    return sheet(h,[95.4,98.6,101.3],{5:[...each([1.7,4.55],u=>w(u,.65,93.4,94.5,{pane:'plain',frame:'doorRed'})),w(9.2,.85,93.4,94.5,{pane:'plain',frame:'doorRed'}),
      ...ys.flatMap(y=>[...each([1.7,4.55],u=>w(u,.65,y+1,y+2.05,{pane:'plain',frame:'doorRed',rollerDrop:.4})),slide(9.2,.9,y,y+2.1)])],
      // The long wall on the lane: a door and the slits of the stair, a window on each storey, then the yard end with its porch and glazed gallery.
      0:[{...boards(7.65,.62,94.6,'timberWorn'),y0:-99},...[93.35,96.35,99.4].map((y,i)=>w(10.6,.8,y,y+(i ? 1.15 : 1.1),{grid:[3,1],frame:'timberWorn',rollerDrop:i ? .5 : 0})),
        ...each([7.2,8.05],u=>w(u,.17,95.5,97.55,{grid:[1,4]})),...each([7.2,8.05],u=>w(u,.17,98.7,100.7,{grid:[1,4]})),
        w(16,.85,92.85,94.75,{grid:[3,3]}),...each([18.05,20.05],u=>w(u,u<19 ? .88 : .8,92.95,94.75,{pane:'dark',recess:1.2,own:true})),
        ...each([16,18.05,20.05],u=>w(u,u<19 ? .88 : .8,96.2,97.95,{grid:[2,2],frame:'doorGreen',own:true})),w(16.4,.72,99.55,100.55,{grid:[3,1],frame:'timberWorn',rollerDrop:.3}),w(19.4,.6,99.55,100.55,{pane:'plain',rollerDrop:.9})]},
      {wall:'white',band:'white',wide:.05},({kit,f,v,detail,side})=>{ const g=side(0); kit.material='stoneOld'; g.block(14.5,15,v(91),v(101.1),0,.1); kit.material='red'; g.block(15,g.l,v(100.75),v(100.9),0,.12); for(const y of ys) rail(kit,f,6.4,f.l-.05,v(y),1.1,'doorGreen',detail);
        kit.material='stoneOld'; f.block(6.35,6.7,v(91),v(100.9),0,.12); f.block(f.l-.4,f.l-.05,v(91),v(100.9),0,.12); },{},5); },
  // 859. White; long balconies, the first of the right-hand ones glazed in; empty shop windows below.
  1623835892:h=>{ const ys=[90.1,93,96];
    return sheet(h,[90.1,93,96,99.1],{2:[...([[12.7,1.2],[16.1,1.4],[19.1,1.1]] as const).map(([u,half])=>w(u,half,87.9,89.65,{grid:[2,1]})),
      ...ys.flatMap((y,i)=>[...each([1.8,4.6],u=>slide(u,.85,y,y+2.1)),w(8.87,.6,y+1.05,y+2.1,{pane:'plain',rollerDrop:.6}),...(i ? [slide(13.4,.85,y,y+2.1),slide(16.1,.85,y,y+2.1)] : []),w(18.9,.6,y+1.05,y+2.1,{pane:'plain',rollerDrop:.6})])]},
      {wall:'limeOld',band:'white',wide:.05},({kit,f,v,detail})=>{
        for(const [i,y] of ys.entries()) { rail(kit,f,.2,7.5,v(y),1.2,'iron',detail); rail(kit,f,10.4,17.8,v(y),1.2,'iron',detail);
          if(!i) { kit.material='white'; f.block(10.4,17.8,v(y+2.45),v(92.8),0,1.2); for(let k=0;k<6;k++) pane(kit,f,11.05+k*1.23,.52,v(y+1.05),v(y+2.35),1.15); for(const u of [10.4,17.7]) f.block(u,u+.1,v(y),v(y+2.45),0,1.15); } }
        eave(kit,f,v(99.05),.8);
      },{},2); },
  // 996. The same house again, a little lower.
  2056700177:h=>{ const ys=[88.8,91.8,94.8];
    return sheet(h,[88.8,91.8,94.8,97.9],{0:[w(4.4,.7,87.5,88.3,{pane:'plain'}),door(6,.45,88.6,{glazed:true}),
      ...ys.flatMap((y,i)=>[...(i ? [slide(3.4,.9,y,y+2.1),slide(7.4,.9,y,y+2.1)] : []),w(12.1,.65,y+1.05,y+2.1,{pane:'plain',rollerDrop:.6}),...each([14.9,18],u=>slide(u,.85,y,y+2.1))])]},
      {wall:'limeOld',band:'white',wide:.05},({kit,f,v,detail})=>{
        for(const [i,y] of ys.entries()) { rail(kit,f,1.4,10.6,v(y),1.2,'iron',detail); rail(kit,f,13.4,f.l-.2,v(y),1.2,'iron',detail);
          if(!i) { kit.material='white'; f.block(1.4,10.6,v(y+2.5),v(91.6),0,1.2); for(let k=0;k<7;k++) pane(kit,f,2.1+k*1.3,.55,v(y+1.05),v(y+2.4),1.15); for(const u of [1.4,10.5]) f.block(u,u+.1,v(y),v(y+2.5),0,1.15); } }
      }); },
  // 2251. Pale blue; the right half stands higher, between them the grey strip of the stair with French windows.
  1577459248:h=>sheet(h,[96.5,99.25,101.85,105.1],{0:[...each([94.8,97.6,100.2,102.8],y=>w(1.2,.58,y,y+1.05,{pane:'plain'})),door(5.3,.5,95.8,{glazed:true,colour:'white'}),
      ...[96.6,99.3,101.9].map(y=>w(5.3,.48,y,y+1.85,{pane:'plain'})),...[94.4,97.3,99.9,102.5].map(y=>w(6.95,.5,y,y+(y===99.9 ? 1.7 : 1.9),{pane:'plain'})),...each([95.4,97.95,100.7,103.3],y=>w(11.1,.5,y,y+1.05,{pane:'plain'}))]},
    {wall:'blue',band:'white',wide:.05},({kit,f,v,detail})=>{
      kit.material='limeGrey'; for(const [a,b] of [[4.35,4.7],[5.85,6.35],[7.55,7.9]]) f.block(a,b,v(92.6),v(104.8),0,.06); eave(kit,f,v(105.1),.5,0,5.95); eave(kit,f,v(105.1)+.63,.5,5.95);
      kit.material='iron'; for(const [u,ys] of [[5.3,[96.6,99.3,101.9]],[6.95,[94.4,97.3,99.9,102.5]]] as const) for(const y of ys) { for(const t of [.1,.95]) f.block(u-.55,u+.55,v(y+t),v(y+t+.04),.06,.1);
        if(detail<2) for(let i=0;i<=8;i++) f.block(u-.55+i*.134,u-.53+i*.134,v(y+.1),v(y+.95),.07,.09); }
    }),
  // 3415. White with black shutters, the door in the part that stands back.
  1304817460:h=>sheet(h,[96.3,98.95],{0:[94.3,97.3].flatMap(y=>each([2.72,6.33],u=>w(u,.5,y,y+1.15))),2:[door(.75,.45,95.4),w(2.6,.45,94.3,95.45),...each([.9,2.6],u=>w(u,.4,97.3,98.45))]},
    {wall:'white',band:'white',wide:.06},({kit,f,v,side})=>{ kit.material='dark'; const g=side(2);
      for(const y of [94.3,97.3]) { for(const u of [2.72,6.33]) for(const s of [-1.02,.56]) f.block(u+s,u+s+.46,v(y),v(y+1.15),.02,.07); for(const s of [-.92,.5]) g.block(2.6+s,2.6+s+.42,v(y),v(y+1.15),.02,.07); } }),
  // 2547. Cream; balconies at both ends of the upper storeys, shop windows below.
  203695560:h=>{ const ys=[94.9,98.3];
    return sheet(h,[94.9,98.3,100.85],{0:[shop(2.2,1.3,93.8),shop(5.6,.95,93.8),door(8.86,.7,93.9,{glazed:true}),w(12.4,1.05,92.4,93.9,{pane:'plain'}),
      ...ys.flatMap(y=>[slide(2.26,.9,y,y+2.1),...each([5.7,8.87],u=>w(u,.72,y+.8,y+2.1,{grid:[2,1],rollerDrop:.3})),slide(12.4,.9,y,y+2.1)])],
      1:[w(5.3,.4,99.85,100.55,{pane:'plain'}),...([[6,94.9],[7.3,98.3]] as const).map(([u,y])=>w(u,.4,y+.05,y+2,{grid:[1,2],frame:'iron'}))]},
      {wall:'limeCream',band:'white',wide:.07},({kit,f,v,detail,side})=>{ for(const y of ys) { rail(kit,f,.3,4,v(y),.95,'iron',detail); rail(kit,f,10.6,14.3,v(y),.95,'iron',detail); } climb(kit,whole(kit,side(1)),v,detail); }); },
  // 5168. Old and narrow: three windows over four doors, a balcony at the middle one.
  829654238:h=>sheet(h,[90.4,93.2],{0:[door(.64,.36,89.8),door(1.8,.42,89.8,{glazed:true,colour:'iron'}),w(3.3,.45,88.4,89.8,{pane:'plain'}),door(4.95,.45,89.8),
      ...each([1.7,4.96],u=>w(u,.42,91.2,92.5,{pane:'plain',rollerDrop:.6})),french(3.3,.42,90.4,92.5,2.5,4.1)]},{wall:'limeCream',band:'limeOld',wide:.12},({kit,f,v})=>{ kit.material='limeOld'; f.block(0,f.l,v(92.85),v(93.1),0,.15); }),
  // 2931. One storey round the corner, white frames.
  937755232:h=>sheet(h,[89.9],{0:[door(2.3,.45,88.7),w(4.3,.45,87.6,88.9)],1:[w(1.3,.45,87.9,89.2),door(4.9,.45,89.2)]},{wall:'limeCream',band:'white',wide:.14}),
  // 570, the school. Orange below and yellow above, windows in threes in pale frames with blue sashes.
  1843789889:h=>{ const three=(us:number[],y:number)=>each(us,u=>w(u,.95,y,y+1.4,{grid:[3,1],frame:'blueSteel',rollerDrop:.3})), all=[2.2,4.55,6.9,15.3,17.7,20.1,28.5,30.85,33.2], doors=[11.1,24.3];
    return sheet(h,[110.4,113.9],{0:[...three(all,108.25),...three([...all,...doors],111.7),...doors.map(u=>door(u,.72,109.1,{colour:'rose',glazed:true}))]},{wall:'yellow',low:'orange',band:'limeCream',wide:.1},
      ({kit,f,v})=>{ kit.material='limeCream';
        // Each door stands in a pale panel, over it the pale strip goes up to the eave round a single window.
        for(const u of doors) { for(const s of [-1,1]) { f.block(Math.min(u+s*.83,u+s*1.35),Math.max(u+s*.83,u+s*1.35),v(105.5),v(109.75),0,.05); f.block(Math.min(u+s*1.06,u+s*2),Math.max(u+s*1.06,u+s*2),v(110.45),v(113.75),0,.05); }
          f.block(u-.83,u+.83,v(109.2),v(109.75),0,.05); f.block(u-1.06,u+1.06,v(110.45),v(111.58),0,.05); f.block(u-1.06,u+1.06,v(113.22),v(113.75),0,.05); }
        for(const [a,b] of [[1.1,8],[14.2,21.2],[27.4,34.3]]) for(const y of [108.05,109.75,111.5,113.2]) f.block(a,b,v(y),v(y+.12),0,.12); }); },
  // 2151. Two garage gates and a door; over them a terrace behind glass and a wide window.
  1992329892:h=>sheet(h,[109.15,112.9],{0:[door(2.2,1.2,109,{colour:'limeSmoke',blind:true}),door(5.3,1.2,109,{colour:'limeSmoke',blind:true}),door(7.8,.4,109,{colour:'limeSmoke',blind:true})]},{wall:'limeCream',low:'limeGrey',band:'limeGrey',wide:0},
    ({kit,f,v})=>{ kit.material='glassFrost'; f.slab(.1,f.l-.1,v(109.2),v(110.15),-.12,-.08); kit.material='limeSmoke'; f.slab(.1,f.l-.1,v(110.15),v(110.2),-.14,-.06);
      for(const u of [2.6,4.3,6]) pane(kit,f,u,.78,v(109.3),v(111.8),-1.79,'dark'); },{parts:true}),
  // 5045. Orange and narrow.
  449341874:h=>sheet(h,[110.2,112.7],{0:[w(1.25,.55,108.4,109.6,{pane:'plain',rollerDrop:.8}),door(2.5,.42,109.6,{colour:'white'}),w(1.7,.6,111.1,112.4,{pane:'plain',rollerDrop:.5,rollerFinish:'doorGreen'})]},{wall:'orange',band:'white',wide:.06}),
};
export const carrington526Seeds=Object.keys(sheets).map(Number);
/** See uncut.ts. */
const cut:Record<number,P[]>={244235811:[[-1172.94,1032.41]]};
export const carrington526=(h:House,look:Look):Look=>{
  const own=sheets[h.seed];
  if(!own || h.front || (!h.lidar?.compound && !h.lidar?.parts)) return uncut(h,look,cut);
  return uncut(h,{...dress(h,look,own(h)),seam:undefined,parapet:undefined},cut);
};
