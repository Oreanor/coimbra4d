import { turned, type Facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground } from './city.ts';

// A street observation applies to just the named edges of a single volume.
// Row symbols, left to right: window, door, glazed shop, garage, vent,
// opening under a gallery, shutter, arched window/door, high light, blank.
// Equal slots keep the axes aligned. A balcony spans a fraction of the wall.
type Row = {
  bays: string;
  repeat?: number;
  weight?: number;
  wall?: string;
  rail?: 'iron' | 'white' | 'stone' | 'solid' | 'bow' | 'glass';
  spans?: [number, number][];
  band?: string;
  canopy?: string;
  folded?: boolean;
  // Only for the street access row. The same symbols on balconies stay level.
  atGrade?: boolean;
  steps?: number[]; // bay indices with a short flight on the street
};
export type StreetWall = {
  edges: number[];
  wall: string;
  rows?: Row[];
  frame?: string;
  trim?: string;
  fence?: string;
  bars?: boolean;
  passage?: [number,number];
  arcade?: number;
  pattern?: 'navarro' | 'arnado' | 'gallery' | 'tower' | 'screen' | 'paired' | 'louvres' | 'ribbon' | 'portico' | 'consoles' | 'stair' | 'pero' | 'market' | 'service' | 'pergola' | 'villa' | 'terrace' | 'campus' | 'transom' | 'school' | 'shutters' | 'grille' | 'court' | 'ramp' | 'shops' | 'shade';
};
export type StreetVolume = { volume: number; walls: StreetWall[] };

// Share the actual layout with the street inspector and the door finder.
export function streetOpenings(pattern: StreetWall['pattern'], bays: string, left: number, step: number, y: number, h: number) {
  const holes = [];
  for (let j=0;j<bays.length;j++) {
    const c = bays[j];
    if (c==='-') continue;
    const u = left+step*(j+.5);
    const wide = 'sgvph'.includes(c), door = 'dsgp'.includes(c);
    const half = Math.min(step*(wide ? .45 : .32), wide ? 6 : pattern==='navarro' ? 1.31 : 1.18);
    const y0 = y+h*(door ? .035 : c==='a' ? .08 : c==='v' ? .61 : c==='h' ? .37 : pattern==='school' ? .21 : .285);
    const rise = 'aA'.includes(c) ? Math.min(half,h*.27) : 0;
    const spring = y+h*(c==='h' ? .7 : .83)-rise;
    holes.push({ u, half:pattern==='school' && c==='w' ? step*.18 : half, y0, spring, rise, c });
  }
  return holes;
}


// A horizontal sill at the uphill jamb, with a short apron that follows
// the actual terrain at its outer edge. Share the cuts with doorways().
export function streetRows(f: Facade, spec: StreetWall, left: number, width: number,
  foot: number, base: number, top: number, ground?: Ground) {
  const rows = (spec.rows ?? []).flatMap(row=>Array<Row>(row.repeat ?? 1).fill(row));
  const unit = (top-base)/(rows.reduce((s,r)=>s+(r.weight ?? 1),0) || 1);
  let y=base;
  return rows.map((row,i)=>{
    const h=(row.weight ?? 1)*unit, end=y+h, step=width/row.bays.length;
    const holes=streetOpenings(spec.pattern,row.bays,left,step,y,h);
    if (ground && row.atGrade) for (const o of holes) {
      if (!'dsgp'.includes(o.c)) continue;
      const levels=[];
      for (const k of [-1,0,1]) for (const d of [-.18,.16,.5]) {
        const p=f.at(o.u+k*o.half,0,d);
        levels.push(ground(p.x,p.z));
      }
      const stairs=row.steps?.includes(Math.floor((o.u-left)/step));
      const sill=Math.max(foot+.02,...levels)+(stairs ? .43 : .075);
      const clearance=o.c==='g'||o.c==='p' ? 2.08 : 2;
      // Never cut a hole into the occupied floor above.
      if (sill+clearance>end-.18 && i<rows.length-1) continue;
      o.y0=sill;
      o.spring=Math.max(sill+clearance,Math.min(o.spring,sill+3.25));
    }
    const result={row,h,end,step,holes,y};
    y=end;
    return result;
  });
}

