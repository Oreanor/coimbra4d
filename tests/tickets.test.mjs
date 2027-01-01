import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync, existsSync, utimesSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { isJson, saveTicket } from '../app/tickets/save.ts';
import { lock, readTickets, writeTicket } from '../app/tickets/store.ts';
import { housesToday } from '../scripts/town/houseTickets.mjs';

test('JSON charset is accepted and invalid origins return a response before any write', async () => {
  const env = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = 'development';
    const request = origin => new Request('http://localhost/tickets', {
      method: 'POST', headers: { origin, host: 'localhost', 'content-type': 'application/json; charset=utf-8' },
      body: '{}',
    });
    assert.ok(isJson(request('http://localhost')));
    assert.equal((await saveTicket(request('http://localhost'))).status, 400);
    for (const origin of ['null', 'bad origin', 'http://localhost:3000', 'https://localhost']) {
      assert.equal((await saveTicket(request(origin))).status, 403);
    }
  } finally {
    if (env === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = env;
  }
});

test('Each house of today belongs to one ticket, those of the centre list and all the others',async()=>{
  const rows=await readTickets();
  const ids=rows.flatMap(row=>row.houses||[]), held=new Set(ids);
  const audit=JSON.parse(readFileSync('sites/coimbra-timeline/next/codex-centre/audit.json'));
  assert.equal(held.size,ids.length,'a house stands in two tickets');
  const missing=[...housesToday(),...audit.houses].map(h=>h.no).filter(no=>!held.has(no));
  assert.deepEqual(missing,[],'run scripts/town/houseTickets.mjs --write');
});

