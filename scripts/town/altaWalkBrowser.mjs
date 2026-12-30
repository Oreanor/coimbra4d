// node --experimental-strip-types scripts/town/altaWalkBrowser.mjs repeat 100 650 ...
// Requires a running Coímbra dev server and local playwright-core.
import { chromium } from 'playwright-core';
import { browserPath } from '../browser.mjs';
import {toLngLat} from './ground.mjs'
import {ruinApproach} from '../../lib/town/monuments/forumPlan.ts'
import {privatePlans} from '../../lib/town/altaPrivate.ts'
import {access as passages} from '../../lib/town/monuments/altaAccess.ts'
import {altaStations,beginWalk,coverage} from './altaWalk.mjs'
import fs from 'node:fs'
const full=process.argv[2].startsWith('allHigh')
const access=full||process.argv[2].startsWith('access')
const high=process.argv[2].includes('High')
const root=high?'output/alta-high/'+process.argv[2]+'/':(access?'output/alta-access/':'output/alta-walk/')+process.argv[2]+'/'
fs.mkdirSync(root,{recursive:true})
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
   if(full&&previous?.equals(img)){await frames(5);img=await take()}
   previous=img
 }
 try{
 const at=toLngLat([x??-150,z??21])
 await p.goto('http://localhost:3100/?year='+year+'&hour=13&level='+(high?'high':'low')+'&prefetch=0&maps=0&at='+at+'&height=1.7&tilt=-10&heading=92',{waitUntil:'domcontentloaded',timeout:280000})
 log('opened')
 const timer=setInterval(()=>p.evaluate(()=>[document.body.innerText.slice(-70),window.__coimbra?.map?.townError?.message]).then(x=>log('progress',x)).catch(()=>{}),45000)
 p.once('close',()=>clearInterval(timer))
 await p.waitForFunction(()=>{if(document.body.innerText.includes('удалось загрузить землю'))throw Error('ground load failed');return window.__coimbra?.map?.town&&window.__coimbra.eye.altitude!=null},null,{polling:700,timeout:1200000})
 const quality=await p.evaluate(()=>window.__coimbra.map.level)
 if(high&&quality!=='high')throw Error('wrong quality '+quality)
 lock=true;log('loaded',quality);await p.waitForFunction(()=>window.__coimbra.map.placeShare()>=1,null,{polling:500,timeout:1200000})
 await frames(3)
 const data=await p.evaluate(()=>{let {year,streets,monuments,houses,walls}=window.__coimbra.map.town.data;return {year,streets:streets.map(({id,width,kind,line})=>({id,width,kind,line})),monuments:monuments.filter(m=>Math.abs(m.at[0])<400&&Math.abs(m.at[1])<380),houses:houses.filter(h=>h.courts),walls:walls.filter(w=>w.line.some(([x,z])=>Math.abs(x)<350&&Math.abs(z)<330))}})
 if(data.year!==year)throw Error('wrong year '+data.year)
 fs.writeFileSync(prefix+'-scene.json',JSON.stringify(data))
 await p.addStyleTag({content:'nav,header,footer,.cb-paper,.cb-sign,button,[role=status],nextjs-portal{visibility:hidden!important}'})
 if(access&&year>=1660){
   const profile=await p.evaluate(({o,scale})=>{
     const {map}=window.__coimbra,r=Math.PI/180,base=Math.asinh(Math.tan(o[1]*r));
     return Array.from({length:100},(_,j)=>{
       const x=-101.5,z=234+j*.125,at=[o[0]+x/scale,Math.atan(Math.sinh(base-z*r/scale))/r];
       const h=map.floorAt(at,null);
       return [z,h,map.groundAt(at,null),map.topAt(at),map.blocked(at,h+1.7),map.town.streetFloor(x,z)]
     })
   },{o:toLngLat([0,0]),scale:40075016.7*Math.cos(toLngLat([0,0])[1]*Math.PI/180)/360})
   fs.writeFileSync(prefix+'-threshold.json',JSON.stringify(profile))
 }
 const stations=altaStations(data).filter(s=>full||!access||/^(sao-joao-cloister|se-velha-cloister|jesus-college|se-nova-sacristy|se-nova-cloister|pedreira|house-(1584936231|1833170678|215731754))\//.test(s.id))
 // Keep all original square targets, including those inside masonry.
 // Also follow the actual open side of the square outside the building.
 if(full&&year===1000){
   const m=data.monuments.find(m=>m.id==='forum-ruin')
   const a=m.turn*Math.PI/180
   for(const [j,{centre:v}] of ruinApproach.entries()){
     stations.push({kind:'passage',id:'forum-ruin/east'+j,x:m.at[0]+Math.sin(a)*v,z:m.at[1]-Math.cos(a)*v,r:.37})
   }
 }
 if(full&&year===1000)for(let k=0;k<=13;k++){
   stations.push({kind:'square',id:'largo-da-se-velha-900/edge',x:-125+2.5*k,z:18.9+.08*k,r:1.2})
 }
 if(full&&year===2026)stations.push({kind:'square',id:'largo-da-feira-dos-estudantes/edge',x:110.4,z:-26,r:1.2})
 if(access)for(const m of data.monuments){
   if(m.id.endsWith('-upper')||m.id==='se-velha-press')continue
   const a=m.turn*Math.PI/180,c=-Math.cos(a),s=Math.sin(a)
   for(const [j,{box:[l,t,r,b],axis}] of passages(m.id,year).entries()){
     if(axis==='cut')continue
     const u=(l+r)/2,v=(t+b)/2
     stations.push({kind:'passage',id:m.id+'/passage'+j,x:m.at[0]+c*u+s*v,z:m.at[1]-s*u+c*v,r:.65})
   }
 }
 if(access && year>=1660)stations.push({kind:'street',id:'pedreira/approach',x:-100,z:237.5,r:1})
 if(process.argv[2].startsWith('accessHighCheck')){
   const keep=stations.filter(s=>s.kind==='private'||(s.kind==='passage'&&!s.id.startsWith('pedreira/')&&!s.id.includes('cloister/passage')&&
     (!s.id.startsWith('jesus-college/')||year===1570)))
   stations.splice(0,stations.length,...keep)
   if(year<=1500)stations.push({kind:'passage',id:'bishop/apron',x:40.17,z:35.37,r:.46})
   if(year===1500)stations.push({kind:'passage',id:'bishop/edge',x:38.333,z:36.334,r:.4})
   for(const [j,[x,z]] of (year<1498?[[-140.16,31.83],[-138.17,38.67]]:year<1600?[[-144.91,31.93]]:year<1800?[[-145.1,32.2],[-142.2,34.4]]:year<1933?[[-136,43]]:[[-137.74,32.93],[-136.67,37.67]]).entries()){
     stations.push({kind:'passage',id:'se-velha/front'+j,x,z,r:.45})
   }
 }
 if(process.argv[2].startsWith('accessHighCourts')){
   const holes=stations.filter(s=>s.kind==='private')
   stations.splice(0,stations.length,...holes)
 }
 if(access&&high&&year===2026){
   for(const p of privatePlans){
     const positions=[[p.door,-1],[p.door,p.turn],[p.exit,p.turn],[p.exit,p.end+.82]]
     for(const [j,q] of positions.entries()){
       const [x,z]=p.point(...q)
       stations.push({kind:'passage',id:'house-'+p.seed+'/turn'+j,x,z,r:.42})
     }
   }
   stations.push({kind:'passage',id:'ilha/bank',x:-121.5,z:138.3,r:.6})
 }
 if(process.argv[2].startsWith('accessHighEnds')){
   stations.length=0
   // Include the flanks, not just a climb along the centre line.
   const ends=year===1185?[[-136.5,40.1],[-136.4,39.6],[-138.17,38.67],[-134,35.4]]:
     year<1498?[[-139,30.4],[-139,31.1],[-140.16,31.83],[-134,35.4],[-115.47,43.97]]:
     year<1600?[[-144.91,31.93],[-143,33],[-134,35.4]]:
     year<1800?[[-145,26.63],[-145,27.1],[-145.53,32.17],[-145,33],[-142.2,34.4],[-134,35.4]]:
     [[-134.83,30.24],[-135,30.85],[-136.5,31.5],[-136.6,32],[-137.74,32.93],[-134,35.4],[-136.67,37.67]]
   for(const [j,[x,z]] of ends.entries()){
     stations.push({kind:'passage',id:'se-velha/ends'+j,x,z,r:.32})
   }
 }
 if(process.argv[2].startsWith('bankHigh')){
   stations.length=0
   const line=data.streets.find(s=>s.id==='couraca-water-path').line
   for(let j=1;j<(process.argv[2].includes("Full")?line.length:6);j++){
     const [a,b]=line[j-1],[x,z]=line[j],n=Math.ceil(Math.hypot(x-a,z-b))
     for(let k=0;k<n;k++)stations.push({kind:'street',id:'couraca-water-path/'+j,x:a+(x-a)*k/n,z:b+(z-b)*k/n,r:.7})
   }
 }
 const Y=await p.evaluate(()=>{const {map,eye}=window.__coimbra;return [map.town.data.year,eye.at,eye.height,map.topAt(eye.at),map.floorAt(eye.at,null),Object.keys(map.solids??{})]});log('year',JSON.stringify(Y))
 log('ready',stations.length)
 const origin=toLngLat([0,0]),scale=40075016.7*Math.cos(origin[1]*Math.PI/180)/360
 // These point probes give before/after numbers at fixed coordinates. Only
 // the subsequently recorded pedestrian track is credited for coverage.
 let priorRun=Math.max(1,Number(process.argv[2].slice(7))-1)
 while(full&&priorRun>1&&!fs.existsSync('output/alta-high/allHigh'+priorRun+'/'+year+'.json'))priorRun--
 const first='output/alta-high/allHigh'+priorRun+'/'+year+'.json'
 if(full && process.argv[2]!=='allHigh1' && fs.existsSync(first)){
   const {issues,track}=JSON.parse(fs.readFileSync(first,'utf8'))
   const pairs=issues.map(([i,,rise])=>({i,rise,points:[track[i-1].slice(0,2),track[i].slice(0,2)]}))
   const probes=await p.evaluate(({pairs,origin,scale})=>{
     const {map}=window.__coimbra,r=Math.PI/180,base=Math.asinh(Math.tan(origin[1]*r))
     return pairs.map(pair=>{
       const [a,b]=pair.points.map(([x,z])=>map.floorAt([origin[0]+x/scale,Math.atan(Math.sinh(base-z*r/scale))/r],null))
       return {...pair,now:a==null||b==null?null:+(b-a).toFixed(3)}
     })
   },{pairs,origin,scale})
   fs.writeFileSync(prefix+'-seams.json',JSON.stringify(probes))
 }
 const report=await p.evaluate(beginWalk,{origin,scale,stations,access,full,res:Number(process.env.ALTA_GRID||2)})
 fs.writeFileSync(prefix+'-plan.json',JSON.stringify({stations,report}))
 log('plan',report.start,report.count,report.unseen.length)
 const shots=[]
 for(let i=0;i<500;i++){
 if(fs.existsSync('output/alta-walk/PAUSE'))break
 const step=await p.evaluate(m=>window.altaNext(m),Math.max(30,Math.min(full?175:1350,report.count*.53/8)))
 shots.push(step);log(i,JSON.stringify(step))
 await frames(2);await shot(i).catch(e=>log('shot',e.message.slice(0,95)))
 if(step.done||step.fail)break
 }
 const result=JSON.parse(await p.evaluate(()=>JSON.stringify(window.altaResult())))
 fs.writeFileSync(prefix+'.json',JSON.stringify({quality,shots,...result}))
 fs.writeFileSync(prefix+'-coverage.json',JSON.stringify(coverage(stations,result.track)))
 log('complete',shots.length,result.track.length,result.issues.length)
 }catch(e){log('FAIL',e.message.slice(0,265),await p.evaluate(()=>document.body.innerText.slice(0,90)).catch(()=>''));await shot('fail').catch(()=>{})}
 finally{await p.close()}
}
}finally{await browser.close()}
