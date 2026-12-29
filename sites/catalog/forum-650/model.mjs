// Forum study in local metres. x grows southwards, z to the west. See README for the limits of each layer.
import * as T from 'three'
import { MeshKit, v3 } from '../../../src/world3d/landmarks/meshKit.ts'
import { facade, turned } from '../../../src/world3d/landmarks/parts.ts'
import { ROMAN, forumLand, crate } from '../../../lib/town/monuments/roman.ts'

const land = (x,z) => forumLand(x,z)[0]
const up = v3(0,1,0)
const colors = {
  stone:'#e3cfa9', stoneOld:'#c4b598', rough:'#af9a79', concrete:'#a5987d', plaster:'#d2c2a5',
  white:'#f6edda', ochre:'#c2804e', dark:'#423b34', timber:'#73482c', door:'#61391e',
  earth:'#ab8e6e', soil:'#967452', red:'#a34f31', roof:'#bd6946', tile:'#b15938',
  paving:'#e7d6b7', water:'#4daba6', ripple:'#d0ece2', brick:'#b86643', bronze:'#637363',
  turf:'#8e915d', grass:'#8b8b47', stalk:'#adaa69', cut:'#a28664', core:'#feeacf',
  oldWall:'#c8b692', fill:'#887562', gravel:'#9c8b6a', chalk:'#d8cfb3', shard:'#bd5d37'
}
const random = seed => () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296)
function texture(kind) {
  const rand = random(9841), tile = kind==='tile', joint = kind==='wall' || tile || kind==='slab'
  const c = document.createElement('canvas'), n = c.width = c.height = 512
  const ctx = c.getContext('2d')
  const grey = v => 'rgb('+[v,v,v].join(',')+')'
  ctx.fillStyle = grey(joint ? tile ? 159 : 178 : 241)
  ctx.fillRect(0,0,n,n)
  if (joint) {
    const rows = tile ? 16 : kind==='slab' ? 8 : 13, cols = tile ? 26 : 7
    for (let j=0;j<rows;j++) {
      const row = [0]
      for(let i=1;i<cols;i++) row.push(i + (rand()-.5)*(tile ? .04 : .56))
      row.push(cols)
      for(let i=0;i<cols;i++) for (const pass of [-1,0,1]) {
        const x=(row[i]+(j%2 && !tile?.5:0))*n/cols+n*pass,y=j*n/rows,w=(row[i+1]-row[i])*n/cols,h=n/rows
        const base=222+rand()*30
        ctx.fillStyle=grey(base);ctx.fillRect(x+.8,y+1,w-1.6,h-2)
        ctx.fillStyle=grey(250);ctx.fillRect(x+1,y+1,tile?2:w-2,tile?h-2:1.2)
        if(tile){ctx.fillStyle=grey(184);ctx.fillRect(x+w-4,y+1,3,h-2)}
      }
    }
  }
  for(let i=0;i<780;i++){
    const x=rand()*n,y=rand()*n,r=rand()**3*29+1
    ctx.fillStyle=rand()<.52?'rgba(75,65,41,.038)':'rgba(255,255,255,.09)'
    for(const a of [x,x<n/2?x+n:x-n]) for(const b of [y,y<n/2?y+n:y-n]){
      ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fill()
    }
  }
  const pixels=ctx.getImageData(0,0,n,n)
  for(let i=0;i<pixels.data.length;i+=4) {
    const dv=(rand()-.5)*(joint?20:25)
    for(let k=0;k<3;k++)pixels.data[i+k]+=dv
  }
  ctx.putImageData(pixels,0,0)
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
  return map
}
function roman(state) {
  const kit=new MeshKit()
  ROMAN.romanForum(kit,{kind:'romanForum',size:[62.2,34.5,16.6],look:{state}},land,0,100)
  return kit.finish()
}
// Split out whole faces of the spring and the lane. The original upper storeys are never used as evidence in 650.
function split(whole) {
  const parts=[new MeshKit(),new MeshKit()]
  for(const [key,g] of whole){
    const p=g.attributes.position
    for(let i=0;i<p.count;i+=3){
      const x=p.getX(i)
      const part = x< -31.2 && [0,1,2].every(k=>p.getX(i+k)<=-31.29 && p.getZ(i+k)<-5.9) ? 1 :
        [0,1,2].every(k=>p.getX(i+k)>-10.1 && p.getX(i+k)<-6.4 && p.getY(i+k)<-9.9 && p.getZ(i+k)>=0) ?
           2 : 0
      if(part===2)continue
      const kit=parts[part]
      kit.material=key
      const vertex=k=>v3().fromBufferAttribute(p,i+k)
      kit.tri(vertex(0),vertex(1),vertex(2),v3().fromBufferAttribute(g.attributes.normal,i))
    }
  }
  return parts.map(k=>k.finish())
}
function ground() {
  const k=new MeshKit(), step=.5, bottom=-15.25
  const V=(x,z)=>v3(x,land(x,z)-.014,z), B=(x,z)=>v3(x,bottom,z)
  function side(a,b){k.material='cut'; k.quad(V(...a),V(...b),B(...b),B(...a))}
  for(let x=-42;x<42;x+=step) {
    side([x,14],[x+step,14]);side([x+step,-41],[x,-41])
    for(let z=-41;z<14;z+=step){
      if(x>=-31.5 && x<31.5 && z>=-35 && z<1)continue
      if(x>=-9.5 && x< -7 && z>=2.5 && z<5)continue
      k.material='earth'
      k.quad(V(x,z),V(x,z+step),V(x+step,z+step),V(x+step,z),up)
    }
  }
  for(let z=-41;z<14;z+=step){side([-42,z],[-42,z+step]);side([42,z+step],[42,z])}
  return k.finish()
}
function paving(k,late) {
  // A cut-away at the original sunken portico keeps the rims, the court and the narrow drop readable.
  const floor=(x,X,z,Z,y)=>{
    k.material='paving'
    crate(k,x,X,-1.59,y,z,Z)
  }
  floor(-31.1,31.1,-34.5,-4.85,0);floor(-31.1,-23.5,-4.85,0,0);floor(23.2,31.1,-4.85,0,0)
  floor(-23.5,23.2,-4.85,0,-1.3)
  k.material='stoneOld';crate(k,-23.5,23.2,-1.3,0,-.08,0)
  if(!late)return
  const r=random(720)
  for(let j=0;j<26;j++){
    const x=-29+57*r(),z=-32+24*r()
    if(x<-23)continue
    for(let i=0;i<12;i++){
      k.material=i%3?'earth':'gravel'
      const a=x+r()*3-1.5,b=z+r()*2-1
      crate(k,a,a+.4+r()*1.25,0,.005+r()*.02,b,b+.34+r()*.55)
    }
  }
}
function weeds(k,x,y,z,h,r) {
  for(let i=0;i<11;i++){
    const a=6.28*r(), dx=Math.cos(a)*h, dz=Math.sin(a)*h, w=.065
    k.material=i%3?'grass':'stalk'
    k.tri(v3(x-w*dz,y,z+w*dx),v3(x+w*dz,y,z-w*dx),v3(x+dx*.6,y+h*(.25+r()),z+dz*.6),up)
  }
}
function piece(k,x,y,z,size,r,key) {
  const phi=r()*6.28, apex=v3(x,y+size*(key==='shard'?.2:.7),z)
  k.material=key
  const p=i=>v3(x+size*Math.cos(phi+i*Math.PI*.4),y-.003,z+size*.7*Math.sin(phi+i*Math.PI*.4))
  for(let i=0;i<5;i++) k.tri(p(i),apex,p(i+1),up)
}
function fountain(){
  // Silva I, pp.100–101. Floor datum inferred. The wall above the extrados is a graphic closure.
  const k=new MeshKit(), x=-8.3, front=4.76, back=2.76, floor=-13.4
  const f=facade(k,x,front,0,1)
  const arch={u:0,half:.96,y0:floor,spring:floor+2.65-.96,rise:.96}
  k.material='oldWall'
  f.wall(-1.59,1.71,-14,-10.16,[arch],24,{depth:2,reveal:'stoneOld'})
  crate(k,x-1.59,x+1.71,-14,-10.16,1.4,front,'lrt')
  const g=facade(k,x,back,0,1)
  g.wall(-1.01,1.01,floor,-10.7,[{u:0,half:.3,y0:floor+.51,spring:floor+1.66,rise:.3}],14,{depth:1.04,back:'dark'})
  k.material='stone'
  g.block(-.27,.27,floor+.37,floor+.51,0,.24)
  // Suggest a jointed arch without implying a surveyed pattern of voussoirs.
  k.material='rough'
  f.surround(arch,.26,.032,24)
  for(let i=0;i<16;i++){
    const a=i*Math.PI/16+.006,b=(i+1)*Math.PI/16-.006
    const V=(d,t)=>v3(x+d*Math.cos(t),arch.spring+d*Math.sin(t),front+.044)
    k.material=i%5===1?'chalk':i%3===0?'stoneOld':'stone'
    k.quad(V(.961,a),V(1.217,a),V(1.217,b),V(.961,b))
  }
  for(const s of [-1,1])for(let i=0;i<5;i++){
    k.material=i%2?'stoneOld':'stone'
    f.block(s*1.09-.127,s*1.09+.127,floor+.338*i+.004,floor+.338*(i+1)-.004,.032,.044)
  }
  k.material='brick'
  crate(k,x-1,x+1,floor-.2,floor,back,front)
  crate(k,x-1,x+1,-14,-12.47,front,front+.23)
  k.material='stoneOld'
  crate(k,x-1.11,x+1.11,-12.54,-12.36,front,front+.25)
  const water=new MeshKit()
  water.material='water'
  crate(water,x-1,x+1,floor+.35,floor+.42,back,front,'t')
  for(let i=0;i<5;i++){
    const z=back+.31+i*.107
    water.material='ripple'
    crate(water,x-.19-.04*i,x+.19+.025*i,floor+.42,floor+.424,z,z+.012,'t')
  }
  return [k.finish(),water.finish()]
}
function springFill() {
  const k=new MeshKit(),r=random(804)
  // Contact with paving is outside the lip. Profiles and exposed materials are illustrative.
  const height=(x,z)=>{
    const d=x+8.3+.11*Math.sin(5*z), l=Math.max(0,z-4.57)
    const rough=.031*Math.sin(x*11+z*2.7)+.042*Math.cos(x*7-z*6)+.012*Math.sin(24*x+z*19)
    return Math.max(-12.59,-11.55-.069*(z-2)-.29*l-.084*l*l-.28*d*d-.72*Math.max(0,Math.abs(d)-.86)+rough)
  }
  const row=(i,b)=>{
    const z=2.74+.054*b, x=-8.3+(i/32-1)*1.99
    // The part outside the opening stays concealed in the jambs until it reaches the facade.
    return v3(x,height(x,z),z)
  }
  k.material='fill'
  for(let j=0;j<82;j++)for(let i=0;i<64;i++){
    const x=-8.3+i/32*1.99-1.99
    if(j<37&&Math.abs(x+8.3)>1.38)continue
    k.quad(row(i,j),row(i,j+1),row(i+1,j+1),row(i+1,j),up)
  }
  for(let i=0;i<175;i++){
    const x=-8.3+(r()-.5)*1.78,z=3.65+2.6*r()
    piece(k,x,Math.max(-12.514,height(x,z))-.014,z,.028+.068*r(),r,i%9===0?'shard':i%3?'gravel':'chalk')
  }
  for(let i=0;i<108;i++){
    const x=-8.3+7*(r()-.5), z=4.9+3.1*r(),y=land(x,z)-.014
    if(z<6.2&&Math.abs(x+8.3)<1.12)continue
    piece(k,x,y,z,.02+.12*r()**3,r,i%6?'gravel':'shard')
    if(i%5===0)weeds(k,x,y,z,.095+r()*.21,r)
  }
  return k.finish()
}
// An intentionally switchable hypothesis of partial survival, with no assigned use.
function upper650() {
  const k=new MeshKit(),r=random(650)
  paving(k,true)
  const wall=(x,X,z,Z,h,y=0,key='oldWall')=>{k.material=key;crate(k,x,X,y,h,z,Z)}
  const axis=i=>-22.6+i*4.11
  // One group of arches on the Roman axes. Other bays shown at different heights.
  const face=facade(k,0,0,0,1)
  const holes=[0,1,2].map(i=>({u:axis(i)+2.055,half:1.47,y0:0,spring:3.63,rise:1.47}))
  k.material='oldWall'
  face.wall(axis(0)-.66,axis(3)+.66,0,5.92,holes,12,{depth:.85,reveal:'stoneOld'})
  facade(k,0,-.85,0,-1).wall(-axis(3)-.66,-axis(0)+.66,0,5.92,holes.map(h=>({...h,u:-h.u})).reverse(),12)
  k.material='stone'
  for(const h of holes)face.surround(h,.32,.085,12)
  wall(axis(0)-.7,axis(3)+.7,-.94,.09,6.14,5.91,'stoneOld')
  for(let i=0;i<12;i++){
    const x=axis(i),h=[5.7,5.7,5.7,5.7,2.4,1.42,.59,.32,.78,1.3,1.88,3.55][i]
    wall(x-.61,x+.61,-.85,0,i<4?0:h,-1.3)
    wall(x-.46,x+.46,0,.49,Math.min(1.07,h),0,'stoneOld')
    if(h>1.17){
      k.material='stone'
      turned(k,x,0,[[.37,1.07],[.37,1.17],[.29,1.22],[.26,h],[.001,h]],14)
      if(i<4)wall(x-.41,x+.41,-.09,.46,5.87,5.57,'stone')
    }
  }
  // Fragmentary enclosing walls, two return walls on the inherited plan.
  for(let i=0;i<17;i++){
    const z=-34.5+i*2
    wall(30.25,31.1,z,z+2,1.1+3.8*(.5+.5*Math.cos(i*.64))+.53*r())
    wall(-31.1,-30.25,z,z+2,3.6+1.23*r())
    if(i>=2&&i<=13&&i!==8&&i!==9){
      wall(-14.97,-14.35,z,z+2,.45+r()*1.7)
      if(i<5||i>9)wall(23.2,23.98,z,z+2,1.4+r()*2)
    }
  }
  for(let i=0;i<20;i++){
    if(i===9||i===10)continue
    const x=-31.1+3.11*i
    wall(x,x+3.11,-34.5,-33.65,1.4+3.65*Math.abs(i-9.5)/9.5+r()*.87)
  }
  wall(-31.1,-23.26,-.86,0,4.7);wall(23.25,31.1,-.86,0,3.14)
  // Hypothetical lean-to on the north side. The load spans ~6.6 m.
  for(let j=0;j<=7;j++){
    const z=-32.7+j*3.86
    wall(-23.84,-23.28,z-.24,z+.24,3.4,0,'timber')
    wall(-31.1,-30.25,z-1,z+1,4.92)
  }
  wall(-31.1,-30.25,-33.7,-5.22,4.92)
  wall(-23.85,-23.24,-33.75,-5.21,3.53,3.25,'timber')
  const roof=(x,y,X,Y,z,Z)=>{
    k.material='roof'
    k.quad(v3(x,y,z),v3(x,y,Z),v3(X,Y,Z),v3(X,Y,z),up)
    k.material='timber'
    for(const a of [z,Z])k.quad(v3(x,y-.19,a),v3(x,y,a),v3(X,Y,a),v3(X,Y-.19,a))
    wall(X-.12,X,z,Z,Y,Y-.18,'timber')
    for(let a=z+.18;a<Z;a+=1.02)k.quad(v3(x,y-.27,a),v3(x,y,a),v3(X,Y,a),v3(X,Y-.27,a))
  }
  roof(-30.8,5.07,-22.94,3.47,-33.74,-4.94)
  for(const z of [-5.4,-29.1]) for(let i=3;i<11;i++){
    if((i===6||i===8)&&z===-5.4)continue
    const h=(z===-29.1?[1.6,4.8,5.4,1.9,.38,.32,3.3,1.2]:[4.2,2.1,1.5,.4,.7,1.2,2.7,3.9])[i-3]
    k.material='stone'
    turned(k,axis(i),z,[[.42,0],[.42,.15],[.34,.21],[.29,.29],[.25,h],[.001,h]],16)
  }
  for(let i=0;i<460;i++){
    const x=-29+59*r(),z=-33+27.4*r()
    if(Math.abs(x)<12 && z>-25 && z<-10)continue
    if(i%4===0)weeds(k,x,.013,z,.22+.38*r(),r)
    else piece(k,x,.015,z,.08+.31*r()**3,r,i%5?'stoneOld':'shard')
    if(i%13===0)wall(x,x+.56+r()*.44,z,z+.43,.25+r()*.26,.01,'stone')
  }
  return k.finish()
}
export function buildModel(scene) {
  const maps={},materials=new Map()
  function material(key) {
    if(materials.has(key))return materials.get(key)
    const type=['oldWall','plaster','rough'].includes(key)?'wall':key==='paving'?'slab':key==='roof'?'tile':'dust'
    const map=maps[type]??=texture(type)
    const mat=new T.MeshStandardMaterial({color:colors[key]??'#d0ba92',map,side:T.DoubleSide,
      roughness:key==='water'?.24:.95,metalness:key==='water'?.14:0})
    materials.set(key,mat)
    return mat
  }
  function layer(group) {
    const obj=new T.Group()
    for(const [key,g] of group) {
      const {normal:n,position:p}=g.attributes, uv=[]
      for(let i=0;i<p.count;i++){
        const a=Math.abs(n.getX(i)), b=Math.abs(n.getY(i)), c=Math.abs(n.getZ(i))
        const x=p.getX(i), y=p.getY(i), z=p.getZ(i)
        const s=key==='roof'?5:key==='stone'?2:6
        if(b>a&&b>c)uv.push(x/s,-z/s)
        else uv.push((a>c?z:x)/s,y/s)
      }
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      const mesh=new T.Mesh(g,material(key))
      mesh.castShadow=key!=='water'
      mesh.receiveShadow=true
      obj.add(mesh)
    }
    scene.add(obj)
    return obj
  }
  const [whole,shared]=split(roman())
  const [spring,water]=fountain()
  layer(spring)
  layer(ground())
  layer(roman('platform'))
  layer(shared)
  const base=new MeshKit()
  paving(base,false)
  const bare=layer(base.finish()), early=layer(whole), late=layer(upper650()), basin=layer(water), fill=layer(springFill())
  return (year,show)=>{
    bare.visible=!show
    early.visible=year===100&&show
    late.visible=year===650&&show
    basin.visible=year===100
    fill.visible=year===650
  }
}