test('Control opens for all streets together and preserves first reports',async()=>{
  const cwd=process.cwd(), env=process.env.NODE_ENV;
  const dir=mkdtempSync(join(tmpdir(),'tickets-'));
  mkdirSync(join(dir,'data/tickets/0000'),{recursive:true});
  const read=()=>[1,2].map(id=>JSON.parse(readFileSync(join(dir,`data/tickets/0000/000${id}.json`))));
  const rows=[1,2].map(id=>({id,title:'Street',type:'feature',state:1,owner:'Team',parent:3,houses:[id],note:''}));
  // Kept closed by hand to see it open together with its streets.
  writeFileSync(join(dir,'data/tickets/0000/0003.json'),JSON.stringify({id:3,title:'Streets',type:'feature',state:2,owner:'Lead',note:''}));
  for(const row of rows)writeFileSync(join(dir,`data/tickets/0000/000${row.id}.json`),JSON.stringify(row));
  const close=(before,priority)=>saveTicket(new Request('http://localhost/tickets',{method:'POST',
    headers:{host:'localhost',origin:'http://localhost','content-type':'application/json'},
    body:JSON.stringify({...before,before,priority,owner:'Team',state:2,note:'Report'})}));
  try{
    process.chdir(dir);
    process.env.NODE_ENV='development';
    assert.equal((await close(rows[0],'urgent')).status,400);
    assert.deepEqual(read(),rows);
    assert.equal((await close(rows[0],'high')).status,200);
    assert.deepEqual(read().map(t=>t.state),[2,1]);
    assert.equal((await close(read()[0])).status,409);
    assert.equal((await close(rows[1])).status,200);
    assert.deepEqual(read().map(t=>t.state),[0,0]);
    assert.deepEqual(read().map(t=>t.priority),['high','medium']);
    assert.equal((await readTickets())[2].state,0);
    assert.equal((await readTickets())[2].previousOwner,'Lead');
    assert.ok(read().every(t=>t.first.note==='Report'));
    assert.ok(read().every(t=>t.comments[0].text==='Report'));
    assert.equal((await close(read()[0])).status,200);
    assert.deepEqual(read().map(t=>t.state),[2,0]);
    assert.equal(read()[0].comments.length,2);
    assert.equal(read()[0].priority,'high');
    assert.equal((await close(read()[1],'low')).status,200);
    assert.equal(read()[1].priority,'low');
  }finally{
    process.chdir(cwd);
    if(env===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=env;
    rmSync(dir,{recursive:true});
  }
});

test('Chats saving at once lose nothing and get different new numbers',async()=>{
  const cwd=process.cwd(), env=process.env.NODE_ENV;
  const dir=mkdtempSync(join(tmpdir(),'tickets-'));
  mkdirSync(join(dir,'data/tickets'),{recursive:true});
  const send=(before,change)=>saveTicket(new Request('http://localhost/tickets',{method:'POST',
    headers:{host:'localhost',origin:'http://localhost','content-type':'application/json'},
    body:JSON.stringify({title:'Task',type:'fix',state:1,owner:'Team',note:'',...before,...change,before})}));
  try{
    process.chdir(dir);
    process.env.NODE_ENV='development';
    for(let id=1;id<=99;id++)await writeTicket({id,title:'Task',type:'fix',state:1,owner:'Team',note:''});
    const rows=await readTickets();
    const saved=await Promise.all(rows.map(row=>send(row,{comment:'Step '+row.id})));
    assert.ok(saved.every(res=>res.status===200));
    assert.ok((await readTickets()).every(row=>row.comments[0].text==='Step '+row.id));
    const same=await Promise.all([1,2,3].map(n=>send(rows[0],{comment:'Late '+n})));
    assert.deepEqual(same.map(res=>res.status),[409,409,409]);
    const added=await Promise.all([1,2,3].map(()=>send(null,{})));
    assert.deepEqual((await Promise.all(added.map(res=>res.json()))).map(row=>row.id).sort(),[100,101,102]);
    assert.ok(existsSync('data/tickets/0000/0099.json')&&existsSync('data/tickets/0100/0100.json'));
    const [a,b,c]=await readTickets();
    assert.equal((await send(b,{parent:a.id})).status,200);
    assert.equal((await send(c,{parent:b.id})).status,200);
    for(const parent of [1,3,999,'2'])assert.equal((await send((await readTickets())[0],{parent})).status,400);
    assert.equal((await send((await readTickets())[1],{comment:'Keeps its parent'})).status,200);
    assert.equal((await readTickets())[1].parent,1);
    assert.equal((await send((await readTickets())[1],{parent:null})).status,200);
    assert.ok(!('parent' in (await readTickets())[1]));
    // 10 > 11 > 12: a parent closes only after every ticket below it, cancelled or done.
    const row=async id=>(await readTickets()).find(t=>t.id===id);
    const change=async(id,fields)=>{const res=await send(await row(id),fields);return [res.status,await res.text()]};
    assert.equal((await change(11,{parent:10}))[0],200);
    assert.equal((await change(12,{parent:11}))[0],200);
    for(const state of [2,3]){
      const [status,reason]=await change(10,{state,note:'Done '+state});
      assert.equal(status,400);
      assert.match(reason,/#11, #12/);
    }
    assert.equal((await change(12,{state:3}))[0],400);
    assert.equal((await change(12,{state:3,note:'Not needed'}))[0],200);
    assert.match((await change(10,{state:2}))[1],/#11\./);
    assert.equal((await change(11,{state:2}))[0],200);
    assert.equal((await change(10,{state:2}))[0],200);
    assert.match((await change(12,{state:1}))[1],/#11/);
    assert.equal((await change(13,{parent:10}))[0],400);
    assert.equal((await change(13,{state:2}))[0],200);
    assert.equal((await change(13,{parent:10}))[0],200);
    // The executor stays on the ticket while others review it and send it back.
    const step=async fields=>{assert.equal((await change(20,fields))[0],200);const t=await row(20);return [t.state,t.owner,t.comments?.at(-1).author]};
    assert.equal((await change(20,{state:4,owner:''}))[0],400);
    assert.deepEqual(await step({state:4,owner:'Maker',comment:'Look'}),[4,'Maker','Maker']);
    assert.deepEqual(await step({owner:'Reviewer',comment:'Checking'}),[4,'Maker','Reviewer']);
    assert.deepEqual(await step({state:5,owner:'Reviewer',comment:'Fix it'}),[5,'Maker','Reviewer']);
    assert.deepEqual(await step({state:1,owner:'Other',comment:'Taken'}),[1,'Other','Other']);
    // Neither new state counts as closed.
    assert.equal((await change(21,{state:4,parent:20}))[0],200);
    assert.match((await change(20,{state:2,note:'Done'}))[1],/#21\./);
    assert.equal((await change(21,{state:5}))[0],200);
    assert.match((await change(20,{state:2,note:'Done'}))[1],/#21\./);
    // A closed ticket checked again keeps its executor too.
    assert.equal((await change(21,{state:2,note:'Done'}))[0],200);
    assert.equal((await change(20,{state:2,note:'Done'}))[0],200);
    assert.deepEqual(await step({owner:'Reviewer',comment:'Checked again'}),[2,'Other','Reviewer']);
    const release=await lock(5);
    assert.equal(await lock(5,50),null);
    assert.equal((await send((await readTickets())[5],{comment:'Free'})).status,200);
    await release();
    // A lock left by a stopped server gives way after a minute, a younger one does not.
    const left=join(dir,'data/tickets/0000/0005.json.lock');
    const age=seconds=>{const at=new Date(Date.now()-seconds*1000);writeFileSync(left,'');utimesSync(left,at,at)};
    age(50);
    assert.equal(await lock(5,50),null);
    age(70);
    const five=(await readTickets())[4];
    const rush=await Promise.all([1,2,3,4].map(n=>send(five,{comment:'After stop '+n})));
    assert.deepEqual(rush.map(res=>res.status).sort(),[200,409,409,409]);
    assert.equal((await readTickets())[4].comments.length,(five.comments?.length||0)+1);
    assert.ok(readdirSync('data/tickets',{recursive:true}).every(path=>!/\.(lock|tmp|old)$/.test(path)));
  }finally{
    process.chdir(cwd);
    if(env===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=env;
    rmSync(dir,{recursive:true});
  }
});
