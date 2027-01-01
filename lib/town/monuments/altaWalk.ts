import { COURT_COLUMNS, PORTICO_LEVEL } from './forumPlan.ts';
import * as ARTES from './artesPlan.ts';
import * as JERONIMO from './jeronimoPlan.ts';
import { COURT, LOGGIA_BACKED, LOGGIA_BAYS, LOGGIA_MID, LOGGIA_X, loggiaShut } from './palaceLevels.ts';
import type { Monument } from '../city.ts';
import { altaCourts, aroundCourts, pedreiraCourt, reception } from './altaCourts.ts';

type Box = readonly [number, number, number, number];
type Opening = { box: Box; ceiling: number; level: number; inside?: number };
type Plan = {
  courts: Opening[];
  galleries: Opening[];
  entrances: Opening[];
  piers: Box[];
};
const grow = ([l, t, r, b]: Box, d: number): Box => [l - d, t - d, r + d, b + d];
const basic = new Set(['sao-paulo', 'sao-boaventura', 'sao-paulo-eremita', 'jesuits-refectory']);
const bishops = new Set(['bishops-palace-1592', 'bishops-palace', 'bishops-palace-1945']);

/** At pedestrian height. Local axes and levels are the same as in the builders.
 * A gallery has a ceiling. It is not a hole all the way up to the sky.
 * Inner door reveals at modelled portals are inferred, not measurements. */
