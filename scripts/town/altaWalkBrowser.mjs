// node --experimental-strip-types scripts/town/altaWalkBrowser.mjs repeat 100 650 ...
// Requires a running Coímbra dev server and local playwright-core.
import {createRequire} from 'node:module'
const req=createRequire(import.meta.url)
const {chromium}=req(req.resolve('playwright-core',{paths:[process.cwd(),process.cwd()+'/tmp/study650/qa']}))
import {toLngLat} from './ground.mjs'
import {altaStations,beginWalk,coverage} from './altaWalk.mjs'
import fs from 'node:fs'
const root='output/alta-walk/'+process.argv[2]+'/'
fs.mkdirSync(root,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,timeout:290000,args:['--disable-background-networking','--enable-webgl','--ignore-gpu-blocklist','--disable-sync']})
try{
const context=await browser.newContext({viewport:{width:660,height:415},locale:'ru-RU',reducedMotion:'reduce'})
for(const arg of process.argv.slice(3)){
 if(fs.existsSync('output/alta-walk/PAUSE'))break
 const [year,x,z]=arg.split(',').map(Number), label=arg.replaceAll(',','_'), prefix=root+label
 const p=await context.newPage()
 const log=(...s)=>{console.log(label,...s);fs.appendFileSync(root+'status.txt',label+' '+s.join(' ')+'\n')}
 p.on('pageerror',e=>log('ERROR',e.message.slice(0,200)))
 p.on('response',r=>{if(r.status()>=400)log('HTTP',r.status(),r.url().slice(0,110))})
 let lock=false
 await p.routeWebSocket(/\/_next\/.*hmr/i,ws=>{let server=ws.connectToServer();server.onMessage(msg=>{if(!lock)ws.send(msg)})})
 const frames=n=>p.evaluate(n=>new Promise(r=>{let tick=()=>--n?requestAnimationFrame(tick):r();requestAnimationFrame(tick)}),n)
 const shot=async n=>p.screenshot({path:prefix+'-'+n+'.jpg',quality:90,timeout:65000})
 try{
 const at=toLngLat([x??-150,z??21])
 await p.goto('http://localhost:3100/?year='+year+'&hour=13&level=low&prefetch=0&maps=0&at='+at+'&height=1.7&tilt=-10&heading=92',{waitUntil:'domcontentloaded',timeout:280000})
 log('opened')
 const timer=setInterval(()=>p.evaluate(()=>[document.body.innerText.slice(-70),window.__coimbra?.map?.townError?.message]).then(x=>log('progress',x)).catch(()=>{}),45000)
 p.once('close',()=>clearInterval(timer))
 await p.waitForFunction(()=>window.__coimbra?.map?.town&&window.__coimbra.eye.altitude!=null,null,{polling:700,timeout:1200000})
 lock=true;log('loaded');await p.waitForFunction(()=>window.__coimbra.map.placeShare()>=1,null,{polling:500,timeout:1200000})
 await frames(3)
 const data=await p.evaluate(()=>{let {year,streets,monuments,houses,walls}=window.__coimbra.map.town.data;return {year,streets:streets.map(({id,width,kind,line})=>({id,width,kind,line})),monuments:monuments.filter(m=>Math.abs(m.at[0])<400&&Math.abs(m.at[1])<380),houses:houses.filter(h=>h.courts),walls:walls.filter(w=>w.line.some(([x,z])=>Math.abs(x)<350&&Math.abs(z)<330))}})
 if(data.year!==year)throw Error('wrong year '+data.year)
 fs.writeFileSync(prefix+'-scene.json',JSON.stringify(data))
 await p.addStyleTag({content:'nav,header,footer,.cb-paper,.cb-sign,button,[role=status],nextjs-portal{visibility:hidden!important}'})
 const stations=altaStations(data)
 const Y=await p.evaluate(()=>{const {map,eye}=window.__coimbra;return [map.town.data.year,eye.at,eye.height,map.topAt(eye.at),map.floorAt(eye.at,null),Object.keys(map.solids??{})]});log('year',JSON.stringify(Y))
 log('ready',stations.length)
 const origin=toLngLat([0,0]),scale=40075016.7*Math.cos(origin[1]*Math.PI/180)/360
 const report=await p.evaluate(beginWalk,{origin,scale,stations,res:Number(process.env.ALTA_GRID||2)})
 fs.writeFileSync(prefix+'-plan.json',JSON.stringify({stations,report}))
 log('plan',report.start,report.count,report.unseen.length)
 const shots=[]
 for(let i=0;i<500;i++){
 if(fs.existsSync('output/alta-walk/PAUSE'))break
 const step=await p.evaluate(m=>window.altaNext(m),Math.max(30,Math.min(1350,report.count*.53/8)))
 shots.push(step);log(i,JSON.stringify(step))
 await frames(2);await shot(i).catch(e=>log('shot',e.message.slice(0,95)))
 if(step.done||step.fail)break
 }
 const result=JSON.parse(await p.evaluate(()=>JSON.stringify(window.altaResult())))
 fs.writeFileSync(prefix+'.json',JSON.stringify({shots,...result}))
 fs.writeFileSync(prefix+'-coverage.json',JSON.stringify(coverage(stations,result.track)))
 log('complete',shots.length,result.track.length,result.issues.length)
 }catch(e){log('FAIL',e.message.slice(0,265),await p.evaluate(()=>document.body.innerText.slice(0,90)).catch(()=>''));await shot('fail').catch(()=>{})}
 finally{await p.close()}
}
}finally{await browser.close()}