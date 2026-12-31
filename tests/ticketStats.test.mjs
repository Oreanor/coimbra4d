import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { saveTicket } from '../app/tickets/save.ts';
import { readTickets, writeTicket } from '../app/tickets/store.ts';

const { byDay, closings, decision, dayOf } = new Function(readFileSync('app/tickets/stats.js','utf8')+
  ';return {byDay,closings,decision,dayOf}')();
const at = (day,hour=12) => new Date(2026,11,day,hour).toISOString();

test('Days have no gaps, closings and houses stand on their own day',()=>{
  const list=[
    {id:1,state:2,type:'fix',phase:'model',comments:[{date:at(1),text:'Готово'}]},
    {id:2,state:2,type:'fix',phase:'tools',moves:[{state:2,date:at(1)},{state:1,date:at(2)},{state:2,date:at(4)}],
      comments:[{date:at(5),text:'Позднее замечание'}]},
    {id:3,state:0,type:'feature',phase:'model',comments:[{date:at(4),text:'Начал'}]},
    {id:4,state:2,type:'feature',houses:[7,8],first:{date:at(2)},moves:[{state:2,date:at(2)}]},
    {id:5,state:2,type:'feature',houses:[9],first:{date:at(2)},moves:[{state:2,date:at(2)},{state:0,date:at(3)},{state:2,date:at(4)}]},
    {id:6,state:2,type:'feature',phase:'check',comments:[{date:at(4),text:'Собрано'}]},
  ];
  const {days,houses}=byDay(list,t=>t.id!==6,dayOf(at(6)));
  assert.deepEqual(days.map(d=>d.day.slice(-2)),['01','02','03','04','05','06']);
  assert.deepEqual(days.map(d=>d.closed.map(c=>c.t.id)),[[1],[4,5],[],[2,5],[],[]]);
  assert.deepEqual(days.map(d=>d.firstSum),[0,3,3,3,3,3]);
  assert.deepEqual(days.map(d=>d.secondSum),[0,0,0,1,1,1]);
  assert.equal(houses.get(7).first,dayOf(at(2)));
  assert.equal(houses.get(9).second,dayOf(at(4)));
  assert.equal(closings(list[0])[0].about,true);
  assert.ok(!closings(list[1])[0].about);
});

test('Only the decision of a review counts, not a mention of it',()=>{
  const of=text=>decision({text});
  assert.equal(of('Ревью Extra High · Принято, первый проход. Правила v12.'),'accepted');
  assert.equal(of('Ревью Extra High · На доработку. Проверены 10 домов.'),'returned');
  assert.ok(!of('Закрыл после «Принято».'));
  assert.ok(!of('Ревью Extra High · правила v15. Шесть замечаний закрыты, раньше было принято.'));
});

test('A save keeps the time of each change of status and freezes the day of an old closing',async()=>{
  const cwd=process.cwd(), env=process.env.NODE_ENV;
  const dir=mkdtempSync(join(tmpdir(),'tickets-'));
  mkdirSync(join(dir,'data/tickets'),{recursive:true});
  const one=async id=>(await readTickets()).find(t=>t.id===id);
  const send=async(id,change)=>{
    const before=id&&await one(id);
    const res=await saveTicket(new Request('http://localhost/tickets',{method:'POST',
      headers:{host:'localhost',origin:'http://localhost','content-type':'application/json'},
      body:JSON.stringify({title:'Task',type:'fix',state:1,owner:'Team',note:'',...before,...change,before:before||null})}));
    assert.equal(res.status,200);
    return res.json();
  };
  try{
    process.chdir(dir);
    process.env.NODE_ENV='development';
    const {id}=await send(null,{});
    await send(id,{comment:'Step'});
    await send(id,{state:4});
    const row=await send(id,{state:2,note:'Done'});
    assert.deepEqual(row.moves.map(m=>m.state),[1,4,2]);
    assert.equal(row.moves.at(-1).date,row.comments.at(-1).date);
    await writeTicket({id:50,title:'Old',type:'fix',state:2,owner:'Team',note:'',comments:[{author:'Team',date:at(1),text:'End'}]});
    const old=await send(50,{comment:'Later'});
    assert.deepEqual(old.moves,[{state:2,date:at(1),about:true}]);
    assert.deepEqual((await send(50,{state:1})).moves.map(m=>m.state),[2,1]);
  }finally{
    process.chdir(cwd);
    if(env===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=env;
    rmSync(dir,{recursive:true});
  }
});
