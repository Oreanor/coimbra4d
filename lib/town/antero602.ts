import type { House } from './city.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Hole, Look } from './houses.ts';
import { moved, wallOf, type Front } from './castro479.ts';
import { w } from './flores483.ts';
import { arched, balcony, chimney, hood, leaf, rail, slab, type Draw } from './queiros596.ts';
import { pane } from './vieira523.ts';
import { gate, post, run, sheet, skin } from './trindade609.ts';
import { attic, baluster, bars, before, cornice, from, head, past, roofed, shed, stone, veil, type Roof, fronted } from './antero617.ts';

// Rua Antero de Quental, 2026. Street View 2022–26, DGT ortho 2025 and laser 2024.
// In metres from the left corner of each wall, heights above sea level. See round-602.md.
const roofs: Record<number, Roof> = {
  // 4622. The same two measured pitches in the axes of the front, down to
  // the low shelter facing 8401. The left flue stands on the line with 3838.
  1272833451:{n:4,was:90.44,floors:2,floor:80.8,eaves:90.44,ridge:94.13,end:90.44,
    ring:[[0,0,0],[6.8,0,1],[6.76,12.88,2],[-.145,12.88,3]],
    slopes:[[90.5,-.00779,.42708],[98.92,-.00033,-.56378]],
    caps:p=>[{...attic(p,3.43,.47,4.52,91.89,.94),gable:.61,cheeks:'white'},
      chimney(p,.012,.43,8.87,9.58,94.82)]},
  // 4285 and 4867. The houses share the ridge and a single central balcony.
  // The pitches meet at 6.6 m. The low end of the left return is in the yard.
  190296615:{n:6,was:90.1,floors:2,floor:79.7,eaves:89.16,ridge:91.8,end:89.16,
    ring:[[0,0,0],[7.69415,0,1],[7.398,12.61,2],[2.64,12.61,3],[2.64,13.89,4],[0,13.89,5]],
    slopes:[[89.14,0,.395],[94.8,0,-.453],before(89.14,12.61),[85.87,0,-.196]],
    groups:[[0,1,2],[3]],
    caps:p=>[{...attic(p,4.22,.32,4.36,91.29,1.02),gable:.47,cheeks:'white'},
      chimney(p,6.82,7.43,8.53,9.32,94.99),{...head(p,1.87,2.95,6.11,7.39,92.63),finish:'glassRoof'}]},
  152215986:{n:4,was:90.5,floors:2,floor:79.44,eaves:89.16,ridge:91.8,end:89.16,
    ring:[[0,0,0],[7.15541,0,1],[7.636,12.28,2],[0,12.28,3]],
    slopes:[[89.14,-.009,.395],[94.8,-.012,-.453]],
    caps:p=>[{...attic(p,3.33,.32,4.36,91.29,1.02),gable:.47,cheeks:'white'},
      chimney(p,.31,1.06,7.83,8.76,94.9),{...head(p,4.27,5.62,5.19,6.36,92.53),finish:'glassRoof'}]},
  // 4012. The laser planes describe the shallow upper roof. Both lower
  // pitches turn sharply down to 83.7 m, leaving the central gable above.
  1633899470:{n:4,was:85.16,floors:1,floor:77.46,eaves:83.64,ridge:88.01,end:83.64,
    ring:[[0,0,0],[11.41271,0,1],[11.068,9.7,2],[0,9.7,3]],
    slopes:[[85.38,-.01887,.54622],[90.64,.01053,-.55035],[83.64,0,2.34],[103.04,0,-2]],
    caps:p=>[...[1.25,3.6,8.04,10.26].map(u=>({...attic(p,u,.094,1.11,85.31,.53),gable:.34,cheeks:'white' as const,finish:'slate' as const})),
      {...attic(p,5.83,.012,2.57,85.84,.968),dormer:false,gable:1.04,cheeks:'white',finish:'slate'}]},
  // 2452. The left end is hipped, with a window in the hip (R254).
  // At the party wall the former back corner crossed the next plot by four centimetres.
  1832898663:{n:4,was:92.5,floors:2,floor:82.16,eaves:91.94,ridge:94.57,end:91.94,
    ring:[[0,0,0],[14.494,0,1],[14.18,12.2,2],[-.069,11.85,3]],
    slopes:[[91.84,0,.427],[97.25,0,-.441],[91.79,.451,0],[91.94,0,0]],groups:[[0,1,2],[3]],
    caps:p=>[
      {...attic(p,5.69,.13,4.52,93.72,1.18),gable:undefined,hipRise:.41,cheeks:'timberWorn'},
      {ring:p.box(.28,4.32,4.92,7.13),plane:[0,0,93.69],tiled:true,dormer:true,hipRise:.36,cheeks:'timberWorn'},
      ...[3.49,5.94,8.48,12.52].map(x=>({...attic(p,x,11.63,8.16,93.72,1.16),gable:undefined,hipRise:.37})),
      chimney(p,11.14,12.04,8.36,9.34,95.29),chimney(p,13.7,14.23,7.04,8.05,95.26)]},
  // 3838. The rear strip facing the yard is one flight lower, with a flat cover.
  45107673:{n:4,floors:2,floor:81.5,eaves:90.33,ridge:94.04,end:90.33,
    ring:[[0,0,0],[7.515,0,1],[8.09,14.83,2],[.36,14.98,3]],
    slopes:[[89.92,.025,.469],[98.66,0,-.54],[90.3,0,0],before(90,12.86),[85.78,0,0]],
    groups:[[0,1,3],[2,3],[4]],
    caps:p=>[{...attic(p,3.83,.77,4.5,91.89,.89),gable:.65,cheeks:'white'}]},
  // 8401. The short upper end of this yard roof follows the return of 3838.
  222789706:{n:4,floors:1,floor:76.9,eaves:79.87,ridge:80.18,
    ring:[[0,0,0],[5.961,0,1],[6.425,2.25,2],[2.25,1.85,2],[.61,1.67,3]],
    slopes:[[79.87,0,.144]]},
  527577681: {n:4,was:88,eaves:87.22,ridge:88.86,end:87.22,slopes:[[87.22,.47,0],[90.82,-.56,0]]},
  832458621: {n:4,was:86.5,kept:true,eaves:86.5,ridge:86.5,slopes:[]},
  1406577095: {n:10,floors:2,eaves:92.69,ridge:95.51,end:92.68,
    slopes:[[92.39,0,.331],[98.61,0,-.331],[92.35,.355,0],[99.54,-.318,0],[92.69,0,0]],
    groups:[[0,1,2,3],[4]],
    caps:p=>[chimney(p,8.69,10.55,13.55,14.95,96.06),chimney(p,17.12,18.99,12.02,13.42,96.06)]},
  // 379. Lower west wing with four dormers, two steps up to the east and the lift house.
  1700486969: {n:16,was:100.3,floors:6,eaves:99.25,ridge:109.94,end:106.23,
    slopes:[[99.34,0,.48],[106.04,0,-.503],[101.12,.52,0],before(100,22.58,false),
      [97.73,0,0],[99.77,0,0],past(99.77,15),[103.45,0,.19],[106.8,0,-.222],
      past(103,21.82,false),past(103,2.4),before(104,11.86),past(103,26.36,false),
      [106.22,0,.206],[109.9,0,-.206],past(106,29.2,false),
      [108.04,0,.2],[111.94,0,-.2],past(109,25.22,false),before(109,31.38,false),past(109,6.98),before(109,13.26),
      [105.04,0,-.322],past(101,16.35,false),past(101,9.3),before(101,18.3,false),past(100,2.08)],
    groups:[[0,1,2,3,25],[0,1,2,3,26],[4],[5,6],[7,8,9,10,11],[7,8,12,11],[13,14,15],[16,17,18,19,20,21],
      [22,23,24]],
    caps:p=>[...[5.87,12.13].map(x=>({...attic(p,x,.15,4.16,101.4,1.67),gable:undefined,hipRise:.36})),
      ...[6.15,11.9].map(x=>({...attic(p,x,13.76,9.08,101.49,1.54),gable:undefined,hipRise:.36})),
      chimney(p,14.16,14.91,.54,1.32,102.78)]},
  1636870988: {n:8, was:99.07, kept:true, floor:88.77, eaves:99.07, end:100.51, ridge:103.45, slopes:[]},
  // 4852. The two planes of the survey in wall coordinates, with the low dormer at the eave.
  919373613: {n:4, was:97.44, eaves:97.44, end:97.66, ridge:100.52,
    slopes:[[103.15,.0215,-.4683],[97.65,-.03,.5076]],
    caps:p=>[{...attic(p,3.54,.46,2.77,98.87,.86),cheeks:'slate',finish:'slate'}]},
  1893090243: {n:4, was:96.7, kept:true, floors:2, eaves:96.7, ridge:100.2, end:96.91, slopes:[]},
  // 3417. The gable at the garden has an attic light. The chimney is at the other end, on the back slope.
  800602261: {n:4, was:96.76, eaves:96.76, ridge:100.18, end:96.86, floors:2,
    slopes:[[103.2,-.5612,0],[97.09,.5722,.0007]],caps:p=>[chimney(p,1.12,2.2,.76,2.07,100.72)]},
  // 1312. Wall 1 faces the garden. The map follows the open veranda, including its return.
  // The main wall behind it has a three-sided bay. A low flat roof and parapet face the back garden.
  53442228: {
    n:10, was:95.5, edge:1, eaves:95.7, ridge:99.24, end:95.7,
    ring:[[.11,13.73,0],[0,0,1],[9.55,0,2],[10.98,-1.47,3],[13.46,-1.47,4],[14.93,0,4],
      [15.15,14.88,6],[14.56,14.88,7],[14.56,17.33,7],[1.37,17.33,8],[1.5,13.81,9]],
    slopes:[[95.38,0,.49],[103.03,0,-.483],[95.09,.65,0],[103.06,-.508,0],
      [95.7,0,0],before(95.7,14.44),[96.46,0,.5],[90.81,.53,0],[104.02,-.56,0],
      before(96.9,3.78),[91.36,0,0],[92.34,0,0],past(92.34,17.1),
      [98.54,-.093,0],[93.42,0,.54],[101.87,0,-.52],past(97,10.1,false),before(97,14.68,false)],
    groups:[[0,1,2,3,5],[4,5],[6,7,8,9],[10],[11,12],[13,14,15,16,17]],
    caps:p=>[{ring:[p.at(3.57,5.55),p.at(5.45,5.55),p.at(5.45,9.3),p.at(3.57,9.3)],
      plane:[0,0,98.24],dormer:true,tiled:true,gable:.41},chimney(p,10.62,12.02,13.72,15.14,98.58)]
  },
  2123781205: {n:4, was:97.67, kept:true, floors:2, eaves:97.67, ridge:101.88, end:98.17, slopes:[]},
  1398014630: {n:4, was:98.32, kept:true, floors:2, eaves:98.32, ridge:100.85, end:98.35, slopes:[]},
  254272020: {
    n:4, was:97.5, floors:3, eaves:97.87, ridge:97.87, finish:'gravel', slopes:[[97.87,0,0]],
    caps:p=>[head(p,2.1,3.8,2.18,4.03,99.83),head(p,2.9,4.21,6.19,7.88,98.91)]
  },
  1313257436: {
    n:5, was:92.2, eaves:92.53, ridge:92.81, finish:'gravel', edge:1,
    slopes:[[92.81,0,-.055],[92.23,0,.056]],groups:[[0],[1]],
    caps:p=>[head(p,1.52,4.09,4.34,5.08,93.49),head(p,.56,4.44,8.65,9.42,93.42)]
  },
  1418167838: {n:4, eaves:89.32, ridge:89.32, finish:'gravel', slopes:[[89.32,0,0]]},
  1742101372: {n:6, was:98.32, kept:true, eaves:98.32, ridge:101.39, end:98.65, slopes:[]},
  // 2675. The porch and high central bay stand a little proud of the wings.
  1107536640: {
    n:6, was:99.9, eaves:99.52, end:101.97, ridge:102.35,
    ring:[[0,0,0],[4.18,0,0],[4.18,-.43,0],[7.38,-.43,0],[7.38,0,0],[11.52,0,1],
      [11.52,2.38,1],[13.39,2.38,1],[12.72,8.65,2],[11.06,8.34,3],[10.78,12.95,4],[.08,13.01,5]],
    slopes:[[99.51,0,.49],[105.13,0,-.418],[99.49,.46,0],[105.01,-.444,0],
      [101.85,0,0],past(101,4.14,false),before(101,7.44,false),before(101,4.1),
      [101.4,0,0],past(101,10.45),[98.71,0,0],
      [98.6,0,.43],[104.2,0,-.43],past(100,9,false),before(100,12.94,false)],
    groups:[[0,1,2,3],[4,5,6,7],[8,5,6,9],[10],[11,12,13,14]],
    caps:p=>[chimney(p,1,1.91,3.08,4.62,102.93)]
  },
  // 1481. The entrance at street level is followed by a staircase of roofs.
  239285404: {
    n:14, floors:1, floor:90.08, eaves:94.21, ridge:94.21, finish:'gravel',
    // The garage runs up to the return of 2675. A low screen, not the
    // doorway, meets 2762. Keep the two original back wings (corners 2–13).
    ring:[[-2.118,-.108,0],[3.842,0,0],[3.842,2.04,0],[5.87,2.04,1],
      [5.576,11.001,2],[3.568,10.865,3],[3.454,17.849,4],[4.569,17.925,5],
      [4.398,22.441,6],[5.844,22.269,7],[5.111,32.44,8],[3.757,32.572,9],
      [3.622,34.58,10],[-2.956,34.404,11],[-3.013,31.935,12],[-4.405,31.975,13],
      [-.371,2.363,13],[-2.239,2.268,0]],
    slopes:[[94.21,0,0],before(93,18.75),[93.41,0,0],before(92,23.89),
      [91.81,0,0],before(91,32.42),[90.23,0,0]],
    groups:[[0,1],[2,3],[4,5],[6]]
  },
  // 1392. One parcel holds a hipped roof and the lower flat top to its east.
  27985046: {
    n:10, was:106, floor:94.54, floors:3, eaves:106.61, ridge:109.49, end:106.61,
    slopes:[[106.59,0,.499],[112.7,0,-.56],[106.48,.555,0],[114.04,-.52,0],[106.24,0,0]],
    groups:[[0,1,2,3],[4]],
    caps:p=>[chimney(p,7.48,8.66,9.05,10.43,110.21),chimney(p,9.61,10.48,6.93,7.78,110.14),
      chimney(p,2.1,3.23,3.4,4.3,109.92)]
  },
  165833797: {
    n:4, was:88.8, eaves:88.46, ridge:89.01, finish:'gravel',
    slopes:[[88.41,0,.205],[89.24,0,-.199],[87.75,0,.24],[89.86,0,-.16]],groups:[[0,1],[2,3]]
  },
  // 422. The middle block projects beyond the two terraces over the garages.
  // The ridges turn towards the two short wings at the back.
  1078364945: {
    n: 12, was: 104.1, eaves: 104.05, ridge: 106.95, end: 104.05,
    ring: [[8.1,0,0],[35,0,0],[35,1.65,0],[43.07,1.65,1],[43.1,8.65,2],[40.1,8.55,3],
      [40.3,15.5,4],[35.3,15.4,5],[34.9,11.6,6],[9.2,11.8,7],[9,15.4,8],[4.1,15.8,9],
      [3.9,9.3,10],[.1,9.6,11],[0,1.65,0],[8.1,1.65,0]],
    slopes: [[104.05,0,.49],[109.8,0,-.52],[99.7,.54,0],[122.95,-.54,0],
      [103.72,.42,0],[108.24,-.42,0],[103.2,0,.48],[111.4,0,-.47],
      [90.7,.408,0],[121.47,-.41,0],[103.75,0,0],
      [98.71,.38,0],[115.09,-.38,0],[106.91,0,-.41],
      [108.25,0,-.475],[107.97,0,-.48],
      [102.35,.46,0],[107.79,-.445,0],[87.93,.464,0],[121.97,-.455,0]],
    groups: [[0,1,2,3],[4,5,6,14],[6,8,9,15],[10],[11,12,13],[6,7,16,17],[6,7,18,19]]
  },
  // 1772. Grey sheet roof with two shallow ridges, a raised stair head and a narrow shaft.
  89911325: {
    n: 14, was: 103.4, eaves: 103.65, ridge: 104.28, end: 103.65, finish: 'gravel',
    slopes: [[103.64,0,.115],[104.95,0,-.11],[102.53,0,.115],[105.81,0,-.124]],
    groups: [[0,1],[2,3]],
    caps: p => [head(p,.15,4.7,5.45,9.5,105.74),head(p,-.35,.8,6.1,7.65,107.57)]
  },
  // The two lean-tos below 678 are not part of the high block behind them.
  49111851: { n: 6, was: 90.6, floors: 1, eaves: 90.36, ridge: 90.92, slopes: [[90.93,-.143,0]], finish: 'tile' },
  826063317: { n: 7, floors: 1, eaves: 88.68, ridge: 90.35, slopes: [[90.23,-.115,-.098]], finish: 'tile' },
  1625011338: { n:4, floors:1, eaves:89.37, ridge:90, slopes:[[89.4,.032,.144]], finish:'gravel' },
  // 2616. Wall 3 faces the street. The ridge across the front meets a second
  // one running back to the higher part of the rear wall.
  1271214727: {
    n:4, edge:3, was:107.1, floor:96.43, eaves:106.04, end:109.12, ridge:109.5,
    slopes:[[106.04,0,.46],[111.65,0,-.52],[104.02,.76,0],[113.86,-.76,0],
      [109.44,0,-.64],[103.2,0,.5],[109.15,0,0],[82.74,6,0],[160.14,-6,0],
      [92.95,6,0],[81.5,1.5,2]], // The high rear roof extends west to 2.70 m with a clipped corner.
    groups:[[0,1],[2,3],[4,7,8],[5,6,7,8],[5,6,8,9,10]],
    caps:p=>[attic(p,2.1,.64,3.54,107.83,.64),attic(p,10.74,.64,3.54,107.83,.64)]
  },
  84066449: { n:4, was:103.16, eaves:103.16, ridge:106.31, kept:true, slopes:[] },
  // 2746. The top floor starts behind a terrace, with another terrace over
  // the four garages in the separate low building 5230.
  1518337801: {
    n:4, was:105.77, eaves:103.97, end:103.97, ridge:109.68,
    slopes:[[103.97,0,0],[105.99,0,.437],[113.55,0,-.455],past(104,1.09)],
    groups:[[0],[1,2,3]]
  },
  1873911173: {n:4, floor:91.25, eaves:94.74, ridge:94.74, floors:1, finish:'gravel', slopes:[[94.74,0,0]]}
};

const pale = 'limeCream';
const whiteFrame = { frame: 'white', grid: [2,3], own: true } as const;
const side = (d: Draw, k: number): Draw => ({...d, f:d.side(k)});

function turnedStone({kit,f,v}:Draw, u:number, depth:number, profile:number[][], segments:number) {
  const [x,z]=f.point(u,depth);
  const rings=profile.map(([y,r])=>Array.from({length:segments},(_,i)=>{
    const a=2*Math.PI*i/segments;
    return v3(x+r*Math.cos(a),v(y),z+r*Math.sin(a));
  }));
  kit.material=pale;
  for(let i=1;i<rings.length;i++) kit.loft(rings[i-1],rings[i],[i===1,i===rings.length-1]);
}

function stoneRail(d:Draw, a:number, b:number, y:number, top:number, back:number, front:number) {
  if(d.detail) return baluster(d,pale,a,b,y,top,back,front);
  post(d,pale,a,b,y,y+.12,back,front);
  post(d,pale,a,b,top-.14,top,back-.045,front+.045);
  const n=Math.round((b-a)/.33);
  for(let i=0;i<n;i++) turnedStone(d,a+(i+.5)*(b-a)/n,(back+front)/2,
    [[y+.1,.102],[y+.2,.095],[y+.24,.052],[y+.37,.11],[top-.25,.058],[top-.14,.09]],7);
}

// The finials are small square stones, tapering above a projecting base.
function finial(d: Draw, u: number, y: number) {
  post(d,pale,u-.24,u+.24,y-.1,y+.14,-.38,.14);
  veil(d,'stoneOld',[[u-.18,y+.15],[u,y+.83],[u+.18,y+.15]],y+.12,-.29,.08);
}