function apron(f: Facade, a: number, b: number, y: number, ground: Ground, drive: boolean, stairs?: boolean) {
  const {kit}=f, up=f.out.clone().set(0,1,0);
  if(stairs) {
    const p=f.at((a+b)/2,0,.98), low=ground(p.x,p.z);
    const n=Math.max(2,Math.ceil((y-low)/.18));
    kit.material='stone';
    f.block(a,b,low-.55,y,-.18,.12);
    const u=(a+b)/2, half=Math.min(.92,(b-a)/2+.12);
    for(let i=0;i<n;i++) f.block(u-half,u+half,low-.55,y-(y-low)*i/n,.12+.29*i,.41+.29*i);
    return;
  }
  const n=Math.max(2,Math.ceil((b-a)/.45));
  const run=drive ? 1.24 : .69;
  kit.material=drive ? 'concrete' : 'stone';
  const lip=(k:number)=>{
    const p=f.at(a+(b-a)*k/n,0,run);
    return p.setY(ground(p.x,p.z)+.025);
  };
  for(let k=0;k<n;k++){
    const x=a+(b-a)*k/n, z=a+(b-a)*(k+1)/n;
    const l=lip(k),r=lip(k+1);
    kit.quad(f.at(x,y,.12),f.at(z,y,.12),r,l,up);
    kit.quad(l,r,r.clone().setY(r.y-.15),l.clone().setY(l.y-.15),f.out);
  }
  for(const [x,k] of [[a,0],[b,n]]) {
    const p=lip(k), bottom=Math.min(p.y,y)-.62;
    const normal=up.clone().set(f.out.z,0,-f.out.x).multiplyScalar(k ? 1 : -1);
    kit.quad(f.at(x,bottom,.12),f.at(x,y,.12),p,p.clone().setY(bottom),normal);
  }
  f.block(a,b,y-.62,y,-.18,.12);
}

