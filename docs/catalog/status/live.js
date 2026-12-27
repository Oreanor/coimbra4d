// Check a tiny version marker, not the multi-megabyte map. A new HTML document
// also picks up changes to the timeline, styles and editorial notes together.
const currentVersion=document.querySelector('meta[name="status-version"]').content;
const storageKey='coimbra.status:'+location.pathname;
const syncLabel=$('sync');
const checkEvery=10;
const syncText='Автопроверка каждые '+checkEvery+' с';
let printing=false, checking=false, refreshTimer, editingUntil=0;
document.addEventListener('input',()=>{editingUntil=Date.now()+3000});
addEventListener('beforeprint',()=>{printing=true});
addEventListener('afterprint',()=>{printing=false});

function rememberView(){
  const open=selector=>Array.from(document.querySelectorAll(selector),el=>el.dataset.place||el.querySelector('summary').textContent);
  return {
    historical,year:$('timeline').dataset.year,pending,selected,cx,cy,scale,
    pick:pick&&[pick.x,pick.y], limit,top:scrollY,streetTop:$('streetList').scrollTop,
    matrixLeft:$('matrix').scrollLeft,focus:document.activeElement?.id,
    caret:document.activeElement?.selectionStart,
    gapLimit,fields:Object.fromEntries(['street','object','level','year','gapQuery'].map(id=>[id,$(id).value])),
    rows:open('#matrix [aria-expanded=true]'),details:open('details[open]'),
  };
}
function resumeView(){
  let saved;
  try {
    saved=JSON.parse(sessionStorage.getItem(storageKey));
    sessionStorage.removeItem(storageKey);
  } catch { return }
  if(!saved||saved.path!==location.href||Date.now()-saved.time>90000)return;
  const v=saved.view;
  for(const [id,value] of Object.entries(v.fields))$(id).value=value;
  limit=v.limit;
  gapLimit=v.gapLimit||10;
  filterGaps();
  renderObjects(false);
  for(const b of $('matrix').querySelectorAll('[data-place]'))if(v.rows.includes(b.dataset.place))b.click();
  for(const d of document.querySelectorAll('details'))d.open=v.details.includes(d.querySelector('summary').textContent);
  pending=v.pending;
  selected=(pending?pendingByName:viewsByName)[v.selected]?v.selected:'';
  $('views').setAttribute('aria-pressed',!pending);
  $('pending').setAttribute('aria-pressed',pending);
  streetList();
  if(years.includes(Number(v.year)))$('timeline').dataset.year=v.year;
  cx=v.cx;cy=v.cy;scale=v.scale;
  showMode(v.historical);
  if(historical&&v.pick){
    pick=scene.buildings.find(b=>b.x===v.pick[0]&&b.y===v.pick[1]);
    describe();draw();
  }
  $('matrix').scrollLeft=v.matrixLeft;
  $('streetList').scrollTop=v.streetTop;
  if(v.focus&&$(v.focus)?.matches('input,select,button,canvas')){
    $(v.focus).focus({preventScroll:true});
    if(typeof v.caret==='number')$(v.focus).setSelectionRange(v.caret,v.caret);
  }
  requestAnimationFrame(()=>scrollTo(0,v.top));
}

async function latestVersion(){
  if(!offline){
    const res=await fetch(location.pathname,{method:'HEAD',cache:'no-store',signal:AbortSignal.timeout(30000)});
    if(!res.ok)throw new Error('Status unavailable');
    return res.headers.get('X-Status-Version');
  }
  // file:// cannot fetch adjacent JSON. The local exporter writes the marker last.
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='status/version.js?v='+Date.now();
    script.onload=()=>{script.remove();resolve(window.coimbraStatusVersion)};
    script.onerror=()=>{script.remove();reject(new Error('Missing local version'))};
    document.head.append(script);
  });
}
function scheduleCheck(){
  clearTimeout(refreshTimer);
  if(!document.hidden)refreshTimer=setTimeout(checkVersion,checkEvery*1000);
}
async function checkVersion(){
  if(checking||document.hidden)return;
  checking=true;
  let reloading=false;
  try {
    const version=await latestVersion();
    if(!version)throw new Error('Missing version');
    syncLabel.classList.remove('retry');
    syncLabel.textContent=syncText;
    if(version===currentVersion)return;
    if(document.hidden||printing||drag||Date.now()<editingUntil||getSelection()?.type==='Range'){
      syncLabel.textContent='Новые данные · обновим после просмотра';
      return;
    }
    const saved={path:location.href,time:Date.now(),view:rememberView()};
    sessionStorage.setItem(storageKey,JSON.stringify(saved));
    syncLabel.textContent='Обновляем сводку…';
    reloading=true;
    location.reload();
  } catch {
    syncLabel.classList.add('retry');
    syncLabel.textContent='Последняя сводка · повторим проверку через '+checkEvery+' с';
  } finally {
    checking=false;
    if(!reloading)scheduleCheck();
  }
}
resumeView();
syncLabel.textContent=syncText;
addEventListener('visibilitychange',()=>{
  clearTimeout(refreshTimer);
  if(!document.hidden)checkVersion();
});
scheduleCheck();
