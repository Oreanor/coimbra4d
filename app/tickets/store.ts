import { readFile, readdir, writeFile, rename, open, unlink, mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

// state: 0 not taken, 1 in work, 2 done, 3 cancelled, 4 waits for review, 5 sent back for rework.
export const closed = (state:number) => state === 2 || state === 3;

// One file per ticket, comments included, a hundred to a folder: data/tickets/0200/0254.json.
export type Ticket = {id:number,title:string,type:string,state:number,owner:string,note:string,
  priority?:'low'|'medium'|'high',phase?:string,parent?:number,previousOwner?:string,houses?:number[],
  comments?:{author:string,date:string,text:string}[],
  moves?:{state:number,date:string,about?:boolean}[],
  first?:{owner:string,note:string,date:string,library:string}};

const root = () => join(process.cwd(),'data/tickets');
const name = (id:number) => String(id).padStart(4,'0');
const folder = (id:number) => join(root(),name(Math.floor(id/100)*100));
const file = (id:number) => join(folder(id),name(id)+'.json');

export async function readTicket(id:number):Promise<Ticket|null> {
  const text = await readFile(/* turbopackIgnore: true */ file(id),'utf8').catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  return text === null ? null : JSON.parse(text);
}

export async function readTickets():Promise<Ticket[]> {
  const names = await readdir(/* turbopackIgnore: true */ root(),{recursive:true});
  const ids = names.map(path => /^\d{4,}[\\/](\d{4,})\.json$/.exec(path)?.[1]).filter(id => id !== undefined);
  const rows: Ticket[] = [];
  let next = 0;
  // Bound open files even for a board with thousands of entries.
  await Promise.all(Array.from({ length: Math.min(32, ids.length) }, async () => {
    while (next < ids.length) {
      const row = await readTicket(Number(ids[next++]));
      if (row) rows.push(row);
    }
  }));
  return rows.sort((a,b) => a.id-b.id);
}

export async function writeTicket(row:Ticket) {
  await mkdir(/* turbopackIgnore: true */ folder(row.id),{recursive:true});
  const path = file(row.id);
  await writeFile(/* turbopackIgnore: true */ path+'.tmp',JSON.stringify(row,null,2)+'\n');
  await rename(/* turbopackIgnore: true */ path+'.tmp',path);
}

// A save takes well under a second. An older lock was left by a server that stopped in the middle.
const abandoned = 60_000;
const old = (path:string) => stat(/* turbopackIgnore: true */ path).then(s => Date.now()-s.mtimeMs > abandoned,() => false);

async function dropAbandoned(path:string) {
  if (!await old(path)) return;
  // One chat at a time, and it looks again: the lock may already be a fresh one.
  const guard = path+'.old';
  const handle = await open(/* turbopackIgnore: true */ guard,'wx').catch(() => null);
  if (!handle) return;
  try {
    if (await old(path)) await unlink(/* turbopackIgnore: true */ path);
  } finally {
    await handle.close();
    await unlink(/* turbopackIgnore: true */ guard);
  }
}

// 'all' guards new numbers and the opening of control. Take it before any ticket lock.
// Returns the release, or null if another chat still holds the lock after the wait.
export async function lock(id:number|'all',wait=3000) {
  const path = (id === 'all' ? join(root(),'all') : file(id))+'.lock';
  for (const end = Date.now()+wait;;) {
    try {
      const handle = await open(/* turbopackIgnore: true */ path,'wx');
      return async () => {
        await handle.close();
        await unlink(/* turbopackIgnore: true */ path);
      };
    } catch (error) {
      // Windows reports EPERM while a lock is being removed.
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== 'EEXIST' && code !== 'EPERM') throw error;
      await dropAbandoned(path);
      if (Date.now() >= end) return null;
      await sleep(20);
    }
  }
}
