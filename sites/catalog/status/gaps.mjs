// The journal is append-only. A later entry for the same task may cite another
// source. Only a documented answer with no follow-up closes the task.
export function openQuestions(log, houses) {
  const tasks=new Map();
  const lines=log.trimEnd().split(/\r?\n/);
  const key=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
  for(const line of lines.slice(1)){
    if(!line.trim())continue;
    const fields=line.split('\t').map(s=>s.trim().replace(/^"(.*)"$/,(_,v)=>v.replaceAll('""','"')));
    const [source,,place,purpose,where,result,need,ref]=fields;
    if(fields.length!==8||!source||!ref||!place||!purpose||(!result&&!need))
      throw new Error('Неполная строка в usage-log.tsv');
    const id=JSON.stringify([key(place),key(purpose)]);
    const previous=tasks.get(id);
    tasks.delete(id);
    if(need)tasks.set(id,{place,purpose,need,source,where,result,updated:!!previous&&previous.need!==need});
  }
  const streets=new Map();
  for(const [no,street,status] of houses){
    if(!street||!['blocked','ask'].includes(status))continue;
    if(!streets.has(street))streets.set(street,[]);
    streets.get(street).push(no);
  }
  const survey=Array.from(streets,([place,nos])=>({
    place,year:'2026',need:'Нужен вид с улицы · '+nos.length+' уч.',
    note:'Участки без обзора или с открытым вопросом в реестре · № '+nos.join(', '),
    file:'../coimbra-timeline/next/codex-centre/audit.html#'+nos[0],
  }));
  return [...Array.from(tasks.values()).reverse(),...survey];
}
