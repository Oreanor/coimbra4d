import '../../../../scripts/town/turn.mjs'
import {NORTH_UP,NORTH_FLIGHTS,gardenLevel} from '../../../../lib/town/monuments/gardenPlan.ts'
import {GARDEN} from '../../../../lib/town/monuments/botanicGarden.ts'
import {MeshKit} from '../../../../src/world3d/landmarks/meshKit.ts'
import {Solids} from '../../../../lib/town/solids.ts'
import {toLngLat} from '../../../../lib/town/coordinates.ts'
import {drawnGround,groundOf} from '../../../../scripts/town/ground.mjs'
import {Ray,Vector3} from 'three'
import fs from 'node:fs'
const all=JSON.parse(fs.readFileSync('data/monuments.json')).filter(m=>m.site==='botanic-garden'),m=all.find(m=>m.id==='botanic-parterres'),[dx,dz]=NORTH_UP
for(const year of [1873,1934,1960,2026]){
const land=drawnGround(await groundOf((year===1960?'tmp/y1960/land4/y1960':year===2026?'public/today':'public/y'+year)+'/dem/14',2600))
const solids=new Solids({year,houses:[],walls:[],monuments:all.filter(m=>m.from<=year&&(!m.to||m.to>year)&&m.floor!=null)})
const k=new MeshKit(),a=m.turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
GARDEN[m.kind](k,m,()=>-5,0,year)
const faces=[]
for(const [mat,g] of k.finish()){
const p=g.getAttribute('position'),v=i=>new Vector3(m.at[0]-c*p.getX(i)+s*p.getZ(i),m.floor+p.getY(i),m.at[1]-s*p.getX(i)-c*p.getZ(i))
for(let i=0;i<p.count;i+=3){let vs=[v(i),v(i+1),v(i+2)]; if(vs.some(v=>v.x>378&&v.x<398&&v.z>263&&v.z<300))faces.push(vs)}
}
for(const {foot,half,low,high,run,steps} of NORTH_FLIGHTS){
let n=0,buried=0,blocked=0,wrong=0,jump=0,maxLand=-100,worst=0
for(let u of [0,half-.02,-half+.02])for(let dir of [1,-1]){
let prev=null
for(let i=0;i<=steps*6+2;i++){
const t=dir===1?(i-.5)*run/(steps*6):run-(i-.5)*run/(steps*6),x=foot[0]+dx*t-dz*u,z=foot[1]+dz*t+dx*u
const h=gardenLevel(x,z,year),expected=low+Math.min(steps,Math.max(0,Math.ceil(t*steps/run)))*(high-low)/steps
if(h==null||Math.abs(h-expected)>.0001)wrong++
const ground=land(x,z);maxLand=Math.max(maxLand,ground-h);if(ground>h+.02)buried++
let at=toLngLat(x,z)
if(solids.blocked(at,h+1.7,land)||solids.verticalStop(at,(prev??h)+1.7,h+1.7,land)!==h+1.7)blocked++
jump=Math.max(jump,Math.abs((prev??h)-h));prev=h
const ray=new Ray(new Vector3(x,high+3,z),new Vector3(0,-1,0)),q=new Vector3()
let seen=-100
for(const [a,b,c] of faces)if(ray.intersectTriangle(a,b,c,true,q))seen=Math.max(seen,q.y)
if(Math.abs(seen-h)>.02&&worst<.02)console.log('mismatch',x,z,h,seen)
worst=Math.max(worst,Math.abs(seen-h));n++
}}
console.log({year,steps,n,wrong,blocked,buried,maxLand,jump,worst}); if(wrong||blocked||buried||worst>.02||jump>.23)process.exitCode=1
}
}
