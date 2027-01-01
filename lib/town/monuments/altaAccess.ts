// Fitted to the built ranges. Sources and uncertainties: review/alta-passages.md.
import { SACRISTY_YARD } from './altaCourts.ts';
type Box = readonly [number,number,number,number];
type Room = {box:Box; level:number; ceiling:number; axis:'x'|'z'|'cut'; steps?:number; end?:number};
// Open landing over the bank. Its outer edge meets the sloping paving.
export const pedreiraLanding:Box=[-17.85,-28.65,-15.15,-26.97];
export const pedreiraLevel=-.47;
// Open treads at the sacristy door, with no passage roof over the street.
export const sacristyApron:Box=[-5.45,.36,-2.95,.83];
export const sacristyFoot:Box=[-5.8,.35,-2.62,1.22];
export const sacristyToe:Box=[-6.14,.35,-2.28,1.58];
export const sacristySill=(year:number)=>year>=2026?-3.12:-3.79;
// Five pairs on the survey. Spacing follows the exterior buttresses.
export const naveSupports=[-8.7,-13.85,-18.95,-23.95,-28.95];
export function access(id:string, year:number): Room[] {
  const rooms: Room[]=[];
  const add=(box:Box,axis:Room['axis'],level=.04,ceiling=3.45,steps?:number,end?:number)=>
    rooms.push({box,axis,level,ceiling,steps,end});
  if(id==='sao-joao-cloister'){
    // Hypothetical west return from the episcopal yard. Leave the corner pier.
    add([6.77,-.7,8.52,.98],'z',.1,2.7);
    add([5.64,-9.47,6.65,-8.5],'x',.075,2.3);
  }
  if(id==='se-velha' && year>=1218){
    const z=year<1939?-17.6:-30.8, landing=year<1939?14.55:13.45;
    add([-1.23,-4.5,1.23,.12],'z',.3,4.7);
    add([-8,-34.5,8,-4.5],'z',.3,13.7);
    if(year>=1500&&year<1894){
      add([8,z-1.3,11.1,z+1.3],'x',.3,6.35,14,2.8);
      add([11.1,z-1.3,13.1,z+1.3],'x',2.8,6.35);
      add([13.1,z-1.3,14.55,z+1.3],'x',2.8,6.35,6,3.82);
      add([11.19,z+1.3,13.01,-15.99],'cut',2.8,5.65);
    }else add([8,z-1.3,landing,z+1.3],'x',.3,6.35,19,3.82);
    add([landing,z-1.3,16.9,z+1.3],'x',3.82,6.35);
  }
  if(id==='se-velha-cloister'||id==='se-velha-cloister-upper'||id==='se-velha-press'){
    // Two rotated frames. The church builder supplies the landing and stair.
    // The cut takes the plastered inner face at x = -14.67 too and, before
    // 1939, the slanting back of the passage (x up to -13.97).
    add(year<1939?[-21,-3.45,-13.9,-.28]:[-18.5,-16.65,-14.6,-13.1],'cut',.12,2.95);
    add([-10.85,-20.56,-8.96,-19.2],'x',.08,2.5);
  }
  if(id==='pedreira'){
    // Rua Dr. Guilherme Moreira. Recessed threshold and stair inside
    // the north range. The elbow behind it is inferred.
    add([-17.65,-27.05,-15.35,-25.15],'z',-.47,3.12,4,.21);
    add([-17.65,-25.15,-15.35,-19],'z',.21,3.55);
    add([-17.65,-19,3.55,-16.7],'x',.21,3.55);
    add([1.25,-16.7,3.55,-13.1],'z',.21,3.55,2,.04);
  }
  if(id==='se-nova-sacristy'){
    // Two runs within the range. Rise from the modelled street, not a
    // documented step count. Retain the storey above the street door.
    const bottom=sacristySill(year), mid=(bottom+SACRISTY_YARD)/2, n=year>=2026?5:7;
    add([-5.4,-20,-3,-10],'z',SACRISTY_YARD,SACRISTY_YARD+3.45);
    add([-5.4,-10,-3,-6],'z',SACRISTY_YARD,SACRISTY_YARD+3.35,n,mid);
    add([-5.4,-6,-3,-4.8],'z',mid,mid+3.45);
    add([-5.4,-4.8,-3,-.8],'z',mid,mid+3.45,n,bottom);
    add([-5.4,-.8,-3,.38],'z',bottom,bottom+2.75);
    add([-3,-20,-2.25,-17.65],'x',SACRISTY_YARD,SACRISTY_YARD+3.45);
  }
  if(id==='se-nova-cloister'){
    add([-1.5,-53.55,.72,-51],'z',-.46,3.3,3,.045);
    add([-1.5,-51,.72,-37.75],'z',.045,3.3);
  }
  if(id==='jesus-college'){
    add([-23.2,-5.7,19.1,-3],'x');
    add([-23.2,-9.04,-20.7,-5.7],'z');
    add([-5.4,-23,-2.9,-5.7],'z');
    add([-2.9,-23,2.8,-20.5],'x');
    if(year<1600)add([-5.4,-3,-2.9,.28],'z',.04,3.45,5,-.65);
    else add([16.9,-3,19.1,.28],'z');
  }
  return rooms;
}
export function treads(room:Room){
  const {box,level,axis,steps=1,end=level}=room;
  const i=axis==='x'?0:1, run=(box[i+2]-box[i])/steps;
  return Array.from({length:steps},(_,j)=>{
    const part:[number,number,number,number]=[...box];
    part[i]+=run*j; part[i+2]=box[i]+run*(j+1);
    return {box:part,level:level+(end-level)*(j+1)/steps};
  });
}
