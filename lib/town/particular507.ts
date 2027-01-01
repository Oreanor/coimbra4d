import { Vector3 } from 'three';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { uncut } from './uncut.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { inset, plan, rise, turned, type Line } from './surveyKit.ts';
import { withFloor } from './montarroio506.ts';

// Rua Particular à Travessa de Montarroio, the lower Travessa de Montarroio and Pátio da Inquisição, 2026 (ticket 507).
// Fronts off the Street View of 2020, January 2023 and June 2026, roofs off the laser of 2024 and the orthophoto of 2025.
// See dossiers/today/rua-particular-a-travessa-de-montarroio/round-507.md. Heights below are over the sea: the storeys are cut out of them.

/** What each roof was before, so that a later survey is never overwritten. */
const was=(h:House,eaves?:number)=>h.lidar?.eaves===eaves && !h.front && !h.lidar?.compound && !h.lidar?.parts;
const cap=([x,z]:P,half:number,top:number)=>({ring:turned([[x-half,z-half],[x+half,z-half],[x+half,z+half],[x-half,z+half]]),plane:[0,0,top] as RoofPlane,chimney:true});

export const particular507House=(h:House):House=>{
  const r=h.outline; if(!r) return h;
  const line=(k:number):Line=>[r[k],r[(k+1)%r.length]], mid:P=[r.reduce((s,p)=>s+p[0],0)/r.length,r.reduce((s,p)=>s+p[1],0)/r.length];
  const roof=(eaves:number,ridge:number,slopes:RoofPlane[],groups:number[][],more:Partial<CompoundRoof>={},house:Partial<House>={}):House=>
    ({...h,...house,lidar:{eaves,ridge,compound:{slopes,groups,...more}}});
  switch(h.seed) {
    // 3653. A low gable, the storey over the garage in its end wall.
    case 290631167: return was(h) ? roof(49.1,51.2,[[.317,-.35,49.09],[-.261,.28,52.96]],[[0,1]],{},{floors:2}) : h;
    // 4601. One storey on an angle: a gable with a white edge to the steps, hips at the two other ends.
    case 1289537702: {
      if(!was(h) || r.length!==6) return h;
      const hip=(k:number)=>rise(r[0],line(k),mid,49.85,.75);
      return roof(49.8,52.6,[[.527,-.319,49.8],[-.544,.317,55.58],[-.44,-.727,55.52],[.547,-.29,47.53],hip(3)],[[0,1,2],[1,3,4]],
        {panels:[{kind:'skylight',corner:[-234.6,-378.1],across:[.45,.75],up:[.85,-.52]},{kind:'skylight',corner:[-230.2,-375.7],across:[.44,-.25],up:[-.29,-.52]}]},{floors:1});
    }
    // 5672. A low gable in the yard below. The laser has it at 39.7-41.5 m, under the wall of the terrace beside it.
    case 75132075: return was(h) ? withFloor(roof(40,41.5,[[.309,-.214,42.6],[-.415,.288,39.7]],[[0,1]],{},{floors:1}),36.9) : h;
    // 3350. The house stands back behind a low red roof over the cars.
    case 858365670: {
      if(!was(h,52.7) || r.length!==6) return h;
      const [a,b,c,e,f,g]=r, {n}=plan([b,c,e]), {u:v}=plan([f,g,a]);
      // The street wall of the house goes on through the plot to the side wall.
      const t=((b[0]-g[0])*n[0]+(b[1]-g[1])*n[1])/(v[0]*n[0]+v[1]*n[1]), p:P=[g[0]+v[0]*t,g[1]+v[1]*t];
      return {...h,lidar:{eaves:53.35,ridge:55.8,parts:[
        {ring:[g,p,c,e,f],edges:[-1,1,2,3,4],eaves:53.35,ridge:55.8,planes:[[.4,-.242,53.4],[-.551,.322,59.1]],over:[[0,49.9]],storeys:[50.28-h.floor,3.07]},
        {ring:[a,b,p,g],edges:[0,1,-1,5],eaves:48.45,ridge:49.7,planes:[[.208,-.123,48.44]],storeys:[48.45-h.floor]},
      ]}};
    }
    // 7924 and 5980. A flat white roof and a flat tiled one.
    case 415858969: return was(h) ? roof(53.8,53.8,[[0,0,53.8]],[[0]],{finish:'white'}) : h;
    case 1972117800: return was(h,56.3) ? roof(56.1,56.5,[[-.054,.035,56.44]],[[0]],{finish:'tile'}) : h;
    // 3264. A flat gable along the street.
    case 200124045: return was(h) ? roof(55.1,56.6,[[.241,-.161,55.06],[-.231,.157,58.07]],[[0,1]],{},{floors:2}) : h;
    // 1940. The villa keeps 2.4 m from the wall of the street; a tower of six sides at its north-west corner.
    case 1325608673: {
      if(!was(h,50.3) || r.length!==7) return h;
      const ring=inset(r,[2.4,0,0,0,0,0,0]).map(([x,z]):P=>[Math.round(x*10)/10,Math.round(z*10)/10]), [a,b]=ring, side=plan(ring), l=side.l;
      const o=ring[0], main=ring.reduce((s,q)=>[s[0]+q[0]/ring.length,s[1]+q[1]/ring.length] as P,[0,0] as P);
      const on=(k:number,y:number,by:number)=>rise(o,[ring[k],ring[(k+1)%ring.length]],main,y,by);
      const at=side.at, along=(k:number):P=>[side.u[0]*k,side.u[1]*k], into=(k:number):P=>[side.n[0]*k,side.n[1]*k];
      // Three sides of the tower are the walls of the plot; its eaves and top off the laser: 53.3 and 57.8 m.
      const tower:P[]=[[-287.1,-432.1],[-290.8,-432.1],[-292.6,-428.4],[-290.44,-425.4],[-286.8,-425.4],[-285,-429.1]];
      const light=(s:number,d:number,wide:P,up:P)=>{const [x,z]=at(s,d);return {kind:'skylight' as const,corner:[x-(wide[0]+up[0])/2,z-(wide[1]+up[1])/2] as P,across:wide,up};};
      return {...h,outline:ring,at:[(a[0]+b[0])/2,(a[1]+b[1])/2],w:l,open:undefined,lidar:{eaves:50.3,ridge:52.6,compound:{
        slopes:[on(0,50.25,.42),on(5,50.25,.42),on(6,50.25,.42)],groups:[[0,1,2]],
        caps:[{ring:tower,plane:[0,0,53.3],tiled:true,dormer:true,hipRise:4.5},cap(at(13.5,1.2),.42,53.9)],
        // Two lights on the slope to the yard, one to the street, one on the hip and a wide one by the tower (orthophoto of 2025).
        panels:[light(8.54,7,along(.8),into(-1)),light(5.12,6.9,along(.8),into(-1)),light(5.21,3.5,along(.8),into(.9)),light(2.9,5.3,into(.8),along(.9)),light(12,3.4,along(1.5),into(1.9))]}}};
    }
    // 4050. White terraces on three levels, no tiles.
    case 818197144: return was(h) || was(h,60.4) ? roof(60.8,60.8,[[0,0,60.8]],[[0]],{finish:'white',caps:[
      {ring:turned([[-262.9,-441],[-260.4,-438.8],[-258.2,-440.2],[-260.4,-443.5]]),plane:[0,0,63.45],finish:'white'},
    ]},{floors:3}) : h;
    // 3200. Hipped all round, two high storeys on the street.
    case 1707557623: return was(h,41.2) || was(h,40.1) ? roof(39.95,42.55,[[-.365,-.509,44.78],[-.478,.326,47.26],[.482,-.306,39.54],[.379,.522,40.73]],[[0,1,2,3]],{},{floors:2}) : h;
    // 4460. The roof stands as measured; two chimneys behind its ridge.
    case 830344975: {
      const {lidar}=h; if(h.front || !lidar?.compound || lidar.eaves!==41.68 || lidar.compound.caps) return h;
      return {...h,lidar:{...lidar,compound:{...lidar.compound,caps:[cap([-252.1,-358],.3,44.5),cap([-251.8,-354.3],.3,44.3)]}}};
    }
    // 3028. The street wall ends a storey lower than the tall roof a step behind it.
    case 1478120734: {
      if(!was(h) && !was(h,38.4) || r.length!==6) return h;
      const [a,b,c,e,f,g]=r, s=plan(r,1), to=(p:P,q:P):P=>{ const k=.95/((q[0]-p[0])*s.n[0]+(q[1]-p[1])*s.n[1]);return [p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]; };
      const p=to(b,a), q=to(c,e);
      return {...h,lidar:{eaves:37.75,ridge:41.1,parts:[
        {ring:[b,c,q,p],edges:[1,2,-1,0],eaves:35.7,ridge:36.1,planes:[rise(b,[b,c],mid,35.7,.38)],storeys:[32.44-h.floor,3.26]},
        {ring:[p,q,e,f,g,a],edges:[-1,2,3,4,5,0],eaves:37.75,ridge:41.1,planes:([[-.281,.222,38.88],[.308,-.3,43.5]] as const).map(([x,z,v]):RoofPlane=>[x,z,v+x*(p[0]-a[0])+z*(p[1]-a[1])]),over:[[0,36.2]],storeys:[32.44-h.floor,5.31]},
      ]},floors:2};
    }
    // 6212. Two slopes fall to the bend of the lane.
    case 599563364: return was(h,35.9) ? roof(35.8,37.4,[[-.299,.207,37.87],[-.394,-.197,35.53]],[[0,1]]) : h;
    // 5346. Grey sheets, not tiles.
    case 132777873: return was(h,37.5) ? roof(36.95,38.2,[[-.234,-.337,36.86],[.274,.404,39.64]],[[0,1]],{finish:'slate'}) : h;
    // 7234. A white terrace between the houses.
    case 44497671: return was(h,34) ? roof(35.9,35.9,[[0,0,35.9]],[[0]],{finish:'white'}) : h;
  }
  return h;
};

