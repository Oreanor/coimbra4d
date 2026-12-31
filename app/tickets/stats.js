'use strict';
// Days are those of the reader's own clock.
const dayOf=date=>new Date(date).toLocaleDateString('sv');
const nextDay=day=>{const d=new Date(day+'T12:00');d.setDate(d.getDate()+1);return dayOf(d)};

// When a ticket was closed. A house ticket closes twice: the first check, then the second.
// `about`: closed before the board kept times, the day is that of its last comment.
function closings(t){
  const last=(t.moves||[]).findLast(m=>m.state===2);
  if(t.first){
    const list=[{date:t.first.date,stage:'check'}];
    if(t.state===2&&last&&last.date>t.first.date)list.push({date:last.date,stage:'control'});
    return list;
  }
  if(t.state!==2)return [];
  const stage=t.phase||(t.houses?'check':'materials');
  if(last)return [{date:last.date,stage,about:last.about}];
  const date=t.comments?.at(-1)?.date;
  return date?[{date,stage,about:true}]:[];
}

// Decisions stand in the comments of the reviewer: «Ревью Extra High · Принято».
function decision(c){
  const word=/^ревью[^\n.]{0,60}?(принято|на доработку)/i.exec(c.text)?.[1].toLowerCase();
  return word&&(word==='принято'?'accepted':'returned');
}

// Everything the page shows, by day, without gaps between the first day and today.
// `counted` tells the tickets where the work is done from those that only organise it.
function byDay(list,counted,today){
  const days=new Map(), houses=new Map();
  const at=date=>{
    const day=dayOf(date);
    if(!days.has(day))days.set(day,{day,closed:[],first:0,second:0,accepted:0,returned:0});
    return days.get(day);
  };
  for(const t of list){
    for(const c of closings(t)){
      const day=at(c.date);
      if(counted(t))day.closed.push({t,stage:c.stage,about:!!c.about});
      if(!t.houses||(c.stage!=='check'&&c.stage!=='control'))continue;
      const key=c.stage==='control'?'second':'first';
      day[key]+=t.houses.length;
      for(const id of t.houses)houses.set(id,{...houses.get(id),[key]:day.day});
    }
    for(const c of t.comments||[]){
      const word=decision(c);
      if(word)at(c.date)[word]++;
    }
  }
  const row=[];
  for(let day=[...days.keys(),today].sort()[0];day<=today;day=nextDay(day))
    row.push(days.get(day)||{day,closed:[],first:0,second:0,accepted:0,returned:0});
  let first=0,second=0;
  for(const d of row){d.firstSum=first+=d.first;d.secondSum=second+=d.second}
  return {days:row,houses};
}