function terrace(d: Draw, start: number, width: number, base: number, second=base) {
  const end=start+width, mid=start+width/2;
  post(d,pale,start,end,base-1,95.67,-1.7,-.06);
  for(const u of [start+.28,mid,end-.28]) post(d,pale,u-.27,u+.27,base-1,95.48,-.1,.04);
  for(const u of [mid-width/4,mid+width/4]) {
    const half=width/4-.31, sill=u<mid ? base:second;
    gate(d,'doorGreen',u-half,u+half,sill,94.82,-.055);
    // Each bay meets the street separately. A short stone apron dies into the slope.
    const lip=(x:number)=>{
      const at=(out:number,y:number)=>{
        const [px,pz]=d.f.point(x,out);
        return v3(px,d.v(y),pz);
      };
      return [at(-.06,sill-.35),at(-.06,sill),at(.14,sill),at(.64,sill-.22),at(.64,sill-.35)];
    };
    d.kit.material='stoneOld';
    d.kit.loft(lip(u-half),lip(u+half),[true,true]);
    if(d.detail<2) for(let x=u-half+.09;x<u+half;x+=.19) post(d,'iron',x,x+.03,sill+.04,94.8,.002,.048);
    post(d,'stone',u-half-.06,u+half+.06,94.81,95.04,-.09,.07);
  }
  post(d,pale,start,end,95.44,95.68,-1.7,.13);
  for(const u of [start+.21,mid,end-.21]) post(d,pale,u-.21,u+.21,95.65,96.54,-.22,.13);
  for(const u of [start,mid]) stoneRail(d,u+.22,u+width/2-.22,95.67,96.54,-.17,.09);
}

const central = [2.98,6.46,9.95,13.45,16.95,20.44,23.92];
function upper(axes: number[], main=false) {
  return axes.flatMap((u,i)=>[
    w(u,.665,main && i===3 ? 95.77 : 96.72,99.13,{...whiteFrame,grid:[2,4]}),
    w(u,.61,100.16,101.77,whiteFrame)
  ]);
}
function trim(d: Draw, axes: number[], main=false) {
  for(const [i,u] of axes.entries()) {
    const centre=main && i===3;
    stone(d,pale,u,.665,centre?95.77:96.72,99.13,.14,!centre);
    stone(d,pale,u,.61,100.16,101.77,.16,false);
    slab(d,pale,u-.81,u+.81,99.25,99.53,.145);
    slab(d,'stoneOld',u-.94,u+.94,99.53,99.66,.25);
    if(centre) continue;
    slab(d,pale,u-.71,u+.71,95.76,96.58,.075);
    slab(d,'stone',u-.52,u+.52,95.91,96.42,.09);
    for(const s of [-1,1]) slab(d,pale,u+s*.68-.075,u+s*.68+.075,96.12,96.63,.18);
  }
}
function command(h: House): Front {
  const wings=[2.19,5.8], u=13.45;
  const ground=central.map((x,i)=>i===3 ? leaf(x,.94,94.04,'doorGreen',{own:true,walk:'stone'}) :
    w(x,.685,92.6,94.55,{...whiteFrame,grid:[2,4]}));
  const rows={0:[...ground,...upper(central,true)],1:[],2:upper(wings),14:upper(wings),15:[]};
  const front=sheet(h,[95.73,99.94,104.05],rows,{wall:'limeDark',band:pale,wide:.01},d=>{
    const f=from(d,8.1);
    terrace(f,0,8.1,91.79);
    terrace(f,35,8.07,91.89,91.96);
    skin(d,pale,0,26.9,90.8,95.73,ground);
    for(const x of central) if(x!==u) {
      bars(d,'iron',x,.685,92.6,94.55);
      arched(d,'glass',x-.685,x+.685,94.54,.18,0,.02);
      hood(d,'stone',x,.685,94.55,.18,.12,.12);
    }
    // Narrow mouldings only. The timber leaves themselves are fitted in the opening.
    for(const x of [u-.46,u+.46]) {
      for(const s of [-1,1]) slab(d,'iron',x+s*.34-.023,x+s*.34+.023,91.88,93.94,.035);
      for(const y of [91.88,92.56,93.24,93.9]) slab(d,'iron',x-.36,x+.36,y,y+.048,.035);
    }
    arched(d,'doorGreen',u-.94,u+.94,94.03,.94,0,.035);
    hood(d,'stone',u,.94,94.03,.94,.18,.12);
    for(const s of [-1,1]) {
      const x=u+s*1.88;
      post(d,'stoneOld',x-.28,x+.28,90.75,92.13,.82,1.41);
      turnedStone(d,x,1.11,[[92.1,.24],[92.23,.24],[92.31,.177],[94.98,.158],[95.08,.22],[95.2,.23]],d.detail?6:14);
      post(d,'stone',x-.27,x+.27,95.18,95.47,.84,1.41);
    }
    post(d,pale,u-1.6,u+1.6,90.75,91.52,0,1.03);
    post(d,pale,u-1.6,u+1.6,90.75,91.36,1.03,1.33);
    post(d,pale,u-1.6,u+1.6,90.75,91.20,1.33,1.63);
    post(d,pale,u-2.2,u+2.2,95.43,95.7,0,1.57);
    stoneRail(d,u-2.14,u+2.14,95.69,96.61,1.32,1.54);
    for(const x of [u-2.06,u+2.06]) {
      post(d,pale,x-.1,x+.1,95.66,96.63,1.26,1.6);
      post(d,pale,x-.07,x+.07,96.47,96.63,0,1.4);
      for(let j=1;j<=4;j++)post(d,pale,x-.045,x+.045,95.69,96.47,j*.28-.05,j*.28+.05);
    }
    trim(d,central,true);
    for(const k of [2,14]) {
      const a=side(d,k); trim(a,wings);
      cornice(a,pale,0,a.f.l,102.8,[.08,.12,.2,.26,.4]);
      post(a,'stoneOld',0,a.f.l,103.37,104.07,-.24,.31);
      finial(a,k===2?a.f.l-.42:.42,104.07);
    }
    for(const x of [.16,.76,26.14,26.74]) {
      slab(d,pale,x-.15,x+.15,95.59,102.95,.15);
      finial(d,x,104.91);
    }
    slab(d,'stone',0,26.9,95.56,95.77,.14);
    cornice(d,pale,0,26.9,102.56,[.06,.12,.16,.2,.34]);
    post(d,pale,0,26.9,103.14,104.04,-.15,.22);
    post(d,'stoneOld',-.17,27.07,103.93,104.15,-.3,.41);
    for(const x of [.1,18.5]) baluster(d,'stoneOld',x,x+8.29,104.12,104.97,-.13,.16);
    const gable:[number,number][]=[[8.33,104.96],[u,106.91],[18.57,104.96]];
    veil(d,pale,gable,104.04,-.55,.25);
    veil(d,'stoneOld',gable,104.04,-.64,.42,.23);
    const eye=(angle:number,r:number)=>{
      const [x,z]=d.f.point(u+r*Math.cos(angle),.325); return v3(x,d.v(105.29+r*Math.sin(angle)),z);
    };
    const normal=v3(d.f.n[0],0,d.f.n[1]);
    for(let i=0;i<20;i++) {
      const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
      d.kit.material='stone';
      d.kit.quad(eye(a,.37),eye(b,.37),eye(b,.5),eye(a,.5),normal);
      d.kit.material='dark';
      d.kit.tri(eye(0,0),eye(a,.37),eye(b,.37),normal);
    }
    // Solid garden boundary towards the next plot to the east.
    post(f,'limeFaint',43.07,54.44,91.85,96.28,-.38,-.12);
  });
  // The upper return facing the green villa is blind on G334.
  front.rows[13]=[undefined,undefined,[]];
  return front;
}

// 1772. White mullions, green spandrels and three windows to a bay. The four
// short sides face the descending street, the first is over a basement entrance.
const strips = [95.3,98.33,101.38];
function screens(a: number, b: number, bay: number) {
  const step = (b-a-.38)/3;
  return strips.flatMap((y,i)=>[0,1,2].map(j=>
    w(a+.19+(j+.5)*step,step/2-.055,y,y+1.23,{
      own:true,frame:'white',pane:'plain',rollerFinish:'white',
      rollerDrop:[.95,.36,.25,.6,.22,.52,.9,.16,.28][(i*3+j+bay*2)%9]
    })));
}

function ribs(d: Draw, a: number, b: number) {
  const step=(b-a-.38)/3;
  for(const x of [a,b-.19]) slab(d,'doorGreen',x,x+.19,94.08,104.04,.24);
  for(let i=1;i<3;i++) {
    const x=a+.19+i*step;
    slab(d,'limeOld',x-.049,x+.049,94.14,103.38,.19);
  }
  for(const [i,y] of strips.entries()) for(let j=0;j<3;j++) {
    const x=a+.19+j*step;
    slab(d,'ribMoss',x+.046,x+step-.046,i?y-1.76:94.21,y-.015,.07);
  }
  slab(d,'ribMoss',a+.19,b-.19,102.62,103.35,.07);
  slab(d,'white',a,b,93.89,94.23,.29);
  post(d,'white',a,b,103.3,104.22,-.18,.2);
}

function corner(h: House): Front {
  const l=10.56, glass={frame:'white',pane:'plain',grid:[3,1],own:true} as const;
  const rows:Record<number,Hole[]>={
    0:[w(1.63,1.35,91.08,93.76,{pane:'loggia',own:true}),
      w(4.99,1.61,91.23,93.76,glass),w(8.57,1.62,91.23,93.76,glass),
      ...[0,1,2].flatMap(i=>screens(l*i/3,l*(i+1)/3,i))],
    1:strips.flatMap(y=>[6.1,8.15].map(x=>w(x,.36,y+.15,y+.85,{...whiteFrame,grid:[1,1]}))),
    4:[],6:[],8:[],10:[],12:[w(2.2,1.63,91.5,93.55,glass)],13:[w(1.75,1.38,91.51,93.55,glass)]
  };
  const wings=[3.7,3.47,3.67,3.28];
  wings.forEach((s,i)=>{ rows[5+2*i]=[w(s/2,s/2-.22,91.62,93.51,glass),...screens(0,s,i+2)]; });
  return sheet(h,[94.15,97.24,100.28,103.65],rows,
    {wall:'limeFaint',band:'white',wide:.01,loggiaOpen:true},d=>{
      for(let j=0;j<3;j++) ribs(d,j*l/3,(j+1)*l/3);
      // Recessed lobby and the awning. No shop signs or lettering.
      post(d,'glass',.39,2.88,91.16,93.65,-1.15,-1.09);
      for(const x of [.4,1.19,2.03,2.82]) post(d,'ironWhite',x,x+.06,91.16,93.68,-1.1,-1.02);
      for(const x of [0,3.1,6.73,10.22]) post(d,'limeCream',x,x+.29,90.68,93.95,0,.26);
      post(d,'limeGrey',.28,3.1,90.57,91.22,-1.2,.56);
      post(d,'stoneOld',.28,3.1,90.59,91.03,.56,.86);
      const {kit,f,v}=d;
      kit.material='limeCrimson';
      const awning=(x:number)=>[[.12,93.82],[1.68,93.2],[1.68,93.12],[.12,93.74]].map(([out,y])=>{
        const [px,pz]=f.point(x,out); return v3(px,v(y),pz);
      });
      kit.loft(awning(3.41),awning(10.23),[true,true]);
      post(d,'limeCrimson',3.41,10.23,92.97,93.2,1.63,1.68);
      for(const k of [6,8,10,12,13]) {
        const t=side(d,k);
        slab(t,'doorGreen',0,t.f.l,94,103.8,.075);
        post(t,'white',0,t.f.l,103.65,104.15,-.14,.12);
      }
      wings.forEach((s,i)=>{
        const t=side(d,5+2*i);
        ribs(t,0,s);
        post(t,'limeGrey',0,.21,88.02+i*.47,93.92,0,.19);
        post(t,'limeGrey',s-.21,s,88.36+i*.47,93.92,0,.19);
        if(!i) {
          // The street rises 44 cm across the garage, so the bottom edge
          // and apron follow the grade rather than forming one tall step.
          const end=(x:number,y:number,out:number)=>{
            const [px,pz]=t.f.point(x,out);
            return v3(px,t.v(y),pz);
          };
          const jamb=(x:number,y:number)=>[end(x,y,.01),end(x,y,.065),end(x,91.21,.065),end(x,91.21,.01)];
          kit.material='dark';
          kit.loft(jamb(.22,88.29),jamb(s-.22,88.71),[true,true]);
          const lip=(x:number,y:number)=>[end(x,y-.2,0),end(x,y,0),end(x,y-.03,.32),end(x,y-.2,.32)];
          kit.material='stoneOld';
          kit.loft(lip(.22,88.29),lip(s-.22,88.71),[true,true]);
          post(t,'limeGrey',.21,s-.21,91.19,91.55,0,.21);
        } else {
          const low=88.56+i*.46;
          slab(t,'glass',.48,s-.48,low,low+.56,.035);
          bars(t,'iron',s/2,s/2-.48,low,low+.56);
        }
      });
      // The short railing of 678 starts at 14.48 on this wall, ahead of the gates.
      for(const x of [10.58,12.28,13.98]) post(d,'white',x,x+.22,90.63,93.71,-.6,-.34);
      for(const a of [10.8,12.5]) {
        const sill=a<12 ? 91.08:91.13;
        post(d,'stoneOld',a,a+1.48,90.84,sill,-.58,-.34);
        post(d,'limeOld',a,a+1.48,sill,91.92,-.54,-.48);
        for(let i=0;i<10;i++) post(d,'ironWhite',a+i*.16,a+i*.16+.04,91.9,93.41,-.54,-.46);
        post(d,'white',a,a+1.48,93.39,93.48,-.56,-.44);
      }
      post(d,'slate',14.20,14.49,90.82,92.01,-.53,-.2);
      // The pink roof at the back is visible in the ortho. Open sides beneath
      // are provisional. Stop short of the adjoining shed and the two houses.
      post(d,'limeGrey',4.35,13.28,87.79,91.17,-15.88,-11.03);
      for(const x of [6.9,12.95]) for(const z of [-14.64,-12.1]) post(d,pale,x,x+.15,91.15,93.31,z,z+.15);
      post(d,'limeRose',6.63,13.28,93.29,93.49,-14.86,-11.82);
    });
}

// 2616. The line between the two neighbours runs obliquely to the villa.
// The garden stays level behind the retaining wall. The arch is on the street.
function garden(d:Draw) {
  const x0=-.71,x1=15.39, u=6.75;
  const depth=(x:number)=>7.62-(x-x0)*.61/(x1-x0);
  const p=(x:number,y:number,out:number)=>{
    const [a,b]=d.f.point(x,out);
    return v3(a,d.v(y),b);
  };
  const top=95.86;
  d.kit.material='limeDark';
  d.kit.quad(p(x0,90,depth(x0)),p(x1,90,depth(x1)),p(x1,top,depth(x1)),p(x0,top,depth(x0)));
  d.kit.material='limeTan';
  d.kit.quad(p(x0,top,0),p(x0,top,depth(x0)),p(x1,top,depth(x1)),p(x1,top,0),v3(0,1,0));
  for(const x of [x0,x1]) post(d,'limeDark',x-.065,x+.065,90,top,0,depth(x));
  for(let i=0;i<16;i++) {
    const a=x0+(x1-x0)*i/16,b=x0+(x1-x0)*(i+1)/16,z=depth(a);
    post(d,'limeGrey',a,b,90.68,92.63,z-.06,z+.055);
    post(d,'stoneOld',a,b,top-.12,top+.035,z-.23,z+.09);
    rail(d,a,b,top,z-.03,'iron',.95);
  }
  for(const x of [x0,4.23,9.3,x1]) post(d,'stoneOld',x-.15,x+.15,top,top+1.01,depth(x)-.21,depth(x)+.09);
  const z=depth(u)+.095;
  gate(d,'door',u-.72,u+.72,92.39,95.02,z);
  arched(d,'door',u-.72,u+.72,95,.29,z,z+.055);
  for(const x of [u-.82,u+.82]) {
    post(d,pale,x-.1,x+.1,91.88,95.06,z-.05,z+.19);
    post(d,'stoneOld',x-.16,x+.16,91.94,92.86,z-.06,z+.26);
  }
  for(let i=0;i<12;i++){
    const t=(k:number)=>Math.PI*k/12;
    const ring=(k:number)=>[[.72,.29],[.93,.48]].flatMap(([r,h],j)=>
      (j?[z+.22,z-.04]:[z-.04,z+.22]).map(out=>p(u+r*Math.cos(t(k)),95+h*Math.sin(t(k)),out)));
    d.kit.material=pale;
    d.kit.loft(ring(i),ring(i+1));
  }
  post(d,'stone',u-.09,u+.09,95.25,95.61,z+.1,z+.27);
  post(d,'stoneOld',u-.83,u+.83,91.84,92.39,z-.16,z+.25);
  post(d,'stoneOld',u-.83,u+.83,91.87,92.22,z+.25,z+.51);
  for(let i=0;i<4;i++) post(d,'stoneOld',5.38,7.53,95.78,96.43-.14*i,0,.34+.29*i);
}

function villa(h:House):Front {
  const pairs=[[2.38,97.33,99.32],[10.49,97.33,99.32],[2.38,101.2,103.3],[10.49,101.2,103.3],[6.45,105.45,107.15]];
  const rows=[leaf(6.45,.8,99.2,'door',{own:true}),w(6.45,.79,100.51,103.3,whiteFrame),
    ...pairs.flatMap(([u,y,t])=>[u-.69,u+.69].map(x=>w(x,.48,y,t,{...whiteFrame,grid:[2,1]})))];
  const front=sheet(h,[100.43,104.53,109.12],{3:rows},{wall:'doorGreen',band:pale,wide:.12,lowerStoreys:0},d=>{
    garden(d);
    for(const [u,y,t] of pairs) for(const x of [u-.69,u+.69]) {
      stone(d,'limeOld',x,.48,y,t,.165);
      bars(d,'iron',x,.48,y,y+.24);
      slab(d,'white',x-.49,x+.49,t-.47,t-.39,.122);
    }
    for(const [u,y] of [...pairs.map(([x,,t])=>[x,t]),[6.45,103.3]]) {
      const r=u===6.45 && y===103.3 ? 1.05:1.42;
      veil(d,'limeOld',[[u-r,y+.15],[u,y+.43],[u+r,y+.15]],y+.09,.03,.2);
      turnedStone(d,u,.13,[[y+.08,.13],[y+.29,.17],[y+.44,.06]],8);
    }
    stone(d,pale,6.45,.8,96.4,99.19,.22,false);
    arched(d,'glass',5.65,7.25,99.15,.22,0,.03);
    hood(d,pale,6.45,.8,99.2,.23,.23,.22);
    stone(d,'limeOld',6.45,.79,100.49,103.3,.19,false);
    balcony(d,4.96,7.94,100.47,.94,'stoneOld','iron');
    for(const x of [0,4.08,8.35,12.41]) {
      const y=x===0||x===12.41 ? 106.63:109.19;
      slab(d,pale,x,x+.48,95.76,y,.15);
      post(d,'limeOld',x-.06,x+.54,y-.33,y,-.4,.22);
    }
    for(const [a,b,y] of [[0,4.2,106.27],[8.65,12.9,106.27],[4.12,8.74,108.78]]) {
      cornice(d,'limeOld',a,b,y-.34,[.08,.14,.18]);
      baluster(d,pale,a,b,y,y+.55,-.24,.15);
      slab(d,pale,a,b,y-.94,y-.84,.07);
    }
  },3);
  // The door belongs on wall 3 above the garden, not in mid-air on wall 0.
  front.rows[0]=[[]];
  return front;
}

// A small light roof at the south end of the plot. The openings still need
// a view from the garden.
function lowRoof(h:House):Front {
  return sheet(h,[89.39],{0:[leaf(1.33,.44,89.23,'door',{y0:87.4,raisedEntry:true,surveyedEntry:true}),w(4.27,.55,88.12,89.12,whiteFrame)],1:[],2:[],3:[]},
    {wall:'limeCream',band:pale,wide:.01},()=>{});
}

