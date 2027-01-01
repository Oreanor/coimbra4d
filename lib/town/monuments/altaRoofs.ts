import { swept } from '../../../src/world3d/landmarks/parts.ts';
import { altaSurvey as survey } from './altaSurvey.ts';
import { flightSurvey as flight } from './flightSurvey.ts';
import { boxFaces, courtFaces, facade, rail, rim, v3, type Box, type Detail, type Facade, type MeshKit } from './modernParts.ts';

// Present survey only. Source frames, point support, uncertainties and
// camera controls are in sites/coimbra-timeline/review/oblique.md.
// Dimensions relative to the physics floor at altitude 100 m.
function outlets(kit: MeshKit, x: number, z: number, square: boolean, detail: Detail) {
  const hx = square ? 1.65 : 3.35, hz = square ? 1.65 : 1.04;
  kit.material = 'concrete';
  kit.box(x, z, 20, 24.7, hx, hz);
  kit.material = 'stone';
  kit.box(x, z, 24.7, 24.85, hx + .12, hz + .12);
  for (let i = 0; i < 4; i++) {
    const u = x + (square ? (i % 2 - .5) * 1.48 : (i - 1.5) * 1.58);
    const v = z + (square ? (Math.floor(i / 2) - .5) * 1.48 : 0);
    const n = detail ? 8 : 20, top = 24.85 + survey.outlet;
    const plan = Array.from({length:n}, (_,k): [number,number] => {
      const a = k*Math.PI*2/n;
      return [u+.61*Math.cos(a),v+.61*Math.sin(a)];
    });
    kit.material = 'marble';
    swept(kit,plan,[[0,24.85],[0,top-.11],[.04,top-.11],[.04,top],[-.1,top]],false);
    kit.material = 'iron';
    swept(kit,plan,[[-.1,top],[-.1,top-.48]]);
  }
}

export function physicsRoof(kit: MeshKit, detail: Detail) {
  // The high storey is set back on all four sides. Keep the centre open.
  const outer: Box = [-41.4,-90.1,42,-9.6], inner: Box = [-29.7,-71.5,30.6,-25.1];
  for (const { f, half } of [...boxFaces(kit, ...outer), ...courtFaces(kit, inner)]) {
    kit.material = 'marble';
    f.panel(-half, half, 19, 23.65, 0);
    // Its head stands above the edge of the tiles, so it has a back.
    kit.quad(f.at(-half, 22.5, -.14), f.at(half, 22.5, -.14), f.at(half, 23.82, -.14), f.at(-half, 23.82, -.14), f.at(0, 0, -1).sub(f.at(0, 0, 0)));
    kit.material = 'stone';
    f.block(-half-.14, half+.14, 23.65, 23.82, -.14, .14);
    if (detail === 2) continue;
    // The light band is visible in the oblique. Bay spacing is approximate.
    const count = Math.round((2*half-2)/2.05), step = (2*half-2)/count;
    for (let k=0; k<count; k++) {
      const u = -half+1+(k+.5)*step;
      kit.material = 'glass';
      f.panel(u-.6, u+.6, 21.43, 22.95, .03);
      if (!detail) {
        kit.material = 'white';
        f.panel(u-.035, u+.035, 21.43, 22.95, .055);
        f.panel(u-.6, u+.6, 22.49, 22.56, .055);
      }
    }
  }

  // The south range has the tallest ridge. Join the four measured
  // cross-sections at short hips instead of flattening the entire roof.
  const x = [-41.4,42], z = [-90.1,-9.6], u = [-29.7,30.6], v = [-71.5,-25.1];
  const edge = (a:number[],b:number[]) => [
    v3(a[0],22.7,b[0]), v3(a[1],22.7,b[0]), v3(a[1],22.7,b[1]), v3(a[0],22.7,b[1])
  ];
  const e = edge(x,z), c = edge(u,v);
  const corners = [v3(-35.6,survey.southRidge,-80.8),v3(36.3,survey.southRidge,-80.8),
                   v3(36.3,survey.northRidge,-17.4),v3(-35.6,survey.northRidge,-17.4)];
  kit.material = 'tile';
  for (let k=0; k<4; k++) {
    const j=(k+1)%4;
    const ridges=[corners[k]], outside=[e[k]], inside=[c[k]];
    if (k%2) {
      for (const t of [.12,.88]) {
        const p=corners[k].clone().lerp(corners[j],t);
        p.y=24.75;
        ridges.push(p);
        outside.push(e[k].clone().lerp(e[j],t));
        inside.push(c[k].clone().lerp(c[j],t));
      }
    }
    ridges.push(corners[j]); outside.push(e[j]); inside.push(c[j]);
    for (let i=1; i<ridges.length; i++) {
      for (const side of [outside,inside]) {
        kit.quad(side[i-1],side[i],ridges[i],ridges[i-1],v3(0,1,0));
      }
    }
  }
  // Flat roof service rooms and the long, shallow metal cover on the
  // inner slope. Wall bottoms extend into the roof to avoid daylight.
  for (const [a,b,w,d,deck,h] of [flight.west,[-35.9,-73.3,3.8,3.9,survey.eastRoom-.08,survey.eastRoom]]) {
    kit.material = 'marble'; kit.box(a,b,22.55,deck-.17,w/2,d/2);
    kit.material = 'iron'; kit.box(a,b,deck-.17,deck,w/2,d/2);
    kit.material = 'stone';
    for (const s of [-1,1]) {
      kit.box(a+s*(w/2-.09),b,deck,h,.09,d/2);
      kit.box(a,b+s*(d/2-.09),deck,h,w/2-.18,.09);
    }
    if (!detail) {
      const wall=facade(kit,a,b-d/2,0,-1);
      kit.material='stone';
      wall.block(-w*.24-.57,-w*.24+.57,h-2.46,h-.34,0,.085);
      kit.material='door';
      wall.panel(-w*.24-.48,-w*.24+.48,h-2.4,h-.45,.11);
      kit.material='concrete';
      for (let k=1; k<Math.round(w); k++) {
        const u=(k/Math.round(w)-.5)*w;
        if(Math.abs(u+w*.24)>.65) wall.panel(u-.018,u+.018,h-3,h-.27,.022);
      }
    }
  }
  kit.material = 'gravel';
  kit.box(-10.2,-77.7,22.55,25.65,17,1.95);
  if (detail === 2) return;
  vents(kit,detail);
  outlets(kit,-38,-90.55,false,detail);
  outlets(kit,38.5,-90.2,false,detail);
  outlets(kit,35.9,-12.45,false,detail);
  outlets(kit,-35.9,-11.8,true,detail);
}

