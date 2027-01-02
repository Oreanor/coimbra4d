
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { closed, lock, readTicket, readTickets, writeTicket, type Ticket } from './store.ts';

// Keep file paths literal so Turbopack does not include the entire catalog.
const books=join(process.cwd(),'sites/coimbra-timeline/literature/books.json');
const photos=join(process.cwd(),'sites/catalog/photo-links.tsv');
const houses=join(process.cwd(),'sites/catalog/alta-houses.tsv');
export async function libraryVersion() {
  const hash=createHash('sha256');
  const inputs = await Promise.all([readFile(books), readFile(photos), readFile(houses)]);
  for (const input of inputs) hash.update(input);
  return hash.digest('hex');
}

export function isJson(request: Request) {
  return request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() === 'application/json';
}

export async function saveTicket(request: Request) {
  const origin = request.headers.get('origin');
  const url = new URL(request.url);
  if (process.env.NODE_ENV !== 'development' || !origin || !isJson(request) ||
      !['localhost','127.0.0.1','[::1]'].includes(url.hostname) ||
      origin !== url.protocol + '//' + request.headers.get('host')) {
    return new Response(null, {status:403});
  }
  const body = await request.json().catch(() => null);
  if (!body || (body.comment!==undefined && (typeof body.comment!=='string'||body.comment.length>600)) ||
      (body.priority!==undefined && !['low','medium','high'].includes(body.priority)) ||
      (body.parent!==undefined && body.parent!==null && !(Number.isSafeInteger(body.parent) && body.parent>0)) ||
      ![0,1,2,3,4,5].includes(body.state) || !['feature','fix'].includes(body.type) ||
      ![body.title,body.owner,body.note].every(value => typeof value === 'string') ||
      !body.title.trim() || body.title.length > 160 || body.owner.length > 160 ||
      body.note.length > 1500 || ([1,4,5].includes(body.state) && !body.owner.trim())) {
    return new Response(null,{status:400});
  }
  const id = body.before === null ? null : body.before?.id;
  if (id !== null && !(Number.isSafeInteger(id) && id > 0)) return new Response(null,{status:409});
  const was = body.before?.state ?? 0;
  // Everything that depends on the other tickets waits for the common lock:
  // a new number, a new parent, closing, reopening and the last first report.
  const closing = Boolean(body.before?.houses && !body.before.first && body.state === 2);
  const moving = body.parent !== undefined && (body.parent ?? undefined) !== body.before?.parent;
  const held:(() => Promise<void>)[] = [];
  const take = async (key:number|'all') => {
    const release = await lock(key);
    if (release) held.push(release);
    return Boolean(release);
  };
  try {
    const related = id === null || closing || moving || closed(was) !== closed(body.state);
    if (related && !await take('all')) return new Response(null,{status:423});
    const old = id === null ? null : await readTicket(id);
    if (id !== null && (!old || !await take(id))) return new Response(null,{status:old ? 423 : 409});
    const current = id === null ? null : await readTicket(id);
    if (JSON.stringify(current) !== JSON.stringify(body.before)) return new Response(null,{status:409});
    // Reuse a single snapshot only while holding the relation lock.
    let snapshot: Ticket[] | undefined;
    const all = async () => related ? (snapshot ??= await readTickets()) : readTickets();
    const row:Ticket = {...current, id:id ?? 1+Math.max(0,...(await all()).map(t=>t.id)),
      priority:body.priority ?? current?.priority ?? 'medium',
      title:body.title.trim(), type:body.type, state:body.state,
      // A reviewer signs the comment with own chat name, the ticket stays with its executor: under review, and when a closed one is checked again.
      owner:body.state === 0 ? '' : was === 4 && [4,5].includes(body.state) || was === 2 && body.state === 2 ? current!.owner : body.owner.trim(), note:body.note.trim()};
    const now = new Date().toISOString();
    const moves = moved(current,row.state,now);
    if (moves.length) row.moves = moves;
    if (moving) {
      if (body.parent) row.parent=body.parent;
      else delete row.parent;
    }
    if (row.state === 3 && row.houses) return refuse('Тикет обхода домов отменить нельзя.');
    if (row.state === 3 && was !== 3 && (!row.note || row.note === current?.note)) return refuse('Укажи в итоге причину отмены.');
    if (related) {
      const rows = new Map((await all()).map(t=>[t.id,t]));
      const parent = row.parent ? rows.get(row.parent) : undefined;
      // True for a ticket at any depth below this one.
      const inside = (t?:Ticket) => {
        for (let up=t; up?.parent; up=rows.get(up.parent)) if (up.parent === row.id) return true;
        return false;
      };
      if (moving && row.parent) {
        if (!parent) return refuse('Родительского тикета #'+row.parent+' нет.');
        if (parent.id === row.id || inside(parent)) return refuse('Тикет не может входить в себя или в свою подзадачу.');
      }
      if (!closed(row.state) && parent && closed(parent.state) && (id === null || moving || closed(was)))
        return refuse('Родительский тикет #'+parent.id+' закрыт. Сначала открой его.');
      const open = !closed(row.state) ? [] : [...rows.values()].filter(t=>!closed(t.state) && inside(t));
      if (!closed(was) && open.length) return refuse('Сначала закрой подзадачи: '+open.map(t=>'#'+t.id).join(', ')+'.');
    }
    if (!row.state && current?.owner) row.previousOwner=current!.owner;
    const comment=body.comment?.trim() || (row.state!==1 && row.note!==current?.note ? row.note : '');
    if(comment) {
      const author=body.owner.trim() || current?.owner || 'Планировщик';
      row.comments=[...(row.comments||[]),{author,date:now,text:comment}];
    }
    if (row.first && (await all()).some(t=>t.houses && !t.first)) return new Response(null,{status:409});
    if (body.phase && !row.first) {
      if (!['materials','model','check','tools'].includes(body.phase) || (row.houses && body.phase==='tools'))
        return new Response(null,{status:400});
      row.phase=body.phase;
    }
    if (row.houses && row.state === 2) {
      if (!row.owner || !row.note || row.note === current!.note)
        return new Response(null,{status:422});
      if (!row.first) {
        row.phase='check';
        row.first = {owner:row.owner,note:row.note,date:now,library:await libraryVersion()};
      }
    }
    if (closing && row.first) {
      const rows = await all();
      const others = rows.filter(t=>t.houses && t.id !== row.id);
      if (others.every(t=>t.first)) {
        // Closed organisers of the streets open again together with them.
        const above = new Set<number>();
        for (const t of rows) if (t.houses) for (let up=t.parent; up; up=rows.find(r=>r.id===up)?.parent) above.add(up);
        const date = now;
        const organisers = rows.filter(t=>above.has(t.id) && !t.houses);
        for (const t of [...others,...organisers]) if (!await take(t.id)) return new Response(null,{status:423});
        // This ticket goes last: until then a failed opening can be repeated.
        for (const t of others) await writeTicket(openControl((await readTicket(t.id))!,date));
        for (const t of organisers) {
          const now = (await readTicket(t.id))!;
          if (now.state === 2) await writeTicket({...now,state:0,owner:'',previousOwner:now.owner || now.previousOwner,moves:moved(now,0,date)});
        }
        openControl(row,date);
      }
    }
    await writeTicket(row);
    return Response.json(row);
  } finally {
    for (const release of held.reverse()) await release();
  }
}

function refuse(reason:string) {
  return new Response(reason,{status:400});
}

function openControl(row:Ticket,date:string) {
  return Object.assign(row,{moves:moved(row,0,date),state:0,phase:'control',owner:'',note:''});
}

// Every change of status with its time, for the statistics. A ticket closed before the times were kept
// gets the date of its last comment, so that a later comment does not move it to another day.
function moved(before:Ticket|null,state:number,date:string) {
  const last = before?.comments?.at(-1)?.date;
  const earlier = before?.moves ?? (before && closed(before.state) && last ? [{state:before.state,date:last,about:true}] : []);
  return before?.state === state ? earlier : [...earlier,{state,date}];
}