// 678. A staggered diamond repeat over the two halves, clear of the actual
// openings. Only draw the pattern at close range.
function diamonds(d:Draw,holes:Hole[]) {
  if(d.detail) return;
  const {f,kit,v}=d;
  const normal=v3(f.n[0],0,f.n[1]);
  const pt=(u:number,y:number)=>{
    const [x,z]=f.point(u,.016);
    return v3(x,v(y),z);
  };
  kit.material='azulejoStraw';
  for(let i=0;i<34;i++) {
    const y=91.88+.33*i;
    const gaps=holes.filter(o=>y>o.y0-.18 && y<o.y1+.18);
    for(let u=.22+.19*(i%2);u<f.l-.18;u+=.39) {
      if(gaps.some(o=>Math.abs(u-o.u)<o.half+.17)) continue;
      const a=pt(u-.138,y),b=pt(u,y+.145),c=pt(u+.138,y),e=pt(u,y-.145);
      const p=pt(u-.087,y),q=pt(u,y+.092),r=pt(u+.087,y),s=pt(u,y-.092);
      kit.quad(a,b,q,p,normal); kit.quad(b,c,r,q,normal);
      kit.quad(c,e,s,r,normal); kit.quad(e,a,p,s,normal);
    }
  }
}

function tiledFlats(h:House):Front {
  const axes=[1.82,5.76,8.93,12.76,16.18,19.99,23.16,27.1];
  const levels=[94.34,97.32,100.28];
  const windows=axes.flatMap((u,i)=>[
    i===2 || i===5 ? leaf(u,.65,93.86,i===2?'timber':'iron',{own:true,blind:false,glazed:true}):
      w(u,.7,92.59,93.87,{own:true,frame:'timber',grid:[2,1],rollerFinish:'white',rollerDrop:i===1||i===6?.46:.94}),
    ...levels.map((y,j)=>w(u,.66,y+.06,y+2.28,
      {own:true,frame:'timber',grid:[2,1],rollerFinish:'white',rollerDrop:[.94,.76,.14,.92,.89,.34,.72,.98][(i+j)%8]}))
  ]);
  const small=[92.5,95.54,98.5,101.45].map(y=>w(5.41,.4,y,y+.63,{own:true,frame:'white',pane:'plain'}));
  return sheet(h,[...levels,103.16],{0:windows,1:small,3:[]},{wall:'brickRose',band:'plaster',wide:.12,fitEntry:true},d=>{
    skin(d,'limeFaint',0,d.f.l,91.59,103.33,windows,.012);
    diamonds(d,windows);
    slab(d,'brickRose',14.27,14.68,91.6,103.35,.04);
    for(const [i,x] of axes.entries()) if(i!==2 && i!==5) slab(d,i<4?'limeSalmon':'graniteRose',x-.7,x+.7,91.65,92.55,.059);
    for(const y of levels) {
      for(const [i,x] of axes.entries()) {
        const a=x-1.04,b=x+1.04;
        const material=i<4?'limeSalmon':'brickRose';
        post(d,pale,a,b,y-.16,y,0,1.08);
        post(d,material,a,b,y-.17,y+.91,1.02,1.14);
        for(const u of [a,b]) {
          post(d,'ironWhite',u-.02,u+.02,y+.86,y+.92,0,1.09);
          if(d.detail>1) continue;
          for(let t=.08;t<1;t+=.16) post(d,'ironWhite',u-.024,u+.024,y,y+.9,t,t+.033);
        }
      }
      for(const k of [1,5]) {
        const a=axes[k]+1.04,b=axes[k+1]-1.04;
        post(d,pale,a,b,y-.16,y,0,1.08);
        rail(d,a,b,y,1.04,'ironWhite');
      }
    }
    post(d,pale,-.31,d.f.l+.31,103.12,103.25,-.08,1.27);
    post(d,'slate',-.31,d.f.l+.31,103.23,103.34,1.18,1.31);
    // Small gate and the dark service door face the space between 678 and 1772.
    const east=side(d,3);
    gate(east,'door',11.52,12.46,91.08,93,.04);
    post(east,'stoneOld',11.5,12.48,90.79,91.08,0,.23);
    for(const x of [-1.22,-.1]) post(d,'white',x,x+.1,90.8,92.05,-.2,0);
    rail(d,-1.2,0,91.16,-.09,'ironWhite',.94);
    rail(d,28.96,30.28,91.49,-.15,'ironWhite',.89);
    const yard=side(d,2);
    post(yard,'stoneOld',26.24,27.66,88.56,89.17,0,.32);
    post(yard,'stoneOld',26.24,27.66,88.52,88.99,.32,.61);
    post(yard,'stoneOld',26.24,27.66,88.39,88.81,.61,.89);
  });
}

// 5230. The gates reach the pavement, the parapet belongs to the low deck.
function garages(h:House):Front {
  const gates=[1.65,4.76,7.87,10.98];
  const thresholds=[91.34,91.46,91.54,91.62];
  return sheet(h,[94.74],{0:[...gates.map((x,i)=>leaf(x,1.24,93.92,'slate',{own:true,y0:thresholds[i],raisedEntry:true,surveyedEntry:true})),
    leaf(13.54,.66,93.92,'iron',{own:true,y0:91.79,raisedEntry:true,surveyedEntry:true})],1:[],2:[],3:[]},
    {wall:'limeDark',band:'limeDark',wide:.01},d=>{
    for(const [i,x] of gates.entries()) {
      for(const u of [x-1.38,x+1.38]) post(d,'limeDark',u-.12,u+.12,90.92,94.08,0,.2);
      if(!d.detail) for(let j=0;j<14;j++) {
        const y=thresholds[i]+.13+j*.16;
        post(d,'iron',x-1.2,x+1.2,y,y+.016,.014,.026);
      }
    }
    post(d,'limeDark',0,14.67,94.63,95.34,-.2,.06);
    post(d,'ribAsh',-.04,14.73,93.97,94.46,-.04,.26);
    for(const u of [0,14.47]) post(d,'limeDark',u,u+.2,94.69,95.34,-4.47,.05);
    if(!d.detail) for(let j=0;j<7;j++) post(d,'slate',13.37+j*.102,13.386+j*.102,91.83,93.9,.05,.077);
  });
}

// 2746. The open part of the three balconies has a side light in the west
// return. Over them the fourth row of windows is set back behind the rail.
function upperFlats(h:House):Front {
  const decks=[94.91,97.93,100.95];
  const windows=decks.flatMap(y=>[
    w(2.07,1.03,y+.89,y+2.17,{own:true,grid:[2,1],frame:'iron'}),
    ...[5.98,8.69].map(u=>w(u,.83,y+.08,y+2.25,{own:true,grid:[2,1],frame:'iron'}))
  ]);
  const flank=decks.flatMap(y=>[w(4.29,.35,y+1.62,y+2.15,{own:true,frame:'white'}),
    w(5.42,.35,y+1.62,y+2.15,{own:true,frame:'white'}),
    w(7.21,.45,y+.85,y+2.18,{own:true,frame:'iron'}),
    w(9.63,.43,y+1.61,y+2.18,{own:true,frame:'iron'})]);
  return sheet(h,[...decks,103.97],{0:windows,1:flank,3:[]},
    {wall:'limeDark',band:'white',loggiaOpen:true,wide:.01},d=>{
      skin(d,'white',4.04,10.48,94.84,103.91,windows);
      for(const u of [.06,3.83,10.14]) post(d,'white',u,u+.43,94.62,104.81,.01,1.84);
      post(d,'slate',9.17,10.14,94.61,104.99,1.63,1.95);
      for(const [i,y] of [...decks,103.97].entries()) {
        post(d,'white',4.24,10.26,y-.23,y,-.04,1.85);
        rail(d,4.24,9.17,y,1.73,'iron',.95);
        if(i===3) rail(d,.48,3.82,y,.15,'iron',.95);
        else pane(d.kit,side(d,3).f,.82,.44,d.v(y+.11),d.v(y+2.14),.04,'iron');
      }
      post(d,'limeGrey',.47,3.82,103.88,104.55,-.18,.19);
      post(d,'white',-.08,10.66,103.89,104.01,-1.18,.13);
      post(d,'limeFaint',0,10.61,104,106.57,-1.27,-1.09);
      for(const u of [1.71,4.19,6.45,8.91])
        pane(d.kit,d.f,u,.62,d.v(104.82),d.v(106.05),-1.05,'iron');
      const rear=side(d,2);
      for(const u of [1.71,5.29,8.91])
        pane(d.kit,rear.f,u,.6,d.v(104.73),d.v(106.06),.04,'iron');
      const east=side(d,1);
      skin(east,'white',3.43,6.39,94.45,106.84,flank);
      skin(east,'slate',6.4,11.67,94.9,106.85,flank);
      pane(d.kit,east.f,6.41,.56,d.v(107.22),d.v(108.09),.056,'iron');
    });
}

// 3491. Triple reeds at each pier, square heads, two stone urns.
function ochreVilla(h:House):Front {
  const x=[1.93,5.08,8.3], light={own:true,grid:[2,1],frame:'white'} as const;
  const windows=x.flatMap((u,i)=>[
    i===1 ? leaf(u,.59,93.72,'doorGreen',{own:true,surveyedEntry:true}):w(u,.46,92.84,94.49,light),
    w(u,.48,96.22,97.93,light)
  ]);
  const flank=[2.09,5.24,8.34].flatMap((u,i)=>[
    w(u,.49,92.88,94.5,light),w(u,.48,i===1?95.45:96.27,97.86,light)
  ]);
  return sheet(h,[95.31,98.71],{0:windows,1:flank,5:[w(9.68,.46,92.77,94.38,light),w(9.68,.46,96.27,97.86,light)]},
    {wall:'ochre',band:pale,wide:.115,fitEntry:true,
      // The short returns are above the basement landing. The long back
      // wall has the entrance, clear of the stair corner and the deck.
      second:s=>s.edge===2||s.edge===3||s.edge===4,
      cellar:s=>s.edge===4 ? [
        {u:1.7-s.l/2,half:.5,y0:0,y1:2.05,pane:'door',colour:'shutter'},
        {u:s.l/2-1.7,half:.45,y0:1,y1:1.81,pane:'sash'}
      ]:[{u:0,half:.34,y0:1.04,y1:1.93,pane:'half'}]},d=>{
      skin(d,pale,0,10.29,90.13,92.05,windows,.035);
      for(const u of [.42,3.54,6.65,9.87]) {
        for(const x of [u-.25,u,u+.25]) slab(d,pale,x-.06,x+.06,92,98.48,.105);
        post(d,pale,u-.35,u+.35,98.31,98.55,0,.2);
        post(d,pale,u-.41,u+.41,98.53,98.84,0,.29);
        post(d,pale,u-.32,u+.32,98.81,99.64,-.25,.25);
        slab(d,'ochre',u-.22,u+.22,98.92,99.5,.28);
        if(u>1 && u<9) {
          post(d,'stoneOld',u-.36,u+.36,99.58,99.88,-.28,.29);
          turnedStone(d,u,.02,[[99.87,.14],[100,.14],[100.17,.23],[100.34,.26],[100.43,.2],[100.5,.21]],12);
        }
      }
      for(const u of [x[0],x[2]]) {
        slab(d,'dark',u-.55,u+.55,90.97,91.74,.043);
        bars(d,'iron',u,.54,90.98,91.74);
        stone(d,'stoneOld',u,.55,90.98,91.74,.056,false);
        slab(d,pale,u-.63,u+.63,92.63,92.83,.16);
        slab(d,pale,u-.62,u+.62,94.52,94.68,.09);
        slab(d,pale,u-.47,u+.47,92.17,92.52,.066);
      }
      for(const u of x) {
        slab(d,pale,u-.65,u+.65,96.07,96.2,.17);
        slab(d,pale,u-.5,u+.5,95.62,95.96,.067);
        slab(d,'white',u-.46,u+.46,97.42,97.47,.07);
      }
      slab(d,pale,0,10.29,95.25,95.4,.07);
      cornice(d,pale,0,10.29,98.55,[.08,.17,.26]);
      post(d,'limeTan',0,10.29,98.88,99.4,-.23,.08);
      post(d,'stoneOld',0,10.29,99.38,99.51,-.26,.15);
      const u=x[1];
      for(const a of [u-.86,u+.67]) slab(d,pale,a,a+.19,90.62,94.19,.13);
      slab(d,'glass',u-.59,u+.59,93.71,94.19,.04);
      bars(d,'iron',u,.58,93.72,94.19);
      slab(d,pale,u-.92,u+.92,94.2,94.53,.14);
      slab(d,pale,u-.52,u+.52,94.53,94.72,.15);
      for(const a of [u-.63,u+.63]) veil(d,pale,[[a-.18,94.21],[a+.18,94.21]],93.99,.05,.14);
      for(const y of [92.8,96.16]) for(const u of [2.09,5.24,8.34]) {
        const s=y>96&&u===5.24?y-.82:y;
        slab(side(d,1),pale,u-.61,u+.61,s-.1,s+.02,.23);
      }
      // The service passage towards 2675 is two metres wide.
      for(const u of [10.33,12.12]) post(d,'stoneOld',u,u+.17,90.19,93.12,-.14,.11);
      rail(d,10.5,12.12,90.65,.012,'iron',2.03);
      arched(d,'iron',10.48,12.12,92.64,.15,-.015,.035);
      // The low deck and light overhang below the rear windows.
      const rear=side(d,4);
      post(rear,'limeGrey',2.26,8.35,90.71,90.87,0,3.17);
      for(const u of [2.45,7.99]) post(rear,'white',u,u+.12,87.79,95.1,2.4,2.53);
      post(rear,'limeCream',2.31,8.34,95.08,95.28,0,2.62);
    });
}

// 2675. The stone rail has two perforated panels. Leave the carving to a
// separate pass. Keep the heavy ends and brackets visible on the street.
function carvedRail(d:Draw,u:number,y:number) {
  post(d,'stoneOld',u-1.11,u+1.11,y-.28,y,0,.91);
  for(const x of [u-.86,u+.86]) {
    post(d,'stoneOld',x-.09,x+.09,y-.91,y-.28,0,.32);
    post(d,pale,x-.15,x+.15,y-.61,y-.28,0,.66);
  }
  for(const x of [u-.99,u,u+.99]) {
    post(d,'stoneOld',x-.1,x+.1,y,y+.99,.72,.92);
    if(x!==u) post(d,'stoneOld',x-.1,x+.1,y,y+.87,0,.74);
  }
  for(const x of [u-.51,u+.51]) {
    post(d,'stoneOld',x-.42,x+.42,y,y+.18,.72,.92);
    post(d,'stoneOld',x-.42,x+.42,y+.76,y+.91,.71,.93);
    for(const a of [x-.31,x,x+.31]) post(d,pale,a-.052,a+.052,y+.18,y+.76,.75,.9);
    post(d,pale,x-.42,x+.42,y+.41,y+.52,.74,.91);
  }
}

function peachVilla(h:House):Front {
  const light={frame:'white',grid:[2,2],own:true,rollerDrop:.24,rollerFinish:'limeCrimson'} as const;
  const flank=(x:number)=>[w(x,.57,92.05,93.94,light),w(x,.57,95.84,97.65,light)];
  const door=[leaf(1.6,.59,93.5,'doorGreen',{own:true,surveyedEntry:true}),
    w(1.6,.55,95.02,97.55,light),w(1.6,.5,99.12,100.68,light)];
  const left=flank(2.16),right=flank(1.79);
  return sheet(h,[94.98,98.83,101.84],{0:left,1:[],2:door,3:[],4:right,5:[],
    6:[w(.94,.46,95.32,96.85,{...whiteFrame,grid:[2,2]})],11:flank(10.27)},
    {wall:'rose',band:pale,wide:.12},d=>{
      for(const [k,holes] of [[0,left],[2,door],[4,right]] as const) {
        const a=side(d,k),l=a.f.l;
        skin(a,pale,0,l,89.87,91.05,holes,.038);
        const top=k===2?101.85:99.55;
        cornice(a,'stoneOld',0,l,top-.43,[.08,.15,.23]);
        post(a,'limeTan',0,l,top-.07,top+.11,-.26,.27);
        if(k!==2) {
          slab(a,pale,0,l,94.79,94.97);
          slab(a,pale,0,l,98.76,98.87);
          const x=holes[0].u;
          slab(a,'dark',x-.56,x+.56,90.54,90.99,.045);
          bars(a,'iron',x,.55,90.55,90.99);
          bars(a,'iron',x,.57,92.06,92.37);
        }
        for(const o of holes) {
          const base=o.pane==='door'?90.49:o.y0;
          stone(a,'limeCream',o.u,o.half,base,o.y1,.168,o.pane!=='door',.108);
          if(k===2 && o!==door[2]) {
            arched(a,'glass',o.u-o.half,o.u+o.half,o.y1,.19,0,.04);
            hood(a,pale,o.u,o.half,o.y1,.19,.16,.17);
          } else veil(a,pale,[[o.u-o.half-.21,o.y1+.16],[o.u,o.y1+.31],[o.u+o.half+.21,o.y1+.16]],o.y1+.08,.017,.14);
        }
      }
      slab(d,pale,.02,.47,90.41,99.36,.055);
      slab(side(d,4),pale,3.72,4.14,90.17,99.36,.055);
      const mid=side(d,2);
      carvedRail(mid,1.6,94.98);
      for(let i=0;i<8;i++) slab(mid,pale,.91+i*.18,1+i*.18,101.06,101.32,.08);
      post(mid,'stoneOld',.84,2.36,90.22,90.89,0,.31);
      post(mid,'stoneOld',.84,2.36,90.25,90.72,.31,.59);
      post(mid,'stoneOld',.84,2.36,90.22,90.55,.59,.9);
    });
}

// 1481. The tiled panel belongs to the architecture of the low entrance.
function twinEntry(h:House):Front {
  const door=[leaf(1.34,.99,92.45,'doorGreen',{y0:90.34,own:true,raisedEntry:true,surveyedEntry:true}),
    leaf(4.28,.97,92.67,'iron',{y0:90.28,own:true,glazed:true,blind:false,raisedEntry:true,surveyedEntry:true})];
  const empty:Record<number,Hole[]>=Object.fromEntries(h.outline!.map((_,k)=>[k,[]]));
  return sheet(h,[94.21],{...empty,0:door},{wall:'limeDark',band:pale,wide:.1,lowerStoreys:0},d=>{
    const recess=side(d,2);
    pane(d.kit,recess.f,1,.85,d.v(90.86),d.v(92.55),.04,'iron');
    post(recess,'stoneOld',0,2,92.55,92.94,0,.24);
    post(d,'stoneOld',5.96,8.04,89.5,90.34,-.16,.01);
    post(d,'slate',5.96,8.04,90.34,91.46,-.14,.02);
    rail(d,5.96,8.04,91.44,-.06,'iron',.16);
    skin(d,'limeTan',0,2.77,89.54,93.61,door);
    skin(d,pale,2.77,5.96,89.54,94.21,door);
    for(const x of [.09,2.42,2.77,5.32]) post(d,pale,x,x+.18,89.86,93.29,0,.13);
    for(const x of [2.78,5.4]) {
      for(const dx of [0,.24]) slab(d,'limeOld',x+dx,x+dx+.14,90.23,94.04,.17);
      post(d,'stoneOld',x,x+.39,94.03,94.28,0,.21);
    }
    for(const x of [3.62,4.93]) slab(d,'iron',x-.025,x+.025,90.28,92.65,.042);
    for(const y of [91.08,91.18]) slab(d,'iron',3.31,5.25,y,y+.026,.05);
    if(!d.detail) for(let j=1;j<=16;j++) {
      const t=90.32+j*.124;
      slab(d,'shutter',.36,2.32,t,t+.012,.023);
    }
    for(const y of [92.81,93.57]) slab(d,'stone',0,2.77,y,y+.1,.1);
    post(d,pale,2.76,5.96,92.89,93.05,0,.19);
    post(d,'limeGrey',3.07,5.5,93.14,94.17,0,.18);
    post(d,'azulejoWhite',3.36,5.21,93.23,94.04,.16,.2);
    post(d,'stoneOld',3.13,5.43,94.14,94.33,-.19,.25);
    if(!d.detail) {
      const swag:[number,number][]=Array.from({length:17},(_,j)=>[3.43+j*.106,93.83-.34*Math.sin(j*Math.PI/16)]);
      veil(d,'azulejo',swag,93.35,.2,.225,.08);
      for(const [x,y] of swag.filter((_,k)=>k%2===0)) post(d,'azulejo',x-.052,x+.052,y-.13,y+.065,.22,.24);
    }
    // The top over the first gate is set back behind its lower parapet.
    post(d,'stoneOld',.02,2.75,93.58,93.71,0,.09);
  });
}

