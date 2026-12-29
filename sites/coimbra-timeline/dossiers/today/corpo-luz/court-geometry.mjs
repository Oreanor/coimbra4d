// Preserve the comparison with the single roof in the first courtyard check.
import { ruaVelha } from '../../../../../scripts/town/trace/rua-velha.mjs';

export function originalWest(town) {
  const h = town.houses.find(o => o.seed === ruaVelha.seed);
  if (!h.lidar?.openingEaves) return h;
  return {...h, outline:ruaVelha.outline, land:h.land?.filter((_,i) => i !== 4),
    lidar:{eaves:33.7,ridge:35.8}};
}

// Highest upward tile triangle at a given plan position.
export function roofAt(kit,x,z) {
  let high=-Infinity;
  for (const [material,v] of kit.parts) {
    if(!material.startsWith('tile'))continue;
    for(let i=0;i<v.length;i+=18) {
      if(v[i+4]<.6)continue;
      const ax=v[i], az=v[i+2], ux=v[i+6]-ax, uz=v[i+8]-az, vx=v[i+12]-ax, vz=v[i+14]-az;
      const det=ux*vz-uz*vx;
      if(Math.abs(det)<1e-8)continue;
      const u=((x-ax)*vz-(z-az)*vx)/det,vv=((z-az)*ux-(x-ax)*uz)/det;
      if(u>=0&&vv>=0&&u+vv<=1)high=Math.max(high,v[i+1]+u*(v[i+7]-v[i+1])+vv*(v[i+13]-v[i+1]));
    }
  }
  return high;
}
