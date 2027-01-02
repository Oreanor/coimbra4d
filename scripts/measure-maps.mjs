// Run against a local production build. Each invocation gets its own empty browser profile.
// node scripts/measure-maps.mjs 100 1500 2026 1934 [--port=3100] [--live|--expect-packs] [--shots=tmp/run] [--memory]
// --memory samples the page at frame boundaries and forces GC after each timed run.
// Reported MB are decimal. Worker heaps and GPU allocations are outside this sample.
import { spawn } from 'node:child_process';
import { browserPath } from './browser.mjs';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { setTimeout as sleep } from 'node:timers/promises';
import { YEARS } from '../lib/town/years.ts';

const argv = process.argv.slice(2);
const option = (k) => argv.find(a => a.startsWith('--' + k + '='))?.split('=')[1];
const years = argv.filter(a => !a.startsWith('--')).map(Number);
if (!years.length) years.push(100, 1500, 2026, 1934);
const ids = years.map(year => YEARS.findIndex(it => it.year === year));
if (ids.includes(-1)) throw new Error('Unknown snapshot');
const chrome = browserPath();
const url = new URL('http://localhost:' + Number(option('port') || 3100) + '/');
url.searchParams.set('enter', '1');
url.searchParams.set('year', years[0]);
// Keep the next requested year cold even if taking a screenshot is slow.
if (!argv.includes('--prefetch')) url.searchParams.set('prefetch', '0');
if (argv.includes('--no-packs') || argv.includes('--expect-packs')) url.searchParams.set('maps', '1');
if (argv.includes('--live')) url.searchParams.set('maps', '0');
if (option('level')) url.searchParams.set('level', option('level'));
if (option('view')) url.searchParams.set('view', option('view'));
if (option('shots')) mkdirSync(option('shots'), { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'coimbra-perf-'));
const memory = argv.includes('--memory');
const child = spawn(chrome, [...(memory ? ['--enable-precise-memory-info'] : []),'--headless=new','--remote-debugging-port=0','--user-data-dir=' + profile,
  '--no-first-run','--disable-background-networking','--enable-gpu','--mute-audio','--window-size=1280,800',
  '--force-device-scale-factor=1','about:blank'], { stdio: ['ignore','ignore','pipe'], windowsHide: true });