// 1392. One retaining wall, with a different angle from that of the villa.
// Its ends meet 4730 and the west jamb of the garages of 5230.
function highWall(d:Draw) {
  const {f,kit,v}=d;
  const a=f.point(-1,6.08),b=f.point(25.56,5.21);
  const front=wallOf(kit,[a,b,f.point(10,-1)],0), t={...d,f:front};
  const deck=(u:number,z:number)=>{
    const [x,y]=f.point(u,z);
    return v3(x,v(94.43),y);
  };
  kit.material='limeSand';
  kit.quad(deck(-1,6.08),deck(25.56,5.21),deck(25.56,0),deck(-1,0),v3(0,1,0));
  post(d,'limeGrey',-1,-.82,89.58,94.43,0,6.08);
  post(d,'limeGrey',25.41,25.56,90.21,94.43,-.21,5.21);
  post(d,'limeGrey',15.11,25.56,90.37,94.43,-1.55,0);
  for(const [left,right] of [[0,8.36],[9.69,16.09],[19.85,front.l]]) {
    post(t,'white',left,right,89.35,95.49,-.32,.01);
    post(t,'limeCream',left,right,89.22,90.26+.047*right,-.05,.08);
  }
  post(t,'white',8.36,9.69,94.06,95.49,-.32,.01);
  post(t,'white',16.09,19.85,93.41,95.49,-.32,.01);
  for(const x of [0,5.65,8.18,9.69,11.1,15.92,19.85,26.36])
    post(t,pale,x,x+.17,89.61,95.5,-.05,.086);
  post(t,pale,0,front.l,95.39,95.63,-.37,.11);
  // A barred pedestrian gate under a transom and the broad, panelled gate.
  post(t,'stoneOld',8.36,9.69,89.87,90.72,-.34,.23);
  post(t,'ironWhite',8.36,9.69,90.72,94.06,-.17,-.1);
  post(t,'glass',8.43,9.62,90.87,93.98,-.1,-.075);
  for(let j=0;j<=7;j++) post(t,'ironWhite',8.4+j*.172,8.43+j*.172,90.78,94,-.075,-.02);
  for(const y of [91.12,93.14,93.32]) post(t,'ironWhite',8.38,9.65,y,y+.06,-.07,0);
  post(t,'stoneOld',16.09,19.85,90.81,91.49,-.32,.15);
  gate(t,'limeOld',16.09,19.85,91.49,93.41,-.14);
  for(let j=1;j<=3;j++) post(t,'limeSmoke',16.09+j*.94,16.12+j*.94,91.52,93.4,-.085,-.055);
  post(t,'slate',16.09,19.85,93.38,93.51,-.08,.04);
}

function bowedRail(d:Draw) {
  const c=7.76;
  const line=(u:number)=>.76+.45*Math.exp(-((u-c)**2)/1.13);
  const p=(u:number,y:number,out:number)=>{
    const [x,z]=d.f.point(u,out);
    return v3(x,d.v(y),z);
  };
  const n=d.detail?12:36;
  const section=(u:number)=>[p(u,101.53,0),p(u,101.53,line(u)),p(u,101.72,line(u)),p(u,101.72,0)];
  for(let i=0;i<n;i++) {
    const a=4.32+6.88*i/n,b=4.32+6.88*(i+1)/n;
    d.kit.material='stoneOld';
    d.kit.loft(section(a),section(b),[!i,i===n-1]);
    const f=wallOf(d.kit,[d.f.point(a,line(a)),d.f.point(b,line(b)),d.f.point(c,-1)],0);
    rail({...d,f},0,f.l,101.72,0,'ironWhite',.87);
  }
  for(const u of [4.32,11.2]) {
    const f=wallOf(d.kit,[d.f.point(u,0),d.f.point(u,line(u)),d.f.point(c,0)],0);
    rail({...d,f},0,f.l,101.72,0,'ironWhite',.87);
  }
  post(d,'stoneOld',c-.17,c+.17,100.96,101.53,0,.48);
  post(d,pale,c-.26,c+.26,101.22,101.53,0,.83);
}

function yellowPair(h:House):Front {
  const axes=[2.19,5.42,7.76,10.1,13.19];
  const light={grid:[2,1],frame:'white',own:true,rollerDrop:.18,rollerFinish:'doorMaroon'} as const;
  const windows=axes.flatMap((u,i)=>[
    w(u,.62,i===2?98.08:98.52,100.4,light),
    w(u,.62,i>0&&i<4?101.79:102.27,104.16,light)
  ]);
  const other=[w(3.04,1.93,96.56,97.61,{...whiteFrame,grid:[4,1]}),
    w(3.04,1.93,99.81,100.76,{...whiteFrame,grid:[4,1]}),
    w(1.66,.47,102.94,104.62,whiteFrame),w(4.38,.47,102.94,104.62,whiteFrame)];
  return sheet(h,[98.02,101.68,106.61],{0:windows,1:[w(1.65,.56,98.61,100.39,light),w(1.65,.56,102.26,104.1,light)],
    2:[],3:[],4:other,5:[]},{wall:'yellow',band:pale,wide:.12,lowerStoreys:0},d=>{
    highWall(d);
    for(const x of [.08,3.54,11.62,14.82]) slab(d,'white',x,x+.46,94.52,106.34,.102);
    for(const o of windows) {
      const rise=o.u===7.76&&o.y0<99?.52:.16;
      for(const s of [-1,1]) slab(d,pale,o.u+s*.7-.079,o.u+s*.7+.079,o.y0,o.y1,.084);
      arched(d,'doorMaroon',o.u-o.half,o.u+o.half,o.y1,rise,0,.058);
      hood(d,'white',o.u,o.half,o.y1,rise,.13,.12);
      if(o.y0>102 || o.y0<101) slab(d,'white',o.u-.77,o.u+.77,o.y0-.11,o.y0,.16);
    }
    cornice(d,'white',0,15.38,106.15,[.13,.21,.33]);
    if(d.detail<2) for(let i=0;i<78;i++) slab(d,'white',.11+i*.194,.19+i*.194,106,106.17,.155);
    bowedRail(d);
    const f=side(d,4);
    skin(f,'limeOld',0,f.f.l,94.41,106.28,other);
    for(const o of other) post(f,'limeTan',o.u-o.half-.16,o.u+o.half+.16,o.y1+.09,o.y1+.2,0,.75);
    for(const k of [3,4,5,6]) {
      const x=side(d,k);
      post(x,'limeOld',0,x.f.l,106.2,106.64,-.21,.05);
    }
    const east=side(d,5);
    skin(east,'limeOld',0,east.f.l,94.39,106.24,[]);
    const rear=side(d,6);
    post(rear,'limeOld',0,rear.f.l,106.23,106.41,-.16,.025);
  });
}

function stripedRoof(h:House):Front {
  const light={frame:'white',own:true,pane:'plain'} as const;
  return sheet(h,[88.44],{0:[w(5.42,1.11,85.44,87.84,light),w(7.78,1.11,85.44,87.84,light)],
    1:[],2:[w(2.96,.8,86.89,87.59,light),w(8.87,.8,86.89,87.59,light)],3:[]},
    {wall:'limeGrey',band:pale,wide:.08},d=>{
      const {kit,f,v}=d;
      const p=(x:number,z:number,y:number)=>{
        const [u,t]=f.point(x,-z);
        return v3(u,v(y),t);
      };
      kit.material='slate';
      for(const [a,b,y,z] of [[.5,1.91,88.57,88.87],[3.69,4.97,88.7,89.01]]) {
        kit.quad(p(.08,a,y),p(11.62,a,y),p(11.62,b,z),p(.08,b,z),v3(0,1,0));
      }
    });
}

// 2762. The bosses and ironwork in the three openings of this bowed
// parapet still need a sculptor. The curved stone frame is continuous.
function villaBalcony(d:Draw) {
  const pos=(u:number,y:number,z:number)=>{
    const [x,t]=d.f.point(u,z);
    return v3(x,d.v(y),t);
  };
  const arc=(u:number)=>.81+.35*Math.max(0,1-((u-6.21)/1.14)**2);
  const cuts=[4.12,4.36,4.92,5.1,5.41,5.8,6.21,6.62,7.01,7.32,7.5,8.06,8.3];
  const section=(u:number,base:number,top:number,w?:number)=>{
    const z=arc(u),at=w===undefined?0:z-w;
    return [pos(u,base,at),pos(u,base,z),pos(u,top,z),pos(u,top,at)];
  };
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i];
    d.kit.material='stoneOld';
    d.kit.loft(section(a,94.08,94.31),section(b,94.08,94.31),[i===1,i===cuts.length-1]);
    d.kit.material=pale;
    d.kit.loft(section(a,95.02,95.19,.18),section(b,95.02,95.19,.18),[i===1,i===cuts.length-1]);
    const f=wallOf(d.kit,[d.f.point(a,arc(a)),d.f.point(b,arc(b)),d.f.point(6,-1)],0);
    if([1,3,10,12].includes(i)) post({...d,f},pale,0,f.l,94.31,95.02,-.18,0);
    else rail({...d,f},0,f.l,94.31,-.08,'iron',.71);
  }
  for(const x of [4.12,8.12])post(d,pale,x,x+.18,94.3,95.19,0,.7);
}

function villa107(h:House):Front {
  const light={frame:'white',own:true,grid:[2,1]} as const;
  const pair=(u:number,half=.72)=>[w(u,half,91.74,93.43,light),w(u,half,95.39,97.09,light)];
  const street=[...pair(2.34),leaf(6.21,.64,92.55,'timber',{y0:89.79,raisedEntry:true,own:true,surveyedEntry:true}),
    w(6.21,.72,94.32,97.09,light),...pair(10.08)];
  const flank=[2.19,6.16,10.21];
  return sheet(h,[94.28,98.17],{0:street,1:flank.flatMap(x=>pair(x,.63)),
    3:[w(2.83,.56,95.41,97.13,light),w(5.58,.56,95.41,97.13,light)]},
    {wall:'limeFaint',band:pale,wide:.1},d=>{
      for(const [k,axes] of [[0,[2.34,10.08]],[1,flank],[3,[2.83,5.58]]] as const){
        const edge=side(d,k);
        cornice(edge,'stoneOld',0,edge.f.l,97.93,[.11,.16,.29]);
        post(edge,pale,0,edge.f.l,97.63,98.57,-.23,.02);
        for(const x of axes) {
          const r=k===0?.72:k===1?.63:.56;
          for(const [y,top] of [[91.74,93.43],[95.39,97.09]]) {
            if(k===3 && y<95)continue;
            stone(edge,pale,x,r,y,top,.12,true,.095);
            slab(edge,'stoneOld',x-r-.18,x+r+.18,y-.1,y,.18);
            slab(edge,'white',x-r,x+r,top-.46,top-.402,.045);
          }
          if(k===3)continue;
          for(const u of [x-1.42,x+1.34])slab(edge,'limeCream',u,u+.08,90.68,97.64,.043);
          slab(edge,pale,x-1.4,x+1.4,97.57,97.67,.08);
          if(!d.detail) for(let j=-7;j<=7;j++)slab(edge,pale,x+j*.085-.018,x+j*.085+.018,91.21,91.64,.056);
        }
      }
      for(const x of [2.34,10.08]) {
        slab(d,'stoneOld',x-.76,x+.76,94.02,94.83,.07);
        slab(d,'limeTan',x-.68,x+.68,94.09,94.76,.083);
        if(!d.detail) for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
          const a=x+i*.14,y=94.4+j*.19;
          slab(d,'brickRed',a-.025,a+.025,y,y+.05,.093);
        }
        slab(d,'dark',x-.68,x+.68,90.12,90.75,.026);
        bars(d,'doorGreen',x,.68,90.12,90.75);
      }
      for(const x of [4.55,7.45]){
        post(d,pale,x,x+.43,89.23,94.09,-.02,.16);
        post(d,'stoneOld',x-.03,x+.46,89.18,90.46,.14,.23);
      }
      stone(d,'stoneOld',6.21,.64,89.79,93.16,.19,false,.14);
      post(d,'stoneOld',5.39,7.03,89.22,89.79,0,.32);
      post(d,pale,5.39,7.03,89.11,89.65,.32,.6);
      pane(d.kit,d.f,6.21,.57,d.v(92.62),d.v(93.1),.01,'timber');
      bars(d,'iron',6.21,.56,92.62,93.1);
      for(const u of [5.93,6.49]){
        slab(d,'glass',u-.15,u+.15,90.49,92.14,.032);
        bars(d,'iron',u,.15,90.49,92.14);
      }
      villaBalcony(d);
      for(const [l,r,y] of [[.28,4.76,98.76],[7.65,12.16,98.76],[5.16,7.28,99.36]]) {
        post(d,pale,l,r,98.55,y,-.28,.01);
        post(d,'stoneOld',l-.07,r+.07,y,y+.12,-.32,.08);
      }
      slab(d,'azulejoWhite',5.54,6.91,98.63,99.11,.053);
      // The parapet runs past the west wall to the lower yard.
      const west=side(d,1);
      post(west,'limeOld',0,12.49,87.05,89.13,0,1.08);
      post(west,'white',.04,12.49,89.09,89.81,.87,1.08);
      post(west,'stoneOld',0,12.49,89.79,89.89,.81,1.11);
      rail(west,0,12.46,89.89,.98,'doorGreen',.94);
      post(west,'white',0,.17,88.38,89.84,0,.94);
      const back=side(d,2);
      post(back,'limeOld',.05,6.15,93.86,94.1,0,1.82);
      for(const x of [3.39,6.63])slopeLight(back,h,x,1.32,1.26,1.42);
    });
}

// 4730. Balcony cut through both sides of the acute corner. The two
// circular columns stand on the solid parapet, not behind a glazed bay.
function cornerLoggia(h:House):Front {
  const long={own:true,frame:'white',grid:[3,1]} as const;
  const cut={pane:'bare',own:true,through:true} as const;
  const windows=[
    leaf(3.07,.5,91.54,'limeOld',{own:true,surveyedEntry:true,raisedEntry:true,y0:89.55}),
    w(4.65,1.77,92.88,93.94,long),w(8.76,1.35,92.88,93.89,{...long,rollerDrop:.14,rollerFinish:'limeGrey'}),
    w(3.37,.52,96.19,97.47,{...long,grid:[2,1]}),w(7.11,3.18,96.19,97.47,cut)
  ];
  // The cut extends .32 below the upper storey. Its sill must coincide
  // with the coping at 95.87, above the adjoining garden wall at 95.63.
  return sheet(h,[92.21,96.19,97.87],{0:windows,1:[w(1.13,.91,96.19,97.47,cut)],3:[]},
    {wall:'limeFaint',band:pale,wide:.01,loggiaOpen:true},d=>{
      const {kit,f,v}=d;
      for(const k of [0,1,2,3]){
        const edge=side(d,k);
        post(edge,pale,0,edge.f.l,97.84,98.61,-.19,.014);
        post(edge,'limeGrey',0,edge.f.l,98.61,98.69,-.21,.04);
      }
      stone(d,'stoneOld',3.07,.5,89.55,91.54,.09,false,.08);
      post(d,'stoneOld',2.45,3.69,89.11,89.55,-.03,.22);
      for(const [x,r] of [[4.65,1.77],[8.76,1.35]]){
        stone(d,'stoneOld',x,r,92.88,93.94,.09,true,.08);
      }
      const section=(z:number,y:number,t:number)=>{
        const x=10.5-z*.493;
        return [[3.89,y],[x,y],[x,t],[3.89,t]].map(([u,Y])=>{
          const [a,b]=f.point(u,-z);
          return v3(a,v(Y),b);
        });
      };
      kit.material=pale;
      for(const [low,high] of [[95.68,95.87],[97.47,97.78]])
        kit.loft(section(.004,low,high),section(1.91,low,high),[true,true]);
      post(d,'limeOld',3.86,3.95,95.79,97.49,-1.92,0);
      post(d,'limeOld',3.91,9.63,95.78,97.49,-1.94,-1.86);
      for(let j=0;j<5;j++)pane(kit,f,4.52+j*1.1,.49,v(95.91),v(97.29),-1.855);
      for(const u of [7.03,10.25])turnedStone(d,u,-.14,[[95.85,.116],[97.49,.116]],d.detail?6:12);
      post(d,'stoneOld',2.75,10.49,95.79,95.88,-.08,.04);
      post(side(d,1),'stoneOld',0,2.1,95.79,95.88,-.08,.04);
    });
}

// A framed light flush with a measured plane. The plane coefficients are
// relative to the original first corner, even on the opposite slope.
function slopeLight(d:Draw,h:House,u:number,z:number,width:number,depth:number) {
  const {f,kit,v}=d, [x0,z0]=h.outline![0],roof=h.lidar!.compound!;
  const point=(a:number,b:number,rise:number)=>{
    const [x,t]=f.point(a,-b);
    const y=Math.max(...roof.groups.map(g=>Math.min(...g.map(i=>{
      const [m,n,y]=roof.slopes[i];
      return y+m*(x-x0)+n*(t-z0);
    }))));
    return v3(x,v(y+rise),t);
  };
  const rect=(pad:number,top:number)=>{
    const l=u-width/2+pad,r=u+width/2-pad;
    return [point(l,z+pad,top),point(r,z+pad,top),point(r,z+depth-pad,top),point(l,z+depth-pad,top)];
  };
  kit.material='stoneOld';
  kit.loft(rect(0,.01),rect(0,.16),[false,true]);
  const [a,b,c,e]=rect(.085,.18);
  kit.material='glass';
  kit.quad(a,b,c,e,v3(0,1,0));
}

// 3753. The square looks onto the side opposite the mapped first wall.
// The high base towards the square becomes a storey below it in the yard.
function squareHouse(h:House):Front {
  const x=[2,5.25,8.52],light={own:true,grid:[4,2],frame:'white'} as const;
  const front=x.flatMap((u,i)=>i===1?[
    leaf(u,.59,91.74,'door',{own:true,surveyedEntry:true,raisedEntry:true,y0:87.91}),
    w(u,.59,93.08,95.88,{...light,grid:[2,2]})
  ]:[w(u,1.01,90.23,92.21,light),w(u,.71,93.97,95.86,light)]);
  const flank=[2.09,6.1,8.7].flatMap(u=>[w(u,.44,90.27,92.16,whiteFrame),w(u,.44,93.92,95.74,whiteFrame)]);
  return sheet(h,[93.01,98.35],{
    2:front,1:[...flank,w(4.29,.34,96.81,97.69,whiteFrame)],
    0:[leaf(1.69,.49,88.02,'timber',{own:true,raisedEntry:true,y0:86.03}),
      ...[5.29,8.85].map(u=>w(u,.5,86.74,88.09,whiteFrame)),
      ...[1.69,5.29,8.85].map(u=>w(u,.52,94.03,95.78,whiteFrame))]
  },{wall:'limeFaint',band:pale,wide:.1},d=>{
    const f=d.f;
    for(const k of [0,2]) {
      const wall=side(d,k);
      cornice(wall,'stoneOld',0,wall.f.l,97.91,[.08,.14,.23]);
      post(wall,pale,0,wall.f.l,98.21,98.53,-.21,.04);
    }
    for(const [a,b] of [[0,4.07],[6.43,f.l]]){
      post(d,'stoneOld',a,b,85.14,89.07,-.01,.04);
      post(d,pale,a,b,89.06,90.13,-.01,.036);
      slab(d,'stoneOld',a,b,89.01,89.12,.09);
    }
    for(const u of [4.06,6.33])slab(d,pale,u,u+.105,87.46,97.81,.085);
    stone(d,'stoneOld',5.25,.59,87.91,91.74,.17,false,.12);
    arched(d,'door',4.66,5.84,91.74,.58,.02,.08);
    arched(d,'stoneOld',4.48,6.02,91.74,.76,0,.03);
    for(const y of [87.91,87.78]) {
      const t=y===87.91?0:.32;
      post(d,pale,4.49,6.01,87.21,y,t,t+.32);
    }
    slab(d,'glass',4.68,5.82,91.48,91.73,.039);
    balcony(d,4.19,6.31,93.05,.86,'stoneOld','iron',.95);
    for(const o of front){
      if(o.pane==='door')continue;
      const {u,half:r,y0,y1}=o;
      stone(d,'stoneOld',u,r,y0,y1,.13,true,.11);
      slab(d,'white',u-r,u+r,y1-.48,y1-.42,.055);
      slab(d,pale,u-r-.22,u+r+.22,y1+.1,y1+.21,.16);
      slab(d,'stoneOld',u-r-.27,u+r+.27,y1+.21,y1+.28,.23);
      if(y1<93)slab(d,'doorGreen',u-r,u+r,y1+.01,y1+.09,.08);
      if(u===5.25)arched(d,'stoneOld',u-.72,u+.72,y1+.25,.32,.015,.09);
    }
    for(const u of [1.87,8.57])slopeLight(d,h,u,1.54,1.46,1.41);
    const back=side(d,0);
    for(const u of [1.69,5.29,8.85])pane(d.kit,back.f,u,.52,d.v(90.2),d.v(92.08),.025);
    for(const u of [2.26,7.88])slopeLight(back,h,u,.58,1.25,1.47);
  },2);
}

