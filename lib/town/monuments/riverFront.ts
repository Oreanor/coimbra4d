import type { Builder } from '../build.ts';
import type { Monument } from '../city.ts';
import { deck, faceOf } from './estrela.ts';
import { hotelAvenida } from './hotelAvenida.ts';
import { bankHouse } from './bankHouse.ts';
import { longHouse2026 } from './longHouse2026.ts';
import { garage1934 } from './portagem1934.ts';
import { longHouse1960, turismo1960 } from './portagem1960.ts';
import { pinkDeck } from './portagemRoofs.ts';
import { balcony, front, ledge, pilaster, round, v3, window, type MeshKit, type Row, type Skin } from './modernParts.ts';

/**
 * What meets the eye at the Portagem and along the avenue from the bridge: the bank, the low pink house of the tourist office, the long pale yellow one beside it and Hotel Avenida
 * on the corner after that (hotelAvenida.ts). Their plans are today's outlines (OpenStreetMap). Floors, axes, doors, colours and heights to about half a metre by eye off the street in 2026,
 * the bank off a photograph of 1909-13 as well (sites/coimbra-timeline/images/portugal/c1909-1913-brandao-portagem-monument-and-bank-portugal-645.jpg). GUESSED: every side that is not seen from the street.
 * No names of firms, no advertising.
 */
type P = readonly [number, number];
const DOWN = v3(0, -1, 0);
/** Its outline in its own frame, which runs with the compass (turn 180). */
const planOf = (it: Monument): P[] => it.outline!.map(([x, z]) => [x - it.at[0], z - it.at[1]]);
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A hipped roof over four walls, `a` to `b` the front, left to right: eaves out by `over`, a ridge along the front. */
function hipped(kit: MeshKit, [a, b, c, d]: readonly P[], y: number, rise: number, over: number, matter: string) {
  const m: P = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4], out = (p: P): P => { const l = Math.hypot(p[0] - m[0], p[1] - m[1]); return mix(m, p, 1 + over * 1.3 / l); };
  const q = [a, b, c, d].map(out), left = mix(q[0], q[3], 0.5), right = mix(q[1], q[2], 0.5), long = Math.hypot(right[0] - left[0], right[1] - left[1]), deep = Math.min(0.48, Math.hypot(q[0][0] - q[3][0], q[0][1] - q[3][1]) / 2 / long), r0 = mix(left, right, deep), r1 = mix(right, left, deep);
  const at = (p: P, h: number) => v3(p[0], h, p[1]), side = (p: P, o: P) => v3(p[0] + o[0] - 2 * m[0], 4, p[1] + o[1] - 2 * m[1]);
  kit.material = matter;
  kit.quad(at(q[0], y), at(q[1], y), at(r1, y + rise), at(r0, y + rise), side(q[0], q[1])); kit.quad(at(q[2], y), at(q[3], y), at(r0, y + rise), at(r1, y + rise), side(q[2], q[3]));
  kit.tri(at(q[1], y), at(q[2], y), at(r1, y + rise), side(q[1], q[2])); kit.tri(at(q[3], y), at(q[0], y), at(r0, y + rise), side(q[3], q[0]));
  kit.material = 'stone'; kit.quad(at(q[0], y - 0.02), at(q[1], y - 0.02), at(q[2], y - 0.02), at(q[3], y - 0.02), DOWN);
}

/** bermudesBank: the Bank of Portugal's house, 1907-12 (bankHouse.ts). */
export const bermudesBank: Builder = bankHouse;

