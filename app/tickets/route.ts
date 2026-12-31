import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isJson, libraryVersion, saveTicket } from './save.ts';
import { readTickets } from './store.ts';
import { authorized } from './access.ts';

export const dynamic = 'force-dynamic';
const headers = {'Cache-Control':'private, no-store','Content-Type':'text/html; charset=utf-8',
  'X-Frame-Options':'DENY','X-Robots-Tag':'noindex'};

async function page(req:Request, failed=false){
  const access=authorized(req);
  // Keep the branch outside readFile. A dynamic path after cwd makes Turbopack trace the workspace.
  const css=access
    ? await readFile(join(process.cwd(),'app/tickets/board.css'),'utf8')
    : await readFile(join(process.cwd(),'sites/catalog/status/style.css'),'utf8');
  const docs = docsTarget(req);
  let content = '<form method="post"><h2>'+(docs?'Документация проекта':'Планировщик задач')+'</h2><label>Слово для входа <input type="password" name="password" autocomplete="current-password" required autofocus></label> <button>Войти</button>'+
    (failed?'<p role="alert">Неверное слово для входа</p>':'')+'</form>';
  if(access){
    const [tickets, version, board, script, days, stats] = await Promise.all([
      readTickets(),
      libraryVersion(),
      readFile(join(process.cwd(),'app/tickets/board.html'),'utf8'),
      readFile(join(process.cwd(),'app/tickets/board.js'),'utf8'),
      readFile(join(process.cwd(),'app/tickets/stats.js'),'utf8'),
      readFile(join(process.cwd(),'app/tickets/statsView.js'),'utf8'),
    ]);
    const data = { tickets, libraryVersion: version };
    content=board+
      '<script id="data" type="application/json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>'+
      '<script>'+days+'</script><script>'+script.replace('/*stats*/',()=>stats)+'</script>';
  }
  return new Response(`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Тикеты · Коимбра</title><style>${css}</style>
    <body ${access&&process.env.NODE_ENV==='development'?'data-edit-tickets':''}><main class="wrap">
    ${access?'':'<div class="title" style="padding-top:32px"><a href="/status">← Состояние проекта</a></div>'}
    ${content}</main></body></html>`,{headers,status:failed?401:200});
}

function docsTarget(req:Request){
  const url = new URL(req.url);
  if (!url.searchParams.has('docs')) return '';
  const params = new URLSearchParams(url.searchParams);
  params.delete('docs');
  return '/tickets/docs'+(params.size?'?'+params:'');
}

export function GET(req:Request){
  if (process.env.NEXT_PUBLIC_CITY_PROJECT) return new Response(null, {status:404});
  if (docsTarget(req) && authorized(req)) return new Response(null,{status:303,headers:{Location:docsTarget(req)}});
  return page(req);
}

export async function POST(req:Request){
  if (process.env.NEXT_PUBLIC_CITY_PROJECT) return new Response(null, {status:404});
  if(isJson(req)){
    if(!authorized(req))return new Response(null,{status:401});
    return saveTicket(req);
  }
  if(!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))
    return new Response(null,{status:400});
  const form=await req.formData();
  const logout=form.has('logout');
  if(!logout && (!process.env.TICKET_SESSION || !process.env.TICKET_PASSWORD ||
    form.get('password')!==process.env.TICKET_PASSWORD))return page(req,true);
  const secure=new URL(req.url).protocol==='https:'?'; Secure':'';
  return new Response(null,{status:303,headers:{...headers,Location:logout?'/tickets':docsTarget(req)||'/tickets',
    'Set-Cookie':'tickets='+(logout?'; Max-Age=0':process.env.TICKET_SESSION)+'; Path=/tickets; HttpOnly; SameSite=Strict'+secure}});
}