// 6108. The wall across the square continues up to the east pier of
// 3753. Only the upper part of the service building shows above the gate.
function screenedGarage(h:House):Front {
  const door=leaf(1.97,1.41,89.41,'limeOld',{own:true,surveyedEntry:true,raisedEntry:true,y0:87.36});
  // The old generated ground door on wall 0 opened into the body of
  // 8084. Only the upper window is clear of its roof.
  return sheet(h,[89.61,92.81],{0:[w(1.73,.46,90.34,91.74,whiteFrame)],1:[door]},
    {wall:'limeGrey',band:'stoneOld',wide:.08},d=>{
      const {f,kit}=d;
      const end=f.l;
      skin(d,'stoneOld',0,end,86.55,89.55,[door],.055);
      post(d,'stoneOld',.56,3.38,86.89,87.36,0,.1);
      const screen=(edge:Draw,r:number)=>{
        for(let i=0;i<16;i++){
          const y=89.56+i*.199;
          post(edge,'limeTan',0,r,y,y+.12,.06,.22);
        }
        for(const x of [.04,r/2,r-.12])post(edge,'stoneOld',x,x+.08,89.5,92.72,.02,.08);
      };
      screen(d,end);
      screen(side(d,2),1.29);
      const bridge=wallOf(kit,[f.point(end,0),f.point(7.7,1.4),f.point(end,-2)],0);
      const wall={...d,f:bridge};
      post(wall,'limeOld',0,bridge.l,86.06,89.53,-.23,0);
      for(const y of [88.42,89.51])post(wall,'stoneOld',0,bridge.l,y,y+.115,-.25,.04);
      post(d,'stoneOld',.01,.26,86.67,89.58,0,1.19);
      post(d,'stoneOld',-.15,.23,86.67,90.23,.96,1.24);
      post(d,'stoneOld',-.19,.28,90.23,90.35,.92,1.29);
      // Short return to the parapet of 2762, with a narrow grille beside
      // the pier. The roof of 8084 starts behind this wall.
      const link=wallOf(kit,[f.point(-4.19,3.69),f.point(-.14,1.12),f.point(2,-3)],0);
      const walk={...d,f:link};
      post(walk,'limeOld',0,link.l-.88,86.6,89.58,-.16,.015);
      post(walk,'stoneOld',0,link.l-.88,89.58,89.73,-.19,.06);
      rail(walk,0,link.l-.9,89.73,0,'doorGreen',.94);
      post(walk,'stoneOld',link.l-1.08,link.l-.88,86.6,90.07,-.19,.1);
      post(walk,'stoneOld',link.l-.88,link.l,86.56,87.57,-.15,.18);
      rail(walk,link.l-.88,link.l,87.57,0,'doorGreen',2.41);
    },1);
}

// 8084. Preserve both bays, raising their lower edges clear of the slope.
function yardLights(h:House):Front {
  const light={frame:'iron',own:true,grid:[2,1],pane:'plain'} as const;
  return sheet(h,[89.32],{0:[w(2.49,1.11,86.79,88.99,light),w(4.85,1.11,87.16,88.99,light)],
    1:[],2:[],3:[]},{wall:'limeOld',band:'stoneOld',wide:.06},d=>{
      for(const k of [0,1,2,3]){
        const edge=side(d,k);
        post(edge,'limeCream',0,edge.f.l,89.22,89.43,-.14,.02);
      }
    });
}

// The balcony on the top storey of 3027 and the one at 3417 curve out over a central stone.
function curvedIron(d:Draw, u:number, r:number, y:number, depth:number) {
  const {kit,f,v}=d;
  const n=d.detail?6:14;
  const point=(x:number,z:number,h:number)=>{
    const [a,b]=f.point(x,z);
    return v3(a,v(h),b);
  };
  const out=(x:number)=>depth-.29*((x-u)/r)**2;
  const ring=(x:number)=>[point(x,0,y-.15),point(x,out(x),y-.15),point(x,out(x),y),point(x,0,y)];
  const line=(a:number,b:number,c:number,e:number)=>{
    const wall=wallOf(kit,[f.point(a,b),f.point(c,e),f.point(u,-1)],0);
    rail({...d,f:wall},0,wall.l,y,0,'iron',.91);
  };
  for(let i=0;i<n;i++) {
    const a=u-r+2*r*i/n,b=u-r+2*r*(i+1)/n;
    kit.material='stoneOld';
    kit.loft(ring(a),ring(b),[!i,i===n-1]);
    line(a,out(a),b,out(b));
  }
  for(const x of [u-r,u+r])line(x,0,x,out(x));
  post(d,'stoneOld',u-.16,u+.16,y-.58,y-.15,0,depth*.53);
  post(d,pale,u-.24,u+.24,y-.32,y-.15,0,depth*.85);
}

function bluePanels(h:House):Front {
  const frame={...whiteFrame,grid:[2,1],rollerDrop:.24,rollerFinish:'limeMint'} as const;
  const axes=[1.36,3.83,5.25,7.66];
  const row:Hole[]=[
    leaf(1.39,.54,92.35,'limeDark',{own:true,surveyedEntry:true,raisedEntry:true,y0:88.85}),
    w(3.54,.56,90.23,92.31,frame),
    leaf(5.52,.55,92.35,'limeDark',{own:true,surveyedEntry:true,raisedEntry:true,y0:89.13}),
    w(7.46,.56,90.23,92.31,frame),
    ...axes.flatMap((u,i)=>[w(u,.53,i===1||i===2?93.21:93.88,95.82,frame),
      w(u,.48,96.98,98.93,frame)])
  ];
  return sheet(h,[93.15,96.91,100.51],{0:row,4:[]},{wall:'limeSky',band:pale,wide:.1},d=>{
    const {f,kit,v}=d;
    skin(d,'limeFaint',0,f.l,88.36,89.94,row,.035);
    for(const a of [.04,f.l-.29])slab(d,pale,a,a+.25,88.49,100.15,.095);
    for(const o of row) {
      const {u,half:r,y0,y1}=o;
      stone(d,pale,u,r,y0,y1,.135,o.pane!=='door' && y0!==93.21,.087);
      if(o.pane==='door') {
        slab(d,'glass',u-r+.025,u+r-.025,91.97,92.32,.055);
        post(d,'stoneOld',u-r-.1,u+r+.1,88.38,y0,0,.26);
      }
      if(y1<96 && !(y0===93.21)) hood(d,pale,u,r+.08,y1,.11,.14,.12);
      if(y0>93.4 && (u===axes[0]||u===axes[3]))rail(d,u-r-.05,u+r+.05,y0,.19,'iron',.37);
    }
    hood(d,pale,4.54,1.29,95.93,.31,.16,.15);
    balcony(d,2.52,6.54,93.2,.95,pale,'iron',.94);
    for(const x of [4.07,4.99])post(d,'stoneOld',x-.09,x+.09,92.62,93,0,.64);
    curvedIron(d,4.54,1.28,96.97,.83);
    for(const x of [2.62,6.45]) {
      slab(d,'azulejoBlue',x-.53,x+.53,98.71,99.14,.056);
      kit.material='azulejoWhite';
      for(const mid of [x-.34,x,x+.34]){
        const p=(a:number,b:number)=>{const [i,j]=f.point(a,.064);return v3(i,v(b),j);};
        kit.quad(p(mid-.145,98.93),p(mid,99.07),p(mid+.145,98.93),p(mid,98.79),v3(f.n[0],0,f.n[1]));
      }
    }
    slab(d,pale,0,f.l,99.22,99.33,.16);
    cornice(d,pale,0,f.l,99.82,[.12,.21,.38,.45]);
    if(!d.detail)for(let i=0;i<34;i++)slab(d,'white',.12+i*.26,.22+i*.26,99.8,100.01,.22);
    post(d,'white',3.36,5.72,100.21,100.91,-.33,.09);
    veil(d,pale,[[3.27,100.92],[4.54,101.09],[5.81,100.92]],100.8,-.4,.15);
    finial(d,4.54,101.01);
  });
}

function yellowDormer(h:House):Front {
  const axes=[1.42,3.54,5.67];
  const light={...whiteFrame,grid:[2,1]} as const;
  const front=axes.flatMap((u,i)=>[
    i===2?leaf(u,.55,91.73,'timberHoney',{own:true,surveyedEntry:true,raisedEntry:true,y0:88.6}):w(u,.55,90.01,91.58,light),
    w(u,.53,i===1?92.95:93.76,95.8,light)
  ]);
  return sheet(h,[92.88,97.66],{0:front},{wall:'yellow',band:pale,wide:.11},d=>{
    skin(d,'limeOld',0,d.f.l,87.89,89.4,front);
    for(const x of [.03,d.f.l-.31])slab(d,pale,x,x+.28,88,97.4,.08);
    for(const o of front){
      const {u,half:r,y0,y1}=o;
      stone(d,'limeOld',u,r,y0,y1,.15,o.pane!=='door' && y0!==92.95,.11);
      if(o.pane==='door')slab(d,'glass',u-r,u+r,y1-.5,y1-.035,.075);
      else {
        const cross=y1-(y0>92?.56:.42);
        slab(d,'white',u-r,u+r,cross,cross+.04,.04);
      }
      veil(d,'limeOld',[[u-.64,y1+.15],[u,y1+.5],[u+.64,y1+.15]],y1+.13,.015,.11);
    }
    slab(d,pale,0,d.f.l,92.79,92.91,.145);
    balcony(d,2.64,4.44,92.94,.72,pale,'iron',1.01);
    cornice(d,'limeOld',0,d.f.l,97.15,[.1,.19,.32]);
    if(!d.detail)for(let i=0;i<28;i++)slab(d,pale,.05+.24*i,.15+.24*i,97.09,97.4,.26);
    post(d,'stoneOld',5,6.35,88.27,88.6,0,.27);
  });
}

// The landing on the south of the square. 3417 faces out on wall 1, not through 4646 on wall 0.
function squarePair(h:House):Front {
  const grey=h.seed===800602261;
  const axes=grey?[2.02,5.46,8.88]:[1.47,3.72,5.96];
  const mid=axes[1], sill=grey?87.37:87.45;
  const light={...whiteFrame,grid:[2,2]} as const;
  const front=axes.flatMap((u,i)=>i===1?[
    leaf(u,.59,91.12,grey?'white':'doorMaroon',{own:true,surveyedEntry:true,raisedEntry:true,y0:sill}),
    w(u,.56,92.19,95.02,light)
  ]:[w(u,.53,89.16,91.06,light),w(u,.54,93.08,95.02,light)]);
  const flank=[2.09,8.93].flatMap(u=>[w(u,.55,89.16,91.04,light),w(u,.58,93.09,95.03,light)]);
  const rows:Record<number,Hole[]>=grey?{0:[],1:front,2:[...flank,w(5.2,.31,93.65,94.73,light)]}:{0:front,1:[]};
  const paint=grey?'limeSmoke':'limePeach';
  return sheet(h,[92.13,96.86],rows,{wall:paint,band:pale,wide:.1},d=>{
    const {f,kit,v}=d;
    skin(d,'stoneOld',0,f.l,86.17,88.36,front,.028);
    for(const x of [0,f.l-.48])slab(d,'limeFaint',x,x+.48,88.35,96.71,.075);
    for(const x of [axes[0],axes[2]]) {
      const bottom=grey?87.28:87.49;
      pane(kit,f,x,.45,v(bottom),v(87.98),.045,'stoneOld');
      bars(d,'iron',x,.45,bottom,87.98);
    }
    for(const o of front){
      const {u,half:r,y0,y1}=o;
      stone(d,'limeFaint',u,r,y0,y1,.15,u!==mid,.102);
      slab(d,pale,u-r-.22,u+r+.22,y1+.14,y1+.26,.17);
      if(grey)veil(d,'stoneOld',[[u-r-.2,y1+.26],[u,y1+.5],[u+r+.2,y1+.26]],y1+.24,.01,.115);
      if(o.pane==='door')slab(d,'glass',u-r+.06,u+r-.06,y1-.51,y1-.04,.052);
      else slab(d,'white',u-r,u+r,y1-.53,y1-.48,.067);
    }
    post(d,'stoneOld',mid-.73,mid+.73,86.65,sill,.01,.33);
    if(grey)for(let i=1;i<=2;i++)post(d,'stoneOld',mid-.74,mid+.74,86.62,sill-.12*i,.33*i,.33*(i+1));
    cornice(d,pale,0,f.l,96.43,[.1,.17,.28]);
    if(!grey) {
      balcony(d,mid-1.11,mid+1.11,92.18,.79,'stoneOld','iron',.97);
      post(d,'limeFaint',0,f.l,96.78,97.68,-.31,.04);
      for(const x of [1.32,3.72,6.12])slab(d,paint,x-.85,x+.85,96.99,97.43,.072);
      post(d,'stoneOld',0,f.l,97.68,97.81,-.36,.15);
      return;
    }
    curvedIron(d,mid,1.31,92.18,.96);
    slab(d,'azulejoLilac',0,f.l,96.03,96.42,.042);
    for(const u of [1.95,8.95])arched(d,pale,u-.28,u+.28,96.1,.28,.05,.11);
    for(const x of [.02,mid+2.01])stoneRail(d,x,x+3.4,96.77,97.78,-.26,.035);
    arched(d,'limeFaint',mid-2.18,mid+2.18,96.68,1.36,-.33,.07);
    arched(d,'azulejoLilac',mid-1.82,mid+1.82,96.8,1.02,.08,.105);
    hood(d,'stoneOld',mid,2.1,96.74,1.32,.14,.18);
    const west=side(d,2);
    skin(west,'limeOld',0,west.f.l,84.6,96.71,rows[2]);
    for(const o of rows[2])stone(west,'stoneOld',o.u,o.half,o.y0,o.y1,.095,true,.07);
    pane(kit,west.f,5.64,.52,v(97.05),v(98.39),.035);
    stone(west,'stoneOld',5.64,.52,97.05,98.39,.11,true,.096);
    post(west,'white',5.61,5.67,97.05,98.39,.09,.11);
    pane(kit,west.f,8.93,.44,v(86.31),v(87.58),.05);
    const a=f.l,b=a+1.89;
    for(const x of [a,b])post(d,'stoneOld',x-.115,x+.115,86.16,89.39,-.07,.23);
    post(d,'stoneOld',a,b,86.16,86.69,-.02,.25);
    for(const x of [a+.115,a+.945])post(d,'doorRed',x,x+.829,86.69,88.14,.025,.085);
    rail(d,a+.11,b-.11,88.14,.07,'doorRed',.73);
    hood(d,'doorRed',(a+b)/2,.89,88.84,.26,.055,.107);
  },grey?1:0);
}

// 1312. Five bays across the front, then the gallery turns. The high corner piers continue
// below the columns. The staircase comes up from the left, parallel to the garden front.
function veranda(d:Draw) {
  const {f,v,kit}=d;
  const y=87.58,left=7.15,right=16.48,depth=3.12;
  const col=(u:number,z:number)=>{
    post(d,'stoneOld',u-.16,u+.16,y-.12,88.62,z-.16,z+.16);
    post(d,'stoneOld',u-.21,u+.21,88.57,88.69,z-.21,z+.21);
    turnedStone(d,u,z,[[88.67,.17],[88.79,.16],[88.84,.113],[91.02,.087],[91.1,.128],[91.17,.169]],d.detail?6:10);
    post(d,'stoneOld',u-.18,u+.18,91.15,91.25,z-.18,z+.18);
  };
  const xs=[left,8.98,10.96,13.47,14.95,right];
  const low=(wall:Draw,a:number,b:number,z:number)=>{
    post(wall,'white',a,b,y,88.25,z-.08,z+.08);
    if(wall.detail>1) return post(wall,'white',a,b,88.25,88.55,z-.08,z+.08);
    const step=(b-a)/4;
    for(let i=0;i<4;i++){
      const x=a+i*step;
      veil(wall,'white',[[x,88.56],[x+.21*step,88.56],[x+.5*step,88.25],[x+.79*step,88.56],[x+step,88.56]],88.24,z-.08,z+.08);
    }
    post(wall,'limeOld',a,b,88.56,88.6,z-.09,z+.09);
  };
  post(d,'stoneOld',left-.16,right+.16,83.8,y-.08,-.01,depth+.13);
  post(d,'stoneOld',14.92,right+.16,82.48,y-.08,-6.47,0);
  post(d,'limeFaint',left-.17,right+.17,y-.08,y,0,depth+.16);
  post(d,'limeFaint',14.93,right+.17,y-.08,y,-6.47,0);
  post(d,pale,left-.22,right+.22,91.23,91.42,0,depth+.29);
  post(d,pale,14.91,right+.22,91.23,91.42,-6.49,0);
  const a=(x:number,z:number,h:number)=>{
    const [i,j]=f.point(x,z);
    return v3(i,v(h),j);
  };
  // Low red-tile roof with a mitred return at the outer corner.
  const eave=(x:number,z:number,i:number,j:number)=>[a(x,z,91.4),a(x,z,91.52),a(i,j,92.04),a(i,j,91.4)];
  kit.material='tile';
  kit.loft(eave(6.83,3.54,7.36,0),eave(16.83,3.54,14.93,0),[true,true]);
  kit.loft(eave(16.83,3.54,14.93,0),eave(16.83,-6.52,15.03,-6.52),[false,true]);
  for(const [i,x] of xs.entries()){
    col(x,depth);
    if(i>0)low(d,xs[i-1]+.14,x-.14,depth);
  }
  col(left,.32);
  const turn={...d,f:wallOf(kit,[f.point(right,depth),f.point(right,-6.34),f.point(12,-2)],0)};
  const ends=[depth,1.22,-.62,-2.49,-4.41,-6.34];
  for(let i=1;i<ends.length;i++){
    col(right,ends[i]);
    low(turn,depth-ends[i-1]+.15,depth-ends[i]-.15,0);
  }
  const basement={...d,f:wallOf(kit,[f.point(left,depth+.14),f.point(right,depth+.14),f.point(11,0)],0)};
  pane(kit,basement.f,12.21-left,.67,v(86.32),v(87.11),.014,'stoneOld');
  bars(basement,'iron',12.21-left,.71,86.29,87.16);
  const start=3.82;
  for(let i=0;i<11;i++){
    const x=start+.29*i;
    post(d,'limeFaint',x,x+.29,85.22,y-(10-i)*.163,.42,2.88);
  }
  const line:[number,number][]=[[start-.15,86.64],[left,88.31]];
  veil(d,'white',line,85.33,2.79,3.02);
  veil(d,'stoneOld',line,0,2.745,3.065,.104);
  veil(d,'stoneOld',[[start-.15,86.02],[left,87.69]],0,2.77,3.05,.14);
}

