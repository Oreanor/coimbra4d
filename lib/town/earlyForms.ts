import type { House } from './city.ts';
import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { MeshKit, Detail } from './build.ts';
import { drawRoofCaps, roofSeams } from './roofCaps.ts';
import { layTiles } from './roofTiles.ts';

// Only for unsurveyed houses. See sites/catalog/facts/early-silhouettes.md.
// The categories describe the means to build, not a census of the residents.
type Means = 'modest' | 'ordinary' | 'substantial';
type Use = 'shop' | 'workshop' | 'cookshop' | 'converted' | 'residence' | 'farm' | 'room';
type Roof = 'gable' | 'eaves' | 'hip' | 'shed';
export type EarlyForm = {
  use: Use;
  means: Means;
  grade: number;
  roof: Roof;
  pitch: number;
  /** A division in depth shared by the two wings. Never shorten the street edge. */
  rear?: { at: number; roof: Roof; drop: number; storeys: number };
  /** Transverse range at the front (0) or across the back (2) of a court. */
  range?: { end: 0 | 2; lift: number; inward: boolean };
  /** Independent, lighter cover along one side of the patio. */
  porch: boolean;
};

export function earlyForm(h: House, year: number, roll: (i: number)=>number): EarlyForm | undefined {
  if (year!==100 && year!==650 && year!==1000) return;
  if (h.front || h.streetWalls?.length || h.lidar || h.courts || h.podium!=null || h.towers?.length ||
      (h.outline && h.outline.length!==4)) return;
  const {w,d,kind,floors} = h;
  const islamic = year===1000;
  if (islamic ? kind!=='court' && kind!=='room' && kind!=='farm' :
      kind!=='domus' && kind!=='taberna' && kind!=='popina' && kind!=='farm') return;
  const court = (kind==='domus' || kind==='court') && Math.min(w,d)>=7.5;
  const samples = h.land?.map(v=>typeof v==='number' ? [v] : v) ?? [];
  const mean = (edge: number) => {
    const row = samples[edge];
    if (!row?.length) return 0;
    return (row.reduce((a,b)=>a+b,0) + ((samples[(edge+1)%4]?.[0] ?? row[0])-row[0])*.5)/row.length;
  };
  const grade = mean(2)-mean(0);
  const high = Math.max(0,...samples.flat());
  // An extra level needed to clear a rising hillside is not evidence of wealth.
  const area = w*d*(floors>1 && high<1.8 ? 1.24 : 1);
  const inherited = islamic && !!h.plot650;
  const reduced = year===650 && roll(112)>=.27;
  const means: Means = area<(court ? 96 : 45) || reduced && area<88 ? 'modest'
    : area>=(court ? 150 : 108) && kind!=='farm' && !reduced ? 'substantial' : 'ordinary';
  const use: Use = court ? 'residence' : kind==='farm' ? 'farm' : islamic ? 'room'
    : kind==='popina' ? 'cookshop' : reduced ? 'converted'
    : d>8 && w>=4.5 && (w*d>72 || roll(308)<.36) ? 'workshop' : 'shop';
  const exposed = !h.joined?.[0] && !h.joined?.[1];
  // Tegula and imbrex lie at about 25 degrees, 0.47 (Correia 2013, pp. 197, 239).
  const pitch = islamic ? .35+roll(6)*.1 : .44+roll(6)*.06;
  const long = d>w*1.25;
  const roof: Roof = d<=5.2 && (means==='modest' || reduced) && grade>-.6 ? 'shed'
    : exposed && (use==='farm' || means==='substantial' && h.open?.length && !long) ? 'hip'
    : long && (exposed || d>10 && !h.joined?.every(Boolean)) ? 'gable' : 'eaves';
  const form: EarlyForm = { use, means, grade, roof, pitch, porch:false };
  if (court) {
    // Preserve the open plan. On steep sites the high room follows the hill.
    // Conimbriga, Correia pp.105,135. Parallel roofs are an alternative.
    const uphill = Math.abs(grade)>(reduced ? 1.9 : 1.35);
    if (uphill || inherited || means==='substantial' && roll(309)<.64 || !islamic && !reduced && roll(310)<.18) {
      const end = uphill ? (grade>0 ? 2 : 0) : inherited || roll(311)<.72 ? 2 : 0;
      const lift = uphill ? Math.min(1.46,.36+.32*Math.abs(grade)) : means==='substantial' ? 1.02 : .61;
      // A new patio has a high outer wall and drains to the court.
      // An older transverse range may retain its own ridge.
      form.range = { end, lift, inward:islamic && !inherited };
    }
    form.porch = islamic && !inherited && means!=='modest' && d>=9 && w>=9 && roll(312)<.55;
    return form;
  }
  // An open return has its own surveyed span. Do not cut its bays in two.
  if (h.open?.length || d<7.4 || w<3.25) return form;
  const service = use==='cookshop' || use==='farm' || use==='workshop';
  if (!(service || inherited || reduced || Math.abs(grade)>1 || d>10 || means==='substantial')) return form;
  // Retain a possible cross wall on an inherited plot. Position follows the
  // plot, independent of the current use, age, or number of storeys.
  const at = Math.min(1-3/d,Math.max(3.9/d,.49+.16*roll(313)));
  const backHigh = Math.max(0,...samples.slice(1).flat());
  const canStep = floors>1 && backHigh<1.25 && grade<.65;
  const lower = canStep && (service || reduced || grade<-.8 || inherited);
  const leanTo = (reduced || use==='farm' || use==='cookshop') && (1-at)*d<5.6;
  // For a rise at the back, keep all floors there. A higher rear eave
  // avoids a roof driven into the uphill street.
  const drop = grade>.85 ? -Math.min(1.28,grade*.42) :
    lower ? 0 : Math.min(.72,Math.max(.25,-grade*.32)+(service ? .15 : 0));
  form.roof = use==='cookshop' || inherited || use==='workshop' && w>5.5 ? 'eaves'
    : use==='farm' || long && exposed ? 'gable' : roof;
  form.rear = { at, drop, storeys:floors-(lower ? 1 : 0),
    roof: leanTo ? 'shed' : form.roof==='gable' || w>8 ? 'eaves' : 'gable' };
  return form;
}

