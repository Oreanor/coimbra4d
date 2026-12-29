// Run from the repository root with the survey table produced by court.py.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { MeshKit } from '../../../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { inside } from '../../../../../scripts/town/outlines.mjs';
import { view, viewGeometry } from '../../../review/roof-view.mjs';
import { originalWest, roofAt } from './court-geometry.mjs';

const town = JSON.parse(gunzipSync(readFileSync(process.argv[3] ?? 'public/today/town.json.gz')));
const h = town.houses.find(o => o.seed === 1593775664);
const pts = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).map(s => s.split(' ').map(Number));
const six = [38.15,34.17,37.08,33.32,37.53,34.80];
const kit = new MeshKit();
buildHouse(kit,h,2026,0);

const west = pts.filter(([x,z]) => x < -301.8 && inside(h.outline,x,z));
for (const set of [0,1,2]) {
  const err = west.filter(p => set === 2 || p[3] === set)
    .map(([x,z,y]) => Math.abs(roofAt(kit,x,z)-y)).sort((a,b) => a-b);
  console.log(err.length, 'median', ((err[(err.length-1)>>1]+err[err.length>>1])/2).toFixed(3),
    'within 20 cm', err.filter(d => d < .2).length, 'over 1 m', err.filter(d => d > 1).length);
}
const W = 1320, H = 840, ink = '#1c3640', grid = '#d7e1e2', accent = '#8a2045';
const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Arial,sans-serif">
  <rect width="100%" height="100%" fill="#f9faf7"/>`];
function label(x,y,s,size=17,align='start',color=ink,bold=false) {
  out.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${bold ? 700 : 400}" text-anchor="${align}">${s}</text>`);
}
function line(a,b,c,d,stroke=grid,width=1) {
  out.push(`<path d="M${a} ${b} L${c} ${d}" stroke="${stroke}" stroke-width="${width}"/>`);
}
function dot(x,y,r,fill,alpha=1) {
  out.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${alpha}"/>`);
}
label(46,50,'№5704   /   Где проходят дворовые скаты',31,'start',ink,true);
label(46,88,'План · север вверху',21);
label(710,88,'Вид с запада · высота над уровнем моря, м',21);
const X = x => 64+90*(x+305.5), Z = z => 124+90*(z+101.5);
const U = z => 716+80*(z+101.5), Y = y => 754-56*(y-32);
for (let i=0; i<=6; i++) {
  const x = i-305, z = i-101;
  if (X(x) < 604) {
    line(X(x),124,X(x),754);
    label(X(x),778,x,16,'middle');
  }
  line(64,Z(z),604,Z(z));
  label(55,Z(z)+5,z,16,'end');
  line(U(z),124,U(z),754);
  label(U(z),778,z,16,'middle');
}
for (let y=32; y<=43; y++) {
  line(716,Y(y),1276,Y(y));
  label(703,Y(y)+6,y,16,'end');
}
label(55,135,'Z',16,'end');
label(614,778,'X',16);
label(1286,778,'Z',16);
const colors = ['#177779','#345da7','#94540f','#839296'];
function color(x,z,y) {
  const X=x+302, Z=z+98;
  if (z > -98.06 && x > -304 && Math.abs(y-(33.3669+.0412*X-.2824*Z)) < .17) return colors[0];
  if (z < -97.95 && Math.abs(y-(35.7389+.0479*X+.3145*Z)) < .17) return colors[1];
  if (y >= 39.9) return colors[2];
  return colors[3];
}
for (const [x,z,y] of pts) {
  if (x < -305.5 || x > -299.5 || z < -101.5 || z > -94.5) continue;
  const col=color(x,z,y);
  dot(X(x),Z(z),3.7,col,.78);
  if (x >= -304 && x <= -301.3 && y >= 32 && y < 43.2) dot(U(z),Y(y),3.7,col,.78);
}
out.push('<clipPath id="window"><rect x="64" y="124" width="540" height="630"/></clipPath><g clip-path="url(#window)">');
for (const p of h.front.profile.parts.slice(1)) {
  out.push(`<polygon points="${p.ring.map(([x,z]) => X(x)+','+Z(z)).join(' ')}" fill="none" stroke="${ink}" stroke-width="1.7"/>`);
}
out.push('</g>');
const offsets = [[-53,-44],[62,-47],[87,-17],[-73,-3],[-59,51],[76,43]];
const side = [[-45,-34],[-54,35],[-50,29],[25,-47],[52,-35],[58,-26]];
for (const [i,height] of six.entries()) {
  const matches = west.filter(p => p[3] === 0 && p[2] === height);
  if (matches.length !== 1) throw Error('Expected one control point at '+height);
  const [[x,z,y]] = matches;
  console.log(i+1,x,z,y,roofAt(kit,x,z).toFixed(3));
  for (const [a,b,[dx,dy]] of [[X(x),Z(z),offsets[i]],[U(z),Y(y),side[i]]]) {
    line(a,b,a+dx,b+dy,accent,1.9);
    dot(a,b,6.5,'white');
    dot(a,b,4.6,accent);
    dot(a+dx,b+dy,14,accent);
    label(a+dx,b+dy+6,i+1,17,'middle','white',true);
  }
}
for (const [i,[x,s]] of [[48,'Южный скат'],[236,'Северный скат'],[455,'Верхние крыши'],[680,'Прочие отражения'],[955,'Шесть исходных точек']].entries()) {
  dot(x,815,6,colors[i] ?? accent);
  label(x+15,821,s);
}
out.push('</svg>');
const output = name => fileURLToPath(new URL(name,import.meta.url));
await sharp(Buffer.from(out.join(''))).png().toFile(output('court.png'));

