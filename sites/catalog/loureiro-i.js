'use strict';
(() => {
  const book=window.photoBook||window.loureiroBook;
  const {spreads,names,volume,title='Toponímia de Coimbra',root='../',start='titulo'}=book;
  const text=window.photoOCR||window.loureiroOCR||{};
  const $=id=>document.getElementById(id);
  const el=(name,s)=>{const a=document.createElement(name);a.textContent=s;return a};
  const clean=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
    .replace(/(\p{L})-\s*\n\s*(?=\p{L})/gu,'$1').replace(/[^\p{L}\d]+/gu,' ').trim();
  const sequence=spreads;
  const places=new Map(), shots=new Map();
  for(const [i,s] of sequence.entries()){
    for(const page of s.pages)places.set(page,i);
    shots.set(s.stamp,i);
    if(s.previous)shots.set(s.previous.stamp,i);
    if(s.alternate)shots.set(s.alternate.stamp,i);
  }
  const shortcuts={titulo:'Титул',rosto:'Выходные данные',explicacao:'Предисловие',terceira:'Третья часть'};
  const pageName=p=>book.labels?.[p]||shortcuts[p]||p;
  const pageRef=p=>'#p='+encodeURIComponent(p);
  const subject=s=>[...new Set(s.names),...s.figures].join(' · ')||s.title;
  const byName=names.flatMap(([label,refs])=>refs.map(p=>({p,label,type:'Указатель'})));
  const figures=spreads.flatMap(s=>s.figures.map((label,i)=>({p:s.figurePages?.[i]||s.pages.at(-1),label,type:'Иллюстрация'})));
  const list=sequence.map(s=>({p:s.pages[0],label:subject(s),type:s.note,pages:s.label}));
  const full=Object.entries(text).map(([p,[source,confidence]])=>({
    p,source:source.replace(/(\p{L})-\s*\n\s*(?=\p{L})/gu,'$1').replace(/\s+/g,' '),
    type:book.transcribed?.includes(p)?'Ручная расшифровка':confidence!=null&&confidence<60?'Распознавание · низкое качество':'Распознанный текст'
  }));
  const corpus=[...byName,...figures,...full];
  for(const row of corpus){
    row.key=clean(row.label||row.source);
    if(row.source)row.folded=row.source.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
  }
  let current=0,mode='names',zoom=1,angle=0,reading=false,photo;
  const stage=$('stage'),pic=$('image'),frame=$('frame'),notice=$('notice');
  const controls=[...document.querySelectorAll('[data-mode]')];
  function active(){
    for(const a of $('results').children){
      if(a.dataset.index===String(current))a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
  }
  function search(){
    const query=clean($('q').value), words=query.split(' ');
    const exact=/^\d+$/.test(query)?query:query.toUpperCase();
    let hits;
    if(!query)hits={names:byName,figures,pages:list}[mode];
    else{
      hits=corpus.filter(row=>words.every(w=>row.key.includes(w)));
      if(places.has(exact)){
        const s=sequence[places.get(exact)];
        hits.unshift({p:exact,label:subject(s),type:'Печатная страница'});
      }
    }
    for(const tab of controls)tab.setAttribute('aria-pressed',String(!query&&mode===tab.dataset.mode));
    const box=$('results');
    box.replaceChildren();
    $('count').textContent=query?(hits.length?'Найдено · '+hits.length:'Совпадений нет. Попробуйте часть названия.'):
      {names:book.indexLabel||names.length+' названий · все ссылки указателя',figures:book.figureLabel||figures.length+' иллюстраций',pages:'В книге снимков · '+spreads.length}[mode];
    const longest=words.reduce((a,b)=>a.length>=b.length?a:b);
    for(const row of hits){
      const a=el('a',''), idx=places.get(row.p);
      a.className='result';a.href=pageRef(row.p);a.dataset.index=idx;
      a.append(el('span',row.pages||pageName(row.p)));
      const title=el('span',row.label||'');
      if(row.source){
        const pos=row.folded.indexOf(longest),off=Math.max(0,pos-39),end=Math.max(off+115,pos+longest.length);
        title.textContent=(off?'…':'')+row.source.slice(off,pos);
        title.append(el('mark',row.source.slice(pos,pos+longest.length)),row.source.slice(pos+longest.length,end)+(end<row.source.length?'…':''));
      }
      title.lang='pt';
      const detail=row.type;
      if(detail&&(query||mode==='pages')){
        const sub=el('small',detail);sub.lang='ru';title.append(sub);
      }
      a.append(title);box.append(a);
    }
    box.scrollTop=0;active();
  }
  for(const tab of controls)tab.onclick=()=>{mode=tab.dataset.mode;$('q').value='';search()};
  $('q').oninput=search;
  $('q').onkeydown=e=>{if(e.key==='Enter')$('results').firstElementChild?.click()};
  function fit(){
    if(frame.hidden||!pic.naturalWidth)return;
    const spread=sequence[current];
    // The t1 phone wrote EXIF quarter-turns on upright spreads. Earlier single pages are sideways.
    const auto=Math.abs(photo.turn)===90&&(/\/t[12]\//.test(photo.path)||book.landscape&&spread.pages[0]!==start)&&pic.naturalWidth>pic.naturalHeight?0:photo.turn;
    const rotation=angle+auto, swap=rotation%180!==0;
    const width=swap?pic.naturalHeight:pic.naturalWidth,height=swap?pic.naturalWidth:pic.naturalHeight;
    const factor=Math.min(stage.clientWidth/width,stage.clientHeight/height)*zoom;
    const w=Math.floor(factor*width),h=Math.floor(factor*height);
    frame.style.width=w+'px';frame.style.height=h+'px';
    frame.style.marginTop=Math.max(0,(stage.clientHeight-h)/2)+'px';
    pic.style.width=(swap?h:w)+'px';pic.style.height=(swap?w:h)+'px';
    pic.style.transform='translate(-50%, -50%) rotate('+rotation+'deg)';
    $('status').textContent=Math.round(100*factor)+' % · '+width+' × '+height;
  }
  function magnify(ratio,x=.5,y=.5){
    const original=zoom;
    zoom=ratio?Math.max(1,Math.min(7,zoom*ratio)):1;
    const left=stage.scrollLeft+x*stage.clientWidth,top=stage.scrollTop+y*stage.clientHeight;
    fit();
    stage.scrollLeft=left*zoom/original-x*stage.clientWidth;
    stage.scrollTop=top*zoom/original-y*stage.clientHeight;
  }
  $('plus').onclick=()=>magnify(1.45);
  $('minus').onclick=()=>magnify(1/1.45);
  $('fit').onclick=()=>magnify(0);
  $('rotate').onclick=()=>{angle=(angle+90)%360;fit()};
  pic.ondblclick=e=>{
    const rect=stage.getBoundingClientRect();
    magnify(zoom>1?0:2.4,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
  };
  function render(p,shot){
    current=places.get(p);
    const s=sequence[current];
    photo=s.alternate&&s.alternate.stamp===shot?s.alternate:s;
    $('jump').value=shortcuts[p]?'':p;
    $('jump').placeholder=shortcuts[p]?'Стр.':'';
    $('prev').disabled=current===0;$('next').disabled=current===sequence.length-1;
    $('title').textContent=s.label+(subject(s)!==s.label?' · '+subject(s):'');
    $('note').textContent=photo.note;
    $('number').textContent='Снимок '+(s.order+1)+' из '+spreads.length+' · '+photo.stamp;
    $('status').textContent='';
    $('source').href=root+photo.path;
    $('extra').hidden=!(s.extra||s.previous||s.alternate);
    if(s.alternate){
      $('extra').removeAttribute('target');
      $('extra').textContent=photo===s?'Другой кадр':'Основной кадр';
      $('extra').href=photo===s?'#foto='+s.alternate.stamp:pageRef(p);
    }else if(!$('extra').hidden){
      $('extra').textContent=s.previous?'Первый кадр ↗':'Текст крупнее ↗';
      $('extra').href=root+(s.extra||s.previous.path);
    }else $('extra').removeAttribute('href');
    const hasText=s.pages.some(page=>text[page]);
    $('read').disabled=!hasText;
    $('read').setAttribute('aria-pressed',String(reading&&hasText));
    $('read').textContent=reading&&hasText?'Фото':'Текст';
    for(const id of ['plus','minus','fit','rotate'])$(id).disabled=reading&&hasText;
    frame.hidden=true;notice.hidden=true;
    $('text').hidden=!reading||!hasText;stage.scrollTop=stage.scrollLeft=0;
    angle=0;zoom=1;
    if(reading&&hasText){
      const panel=$('text');
      const manual=s.pages.every(p=>book.transcribed?.includes(p));
      panel.replaceChildren(el('small',(manual?'Ручная расшифровка.':'Черновое распознавание.')+' Проверяйте имена, даты и цитаты по фотографии.'));
      for(const page of s.pages){
        if(!text[page])continue;
        const [body,conf]=text[page],para=el('p',body);
        panel.append(el('h2',pageName(page)+(conf!=null&&conf<60?' · низкая точность':'')));
        para.lang='pt';panel.append(para);
      }
    }else{
      pic.onload=()=>{
        if(sequence[current]!==s||!$('text').hidden)return;
        frame.hidden=false;fit();stage.scrollTop=stage.scrollLeft=0;
      };
      pic.onerror=()=>{
        if(sequence[current]!==s)return;
        notice.hidden=false;notice.textContent='Не удалось открыть оригинал. Проверьте путь к папке с фотографиями.';
      };
      pic.alt=title+' · '+volume+' · '+s.label;
      pic.src=root+photo.path;
    }
    active();
    document.title='Том '+volume+' · '+s.label+' · '+title;
  }
  function route(){
    const params=new URLSearchParams(location.hash.slice(1)||location.search);
    const shot=params.get('foto');
    let page=params.get('p')||(shot?sequence[shots.get(shot)]?.pages[0]:start);
    if(page&&!places.has(page))page=page.toUpperCase();
    if(!places.has(page)){
      render(start);
      $('note').textContent='Такой страницы или фотографии в описи нет.';
    }else render(page,shot);
  }
  function move(delta){
    const s=sequence[current+delta];
    if(s)location.hash=pageRef(s.pages[0]);
  }
  $('go').onsubmit=e=>{
    e.preventDefault();
    let p=$('jump').value.trim().toUpperCase();
    if(/^\d+$/.test(p))p=String(Number(p));
    if(places.has(p)){location.hash=pageRef(p);$('jump').blur()}
    else if(book.pageHint)$('note').textContent=book.pageHint;
    else $('note').textContent=volume==='I'?
      (p==='416'?'Между с. 415 и 417 пустой оборот.':'Введите номер печатной страницы от VII до XXXIV или от 1 до 426.'):
      (['308','309','310'].includes(p)?'После с. 307 идёт заголовок третьей части. Текст начинается на с. 311.':
       p==='426'?'Между с. 425 и 427 пустой оборот.':'Введите номер печатной страницы от 1 до 434.');
  };
  $('read').onclick=()=>{reading=!reading;route()};
  $('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return;
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();move(e.key==='ArrowRight'?1:-1);
    }
  });
  const resize=()=>{
    const barHeight = document.querySelector('.site-head')?.offsetHeight || 0;
    document.documentElement.style.setProperty('--header',(document.querySelector('header').offsetHeight+barHeight)+'px');
    fit();
  };
  addEventListener('hashchange',route);
  addEventListener('resize',resize);
  resize();route();search();
})();
