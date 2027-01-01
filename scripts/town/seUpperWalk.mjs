// node --experimental-strip-types scripts/town/seUpperWalk.mjs repeat 100 650 ...
// Requires a running Coímbra dev server and local playwright-core.
import { chromium } from 'playwright-core';
import { browserPath } from '../browser.mjs';
import {toLngLat} from './ground.mjs'
import {seFlights,station} from '../../lib/town/monuments/seUpper.ts'
import fs from 'node:fs'
const root='output/se-upper/'+process.argv[2]+'/',high=true
fs.mkdirSync(root,{recursive:true})
function world(u,v){
 const a=265.7*Math.PI/180
 return [-116.2-Math.cos(a)*u+Math.sin(a)*v,65.8+Math.sin(-a)*u-Math.cos(a)*v]
}
function route(y){
 const r=[],go=(id,x,z,look=null,pitch=-12)=>r.push({id,at:[x,z],look,pitch})
 const clo=(id,u,v,look=null,pitch=-12)=>go(id,...world(u,v),look&&world(...look),pitch)
 const church=(u,v)=>[-132.9-.03141*u-.999507*v,35.4+.999507*u-.03141*v]
 const d=y<1939?-17.6:-30.8
 if(y===1873){
   go('lateral',...church(9,1.8),church(4,1.8))
   go('forecourt',...church(5,1.8),church(0,4))
 }else go('square',...church(0,16),church(0,0),5)
 go('porch',...church(0,4),church(0,-8))
 go('nave',...church(0,-5),church(0,d))
 go('crossing',...church(0,d),church(15,d))
 const choir=down=>{
   const points=[
     ['fork',12.1,-17.6],['west-flight',12.1,-14],['turn',12.1,-6.29],
     ['turn-steps',9.4,-6.29],['antechoro',6.78,-6.29],['east',6.78,-12],
     ['choir-door',6.78,-17.6],
     ...(y<1775?[['nine',9.8,-17.6],['head',12.3,-17.6],['upper',14.7,-17.6]]:[])
   ]
   if(down)points.reverse()
   for(const [i,[id,x,z]] of points.entries()){
     const next=points[i+1]
     if(id==='choir-door'&&!down)go('opposite',...church(7.86,z),church(5,z),-9)
     go(id+(down?'-out':'-in'),...church(x,z),next?church(next[1],next[2]):church(5,-17.6),down?-18:-4)
   }
 }
 const bell=()=>{
   const z=y<1500?-18.35:-15.9
   const tower=(x,z)=>[-121.28-.87036*x-.49242*z,88.28+.49242*x-.87036*z]
   const points=[],add=(id,p)=>points.push([id,p])
   add('door',world(12.55,z))
   add('jamb',world(16,z))
   add('foot',world(19.3,z))
   add('stone',world(19.3,-10))
   add('home',world(19.3,-4.1))
   add('hall',world(22.55,-4.1))
   add('room',world(22.55,-7.4))
   add('return',world(22.55,-4.1))
   add('link',world(25.4,-4.1))
   add('sill',world(25.4,-2.9))
   add('tower',tower(-4.8,-6.81))
   add('first',tower(-4.8,-10.44))
   for(let j=1;j<=2;j++){
     add('south'+j,tower(4.8,-10.44))
     add('side'+j,tower(4.8,-2.56))
     add('north'+j,tower(-4.8,-2.56))
     add('rise'+j,tower(-4.8,-10.44))
   }
   add('belfry',tower(0,-10.44))
   add('bells',tower(0,-4.55))
   for(const down of [false,true]){
     if(down)points.reverse()
     for(const [i,[id,p]] of points.entries()){
       go(id+(down?'-down':'-up'),...p,points[i+1]?.[1]??(down?world(12,-5):tower(0,0)),id==='bells'?24:down?-22:4)
     }
   }
 }
 go('lower',...church(16.24,d),church(20,d))
 const early=y<1500,old=y<1775,fs=seFlights(y),f=fs[0]
 if(y>=1939)clo('north',-12,-14.5,[-12,-2])
 clo('west-entry',-12,-1.7,[-12,-21])
 if(early){
   clo('north-walk',-11.35,-2.8)
   clo('north-east',-11.35,-25.5)
   clo('miguel-door',-13.55,-25.5,[-13.55,-19])
 }else if(old)choir(false)
 else if(y<1894){
   choir(false);choir(true)
   go('four',...church(16.24,d),church(20,d))
   clo('west-return-low',-12,-1.7)
   clo('west-door',-1,-1.64,[7,-1.64])
 }
 else clo('west-door',-1,-1.64,[7,-1.64])
 const climb=(f,down=false)=>{
   const n=f.count,l=station(f,n),dist=[-.78,station(f,10),station(f,n-9),l-.56,l+.85]
   if(down)dist.reverse()
   for(const [i,t] of dist.entries()){
     const pt=a=>[f.x+a*f.dx,f.z+a*f.dz]
     clo(f.name+(down?'-out':'-in')+i,...pt(t),pt(t+(down?-3:3)),down?-33:12)
   }
 }
 if(f)climb(f)
 if(early)clo('north-top',-12.65,-13.24,[-12.6,-4])
 else if(old)clo('north-top',-12.65,-1.72,[12,-1.72])
 else clo('south-west',13,-2.2,[13,-26])
 const corners=[[-12.6,-2.65],[12.85,-2.65],[12.85,-28.3],[-12.6,-28.3]]
 const lane=old?[[0,1],[1,2],[2,3],[3,0]]:[[1,2],[2,3],[3,0],[0,1]]
 // Keep clear of the stair wells, including the low parapets at the heads.
 for(const [a,b] of lane){
   let [u,v]=corners[a]
   if(early && a===0)u=-11.4
   if(early && a===3)u=-11.4
   if(old&&!early && (a===0||a===3))u=-12.55
   if(!old && (a===0||a===1))v=-3.6
   if(early && a===1)u=12.4
   clo('corner'+a,u,v,corners[b])
   const [U,V]=corners[b]
   const midX=u*U>0?u:(u+U)/2,midZ=Math.abs(v-V)<2?v:(v+V)/2
   const aim=y>=1907?[.7,-15.4]:u*U>0?[.7,-12.9]:[3.2,-15.4]
   if(old&&!early&&a===3)clo('chapter-east',-12.83,-23,[-12.83,-10])
   clo('wing'+a,midX,midZ,aim)
   if(old&&!early&&a===3){clo('chapter-west',-11.55,-7.3,[-11.55,-1.72]);clo('chapter-exit',-11.55,-5.7)}
   if(old&&a===1)bell()
   if(y===1660 && a===2){
     go('east-entry',-88,64.2,[-73,64.2])
     go('east-steps',-79,64.2,[-73,64.2])
     go('norte-south',-72.8,64.2,[-82,64.2])
     go('norte-lane',-73.28,59,[-74,52.7],0)
     go('norte-north',-73.78,52.7,[-82,52.7])
     go('north-entry',-79,52.7,[-89,52.7])
     go('back',-88,52.7,[-88,70])
     go('class',-88,64.2,[-88,74])
   }
   if(y<1907 && a===2)clo('window',3.2,-26.65,[3.2,-9],-20)
 }
 if(early){
   clo('north-return',-11.45,-2.9)
   clo('south-landing',14.94,-2.9,[14.94,-16])
   climb(fs[1],true)
   clo('poco',13,-18,[13,-25])
 }else if(old){
   clo('north-return',-12.55,-1.72)
   choir(true)
   go('church-return',...church(5,d),church(0,d))
 }else{
   clo('west-return',12.9,-3.6)
   clo('terrace-return',12.9,-1.64)
   climb(f,true)
 }
 return r
}
const browser=await chromium.launch({executablePath:browserPath(),headless:true,timeout:290000,args:['--disable-background-networking','--enable-webgl','--ignore-gpu-blocklist','--disable-sync']})
try{
const context=await browser.newContext({viewport:high?{width:864,height:540}:{width:660,height:415},locale:'ru-RU',reducedMotion:'reduce'})
for(const arg of process.argv.slice(3)){
 if(fs.existsSync('output/alta-walk/PAUSE'))break
 const [year,x,z]=arg.split(',').map(Number), label=arg.replaceAll(',','_'), prefix=root+label
 const p=await context.newPage()
 const log=(...s)=>{console.log(label,...s);fs.appendFileSync(root+'status.txt',label+' '+s.join(' ')+'\n')}
 p.on('pageerror',e=>log('ERROR',e.stack?.slice(0,300)??e.message))
 p.on('console',m=>{if(m.type()==='error')log('console',m.text().slice(-370))})
 p.on('response',r=>{if(r.status()>=400)log('HTTP',r.status(),r.url().slice(0,110))})
 let lock=false
 await p.routeWebSocket(/\/_next\/.*hmr/i,ws=>{let server=ws.connectToServer();server.onMessage(msg=>{if(!lock)ws.send(msg)})})
 const frames=n=>p.evaluate(n=>new Promise(r=>{let tick=()=>--n?requestAnimationFrame(tick):r();requestAnimationFrame(tick)}),n)
 let previous
 const shot=async n=>{
   // On a slow GPU two frames can still leave the previous view on screen.
   const take=()=>p.screenshot({path:prefix+'-'+n+'.jpg',quality:90,timeout:65000})
   let img=await take()
   if(previous?.equals(img)){await frames(5);img=await take()}
   previous=img
 }
 try{
 const path=route(year),at=toLngLat(path[0].at)
 await p.goto('http://localhost:3100/?year='+year+'&hour=13&level='+(high?'high':'low')+'&prefetch=0&maps=0&at='+at+'&height=1.7&tilt=-10&heading=92',{waitUntil:'domcontentloaded',timeout:280000})
 log('opened')
 const timer=setInterval(()=>p.evaluate(()=>[document.body.innerText.slice(-70),window.__coimbra?.map?.townError?.message]).then(x=>log('progress',x)).catch(()=>{}),45000)
 p.once('close',()=>clearInterval(timer))
 await p.waitForFunction(()=>{if(document.body.innerText.includes('удалось загрузить землю'))throw Error('ground load failed');return window.__coimbra?.map?.town&&window.__coimbra.eye.altitude!=null},null,{polling:700,timeout:1200000})
 const quality=await p.evaluate(()=>window.__coimbra.map.level)
 if(high&&quality!=='high')throw Error('wrong quality '+quality)
 lock=true;log('loaded',quality);await p.waitForFunction(()=>window.__coimbra.map.placeShare()>=1,null,{polling:500,timeout:1200000})
 await frames(3)

 const origin=toLngLat([0,0]),scale=40075016.7*Math.cos(origin[1]*Math.PI/180)/360
 await p.addStyleTag({content:'nav,header,footer,.cb-paper,.cb-sign,button,[role=status],nextjs-portal{visibility:hidden!important}'})
 await p.evaluate(({origin,scale})=>{
   const {eye,map}=window.__coimbra,rad=Math.PI/180,base=Math.asinh(Math.tan(origin[1]*rad)),rows=innerHeight
   const pos=()=>[(eye.at[0]-origin[0])*scale,(base-Math.asinh(Math.tan(eye.at[1]*rad)))*scale/rad]
   const floor=()=>map.floorAt(eye.at,eye.altitude)
   const record=()=>[...pos(),floor(),eye.altitude,eye.height,+map.blocked(eye.at,eye.altitude)].map(n=>+n.toFixed(4))
   window.track=[record()]
   window.walk=({at:[x,z],look,pitch})=>{
     let stuck=0
     for(let i=0;i<1300;i++){
       let [a,b]=pos(),d=Math.hypot(x-a,z-b)
       if(d<.055||stuck>8)break
       const was=eye.at,alt=eye.altitude
       eye.look(Math.atan2(x-a,b-z)/rad-eye.heading,-56-eye.tilt)
       eye.fly(.055,0,false,Math.min(.098,d/1.35))
       eye.hold(map,was,alt);eye.show(map,rows)
       const pt=record();window.track.push(pt)
       stuck=Math.hypot(pt[0]-a,pt[1]-b)<.001?stuck+1:0
     }
     eye.fly(0,0,false,.01)
     const [a,b]=pos()
     if(look)eye.look(Math.atan2(look[0]-a,b-look[1])/rad-eye.heading,pitch-eye.tilt)
     eye.show(map,rows)
     return {point:record(),gap:+Math.hypot(x-a,z-b).toFixed(3),step:window.track.length}
   }
 },{origin,scale})
 const stops=[]
 for(const [i,target] of path.entries()){
   const state=await p.evaluate(target=>window.walk(target),target)
   log(target.id,state.point.slice(0,4),state.gap)
   stops.push({...target,...state})
   if(target.look||state.gap>.08){await frames(3);await shot(i)}
   if(state.gap>.08)break
 }
 const track=await p.evaluate(()=>window.track)
 fs.writeFileSync(prefix+'.json',JSON.stringify({year,quality,stops,track,total:path.length}))
 log('complete',stops.length,path.length)
 }catch(e){log('FAIL',e.message.slice(0,270));await shot('fail').catch(()=>{})}
 finally{await p.close()}
}
}finally{await browser.close()}
