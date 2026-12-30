// Distinguish real seams from triangulation edges and from intersections
// above/below the surface. Both neighbours must be visible across the edge.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { compoundFaces, elevation, roofHeight, wallProfile } from '../../lib/town/roofPlanes.ts';
import { area } from './outlines.mjs';

export function seams(ring,model,faces=compoundFaces(ring,model)) {
  const {slopes,groups}=model, origin=ring[0], out=[];
  const height=p=>roofHeight(slopes,origin,p,groups);
  for (const {plane,outline} of faces) {
    const i=slopes.indexOf(plane);
    if (i<0) continue;
    for (const [k,p] of outline.entries()) {
      const q=outline[(k+1)%outline.length], length=Math.hypot(p[0]-q[0],p[1]-q[1]);
      if (length<.005) continue;
      for (let j=i+1;j<slopes.length;j++) {
        const b=slopes[j];
        const diff=v=>elevation(plane,origin,v)-elevation(b,origin,v);
        if (Math.abs(diff(p))>1e-6 || Math.abs(diff(q))>1e-6) continue;
        const x=plane[0]-b[0], z=plane[1]-b[1], d=Math.hypot(x,z);
        if (d<.22) continue;
        const side=s=>[(p[0]+q[0])/2+s*.01*x/d,(p[1]+q[1])/2+s*.01*z/d];
        const at=v=>Math.abs(height(v)-elevation(plane,origin,v))<1e-6 ? i :
          Math.abs(height(v)-elevation(b,origin,v))<1e-6 ? j : -1;
        const plus=at(side(1)), minus=at(side(-1));
        if (plus===minus || plus<0 || minus<0) continue;
        const aPitch=Math.hypot(plane[0],plane[1]), bPitch=Math.hypot(b[0],b[1]);
        const cos=(plane[0]*b[0]+plane[1]*b[1])/(aPitch*bPitch||1);
        let kind='hip';
        if (plus===i) {
          if (cos<.5 && Math.min(aPitch,bPitch)>.11) kind='valley';
          else kind='join';
        } else if (cos<-.75) kind='ridge';
        else if (cos>.90 && Math.max(aPitch,bPitch)>=.72 && Math.min(aPitch,bPitch)<.62 &&
                 Math.abs(aPitch-bPitch)>.39) kind='mansard';
        out.push({kind,i,j,p,q,length});
      }
    }
  }
  return out;
}

export function features(ring,model,faces) {
  const lengths=new Map();
  for (const {kind,i,j,length} of seams(ring,model,faces)) {
    const id=kind+'-'+i+'-'+j;
    lengths.set(id,(lengths.get(id)??0)+length);
  }
  const count=kind=>Array.from(lengths).filter(([id,len])=>id.startsWith(kind+'-') && len>=1.55).length;
  return {ridges:count('ridge'),valleys:count('valley'),breaks:count('mansard'),caps:model.caps?.length??0};
}

let rows;
export function compoundFit(h,old) {
  if (!rows) {
    const file=new URL('../../data/roof-compound.json.gz',import.meta.url);
    const data=JSON.parse(gunzipSync(readFileSync(file)));
    rows=new Map(data.roofs.map(([seed,ring,model])=>[seed,{ring,model}]));
  }
  return validate(h,old,settle(rows.get(h.seed),h.outline));
}

// The street pass can move the two corners of a frontage while the building
// stays where it was surveyed. Keep its slopes at the same absolute heights:
// only their common origin follows the first corner of the drawn outline.
function settle(row,ring) {
  if (!row || !ring || row.ring.length!==ring.length) return row;
  const moves=ring.map(([x,z],i)=>Math.hypot(x-row.ring[i][0],z-row.ring[i][1]));
  if (moves.every(d=>!d) || moves.some(d=>d>1.6) || moves.filter(d=>d).length>2) return row;
  const dx=ring[0][0]-row.ring[0][0],dz=ring[0][1]-row.ring[0][1];
  const shift=([x,z,y])=>[x,z,y+x*dx+z*dz];
  const {slopes,caps}=row.model;
  return {ring,model:{...row.model,slopes:slopes.map(shift),
    ...(caps && {caps:caps.map(c=>({...c,plane:shift(c.plane)}))})}};
}