const closed = once(child, 'close');
let ws;
try {
  let port;
  child.stderr.setEncoding('utf8').on('data', s => {
    port ??= s.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/)?.[1];
    if (!port && /ERROR/.test(s) && !s.includes('external_registry_loader')) console.warn(s.slice(0,200));
  });
  for (let i=0; !port && child.exitCode == null && i<150; i++) await sleep(100);
  if (!port) throw new Error('Could not launch test browser, exit ' + child.exitCode);
  const targets = await (await fetch('http://127.0.0.1:' + port + '/json')).json();
  ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await once(ws,'open');
  let id = 0;
  const pending = new Map();
  ws.onmessage = ({ data }) => {
    const r = JSON.parse(data);
    if (r.id) { pending.get(r.id)?.(r); pending.delete(r.id); }
    if (r.method === 'Runtime.exceptionThrown') console.warn(r.params.exceptionDetails.exception?.description);
    if (r.method === 'Runtime.consoleAPICalled' && ['warning','error'].includes(r.params.type))
      console.warn(r.params.args.map(a => a.value ?? a.description).join(' ').slice(0,250));
  };
  const send = async (method, params = {}) => {
    const key = ++id;
    const reply = new Promise((resolve,reject) => {
      const t = setTimeout(() => reject(new Error('timeout ' + method)), 150000);
      pending.set(key, r => { clearTimeout(t); if (r.error) reject(new Error(r.error.message)); else resolve(r.result); });
    });
    ws.send(JSON.stringify({id:key, method, params}));
    return reply;
  };
  const evaluate = async expression => {
    const r = await send('Runtime.evaluate', {expression, awaitPromise:true, returnByValue:true});
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  if (argv.includes('--trace-gl')) {
    function traceGL() {
      const prototype = WebGL2RenderingContext.prototype, names = new WeakMap();
      const log = window.glTimings = [];
      for (const method of ['shaderSource','attachShader','linkProgram','getProgramParameter','getUniformLocation','getActiveUniform','getShaderInfoLog','getProgramInfoLog','useProgram','drawElements','drawArrays','texImage2D','texSubImage2D','bufferData','getParameter','checkFramebufferStatus','readPixels','clientWaitSync']) {
        const call = prototype[method];
        prototype[method] = function(...args) {
          if (method === 'shaderSource') names.set(args[0],args[1].match(/#define SHADER_NAME (.*)/)?.[1] ?? '?');
          if (method === 'attachShader') names.set(args[0],names.get(args[1]));
          const start = performance.now(), value = call.apply(this,args), ms = performance.now()-start;
          if (ms > 40 || method === 'linkProgram') log.push([Math.round(start),method,names.get(args[0]),Math.round(ms)]);
          return value;
        };
      }
    }
    await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+traceGL.toString()+')()'});
  }
  if (argv.includes('--trace-programs')) {
    // When each program was handed to the driver and when it was linked, without waiting for any.
    function tracePrograms() {
      const prototype = WebGL2RenderingContext.prototype, sources = new WeakMap(), open = new Set();
      const log = window.programTimings = [];
      const { shaderSource, attachShader, linkProgram, getProgramParameter } = prototype;
      prototype.shaderSource = function (shader, text) { sources.set(shader, text); return shaderSource.call(this, shader, text); };
      prototype.attachShader = function (program, shader) {
        const text = sources.get(shader) ?? '', name = text.match(/#define SHADER_NAME (.*)/)?.[1] || text.match(/#define SHADER_TYPE (.*)/)?.[1];
        const it = sources.get(program) ?? { name: name ?? '?', length: 0 };
        it.length += text.length;
        sources.set(program, it);
        return attachShader.call(this, program, shader);
      };
      prototype.linkProgram = function (program) {
        const start = performance.now(), value = linkProgram.call(this, program), { name, length } = sources.get(program) ?? {};
        const it = { name, length, asked: Math.round(start), ready: null };
        log.push(it);
        open.add({ gl: this, program, it });
        return value;
      };
      const poll = () => {
        for (const one of open) if (one.gl.isContextLost() || getProgramParameter.call(one.gl, one.program, 0x91b1) !== false) {
          one.it.ready = Math.round(performance.now());
          open.delete(one);
        }
        requestAnimationFrame(poll);
      };
      requestAnimationFrame(poll);
    }
    await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+tracePrograms.toString()+')()'});
  }
  if (argv.includes('--no-packs')) {
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['*/maps/*.br'] });
  }
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
  const navigation = await send('Page.navigate',{url:url.href});
  if (navigation.errorText) throw new Error(url.href + ' ' + navigation.errorText);
  for (let n=0; n<900; n++) {
    if (await evaluate('!!window.__coimbra').catch(()=>false)) break;
    if (n===899) throw new Error(await evaluate('document.body.innerText.slice(0,400)'));
    await sleep(100);
  }
  console.log(url.href, await evaluate(`(() => {
    const gl=window.__coimbra.map.gl.getContext(), info=gl.getExtension('WEBGL_debug_renderer_info');
    performance.setResourceTimingBufferSize(4000);
    return [navigator.userAgent, navigator.hardwareConcurrency,info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)];
  })()`));
  function measure(index, start, timings, detail, memory, trace) {
    const {passage:p}=window.__coimbra, since=start ? 0 : performance.now();
    const result={prepared:p.atHand.includes(index) || p.making?.year===index};
    if (!start) p.ask(index);
    return new Promise((resolve,reject)=>{
      function frame(){
        const ms=Math.round(performance.now()-since);
        if (memory && performance.memory) {
          result.pageHeapMB = +(performance.memory.usedJSHeapSize / 1e6).toFixed(1);
          result.sampledPeakMB = Math.max(result.sampledPeakMB ?? 0, result.pageHeapMB);
          if (timings) {
            const samples = result.memoryTrace ??= [];
            if (!samples.length || ms - samples.at(-1)[0] >= 500) samples.push([ms, result.pageHeapMB]);
          }
        }
        const m=start ? p.front : p.making?.map ?? p.wave?.map ?? (p.wishes.shown===index?p.front:null);
        if (m) {
          if (trace && !result.cloudsReady) {
            const samples = result.skyTrace ??= [];
            const state = [m.pictures, +!!m.linking, m.clouds?.slices, m.clouds?.tile, m.gpu?.backlog];
            if (!samples.length || ms - samples.at(-1)[0] >= 500) samples.push([ms, ...state]);
          }
          result.created ??= ms;
          if (!start && p.making?.year === index) {
            if (p.making.ready) result.linking ??= ms;
            if (p.making.stage) result.staging ??= ms;
            if (p.making.stage>=2) result.linked ??= ms;
          }
          if (m.town) result.townStarted ??= ms;
          if (m.town?.ready) result.townReady ??= ms;
          if (m.far?.ready) result.farReady ??= ms;
          if (m.plants?.ready) result.plantsReady ??= ms;
          if (m.clouds?.ready) result.cloudsReady ??= ms;
          if (m.meadow?.ready) result.meadowReady ??= ms;
          if (m.allIn) result.landReady ??= ms;
          if (m.whole) result.whole ??= ms;
          if (m.farError || m.townError) return reject(new Error(String(m.farError || m.townError)));
        }
        if (m?.town) {
          result.maxQueue=Math.max(result.maxQueue??0,m.town.arrived.length);
          result.maxQueuedBytes=Math.max(result.maxQueuedBytes??0,(m.town.reserved??0)+(m.town.waiting??0));
          result.maxNearBytes=Math.max(result.maxNearBytes??0,m.town.nearBytes??0);
          if (m.town.detailed) result.detailed ??= ms;
        }
        if (p.wishes.failed!=null || ms>130000) return reject(new Error(JSON.stringify({ms,result,error:p.wishes.failed})));
        if (p.running) result.wave ??= ms;
        if (p.passed()>=.5) result.half ??= ms;
        if (p.wishes.shown===index && !p.running && !document.querySelector('[role=status]')) {
          const files=performance.getEntriesByType('resource').filter(r=>r.startTime>=since);
          const bytes=files.reduce((s,r)=>s+r.transferSize,0);
          const nodes=[...p.front.town.nodes.values()];
          if (!result.opened) {
            result.opened=ms;
            result.nearAtOpen=nodes.filter(n=>!n.detail&&n.state==='up').length;
          }
          if (detail && !result.detailed) return requestAnimationFrame(frame);
          result.nearTriangles=nodes.filter(n=>!n.detail).reduce((sum,n)=>sum+n.triangles,0);
          const packs=files.filter(r=>r.name.includes('/maps/'));
          if (timings) {
            const timing=r=>[new URL(r.name).pathname.split('/').at(-1),Math.round(r.startTime-since),Math.round(r.responseEnd-since)];
            result.firstPacks=packs.slice(0,4).map(timing);
            result.mapFiles=packs.map(r=>new URL(r.name).pathname.split('/').at(-1).split('.')[0]);
            result.scripts=files.filter(r=>r.name.includes('/_next/static/chunks/') && r.transferSize>30000).map(timing);
            result.assets=files.filter(r=>/\.gz$/.test(r.name)).map(timing);
          }
          return resolve({...result,ms,requests:files.length,MB:+(bytes/1e6).toFixed(2),packs:packs.length,
            packMB:+(packs.reduce((s,r)=>s+r.transferSize,0)/1e6).toFixed(2),
            scriptMB:+(files.filter(r=>r.name.includes('/_next/static/chunks/')).reduce((s,r)=>s+r.transferSize,0)/1e6).toFixed(2),
            worldWorkers:p.front.world.workers.length,compiled:!!p.front.town.reader,
            townSources:p.front.town.sources, localSquares:p.front.town.local.size, mapSources:p.front.reader?.sources,
            uploaded:nodes.filter(n=>n.state==='up').length,squares:nodes.length,
            problems:[...p.front.town.troubles].slice(0,3)});
        }
        requestAnimationFrame(frame);
      }
      frame();
    });
  }
  for (const [i,index] of ids.entries()) {
    const result = await evaluate('(' + measure.toString() + ')(' + index + ',' + (i===0) + ',' + argv.includes('--timings') + ',' + argv.includes('--detail') + ',' + memory + ',' + argv.includes('--trace-sky') + ')');
    if (memory) {
      // Only after timing the opening. V8's backing stores include typed-array buffers.
      await send('HeapProfiler.collectGarbage');
      const heap = await send('Runtime.getHeapUsage');
      result.retainedHeapMB = +(heap.usedSize / 1e6).toFixed(1);
      if (heap.backingStorageSize != null) result.retainedBuffersMB = +(heap.backingStorageSize / 1e6).toFixed(1);
    }
    if (argv.includes('--trace-programs')) result.programs = await evaluate('window.programTimings');
    if (argv.includes('--trace-gl')) result.gl = await evaluate('window.glTimings');
    console.log(JSON.stringify({year:years[i],...result}));
    if (argv.includes('--expect-packs') && (!result.compiled || result.worldWorkers ||
        !result.mapSources?.tiles || result.mapSources.local ||
        !result.townSources?.blocks || result.townSources.local || result.localSquares)) throw new Error('Map fell back to generators');
    if ((argv.includes('--live') || argv.includes('--no-packs')) && result.compiled) throw new Error('Expected live mode');
    if (option('shots')) {
      const r=await send('Page.captureScreenshot',{format:'png'});
      writeFileSync(join(option('shots'), years[i]+'.png'),Buffer.from(r.data,'base64'));
    }
    await sleep(350);
  }
} finally {
  if (ws?.readyState===1) { ws.send(JSON.stringify({id:900000,method:'Browser.close'})); ws.close(); }
  if (child.exitCode==null) await Promise.race([closed,sleep(2500)]);
  if (child.exitCode==null) { child.kill(); await closed; }
  rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:300});
}