// The pull-back reveals a raised gabled hall and two flat shoulders.
// The lower roof around it still uses the original building envelope.
export function libraryRoof(kit: MeshKit, detail: Detail) {
  // Heights off the frames. Its place is that of the laser survey of 2024, in the library's own corrected frame (generalLibrary.ts).
  const [, ridge, , , side] = flight.library, x = .8, south = -41.9, north = -26;
  const edge = 20.94, w = 7.1, near = south - .45, up = v3(0,1,0), n = detail===2 ? 3 : 8;
  // Its northern end is round, with a glazed covering inside a band of tiles (CMC orthophoto of 2024).
  const ring = (r: number) => Array.from({ length: n + 1 }, (_, i): [number, number] => [x + Math.cos(Math.PI * i / n) * r, north + Math.sin(Math.PI * i / n) * r]);
  const rise = (r: number) => ridge - (ridge - edge) * r / w, inner = 5.8, outer = ring(w), glazed = ring(inner), glass = -32.8, foot = 17;
  const wall = (a: [number, number], b: [number, number]) => kit.quad(v3(a[0],foot,a[1]),v3(b[0],foot,b[1]),v3(b[0],edge,b[1]),v3(a[0],edge,a[1]),v3(a[1]-b[1],0,b[0]-a[0]).multiplyScalar(-1));
  kit.material = 'concrete';
  wall([x + w, near],outer[0]); wall(outer[n],[x - w, near]);
  for (let i = 0; i < n; i++) wall(outer[i],outer[i + 1]);
  for (const sign of [-1,1]) {
    const at = (r: number, z: number) => v3(x + sign*r, rise(r), z);
    kit.material = 'tile';
    kit.quad(at(0,near),at(w,near),at(w,glass),at(0,glass),up);
    kit.quad(at(inner,glass),at(w,glass),at(w,north),at(inner,north),up);
    kit.material = 'lead'; kit.quad(at(0,glass),at(inner,glass),at(inner,north),at(0,north),up);
  }
  for (let i = 0; i < n; i++) {
    const p = (q: [number, number], r: number) => v3(q[0],rise(r),q[1]);
    kit.material = 'tile'; kit.quad(p(outer[i],w),p(outer[i + 1],w),p(glazed[i + 1],inner),p(glazed[i],inner),up);
    kit.material = 'lead'; kit.tri(p(glazed[i],inner),p(glazed[i + 1],inner),v3(x,ridge,north),up);
  }
  // Southern pediment seen just below the tiled gable in frame 270.
  const front = facade(kit,x,near,0,-1);
  kit.material = 'stone';
  front.block(-w,w,17.4,edge,-.25,1.12);
  for (const sign of [-1,1]) {
    const apex = front.at(0,ridge,1.12), end = front.at(sign*w,edge,1.12);
    kit.fan([front.at(0,edge,1.12),end,apex],front.out);
    kit.quad(apex,end,front.at(sign*w,edge,-.25),front.at(0,ridge,-.25),up);
    if (detail!==2) kit.beam(front.at(0,ridge-.16,1.18),front.at(sign*w,edge-.16,1.18),.24,.31,up);
  }
  if (detail!==2) front.block(-w-.2,w+.2,edge-.33,edge,-.24,1.35);
  for (const sign of [-1, 1]) {
    const u = x + sign * 9.6;
    kit.material = 'stone';
    kit.box(u, -31.4, 19, side - .12, 2.67, 3.2);
    kit.material = 'lead';
    kit.box(u, -31.4, side - .12, side, 2.72, 3.25);
    if (detail === 2) continue;
    kit.material = 'concrete';
    for (const s of [-1,1]) {
      kit.box(u + s * 2.65, -31.4, side, side + .14, .07, 3.25);
      kit.box(u, -31.4 + s * 3.18, side, side + .14, 2.58, .07);
    }
  }
}

