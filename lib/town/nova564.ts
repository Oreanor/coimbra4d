import { Vector3 } from 'three';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { door, each, sheet, stepBack, type Wall } from './vieira523.ts';

// Beco da Travessa Nova, a lane of low houses and sheds off Rua Nicolau Chanterenne, 2026 (ticket 564).
// Fronts off the Street View of March 2015 and January 2022, roofs off the laser of 2024 and the orthophoto of 2023.
// See dossiers/today/beco-da-travessa-nova/round-564.md. Heights are over the sea, metres along a wall from its left end.

/** The floor lowered to the yard it opens on, the ground along the walls with it. */
const down=(h:House,floor:number):Partial<House>=>{ const by=h.floor-floor, lift=(v:unknown):unknown=>Array.isArray(v) ? v.map(lift) : typeof v==='number' ? v+by : v;
  return {floor,...(h.land && {land:lift(h.land) as House['land']})}; };
type Roof={ eaves:number; ridge:number; slopes:RoofPlane[]; groups?:number[][]; finish?:CompoundRoof['finish']; floor?:number; back?:number;
  /** Stacks: the middle s along the street wall and d behind it, and the top. */ stacks?:[s:number,d:number,top:number][] };
const flat=(y:number,floor:number,back?:number):Roof=>({eaves:y,ridge:y,slopes:[[0,0,y]],finish:'gravel',floor,back});
const roofs:Record<number,Roof>={
  // 5506, 6788, 5608, 6980. A ridge along the lane, gables at the ends.
  1478817183:{eaves:109.9,ridge:112.1,slopes:[[-.094,.511,109.86],[.105,-.533,114.44]],back:.3,stacks:[[3.9,4.3,113.4]]},
  1672312318:{eaves:109.9,ridge:111.6,slopes:[[-.1,.466,109.89],[.123,-.513,113.36]],back:.3,stacks:[[6.5,2.9,112.3]]},
  1206767741:{eaves:107.2,ridge:108.4,slopes:[[.055,.333,107.16],[-.05,-.396,109.74]],back:.4},
  1518472163:{eaves:107.8,ridge:108.6,slopes:[[-.033,.254,107.84],[.023,-.208,109.26]],back:.5},
  // 8190, 8409. One slope.
  956560793:{eaves:109.3,ridge:110.2,slopes:[[.08,-.317,110.24]]},
  1127462061:{eaves:104.2,ridge:105,slopes:[[-.136,.251,104.54]],floor:101.7},
  // 2253, 5927. Two wings round a yard, each sloping down to it.
  1415441258:{eaves:103,ridge:104.6,slopes:[[.043,.26,104.44],[.243,-.015,104.7]],groups:[[0],[1]],finish:'gravel',floor:100.4},
  1080060827:{eaves:104,ridge:105.4,slopes:[[-.026,-.29,105.48],[.252,-.012,104.94]],groups:[[0],[1]],floor:101.8},
  // 6037, 6197, 6336. Flat tops level with the garden behind, open on the lower side.
  1764019779:flat(101.9,99.3), 1214450635:flat(101.9,99.4,1.2), 1004793492:flat(102.3,98.8),
};
export const nova564House=(h:House):House=>{
  const to=roofs[h.seed], r=h.outline; if(!to || !r || h.front || h.lidar?.compound || h.lidar?.parts) return h;
  const s=plan(r), caps=(to.stacks ?? []).map(([a,d,top])=>({ring:s.box(a-.25,a+.25,d-.25,d+.25),plane:[0,0,top] as RoofPlane,chimney:true}));
  return stepBack({...h,floors:1,...(to.floor && down(h,to.floor)),lidar:{eaves:to.eaves,ridge:to.ridge,
    compound:{slopes:to.slopes,groups:to.groups ?? [to.slopes.map((_,i)=>i)],...(to.finish && {finish:to.finish}),...(caps.length && {caps})}}},to.back);
};

type Kit=Parameters<NonNullable<Front['draw']>>[0]['kit'];
const G={grid:[2,2] as const,frame:'white'};
/** Garage doors in a row: assumed, for these walls face closed yards. */
const garages=(us:readonly number[],top:number,half=1.15):Hole[]=>each(us,u=>boards(u,half,top,'limeSmoke',{y0:-99,walk:'limeAsh'}));
/** A wall of its own, seen from both sides. */
const wallOf=(kit:Kit,f:Wall,a:number,b:number,y0:number,y1:number,deep=.2)=>{ f.block(a,b,y0,y1,-deep,0);
  const at=(u:number,y:number)=>{ const [x,z]=f.point(u,-deep); return new Vector3(x,y,z); }; kit.quad(at(a,y0),at(b,y0),at(b,y1),at(a,y1),new Vector3(-f.n[0],0,-f.n[1])); };
