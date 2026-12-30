import sharp from 'sharp';
import { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../lib/town/houses.ts';
const norm=p=>p.map(x=>x/Math.hypot(...p));

export function photoCamera(params,size,[left,top,span]) {
  const [cx,cz,h,a,b,r,f]=params,{sin,cos}=Math;
  return {centre:[0,0],level:0,n:[-sin(a),cos(a)],span,project:(x,z,y,W)=>{
    x-=cx; z-=cz; y-=h;
    const u=cos(a)*x+sin(a)*z,depth=sin(a)*x-cos(a)*z;
    const v=-depth*sin(b)-y*cos(b),d=depth*cos(b)-y*sin(b);
    return [(size[0]/2+f*(u*cos(r)-v*sin(r))/d-left)*W/span,
            (size[1]/2+f*(u*sin(r)+v*cos(r))/d-top)*W/span,1/d];
  }};
}

// Rasterize the actual triangles at detail zero. A depth buffer handles
// overlapping hips, the cut in the old tiles and the dormer cheeks.
export async function view(h,frame,size=270) {
  const kit=new MeshKit();
  buildHouse(kit,h,2026,0);
  return viewGeometry(kit.finish(),frame,size);
}

export async function viewGeometry(geometry,frame,size=270) {
  const {centre,n,span,level}=frame;
  const direction=frame.distance?norm(n):norm([n[0]+.48*n[1],n[1]-.48*n[0]]);
  const [u,v]=direction, tilt=frame.tilt??(frame.line?.length ? .47 : .74);
  const co=Math.cos(tilt), si=Math.sin(tilt);
  const W=size*3, zoom=W/span, buf=Buffer.alloc(W*W*3), depth=new Float32Array(W*W).fill(-Infinity);
  for(let i=0;i<buf.length;i+=3) {buf[i]=233;buf[i+1]=237;buf[i+2]=232;}
  for(const [name,mesh] of geometry){
    const p=mesh.getAttribute('position'),normal=mesh.getAttribute('normal');
    const rgb=name==='oxblood'?[167,49,68]:name.startsWith('tile')?[204,107,65]:name==='gravel'?[156,151,145]:name==='glass'?[35,73,81]:
      name==='slate'?[89,85,91]:/iron|dark|timber/.test(name)?[77,70,62]:/stone/.test(name)?[186,174,157]:[244,230,202];
    const project=k=>{
      if(frame.project)return frame.project(p.getX(k),p.getZ(k),p.getY(k),W);
      const x=p.getX(k)-centre[0],z=p.getZ(k)-centre[1],y=p.getY(k)-level;
      const d=u*x+v*z;
      const depth=co*d+si*y;
      const scale=frame.distance?frame.distance/(frame.distance-depth):1;
      return [(v*x-u*z)*zoom*scale+W*.5,(si*d-co*y)*zoom*scale+W*.5,frame.distance?scale:depth];
    };
    for(let i=0;i<p.count;i+=3){
      const [x,y,a]=project(i),[r,s,b]=project(i+1),[t,w,c]=project(i+2);
      if(frame.distance && (Math.min(a,b,c)<=0 || Math.max(a,b,c)>100))continue;
      const det=(r-x)*(w-y)-(s-y)*(t-x);
      if(Math.abs(det)<.01)continue;
      const left=Math.max(0,Math.floor(Math.min(x,r,t))), right=Math.min(W-1,Math.ceil(Math.max(x,r,t)));
      const top=Math.max(0,Math.floor(Math.min(y,s,w))), bottom=Math.min(W-1,Math.ceil(Math.max(y,s,w)));
      const nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i);
      const light=.67+.47*ny-.35*(v*nx-u*nz)-.28*(u*nx+v*nz);
      for(let j=top;j<=bottom;j++)for(let k=left;k<=right;k++){
        const f=((k-x)*(w-y)-(j-y)*(t-x))/det, g=((j-y)*(r-x)-(k-x)*(s-y))/det;
        if(f<0||g<0||f+g>1)continue;
        const d=a+(b-a)*f+(c-a)*g, id=j*W+k;
        if(d<=depth[id])continue;
        depth[id]=d;
        for(let l=0;l<3;l++)buf[3*id+l]=Math.min(255,rgb[l]*light);
      }
    }
  }
  return sharp(buf,{raw:{width:W,height:W,channels:3}}).resize(size,size).png().toBuffer();
}
