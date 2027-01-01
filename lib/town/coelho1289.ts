import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { front } from './bandeira540.ts';
import { w } from './flores483.ts';

// Rua Coelho da Rocha 110 (house 5741), at the upper bend, 2026: yellow, one storey over a blue-grey plinth, a green door between two windows with green shutters.
// Measured on the Street View of June 2026 from the bend and from the street below, its roof on the laser of 2024 (ticket 1289, dossiers/today/coelho-da-rocha/relief-1289.md).
// Metres along the wall from its left end, heights over the floor.
export const COELHO_110=1540013368;
const FLOOR=40.4, WALL=3.4;
const shut={pane:'shutter',colour:'doorGreen',own:true} as const;
const facade:Front=front({length:7.64,floors:[WALL],
  rows:[[w(1.94,.53,1.03,2.47,shut),w(4.08,.43,.02,2.47,{pane:'door',colour:'doorGreen',own:true,walk:'limeGrey'}),w(5.95,.53,1.03,2.47,{pane:'sash',grid:[2,4],own:true})]],
  // the wall over the valley: two windows past the corner of house 6836
  more:{1:[[w(8.95,.5,1.03,2.4,shut),w(10.8,.5,1.03,2.4,shut)]],2:[[]],3:[[]]},
  look:{wall:'limePrimrose',low:'limePrimrose',band:'limePrimrose',wide:.03,frame:'white'},
  draw:({kit,f,y,detail})=>{
    // the plinth stops at the door; white stones over and under the openings
    kit.material='mosaicGrey'; for(const [a,b] of [[0,3.62],[4.54,f.l]] as const) f.block(a,b,y-1.4,y+.45,0,.035);
    kit.material='white'; for(const u of [1.9,5.95]) { f.slab(u-.63,u+.63,y+2.49,y+2.67,0,.03); f.slab(u-.63,u+.63,y+.87,y+1.03,0,.07); } f.slab(3.31,4.57,y+2.49,y+2.69,0,.03);
    // the right leaf of the second window is shut, the left one lies open against the wall
    kit.material='doorGreen'; f.slab(5.97,6.46,y+1.05,y+2.45,.005,.04); f.slab(4.95,5.42,y+1.05,y+2.45,.02,.06);
    if(!detail) { kit.material='ironGreen'; for(const a of [4.99,6.01]) for(let k=0;k<12;k++) f.slab(a,a+.38,y+1.12+k*.108,y+1.14+k*.108,a<5.5?.06:.04,a<5.5?.066:.046); }
    kit.material='limeGrey'; f.slab(3.2,4.56,y-.9,y-.2,0,.62); f.slab(3.25,4.5,y-.9,y-.02,0,.32);
    // gutter and pipe, both green
    kit.material='doorGreen'; f.slab(-.2,f.l+.12,y+3.26,y+3.38,0,.3); f.slab(7.5,7.59,y-.3,y+3.22,.04,.13);
    // the low yellow wall at the left and the gate of the yard beyond it
    kit.material='limePrimrose'; f.slab(-1.1,0,y-1.2,y+1.58,-.2,0); kit.material='mosaicGrey'; f.slab(-1.1,0,y-1.2,y+.4,0,.03);
    kit.material='terracottaBrown'; f.slab(-1.15,.02,y+1.58,y+1.66,-.24,.05); kit.material='sheetGrey'; f.slab(-2.9,-1.12,y-.35,y+.62,-.12,-.08);
  }});

const mine=(h:House)=>h.seed===COELHO_110 && h.outline?.length===4 && Math.hypot(h.outline[0][0]+1125.8,h.outline[0][1]-310.4)<.2;
/** The house as measured: one storey, the land along its walls and a roof of three slopes. */
export const coelho1289House=(h:House):House=>!mine(h) || h.front ? h : {...h,floor:FLOOR,floors:1,foot:Math.min(h.foot,36.9),open:undefined,beside:undefined,
  land:[[-.12,-.35,-.48],[-.5,-3,-3.1,-3.1],[-3,-.5],[-.1,0,-.1]],
  lidar:{eaves:43.95,ridge:45.45,openingEaves:FLOOR+WALL,compound:{slopes:[[.23,-.23,44.07],[.4465,-.0232,44.15],[-.4469,.0007,46.64]],groups:[[0,1,2]]}}};
export const coelho1289=(h:House,look:Look):Look=>{
  if(!mine(h)) return look;
  const made=dress(h,look,facade); return {...made,seam:undefined,parapet:undefined,measuredStoreys:true,roof:{...made.roof,over:.3}};
};