const up = v3(0,1,0);

/** A transverse hall, spanning the complete width between the two flank
 * walls. Its long faces are over real walls, not the edge of the colonnade.
 * The old roof returns under its gables and forms the low porch at the court. */
export function courtRange(kit: MeshKit, form: NonNullable<EarlyForm['range']>, outside: V3[],
  inside: V3[], s: number, crest: number, pitch: number, tile: string, wall: string, detail: Detail, caps = false) {
  const {end,lift,inward} = form;
  const a = outside[end], b = outside[end+1];
  const l = inside[end], r = inside[end+1];
  const d = l.clone().lerp(r,-s/(1-2*s)), c = r.clone().lerp(l,-s/(1-2*s));
  const eaves = crest+lift*(inward ? .55 : 1);
  const depth = Math.min(Math.hypot(a.x-d.x,a.z-d.z),Math.hypot(b.x-c.x,b.z-c.z));
  const high = eaves+depth*pitch*.5;
  const circuit = [a,b,c,d], edge = circuit.map(p=>p.clone().setY(eaves));
  if (depth<.5) return;
  if (inward) edge[0].y = edge[1].y = eaves+depth*pitch;
  const centre = circuit.reduce((m,p)=>m.add(p),v3(0,0,0)).multiplyScalar(.25);
  const mid = (i: number,j: number) => edge[i].clone().lerp(edge[j],.5).setY(high);
  const left = mid(0,3), right = mid(1,2);
  for (let i=0;i<4;i++) {
    const j = (i+1)%4;
    const out = edge[i].clone().lerp(edge[j],.5).sub(centre).setY(0).normalize();
    kit.material = wall;
    const bottom = i===2 ? l.y : a.y;
    kit.quad(circuit[i].clone().setY(bottom),circuit[j].clone().setY(bottom),edge[j],edge[i],out);
    if (!inward && (i===1 || i===3)) kit.tri(edge[i],edge[j],i===1 ? right : left,out);
  }
  kit.material = tile;
  // Project only over the two long walls. The gables can abut neighbours.
  const lip = edge.map((p,i)=>inward
    ? i<2 ? p : p.clone().lerp(edge[3-i],-.17/depth)
    : p.clone().lerp(i===0 || i===3 ? left : right,-.34/depth));
  const slopes = inward ? [lip] : [[lip[0],lip[1],right,left],[left,right,lip[2],lip[3]]];
  for (const slope of slopes) if (detail) kit.fan(slope,up); else layTiles(kit,[slope]);
  if (caps && !detail) drawRoofCaps(kit,roofSeams(slopes,()=>true),tile);
  if (detail===2) return;
  // A continuous timber plate at the eave and high ventilation facing the yard.
  kit.material = 'timber';
  for (const i of inward ? [2] : [0,2]) {
    kit.quad(lip[i],lip[i+1],edge[i+1],edge[i],v3(0,-1,0));
    const p = edge[i].clone(), q = edge[i+1].clone();
    p.y -= .046; q.y -= .046;
    kit.beam(p,q,.095,.092,up,[true,true]);
  }
  const along = r.clone().sub(l).normalize(), out = l.clone().lerp(r,.5).sub(centre).setY(0).normalize();
  const n = Math.max(1,Math.floor(l.distanceTo(r)/2.05));
  for (let i=0;i<n;i++) {
    const p = l.clone().lerp(r,(i+.5)/n).addScaledVector(out,.018).setY(eaves-.48);
    const at = (u: number,y: number) => p.clone().addScaledVector(along,u).addScaledVector(up,y);
    kit.material = 'dark';
    kit.quad(at(-.24,-.15),at(.24,-.15),at(.24,.15),at(-.24,.15),out);
    if (!detail) {
      kit.material = 'timber';
      kit.beam(at(-.3,.17),at(.3,.17),.075,.07,up);
      kit.beam(at(0,-.15),at(0,.15),.038,.045,out);
    }
  }
}