/** tourismHouse: the low pink corner at the foot of the Couraca: two floors under a flat roof, tall green glass below. */
export const tourismHouse: Builder = (kit, it, ground, detail, year) => {
  if (year===1960 && it.id==='portagem-tourism' && it.outline?.length===6) return turismo1960(kit,it,ground,detail,year);
  const stepped=year===2026 && it.id==='portagem-tourism' && it.turn===180 && it.floor===24.4 &&
    JSON.stringify(it.outline)==='[[-297.7,236.9],[-284,249.2],[-280.3,244.2],[-283.5,241.9],[-286.3,237.8],[-295.4,232.8]]';
  const ring = planOf(it), foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1, E = stepped?9.72:9.6, S = 4.7, skin: Skin = { wall: 'pink', trim: 'stone', roof: 'gravel' }, near = detail === 0;
  if (stepped) {
    const x=mix(ring[0],ring[1],3.1/Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]));
    const z=mix(ring[5],ring[4],.252);
    const low=[ring[0],x,z,ring[5]];
    for (const [i,p] of low.entries()) {
      if (i===1) continue;
      const {f,half}=faceOf(kit,p,low[(i+1)%low.length]);
      front(f,-half,half,foot,S,i===0?[{y:.35,t:3.7,w:1.25,frame:.2,back:'doorGreen',deep:true}]:
        i===3?[{y:.9,t:3.3,w:.6,frame:.2,back:'doorGreen'}]:[],skin,detail,{n:1,land:ground,cellar:false});
      if (near && i===0) {
        kit.material='glass';
        for (const v of [-.62,.62]) f.panel(v-.5,v+.5,.5,3.5,-.15);
      }
      if (detail<2) {
        kit.material='stoneOld';f.block(-half,half,foot,.5,0,.08);
        kit.material='pink';ledge(f,-half,half,S-.22,S,.14,detail);
      }
    }
    deck(kit,low,S,'gravel');
    ring[0]=x;ring[5]=z;
  }
  for (let i = 0; i < ring.length; i++) {
    const { f, half } = faceOf(kit, ring[i], ring[(i + 1) % ring.length]), main = i === 0, end = i === ring.length - 1;
    if (main) {
      // left to right: a tall pane, the door between two, a tall pane, then plain wall with narrow slits
      const Q = 12.4, cut = Q - half, glass: Row = { y: 0.35, t: 3.7, w: 1.25, frame: 0.2, back: 'doorGreen', deep: true };
      front(f, -half, cut, foot, E, [{...glass,only:k=>!stepped || k<3}, { y: S + 0.9, t: S + 3.4, w: 0.6, frame: 0.22, bars: [2, 3], deep: true, only: (k) => k !== (stepped?0:1) }], skin, detail, { n: 4, land: ground, cellar: false });
      front(f, cut, half, foot, E, [{ y: 2.4, t: 4.2, w: 0.25, frame: 0.1, back: 'doorGreen' }], skin, detail, { n: 1, land: ground, cellar: false });
      if (detail < 2) {
        const s = Q / 4, u = -half + (stepped?.5:1.5) * s; kit.material = 'stone'; f.panel(u - 1.35, u + 1.35, S + 0.1, S + 3.6, 0.04); kit.material = 'glass'; f.panel(u - 1.1, u + 1.1, S + 0.2, S + 3.4, 0.07); balcony(f, u, 1.6, S + 0.2, 'stone', 0.6);
        if (near) { kit.material = 'glass'; for (let k = 0; k < (stepped?3:4); k++) for (const v of [-0.62, 0.62]) f.panel(-half + (k + 0.5) * s + v - 0.5, -half + (k + 0.5) * s + v + 0.5, 0.5, 3.5, -0.15); }
      }
    } else front(f, -half, half, stepped && end ? S : foot, E, end ? [{ y: 0.9, t: 3.3, w: 0.6, frame: 0.2, back: 'doorGreen' }, { y: S + 0.9, t: S + 3.2, w: 1, frame: 0.2, bars: [2, 2], deep: true }] : [], skin, detail, { n: 1, land: ground, cellar: false });
    if (detail < 2) { kit.material = 'stoneOld'; f.block(-half, half, foot, 0.5, 0, 0.08); kit.material = skin.wall; ledge(f, -half, half, E - 0.35, E + 0.05, 0.3, detail); }
  }
  if (stepped) pinkDeck(kit,ring,E+.05,detail);
  else deck(kit, ring, E + 0.05, 'gravel');
};

/** navarroHouse: the long pale yellow house beside it: two floors, in threes a window, a wide one with a balcony, a window; tiles over a broad band. */
export const navarroHouse: Builder = (kit, it, ground, detail, year) => {
  if (year<1955 && it.id==='navarro-yellow-house' && it.outline?.length===4) return garage1934(kit,it,ground,detail,year);
  if (year===1960 && it.id==='navarro-yellow-house' && it.outline?.length===4) return longHouse1960(kit,it,ground,detail,year);
  if (year===2026 && it.id==='navarro-yellow-house' && it.turn===180 && it.floor===23.4 &&
    JSON.stringify(it.outline)==='[[-284,249.2],[-260.3,271.6],[-251.6,256.1],[-278,241.9]]') return longHouse2026(kit,it,ground,detail,year);
  const ring = planOf(it), foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1, E = 8.4, S = 4.3, skin: Skin = { wall: 'yellow', trim: 'limeTan', roof: 'tile' };
  for (let i = 0; i < 4; i++) {
    const { f, half } = faceOf(kit, ring[i], ring[(i + 1) % 4]), main = i === 0, n = main ? 9 : Math.max(1, Math.round(half * 2 / 4)), step = half * 2 / n;
    const NARROW: Row[] = [{ y: main ? 0.6 : 1.2, t: 3, w: 0.62, frame: 0.24, bars: [2, 4], deep: true }, window(S + 0.9, 1.9, 0.6, { frame: 0.24, bars: [2, 3], deep: true })], WIDE: Row[] = [{ y: 0.1, t: 3.1, w: 1.15, frame: 0.24, bars: [2, 1], deep: true }, { y: S + 0.35, t: S + 2.8, w: 1, frame: 0.24, bars: [4, 4], deep: true }];
    // (a wide one starts lower than its neighbours: each axis has a wall of its own)
    if (main && detail < 2) for (let k = 0; k < n; k++) front(f, -half + k * step, -half + (k + 1) * step, foot, E, k % 3 === 1 ? WIDE : NARROW, skin, detail, { n: 1, land: ground, cellar: false });
    else front(f, -half, half, foot, E, NARROW, skin, detail, { n, land: ground, cellar: false });
    if (detail === 2) continue;
    kit.material = skin.trim; f.block(-half, half, foot, 0.45, 0, 0.06); ledge(f, -half, half, E - 0.7, E, 0.4, detail);
    if (main) for (const k of [0, 1, 2, 3]) pilaster(f, -half + 0.35 + (half * 2 - 0.7) * k / 3, 0.35, foot, E - 0.7, 0.08, detail);
    if (main) for (const k of [1, 4, 7]) balcony(f, -half + (k + 0.5) * half * 2 / 9, 1.35, S + 0.35, 'stone', 0.6);
  }
  hipped(kit, ring, E, 3.2, 0.45, 'tile');
};

export const RIVER_FRONT_KINDS: Record<string, Builder> = { bermudesBank, tourismHouse, navarroHouse, roundWindowsHouse: hotelAvenida };
