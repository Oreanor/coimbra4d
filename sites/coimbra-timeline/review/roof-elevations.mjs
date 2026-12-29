import { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../lib/town/houses.ts';

export function elevations(h,points) {
  const mesh=new MeshKit();
  buildHouse(mesh,h,2026,2);
  const hits=points.map(()=>-Infinity);
  for(const [name,geo] of mesh.finish()){
    const coping=name==='stone' && h.lidar.parapets;
    if (!coping && !/^(gravel|tile|tileOld|tilePale|thatch)$/.test(name)) continue;
    const pos=geo.getAttribute('position');
    for(let i=0;i<pos.count;i+=3) {
      const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i);
      if(coping && y<h.lidar.eaves+.15)continue;
      const a=pos.getX(i+1)-x,b=pos.getZ(i+1)-z,c=pos.getX(i+2)-x,d=pos.getZ(i+2)-z;
      const det=a*d-b*c;
      if(Math.abs(det)<.000001)continue;
      for(const [j,[u,v]] of points.entries()){
        const s=((u-x)*d-(v-z)*c)/det, t=((v-z)*a-(u-x)*b)/det;
        if(s<-.00001||t<-.00001||s+t>1.00001)continue;
        hits[j]=Math.max(hits[j],y+s*(pos.getY(i+1)-y)+t*(pos.getY(i+2)-y));
      }
    }
  }
  return hits;
}