/** A small lean-to on posts, inside a private court. Interpretation of a
 * later parallel at Alfange (p.89); leave room to pass between the supports. */
export function yardPorch(kit: MeshKit, inner: V3[], wallTop: number, floor: number, tile: string, detail: Detail, caps = false) {
  const a = inner[1], b = inner[2], span = a.distanceTo(b);
  const width = Math.min(inner[0].distanceTo(a),inner[3].distanceTo(b));
  if (span<3.6 || width<3.5 || wallTop-floor<2.27-1e-6) return;
  const back = Math.min(wallTop-.03,floor+2.82), lip = Math.max(floor+2.14,back-.32);
  const at = (along: number, height: number, depth: number) => {
    const p = a.clone().lerp(b,along/span);
    const toward = inner[0].clone().lerp(inner[3],along/span).sub(p).normalize();
    return p.addScaledVector(toward,depth).setY(height);
  };
  const top = [at(.25,back,0),at(span-.25,back,0),at(span-.25,lip,.98),at(.25,lip,.98)];
  const bottom = top.map(p=>p.clone().addScaledVector(up,-.07));
  kit.material = tile;
  kit.loft(bottom,top);
  if (detail) kit.fan(top,up); else layTiles(kit,[top]);
  if (caps && !detail) drawRoofCaps(kit,roofSeams([top],()=>true),tile);
  kit.material = 'timber';
  kit.fan(bottom,v3(0,-1,0));
  kit.beam(at(.25,lip-.085,.84),at(span-.25,lip-.085,.84),.12,.13,up,[true,true]);
  const bays = Math.max(1,Math.ceil((span-.86)/3.3));
  for (let i=0;i<=bays;i++) {
    const u = .43+(span-.86)*i/bays;
    const axis = b.clone().sub(a).normalize();
    kit.material = 'timber';
    kit.beam(at(u,floor+.07,.84),at(u,lip-.12,.84),.12,.12,axis);
    if (!detail) {
      kit.material = 'stoneOld';
      kit.beam(at(u,floor+.04,.84),at(u,floor+.23,.84),.21,.21,axis,[false,true]);
    }
  }
}
