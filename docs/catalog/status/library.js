// Optional reading tips for open tasks. These never create a question.
const tips=[
  {
    purpose:'Уточнить облик утраченных фасадов и церквей',
    year:'1934',place:'Альта до сноса',need:'Виды домов и дворов на Rua Larga',
    note:'Начните с указателя иллюстраций в томе о городе. Нужны старые снимки с подписями, на которых видны боковые фасады и дворы.',
    key:'Inventário Artístico de Portugal: Cidade de Coimbra',
    book:'Vergílio Correia e António Nogueira Gonçalves. Inventário Artístico de Portugal, vol. II — Cidade de Coimbra, 1947.',
    ask:'Índice das estampas, vistas da Alta e plantas das igrejas e conventos.',
    ref:'https://www.cm-coimbra.pt/wp-content/uploads/2019/06/Trabalhos-Arqueol%C3%B3gicos-Edif%C3%ADcio-sito-no-Largo-adjacente-ao-P%C3%A1tio-da-Inquisi%C3%A7%C3%A3o.pdf#page=9',
    file:'../coimbra-timeline/next/alta-1934-left.md'
  },{
    purpose:'Разделить строительные этапы по планам и фасадам',
    year:'1570–1777',place:'Коллегии Rua da Sofia',need:'Поэтажные планы и границы пристроек',
    note:'Планы помогут отличить первоначальные корпуса от поздних крыльев.',
    key:'Monumentos 25',
    book:'Monumentos, n.º 25. DGEMN, setembro de 2006.',
    ask:'Artigos de Walter Rossa e Rui Lobo sobre a Rua da Sofia e os colégios. Plantas do Colégio Novo, se as houver.',
    ref:'https://santacruz.ces.uc.pt/wp-content/uploads/2020/04/BIBLIOGRAFIA-Website-revista.pdf#page=4',
    file:'../coimbra-timeline/MODEL-PLAN.md'
  },{
    purpose:'Проверить опоры, пролёты и высоты берега',
    year:'100–1873',place:'Мосты через Мондегу',need:'Опоры, пролёты и башня у Portagem',
    note:'Ищем чертежи 1781 и 1848 годов. Страницы намечены по цитатам, проверьте по оглавлению.',
    key:'As Pontes de Coimbra que se afogaram no rio',
    book:'Jorge de Alarcão. As Pontes de Coimbra que se Afogaram no Rio, 2012. ISBN 978-989-8152-08-4.',
    ask:'Índice das figuras (pp. 105–107), pp. 15–24 e 54–68, em especial as figuras 34 e 40.',
    ref:'https://www.cm-coimbra.pt/wp-content/uploads/2014/07/Relatorio%20de%20Gestao%202013%20CD.pdf#page=347',
    file:'BRIDGE.md'
  },{
    purpose:'Проверить расположение звонницы 1312 года',
    year:'1500',place:'Санта-Круш',need:'Место звонницы 1312 года',
    note:'Нужен план ранней башни с привязкой к границе старого еврейского квартала.',
    key:'A Judiaria Velha de Coimbra e as Torres Sineiras',
    book:'Jorge de Alarcão. A Judiaria Velha de Coimbra e as Torres Sineiras de Santa Cruz, 2013.',
    ask:'Plantas com a localização e as medidas das torres.',
    file:'../coimbra-timeline/MODEL-PLAN.md'
  },{
    purpose:'Разделить обмеры и реконструкции высот',
    year:'1000–1500',place:'Стены и замок',need:'Разрезы башен и ворот с высотами',
    note:'Часть текста разобрана. Нужны листы с масштабом, отметками земли и датировкой участков.',
    key:'Fortificação de Coimbra',
    book:'Isabel Anjinho. Fortificação de Coimbra: das origens à modernidade. UC, 2016, três volumes. 10316/31013.',
    ask:'Anexos gráficos com plantas e cortes da muralha e do castelo.',
    ref:'https://www.rcaap.pt/v1/detail.jsp?id=oai:estudogeral.uc.pt:10316/31013',
    file:'facts/aeminium-qulumriya.md'
  },{
    object:'Обсерватория во дворе университета',purpose:'Привязка · дворы, университет, силуэт',
    year:'1777',place:'Обсерватория',need:'План временного павильона во дворе',
    note:'В архиве университета спросить «Planta do observatório provisório no Pátio das Escolas, 1775–1777». Чертежи 1799 года относятся к другому зданию.',
    file:'../coimbra-timeline/MODEL-PLAN.md'
  }
];
const gaps=questions.map(q=>{
  const i=tips.findIndex(t=>t.purpose===q.purpose&&(t.object?t.object===q.place:q.source.startsWith(t.key)));
  const tip=tips[i];
  const today=q.year||/^(Коимбра сегодня|Коимбра, участок)/.test(q.place);
  const rank=tip?i:q.year&&q.place==='Rua Velha'?6:today?9:8;
  return {...q,year:today?'2026':'Журнал',...tip,rank,
    need:tip&&!q.updated?tip.need:q.need,
    note:[tip?.note,q.note,tip&&!q.updated?q.need:'',q.purpose,q.where,q.result].filter(Boolean).join(' · ')};
}).sort((a,b)=>a.rank-b.rank);
const order=gaps.filter(g=>g.key&&wanted.some(title=>title.startsWith(g.key)));
$('orders').hidden=!order.length;
$('gapsList').innerHTML=gaps.map(g=>{
  const n=order.indexOf(g)+1;
  return `<details class="${n?'ask':''}">
    <summary><small>${g.year}</small><b>${esc(g.place)}</b><span title="${esc(g.need)}">${esc(g.need)}</span></summary>
    <div class="explanation">${esc(g.note)} ${g.file?`<a class="local" href="${g.file}">Основание ↗</a>`:''}
      ${n&&g.ref?`<a href="${g.ref}">Справка ↗</a>`:''}
      ${g.source?`<a class="local" href="usage.html?q=${encodeURIComponent(g.source)}">Журнал ↗</a>`:''}
    </div>
    ${n?`<div lang="pt"><b>${n}. ${esc(g.book)}</b><p>${esc(g.ask)}</p></div>`:''}
  </details>`;
}).join('');
let gapLimit=10;
const gapIndex=gaps.map(g=>norm([g.year,g.place,g.need,g.note,g.source,g.book].join(' ')));
function filterGaps(){
  const q=norm($('gapQuery').value);
  let count=0;
  Array.from($('gapsList').children).forEach((el,i)=>{
    const match=gapIndex[i].includes(q);
    el.hidden=!match||++count>gapLimit;
  });
  $('gapCount').textContent=count?'Показано '+Math.min(count,gapLimit)+' из '+count:q?'Совпадений нет':'Нет открытых вопросов';
  $('gapMore').hidden=count<=gapLimit;
  $('gapMore').textContent='Показать ещё '+Math.min(25,count-gapLimit);
}
$('gapQuery').oninput=()=>{gapLimit=10;filterGaps()};
$('gapMore').onclick=()=>{gapLimit+=25;filterGaps()};
filterGaps();
$('copy').onclick=async()=>{
  const text=[$('request').textContent,...order.map((g,i)=>`${i+1}. ${g.book}\n${g.ask}`)].join('\n\n');
  try {
    await navigator.clipboard.writeText(text);
    $('copyResult').textContent='Текст для библиотекаря скопирован.';
  } catch {
    const field=document.createElement('textarea');
    field.readOnly=true;
    field.value=text;
    field.rows=7;
    $('copyResult').replaceChildren('Скопируйте выделенный текст',field);
    field.select();
  }
};
$('print').onclick=()=>window.print();
let folded=[];
addEventListener('beforeprint',()=>{
  for(const d of document.querySelectorAll('.ask'))d.hidden=false;
  folded=[...document.querySelectorAll('.ask:not([open])')];
  for(const d of folded)d.open=true;
});
addEventListener('afterprint',()=>{for(const d of folded)d.open=false;filterGaps()});
