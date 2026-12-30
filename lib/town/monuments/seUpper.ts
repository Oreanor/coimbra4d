// Sé Velha. The two early starts, the nine final steps from the
// antechoro and the later west stair have different evidence.
// See sites/coimbra-timeline/review/se-upper.md. All dimensions of
// the lost flights are fitted, not a survey of medieval treads.
export type Rect=readonly [number,number,number,number];
export type SeFlight={name:string; x:number; z:number; dx:number; dz:number; count:number; run:number};
export const court:Rect=[-9.35,-25.45,10.75,-5.35];
export const roof:Rect=[-16.7,-31.8,16.7,0];
export const deck=6;
export const base=.12;
export const width=.77;
export function seFlights(year:number):SeFlight[]{
  if(year<1218)return [];
  if(year<1500)return [
    {name:'miguel',x:-13.55,z:-24,dx:0,dz:1,count:33,run:.29},
    {name:'poco',x:14.94,z:-16.5,dx:0,dz:1,count:33,run:.29}
  ];
  if(year<1775)return []; // Via the church landing in seStairs.
  return [{name:year<1907?'imprensa':'terraco',x:.4,z:-1.64,dx:1,dz:0,count:34,run:.29}];
}
export function station(f:SeFlight,i:number){
  return f.run*i;
}
export function flightBox(f:SeFlight,a=0,b=station(f,f.count),left=-width,right=width):Rect {
  const x=f.x+f.dx*a+f.dz*left,z=f.z+f.dz*a+f.dx*left;
  const X=f.x+f.dx*b+f.dz*right,Z=f.z+f.dz*b+f.dx*right;
  return [Math.min(x,X),Math.min(z,Z),Math.max(x,X),Math.max(z,Z)];
}
export const tread=(f:SeFlight,i:number)=>base+(deck-base)*i/f.count;
export const inRect=([l,t,r,b]:Rect,x:number,z:number,p=0)=>x>=l-p&&x<=r+p&&z>=t-p&&z<=b+p;
export function onFlight(f:SeFlight,x:number,z:number){
  const d=(x-f.x)*f.dx+(z-f.z)*f.dz;
  for(let i=1;i<=f.count;i++)if(d<=station(f,i))return tread(f,i);
  return deck;
}
export function guards(f:SeFlight){
  return [flightBox(f,0,station(f,f.count),-width-.13,-width),flightBox(f,0,station(f,f.count),width,width+.13)];
}
// Openings at both ends of the chapter range, with a threshold rather
// than a public circuit through the north rooms.
export function screens(year:number):Rect[]{
  if(year<1500||year>=1775)return [];
  return [-24,-6.8].flatMap(z=>{
    const jamb=z===-24?-13.7:-12.43;
    return [[-16.4,z,jamb,z+.19],[jamb+1.75,z,-9.6,z+.19]] as Rect[];
  });
}
export function seUpperFloor(flights:SeFlight[],x:number,z:number,from:number|null){
  for(const f of flights)if(inRect(flightBox(f),x,z))return onFlight(f,x,z);
  if(from!=null && from>deck+.28 && inRect(roof,x,z) && !inRect(court,x,z))return deck;
  return null;
}

// The standard school wing projects 3.07 m into the cloister.
// End the last bay outside the west parapet, including the tile eaves.
export const pressReturn=10.2;
