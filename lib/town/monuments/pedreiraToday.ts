import { facade, front, ledge, ring, v3, walling, window, type Detail, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';
import { pedreiraCourt } from './altaCourts.ts';

// 2026 only. Local axes of the college, absolute heights from DGT LO-175360.
// Roof edges follow CMC 2024. The entrance, stair and gallery axes are shared
// with altaAccess. The wall bays outside the photographed gate are provisional.
type Point = [number,number];
type Corners = [Point,Point,Point,Point];
const up=v3(0,1,0), skin:Skin={wall:'white',trim:'stone',roof:'tile'};
const windows=[window(1.7,1.3,.51),window(6.2,1.6,.56)];
const high=[...windows,window(10,1.15,.49)];
const street=[window(2.6,.62,.48),window(6.3,.75,.49)];
const base=81.55;

export function pedreiraToday(kit:MeshKit, ground:Ground, detail:Detail) {
  function face(a:Point,b:Point,eaves:number,rows:Row[]=[],hide?: (u:number,y:number)=>boolean) {
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),y=eaves-base;
    const f=facade(kit,(a[0]+b[0])/2,(a[1]+b[1])/2,dz/l,-dx/l);
    const foot=Math.min(-1,ground(...a)-1,ground(...b)-1,ground((a[0]+b[0])/2,(a[1]+b[1])/2)-1);
    front(f,-l/2,l/2,foot,y,rows,skin,detail,{land:ground,cellar:false,step:4.2,hide});
    if (detail===0 && rows.length) {
      kit.material=skin.trim;
      ledge(f,-l/2,l/2,y-.26,y,.14,detail,false);
    }
  }
  function roof([a,b,c,d]:Corners,eaves:number,ridge:number,l:Point,r:Point) {
    const at=([x,z]:Point,h=eaves)=>v3(x,h-base,z);
    const L=at(l,ridge),R=at(r,ridge);
    kit.material='tile';
    kit.quad(at(a),at(b),R,L,up);
    kit.quad(at(d),at(c),R,L,up);
    kit.tri(at(a),at(d),L,up);
    kit.tri(at(b),at(c),R,up);
  }
  function slab([a,b,c,d]:Corners,height:number,material='gravel') {
    kit.material=material;
    const at=([x,z]:Point)=>v3(x,height-base,z);
    kit.quad(at(a),at(b),at(c),at(d),up);
  }

  // The deep entrance bay leaves the landing and stair clear.
  const west:Corners=[[-29.9,-30.7],[-19.25,-30.32],[-19.25,-20.86],[-29.9,-21.5]];
  const mid:Corners=[[-13.85,-30.13],[-5.65,-29.84],[-5.65,-20.3],[-13.85,-20.55]];
  const upper:Corners=[mid[1],[9.71,-29.3],[9.57,-19.64],[-5.65,-20.3]];
  face(west[0],west[1],90.68,street);
  face(west[1],west[2],90.68);
  face(west[3],west[0],90.68);
  roof(west,90.68,92.9,[-27.1,-26.1],[-20.6,-25.9]);
  face(mid[0],mid[1],90.88,street);
  face(mid[3],mid[0],90.88);
  roof(mid,90.88,92.94,[-12.6,-25.65],[-7.1,-25.6]);
  const inset:Corners=[[-19.25,-26.7],[-13.85,-26.7],mid[3],west[2]];
  face(inset[0],inset[1],87.8);
  roof(inset,87.8,88.62,[-18.9,-24.25],[-14.2,-24.25]);
  face(upper[0],upper[1],93.9,[...street,high[2]]);
  face(upper[1],upper[2],93.9,windows);
  face(upper[3],upper[0],93.9);
  roof(upper,93.9,96.45,[-5.32,-24.16],[9.25,-23.59]);

  const spine:Corners=[west[3],upper[2],[6.14,-12.54],[-29.9,-14.98]];
  face(spine[0],spine[1],93.9);
  face(spine[3],spine[0],93.9);
  face(spine[2],spine[3],93.9,high,(u,y)=>u>7 && y<4);
  roof(spine,93.9,95.96,[-27.4,-18.04],[5.8,-15.91]);

  const east:Corners=[upper[2],[33.86,-20.63],[34.8,-5.45],[7.15,-4.39]];
  face(east[0],east[1],92.05,windows);
  face(east[1],east[2],92.05,windows);
  face(east[2],east[3],92.05,[window(7.6,1.48,.5)]);
  face(east[3],spine[2],92.05,[windows[1]]);
  kit.material='tile';
  kit.tri(v3(6.14,10.5,-12.54),v3(9.57,10.5,-19.64),v3(7.15,10.5,-4.39),up);
  face(spine[1],spine[2],93.9);
  roof(east,92.05,95.47,[11.05,-10.27],[29.68,-11.08]);
  kit.material='white';
  kit.box(33.32,-8.22,10.48,13.43,.39,.39);
  kit.material='stone';
  kit.box(33.32,-8.22,13.43,13.56,.47,.47);
  kit.material='slate';
  kit.box(33.32,-8.22,13.56,13.58,.27,.27);

  // The short return toward Beco is below the main cornice.
  const low:Corners=[east[3],east[2],[34.99,-1.34],[12.92,2.52]];
  face(low[1],low[2],85.12);
  face(low[2],low[3],85.12);
  slab(low,85.12);
  const end:Corners=[[6.17,-4.22],low[3],[12.49,8.17],[7.73,7.08]];
  face(end[1],end[2],85.12);
  face(end[2],end[3],85.12);
  face(end[3],end[0],85.12);
  slab(end,85.12);
  kit.material='gravel';
  kit.tri(v3(6.17,3.57,-4.22),v3(7.15,3.57,-4.39),v3(12.92,3.57,2.52),up);
  const cover:Corners=[[20.6,-4.9],[27,-5.15],[27.6,-.08],[21.4,1.02]];
  for(let i=0;i<4;i++) face(cover[i],cover[(i+1)%4],88.12);
  slab(cover,88.12,'white');

  // Terrace at the surveyed court level, not a continuous upper storey.
  const deck:Corners=[spine[3],[-3,-13.16],[-3,-2.16],[-29.9,-3.87]];
  slab(deck,base+.04,'paving');
  face(deck[1],deck[2],base+.04);
  walling(kit,deck[2],deck[3],.29,ground,'white',detail,{top:.62,cope:'stone'});
  face(deck[3],deck[0],base+.04);
  ring(kit,{box:[-3,-13.4,7.8,-1.8],court:pedreiraCourt,courtFloor:0,
    eaves:3.85,rise:.2,skin:{...skin,roof:'gravel'},step:4.2,cellar:false,rows:[],
    arcades:[{step:2.35,w:1.04,spring:3,rise:0,top:3.6,deep:2.2}]},ground,detail);
}
