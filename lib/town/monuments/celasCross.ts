import earcut from 'earcut';
import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { swept, type Plan } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { capitals } from './memorialLetters.ts';

// The freestanding cross in the largo, distinct from the one by the convent.
// Profile from Cruzeiro de Celas em 2025, views 01–03. Dimensions by proportion.
const axis = -1.32;
const face = (x: number,y: number,r: number) => v3(x,y,axis+r);
const right = (x: number,y: number,r: number) => v3(r,y,axis-x);
const square = (r: number): Plan => [[-r,axis-r],[r,axis-r],[r,axis+r],[-r,axis+r]];

function stoneCross(kit: MeshKit, detail: Detail) {
  // A single outline so the three lobes join the arms without internal faces.
  // For each end trace the same trefoil from the lower to the upper arris.
  const path: P[] = [[.106,1.31],[.079,2.748]];
  const n = [9,4,2][detail];
  for (const [dx,dy,length] of [[1,0,.512],[0,1,.443],[-1,0,.512]]) {
    const point = (r: number, u: number) => path.push([dx*r-dy*u,2.826+dy*r+dx*u]);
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
  path.push([-.079,2.748],[-.106,1.31]);
  const indices=earcut(path.flat());
  const rim=(i: number,s: number) => face(...path[i],s*(.077+.015*Math.max(0,2.75-path[i][1])));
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
      kit.beam(p(-.232,1.016+s*.083,.298),p(.232,1.016+s*.083,.298),.008,.005,p(0,0,1).sub(p(0,0,0)));
      kit.beam(p(s*.232,.933,.298),p(s*.232,1.099,.298),.008,.005,p(0,0,1).sub(p(0,0,0)));
    }
    const label = p===face ? ['ANNO DNI','1623'] : ['ESTA SANTA','CRUS FES MA','NOEL IOAM'];
    label.forEach((text,i)=>capitals(kit,p,text,1.077-i*(p===face ? .07 : .045),.299,.006,.006,.0028));
    // The shallow trapezoidal tooling on the sloping shoulder.
    const inset = (x: number,y: number) => p(x,y,.299-(y-1.157)*.403);
    const loop=[inset(-.205,1.193),inset(.205,1.193),inset(.16,1.288),inset(-.16,1.288)];
    loop.forEach((a,i)=>kit.beam(a,loop[(i+1)%4],.007,.005,p(0,0,1).sub(p(0,0,0))));
  }
  if (copy) ['FEITA POR COPIA','EM','1956'].forEach((text,i)=>
    capitals(kit,face,text,.849-i*.054,.541,.0045,.0067,.0025));
}

export const celasCross: Builder = (kit, it, _ground, detail) => {
  const copy = it.from===1956;
  if (copy && detail<2) {
    // Black and white calçada bordering the steps on the traffic island.
    kit.material='setts';
    kit.box(0,axis,-.51,.111,2.12,2.32);
    kit.material='settsDark';
    swept(kit,square(1.45),[[.101,.11],[.101,.115],[0,.115]],false);
  }
  kit.material='stoneSeMid';
  for (const [j,r] of [1.32,.994,.764,.539].entries()) {
    const y=.3+j*.194;
    swept(kit,square(r),detail ? [[0,j ? y-.196 : -.8],[0,y]] :
      [[0,j ? y-.196 : -.8],[0,y-.014],[-.011,y]]);
  }
  kit.material='stoneSeHigh';
  swept(kit,square(.296),[[0,.881],[0,1.157],[-.075,1.343]]);
  kit.material='rubbleGrey';
  stoneCross(kit,detail);
  if (!detail) inscriptions(kit,copy);
};