const frames = [
  {centre:[-302,-98],n:[-1,-.28],level:37.5,tilt:.63,span:14.5},
  {centre:[-302,-98],n:[-1,-1.45],level:37.5,tilt:.79,span:13},
  {centre:[-297,-98],n:[1,.34],level:32.55,tilt:.34,span:25.8}
];
const layers = [];
for (const [i,frame] of frames.entries()) {
  layers.push({input:await view(h,frame,420),left:i*428,top:0});
}
await sharp({create:{width:1276,height:420,channels:3,background:'#f9faf7'}})
  .composite(layers).png().toFile(output('court-views.png'));

// Separate study of the two steps immediately west of 5704. Keep the
// trial subdivision out of the town and the published comparison above.
const westPlot = originalWest(town);
const northPlot = town.houses.find(o => o.seed === 1664146889);
const [a,b,c,d,e,f] = westPlot.outline;
const t=[-306.23,-97.95], q=[-303.995,-97.95], r=[-302.998256,-97.95];
const s=[-306.06,-94.726667], u=[-303.854,-94.971778];
const measured = (ring,edges,A,B,C) => {
  const values = ring.map(([x,z]) => A*(x+302)+B*(z+98)+C);
  return {ring,edges,eaves:Math.min(...values),ridge:Math.max(...values),planes:[[A,B,values[0]]]};
};
const study = structuredClone(westPlot);
study.lidar.parts = [
  {ring:[a,b,c,s,t,q,r,e,f],edges:[0,1,2,-1,-1,-1,3,4,5],eaves:33.7,ridge:35.8},
  measured([s,u,q,t],[2,-1,-1,-1],-.0676,-.3221,34.0229),
  measured([u,d,r,q],[2,3,-1,-1],.0412,-.2824,33.3669)
];
const focus = pts.filter(([x,z]) => x > -306.2 && inside(westPlot.outline,x,z));
const framesWest = [];
for (const [i,plot] of [westPlot,study].entries()) {
  const group = new MeshKit();
  buildHouse(group,plot,2026,0);
  for (const south of [true,false]) {
    const err = focus.filter(([,z]) => (z > -97.95) === south)
      .map(([x,z,y]) => Math.abs(roofAt(group,x,z)-y)).sort((a,b) => a-b);
    console.log('4716',i,south ? 'south' : 'north',err.length,err[err.length>>1].toFixed(3),
      'over 1 m',err.filter(d => d > 1).length);
  }
  for (const other of [northPlot,h]) buildHouse(group,other,2026,0);
  const frame = {centre:[-302.85,-98],n:[-1,-.38],tilt:1.28,level:37.5,span:10};
  const input = await viewGeometry(group.finish(),frame,490);
  framesWest.push({input,top:60,left:i*500});
}
const titles = '<svg width="990" height="60" xmlns="http://www.w3.org/2000/svg"><g font-family="Arial" font-size="21" fill="#1c3640"><text x="16" y="38">Сцена · №4716 и №5704</text><text x="516" y="38">Проба двух уступов · вне сцены</text></g></svg>';
framesWest.push({input:Buffer.from(titles),top:0,left:0});
await sharp({create:{width:990,height:550,channels:3,background:'#f9faf7'}})
  .composite(framesWest).png().toFile(output('court-west.png'));