function validate(h,old,row) {
  if (!row || JSON.stringify(row.ring)!==JSON.stringify(h.outline) || old.parts) return;
  const {ring,model}=row, {slopes,groups}=model;
  const faces=compoundFaces(ring,model);
  const info=features(ring,model,faces);
  if (groups.length>1 && !info.valleys) return;
  if (!info.valleys && !info.breaks && !info.caps) return;
  const surface=faces.reduce((s,f)=>s+Math.abs(area(f.outline)),0);
  if (Math.abs(surface-Math.abs(area(ring)))>.01 || faces.length>140) return;
  const ys=faces.flatMap(f=>f.outline.map(p=>elevation(f.plane,ring[0],p)));
  if (!ys.length || !ys.every(Number.isFinite)) return;
  const eaves=Math.floor(100*Math.min(...ys))/100, ridge=Math.ceil(100*Math.max(...ys))/100;
  if (eaves<h.floor+2.45*h.floors || eaves<=h.foot+.6 || Math.abs(old.eaves-eaves)>2.35 ||
      Math.abs(old.ridge-ridge)>(info.caps?4.6:2.35) || ridge-eaves>10 || ridge-eaves<.45) return;
  for (const cap of model.caps??[]) {
    for (const [i,p] of cap.ring.entries()) {
      const q=cap.ring[(i+1)%cap.ring.length];
      for (const [t,y] of wallProfile(slopes,ring[0],p,q,groups)) {
        const at=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
        const rise=elevation(cap.plane,ring[0],at)-y;
        if (rise<.18 || rise>5) return;
      }
    }
  }
  return {eaves,ridge,compound:model};
}

// Fuse only with the exact base surface used in image registration.
// This also protects additions that have since been remodelled by hand.
let photos;
export function photoFit(h) {
  if (!photos) {
    const file=new URL('../../data/roof-ortho.json.gz',import.meta.url);
    const data=JSON.parse(gunzipSync(readFileSync(file)));
    photos=new Map(data.roofs.map(([seed,ring,base,model])=>[seed,{ring,base,model}]));
  }
  const row=photos.get(h.seed), old=h.lidar;
  if (!row || !old || old.parts || old.compound?.photo) return;
  const base=old.compound ?? (old.planes && {slopes:old.planes,groups:[old.planes.map((_,i)=>i)]});
  if (JSON.stringify(base)!==JSON.stringify(row.base)) return;
  const verified=validate(h,old,row);
  if (!verified) return;
  return {...verified,compound:{...verified.compound,photo:true}};
}

// Apply only reviewed returns on the exact same roof. A matching plot
// identifier alone cannot guarantee either the orientation or the datum.
let municipal;
export function municipalFit(h) {
  if (!municipal) {
    const file=new URL('../../data/roof-cmc.json.gz',import.meta.url);
    const data=JSON.parse(gunzipSync(readFileSync(file)));
    municipal=new Map(data.roofs.map(([seed,ring,base,patch])=>[seed,{ring,base,patch}]));
  }
  const row=municipal.get(h.seed), old=h.lidar;
  if (!row || !old || old.cmc || old.parts || JSON.stringify(row.ring)!==JSON.stringify(h.outline) ||
      JSON.stringify(row.base)!==JSON.stringify(old)) return;
  const {parapets,compound,deck}=row.patch;
  if (parapets) {
    if (old.eaves!==old.ridge || !parapets.length || !Number.isFinite(deck) ||
        Math.abs(deck-old.eaves)>.15 || deck<h.floor+2.45*h.floors || deck<=h.foot+.6) return;
    for (const [i,a,b,s,y] of parapets) {
      const p=h.outline[i],q=h.outline[(i+1)%h.outline.length];
      if (!p || ![a,b,s,y].every(Number.isFinite) || a<0 || b<=a ||
          b>Math.hypot(p[0]-q[0],p[1]-q[1]) || s<.11 || s>.8 ||
          y-deck<.22 || y-deck>1.5) return;
    }
    return {...old,eaves:deck,ridge:deck,parapets,cmc:true};
  }
  if (!compound) return;
  const checked=validate(h,old,{ring:row.ring,model:compound});
  if (!checked) return;
  const {planes,...rest}=old;
  return {...rest,...checked,cmc:true};
}

// The shift belongs to the orthophoto only. Each feature is stored in
// the unchanged LiDAR frame and tied to the exact surface reviewed.
let local;
export function registeredFit(h) {
  if (!local) {
    const file=new URL('../../data/roof-local.json.gz',import.meta.url);
    const data=JSON.parse(gunzipSync(readFileSync(file)));
    local=new Map(data.roofs.map(([id,ring,base,model])=>[id,{ring,base,model}]));
  }
  const row=local.get(h.seed);
  if (!row || !h.lidar || h.lidar.registered || h.lidar.cmc || h.front || h.courts ||
      JSON.stringify(row.base)!==JSON.stringify(h.lidar)) return;
  const checked=validate(h,h.lidar,row);
  if (checked) return {...checked,registered:true};
}

// The same geometry checks run for offline review and in a clean bake.
// The original supporting roof (including any older caps) must still match.
export function checkRepeat(h,row) {
  const old=h.lidar;
  if (!row || !old || old.repeated || old.parts || old.cmc || h.front || h.courts ||
      JSON.stringify(row.base)!==JSON.stringify(old)) return;
  const checked=validate(h,old,row);
  if (checked) return {...checked,repeated:true};
}