function gardenFence(d:Draw) {
  const z=16.95;
  const piers=[[-3.3,87.18],[0,86.98],[5.3,86.55],[8.85,86.29],[10.38,86.22],[17.16,85.55]];
  for(const [x,y] of piers){
    post(d,'stoneOld',x-.19,x+.19,y-.47,y+2.01,z-.2,z+.2);
    post(d,'stoneOld',x-.24,x+.24,y+2.01,y+2.13,z-.25,z+.25);
    turnedStone(d,x,z,[[y+2.12,.14],[y+2.24,.17],[y+2.34,.1],[y+2.37,.04]],8);
  }
  for(let i=2;i<piers.length;i++){
    const [a,y]=piers[i-1],[b,q]=piers[i];
    if(a===8.85)continue;
    veil(d,'limeFaint',[[a,y+.5],[b,q+.5]],q-.36,z-.12,z+.12);
    run(d,'iron',[a,z,y+.5],[b,z,q+.5],1.26,.15);
  }
  // Separate pedestrian gate seen open from the garden (O351) and the return above 7394.
  post(d,'stoneOld',9.04,10.19,86.04,86.39,z-.17,z+.17);
  post(d,'iron',10.13,10.18,86.42,86.8,z-1.11,z);
  run(d,'iron',[10.16,z,86.79],[10.16,z-1.11,86.79],1.33,.13);
  post(d,'white',17.07,17.26,83.37,86.48,-.4,z);
  run(d,'iron',[17.16,z,86.48],[17.16,-.4,86.48],1.08);
  // Both leaves follow the fall towards the west post.
  for(const [a,b,y,t] of [[-3.1,-1.66,87.27,87.18],[-1.64,-.2,87.18,87.09]]) {
    veil(d,'iron',[[a,y+.36],[b,t+.36]],0,z-.045,z+.045,.36);
    run(d,'iron',[a,z,y+.35],[b,z,t+.35],1.47,.13);
  }
  // Along the drive there is a retaining wall to the higher landing of 3417.
  const edge={...d,f:wallOf(d.kit,[d.f.point(-2.04,2.98),d.f.point(-3.3,z),d.f.point(-4,3)],0)};
  veil(edge,'white',[[0,86.87],[edge.f.l,87.64]],85.94,-.11,.11);
  run(edge,'iron',[0,0,86.87],[edge.f.l,0,87.64],1.02);
}

function gardenHouse(h:House):Front {
  const light={...whiteFrame,grid:[2,5]} as const;
  const broad={...whiteFrame,grid:[3,5]} as const;
  const front=[
    w(2.07,.59,88.74,90.88,light),w(5.23,.86,88.74,90.88,broad),
    leaf(8.15,.66,90.96,'dark',{own:true,surveyedEntry:true,raisedEntry:true,y0:87.58}),
    w(2.07,.59,92.83,94.82,light),w(5.23,.86,92.07,94.78,broad),w(8.15,.58,92.32,94.78,light)
  ];
  const slant=[w(1.02,.52,92.24,94.87,light)];
  const main=[w(1.24,.79,87.68,90.87,broad),w(1.24,.74,92.25,94.83,broad)];
  const east=[1.64,4.18,6.81,9.43,12.02].flatMap(u=>[w(u,.53,88.73,90.87,light),w(u,.53,92.84,94.82,light)]);
  const back=[2.19,6.57,10.97].flatMap(u=>[w(u,.46,85.52,86.89,light),w(u,.52,88.63,90.55,light)]);
  return sheet(h,[87.51,92.05,95.7],{0:east,1:front,2:slant,3:main,4:slant,6:[],7:[],8:back,9:[],10:[]},
    {wall:'white',band:'limeOld',wide:.09,lowerStoreys:0},d=>{
    const {f,v,kit}=d;
    for(const [k,row] of [[1,front],[2,slant],[3,main],[4,slant],[0,east]] as const) {
      const wall=side(d,k);
      cornice(wall,'limeOld',0,wall.f.l,95.33,[.12,.21,.3]);
      for(const o of row){
        const {u,half:r,y0,y1}=o;
        stone(wall,'limeFaint',u,r,y0,y1,.116,y0>88 && y0<92 || y0>92.7,.095);
        if(o.pane!=='door' && y0!==92.32)slab(wall,'white',u-r,u+r,y1-.47,y1-.415,.061);
        if(k===0)continue;
        if(y0<92 || u===5.23)hood(wall,'limeFaint',u,r+.13,y1+.08,.16,.12,.143);
        else {
          slab(wall,pale,u-r-.25,u+r+.25,y1+.17,y1+.28,.143);
          arched(wall,'limeFaint',u-.38,u+.38,y1+.27,.22,.02,.128);
        }
      }
    }
    skin(d,'limeOld',0,6.96,85.28,87.7,front);
    pane(kit,f,2.07,.66,v(86.63),v(87.34),.043,'stoneOld');
    bars(d,'iron',2.07,.7,86.61,87.36);
    slab(d,'limeFaint',0,6.92,87.68,87.79,.105);
    slab(d,'stoneOld',4.04,6.42,91.91,92.07,.35);
    rail(d,4.07,6.39,92.07,.31,'iron',.31);
    const profile:[number,number][]=[[3.69,95.67],[3.92,96.06],[4.32,96.26],[4.86,96.38],[5.23,96.67],
      [5.6,96.38],[6.14,96.26],[6.54,96.06],[6.77,95.67]];
    veil(d,'white',profile,95.31,-.42,.09);
    veil(d,'tile',profile,0,-.52,.23,.105);
    const bay=side(d,3);
    post(bay,'stoneOld',-.12,2.6,92.02,92.21,.04,.57);
    post(bay,'stoneOld',-.12,2.6,92.21,92.79,.4,.55);
    post(bay,'stoneDark',-.17,2.65,92.79,92.87,.35,.6);
    for(const x of [-.11,2.46])post(bay,'stoneOld',x,x+.13,92.21,92.82,0,.49);
    veranda(d);
    gardenFence(d);
    // The tiles overhang the bay and the gallery. The wall below stays back.
    const line=h.outline!.slice(2,7);
    for(const [of,out,low,top] of [['limeOld',.59,95.53,95.63],['tile',.69,95.63,95.73]] as const) {
      const eave=moved(line,out,f.point(10,-5));
      const section=(i:number)=>{
        const [x,z]=line[i],[a,b]=eave[i];
        return [v3(x,v(low),z),v3(a,v(low),b),v3(a,v(top),b),v3(x,v(top),z)];
      };
      kit.material=of;
      for(let i=1;i<line.length;i++)kit.loft(section(i-1),section(i),[i===1,i===line.length-1]);
    }
    const rear={...d,f:wallOf(kit,[f.point(14.56,-14.59),f.point(1.37,-14.59),f.point(7,-8)],0)};
    post(rear,'white',0,13.19,91.35,95.59,-.15,0);
    post(rear,'tile',-.46,13.79,95.59,95.71,-.19,.53);
    for(const x of [1.32,6.57,10.97]){
      pane(kit,rear.f,x,.49,v(92.86),v(94.72),.025);
      stone(rear,pale,x,.49,92.86,94.72,.1,true,.094);
      slab(rear,'white',x-.027,x+.027,92.86,94.72,.084);
    }
  },1);
}

// The yards are hidden. Keep the two existing rhythms and entrances provisional.
function yardPair(h:House):Front {
  if(h.seed===832458621){
    const row:Hole[]=[{u:1.74,half:1.11,y0:84.54,y1:85.99,pane:'plain',colour:'iron',own:true},
      leaf(4.1,1.11,86.04,'iron',{own:true,walk:'stoneOld',glazed:true,raisedEntry:true,surveyedEntry:true,y0:83.59})];
    return sheet(h,[86.5],{0:row,1:[],2:[],3:[]},{wall:'limeFaint',band:pale},d=>{
      for(const x of [3.4,4.1,4.8])pane(d.kit,d.f,x,.295,d.v(83.78),d.v(85.91),.06,'iron');
      post(d,'stoneOld',2.93,5.27,82.64,83.59,0,.32);
      for(let i=1;i<=3;i++)post(d,'stoneOld',2.93,5.27,82.31,83.59-.14*i,.32*i,.32*(i+1));
      // Only the downhill half needs the bottom two treads.
      post(d,'stoneOld',2.93,4.64,82.22,83,1.28,1.58);
      post(d,'stoneOld',2.93,4.01,82.22,82.83,1.58,1.88);
    });
  }
  const axes=[1.24,3.21,5.18];
  const front=[...axes.slice(0,2).map(u=>w(u,.55,83.17,84.72,whiteFrame)),
    leaf(5.18,.55,84.88,'door',{own:true,walk:'stoneOld',surveyedEntry:true,raisedEntry:true,y0:82.22}),
    ...axes.map((u,i)=>w(u,.55,85.26,87.05,{...whiteFrame,balcony:i===1?'iron':undefined}))];
  const rear=[w(3.18,.54,83.17,84.72,whiteFrame),...[1.8,4.52].map(x=>w(x,.54,86.08,87.44,whiteFrame))];
  return sheet(h,[85.21,87.58],{0:front,1:[],2:rear,3:[]},{wall:'limeFaint',band:pale},d=>{
    for(let i=0;i<2;i++)post(d,'stoneOld',4.49,5.87,81.1,82.22-.15*i,i*.31,(i+1)*.31);
    post(d,'stoneOld',5.19,5.87,81.1,81.92,.62,.93);
  });
}

// 816. Lower half of the back is hidden from the street by the slope.
function greyBalconies(h:House):Front {
  const x=[2.67,6.03,10.56,14.77,18.01];
  const roller={...whiteFrame,rollerFinish:'white',rollerDrop:.99,grid:[2,1]} as const;
  const front=x.flatMap((u,i)=>[
    i===2?leaf(u,.67,87.4,'white',{own:true,walk:'stoneOld',surveyedEntry:true,raisedEntry:true,y0:84.81})
      :w(u,i%2?.89:1.01,85.72,87.33,roller),
    w(u,i===2?1.26:i%2?.86:.98,i%2?89.18:88.31,90.94,roller)
  ]);
  const side=[85.78,89.22].flatMap(y=>[[5.08,.88],[8.06,.31],[9.24,.31]].map(([u,r])=>w(u,r,y,y+1.57,roller)));
  return sheet(h,[88.24,92.68],{0:front,1:[],3:[],5:[],7:[],9:side},
    {wall:'limeSmoke',band:pale,wide:.1,second:s=>s.edge===9},d=>{
    const {kit,f,v}=d;
    // Keep the provisional lower entrance on axis with the east lights. The ground rises at its right jamb.
    const east={...d,f:d.side(9)};
    gate(east,'shutter',4.58,5.58,82.32,84.34,.026);
    post(east,'stoneOld',4.51,5.65,81.66,82.32,0,.33);
    post(east,'stoneOld',4.51,5.19,81.66,82.17,.33,.64);
    skin(d,'limeGrey',0,f.l,83.25,85.1,front,.028);
    for(const o of front)if(o.pane!=='door')stone(d,pale,o.u,o.half,o.y0,o.y1,.14,true,.108);
    for(const sign of [-1,1]){
      const u=10.56+sign*1.04;
      pane(kit,f,u,.32,v(84.84),v(87.4),.065);
      slab(d,'white',u-.32,u+.32,85.66,85.73,.11);
      slab(d,'white',u-.32,u+.32,86.88,86.95,.11);
    }
    stone(d,pale,10.56,1.38,84.81,87.4,.22,false,.16);
    pane(kit,f,10.56,.59,v(85.08),v(87.33),.084);
    slab(d,'white',10.52,10.6,85.04,87.34,.13);
    for(const x of [9.97,10.6])slab(d,'white',x,x+.56,86.86,86.94,.13);
    for(const i of [0,2,4]){
      const r=i===2?2.91:1.91,a=x[i]-r,b=x[i]+r;
      balcony(d,a,b,88.27,.96,'limeFaint','iron',.95);
      if(d.detail===0){
        const n=Math.round(r/.26)*2;
        const pt=(j:number)=>{const [p,q]=f.point(a+(b-a)*j/n,.948);return v3(p,v(j%2?89.13:88.37),q)};
        kit.material='iron';
        for(let j=0;j<n;j++)kit.beam(pt(j),pt(j+1),.033,.036,v3(0,1,0));
      }
    }
    for(let i=0;i<3;i++)post(d,'stoneOld',8.99,12.13,83.5,84.81-i*.15,i*.32,(i+1)*.32);
    cornice(d,'limeFaint',0,f.l,92.3,[.15,.28,.46]);
    for(const [u,z] of [[5.35,5.24],[7.96,5.21],[10.25,4.9],[13.59,5.01]])slopeLight(d,h,u,z-.28,.65,.56);
    slopeLight(d,h,11.04,6.8,1.31,.84);
    // Two gates in a stepped wall, not doorways in the house.
    for(const [a,b,y] of [[-.12,5.6,85.62],[7.32,12.63,85.33],[12.63,16.92,85.08]]){
      post(d,'white',a,b,83.1,y,2.24,2.49);
      post(d,'limeFaint',a,b,y,y+.08,2.2,2.53);
    }
    for(const [a,b,y] of [[5.6,7.32,84.86]]){
      for(const u of [a-.13,b+.13])post(d,'white',u-.13,u+.13,y-1,y+1.68,2.21,2.56);
      post(d,'stoneOld',a,b,y-.51,y,2.18,2.55);
      post(d,'iron',a,b,y+.03,y+.32,2.36,2.41);
      run(d,'iron',[a,2.38,y+.32],[b,2.38,y+.32],1.13,.14);
    }
    // By 2452 the wall closes on the house and goes on past a low gate set back
    // from it, up to the brown gate (Street View 2022, two stations).
    const wall=(a:[number,number],b:[number,number],top:number)=>{
      const at=([u,o]:[number,number],y:number)=>{const [x,z]=f.point(u,o);return v3(x,v(y),z)};
      for(const [material,y0,y1,w] of [['white',82.9,top,.25],['limeFaint',top,top+.08,.33]] as const){
        kit.material=material;
        kit.beam(at(a,(y0+y1)/2),at(b,(y0+y1)/2),w,y1-y0,v3(0,1,0),[true,true]);
      }
    };
    wall([16.84,2.37],[20.62,.86],84.84);
    wall([21.62,.8],[22.5,-.66],84.84);
    for(const [u,o] of [[20.62,.97],[21.62,.9]])post(d,'white',u-.12,u+.12,82.9,84.92,.2,o);
    post(d,'stoneOld',20.74,21.5,83.1,83.72,.2,.5);
    post(d,'iron',20.76,21.48,83.75,84.04,.33,.38);
    run(d,'iron',[20.76,.355,84.04],[21.48,.355,84.04],.74,.12);
  });
}

// 379. The gallery and the tall flats share the same cadastral outline.
function glazedBay(d:Draw,a:number,b:number,y:number,top:number,out:number,n:number){
  const pitch=(b-a)/n;
  for(let i=0;i<n;i++){
    const u=a+(i+.5)*pitch;
    pane(d.kit,d.f,u,pitch/2-.055,d.v(y),d.v(top),out);
    post(d,'white',u-pitch/2,u+pitch/2,top-.49,top-.43,out+.04,out+.08);
  }
  post(d,'limeFaint',a-.08,b+.08,y-.14,y-.03,out-.12,out+.13);
}

function roseGallery(d:Draw){
  const rose='limeRose',piers=[6.7,10.05,13.4,16.75,20.05,23.34,26.61];
  const {kit,f,v}=d;
  // The door is at the projecting foot of the gallery. No continuous skirt across it.
  for(const [a,b] of [[6.51,17.68],[19.22,26.77]])
    post(d,rose,a,b,85.94,90.23,0,1.26);
  post(d,rose,17.68,19.22,89.65,90.23,0,1.26);
  post(d,'stoneOld',17.61,19.29,86.54,87.36,.002,1.51);
  for(let i=1;i<=2;i++)post(d,'stoneOld',17.61,19.29,86.52,87.36-i*.17,1.51+(i-1)*.29,1.51+i*.29);
  for(const a of [17.51,19.22])post(d,'limeFaint',a,a+.17,87.36,89.81,1.19,1.39);
  post(d,'limeFaint',17.51,19.39,89.64,89.81,1.19,1.4);
  post(d,'door',17.68,19.22,87.36,89.65,1.15,1.24);
  for(const x of [17.81,18.52]){
    for(const y of [87.49,88.19])post(d,'timber',x,x+.58,y,y+.56,1.23,1.28);
    pane(kit,f,x+.29,.252,v(88.98),v(89.48),1.25,'timber');
  }
  for(const y of [90.23,93.72,97.31]){
    post(d,'limeFaint',6.42,26.84,y-.24,y,0,1.51);
    post(d,'stoneOld',6.38,26.87,y-.08,y+.02,.14,1.57);
  }
  for(const u of piers){
    post(d,'limeFaint',u-.15,u+.15,90.2,97.15,1.08,1.44);
    for(const y of [90.23,93.72]){
      post(d,'stoneOld',u-.2,u+.2,y,y+.31,1.02,1.51);
      post(d,'limeFaint',u-.19,u+.19,y+3.01,y+3.26,1.04,1.52);
    }
  }
  for(const [i,x] of piers.slice(1).entries()){
    const a=piers[i]+.14,b=x-.14;
    for(const y of [90.23,93.72]){
      post(d,rose,a,b,y,y+.62,1.1,1.4);
      if(y===90.23){
        for(let j=0;j<=9;j++){
          const u=a+(b-a)*j/9;
          post(d,'limeFaint',u-.06,u+.06,y+.62,y+.92,1.12,1.39);
        }
      } else post(d,rose,a,b,y+.62,y+.92,1.1,1.4);
      post(d,pale,a,b,y+.91,y+1.01,1.06,1.46);
      if(i>=3)glazedBay(d,a,b,y+1.04,y+3.15,1.27,3);
    }
  }
  for(const a of [6.54,16.64,26.56]){
    for(const y of [90.23,93.72])post(d,rose,a,a+.16,y,y+.97,.01,1.16);
  }
  for(const u of [5.87,12.13])for(const sign of [-1,1]){
    const x=u+sign*1.22;
    post(d,'shutter',x-.28,x+.28,99.96,101.26,-.151,-.081);
    if(!d.detail)for(let y=100.02;y<101.24;y+=.1)post(d,'doorGreen',x-.27,x+.27,y,y+.014,-.085,-.073);
  }
  // The garden is above the pavement at the west end.
  post(d,rose,0,6.52,85.58,89.91,1.02,1.27);
  post(d,rose,0,.19,85.58,89.91,-.14,1.24);
  post(d,pale,0,6.52,89.91,90.05,1,1.32);
  baluster(d,'limeFaint',0,6.52,90.05,90.97,1.05,1.29);
  post(d,rose,6.32,6.52,85.94,90.08,.01,1.04);
  // The lights above the closed half stand behind a terrace, not on the outer gallery line.
  post(d,rose,18.23,26.42,97.69,100.16,-2.36,-2.01);
  glazedBay(d,18.57,23.21,97.98,99.95,-1.98,5);
  post(d,'limeFaint',18.12,26.49,100.13,100.27,-2.48,-1.77);
  post(d,rose,21.64,26.43,100.21,103.93,-2.49,-2.22);
  post(d,rose,26.23,26.49,97.3,103.46,-2.4,.01);
  post(d,rose,21.62,21.95,100.18,103.9,-11.92,-2.29);
  post(d,rose,25.09,31.43,104.6,109.41,-7.08,-6.8);
  post(d,rose,25.09,25.32,104.13,109.36,-13.12,-6.8);
  post(d,rose,31.34,31.49,107.06,109.36,-13.12,-6.8);
}

