import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';

// Instituto Missionário do Sagrado Coração. DGT gives the roof AND ten
// separate lines of high returns, not a closed cone. Street views CBR6453/4.
export function missionChapel(kit: MeshKit, detail: Detail) {
  const x = 347.6, z = -844.9, n = detail === 2 ? 30 : 80;
  const point = (a: number, r: number, y: number) => v3(x+r*Math.sin(a),y,z+r*Math.cos(a));
  const circle = (r: number, y: number) => Array.from({length:n}, (_,i) => point(i*2*Math.PI/n,r,y));
  const up = v3(0,1,0);
  kit.material = 'brickRed';
  kit.loft(circle(14.55,113.8),circle(10.95,123.7));
  kit.material = 'concrete';
  kit.loft(circle(11.16,123.55),circle(11.16,124.02));
  kit.material = 'slate';
  kit.loft(circle(11.16,124.02),circle(1.7,125.15),[false,true]);
  kit.material = 'concrete';
  for (let i=0;i<10;i++) {
    const a = i*Math.PI/5+.055;
    kit.beam(point(a,10.48,123.8),point(a,1.35,147.85),.56,.84,v3(Math.sin(a),0,Math.cos(a)));
  }
  kit.loft(circle(1.76,146.9),circle(1.66,148.05),[true,true]);
  kit.material = 'limeAsh';
  kit.box(x,z,148,150.55,.18,.18);
  kit.box(x,z,149.55,149.74,1.78,.18);
  // The curved sacristy and the folded canopy face in opposite directions.
  const front = -.21, at = (a: number) => facade(kit,x,z,Math.sin(a),Math.cos(a));
  for (let i=-4;i<4;i++) {
    const a = front+Math.PI+i*.08, b = a+.08;
    kit.material = 'limeOld';
    kit.quad(point(a,19.9,114),point(b,19.9,114),point(b,19.9,118.9),point(a,19.9,118.9),v3(Math.sin(a),0,Math.cos(a)));
    kit.material = 'gravel';
    kit.quad(point(a,12,118.9),point(b,12,118.9),point(b,19.9,118.9),point(a,19.9,118.9),up);
  }
  for (const sign of [-1,1]) {
    const a = front+Math.PI+sign*.32;
    kit.material = 'limeOld';
    kit.quad(point(a,12,114),point(a,19.9,114),point(a,19.9,118.9),point(a,12,118.9),v3(sign*Math.cos(a),0,-sign*Math.sin(a)));
  }
  const f = at(front);
  kit.material = 'white';
  f.block(-4.4,4.4,114,119.05,11,15.9);
  kit.material = 'brickRed';
  f.block(-1.85,1.85,115.25,118.56,15.89,16);
  kit.material = 'door';
  f.panel(-1.42,1.42,115.3,118.26,16.04);
  if (!detail) {
    kit.material = 'timber';
    for (let i=0;i<4;i++) for (let j=0;j<4;j++) {
      const u = -1.35+i*.69, y = 115.42+j*.7;
      f.block(u,u+.58,y,y+.59,16.03,16.12);
    }
  }
  for (let i=-4;i<=5;i++) {
    const a = front+(i-.5)*.136;
    kit.material = 'stoneOld';
    at(a).block(-.105,.105,114.4,118.93,19.02,19.23);
    if (i===5) break;
    const b = a+.136;
    kit.material = 'stone';
    kit.quad(point(a,13,115.35),point(b,13,115.35),point(b,20,115.35),point(a,20,115.35),up);
    kit.quad(point(a,20,114.45),point(b,20,114.45),point(b,20,115.35),point(a,20,115.35),v3(Math.sin(a),0,Math.cos(a)));
    kit.material = 'white';
    const peak = 119.25+(i===0 ? .8 : .16);
    for (const end of [a,b]) kit.quad(point(end,13,118.91),point(end,20,118.91),
      point(a+.068,20,peak),point(a+.068,13,peak),up);
    kit.tri(point(a,20,118.91),point(b,20,118.91),point(a+.068,20,peak),v3(Math.sin(a),0,Math.cos(a)));
    kit.quad(point(a,13,118.9),point(b,13,118.9),point(b,20,118.9),point(a,20,118.9),v3(0,-1,0));
  }
  kit.material = 'stone';
  for (let i=0;i<4;i++) f.block(-3.5,3.5,114.3,115.34-i*.16,19.65,20.1+.36*i);
}