/** Floors and openings given over the sea, cut into storeys from the ground floor of the house. */
const sheet=(h:House,levels:number[],rows:Record<number,Hole[]>,look:Partial<Look>,more:Partial<Front>={}):Front=>{
  const from=[h.floor,...levels], floors=levels.map((y,i)=>y-from[i]);
  return {floors,look,rows:Object.fromEntries(Object.entries(rows).map(([k,all])=>[k,floors.map((_,i)=>
    [...all].sort((p,q)=>p.u-q.u).filter(o=>i===0 ? o.y1<=from[1] : o.y0>=from[i] && o.y1<=from[i+1]).map(o=>({...o,y0:o.pane==='door' || o.y0<=from[i] ? 0 : o.y0-from[i],y1:o.y1-from[i]})))])),...more};
};
const door=(u:number,half:number,top:number,more:Partial<Hole>={}):Hole=>({...d(u,half,top),y0:-99,...more});
const leaves=(u:number,half:number,top:number,colour:string,more:Partial<Hole>={}):Hole=>({...boards(u,half,top,colour),y0:-99,...more});
const shop=(u:number,half:number,top:number):Hole=>w(u,half,-99,top,{pane:'plain'});
const each=(us:number[],make:(u:number)=>Hole)=>us.map(make);

const sheets:Record<number,(h:House)=>Front>={
  // 3653. The end wall over the road: a garage and a red shutter above it.
  290631167:h=>sheet(h,[47.5,49.1],{6:[leaves(4.4,1.4,47.1,'limeDark'),w(5.3,.55,47.75,48.95,{pane:'plain',rollerDrop:1,rollerFinish:'red'})],0:[],2:[],3:[],4:[],5:[]},{wall:'white',band:'white',wide:.05}),
  // 4601. Ochre, windows in raised white frames, the door in the angle.
  1289537702:h=>sheet(h,[49.8],{0:each([2.1,4.6],u=>w(u,.5,47.15,48.65)),1:[],2:[door(1.3,.5,48.2,{colour:'white'})],3:each([1.5,4.1],u=>w(u,.5,47.15,48.75))},{wall:'ochre',band:'white',wide:.13}),
  // 3350. Two groups of wide windows over the red roof, and two more in the part that looks over it.
  858365670:h=>sheet(h,[50.28,53.35],{4:[...each([1.4,4.6],u=>w(u,.7,51.15,52.45,{grid:[2,1]})),door(5.6,.45,48.1)],[-1]:each([1.2,3.6],u=>w(u,.95,50.95,52.4,{grid:[4,1]})),0:[w(2.45,2.1,-99,48.2,{pane:'dark',recess:1.4,own:true})]},{wall:'white',band:'white',wide:.06},{parts:true}),
  // 3264. Loggias behind green lattice on the left, two windows with blinds on the right.
  200124045:h=>sheet(h,[51.3,55.1],{0:[...each([1.9,5,7.2],u=>w(u,.95,51.75,54.3,{pane:'loggia',own:true,colour:'ironGreen'})),roll(9.1,.45,52.6,54.1,.5),roll(11,.5,52.6,54.1,.7),leaves(5.4,.8,50.9,'limeDark'),leaves(9.1,.5,50.9,'limeDark')]},{wall:'white',band:'white',wide:.05}),
  // 1940. The door between two pairs of sashes under curled heads, two more windows under the tower.
  1325608673:h=>sheet(h,[50.3],{0:[...each([2.05,4.2,8.55,10.7,13.6,16.2],u=>w(u,.42,47,48.6,{pane:'sash'})),door(6.35,.52,48.75,{fanlight:true,colour:'red'})]},{wall:'ochre',band:'stone',wide:.17,frame:'red'},
    {draw:({kit,side,y,detail})=>{
      const f=side(0), at=(v:number)=>v-h.floor+y; kit.material='stone';
      for(const u of [2.05,4.2,8.55,10.7,13.6,16.2]) {
        f.block(u-.68,u+.68,at(48.77),at(48.89),0,.13); f.block(u-.6,u+.6,at(46.72),at(46.84),0,.12);
        if(detail<2) { f.block(u-.36,u+.36,at(48.89),at(49.03),0,.09); f.block(u-.45,u+.45,at(46.42),at(46.72),0,.05); }
      }
      f.block(5.6,7.1,at(48.92),at(49.06),0,.16); f.block(5.85,6.85,at(49.06),at(49.24),0,.11); f.block(6.1,6.6,at(49.24),at(49.42),0,.08);
    }}),
  // 3200. An open porch under an arch, a blind arch with a round light, three pairs of windows above.
  1707557623:h=>sheet(h,[36.35,39.95],{0:[w(1.45,.95,-99,34.8,{pane:'plain',recess:1.3,own:true,rise:.95}),w(5.5,.65,32.75,34.15),...each([1.35,4.15,6.95],u=>w(u,.75,36.95,38.45,{grid:[2,1]}))]},{wall:'white',band:'white',wide:.06},
    {draw:({kit,side,y,detail})=>{
      // The blind arch, 3.4 m wide, with a round light over the window.
      const f=side(0), v=(h2:number)=>h2-h.floor+y;
      const arc=(u:number,foot:number,r:number,wide:number,full:boolean,by:number)=>{
        const n=(full ? 2 : 1)*(detail ? 6 : 12), at=(i:number,q:number,d:number)=>{ const t=Math.PI*(full ? 2 : 1)*i/n, [x,z]=f.point(u-Math.cos(t)*q,d);return new Vector3(x,foot+Math.sin(t)*q,z); };
        const out=new Vector3(f.n[0],0,f.n[1]);
        for(let i=0;i<n;i++) {
          kit.quad(at(i,r,by),at(i+1,r,by),at(i+1,r+wide,by),at(i,r+wide,by),out);
          const o=at(i+.5,1,0).sub(new Vector3(f.point(u)[0],foot,f.point(u)[1]));
          kit.quad(at(i,r+wide,0),at(i+1,r+wide,0),at(i+1,r+wide,by),at(i,r+wide,by),o); kit.quad(at(i,r,0),at(i+1,r,0),at(i+1,r,by),at(i,r,by),o.clone().negate());
        }
        return {at,n,out};
      };
      kit.material='stoneOld'; arc(5.5,v(34.1),1.55,.16,false,.07);
      f.block(3.79,3.95,v(32.41),v(34.1),0,.07); f.block(7.05,7.21,v(32.41),v(34.1),0,.07);
      const {at,n,out}=arc(5.5,v(34.75),.27,.1,true,.06), [x,z]=f.point(5.5,.012);
      kit.material='glass'; for(let i=0;i<n;i++) kit.tri(new Vector3(x,v(34.75),z),at(i,.27,.012),at(i+1,.27,.012),out);
    }}),
  // 4460. Three axes, green doors below. The street of the map lies 1.5 m too high at this wall, and the doors are cut down by as much.
  830344975:h=>sheet(h,[35.1,38,41.68],{0:[...each([2,4.55,7.25],u=>leaves(u,.5,34.95,'doorGreen')),...each([2,4.55,7.25],u=>w(u,.42,35.5,36.95,{pane:'sash'})),...each([2,4.55,7.25],u=>w(u,.42,38.45,39.95,{pane:'sash'}))]},{wall:'white',band:'stoneOld',wide:.12}),
  // 2389. Yellow: a passage, a shop and two narrow doors, three small windows, five French ones behind one long rail.
  924372230:h=>sheet(h,[33.3,36.95,40.64],{0:[leaves(1.35,.65,32.6,'limeDark'),shop(6.6,.85,32.6),door(9.9,.45,32.6),door(11.6,.45,32.6),...each([1.9,6.2,10.5],u=>w(u,.55,34,35.65,{pane:'plain'})),
    ...each([2,4.1,6.2,8.3,10.4],u=>w(u,.5,36.95,38.95,{balcony:'iron',rail:[-6.1,5.95]}))]},{wall:'yellow',band:'limeCream',wide:.13}),
  // 3028. A door between two windows, two windows above, stone round them; the tall part stands a step behind.
  1478120734:h=>{ const front=sheet(h,[32.44,35.7],{0:[],4:[],5:[],1:[w(1.7,.7,29.65,31.05,{frame:'timberWorn'}),leaves(4.2,.72,31.05,'timberWorn'),w(6.5,.5,29.65,31.05,{frame:'timberWorn'}),w(1.9,.68,33.45,35),w(4.9,.62,33.45,35)]},{wall:'white',band:'stoneOld',wide:.2,frame:'timberWorn'},{parts:true});
    // Two windows of the tall part look over the low roof.
    return {...front,rows:{...front.rows,[-1]:[[],[w(2.4,.42,4.1,5.1),w(5.2,.42,4.1,5.1)]]}}; },
  // 6212. The corner of the lane: walled-up doors, two windows in ochre stone, a French one over them, a flue on corbels. On the patio a dark red door.
  // The map lies two metres low at that wall: the door goes down to it, the windows stay at their height.
  599563364:h=>sheet(h,[30.2,32.75,35.8],{0:[leaves(2.8,.8,29.75,'white'),leaves(5.6,.55,29.75,'white'),w(2.85,.6,30.6,32.2,{pane:'sash'}),w(5.6,.55,30.6,32.2,{pane:'sash'}),w(4.3,.5,32.8,34.9,{guard:true,fullGuard:true})],
    1:[w(1.1,.26,30.6,31.1,{pane:'plain'}),leaves(5.1,.5,30.1,'doorRed'),w(3.05,.36,31.1,32.2),w(1.1,.42,32.8,34.85,{guard:true}),w(3.85,.5,33.4,34.8,{pane:'sash'})],2:[],3:[],4:[]},{wall:'white',band:'limeTan',wide:.16},
    {draw:({kit,side,y})=>{
      const f=side(0), at=(v:number)=>v-h.floor+y;
      kit.material='white'; f.block(6.35,7.05,at(30.6),at(35.75),0,.38);
      kit.material='stoneOld'; f.block(6.4,6.55,at(30.3),at(30.6),0,.32); f.block(6.85,7,at(30.3),at(30.6),0,.32);
    }}),
  // 3501. Blue, five axes: four shop windows in stone and an arched door, French windows behind white iron, sashes above.
  1195127105:h=>sheet(h,[30.4,33.9,36.3,38.68],{0:[...each([1.3,3.5,5.75,8],u=>shop(u,.66,29.15)),door(10.3,.72,28.75,{rise:.72,fanlight:true,colour:'iron'}),
    ...each([1.3,3.5,5.75,8,10.3],u=>w(u,.55,30.45,33.1,{grid:[2,3]})),...each([1.3,3.5,5.75,8,10.3],u=>w(u,.55,34.5,36,{pane:'sash'})),...each([1.3,3.5,5.75,8,10.3],u=>w(u,.55,36.75,38.15,{pane:'sash'}))]},{wall:'azulejo',band:'stoneOld',wide:.22},
    {draw:({kit,side,y,detail})=>{
      const f=side(0), at=(v:number)=>v-h.floor+y;
      kit.material='stoneOld'; f.block(0,f.l,at(30.2),at(30.4),0,.09);
      // White iron before the French windows, to the middle of their height.
      kit.material='ironWhite';
      for(const u of [1.3,3.5,5.75,8,10.3]) {
        for(const v of [30.5,30.98,31.43]) f.block(u-.6,u+.6,at(v),at(v+.04),.04,.08);
        if(detail<2) for(let i=0;i<=10;i++) f.block(u-.6+i*.12-.012,u-.6+i*.12+.012,at(30.5),at(31.45),.045,.07);
      }
      kit.material='white'; f.block(0,.4,at(26.3),at(30.2),0,.05); f.block(0,.4,at(30.4),at(38.4),0,.05); f.block(f.l-.4,f.l,at(30.4),at(38.4),0,.05);
    }}),
};

export const particular507Seeds=Object.keys(sheets).map(Number);
/** Roofs without which a sheet of openings would not fit. */
const needs=new Set([290631167,1289537702,858365670,200124045,1325608673,1707557623,1478120734,599563364]);
/** See uncut.ts. */
const cut:Record<number,P[]>={1707557623:[[-251.9,-370.52]],200124045:[[-238.7,-407.7]]};
export const particular507=(h:House,look:Look):Look=>{
  const own=sheets[h.seed];
  if(!own || h.front || (needs.has(h.seed) && !h.lidar?.compound && !h.lidar?.parts)) return look;
  return uncut(h,{...dress(h,look,own(h)),seam:undefined,parapet:undefined},cut);
};
