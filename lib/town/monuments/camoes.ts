import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { capitals } from './memorialLetters.ts';
import { bronze } from './bronze.ts';
import { cast } from './camoesCast.ts';

// The same bronze on two sets of stonework. Axis relative to the front step.
const axis = -1.78;
const up = v3(0, 1, 0), front = v3(0, 0, 1);
const tau = 2 * Math.PI;

const castLion = bronze(cast);
function lion(kit: MeshKit, foot: number, detail: Detail) {
  castLion(kit, v3(0, foot, axis+1.123), detail);
}

// Two sprigs of laurel, open at the top. Each leaf folds along a raised rib.
function wreath(kit: MeshKit, y: number, detail: Detail) {
  const segments = [14,9,6][detail];
  kit.material = 'dark';
  kit.box(0, axis, y-.024, y+.061, .139, .078);
  for (const k of [-1,1]) {
    const pos = (a: number, r: number, d = 0) => v3(k*r*Math.sin(a), y+.411-r*Math.cos(a), axis+d);
    for (let j = 0; j < segments; j++) {
      const t = 2.95*j/segments;
      const w = detail === 2 ? .114 : .046;
      kit.beam(pos(t,.377), pos(2.95*(j+1)/segments,.377),w,w,front,[j===0,j===segments-1]);
      if (detail === 2) continue;
      for (const side of [-1,1]) {
        const a = t + (side===1 ? .07 : 0), b = .34 + .07*Math.sin(2*t);
        const mid = a+b/2, z = (j%2 ? 1 : -1)*.014;
        const edge = [pos(a,.375),pos(mid,.378+side*.053-.044,z), pos(a+b,.371+side*.101,z*2),pos(mid,.378+side*.053+.044,z)];
        for (const face of [-1,1]) {
          const ridge = pos(mid,.377+side*.049,z+.036*face);
          for (let l=0;l<4;l++) kit.tri(edge[l], edge[(l+1)%4], ridge, v3(0,0,face));
        }
      }
    }
  }
}

function inscriptions(kit: MeshKit, old: boolean, shoulder: number, width: number) {
  kit.material = 'dark';
  const face = (x: number,y: number,r: number) => v3(x,y,axis+r);
  capitals(kit,face,'A',shoulder+.119,width-.062,.016,.014,.006);
  capitals(kit,face,'LUIS DE CAMÕES',shoulder-.071,width+.005,.019,.024,.01);
  if (!old) return;
  // Rosmaninho, p. 298, transcribes the two lateral couplets of the original.
  kit.material = 'stoneDark';
  const text = [
    ['CESSE TUDO O QUE A ANTIGA MUSA CANTA', 'QUE OUTRO VALOR MAIS ALTO SE ALEVANTA'],
    ['MELHOR É MERECÊ-LOS SEM OS TER', 'QUE POSSUÍ-LOS SEM OS MERECER'],
  ];
  for (const [j, lines] of text.entries()) {
    const k = j ? -1 : 1;
    const side = (x: number,y: number,r: number) => v3(k*r,y,axis-k*x);
    lines.forEach((s,i) => capitals(kit,side,s,2.214-i*.09,.776,.00588,.0077,.003));
  }
  capitals(kit,(x,y,r)=>v3(-x,y,axis-r),'OS ESTUDANTES DE 1879 A 1881',2.185,.776,.008,.01,.004);
}

