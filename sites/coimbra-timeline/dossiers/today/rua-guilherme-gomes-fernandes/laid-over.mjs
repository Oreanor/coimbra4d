// laidOver(G): every place by itself, finer than the app draws it. laidDrawn: the land as the app will draw it after a bake, in triangles of 14.6 m: use this one for views.
// the ground of a bake with today's `laid` entries of scripts/old/levels.json whose text matches PATTERN laid over it, as scripts/oldLand.mjs does it
import {readFileSync} from 'node:fs';import {drawnGround,groundOf} from '../../../../../scripts/town/ground.mjs';
const smooth=(a,b,v)=>{const u=Math.min(1,Math.max(0,(v-a)/(b-a)));return u*u*(3-2*u)};
const seg=(x,y,[a,b],[c,d])=>{const t=Math.min(1,Math.max(0,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));return [Math.hypot(x-a-t*(c-a),y-b-t*(d-b)),t]};
export function laidOver(G,pattern){const T=JSON.parse(readFileSync('scripts/old/levels.json','utf8')).laid.filter(l=>l.years[0]<=2026&&l.years[1]>=2026&&pattern.test(l.what)).map(({outline,line,half=0,soft,heights})=>(x,y,h)=>{let off=1e9,to=0;
 if(outline){let k=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){const[a,b]=outline[i],[c,d]=outline[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k;off=Math.min(off,seg(x,y,outline[i],outline[j])[0])}if(k)off=0;if(off>soft)return h;let s=0,g=0;for(const[u,v,q]of heights){const c=1/((x-u)**2+(y-v)**2+1)**2;s+=c;g+=q*c}to=g/s}
 else{for(let i=1;i<line.length;i++){const[d,t]=seg(x,y,line[i-1],line[i]);if(d<off){off=d;to=line[i-1][2]+t*(line[i][2]-line[i-1][2])}}off=Math.max(0,off-half);if(off>soft)return h}
 return to+(h-to)*smooth(0,soft,off)});return (x,z)=>{const h=G(x,z);return h===undefined||h===null?h:T.reduce((s,f)=>f(x,z,s),h)}}

export const laidDrawn=async(pattern,reach=1500)=>drawnGround(laidOver(await groundOf('public/today/dem/14',reach),pattern));