export function streetWall(f: Facade, spec: StreetWall, left: number, width: number,
  foot: number, base: number, top: number, detail: Detail, ground?: Ground) {
  const { kit } = f, right = left + width;
  const { pattern, wall, frame = 'ironWhite', trim = 'limeAsh' } = spec;
  const block = (m: string, a: number, b: number, lo: number, hi: number, d: number, back = 0) => {
    kit.material = m;
    if (detail && d < .14) f.panel(a,b,lo,hi,d);
    else f.block(a,b,lo,hi,back,d);
  };
  const strip = (m: string, a: number, b: number, lo: number, hi: number, d: number) => {
    kit.material = m;
    f.panel(a,b,lo,hi,d);
  };
  const line = (m: string, a: number, b: number, lo: number, hi: number, n: number, r: number, d: number) => {
    for (let i=0;i<=n;i++) {
      const x = a+(b-a)*i/n;
      strip(m,x-r,x+r,lo,hi,d);
    }
  };
  if (spec.passage) {
    const [a,b]=spec.passage;
    block(wall,left,a,foot,top,0,-.18);
    block(wall,b,right,foot,top,0,-.18);
    block(wall,a,b,top-1.42,top,0,-.18);
    return;
  }
  if (pattern==='service' && detail!==2) {
    // Paired ventilation grilles in red tile fields, with the duct
    // descending over the fourth bay in the HUC service court.
    const step=width/6;
    strip(wall,left,right,foot,top,0);
    for(let j=0;j<6;j++) {
      const u=left+step*(j+.5), a=u-1.08,b=u+1.08;
      const p=f.at(u,0,.16), y=(ground?.(p.x,p.z) ?? base)+.1;
      block('brickRed',a,b,j===3 ? y : y+.67,top-.46,.04);
      for(const t of j===3 ? [top-1.19] : [y+.91,top-1.19]) {
        strip('iron',a,b,t,t+.65,.054);
        for(let k=0;k<8;k++) strip('lead',a,b,t+.08*k,t+.08*k+.036,.076);
      }
      if(j===3) {
        const sill=streetRows(f,spec,left,width,foot,base,top,ground)[0].holes[j].y0;
        if(ground) apron(f,a,b,sill,ground,false);
        block('wine',a,b,sill,sill+2.06,.08);
        strip('iron',u-.027,u+.027,sill,sill+2.06,.09);
        block('lead',a-.23,u-.18,sill+2.09,top+.34,.41);
      }
    }
    return;
  }
  if (pattern==='portico') {
    block(wall,left,right,top-.24,top,.06,-.12);
    if(width>4) {
      const count=Math.ceil(width/5);
      for (let j=0;j<count;j++) {
        const x=left+width*(j+.5)/count;
        const p=f.at(x,0,-.55);
        kit.material='limeAsh';
        turned(kit,p.x,p.z,[[.25,foot],[.25,top]],detail ? 6 : 12);
      }
    }
    return;
  }
  if (pattern==='pero' && detail!==2) {
    const split=left+width*.48;
    for (const [a,b,count] of [[left,split,2],[split,right,3]]) {
      const step=(top-base)/3;
      for (let i=0;i<3;i++) {
        const y=base+i*step;
        const slots=i>=count ? [] : [{
          u:(a+b)*.5,half:(b-a)*.44,y0:y+step*.42,spring:y+step*(count===2 ? .69 : .495),rise:0
        }];
        kit.material=wall;
        f.wall(a,b,y,y+step,slots,6,{depth:.15,reveal:trim});
        for(const slot of slots) {
          kit.material='glass';
          f.fill(slot,-.15,6);
          line('iron',slot.u-slot.half,slot.u+slot.half,slot.y0,slot.spring,6,.037,-.09);
        }
      }
    }
    return;
  }
  if (pattern==='navarro') {
    // The middle door is uphill from the pavement on the river bank.
    const x=left+width/2;
    for(let i=0;i<5;i++) block('stone',x-1.6,x+1.6,foot,base+.14-i*.185,.34+.27*i);
  }
  const rows = streetRows(f,spec,left,width,foot,base,top,ground);
  if (!rows.length || detail===2 || top-base<.6) {
    strip(wall,left,right,foot,top,0);
    if (detail===2) return;
  } else {
    // Let an uphill entry extend down through the blank plinth below it.
    const low=rows.map(({row,y,holes})=>row.atGrade ? Math.min(y,...holes.map(o=>o.y0-.015)) : y);
    if (foot < low[0]) strip(wall,left,right,foot,low[0],0);
    rows.forEach(({row,h,end,step,holes,y},i)=>{
      const bays=row.bays, stone=row.wall ?? wall;
      const baseLine=low[i], cap=low[i+1] ?? end;
      const cuts=holes.filter(o=>o.spring<=cap);
      kit.material = stone;
      if (pattern==='paired') {
        kit.material='blue';
        f.wall(left,left+step*2,baseLine,cap,cuts.slice(0,2),8,{depth:.18,reveal:trim});
        kit.material=stone;
        f.wall(left+step*2,right,baseLine,cap,cuts.slice(2),8,{depth:.18,reveal:trim});
      } else f.wall(left,right,baseLine,cap,cuts,detail ? 6 : 14,{depth:.18,reveal:trim});
      if (pattern==='ribbon' && holes.length) {
        let x=left;
        for (const o of holes) {
          strip('brick',x,o.u-o.half,o.y0,o.spring,.014);
          x=o.u+o.half;
        }
        strip('brick',x,right,y+h*.285,y+h*.83,.014);
      }
      if (pattern==='louvres') for(let j=0;j<5;j++)
        block('iron',left,right,y+h*(.33+j*.09),y+h*(.33+j*.09)+.09,.19);
      for (const o of holes) {
        const {u,half,y0,spring,rise,c}=o, a=u-half,b=u+half;
        const metal = c==='g' || c==='v', shade=c==='r';
        const entry=row.atGrade && ground && 'dsgp'.includes(c);
        if (entry) apron(f,a,b,y0,ground!,c==='g'||c==='p',row.steps?.includes(Math.floor((u-left)/step)));
        if (spring>cap-.17 && entry) {
          // A portal in front of a shallow terrace, clear of the slab.
          for(const x of [a-.14,b]) block(stone,x,x+.14,foot,spring,.45);
          block(stone,a-.14,b+.14,spring,spring+.2,.45,-.18);
          strip(c==='p' ? 'dark' : frame,a,b,y0,spring,.08);
          if(!detail && metal) for(let k=y0+.16;k<spring;k+=.16) strip('limeSmoke',a,b,k-.018,k,.09);
          continue;
        }
        kit.material = c==='p' ? 'dark' : shade ? trim : metal ? frame : pattern==='navarro' ? 'glassClear' : 'glass';
        f.fill(o,-.18,detail ? 6 : 14);
        if(pattern==='shutters') {
          strip('limeGrey',a,b,y0+(spring-y0)*.43,spring,-.075);
          line('ironWhite',a,b,y0,spring,4,.038,-.095);
          if(!detail) for(let t=spring-.08;t>y0+(spring-y0)*.43;t-=.085)
            strip('limeSmoke',a,b,t,t+.015,-.05);
        }
        if (c==='p') continue;
        if(pattern==='paired' && c==='g') {
          strip('slate',a,b,y0,spring,-.12);
          if(!detail) line('lead',a,b,y0,spring,Math.ceil(half*16),.017,-.093);
          if(u>left+width*.8) {
            strip('glass',u-half*.55,u+half*.55,spring-.97,spring,-.075);
            line('lead',u-half*.55,u+half*.55,spring-.97,spring,6,.026,-.05);
          }
          continue;
        }
        if (metal || shade) {
          if (spec.bars && c==='v') {
            line('iron',a,b,y0,spring,Math.ceil(half*2/(detail ? .48 : .15)),.023,.033);
            for (const k of [y0,spring]) strip('iron',a,b,k-.034,k+.034,.035);
            continue;
          }
          if (!detail) for(let k=y0+.11;k<spring;k+=c==='v' ? .105 : .18)
            strip(c==='v' ? 'iron' : 'limeSmoke',a,b,k-.022,k,-.14);
          continue;
        }
        if (!detail) {
          f.kit.material = frame;
          f.surround(o,.056,.046,14);
          line(frame,a,b,y0,spring,Math.max(2,Math.round(half*2/(pattern==='navarro' ? .62 : .95))),.033,-.1);
          if (pattern==='navarro' && !i && c==='d') {
            block('ironWhite',a,b,y0,y0+.62,.015,-.17);
            block('ironWhite',u-.05,u+.05,y0,spring,.02,-.16);
          }
          if(pattern==='school') {
            for(let k=1;k<=2;k++) {
              const t=y0+(spring-y0)*k/3;
              strip(frame,a,b,t,t+.045,-.06);
            }
          } else if (rise || h>3 || pattern==='transom') strip(frame,a,b,spring-(rise ? .06 : .46),spring-(rise ? 0 : .39),-.09);
          if (rise) { kit.material=trim; f.surround(o,.137,.025,14); }
          if (row.canopy) block(row.canopy,a-.12,b+.12,spring+.06,spring+.17,.52);
        }
        if (!entry && y0>y+.35) block(trim,a-.09,b+.09,y0-.09,y0,.16);
      }
      if (row.band) block(row.band,left,right,end-.19,end,.13);
      if (row.rail) {
        const rails = row.spans ?? holes.map(o=>[(o.u-left-o.half)/width,(o.u-left+o.half)/width]);
        for (const [from,to] of rails) {
          const a=left+width*from,b=left+width*to, out=pattern==='navarro' ? .24 : 1.08;
          const rail=row.rail, color=rail==='white' ? 'ironWhite' : rail==='stone' ? 'stone' : 'iron';
          const lo=y+.09,hi=lo+(rail==='stone' ? .67 : .92);
          if (row.folded) {
            // Alternating projections on the west and south sides at Portela.
            const depths = b-a>20 ? [.92,2.4,.84,2.4,.92] : [1,2.26,1];
            const slab = (level:number,flip:boolean,guard:boolean) => {
              const up=f.out.clone().set(0,1,0), down=up.clone().negate();
              const point=(k:number,t:number,back=false)=>f.at(a+(b-a)*k/(depths.length-1),t,
                back ? 0 : flip ? 3.25-depths[k] : depths[k]);
              for (let k=0;k<depths.length-1;k++) {
                const j=k+1;
                kit.material=trim;
                for(const [t,n] of [[level,up],[level-.18,down]] as const)
                  kit.quad(point(k,t,true),point(k,t),point(j,t),point(j,t,true),n);
                const face=(u:number,v:number)=>kit.quad(point(k,u),point(j,u),point(j,v),point(k,v),f.out);
                face(level-.18,level);
                if(guard) {
                  kit.material='hotelGlass';
                  face(level,hi);
                  kit.material='iron';
                  face(hi,hi+.033);
                }
              }
              for(const k of [0,depths.length-1]) {
                const normal=f.out.clone().set(f.out.z,0,-f.out.x).multiplyScalar(k ? 1 : -1);
                const side=(u:number,v:number)=>kit.quad(point(k,u,true),point(k,u),point(k,v),point(k,v,true),normal);
                kit.material=trim;
                side(level-.18,level);
                if(guard) {kit.material='hotelGlass';side(level,hi);}
              }
            };
            slab(lo,i%2===0,true);
            if (i===rows.length-1) slab(top,i%2!==0,false);
            continue;
          }
          if (rail==='bow') {
            const count=detail ? 5 : 14;
            for (let k=0;k<count;k++) {
              const pt=(j:number,t:number)=>f.at(a+(b-a)*j/count,t,.48+1.05*Math.sin(Math.PI*j/count));
              kit.material='glass';
              kit.quad(pt(k,lo-.18),pt(k+1,lo-.18),pt(k+1,hi),pt(k,hi),f.out);
              kit.material='concrete';
              kit.quad(f.at(a+(b-a)*k/count,lo,0),pt(k,lo),pt(k+1,lo),f.at(a+(b-a)*(k+1)/count,lo,0),f.out.clone().set(0,1,0));
            }
            continue;
          }
          block(trim,a,b,lo-.16,lo,out);
          if(pattern==='consoles') for(let j=0;j<4;j++) {
            const x=a+(b-a)*(j+.5)/4;
            block('limeOld',x-.115,x+.115,lo-.34,lo-.16,.72);
            block('limeOld',x-.1,x+.1,lo-.46,lo-.33,.45);
          }
          if (rail==='glass') {
            strip('hotelGlass',a,b,lo,hi,out-.06);
            block('iron',a,b,hi-.04,hi,out,out-.07);
          } else if (rail==='solid') {
            block(trim,a,b,lo,hi,out,out-.13);
            for (const x of [a,b-.1]) block(trim,x,x+.1,lo,hi,out);
          } else {
            const stone = rail==='stone';
            block(color,a,b,hi-.07,hi,out,out-.105);
            if (!detail || stone) {
              line(color,a+.035,b-.035,lo,hi,Math.max(1,Math.round((b-a)/(stone ? .36 : .17))),stone ? .074 : .018,out-.034);
              for (const x of [a,b-.035]) block(color,x,x+.035,hi-.05,hi,out);
              if (!stone) for (const y of [lo+.12,hi-.2]) strip(color,a,b,y,y+.03,out-.018);
            }
          }
        }
      }
      if (pattern==='navarro') {
        if (!i || i===3) block('stone',left+(i ? step : 0),right-(i ? step : 0),end-.21,end+.07,.42);
        if (i===1 || i===2) for(const j of [2,3])
          block('limeFaint',left+j*step-.4,left+j*step+.4,y,end,.14);
      }
    });
  }
  if(rows.some(({holes,end,row})=>row.atGrade && holes.some(o=>o.spring>end-.17))) {
    // Keep the edge trim behind the projecting garage portals.
    block(trim,left,right,top-.16,top,.045);
  } else block(trim,left,right,top-.16,top,.21);
  if(pattern==='grille') {
    const a=left+width*.24,b=right-width*.24;
    strip('iron',a,b,base+1.05,top-.28,.043);
    for(let t=base+1.09;t<top-.28;t+=detail ? .35 : .14)
      block('lead',a,b,t,t+.067,.148,.055);
  }
  if(pattern==='shutters') {
    strip('iron',left+width*.09,right,base+.43,base+1.18,.025);
    line('limeGrey',left+width*.09,right,base+.43,base+1.18,detail ? 30 : 190,.022,.047);
  }
  if(pattern==='school') {
    for(const {y,h} of rows) {
      strip('limeOld',left,right,y,y+h*.21,.014);
      strip('limeOld',left,right,y+h*.83,y+h,.014);
    }
    block('limeAsh',left,right,top-.15,top+.03,.75);
  }
  if(pattern==='shade') {
    for (const [a,b] of [[left,left+width*.38],[right-width*.38,right]]) {
      for (let t=.1;t<1.6;t+=.16) block('iron',a,b,top+.08,top+.14,t+.07,t);
      for(const x of [a,b-.07])block('iron',x,x+.07,top,top+.1,1.66);
    }
  }
  if(pattern==='ramp') {
    const high=rows[0].holes[0].spring;
    block('limeOld',left,right,high+.15,high+1.39,.46,-.25);
    block('concrete',left+width*.27,left+width*.30,foot,high,.39);
  }
  if(pattern==='shops') {
    const start=rows[1].y;
    block('tile',left,right,top-.2,top+.01,1.44);
    for(let j=0;j<=7;j++){
      const u=left+width*j/7;
      block('brickPale',u-.13,u+.13,start,top-.17,1.34,1.01);
    }
    block('limeOld',left,right,start-.3,start,1.44);
  }
  if(pattern==='court') {
    const u=left+width*.52;
    for(const [a,b] of [[left,u-1.4],[u+1.4,right]]) {
      line('yellow',a,b,top,top+1,Math.ceil((b-a)/.19),.022,.025);
      block('yellow',a,b,top+.96,top+1.03,.06,-.06);
    }
    if(ground) {
      const p=f.at(u,0,3.8), y=ground(p.x,p.z), n=Math.max(1,Math.ceil((top-y)/.175));
      for(let j=0;j<n;j++){
        const t=top-(top-y)*j/n;
        block('concrete',u-1.4,u+1.4,foot,t,.32*(j+1),.32*j);
        for(const x of [u-1.32,u+1.32]) {
          block('yellow',x-.025,x+.025,t,t+.96,.32*j+.14,.32*j+.08);
          kit.material='yellow';
          kit.beam(f.at(x,t+.99,.32*j),f.at(x,t+.99-(top-y)/n,.32*(j+1)),.064,.064,f.out);
        }
      }
    }
  }
  if(pattern==='transom') {
    block('limeOld',left,right,top-.18,top,.77);
    block('iron',left,right,top-.23,top-.18,.76);
  }
  if(pattern==='terrace') {
    const n=Math.ceil(width/3.6);
    for(let i=0;i<=n;i++){
      const x=left+.13+(width-.26)*i/n;
      block('limeOld',x-.115,x+.115,top,top+.95,.075,-.21);
    }
    for(const t of [.22,.52,.82]) block('iron',left,right,top+t,top+t+.054,.04,-.05);
  }
  if(pattern==='paired' && !detail) {
    // The left balconies on Coelho da Rocha have a diamond lattice.
    for (const {row,y} of rows) if(row.rail) {
      kit.material='iron';
      const a=left+width*.01, b=left+width*.39;
      for(let x=a-.56;x<b;x+=.42) for (const sign of [-1,1]) {
        const point=(u:number)=>f.at(u,y+.54+sign*(u-x-.28),1.054);
        kit.beam(point(Math.max(x,a)),point(Math.min(x+.56,b)),.018,.018,f.out);
      }
    }
  }
  if(pattern==='villa') {
    const mid=left+width/2, step=(top-base)/3, u=width*.28;
    for(const k of [-1,1]) {
      block('marble',mid+k*u-.1,mid+k*u+.1,top-step*.73,top-step*.16,.11);
      if(!detail) for(let j=0;j<4;j++) {
        const x=mid+k*u*(1-j/4),z=top-step*.16+j*.135;
        block('limeFaint',Math.min(x,mid),Math.max(x,mid),z,z+.15,.085);
      }
    }
    block('stone',mid-u-.14,mid+u+.14,top-step*.74,top-step*.69,.21);
  }
  if(pattern==='pergola') {
    const level=top-(top-base)/3;
    block('marble',left+width*.48,right,level-.12,level+.78,1.14);
    block('doorGreen',left+width*.48,right,level+.78,level+.89,1.17,1.02);
    for(let j=0;j<6;j++){
      const x=left+width*(.49+j*.1);
      block('doorGreen',x-.05,x+.05,level+.89,level+1.02,1.28);
    }
  }
  if(spec.arcade) {
    const count=spec.arcade, d=1.36;
    block(trim,left,right,top-.42,top,d);
    if(pattern==='market') {
      block('doorGreen',left,left+width*.36,top-1.09,top-.42,.15);
      block('red',left+width*.36,right,top-1.09,top-.42,.15);
      block('limeOld',left,right,top+2.55,top+2.74,d);
      for(let j=0;j<count;j++){
        const x=left+(j+.5)*width/count;
        block('limeAsh',x-.066,x+.066,top,top+2.55,d-.2,d-.34);
      }
    }
    for(let j=0;j<count;j++){
      const x=left+(j+.5)*width/count;
      block(trim,x-.19,x+.19,foot,top-.41,d,d-.38);
    }
  }
  if (spec.fence) {
    block(spec.fence,left,right,top+.87,top+.93,.04,-.055);
    line(spec.fence,left,right,top,top+.9,Math.ceil(width/(detail ? 1.8 : .185)),.026,.018);
  }
  if (pattern==='navarro') {
    const w=width/5;
    for (const u of [left+w/2,right-w/2]) {
      for (const x of [u-w/2+.24,u+w/2-.24]) {
        block('limeFaint',x-.21,x+.21,base,top,.195);
        block('stone',x-.28,x+.28,top-.32,top,.28);
      }
      const a=u-w*.56,b=u+w*.56, cap=top+.96;
      kit.material='plaster';
      kit.tri(f.at(a,top-.04,.24),f.at(b,top-.04,.24),f.at(u,cap,.24),f.out);
      for(const x of [a,b]) {
        kit.material='stone';
        kit.quad(f.at(x,top-.07,.32),f.at(u,cap-.12,.32),f.at(u,cap+.1,.32),f.at(x,top+.14,.32),f.out);
        kit.quad(f.at(x,top+.14,.32),f.at(u,cap+.1,.32),f.at(u,cap+.1,-.54),f.at(x,top+.14,-.54),f.out.clone().set(0,1,0));
      }
    }
  }
  if (pattern==='arnado') {
    const n=Math.max(2,Math.round(width/1.49));
    line('iron',left,right,base,top,n,.076,.067);
    for(let i=1;i<10;i++) {
      const y=base+(top-base)*i/10;
      strip('iron',left,right,y-.75,y+.14,.046);
      if(!detail) strip('iron',left,right,y+.74,y+.81,.05);
    }
    if (width>15) block('limeFaint',left+width*.45,right-width*.45,base,top,.21);
    block('limeFaint',left-.45,right+.45,top-.76,top,.63);
  }
  if (pattern==='stair') {
    const levels=rows.length || 10, h=(top-base)/levels;
    const setback=rows.length ? 1.86 : 0;
    for(let i=0;i<levels;i++) {
      const y=base+i*h;
      block('concrete',left,right,y,y+.12,2.4+setback);
      if(setback) {
        block('ironWhite',left,right,y+.94,y+1,2.4+setback,2.33+setback);
        line('ironWhite',left,right,y+.12,y+1,detail ? 5 : 24,.024,2.37+setback);
      }
      if(detail) continue;
      for(let j=0;j<2;j++) {
        const d=.32+setback+j*1.12;
        for(let k=0;k<11;k++) {
          const a=left+(j ? 10-k : k)*width/11, s=y+(j*11+k)*h/22;
          block('limeSmoke',a,a+width/11,s,s+.09,d+1,d);
          strip('ironWhite',a,a+.04,s,s+.87,d+1);
        }
      }
    }
  }
  if (pattern==='gallery') {
    block('iron',left,right,base+3.45,base+4.79,.24);
    const n=Math.round(width/8);
    for (let j=1;j<n;j++) {
      const x=left+width*j/n;
      block('iron',x-.12,x+.12,base+3,top-.78,.28);
    }
  }
  if (pattern==='tower') {
    for(const k of [.29,.5,.71]) {
      const x=left+width*k;
      block('brick',x-.57,x+.57,base,top,.35);
    }
  }
  if (pattern==='screen') {
    const a=left+width*.31,b=left+width*.67,lo=base+(top-base)*.26;
    strip('glass',a,b,lo,top-.6,.19);
    line('iron',a,b,lo,top-.6,8,.046,.22);
    for(let y=lo;y<top-.6;y+=1) strip('iron',a,b,y,y+.07,.235);
  }
}
