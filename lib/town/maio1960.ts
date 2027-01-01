import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { fronts1934, maio1934, maio1934Plot } from './maio1934.ts';
import { martinsPlot } from './martinsRoofs.ts';

// Praça 8 de Maio in 1960. №7432 has a broad arch over its shop, there already in the flood of 1946 (coimbra-217) and on the card of the 1950s (gaps1-588); №7230 has a
// straight tiled eave on that card, no gable any more; №4054 is as it was in 1934. №2673, the corner house facing the café, is off delcampe-1011866822 (its black shop
// fronts) and, in colour, 2684542004 of the 1970s: about 1900 it was a plain house with even sashes (coimbra-80), so the front is given to 1960 only.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/praca-8-de-maio-houses.md. Metres along a wall from its left end, heights over the floor of the storey.
const CORNER=1988504841, GALLERY=1178387750, ARCH=1743333451;
const north=[2.1,5.85,7.95,11.65], west=[2.3,4.35,7.7,9.1,10.5,11.8];
/** Half of each wall of the corner house: the ends of a balcony are counted from the middle of a wall, the windows from its left end. */
const NORTH=7.115, WEST=6.85;
const win=(u:number,y0:number,y1:number,half:number,more:object={})=>w(u,half,y0,y1,{grid:[2,2],transom:true,sill:y0>.3,...more});
const rows=(us:readonly number[],half:(i:number)=>number,balcony:(i:number)=>readonly[number,number]|undefined,open:(i:number)=>boolean)=>[
  us.map((u,i)=>win(u,.85,3.05,half(i),{rise:.1})),
  us.map((u,i)=>open(i) ? win(u,.06,2.95,half(i),balcony(i) ? {balcony:'iron',rail:balcony(i)} : {}) : win(u,.75,2.9,half(i))),
  us.map((u,i)=>win(u,.65,2.85,half(i))),
];
const fronts=new Map<number,Front>([
  [CORNER,{floors:[4.4,3.95,3.95,4.5],
    rows:{
      6:[[d(2.1,.6,3.3,{colour:'timberDark',fanlight:true}),d(6.85,1.7,3.45,{pane:'shop',colour:'timberDark'}),d(11.65,.8,3.4,{pane:'shop',colour:'timberDark'})],
        ...rows(north,()=>.5,i=>i===1 ? [4.5-NORTH,9.1-NORTH] : undefined,i=>i===1 || i===2)],
      0:[[d(3.3,1.4,3.45,{pane:'shop',colour:'timberDark'}),w(7.7,.36,.7,3.4,{pane:'plain'}),d(9.7,.78,3.45,{pane:'shop',colour:'timberDark'}),w(11.75,.38,.7,3.4,{pane:'plain'})],
        ...rows(west,i=>i<2 ? .46 : .42,i=>i===0 ? [.9-WEST,5.75-WEST] : i===2 ? [6.6-WEST,12.9-WEST] : undefined,()=>true)],
    },
    look:{wall:'white',topWall:'white',band:'stone',wide:.16,chimneys:0},
    draw:({kit,side:wall,levels,detail})=>{
      if (levels.length!==4) return;
      const y=levels[0], top=levels[3]+4.5;
      for(const k of [6,0]) {
        const f=wall(k), posts=k ? [.3,3.95,9.85,f.l-.35] : [.35,6.15,f.l-.3], doors=k ? [[1.35,2.85],[4.95,8.75],[10.65,12.65]] : [[1.7,4.9],[7.15,12.3]];
        // dark glazed tiles between the shops and the dark board over them; pale piers at the corner and at the ends
        kit.material='dark';
        let from=.65; for(const [a,b] of [...doors,[f.l-.7,f.l-.7]]) { if(a-from>.1) f.block(from,a,y-.2,y+3.75,0,.05); from=b; }
        f.block(.65,f.l-.7,y+4.02,y+4.68,0,.12);
        kit.material='stone';
        f.block(0,f.l,y+4.68,y+4.84,0,.2);
        for(const u of posts) f.block(u-.3,u+.3,y+4.84,top-.62,0,.05);
        for(const v of [levels[2]+.02,levels[3]+.02]) f.block(0,f.l,v-.06,v+.06,0,.08);
        f.block(0,f.l,top-.62,top-.52,0,.1); f.block(0,f.l,top-.14,top,0,.3);
        // the pierced frieze below the eaves
        if(!detail) for(let u=.3;u<f.l-.25;u+=.34) f.block(u-.07,u+.07,top-.46,top-.2,0,.045);
      }
      // the great chimney at the east end
      const f=wall(6); kit.material='white'; f.slab(.5,1.5,top-.3,top+2.9,-1.9,-1.1); kit.material='tile'; f.slab(.38,1.62,top+2.9,top+3.05,-2.02,-.98); kit.material='white'; f.slab(.62,1.38,top+3.05,top+3.45,-1.8,-1.2);
    }}],
  [GALLERY,{...fronts1934.get(GALLERY)!,look:{...fronts1934.get(GALLERY)!.look,chimneys:0},
    draw:({kit,side:wall,levels,detail})=>{
      const f=wall(0), y=levels[3];
      kit.material='stoneOld'; f.block(.05,3.44,y-.14,y+.02,0,.2);
      kit.material='iron'; f.block(.12,3.37,y+.97,y+1.01,.12,.17); f.block(.12,3.37,y+.1,y+.13,.12,.17);
      if(!detail) for(let u=.14;u<3.36;u+=.13) f.block(u-.011,u+.011,y+.02,y+.98,.13,.155);
    }}],
  [ARCH,{floors:[3.75,3.4,2.9,2.95],
    rows:{0:[
      [d(1.83,1.5,2.95,{pane:'shop',colour:'timberDark'})],
      [w(1.83,1.3,.05,2.6,{rise:1.3,grid:[4,3],balcony:'iron',rail:[-1.5,1.5]})],
      ...[2,3].map(()=>[roll(.95,.5,.05,2.1,.5,{balcony:'iron',rail:[-1.55,1.55]}),roll(2.7,.5,.05,2.1,.5)]),
    ]},
    look:{wall:'white',topWall:'white',band:'stoneOld',wide:.13,chimneys:0,roof:{form:'flat',over:0,pitch:0,tile:'tile'}},
    draw:({kit,side:wall,levels})=>{ const f=wall(0), top=levels[3]+2.95; kit.material='white'; f.block(0,f.l,top-.5,top-.38,0,.12); f.block(0,f.l,top-.14,top+.02,0,.2); kit.material='stoneOld'; f.block(0,f.l,levels[1]-.16,levels[1]-.02,0,.12); }}],
]);
export function maio1960Plot(h:House):House {
  if (h.seed===CORNER && h.front?.bays===6 && !h.front.sides) {
    const now=martinsPlot(h); // the body and the roof stand today
    if (now===h) return h;
    const {profile,...front}=now.front!, roof=profile!.measured!.roof;
    // three lights in the slope over the café, seen on the card
    const panels=[5.3,8,10.9].map(u=>({kind:'skylight' as const,corner:[-268.9-.998*u+.063*1.5,-176.7-.063*u+1.5] as [number,number],across:[-.7,-.044] as [number,number],up:[-.06,.95] as [number,number]}));
    return {...now,front:{...front,from:1960,whole:true,frame:'white',wall:'white',sides:undefined,profile:{...profile!,measured:{...profile!.measured!,roof:{...roof!,panels:[...(roof!.panels ?? []),...panels]}}}}};
  }
  if (h.front || (h.seed!==GALLERY && h.seed!==ARCH)) return maio1934Plot(h);
  return {...h,front:{from:1960,whole:true,frame:'white',wall:'white',...(h.seed===ARCH ? {roof:'flat',profile:{eaves:32.74,ridge:32.74}} : {roof:'eaves',profile:{eaves:32.45,ridge:34.1}})}};
}
export const maio1960=(h:House,look:Look):Look=>fronts.has(h.seed) ? dress(h,look,fronts.get(h.seed)) : maio1934(h,look);