function vents(kit: MeshKit, detail: Detail) {
  for (const [i, [x,z,base,top]] of flight.vents.entries()) {
    const w = i === 2 ? .38 : .53, d = i === 2 ? .52 : .66;
    kit.material = 'stone';
    kit.box(x,z,base-.75,base+.21,w+.12,d+.12);
    kit.material = 'marble';
    kit.box(x,z,base+.21,top-.12,w,d);
    kit.material = 'iron';
    kit.box(x,z,top-.12,top,w+.055,d+.055);
    if (detail) continue;
    kit.material = 'concrete';
    for (const s of [-1,1]) {
      kit.box(x+s*(w-.035),z,base+.2,top-.13,.035,d+.025);
      kit.box(x,z+s*(d-.035),top-.21,top-.12,w,.036);
    }
  }
}

function hood(g: Facade, u: number, y: number, detail: Detail) {
  const {kit,at}=g;
  const lip=y+survey.dormer;
  kit.material='white';
  g.block(u-1.08,u+1.08,y+.03,lip-.21,-1.7,-.08);
  kit.material='glass';
  g.panel(u-.78,u+.78,y+.3,lip-.53,-.035);
  kit.material='stone';
  g.block(u-1.28,u+1.28,lip-.21,lip,-1.75,.15);
  g.block(u-1.1,u+1.1,y+.14,y+.32,-.13,.08);
  if (!detail) {
    kit.material='white';
    for (const off of [-.39,0,.39]) g.panel(u+off-.025,u+off+.025,y+.3,lip-.53,.015);
    for (const off of [.82,1.34,1.86,2.38]) g.panel(u-.78,u+.78,y+off-.025,y+off+.025,.02);
  }
  // The small clay hipped cover dies into the upper pitch.
  kit.material='tile';
  const tip=at(u,lip+.67,-1.5), back=at(u,lip+.50,-3.45);
  const l=at(u-1.39,lip,.22),r=at(u+1.39,lip,.22);
  const up=v3(0,1,0);
  kit.fan([l,r,tip],up);
  kit.fan([l,tip,back,at(u-1.39,lip,-1.8)],up);
  kit.fan([r,tip,back,at(u+1.39,lip,-1.8)],up);
}

export function jeronimoRoof(kit: MeshKit, w:number, d:number, e:number, detail:Detail) {
  const X=w/2;
  const outer:Box=[-X-.15,-d+.3,X+.15,.15], shoulder:Box=[-X+1.15,-d+.3,X-1.15,-1.15];
  kit.material='tile';
  rim(kit,outer,shoulder,e,e+3.55);
  const ridge:Box=[-.08,-d+7.6,.08,-7.6];
  rim(kit,shoulder,ridge,e+3.55,e+6.5);
  kit.box(0,-d/2,e+6.34,e+6.5,.08,d/2-7.6);
  // The eastern end has a continuous, recessed attic wall behind the rail.
  const east=facade(kit,0,-d,0,-1);
  kit.material='white';
  east.block(-X+1.15,X-1.15,e,e+3.55,-.4,-.24);
  kit.material='stone';
  east.block(-X+.95,X-.95,e+3.37,e+3.57,-.45,.04);
  if (detail===2) return;
  const south=facade(kit,X,-d/2,1,0), north=facade(kit,-X,-d/2,-1,0);
  for (const u of [-4.1,0,4.1]) {
    kit.material='glass';
    east.panel(u-.76,u+.76,e+.24,e+2.94,-.21);
    if (!detail) {
      kit.material='white';
      east.panel(u-.035,u+.035,e+.24,e+2.94,-.19);
      east.panel(u-.76,u+.76,e+2.12,e+2.19,-.19);
    }
  }
  rail(east,-X+.12,X-.12,e,.92,.21,'iron',detail,false);
  rail(south,-d/2+.1,d/2-.1,e,.92,.21,'iron',detail,false);
  // A 119.1 m sill datum on the 102.9 m floor is 0.4 m above the cornice.
  for (const u of [-14.26,-7.54,-2.5,2.52,7.47,12.41]) hood(south,u,e+.4,detail);
  for (const u of [11.35,7.8,4.35,.8]) hood(north,u,e+.4,detail);
  // Chimney between the first two south windows. The projecting cap is
  // visible in the street photo. Its internal subdivision is unresolved.
  const top=e+4.2+survey.chimney;
  kit.material='stone';
  kit.box(5.6,-7.85,e+1.8,top-.45,.55,.65);
  kit.material='iron';
  kit.box(5.6,-7.85,top-.45,top-.22,.67,.78);
  kit.material='stone';
  kit.box(5.6,-7.85,top-.22,top,.52,.62);
}
