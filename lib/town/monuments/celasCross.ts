import earcut from 'earcut';
import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { swept, type Plan } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { capitals } from './memorialLetters.ts';

// The freestanding cross in the largo, distinct from the one by the convent.
// Profile from Cruzeiro de Celas em 2025, views 01–03. Dimensions by proportion: against the span of the arms, 1.3 m, the shaft is
// 1.95 times as tall on the card delcampe-441037247 and 1.92 times on the view of 2025, so the whole is about 4 m high.
const axis = -1.32;
/** The heights: the top of the first step, each of the next, the plinth's square part, its slope, the middle of the arms, the top. */
const STEP = .33, RISE = .22, FOOT = STEP + 3 * RISE, SHOULDER = FOOT + .316, NECK = FOOT + .53, ARMS = NECK + 1.86;
export const CROSS_TOP = NECK + 2.5;
/** What was cut on the lower plinth and step of the first drawing, at the same place of the taller ones. */
const onPlinth = (y: number) => y > 1.157 ? SHOULDER + (y - 1.157) * (NECK - SHOULDER) / .186 : FOOT + (y - .881) * (SHOULDER - FOOT) / .276, onStep = (y: number) => FOOT - RISE + (y - .688) * RISE / .194;
const face = (x: number,y: number,r: number) => v3(x,y,axis+r);
const right = (x: number,y: number,r: number) => v3(r,y,axis-x);
const square = (r: number): Plan => [[-r,axis-r],[r,axis-r],[r,axis+r],[-r,axis+r]];

function stoneCross(kit: MeshKit, detail: Detail) {
  // A single outline so the three lobes join the arms without internal faces.
  // For each end trace the same trefoil from the lower to the upper arris.
  const path: P[] = [[.106,NECK-.03],[.079,ARMS-.078]];
  const n = [9,4,2][detail];
  for (const [dx,dy,length] of [[1,0,.512],[0,1,CROSS_TOP-ARMS-.14],[-1,0,.512]]) {
    const point = (r: number, u: number) => path.push([dx*r-dy*u,ARMS+dy*r+dx*u]);
    for (let k=0;k<3;k++) {
      const angle = (k-1)*Math.PI/2;
      for(let j=k ? 1 : 0;j<=n;j++) {
        const a=angle+(j/n-.5)*Math.PI;
        point(length+Math.cos(angle)*.07+.07*Math.cos(a),Math.sin(angle)*.07+.07*Math.sin(a));
      }
    }
    point(.078,.078);
  }
  path.pop();
  path.push([-.079,ARMS-.078],[-.106,NECK-.03]);
  const indices=earcut(path.flat());
  const rim=(i: number,s: number) => face(...path[i],s*(.077+.0118*Math.max(0,ARMS-.076-path[i][1])));
  for (const s of [-1,1]) {
    const normal=v3(0,0,s);
    for(let i=0;i<indices.length;i+=3) kit.tri(rim(indices[i],s),rim(indices[i+1],s),rim(indices[i+2],s),normal);
  }
  for(let i=0;i<path.length;i++) {
    const j=(i+1)%path.length;
    kit.quad(rim(i,-1),rim(j,-1),rim(j,1),rim(i,1));
  }
}

function inscriptions(kit: MeshKit, copy: boolean) {
  kit.material = 'stoneSeFoot';
  for(const p of [face,right]) {
    for(const s of [-1,1]) {
      kit.beam(p(-.232,onPlinth(1.016+s*.083),.298),p(.232,onPlinth(1.016+s*.083),.298),.008,.005,p(0,0,1).sub(p(0,0,0)));
      kit.beam(p(s*.232,onPlinth(.933),.298),p(s*.232,onPlinth(1.099),.298),.008,.005,p(0,0,1).sub(p(0,0,0)));
    }
    const label = p===face ? ['ANNO DNI','1623'] : ['ESTA SANTA','CRUS FES MA','NOEL IOAM'];
    label.forEach((text,i)=>capitals(kit,p,text,onPlinth(1.077-i*(p===face ? .07 : .045)),.299,.006,.006,.0028));
    // The shallow trapezoidal tooling on the sloping shoulder.
    const inset = (x: number,y: number) => p(x,onPlinth(y),.299-(y-1.157)*.403);
    const loop=[inset(-.205,1.193),inset(.205,1.193),inset(.16,1.288),inset(-.16,1.288)];
    loop.forEach((a,i)=>kit.beam(a,loop[(i+1)%4],.007,.005,p(0,0,1).sub(p(0,0,0))));
  }
  if (copy) ['FEITA POR COPIA','EM','1956'].forEach((text,i)=>
    capitals(kit,face,text,onStep(.849-i*.054),.541,.0045,.0067,.0025));
}

export const celasCross: Builder = (kit, it, _ground, detail) => {
  const copy = (it.from ?? 0)>=1956;
  // the copy is of clean pale stone on the card of about 1956, grey on the views of today
  const fresh = copy && (it.from ?? 0)<1975;
  // (the slab came with the island of the later crossing)
  if ((it.from ?? 0)>=1975 && detail<2) {
    // Black and white calçada bordering the steps on the traffic island.
    kit.material='setts';
    kit.box(0,axis,-.51,.111,2.12,2.32);
    kit.material='settsDark';
    swept(kit,square(1.45),[[.101,.11],[.101,.115],[0,.115]],false);
  }
  kit.material=fresh ? 'stone' : 'stoneSeMid';
  for (const [j,r] of [1.32,.994,.764,.539].entries()) {
    const y=STEP+j*RISE;
    swept(kit,square(r),detail ? [[0,j ? y-RISE-.002 : -.8],[0,y]] :
      [[0,j ? y-RISE-.002 : -.8],[0,y-.014],[-.011,y]]);
  }
  kit.material=fresh ? 'stone' : 'stoneSeHigh';
  swept(kit,square(.296),[[0,FOOT-.001],[0,SHOULDER],[-.075,NECK]]);
  kit.material=fresh ? 'stone' : 'rubbleGrey';
  stoneCross(kit,detail);
  if (!detail) inscriptions(kit,copy);
};