/** A slope of tiles on its own wall before the house: a shed or a porch the map leaves out. */
const shed=(kit:Kit,f:Wall,a:number,b:number,foot:number,low:number,high:number,deep:number,wall:string)=>{
  const at=(u:number,y:number,d:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,y,z); };
  kit.material=wall; wallOf(kit,f,a,b,foot,low,deep); kit.quad(at(a,low,-deep),at(b,low,-deep),at(b,high,-deep),at(a,high,-deep),new Vector3(-f.n[0],0,-f.n[1]));
  kit.material='tile'; kit.quad(at(a,low+.08,.2),at(b,low+.08,.2),at(b,high,-deep),at(a,high,-deep),new Vector3(0,1,0)); f.block(a,b,low-.02,low+.08,0,.2);
  kit.material=wall; for(const [u,s] of [[a,-1],[b,1]]) { const [p,q]=[f.point(0,0),f.point(s,0)]; kit.tri(at(u,low,0),at(u,low,-deep),at(u,high-.03,-deep),new Vector3(q[0]-p[0],0,q[1]-p[1])); }
};
/** An iron grille before a window, with a scroll for a head. */
const grille=(kit:Kit,f:Wall,u:number,half:number,y0:number,y1:number,detail:number)=>{
  kit.material='doorGreen'; for(const y of [y0,y1-.03]) f.block(u-half,u+half,y,y+.03,.1,.13); for(const s of [-half,half-.03]) f.block(u+s,u+s+.03,y0,y1,0,.13);
  const n=detail>1 ? 3 : 7; for(let i=1;i<n;i++) f.block(u-half+2*half*i/n-.01,u-half+2*half*i/n+.01,y0,y1,.1,.12);
  f.block(u-half*.55,u+half*.55,y1+.07,y1+.09,.1,.12);
};
const sheets:Record<number,(h:House)=>Front>={
  // 5506, nº 9. Cream with white stone: a gate to the yard, a window, the door, a window; green louvred shutters.
  1478817183:h=>sheet(h,[109.8],{0:[boards(.85,.42,108.45,'doorGreen',{y0:-99,fanlight:true}),w(2.95,.48,106.95,108.5,G),boards(4.55,.4,108.5,'doorGreen',{y0:-99,fanlight:true}),w(6.2,.45,107,108.5,G)],1:[],2:[],3:[]},
    {wall:'limeButter',band:'white',wide:.16},
    ({kit,f,v,detail})=>{ for(const [u,half] of [[2.95,.48],[6.2,.45]]) for(const s of [-1,1]) { const a=u+s*(half+.22)-.21; kit.material='doorGreen'; f.block(a,a+.42,v(106.95),v(108.5),.02,.07);
        if(detail<2) { kit.material='dark'; for(let y=107.05;y<108.45;y+=.12) f.block(a+.05,a+.37,v(y),v(y)+.02,.07,.075); } }
      kit.material='white'; f.block(0,f.l,v(109.45),v(109.65),0,.08); kit.material='doorGreen'; f.block(0,f.l,v(109.66),v(109.78),.3,.42); }),
  // 6788. Pink over a dado of dark split stone; west of it a low porch with a white door.
  1672312318:h=>sheet(h,[109.8],{0:[w(1.5,.5,106.95,108.45,G),door(3.35,.42,108.45,{colour:'white',fanlight:true}),w(4.7,.52,106.95,108.45,G)],1:[],2:[],3:[]},{wall:'limeBlush',band:'limeBlush',wide:.02},
    ({kit,f,v,detail})=>{ kit.material='slate'; f.block(0,2.9,v(105),v(106.75),0,.04); f.block(3.8,f.l,v(105),v(106.75),0,.04);
      for(const [u,half] of [[1.5,.56],[4.7,.58]]) grille(kit,f,u,half,v(106.9),v(108.5),detail);
      kit.material='doorGreen'; f.block(0,f.l,v(109.66),v(109.78),.3,.42);
      shed(kit,f,f.l,f.l+3.1,v(104.8),v(107.6),v(108.7),3,'limeBlush');
      kit.material='white'; f.block(f.l+.3,f.l+1.15,v(105),v(107.3),0,.05); kit.material='slate'; f.block(f.l+1.25,f.l+3.1,v(105),v(106.4),0,.04); }),
  // 6980. The garage: four leaves of faded red sheet and a narrow door by them, tiled between 2015 and 2022.
  1518472163:h=>sheet(h,[107.7],{0:[boards(.9,.42,107.15,'limeMadder',{y0:-99,walk:'limeAsh'}),boards(3.5,1.9,107.2,'limeMadder',{y0:-99,walk:'limeAsh'})],1:[],2:[],3:[]},{wall:'limeAsh',band:'limeAsh',wide:.02},
    ({kit,f,v})=>{ kit.material='rust'; for(const u of [2.55,3.5,4.45]) f.block(u-.02,u+.02,v(105),v(107.15),-.06,.01); f.block(0,f.l,v(107.84),v(107.94),.3,.4); f.block(f.l-.12,f.l-.02,v(104.6),v(107.9),0,.1);
      kit.material='limeSmoke'; f.block(5.5,f.l,v(104.6),v(105.7),0,.03); }),
  // 5608. White; its end on the yard sheathed in dark red sheet between the corner and the roof. The yard wall steps down the lane.
  1206767741:h=>sheet(h,[107.1],{0:[boards(6.6,.45,105.6,'white',{y0:-99})],1:[],2:[],3:[]},{wall:'limeOld',band:'limeOld',wide:.1},
    ({kit,f,v,side})=>{ const g=side(3); kit.material='oxblood'; g.block(.3,g.l-.9,v(103.9),v(106.7),0,.05);
      kit.material='limeSmoke'; for(let i=0;i<5;i++) wallOf(kit,f,-1.55*(i+1),-1.55*i,v(102.9),v(105.45+.17*i)); }),
  // 8190. Ochre and blind; the wall beside it holds the gate of nº 11.
  956560793:h=>sheet(h,[110],{0:[],1:[],2:[],3:[]},{wall:'limeHoney',band:'limeHoney',wide:.02},
    ({kit,f,v})=>{ const l=f.l; kit.material='limeHoney'; wallOf(kit,f,l,l+.15,v(106),v(109.2)); wallOf(kit,f,l+1.25,l+4.1,v(106),v(108.35)); wallOf(kit,f,l+.15,l+1.25,v(108.9),v(109.2));
      kit.material='white'; for(const u of [l+.12,l+1.1]) f.block(u,u+.17,v(106),v(108.75),-.22,.06);
      kit.material='doorGreen'; wallOf(kit,f,l+.29,l+1.1,v(106),v(108.25),.12); for(let i=0;i<5;i++) f.block(l+.36+i*.16,l+.38+i*.16,v(108.25),v(108.6+(i%4 ? .12 : 0)),-.1,-.08); }),
  // The sheds in the yards. Only their roofs are known; the doors are assumed.
  1127462061:h=>sheet(h,[104.2],{3:[boards(1.8,.42,103.75,'timberWorn',{y0:-99})],0:[],4:[],5:[]},{wall:'limeOld',band:'limeOld',wide:.06}),
  1080060827:h=>sheet(h,[104],{0:[],1:[],2:[boards(1.5,.42,103.8,'timberWorn',{y0:-99})],3:[w(2.6,.45,102.75,103.7,G)],4:[],5:[]},{wall:'limeOld',band:'limeOld',wide:.06},undefined,{},2),
  1415441258:h=>sheet(h,[103],{0:[],1:[],2:[],3:garages([1.45,4],102.6),4:garages([1.6,4.4,7.2,10,12.8,15],102.6,1.1).slice(0,5),5:[],6:[],7:[]},{wall:'limeAsh',band:'limeAsh',wide:.03},undefined,{},4),
  1764019779:h=>sheet(h,[101.9],{2:garages([1.8,5,8.2],101.5),0:[],1:[],3:[]},{wall:'limeAsh',band:'limeAsh',wide:.03},undefined,{},2),
  1214450635:h=>sheet(h,[101.9],{0:garages([7.9],101.5),1:[],2:[],3:[]},{wall:'limeAsh',band:'limeAsh',wide:.03}),
  1004793492:h=>sheet(h,[102.3],{4:[boards(2.2,.42,100.9,'timberWorn',{y0:-99})],0:[],1:[],2:[],3:[],5:[],6:[]},{wall:'limeOld',band:'limeOld',wide:.06},undefined,{},4),
};
export const nova564Seeds=Object.keys(sheets).map(Number);
export const nova564=(h:House,look:Look):Look=>{
  const own=sheets[h.seed]; if(!own || h.front || !h.lidar?.compound) return look;
  return {...dress(h,look,own(h)),seam:undefined,parapet:undefined};
};