// Beds around the roundel in the Alta, traced on the 1934 roof plan in
// Vilas Boas, PDF sheet 76. The paths lie on the surveyed slope, clear of Rua Larga.
function alameda(kit: MeshKit, ground: Ground, detail: Detail) {
  if (detail === 2) return;
  const at = (x: number, z: number, lift: number) => v3(x,ground(x,axis+z)+lift,axis+z);
  const nx = detail ? 10 : 24, nz = detail ? 8 : 16;
  const tile = (i: number,j: number) => at((i/nx-.5)*29,(j/nz-.5)*20,.07);
  kit.material = 'pathSand';
  for(let i=0;i<nx;i++) for(let j=0;j<nz;j++)
    kit.quad(tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1),up);
  // A low edging follows both the concave and the convex sides of the beds.
  function bed(path: P[], centre: P) {
    const loop = path.map(([x,z]) => at(x,z,.174));
    const middle = at(...centre,.174);
    const half = loop.map(p => at((middle.x+p.x)/2,(middle.z+p.z)/2-axis,.174));
    for (let i=0;i<loop.length;i++) {
      const j = (i+1)%loop.length, a = loop[i], b = loop[j];
      kit.material = 'lawn';
      kit.tri(middle,half[i],half[j],up);
      kit.quad(half[i],a,b,half[j],up);
      kit.material = 'kerb';
      kit.quad(a,b,b.clone().addScaledVector(up,-.18),a.clone().addScaledVector(up,-.18),a.clone().sub(middle));
      if (!detail) kit.beam(a,b,.079,.049,up);
    }
  }
  const corner: P[] = [[1.75,6.53],[3.3,5.9],[4.51,5.13],[5.16,4.52],[6.68,6.02],
    [8.44,7.23],[10.34,8.05],[12.25,8.42],[13.17,8.47],[13.17,9.33],[1.75,9.33]];
  const petal: P[] = [[7.36,3.54],[8.69,2.48],[10.26,1.77],[12.04,1.24],[13.45,1.17],
    [13.45,6.4],[11.68,6.24],[10.01,5.69],[8.59,4.79]];
  const point: P[] = [[6.51,-1.7],[9.1,0],[6.51,1.7],[6.68,0]];
  for (const k of [-1,1]) {
    bed(point.map(([x,z])=>[k*x,z]),[7.45*k,0]);
    for(const j of [-1,1]) {
      const flip = ([x,z]: P): P => [k*x,j*z];
      bed(corner.map(flip),flip([5.13,8.72]));
      bed(petal.map(flip),flip([11.32,3.81]));
    }
  }
  const n = detail ? 20 : 48;
  for (let i=0;i<n;i++) {
    const rim = (j: number) => at(2.78*Math.cos(j*tau/n),2.78*Math.sin(j*tau/n),.196);
    const a = rim(i), b = rim(i+1);
    kit.material = 'lawn';
    kit.tri(v3(0,.224,axis),a,b,up);
    kit.material = 'kerb';
    kit.beam(a,b,.116,.266,up);
  }
}

/** Monumento a Camões. Only the Alta and avenue sites belong to snapshots.
 * For sources and the gap in the middle see dossiers/camoes.md. */
export const camoesColumn: Builder = (kit,m,ground,detail) => {
  const old = m.id === 'camoes', head = old ? 3.238 : 2.89, foot = old ? 1.294 : 1.013;
  const width = old ? .889 : .868, shaftTop = old ? 7.409 : 7.199;
  const n = [24,12,7][detail];
  if (old) alameda(kit,ground,detail);
  const stone = old ? 'marble' : 'limeGrey';
  kit.material = stone;
  const step = old ? .396 : .286;
  kit.box(0,axis+.25,-1.14,step,1.2,1.53);
  if (!detail) kit.box(0,axis+.25,step-.012,step+.061,1.105,1.443);
  kit.box(0,axis,step-.006,head-.316,.772,.772);
  kit.box(0,axis+1.123,step-.005,foot,.904,.453);
  if (!old && !detail) {
    kit.box(0,axis,step+.056,.775,.829,.829);
    kit.box(0,axis+1.123,foot-.094,foot,.941,.476);
  }
  kit.box(0,axis,head-.318,head,width,width);
  kit.box(0,axis,head-.004,head+.185,width-.066,width-.066);
  if (!detail) inscriptions(kit,old,head,width);
  kit.material = stone;
  const ring = head+1.708;
  const profile: [number,number][] = detail === 2 ?
    [[.366,head+.177],[.266,shaftTop]] :
    [[.671,head+.177],[.633,head+.249],[.491,head+.315],[.409,head+.372],
      [.331,head+.502],[.33,ring],[.41,ring],[.41,ring+.218],[.33,ring+.218],
      [.267,shaftTop-.429],[.302,shaftTop-.414],[.302,shaftTop-.361],[.267,shaftTop-.335],
      [.267,shaftTop-.214],[.358,shaftTop-.172],[.421,shaftTop-.111],[.421,shaftTop-.076]];
  turned(kit,0,axis,profile,n);
  kit.box(0,axis,shaftTop-.1,shaftTop+.051,.45,.45);
  if (!detail) kit.box(0,axis,shaftTop+.051,shaftTop+.082,.354,.354);
  wreath(kit,shaftTop+.072,detail);
  lion(kit,foot,detail);
};