let repeats;
export function repeatedFit(h) {
  if (!repeats) {
    const file=new URL('../../data/roof-repeats.json.gz',import.meta.url);
    const data=JSON.parse(gunzipSync(readFileSync(file)));
    repeats=new Map(data.roofs.map(([id,ring,base,model])=>[id,{ring,base,model}]));
  }
  return checkRepeat(h,repeats.get(h.seed));
}

export function checkNeighbour(h,row) {
  const old=h.lidar;
  if (!row || !old || old.neighbour || old.parts || old.cmc || h.front || h.courts ||
      JSON.stringify(row.base)!==JSON.stringify(old)) return;
  const checked=validate(h,old,row);
  if (checked) return {...checked,neighbour:true};
}

// Snapshot eligible donors before changing any targets. In particular,
// an inferred detail on a receiving roof can never become a new template.
let neighbours;
// A later facade record or a traced roof takes over a donor's own survey.
// The archived observation it supplied to other roofs still stands.
export function neighbourSurvey(houses, replaced = h => !!h.front) {
  if (!neighbours) {
    neighbours=['roof-neighbours','roof-library-fits'].map(name=>{
      const file=new URL('../../data/'+name+'.json.gz',import.meta.url);
      return JSON.parse(gunzipSync(readFileSync(file)));
    });
  }
  const current=new Map(houses.map(h=>[h.seed,h]));
  const eligible=new Map();
  for (const {donors,roofs} of neighbours) {
    // Each survey pins its own source geometry. Prefer the local survey.
    const valid=new Set();
    for (const [seed,ring,base] of donors) {
      const h=current.get(seed);
      if (h && !h.courts && (replaced(h) || (!h.lidar?.neighbour &&
          JSON.stringify(ring)===JSON.stringify(h.outline) &&
          JSON.stringify(base)===JSON.stringify(h.lidar)))) valid.add(seed);
    }
    for (const [seed,ring,base,model,,items] of roofs) {
      if (!eligible.has(seed) && items.every(c=>c.source!==seed && valid.has(c.source)))
        eligible.set(seed,{ring,base,model});
    }
  }
  return h=>checkNeighbour(h,eligible.get(h.seed));
}

// Shadows are a final, independent observation. Heights are relative to
// the exact receiving slope and cannot survive replacement of that roof.
export function checkShadow(h,row) {
  const old=h.lidar;
  if (!row || !old || old.shadow || old.parts || old.cmc || h.front || h.courts ||
      JSON.stringify(row.base)!==JSON.stringify(old)) return;
  const result=validate(h,old,row);
  if (result) return {...result,shadow:true};
}

let shadows;
export function shadowFit(h) {
  if (!shadows) {
    const file=new URL('../../data/roof-shadows.json.gz',import.meta.url);
    const data=JSON.parse(gunzipSync(readFileSync(file)));
    shadows=new Map(data.roofs.map(([id,ring,base,model])=>[id,{ring,base,model}]));
  }
  return checkShadow(h,shadows.get(h.seed));
}

// Keep the height survey independent of the later outline comparison.
export function checkSilhouette(h,row) {
  const old=h.lidar;
  if (!row || !old?.compound || old.silhouette || old.parts || old.cmc || h.front || h.courts ||
      JSON.stringify(row.base)!==JSON.stringify(old)) return;
  const result=validate(h,old,row);
  if (result) return {...result,silhouette:true};
}

let silhouettes;
export function silhouetteFit(h) {
  if (!silhouettes) {
    const file=new URL('../../data/roof-silhouettes.json.gz',import.meta.url);
    const data=JSON.parse(gunzipSync(readFileSync(file)));
    silhouettes=new Map(data.roofs.map(([id,ring,base,model])=>[id,{ring,base,model}]));
  }
  return checkSilhouette(h,silhouettes.get(h.seed));
}

// Each multi-date contour was compared against this exact pre-fit model.
// In particular, never replay a correction over a changed single-date fit.
let multi;
export function multiFit(h) {
  if (!multi) {
    const file=new URL('../../data/roof-multi.json.gz',import.meta.url);
    const data=JSON.parse(gunzipSync(readFileSync(file)));
    multi=new Map(data.roofs.map(([id,ring,base,model])=>[id,{ring,base,model}]));
  }
  const row=multi.get(h.seed),old=h.lidar;
  if (!row || !old?.compound || old.multiShadow || old.parts || old.cmc || h.front || h.courts ||
      JSON.stringify(row.base)!==JSON.stringify(old)) return;
  const result=validate(h,old,row);
  if (result) return {...result,multiShadow:true};
}
