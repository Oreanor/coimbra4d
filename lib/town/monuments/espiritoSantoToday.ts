import type { Builder } from '../build.ts';
import { ESPIRITO, espiritoArches } from './espiritoStreet.ts';
import { tiled } from './medievalParts.ts';
import { facade, front, paved, v3, window, wing, type Box, type Row, type Skin } from './modernParts.ts';

// Rua da Sofia, present plot 63. Keep plot 1790 free on the south.
// CMC 2021/24 footprints, DGT LO-174361 heights and the street notes:
// sites/coimbra-timeline/dossiers/today/rua-da-sofia/espirito.md.
export const espiritoSantoToday: Builder = (kit, it, ground, detail) => {
  const base = it.floor ?? 21.6;
  const white: Skin = { wall: 'limeFaint', trim: 'stone', roof: 'tile' };
  const blue: Skin = { ...white, wall: 'azulejo', trim: 'stoneOld' };
  const stone: Skin = { ...white, wall: 'stoneOld' };
  const low = Math.min(-.3, ground(-33, 1), ground(23, .6)) - .25;
  const { left, join, right } = ESPIRITO;
  const top = 34.48 - base;
  const windows = [window(1.3, 1.65, .49), window(5.35, 1.77, .54), window(9.2, 1.72, .54)];
  const range = (box: Box, eave: number, ridge: number, along: 'x' | 'z',
    hide: string, rows: Row[] = windows, skin = white, leave?: (face: string, u: number, y: number) => boolean) => {
    wing(kit, { box, eaves: eave-base, rise: ridge-eave, roof:'gable', along,
      skin, rows, hide, leave, step: 3.8, over: .1, cellar: false }, ground, detail);
  };

  espiritoArches(kit, low, top, detail);

  // Cross-gable on the tall range facing the northern court.
  tiled(kit,[-19.45,-32.24,-15.27,-27.9],39.28-base,41.45-base,'z',detail,
    {ends:['open','gable'],over:0,wall:'limeFaint'});

  // The long stone range has a separate, shallower roof. The archival view
  // fixes the break between elevations. Unseen axes are approximate.
  const s=facade(kit,0,0,0,1);
  const row = [window(.13,2.95,.68,{back:'door',only:i=>i===1 || i===5}),
    window(1.12,1.8,.53,{only:i=>i!==1 && i!==5}),
    window(5.27,1.9,.53,{only:i=>i!==1 && i!==6}),
    window(4.69,2.48,.57,{only:i=>i===1 || i===6,rail:true}),
    window(9.44,1.65,.53)];
  // Nonuniform ground openings share one lintel, without overlapping cutouts.
  const n=10, dx=(right-join)/n;
  for(let i=0;i<n;i++) {
    const col = row.filter(r=>!r.only || r.only(i,n)).map(r=>({...r,only:undefined}));
    front(s,join+i*dx,join+(i+1)*dx,low,34.11-base,col,stone,detail,{n:1,cellar:false});
  }
  if(detail<2){
    kit.material='stone';
    for(const y of [4.33,8.53,12.28])s.block(join,right,y,y+.16,0,.12);
    const x=join+dx*1.5;
    s.block(x-1.11,x+1.11,3.21,3.52,0,.28);
  }
  // Returns meet the roofs of the court ranges. Only the free parts carry windows.
  range([left,-12,join,-1],34.48,36.69,'x','flr',windows,blue,(_,u)=>-21.95-u < -24.86);
  range([join,-9,right,0],34.11,36.16,'x','flr',windows,stone,(_,u,y)=>8.385-u < -.35 || 8.385-u > 17.3 || y<8);
  kit.material='stone';
  facade(kit,join,-.5,-1,0).panel(-.5,.5,low,top,0);
  facade(kit,right,-4.5,1,0).panel(-4.5,4.5,low,34.11-base,0);
  facade(kit,left,-6.5,-1,0).panel(-5.5,5.5,low,top,0);
  // The adjoining party wall is oblique to the street.
  const seam = (y:number) => [v3(right-.02,y,-.05),v3(25.88,y,-.05),
    v3(26.83,y,-14.32),v3(right-.02,y,-14.32)];
  kit.material='stoneOld';
  kit.loft(seam(low),seam(34.01-base),[false,true]);
  kit.material='tile';
  kit.fan(seam(34.02-base),v3(0,1,0));
  // Two independent courtyards, divided by the north-south pair of pitches.
  range([left,-27.9,-24.86,-12],34.17,36.56,'z','fbl');
  range([join,-27.9,-.35,-9],33.94,36.32,'z','fb',windows,white,(face,u)=>face==='l' && u>6.45);
  range([17.3,-27.9,right,-9],34.05,36.25,'z','fb',windows,white,(face,u)=>face==='r' && u<-.1);
  range([-23.07,-36.57,21.94,-27.9],39.28,41.45,'x','l',
    [...windows,window(13.45,1.69,.55)],white,(face,u)=>{
      if (face==='r') return u < .2;
      const x=u-.565;
      return face==='f' && (x>17.3 || (x>join && x<-.35));
    });
  range([left,-50.35,-23.07,-27.9],42.24,45.28,'z','f',
    [...windows,window(13.45,1.69,.55),window(17.1,1.69,.55)],white,(face,u)=>face==='r' && u< -2.54);
  range([21.94,-32,right,-27.9],34.05,35.18,'z','fl',[]);
  // Close the exposed upper wall where the taller rear wing meets the lower one.
  front(facade(kit,0,-27.9,0,1),left,-23.07,low,42.24-base,
    [window(16.74,1.62,.56)],white,detail,{n:3,cellar:false});
  paved(kit,[-24.86,-27.9,join,-12],ground,'paving',detail);
  paved(kit,[-.35,-27.9,17.3,-9],ground,'paving',detail);
  // Lower range along the south court.
  wing(kit,{box:[.42,-12.1,16.9,-9],eaves:7.02,rise:.69,along:'x',skin:white,
    rows:[],faces:{b:[window(3.92,1.43,.5)]},hide:'f',step:4,cellar:false},ground,detail);

  if(detail===2)return;
  const stack=(x:number,z:number,y:number,high:number,w:number)=>{
    const rim=(a:number,b:number)=>[v3(x-b,a,z-b),v3(x+b,a,z-b),v3(x+b,a,z+b),v3(x-b,a,z+b)];
    kit.material='stoneOld'; kit.loft(rim(y-base,w),rim(high-base,w),[false,true]);
    kit.material='stone'; kit.loft(rim(high-base-.16,w+.075),rim(high-base+.03,w+.075),[false,true]);
    kit.material='dark'; kit.fan(rim(high-base+.04,w*.62),v3(0,1,0));
  };
  stack(-5.6,-6.7,34.5,36.72,.24);
  stack(17.85,-8.25,34.2,36.6,.24);
  stack(-26.88,-30.8,43.2,46.19,.47);
  for(const [x,z] of [[-32.8,-34.6],[-32.65,-40.5],[-25.48,-38.1],[-25.42,-41.6]]){
    const y=(a:number)=>45.28-base+.06-Math.abs(a+28.935)*3.04/5.865;
    const a=x-.49,b=x+.49;
    kit.material='glass';
    kit.quad(v3(a,y(a),z-.38),v3(b,y(b),z-.38),v3(b,y(b),z+.38),v3(a,y(a),z+.38),v3(0,1,0));
  }
};