function longHouse(h:House):Front {
  const green={own:true,grid:[2,3],frame:'white',rollerDrop:.8,rollerFinish:'shutter'} as const;
  const white={...green,rollerDrop:.82,rollerFinish:'white'} as const;
  const x=[28.8,32.14,35.6];
  const front=[
    leaf(18.45,.77,89.65,'door',{own:true,walk:'stoneOld',surveyedEntry:true,raisedEntry:true,y0:87.36}),
    leaf(28.8,1.4,89.99,'shutter',{own:true,entryLeaf:'tilting',surveyedEntry:true,raisedEntry:true,y0:87.86}),
    ...x.slice(1).map(u=>w(u,.93,88.72,90.01,whiteFrame)),
    ...[2.86,8.36,11.72,15.08].flatMap((u,i)=>[
      w(u,i===1?.79:.61,i===1?90.28:91.1,93.02,green),w(u,.61,94.47,96.54,green)]),
    ...x.flatMap((u,i)=>[
      w(u,1.31,91.16,93.16,{...whiteFrame,grid:[3,2]}),
      w(u,.88,94.69,96.34,white),
      w(u,.88,98.18,99.96,white),
      w(u,.86,101.54,103.11,i?white:whiteFrame)]),
    w(33.81,2.77,103.68,105.81,{own:true,pane:'loggia'})];
  const end=[2.5,6.81,11.15].flatMap((u,i)=>[w(u,i===1?.86:.62,i===1?90.43:91.12,93.06,green),
    w(u,i===1?.86:.62,i===1?93.84:94.42,96.63,green),w(u,.6,97.83,99.04,green)]);
  const rows:Record<number,Hole[]>={0:front,1:[],3:[],5:[],9:[],11:[],13:[],15:end};
  // Keep the existing yard rhythms only on the wall under each actual roof.
  for(const [edge,axes] of [[2,[1.78,5.02]],[4,[1.78,5.01]],[6,[1.58]],[7,[1.66,4.76]],[8,[1.33]],
    [10,[1.59,4.45]],[12,[2.04]],[14,[1.86,5.5]]] as const){
    const levels=edge===2?[94.97,98.16,101.43,104.17]:edge===4?[94.76,98.07]:[94.59,97.58];
    rows[edge]=axes.flatMap(u=>levels.map(y=>w(u,.54,y,y+1.5,whiteFrame)));
  }
  return sheet(h,[90.23,93.72,97.31,100.63,103.53,106.27],rows,
    {wall:'limeRose',band:pale,wide:.1},d=>{
    roseGallery(d);
    const {f}=d;
    skin(d,'limeFaint',26.77,f.l,87.18,97.3,front,.028);
    for(const u of x.slice(1))bars(d,'iron',u,.94,88.72,90);
    for(let y=87.93;y<89.99;y+=.108)slab(d,'doorGreen',27.43,30.17,y,y+.017,.067);
    for(const y of [90.13,93.6,97.28])slab(d,pale,26.78,f.l,y-.1,y,.16);
    post(d,'limeFaint',26.68,f.l,97.17,97.37,0,1.11);
    post(d,'limeFaint',26.68,33.92,97.37,98.12,.02,1.02);
    for(const a of [26.68,30.19,33.71])post(d,'limeFaint',a,a+.21,98.12,100.55,0,1.03);
    for(const a of [26.89,30.4])glazedBay(d,a,a+3.29,98.21,100.39,.94,3);
    post(d,'limeFaint',26.68,33.92,100.46,100.7,0,1.11);
    post(d,'limeFaint',30.6,37.04,103.46,103.64,0,1.03);
    post(d,'limeFaint',30.6,37.04,105.94,106.16,-.05,1.03);
    run(d,'iron',[30.76,.94,103.64],[36.91,.94,103.64],1);
    for(const a of [30.61,33.73,36.86])post(d,pale,a,a+.16,103.63,105.96,.79,.99);
    cornice(d,pale,0,18.19,98.97,[.14,.24,.43]);
  });
}

// Glazed transoms below the stone heads. Leave the sculpted scrolls to the relief pass.
function transom(d:Draw,u:number,r:number,y:number,top:number,frame:string){
  const breakAt=top-.57;
  d.kit.material='glass';
  d.f.panel(u-r+.05,u+r-.05,d.v(breakAt+.03),d.v(top-.06),.098);
  slab(d,frame,u-r,u+r,breakAt-.043,breakAt+.043,.117);
  slab(d,frame,u-.032,u+.032,y,breakAt,.116);
}

function tileBand(d:Draw,a:number,b:number,y:number,t:number){
  slab(d,'limeFaint',a,b,y,t,.065);
  slab(d,'mosaicMist',a+.066,b-.066,y+.067,t-.067,.071);
  if(d.detail)return;
  // The repeated blue diamonds of the tile panels, without lettering.
  const n=Math.round((b-a-.15)/.19),m=Math.round((t-y-.14)/.19);
  const width=(b-a-.15)/n,height=(t-y-.14)/m;
  d.kit.material='azulejo';
  const p=(u:number,y:number)=>{
    const [x,z]=d.f.point(u,.079);
    return v3(x,d.v(y),z);
  };
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const u=a+.075+width*(i+.5),v=y+.07+height*(j+.5);
    d.kit.quad(p(u-width*.47,v),p(u,v-height*.46),p(u+width*.47,v),p(u,v+height*.46),
      v3(d.f.n[0],0,d.f.n[1]));
  }
}

function flaredBalcony(d:Draw,u:number,y:number){
  const {kit,f,v}=d;
  post(d,'stoneOld',u-1.11,u+1.11,y-.22,y,0,.81);
  for(const a of [u-.82,u+.82]){
    post(d,'stoneBuff',a-.12,a+.12,y-.61,y-.21,0,.32);
    post(d,pale,a-.17,a+.17,y-.42,y-.2,0,.59);
  }
  const point=(x:number,z:number,h:number)=>{
    const [a,b]=f.point(u+x,z);
    return v3(a,v(y+h),b);
  };
  const course=[[.07,.72,1.04],[.32,1.05,1.22],[.47,1.04,1.21],[.98,.82,1.07]];
  kit.material='iron';
  for(const [t,z,r] of course){
    kit.beam(point(-r,z,t),point(r,z,t),.044,.045,v3(0,1,0),[true,true]);
    for(const a of [-r,r])kit.beam(point(a,0,t),point(a,z,t),.044,.045,v3(0,1,0));
  }
  const n=d.detail?8:16;
  for(let i=1;i<course.length;i++){
    const [y0,z0,r0]=course[i-1],[y1,z1,r1]=course[i];
    for(let j=0;j<=n;j++){
      const s=j*2/n-1;
      kit.beam(point(s*r0,z0,y0),point(s*r1,z1,y1),.027,.028,v3(f.n[0],0,f.n[1]));
    }
    for(const a of [-1,1])for(let j=1;j<5;j++)
      kit.beam(point(a*r0,z0*j/5,y0),point(a*r1,z1*j/5,y1),.024,.025,v3(f.n[1],0,-f.n[0]));
  }
}

function ochrePair(h:House):Front{
  const axes=[2.71,5.67,8.43,11.76,13.16];
  const wood={frame:'timber',grid:[2,1],own:true} as const;
  const entry=(u:number,r:number,y:number,t:number)=>leaf(u,r,t,'door',{walk:'stoneOld',own:true,raisedEntry:true,surveyedEntry:true,y0:y});
  const front=axes.flatMap((u,i)=>[
    i===1?entry(u,.56,82.96,85.89):i>=3?entry(u,.54,i===3?82.28:82.16,85.1):
      w(u,.62,83.62,85.88,{...wood,frame:'white'}),
    w(u,i>=3?.52:.6,i===1?86.42:87.45,89.77,i===1?{...wood,frame:'white'}:wood)
  ]);
  const side=[3.91,7,10.05].flatMap(u=>[w(u,.59,83.62,85.88,wood),w(u,.59,87.45,89.77,wood)]);
  const yard=[5.41,8.88,12.31].flatMap(u=>[w(u,.47,83.32,85.61,whiteFrame),w(u,.47,87.42,89.62,whiteFrame)]);
  return sheet(h,[86.36,91.94],{0:front,1:[],2:yard,3:side},
    {wall:'ochre',band:'stoneBuff',wide:.12},d=>{
    const {kit,f,v}=d;
    const flank={...d,f:d.side(3)};
    skin(flank,'ochre',0,flank.f.l,80.12,91.65,side,.025);
    for(const [face,all] of [[d,front],[flank,side]] as const)for(const o of all){
      const {u,half:r,y0:y,y1:t}=o;
      if(o.pane==='door')continue;
      stone(face,'stoneBuff',u,r,y,t,.13,y>87||y<85,.122);
      slab(face,pale,u-r-.17,u+r+.17,t+.11,t+.17,.165);
      transom(face,u,r,y,t,o.frame??'white');
    }
    for(const [x,r] of [[.33,.3],[10.78,.19],[14.27,.14]]){
      slab(d,'stoneBuff',x-r,x+r,81.29,91.79,.11);
      for(const z of [-.65,0,.65])slab(d,pale,x+z*r-.027,x+z*r+.027,85.94,91.59,.145);
      for(const y of [85.73,90.68,91.46])slab(d,'limeFaint',x-r-.05,x+r+.05,y,y+.09,.19);
    }
    for(const [i,x] of axes.entries()){
      if(i<3){
        const y=i===1?85.98:86.03;
        veil(d,'stoneBuff',[[x-.78,y+.04],[x,y+.32],[x+.78,y+.04]],y-.04,.015,.152);
      }
      if(i===0||i===2)continue;
      const o=front[i*2],r=o.half,y=o.y0,t=o.y1;
      stone(d,'stoneBuff',x,r,y,t,.17,false,.109);
      pane(kit,f,x,r-.067,v(t-.61),v(t-.08),.027,'timber');
      bars(d,'iron',x,r-.04,t-.64,t-.07);
      for(const s of [-1,1]){
        const u=x+s*r*.47;
        slab(d,'timber',u-.205,u+.205,y+.14,y+.7,.082);
        slab(d,i===1?'timber':'glass',u-.19,u+.19,y+.8,t-.8,.073);
        if(i!==1){
          for(const j of [-.12,0,.12])slab(d,'door',u+j-.018,u+j+.018,y+.8,t-.8,.103);
          for(let a=y+.93;a<t-.84;a+=.29)slab(d,'door',u-.19,u+.19,a,a+.027,.106);
        }
      }
      post(d,'stoneOld',x-r-.1,x+r+.1,y-.45,y,.002,.205);
    }
    post(d,'stoneOld',4.98,6.36,82.12,82.81,.205,.48);
    flaredBalcony(d,axes[1],86.39);
    tileBand(d,11.31,13.64,85.97,87.04);
    slab(d,'stoneBuff',10.91,14.23,85.57,85.74,.139);
    pane(kit,f,8.43,.67,v(82.31),v(82.87),.017,'stoneOld');
    bars(d,'iron',8.43,.67,82.31,82.87);
    for(const face of [d,flank]){
      slab(face,'stoneBuff',0,face.f.l,90.61,90.73,.12);
      for(const [a,b] of face===d?[[0,4.52],[6.88,f.l]]:[[0,flank.f.l]])
        cornice(face,'limeFaint',a,b,91.44,[.13,.22,.33,.5]);
    }
    stone(d,pale,5.69,.67,91.44,93.43,.16,true,.11);
    pane(kit,f,5.69,.67,v(91.45),v(93.43),.055,'timber');
    transom(d,5.69,.67,91.45,93.43,'timber');
    for(const a of [5.06,5.75])slab(d,'iron',a,a+.56,92.24,92.271,.124);
    for(const [a,b,z,t,y] of [[11.14,12.04,8.36,9.34,95.29],[13.7,14.23,7.04,8.05,95.26]]){
      for(const x of [a,b-.14])for(const s of [-t,-z-.14])post(d,'stoneOld',x,x+.14,y-.02,y+.32,s,s+.14);
      post(d,'stoneOld',a-.084,b+.084,y+.31,y+.4,-t-.06,-z+.06);
      veil(d,'tile',[[a-.092,y+.4],[(a+b)/2,y+.53],[b+.092,y+.4]],y+.39,-t-.08,-z+.08);
    }
    turnedStone(d,6.01,-6.37,[[94.36,.1],[94.62,.12],[94.69,.069],[94.87,.05],[95.06,.018]],8);
    // Separate red-brown pedestrian gate on the 2452 line, behind the iron gate of 816.
    for(const x of [-1.37,-.21])post(d,'stoneBuff',x-.15,x+.15,82.59,85.62,-.13,.15);
    post(d,'doorMaroon',-1.22,-.36,83.57,85.24,-.042,.044);
    post(d,'stoneOld',-1.22,-.36,83.08,83.55,-.16,.19);
    run(d,'iron',[-1.22,0,85.22],[-.36,0,85.22],.4,.155);
    // The survey resolves the shallow cover along the yard but not its infill.
    const back={...d,f:d.side(2)};
    for(const y of [83.04,86.36,90.72]){
      post(back,'limeGrey',.66,13.45,y-.2,y,0,1.78);
      run(back,'iron',[.72,1.69,y],[13.36,1.69,y],.89);
      for(const x of [.74,13.36])run(back,'iron',[x,.025,y],[x,1.68,y],.89);
    }
    for(const x of [.81,3.54,7.08,10.62,13.29])post(back,pale,x-.13,x+.13,78.65,90.54,1.51,1.77);
    // Keep the earlier yard entrance and two basement lights below the street storey.
    gate(back,'shutter',11.77,12.81,80.62,82.67,.02);
    post(back,'stoneOld',11.73,12.85,79.88,80.62,0,.29);
    post(back,'stoneOld',11.73,12.85,79.88,80.46,.29,.58);
    for(const x of [5.41,8.88])pane(kit,back.f,x,.46,v(81.25),v(82.57),.02);
  });
}

// 3838, the grey house with the round-headed green door, next to the cream one.
function greenArch(h:House):Front{
  const x=[1.49,3.8,6.1];
  const frame={own:true,grid:[2,2],frame:'white'} as const;
  const front=x.flatMap((u,i)=>[
    i===1?leaf(u,.61,84.19,'doorGreen',{own:true,surveyedEntry:true,raisedEntry:true,walk:'stoneOld',y0:81.5,rise:.61}):
      w(u,.56,82.64,84.38,{...frame,rise:.137}),
    w(u,.56,i===1?85.22:86.07,88.39,frame)
  ]);
  return sheet(h,[85.15,90.33],{0:front,1:[],2:[w(5.61,.48,82.51,84.27,whiteFrame)],3:[]},
    {wall:'limeGrey',band:'limeFaint',wide:.11},d=>{
    const {kit,f,v}=d;
    skin(d,'stoneOld',0,f.l,79.8,81.79,front,.021);
    skin(d,'limeFaint',2.62,4.97,81.78,90.13,front,.026);
    for(const a of [0,f.l-.29])slab(d,'limeFaint',a,a+.29,80.39,90.12,.071);
    for(const [i,u] of x.entries()){
      const door=i===1,bottom=door?81.5:82.64,r=door?.61:.56,spring=door?84.19:84.38;
      for(const s of [-1,1]){
        const a=u+s*(r+.09);
        slab(d,pale,a-.09,a+.09,bottom,spring,.121);
        slab(d,'limeFaint',a-.123,a+.123,spring-.08,spring+.02,.163);
      }
      hood(d,pale,u,r,spring,door?.61:.137,.175,.123);
      arched(d,'glass',u-r+.036,u+r-.036,spring,door?.56:.113,.016,.051);
      if(door){
        post(d,'stoneOld',u-.74,u+.74,80.56,bottom,.004,.15);
        for(const s of [-1,1]){
          const a=u+s*.292;
          for(const [y,t] of [[81.43,81.9],[82.04,83.37],[83.51,83.98]])slab(d,'shutter',a-.198,a+.198,y,t,.063);
        }
        slab(d,'doorGreen',u-r,u+r,spring-.1,spring+.033,.09);
      }else{
        transom(d,u,r,bottom,spring,'white');
        slab(d,pale,u-r-.19,u+r+.19,bottom-.15,bottom,.155);
      }
      const sill=door?85.22:86.07;
      stone(d,pale,u,.56,sill,88.39,.159,!door,.118);
      slab(d,'limeFaint',u-.79,u+.79,88.54,88.65,.18);
      transom(d,u,.56,sill,88.39,'white');
      if(!door)rail(d,u-.56,u+.56,sill,.14,'iron',.28);
    }
    balcony(d,2.77,4.83,85.19,.88,'stoneBuff','iron',.99);
    for(const u of [3.28,4.32])rail(d,u-.51,u+.51,85.26,.86,'iron',.21);
    pane(kit,f,6.1,.56,v(81.02),v(81.55),.033,'stoneOld');
    bars(d,'iron',6.1,.57,81.02,81.55);
    for(const [a,b] of [[.28,2.63],[4.97,f.l-.28]])tileBand(d,a,b,89.07,89.63);
    for(const [a,b] of [[2.78,3.52],[4.07,4.81]]){
      for(const y of [89.19,89.51])slab(d,pale,a,b,y,y+.048,.106);
      for(const u of [a,b])slab(d,pale,u-.024,u+.024,89.19,89.55,.106);
    }
    arched(d,pale,3.59,4.01,89.23,.29,.036,.13);
    for(const y of [85.01,89,89.65])slab(d,pale,0,f.l,y,y+.082,.137);
    cornice(d,'limeFaint',0,f.l,89.73,[.112,.2,.29]);
    post(d,'limeFaint',0,f.l,89.94,90.36,-.21,.04);
    run(d,'iron',[.18,-.086,90.36],[f.l-.18,-.086,90.36],.37,1.04,.018);
    // The triangular vent is open above the pair of lights in the small gable.
    veil(d,'dark',[[3.36,91.96],[3.83,92.26],[4.3,91.96]],91.935,-.78,-.714);
    post(d,'white',3.79,3.87,91.92,92.28,-.72,-.689);
    slopeLight(d,h,2.12,5.75,1.17,.98);
    slopeLight(d,h,6.05,1.18,1.01,.88);
    // Upper openings are on the setback wall, not over the edge of the lower roof.
    const yard={...d,f:d.side(2)};
    gate(yard,'shutter',5.11,6.09,78.43,80.53,.022);
    post(yard,'stoneOld',5.08,6.12,77.45,78.43,0,.29);
    post(yard,'stoneOld',5.08,6.12,77.45,78.26,.29,.58);
    const back={...d,f:wallOf(kit,[f.point(8,-12.95),f.point(.34,-12.95),f.point(4,-11)],0)};
    post(back,'limeGrey',0,back.f.l,85.69,91.66,-.32,.022);
    post(back,'limeFaint',0,back.f.l,91.63,91.82,-.26,.137);
    for(const u of [2.05,5.61]){
      pane(kit,back.f,u,.47,v(86.21),v(88.31),.047);
      slab(back,'white',u-.023,u+.023,86.21,88.31,.102);
    }
  });
}

function yardTile(h:House):Front{
  return sheet(h,[79.87],{0:[leaf(2.98,.8,79.12,'iron',{own:true,raisedEntry:true,surveyedEntry:true,walk:'stoneOld',y0:76.9})],
    1:[],2:[],3:[],4:[]},{wall:'limeFaint',band:pale},d=>{
    post(d,'stoneOld',2.11,3.85,75.61,76.9,0,.26);
    post(d,'stoneOld',2.63,3.85,75.61,76.74,.26,.55);
    post(d,'stoneOld',2.93,3.85,75.61,76.58,.55,.84);
    slab(d,'tile',-.065,6.02,79.78,79.89,.145);
  });
}

