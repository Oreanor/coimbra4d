import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../src/world3d/landmarks/parts.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { band, level } from './evenBand.ts';
import { d, w } from './flores483.ts';

// Avenida Navarro between the station and the Astoria in 1960: the house with the tower on its cut corner, the Cinema Tivoli of 1953, the Coimbra Hotel and nº 348.
// Measured off a photograph of 1955-65 whose camera was found from the corners of the plan of 1960 (the first house), a head-on photograph of the cinema, and an almost
// head-on one from across the river (the hotel). Dossier: sites/coimbra-timeline/dossiers/year-1960/avenida-navarro-houses.md.
// Metres along a wall from its left end, heights over the floor of the storey. Names, boards and posters are left out.
export const TOWER=985770589, TIVOLI=90380432, HOTEL=1124281230, FLATS=1634689117;
const river=[5,7.6,10.2,12.8,15.45], yard=[1.9,3.7,7.65,11.6,13.3];
const bays=[2.08,5.7,8,10.35,12.7,16.2,19], HALF=10.05;
const tall=(u:number,y0:number,y1:number,more={})=>w(u,.5,y0,y1,{grid:[2,3],transom:true,...more});
const side=(u:number,y0:number,y1:number)=>w(u,.55,y0,y1,{grid:[2,3],transom:true,sill:true});
const fronts=new Map<number,Front>([
  [TOWER,{floors:[6.1,4.2,3.6],
    rows:{
      0:[[tall(1.3,2.3,4.75),...river.map(u=>tall(u,2.3,4.75,{cellarLight:{half:.22,y0:.6,y1:.95}}))],[1.3,...river].map(u=>tall(u,.7,3)),[1.3,...river].map(u=>tall(u,.7,2.4))],
      5:[yard.map(u=>tall(u,2.3,4.75)),yard.map(u=>tall(u,.7,3)),yard.slice(3).map(u=>tall(u,.7,2.4))],
      6:[[tall(2.05,2,4.75,{balcony:'iron'})],[tall(2.05,.7,3)],[tall(2.05,.7,2.4)]],
    },
    look:{wall:'white',topWall:'white',band:'white',wide:.06,base:['stoneOld',.5],chimneys:0,roof:{form:'hip',hipEdges:[0,1,4,5,6],rise:2.8,tile:'tile',pitch:.3,over:.02}},
    draw:({kit,side:wall,levels,detail})=>{
      if (levels.length!==3) return;
      const y=levels[0], top=y+13.9, front=wall(0), flank=wall(5), cut=wall(6);
      kit.material='white';
      front.block(3.5,front.l,y+10.4,y+10.54,0,.07); front.block(3.5,front.l,top-.5,top-.38,0,.1); front.slab(3.5,front.l,top,top+.35,-.22,.05);
      if(!detail) for(const u of river) front.block(u-.24,u+.24,y+10.56,y+10.9,0,.05);
      // the tower: a strip up each corner, its cornice, and a plain attic with a raised pier at the corners
      const ring:P[]=[front.point(0),front.point(3.5),flank.point(flank.l-3.2),cut.point(0)], sides=[0,1,2,3].map(k=>wallOf(kit,ring,k));
      for(const [f,a,b] of [[front,0,3.5],[cut,0,cut.l],[flank,flank.l-3.2,flank.l]] as const) {
        for(const u of [a,b-.42]) f.block(u,u+.42,y,y+14.4,0,.06);
        if(detail<2 && f!==flank) { f.block(a+.7,b-.7,y+13.1,y+13.18,0,.05); f.block(a+.7,b-.7,y+14.1,y+14.18,0,.05); }
      }
      sides.forEach((f,k)=>{
        f.slab(0,f.l,top-.12,y+16.1,-.25,k===1 ? 0 : .07); if(k===1) return;
        f.slab(k ? 0 : -.05,f.l,y+14.42,y+14.72,-.02,k===2 ? .08 : .34);
        if(k!==2) { f.slab(.1,.75,y+16.1,y+17,-.4,.04); f.slab(f.l-.75,f.l-.1,y+16.1,y+17,-.4,.04); }
      });
      kit.material='lead'; kit.quad(...(ring.map(([x,z])=>v3(x,y+15.9,z)) as [ReturnType<typeof v3>,ReturnType<typeof v3>,ReturnType<typeof v3>,ReturnType<typeof v3>]),v3(0,1,0));
      // the glazed room under the roof, over the side to the station
      kit.material='white'; flank.slab(3.3,9.1,top,y+15.9,-3,0);
      kit.material='lead'; flank.slab(3.15,9.25,y+15.9,y+16.02,-3.1,.15);
      for(let k=0;k<4;k++) { const a=3.5+k*1.4; kit.material='white'; flank.block(a-.05,a+1.25,top+.5,y+15.75,0,.03); kit.material='glass'; flank.panel(a+.02,a+1.18,top+.57,y+15.68,.04); }
    }}],
  [TIVOLI,{floors:[3.5,8.7],
    rows:{0:[[],[w(1.5,.16,.9,3,{pane:'plain'}),w(1.5,.16,6.7,7.4,{pane:'plain'})]],3:[[],[]],
      4:[[d(1.95,1.15,2.6,{pane:'shop',colour:'timberDark'}),d(6.35,2.15,2.6,{pane:'shop',colour:'timberDark'}),d(10.65,1.05,2.6,{pane:'shop',colour:'timberDark'})],[]]},
    look:{wall:'limeFaint',topWall:'limeFaint',band:'white',wide:.06,chimneys:0,roof:{form:'hip',hipEdges:[0,1,2,3,4],tile:'tile',pitch:.3,rise:2.7,over:.15}},
    draw:({kit,side:wall,levels,detail})=>{
      if (levels.length!==2) return;
      const f=wall(4), y=levels[0];
      kit.material='white';
      // the board over the entrance and the two round columns
      f.block(.6,12,y+2.75,y+3.02,0,1.1); for(const u of [3.65,9.05]) { const [x,z]=f.point(u,.1); turned(kit,x,z,[[.42,y],[.42,y+2.75]],detail===2 ? 8 : 20); }
      f.block(0,f.l,y+12,y+12.2,0,.4);
      if(detail<2) { for(const u of [1.1,11.35]) f.block(u-.05,u+.05,y+3.4,y+11.4,0,.05); f.block(1.1,11.35,y+11.3,y+11.4,0,.05); }
      // the large window: six lights twice over, a pane of wall below and a round hole above each
      const a=3.05, b=9.5, step=(b-a)/6, out=.42;
      for(const [lo,hi] of [[3.5,4.55],[6.45,6.8],[8.85,9.85]]) f.block(a,b,y+lo,y+hi,0,out-.08);
      for(let k=0;k<=6;k++) { const u=a+k*step, half=k%6 ? .09 : .13; f.block(u-half,u+half,y+3.5,y+9.85,0,out); }
      f.block(a-.13,b+.13,y+9.8,y+9.95,0,out+.06);
      for(let k=0;k<6;k++) for(const [lo,hi] of [[4.55,6.45],[6.8,8.85]]) {
        kit.material='glass'; f.panel(a+k*step+.09,a+(k+1)*step-.09,y+lo,y+hi,.2);
        kit.material='ironPale'; if(detail<2) f.block(a+k*step+.09,a+(k+1)*step-.09,y+hi-.5,y+hi-.45,.19,.24);
      }
      kit.material='dark';
      if(detail<2) for(let k=0;k<6;k++) { const u=a+(k+.5)*step, n=detail ? 8 : 16, half=Array.from({length:n/2+1},(_,i)=>{ const t=Math.PI*(1-i/(n/2)); return [.17*Math.cos(t),.17*Math.sin(t)] as const; });
        band(kit,f,half.map(([p,q])=>[u+p,y+9.42-q] as const),half.map(([p,q])=>[u+p,y+9.42+q] as const),0,out-.07,false); }
    }}],
  [HOTEL,{floors:[4.3,4.85,3.85,3.7],
    rows:{
      0:[
        [d(bays[0],.5,2.4,{colour:'timberDark'}),w(bays[0],.4,2.85,3.6,{pane:'plain'}),...bays.slice(1,6).map(u=>w(u,.5,1.7,3.95,{rise:.28,grid:[2,3],transom:true,cellarLight:{half:.3,y0:.45,y1:.95}})),d(bays[6],.72,2.75,{colour:'timberDark'})],
        bays.map((u,i)=>i===1 || i===4 || i===6 ? w(u,.52,1.6,3.6,{grid:[2,3],transom:true,sill:true}) :
          w(u,.52,.1,3.6,{grid:[2,3],transom:true,...(i===3 ? {} : {balcony:'iron',rail:(i===0 ? [1,3.85] : i===2 ? [7,12.05] : [15.1,17.9]).map(v=>v-HALF) as [number,number]})})),
        bays.map((u,i)=>w(u,.52,i===2 || i===3 ? .2 : 1.15,3.1,{grid:[2,3],transom:true,sill:true})),
        bays.map(u=>w(u,.52,1,2.85,{grid:[2,2],transom:true,sill:true})),
      ],
      5:[[side(19.7,1.7,3.8)],[side(19.7,1.1,3.4)],[side(15.3,1.15,3.1),side(19.7,1.15,3.1)],[side(15.3,1,2.85),side(19.7,1,2.85)]],
    },
    look:{wall:'limeFaint',topWall:'limeFaint',band:'white',wide:.12,base:['stoneOld',.4],chimneys:0,roof:{form:'hip',hipEdges:[0,1,2,5],rise:3.1,tile:'tile',pitch:.3,over:.02}},
    draw:({kit,side:wall,levels,detail})=>{
      if (levels.length!==4) return;
      const f=wall(0), y=levels[0], top=y+16.7;
      kit.material='white';
      f.block(0,f.l,y+4.12,y+4.3,0,.1); f.block(0,f.l,y+13,y+13.1,0,.06); f.block(0,f.l,top-.35,top-.15,0,.2); f.block(0,f.l,top-.15,top+.05,0,.4);
      f.slab(0,f.l,top+.05,top+.75,-.25,.03); f.slab(0,f.l,top+.75,top+.87,-.3,.08);
      // the two towers: blocks up their edges, a heavy moulding between the storeys; the long cornice on brackets over the four windows between them
      for(const [a,b] of [[0,4.65],[14.1,18.5]]) { f.block(a,b,y+9.4,y+9.72,0,.3); f.block(a,b-.1,y+9.22,y+9.4,0,.16); }
      f.block(4.65,14.05,y+8.3,y+8.5,0,.34);
      if(detail<2) for(const u of bays.slice(1,5)) for(const s of [-.78,.78]) f.block(u+s-.09,u+s+.09,y+7.95,y+8.3,0,.24);
      for(const u of [0,3.75,14.25,17.65,19.65]) if(detail) f.block(u,u+.45,y+.4,top-.35,0,.06); else for(let v=.4;v<16;v+=.5) f.block(u,u+.45,y+v,y+v+.44,0,.06);
      const s=wall(5); s.block(s.l-.45,s.l,y+.4,top-.35,0,.05); s.block(s.l-4.3,s.l,y+9.4,y+9.72,0,.24); s.block(0,s.l,top-.15,top+.05,0,.3); s.slab(0,s.l,top+.05,top+.8,-.25,.08);
      if(detail<2) {
        for(const u of bays.slice(1,5)) f.block(u-.75,u+.75,y+12.5,y+12.62,0,.16);
        for(const u of [bays[0],bays[5]]) for(const v of [8.1,12.45]) {
          const line=[[u-.85,y+v],[u,y+v],[u+.85,y+v]] as const;
          f.block(u-.85,u+.85,y+v,y+v+.1,0,.2); band(kit,f,level(line,y+v+.1),[[u-.85,y+v+.12],[u,y+v+.45],[u+.85,y+v+.12]],0,.14);
        }
      }
    }}],
]);
const FLOOR=new Map([[TOWER,21.3],[HOTEL,22.05]]);
/** What of the plots the general rules need: the level of the door, eaves and ridge; nº 348 has the front it was built with in 1946. */
export function navarro1960Plot(was:House):House {
  if (was.seed===FLATS) return was.front ? was : {...was,floors:5,front:{from:1946,whole:true,frame:'white',wall:'limeFaint',roof:'eaves',profile:{eaves:42.3,ridge:46.2}},streetWalls:[{volume:0,walls:[{edges:[0],wall:'limeFaint',rows:[
    {bays:'asdsa',weight:1.4,wall:'marble'},{bays:'ddddd',rail:'stone'},{bays:'ddddd',repeat:2,rail:'iron'},{bays:'AwwwA',weight:.91,rail:'iron',spans:[[.032,.168],[.832,.968]]}],pattern:'navarro',trim:'stone'}]}]};
  const own=fronts.get(was.seed); if (!own) return was;
  if (was.seed===TIVOLI) return {...was,floors:2,front:{from:1953,whole:true,frame:'white',wall:'limeFaint',roof:'hip',profile:{eaves:34.26,ridge:37}}};
  const floor=FLOOR.get(was.seed)!, top=floor+own.floors.reduce((a,b)=>a+b,0), hotel=was.seed===HOTEL;
  return {...was,floor,foot:Math.min(was.foot,floor-.3),floors:own.floors.length,front:{from:1935,whole:true,frame:'white',wall:hotel ? 'limeFaint' : 'white',roof:'hip',profile:{eaves:top,ridge:top+(hotel ? 3.1 : 2.8)}}};
}
export const navarro1960=(h:House,look:Look):Look=>dressed(h) ? dress(h,look,fronts.get(h.seed)) : look;
const dressed=(h:House)=>fronts.has(h.seed);