/** The portico of the Via Latina along its gallery, and how far its landings reach to either side. */
export const VIA_LATINA = { cx: 1.75, reach: 9.5 };
export function altaWalk(m: Monument, year: number): Plan | undefined {
  const { id, size: [w, depth] } = m;
  const courts: Opening[] = [], galleries: Opening[] = [], entrances: Opening[] = [], piers: Box[] = [];
  const court = (box: Box, level: number) => courts.push({ box, level, ceiling: Infinity });
  const door = (box: Box, ceiling: number, level: number, inside?: number) => entrances.push({ box, ceiling, level, inside });
  function walk(box: Box, width: number, level: number, ceiling: number, step: number, offset: number, radius: number) {
    for (const strip of aroundCourts(grow(box, width), [{ box, level }])) galleries.push({ box: strip, level, ceiling });
    const [l,t,r,b] = box;
    // The lines of supports run on the inside edge of the covered walk.
    for (const side of [0,1]) {
      const along = side ? b - t : r - l;
      const n = step ? Math.max(1, Math.round(along / step)) : 6;
      for (const sign of [-1,1]) for (let k = 0; k <= n; k++) {
        const x = side ? sign < 0 ? l - offset : r + offset : l + along * k / n;
        const z = side ? t + along * k / n : sign < 0 ? t - offset : b + offset;
        piers.push([x-radius,z-radius,x+radius,z+radius]);
      }
    }
  }
  function sill([l,t,r,b]: Box, thick: number) {
    piers.push([l,t-thick,r,t],[l,b,r,b+thick],[l-thick,t,l,b],[r,t,r+thick,b]);
  }
  if (id === 'via-latina') {
    // modernUniversity draws in palace coordinates, origin (3,-94).
    // Only the upper walk has a soffit. The outer stairs are uncovered.
    galleries.push({box:[-29,-6.5,29,-3.2],level:3.6,ceiling:7.2});
    const {cx,reach}=VIA_LATINA;
    court([cx-3,-2.3,cx+3,-.2],1.7);
    piers.push([cx-6.1,-3.2,cx+6.1,-2.3]);
    const span=(sign:number,a:number,b:number,t:number,z:number):Box =>
      [cx+(sign<0?-b:a),t,cx+(sign<0?-a:b),z];
    for (const sign of [-1,1]) {
      for(let j=0;j<11;j++)court(span(sign,3+j*3.6/11,3+(j+1)*3.6/11,-2.3,-.2),1.7+1.9*(j+1)/11);
      court(span(sign,6.6,reach,-2.3,-.2),3.6);
      court(span(sign,6.1,reach,-3.2,-2.3),3.6);
      piers.push(span(sign,3,reach,-.38,-.1),span(sign,reach-.15,reach,-3.15,-.2),
        span(sign,5.5,6.1,-6.5,-5.95),span(sign,5.5,6.1,-3.65,-2.3));
    }
    for (const x of [-27.4,26]) {
      for(let i=0;i<=20;i++)court([x-1.4,-3.2,x+1.4,-2.9+i*.3375],3.6-i*.18);
      for (const sign of [-1,1]) piers.push([x+sign*1.5-.11,-3.2,x+sign*1.5+.11,3.6]);
    }
    for (const [a,b] of [[-29,-28.5],[-26.3,cx-reach],[cx+reach,24.9],[27.1,29]])piers.push([a,-3.5,b,-3.16]);
  } else if (id === 'forum-yard') {
    // The cardo gate, open yard, three shallow rises to each shop portico
    // and the four existing steps up to the forum are separate surfaces.
    court([-20.8,-26.9,20.8,0],0);
    galleries.push({box:[-1.5,-27.5,1.5,-26.9],level:0,ceiling:3.1});
    for (const sign of [-1,1]) {
      const strip = (a:number,b:number): Box => [sign<0?-b:a,-26.9,sign<0?-a:b,-3.3];
      court(strip(20.8,21.1),.8/3);
      court(strip(21.1,21.4),1.6/3);
      galleries.push({box:strip(21.4,24.6),level:.8,ceiling:3.25});
      for(let j=0;j<9;j++) {
        const x=sign*21.75,z=-3.65-j*2.82;
        piers.push([x-.24,z-.24,x+.24,z+.24]);
      }
    }
    for (let i=0;i<4;i++) court([-1.7,-1.3-.35*i,1.7,i ? -.95-.35*i : 0], .8-.2*i);
  } else if (id === 'forum' || id === 'forum-late') {
    const late = id === 'forum-late';
    const center: Box = [-10.3,-24.1,14.36,-10.4];
    court(center,late?0:-.2);
    for(const box of aroundCourts([-14.35,-29.1,18.87,-4.85],[{box:center,level:0}])) court(box,0);
    const cover = (box: Box, level=0) => {
      if(late) court(box,level);
      else galleries.push({box,level,ceiling:5.7});
    };
    cover([-23.5,-33.65,23.2,-29.1]);
    cover([18.87,-29.1,23.2,-4.85]);
    cover([-23.5,-4.85,23.2,-.94],PORTICO_LEVEL);
    if(late) for(let i=0;i<6;i++) court([-1.48,-35.7-.41*i,1.48,i ? -35.7-.41*(i-1) : -34.5],-.2*i);
    cover(late ? [-3.11,-34.5,3.11,-33.65] : [-1.02,-34.5,1.02,-33.65]);
    for(const {x,z,height} of COURT_COLUMNS) if(!late || height)
      piers.push([x-.43,z-.43,x+.43,z+.43]);
    if(late) for(let i=0;i<4;i++) court([-1.5,-4.85+i*.3,1.5,-4.85+(i+1)*.3],PORTICO_LEVEL*i/4);
    if(!late) {
      for(const z of [-10.4,-15,-19.6,-24.1]) piers.push([18.44,z-.43,19.3,z+.43]);
      for(const [x,X,n] of [[-23.4,-15,5],[-1.5,1.5,4],[15.1,18,5],[19.6,22.7,5]]) {
        for(let i=0;i<n;i++) court([x,-4.85+i*.3,X,-4.85+(i+1)*.3],PORTICO_LEVEL*i/n);
      }
    }
  } else if (id === 'artes' || id === 'artes-1911') {
    const box = altaCourts(id)![0].box;
    const early = id === 'artes';
    court(box, .04);
    if (early) {
      for (const strip of aroundCourts(grow(box, 4.1), [{ box, level: .14 }])) galleries.push({ box: strip, level: .14, ceiling: 4.55 });
      const [l, t, r, b] = box, q = .36, cx = (l + r) / 2, cz = (t + b) / 2;
      for (const u of ARTES.oldColumns((r - l) / 2, true)) for (const z of [t - .25, b + .25]) piers.push([cx + u - q, z - q, cx + u + q, z + q]);
      for (const u of ARTES.oldColumns((b - t) / 2, false)) if (Math.abs(u) < (b - t) / 2) for (const x of [l - .25, r + .25]) piers.push([x - q, cz + u - q, x + q, cz + u + q]);
      // the landing and the slopes before the grammar school's door
      if (year >= 1836) piers.push([-35.2, 0, -16, 2.3]);
    }
    else {
      for (const strip of aroundCourts(grow(box, ARTES.WALK), [{ box, level: .08 }])) galleries.push({ box: strip, level: .08, ceiling: 5 });
      piers.push(...ARTES.supports(year));
    }
    door([-1.22,-12.78,1.22,.43], 3.26, .35, early ? .14 : .08);
  } else if (id === 'se-nova-cloister') {
    court(reception, .045);
    const gallery = year >= 1777 && year < 2026;
    if (gallery) walk(reception, 2.8, .125, 5.28, 0, .24, .52);
    door([-1.18, gallery ? -12 : -14.8, 1.18, .38], 3.5, .42, gallery ? .125 : .045);
  } else if (id === 'sao-jeronimo' || id === 'sao-jeronimo-1720') {
    court(JERONIMO.COURT, .04);
    for (const strip of [...aroundCourts(JERONIMO.WALK, [{ box: JERONIMO.COURT, level: .04 }]), JERONIMO.LINK])
      galleries.push({ box: strip, level: .04, ceiling: strip === JERONIMO.LINK ? JERONIMO.DOOR_TOP : 4.35 });
    piers.push(...JERONIMO.supports());
    // The front door opens into a hall between the great stair and the walk.
    door(JERONIMO.DOOR, JERONIMO.DOOR_TOP, .2);
  } else if (id === 'sao-joao-cloister') {
    const box = altaCourts(id)![0].box;
    court(box, .03);
    walk(box, 2.52, .1, 3.3, 1.18, .18, .19);
    sill(box, .36);
  } else if (m.kind === 'seVelhaCloister') {
    const box: Box = [-9.35,-25.45,10.75,-5.35];
    court(box, .04);
    walk(box, 5.35, .12, 5.3, 4.02, .38, .4);
    sill(grow(box,.8),.25);
    // On the west the inner walk reaches the plane of the exterior
    // wall. It is not a street entrance in the cathedral builder.
    piers.push([-16.7,-.4,16.7,0]);
    if (year >= 1900) piers.push([-1.2,-17.3,2.6,-13.5]);
  } else if (id==='pedreira'){
    court(pedreiraCourt,.04);
    walk(pedreiraCourt,2.2,.04,3.2,2.35,.15,.23);
  } else if (basic.has(id)) {
    // The court of the college builder in modernChurches.
    const d = Number(m.look?.deep ?? Math.max(4.5, Math.min(17, Math.min(w, depth) * .24)));
    const gallery = m.look?.cloister !== 'plain', width = gallery ? Math.min(3.8, d * .55) : 0;
    const box: Box = [-w/2+d, -depth+d, w/2-d, -d];
    court(box, .04);
    if (gallery) {
      walk(box, width, .04, 4.1, 3.9, .23, .6);
      const z=(box[1]+box[3])/2;
      piers.push([-1.6,z-1.6,1.6,z+1.6]);
    }
    door([-1.16,-d+width-.17,1.16,.33], 3.1, .3, .04);
  } else if (id === 'bishops-palace-old') {
    // The thin north lip of the bounding rectangle spans the entrance
    // yard in the other frame. The actual wall stops at the return.
    court([-12,-36.1,25.1,-.3],.05);
    court([-12,-36.22,-10.36,-36.1],.05);
    court([10.75,-36.22,25.1,-36.1],.05);
  } else if (id==='bishops-yard') {
    // forumHill.bishopsYard, facing east. u=-(z+26.65), v=x-43.9.
    court([-5.1,-20.8,4.45,-6.5],.05);
    court([-5.1,-6.5,.45,-.5],.05);
    for(let i=0;i<10;i++)court([.45,-6.5+ .47*i,4.45,-6.5+.47*(i+1)],.05-.16*i);
    court([.45,-1.8,4.45,.1],-1.568);
    piers.push([-5.1,-.45,.55,.3],[.43,-6.5,.47,-.5],[4.7,-20.8,5.4,-1.6]);
  } else if (id==='bishops-gate' && m.look?.back==='door') {
    galleries.push({box:[-1.02,-depth,1.02,0],level:.02,ceiling:2.6});
  } else if (bishops.has(id)) {
    // Two offset gates at x = 30.45 and 28.2 in the forum frame.
    court([-8.6,-39.65,15.4,-10.5], COURT + .01);
    // Fourth side is the separate loggia, not another occupied range.
    court([-4.1,-44.4,20.3,-39.6], -Infinity);
    // The portal is set back 4.2 m from the max extent of the flanking range.
    court([-14.9,-4.2,-1.4,0], -Infinity);
    door([-9.47,-6.32,-6.83,-4.01], 3.39, .04);
    door([-7.22,-10.68,-4.58,-9.6], COURT + 2.9, COURT + .01);
    // (the passage climbs to the court; its steps are a guess)
    for (let i = 0; i < 7; i++) door([-9.47,-6.32-3.28*(i+1)/7,-4.58,-6.32-3.28*i/7], COURT + 2.9, .04+(COURT-.03)*(i+1)/7);
    // The two stairs of the court and the small house at the foot of the southern one; the basin of the fountain (palaceCourt.ts).
    if (id !== 'bishops-palace-1592') piers.push([13.3,-19.4,15.4,-10.5],[-8.6,-39.65,-5.45,-28.35]);
    if (year >= 1913) piers.push([.95,-27.45,3.65,-24.75]);
  } else if (id === 'bishops-loggia') {
    // drawn in the forum's frame; open to the court between its columns, railed towards the slope
    const shut = loggiaShut(year), [x0, x1] = LOGGIA_X.map((x) => x - LOGGIA_MID), bay = (x1 - x0) / LOGGIA_BAYS, from = x0 + shut * bay;
    galleries.push({box:[from+.05,-4.8,x1-.1,-.4],level:COURT+.01,ceiling:5.3});
    piers.push([x0,-4.8,x0+LOGGIA_BACKED*bay,-4.4]);
    if (shut) piers.push([x0,-4.8,from,0]);
    for (let i = LOGGIA_BACKED; i <= LOGGIA_BAYS; i++) piers.push([x0+i*bay-.25,-4.8,x0+i*bay+.25,-4.38]);
    piers.push([-12.3,-.4,12.3,0]);
  } else return;
  return { courts, galleries, entrances, piers };
}

// Additional courses below the sampled centre of a sloping entrance.
export const APRON_COURSES = 5;
export const collegeApron=(_id:string)=>APRON_COURSES;