// 155. A round door, two red-framed windows and a light iron balcony (Q223).
function creamArch(h:House):Front{
  const axes=[1.17,3.43,5.67];
  const frame={own:true,grid:[2,2],frame:'doorMaroon'} as const;
  const front=axes.flatMap((u,i)=>[
    i===1?leaf(u,.59,84.32,'doorMaroon',{own:true,surveyedEntry:true,raisedEntry:true,walk:'stoneOld',y0:80.8,rise:.59}):
      w(u,.54,82.58,84.67,{...frame,rise:.12}),
    w(u,.54,i===1?85.88:86.63,88.62,frame)
  ]);
  const rear=[1.34,3.51,5.68].flatMap(u=>[w(u,.47,82.6,84.54,whiteFrame),w(u,.47,86.67,88.63,whiteFrame)]);
  return sheet(h,[85.8,90.44],{0:front,1:[],2:rear,3:[]},{wall:'teotonioPale',band:'limeFaint',wide:.1,lowerStoreys:0},d=>{
    const {kit,f,v}=d;
    skin(d,'stoneOld',0,f.l,79.8,81.79,front,.022);
    for(const a of [0,f.l-.29]){
      slab(d,'limeFaint',a,a+.29,80.04,90.16,.071);
      for(let y=81.79;y<85.6;y+=.69)slab(d,'stoneOld',a,a+.29,y,y+.026,.08);
    }
    for(const [i,u] of axes.entries()){
      const door=i===1,bottom=door?80.8:82.58,r=door?.59:.54,top=door?84.32:84.67;
      for(const s of [-1,1]){
        const a=u+s*(r+.09);
        slab(d,'marble',a-.09,a+.09,bottom,top,.123);
        if(door)slab(d,'limeFaint',a-.124,a+.124,top-.08,top+.018,.16);
      }
      hood(d,'marble',u,r,top,door?.59:.12,.17,.126);
      arched(d,'glass',u-r+.037,u+r-.037,top,door?.55:.103,.022,.051);
      if(door){
        post(d,'stoneOld',u-.74,u+.74,80.11,bottom,0,.255);
        for(const s of [-1,1]){
          const a=u+s*.294;
          for(const [y,t] of [[80.93,81.49],[81.72,83.62],[83.77,84.16]])slab(d,'wine',a-.208,a+.208,y,t,.063);
        }
        slab(d,'doorMaroon',u-r,u+r,top-.108,top+.033,.09);
        for(const shift of [-.36,-.18,0,.18,.36]){
          post(d,'ironWhite',u+shift-.014,u+shift+.014,84.34,84.32+Math.sqrt(.55**2-shift**2),.068,.094);
        }
        slab(d,'stoneBuff',u-.083,u+.083,84.92,85.22,.171);
      }else{
        transom(d,u,r,bottom,top,'white');
        slab(d,'marble',u-r-.16,u+r+.16,bottom-.163,bottom,.155);
        rail(d,u-r,u+r,bottom,.139,'doorMaroon',.29);
        const t=i?80.51:80.74;
        pane(kit,f,u,.505,v(t),v(81.33),.03,'stoneOld');
        bars(d,'ironWhite',u,.515,t,81.33);
        slab(d,'marble',u-.038,u+.038,t,81.34,.116);
      }
      const sill=door?85.88:86.63;
      stone(d,'marble',u,.54,sill,88.62,.147,!door,.117);
      slab(d,'limeFaint',u-.756,u+.756,88.76,88.864,.158);
      transom(d,u,.54,sill,88.62,'white');
    }
    for(const y of [85.59,89.07,89.67])slab(d,'marble',0,f.l,y,y+.078,.138);
    balcony(d,2.52,4.34,85.84,.821,'stoneBuff','ironWhite',.984);
    tileBand(d,.06,f.l-.17,89.13,89.65);
    cornice(d,'limeFaint',0,f.l,89.75,[.108,.198,.26]);
    post(d,'limeFaint',0,f.l,89.99,90.45,-.22,.04);
    veil(d,'dark',[[2.96,91.956],[3.43,92.29],[3.9,91.956]],91.929,-.47,-.407);
    post(d,'white',3.391,3.469,91.93,92.29,-.405,-.38);
    for(const u of [1.32,5.47])slopeLight(d,h,u,1.16,1.047,1.24);
    // The thin cover over the yard meets the higher step of 3838, well above the tile of 8401.
    const yard=side(d,2);
    post(yard,'stoneOld',2.08,6.17,84.73,84.925,-.05,.96);
    for(const u of [2.16,3.69,5.91])post(yard,'stoneBuff',u-.069,u+.069,84.44,84.746,.012,.82);
    pane(kit,yard.f,1.34,.46,v(78.58),v(80.11),.04);
    gate(yard,'shutter',3.01,4.01,77.211,79.48,.022);
    post(yard,'stoneOld',2.93,4.09,76.45,77.211,0,.285);
    post(yard,'stoneOld',2.93,4.09,76.43,77.065,.285,.565);
  });
}

// 157 and 159. The middle balcony is continuous. Its returns are at the
// outer ends only, even though the two street walls have different bearings.
function joinedBalcony(d:Draw,left:boolean){
  const edge=left?d.f.l:0;
  const outer=edge+(left?-2.01:2.01),a=left?outer:-.023,b=left?edge:outer;
  post(d,'stoneOld',a,b,84.22,84.48,-.02,.92);
  post(d,'marble',a,b,84.295,84.37,0,.977);
  rail(d,a,b,84.48,.89,'doorMaroon',.984);
  run(d,'doorMaroon',[outer,.07,84.48],[outer,.89,84.48],.97);
  const x=outer+(left?.18:-.18);
  post(d,'stoneBuff',x-.086,x+.086,83.96,84.23,.018,.58);
  // The spring, coping and top of the pediment are level across the join.
  const bow=Array.from({length:11},(_,i):[number,number]=>{
    const t=i/10;
    return [edge+(left?-1:1)*2.12*t,88.83-.48*t*t];
  });
  veil(d,'marble',bow,88.23,.013,.149);
  veil(d,'stoneBuff',bow,88.22,.136,.317,.114);
  veil(d,'limeFaint',bow.map(([x,y])=>[x,y+.067]),88.22,.113,.346,.06);
  slab(d,'marble',a,b,88.084,88.265,.23);
  const lo=left?edge-1.6:0,hi=left?edge:1.6;
  post(d,'stoneOld',lo,hi,88.715,89.94,-.262,.044);
  post(d,'limeFaint',lo,hi,89.81,89.955,-.295,.113);
  const corner=left?lo:hi-.193;
  post(d,'marble',corner,corner+.193,88.89,90.13,-.29,.087);
  post(d,'stoneOld',corner-.062,corner+.255,90.07,90.26,-.33,.142);
  post(d,'limeFaint',lo+.208,hi-.153,89.19,89.252,.049,.083);
}

function pairedFront(h:House):Front{
  const left=h.seed===190296615;
  const centres=left?[1.65,4.14,6.678]:[.998,3.37,5.84];
  const entry=left?2:0, frame={own:true,grid:[2,2],frame:'doorMaroon'} as const;
  const front=centres.flatMap((u,i)=>[
    i===entry?leaf(u,.56,82.99,'doorCrimson',{own:true,surveyedEntry:true,raisedEntry:true,walk:'stoneOld',y0:h.floor,rise:.126}):
      w(u,.59,81.48,83.41,{...frame,rise:.117}),
    w(u,.58,i===entry || i===1?84.57:85.41,87.62,frame)
  ]);
  const rear=(left?[1.22,3.47]:[1.32,3.79,6.13]).flatMap(u=>[
    w(u,.48,81.47,!left && u>5?82.88:83.27,whiteFrame),w(u,.48,85.32,87.51,whiteFrame)
  ]);
  const rows:Record<number,Hole[]>={0:front,1:[],2:rear,3:[]};
  if(left){rows[4]=[w(1.21,.43,81.22,82.96,whiteFrame)]; rows[5]=[];}
  return sheet(h,[84.49,89.16],rows,
    {wall:'limeButter',band:'marble',wide:.12,lowerStoreys:0},d=>{
    const {kit,f,v}=d;
    const edge=left?.024:f.l-.448;
    skin(d,'stoneBuff',0,f.l,left?78.9:76.81,80.68,front,.024);
    for(let y=77.4;y<80.67;y+=.38)skin(d,'stoneOld',0,f.l,y,y+.024,front,.029);
    slab(d,'marble',edge,edge+.417,left?79.97:77.02,88.53,.095);
    for(const y of [84.28,88.38,88.57])slab(d,'stoneBuff',edge-.054,edge+.471,y,y+.12,.167);
    slab(d,'marble',0,f.l,84.19,84.295,.133);
    for(const [i,u] of centres.entries()){
      const door=entry===i,r=door?.56:.59,bottom=door?h.floor:81.48,top=door?82.99:83.41;
      if(door){
        skin(d,'marble',u-.916,u+.916,h.floor-.31,84.19,front,.067);
        post(d,'stoneOld',u-.708,u+.708,left?79.06:78.5,bottom,0,.228);
        if(!left)post(d,'stoneOld',u-.104,u+.708,78.51,79.28,.228,.515);
        for(const s of [-1,1]){
          const a=u+s*.277;
          for(const [y,t] of [[bottom+.178,80.42],[80.64,82.11],[82.27,82.53]])slab(d,'doorMaroon',a-.196,a+.196,y,t,.059);
        }
        slab(d,'doorMaroon',u-r,u+r,82.64,top,.062);
        bars(d,'iron',u,r,82.64,top+.036);
      }else{
        transom(d,u,r,bottom,top,'white');
        slab(d,'stoneOld',u-r-.23,u+r+.23,bottom-.127,bottom,.224);
        slab(d,'marble',u-r-.107,u+r+.107,80.68,81.307,.104);
        slab(d,'limeButter',u-r-.007,u+r+.007,80.787,81.212,.119);
        // Only a narrow strip of the first basement light rises above the slope.
        const low=left?(i===0?80.035:79.795):(i===1?79.38:79);
        pane(kit,f,u,.567,v(low),v(80.17),.04,'stoneBuff');
        arched(d,'glass',u-.568,u+.568,80.157,.112,.049,.091);
        bars(d,'doorMaroon',u,.567,low,80.21);
      }
      for(const s of [-1,1]){
        const a=u+s*(r+.09);
        slab(d,'marble',a-.09,a+.09,bottom,top,.127);
        if(door)slab(d,'stoneOld',a-.119,a+.119,top-.04,top+.03,.152);
      }
      hood(d,'marble',u,r,top,.12,.171,.129);
      if(!door)hood(d,'stoneBuff',u,r+.19,top+.223,.134,.097,.225);
      arched(d,'glass',u-r+.036,u+r-.036,top,.107,.033,.062);
      const tall=door||i===1,sill=tall?84.57:85.41;
      stone(d,'marble',u,.58,sill,87.62,.159,!tall,.129);
      slab(d,'stoneOld',u-.84,u+.84,87.76,87.863,.2);
      transom(d,u,.58,sill,87.62,'white');
      if(i===1)balcony(d,u-.972,u+.972,84.53,1.036,'stoneBuff','doorMaroon',.936);
      if(!door)for(const s of [-1,1]){
        const x=u+s*.52;
        if(!tall)slab(d,'stoneBuff',x-.086,x+.086,85.11,85.32,.154);
        slab(d,'marble',x-.064,x+.064,87.859,87.956,.132);
      }
    }
    const a=left?0:1.65,b=left?f.l-1.65:f.l;
    for(const y of [88.42,88.515])slab(d,'marble',a,b,y,y+.064,.103);
    cornice(d,'marble',a,b,88.83,[.108,.17,.23]);
    post(d,'tile',a,b,89.078,89.18,-.21,.337);
    joinedBalcony(d,left);
    const yard=side(d,2);
    if(left){
      pane(kit,yard.f,1.22,.467,v(77.54),v(79.23),.04);
      gate(yard,'shutter',2.97,3.97,76.74,78.99,.022);
      post(yard,'stoneOld',2.89,4.05,75.97,76.74,0,.25);
      post(yard,'stoneOld',2.89,4.05,75.81,76.59,.25,.51);
      post(yard,'stoneOld',2.89,4.05,75.74,76.43,.51,.77);
      // Upper window on the tall wall behind the low return.
      post(yard,'limeButter',yard.f.l,7.39,83.33,89.12,-.26,.161);
      pane(kit,yard.f,5.94,.47,v(85.32),v(87.51),.181);
      post(yard,'marble',yard.f.l,7.396,89.02,89.17,-.22,.219);
    }else{
      // The rectangular vent is exposed above the sloping roof of 4012 (Z174).
      const end=side(d,1);
      slab(end,'dark',2.92,3.674,87.55,88.59,.03);
      for(let j=0;j<=4;j++)slab(end,'terracotta',2.92+j*.174,2.973+j*.174,87.55,88.59,.068);
      for(let j=0;j<=6;j++)slab(end,'terracotta',2.92,3.674,87.55+j*.165,87.603+j*.165,.077);
      pane(kit,yard.f,1.32,.456,v(77.15),v(78.96),.037);
      gate(yard,'shutter',3.29,4.29,75.49,77.78,.022);
      post(yard,'stoneOld',3.21,4.37,74.59,75.49,0,.26);
      post(yard,'stoneOld',3.21,4.37,74.51,75.33,.26,.52);
      post(yard,'stoneOld',3.21,4.37,74.47,75.17,.52,.78);
      post(yard,'stoneOld',5.39,7.17,83.056,83.258,-.069,.58);
      post(yard,'stoneBuff',5.39,7.17,77.32,77.65,-.05,3.76);
      for(const u of [5.51,7.05]){
        post(yard,'stoneOld',u-.066,u+.066,82.92,83.106,.02,.514);
        post(yard,'stoneOld',u-.076,u+.076,75.2,77.37,3.47,3.65);
      }
    }
  });
}

// 163–165. Low and high doors at opposite ends. The central attic door
// opens straight onto a balcony in front of the steep sheet-metal roof.
function fiveGables(h:House):Front{
  const axes=[1.17,3.55,5.83,8.084,10.36];
  const front=[
    leaf(axes[0],.609,81.29,'timber',{own:true,surveyedEntry:true,raisedEntry:true,walk:'stoneOld',y0:78.43}),
    ...axes.slice(1,4).map(u=>w(u,.554,80.56,82.48,{own:true,grid:[2,3],frame:'white'})),
    leaf(axes[4],.558,79.34,'timber',{own:true,surveyedEntry:true,raisedEntry:true,walk:'stoneOld',y0:77.46})
  ];
  const back=[1.4,4.14,6.85,9.43].map(u=>w(u,.456,81.31,82.927,whiteFrame));
  return sheet(h,[83.64],{0:front,1:[],2:back,3:[]},{wall:'limeBlush',band:'stoneOld',wide:.12,lowerStoreys:0},d=>{
    const {kit,f,v}=d;
    skin(d,'limeCream',0,f.l,76.4,77.79,front,.027);
    for(const [i,u] of axes.entries()){
      if(i===0 || i===4){
        const high=i===0,y=high?78.43:77.46,t=high?81.29:79.34,r=high?.609:.558;
        stone(d,'stoneOld',u,r,y,t,.197,false,.156);
        for(const s of [-1,1]){
          const a=u+s*r*.5;
          for(const [lo,hi] of [[y+.169,y+.68],[y+.803,high?80.76:79.19]])slab(d,'stoneBrown',a-.196,a+.196,lo,hi,.063);
        }
        post(d,'stoneOld',u-r-.15,u+r+.15,76.77,y,0,.224);
        if(high){
          pane(kit,f,u,.635,v(81.453),v(82.412),.075,'stoneOld');
          for(const a of [-.54,-.27,0,.27,.54])post(d,'iron',u+a-.017,u+a+.017,81.462,82.412,.122,.161);
          for(const z of [81.57,81.94,82.305])post(d,'iron',u-.62,u+.62,z,z+.034,.122,.16);
          for(const a of [u-.824,u+.644])slab(d,'stoneOld',a,a+.178,81.26,82.588,.14);
          slab(d,'stoneOld',u-.824,u+.824,82.442,82.603,.164);
        }else slab(d,'stoneOld',u-.871,u+.871,79.504,79.597,.221);
      }
      if(i){
        // A separate light directly over nº 165, on the same axis as its door.
        // One horizontal row of holes can only contain one of the two.
        if(i===4){
          pane(kit,f,u,.554,v(80.56),v(82.48),.035);
          for(const y of [81.02,81.49])slab(d,'white',u-.554,u+.554,y,y+.027,.097);
        }
        stone(d,'stoneOld',u,.554,80.56,82.48,.169,true,.13);
        transom(d,u,.554,80.56,82.48,'white');
        for(const s of [-1,1]){
          const a=u+s*.609;
          slab(d,'stoneOld',a-.079,a+.079,80.287,80.45,.177);
          slab(d,'stoneBrown',a-.042,a+.042,80.56,82.48,.118);
        }
        slab(d,'stoneOld',u-.84,u+.84,82.64,82.73,.168);
      }
      if(i && i<4){
        pane(kit,f,u,.473,v(78.362),v(79.047),.031,'stoneOld');
        stone(d,'stoneOld',u,.475,78.36,79.05,.152,false,.048);
        bars(d,'iron',u,.473,78.36,79.05);
        slab(d,'white',u-.03,u+.03,78.36,79.05,.12);
      }
    }
    slab(d,'marble',0,f.l,82.879,83.018,.14);
    cornice(d,'marble',0,f.l,83.092,[.122,.224,.303]);
    post(d,'limeFaint',0,f.l,83.393,83.772,-.123,.042);
    post(d,'stoneOld',0,f.l,83.752,83.841,-.13,.098);
    // The top pitches are tile. Slate-coloured sheets cover only the steep face.
    const point=(u:number,z:number,rise:number)=>{
      const [x,t]=f.point(u,-z);
      return v3(x,v(83.64+2.34*z+rise),t);
    };
    for(const [a,b] of [[0,.72],[1.78,3.07],[4.13,4.862],[6.798,7.51],[8.57,9.73],[10.79,f.l-.037]]){
      kit.material='slate';
      const upper=(85.38-.01887*b-83.64)/(2.34-.54622);
      kit.quad(point(a,.044,.058),point(b,.044,.058),point(b,upper,.058),point(a,upper,.058),v3(0,1,0));
      if(!d.detail)for(let x=a+.091;x<b-.013;x+=.113){
        kit.material='iron';
        kit.beam(point(x,.064,.073),point(x,upper,.073),.017,.023,v3(0,1,0),[true,true]);
      }
    }
    const u=axes[2];
    for(const x of [1.25,3.6,8.04,10.26]){
      veil(d,'stoneBrown',[[x-.594,85.29],[x,85.668],[x+.594,85.29]],85.14,-.26,.027,.077);
      for(const a of [x-.493,x+.386])post(d,'marble',a,a+.107,83.784,85.276,-.111,-.024);
      post(d,'white',x-.341,x+.341,84.83,84.868,-.048,-.018);
    }
    balcony(d,u-1.024,u+1.024,83.289,.844,'stoneOld','iron',.971);
    post(d,'limeFaint',u-.965,u+.965,83.265,85.747,-.065,.104);
    pane(kit,f,u,.521,v(83.34),v(85.381),.116,'stoneOld');
    for(const a of [-.49,0,.49])post(d,'white',u+a-.026,u+a+.026,83.34,85.38,.164,.195);
    for(const y of [83.431,84.747,85.282])post(d,'white',u-.523,u+.523,y,y+.036,.165,.196);
    for(const a of [u-.9,u+.651]){
      post(d,'marble',a,a+.249,83.369,85.741,-.052,.226);
      post(d,'stoneOld',a-.06,a+.309,85.658,85.83,-.073,.28);
    }
    for(const y of [85.704,85.862])veil(d,'stoneBrown',[[u-1.112,y],[u,y+1.038],[u+1.112,y]],85.512,-.199,.263,.102);
    const yard=side(d,2);
    post(yard,'stoneOld',8.49,10.96,80.695,80.953,-.05,1.51);
    for(const x of [8.665,10.78])post(yard,'stoneOld',x-.09,x+.09,74.62,80.72,1.274,1.459);
    for(const x of [1.4,4.14,6.85])pane(kit,yard.f,x,.46,v(77.666),v(79.34),.043);
    gate(yard,'shutter',6.35,7.35,74.77,76.963,.021);
    post(yard,'stoneOld',6.27,7.43,74.142,74.77,0,.27);
    post(yard,'stoneOld',6.27,7.43,74.112,74.61,.27,.54);
  });
}

const fronts: Record<number,(h:House)=>Front> = {
  1272833451:creamArch,
  190296615:pairedFront,
  152215986:pairedFront,
  1633899470:fiveGables,
  45107673:greenArch,
  222789706:yardTile,
  1832898663:ochrePair,
  1700486969:longHouse,
  527577681:yardPair,
  832458621:yardPair,
  1406577095:greyBalconies,
  53442228:gardenHouse,
  1893090243:squarePair,
  800602261:squarePair,
  1636870988:bluePanels,
  919373613:yellowDormer,
  1418167838:yardLights,
  1313257436:screenedGarage,
  1398014630:squareHouse,
  254272020:cornerLoggia,
  2123781205:villa107,
  239285404:twinEntry,
  27985046:yellowPair,
  165833797:stripedRoof,
  1742101372:ochreVilla,
  1107536640:peachVilla,
  1518337801:upperFlats,
  84066449:tiledFlats,
  1873911173:garages,
  1625011338:lowRoof,
  1271214727:villa,
  1078364945:command,
  89911325:corner,
  49111851:shed('limeCream',90.32,0,false),
  826063317:shed('limeFaint',89.65,0,false)
};

const measured602 = roofed(roofs);
const drawn602 = fronted(fronts,roofs);
// A different compound survey can have a different number of walls (422).
const matchingRoofs = new WeakSet<object>();
export function antero602House(h:House):House {
  const fixed=measured602(h);
  if(fixed!==h && fixed.lidar?.compound) matchingRoofs.add(fixed.lidar.compound);
  // 2762. The roof of 1481 lies below the two high east windows (J198).
  if(fixed!==h && h.seed===2123781205) return {...fixed,joined:[false,false]};
  return fixed;
}
export function antero602(h:House,look:Look):Look {
  if(roofs[h.seed] && (!h.lidar?.compound || !matchingRoofs.has(h.lidar.compound))) return look;
  return drawn602(h,look);
}
export const antero602Seeds = Object.keys(fronts).map(Number);
