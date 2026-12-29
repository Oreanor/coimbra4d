// The later comparison has one record per source house, including the two
// members of a merger. A dotted outline in 1500 is an old position only.
const phases1500 = ['same','merge','restored','added','split','lost'];
const explanations1500 = {
  same: 'Совпадают все вершины плана в двух срезах и направление фасада.',
  merge: 'Два дома 1185 года занимают по половине одного дома 1500 года.',
  restored: 'Прежняя привязка выпала после пересмотра застройки. Дом вернули на свободный участок.',
  added: 'В свободном месте на той же улице добавлен дом с прежним контуром.',
  split: 'Обе половины прежнего участка заняты отдельными домами.',
  lost: 'Старая привязка осталась без подтверждения в новой модели.',
};
function medievalInfo(p) {
  byId('status').textContent = explanations1500[p.how] + (p.how === 'lost' ? ' Причина — ' + p.result + '.' : '');
  const labels = p.flags.map(f => f === 'фасад' ? p.inspected?.why || 'Улица указана по близости.' :
    f === 'высота пола' ? 'Изменение пола превышает 1,5 м.' :
    'Наибольшее пересечение контуров с соседним домом — ' + num(Math.max(...p.overlap)) + ' м².');
  byId('warnings').textContent = labels.join(' ');
  reviewDetails(p);
  byId('levels').innerHTML = [p.old, ...p.next].map((h,i) =>
    '<tr class="' + (phase === Math.min(i,1) ? 'active' : '') + '"><th>' + (i ? 1500 : 1185) +
    '</th><td>' + typeOf(h) + '</td><td>' + num(h.w) + '</td><td>' + h.floors + '</td><td>' + num(h.floor) + '</td></tr>').join('');
  byId('prior').innerHTML = (p.quarry ? '<a href="../facts/coimbra-1185-1500.md#pedreira">Что известно о склоне Педрейра →</a> ' : '') +
    (p.mate ? '<a href="#' + p.mate + '">Другая половина · ' + p.mate + '</a> ' : '') +
    (p.earlier ? '<a href="kingdom.html#' + p.earlier + '">К исходному участку 1000 года →</a>' : '');
}
function inReview(p,value) {
  const c=p.inspected;
  if (!c) return false;
  return value==='checked' || (value==='manual' && !!c.individual) || (value==='resolved' && c.outcome==='снято') ||
    (value==='plan1857' && !!c.individual?.revisit?.plan1857) ||
    (value==='deeds' && !!c.individual?.revisit?.deeds) ||
    (value==='archive' && !!c.individual?.revisit?.archive) ||
    (value==='survey' && !!c.individual?.revisit?.survey) ||
    (value==='revisit' && !!c.individual?.revisit) ||
    (value==='terrain' && c.outcome==='согласуется с рельефом') ||
    (value==='open' && c.outcome==='нужна проверка') ||
    (value==='front' && p.flags.includes('фасад')) ||
    (value==='boundary' && c.initial.includes('контакт соседей')) ||
    (value==='rise' && p.flags.includes('высота пола'));
}
function walkInfo(m,trace,shots) {
  const w=trace.walk, r=m.revisit;
  if (!w || !r) return '';
  const patches=r.paving[phase].map(p=>medievalName(p.street)+' · '+p.before.toFixed(5).replace('.',',')+
    ' → '+p.after.toFixed(5).replace('.',',')+' м²').join('<br>');
  return '<p><strong>Условный проход · '+plans[phase].year+'</strong><br>'+medievalName(m.streets[phase])+
    ' · '+num(w.length)+' м от двери. '+(w.angle?'Поворот на '+Math.abs(w.angle)+'° '+(w.angle<0?'влево':'вправо')+'. ':'')+
    (w.grade==null?'Площадка уже на улице.':'Перепад от площадки '+num(w.delta)+' м, наибольший продольный уклон '+w.grade+'%.')+
    '</p><p>Пол над землёй у двери, м<br>'+shots(w.rise)+
    (r.error==null?'<br>Положения входа различаются.':'<br>Невязка между годами у двери до '+num(r.error)+' м.')+'</p>'+
    (patches?'<p>Покрытие под стенами<br>'+patches+'</p>':'')+
    (trace.junction?'<p>Третья точка на смежной ветке '+medievalName(trace.junction.name)+'.</p>':'')+
    '<p class="small">Голубая полоса показывает свободные 0,8 м в плане. Исторический проход и ступени не установлены.</p>'+
    '<a href="../facts/coimbra-1185-1500-36.md#n'+m.n+'">Сверка 36 домов · решение и источники</a>';
}
function manualInfo(c) {
  const m=c.individual;
  if (!m) return '';
  const trace=m.traces[phase];
  const shots=values=>values.map(v=>v==null?'×':num(v)).join(' / ');
  return '<p><strong>Дом № '+m.n+' из 56 · условно</strong><br>'+m.note+'</p>'+
    (m.revisit?.plan1857?'<p><a href="../facts/coimbra-1185-1500-14.md#n'+m.n+'">План 1857 года и протоколы · № '+m.n+
      '</a><br><span class="small">'+m.revisit.plan1857.source+'</span>'+
      (m.note===m.revisit.plan1857.note?'':'<br>'+m.revisit.plan1857.note)+'</p>':'')+
    (m.revisit?.deeds?'<p><a href="../facts/coimbra-1185-1500-17.md#n'+m.n+'">Рукописи и обмеры · № '+m.n+
      '</a><br><span class="small">'+m.revisit.deeds.source+'</span>'+
      (m.note===m.revisit.deeds.note?'':'<br>'+m.revisit.deeds.note)+'</p>':'')+
    (m.revisit?.archive?'<p><a href="../facts/coimbra-1185-1500-24.md#n'+m.n+'">Архивные дела · № '+m.n+
      '</a><br><span class="small">'+m.revisit.archive.source+'</span>'+
      (m.note===m.revisit.archive.note?'':'<br>'+m.revisit.archive.note)+'</p>':'')+
    (m.revisit?.survey?'<p><a href="../facts/coimbra-1185-1500-32.md#n'+m.n+'">Планы и раскопки · № '+m.n+
      '</a><br><span class="small">'+m.revisit.survey.source+'</span></p>':'')+
    walkInfo(m,trace,shots)+
    '<p>По краю улицы, м<br>Фасад '+shots(trace.rays)+'<br>Вход '+shots(trace.passage)+
    (trace.angle==null?'':'<br>Угол по крайним точкам '+num(trace.angle)+'°')+'</p>'+
    '<p class="small">× — выход не прослежен. Минус — покрытие заходит под фасад.</p>'+
    '<p><a href="../facts/coimbra-1185-1500-56.md#'+m.ref+'">'+m.place+' · первая сверка</a><br>'+
    '<span class="small">'+m.pages+'</span></p>'+
    '<p><a href="../../coimbra-timeline/dossiers/coimbra-1185-1500-56-'+Math.ceil(m.n/14)+
    '.png">С улицы и со двора · строка '+((m.n-1)%14+1)+'</a></p>';
}
function reviewDetails(p) {
  const box=byId('recheck'), c=p.inspected;
  box.hidden=!c;
  if (!c) { box.innerHTML=''; return; }
  const g=c.probes[phase], before=c.contacts[phase], after=p.overlap[phase];
  const edge=g.gap==null?'Строгая проверка выхода не пройдена.':'От входа до края ' + num(g.gap) + ' м.';
  const neighbour=c.adjacent[phase];
  const linked=phase ? marks.find(m=>m.next.some(h=>h.seed===neighbour)) : marks.find(m=>m.seed===neighbour);
  const other=after>.01 && neighbour ? ' Сосед ' + (linked?'<a href="#'+linked.seed+'">'+neighbour+'</a>':neighbour)+'.' : '';
  box.innerHTML='<strong>Повторная сверка · '+c.outcome+'</strong><p>Было — '+c.initial+'.</p>'+
    '<p>'+(c.changes.length?'Изменено — '+c.changes.join(' · '):'Геометрия сохранена')+'.</p>'+
    '<p>'+plans[phase].year+' · '+edge+' '+(g.rays?'Три замера в метрах — '+g.rays.map(v=>v==null?'×':num(v)).join(' / ')+'.':'')+'</p>'+
    (before||after?'<p>Наложение с соседом '+num(before)+' → '+num(after)+' м².'+other+'</p>':'')+
    (p.flags.includes('высота пола')?'<p>Разность полов '+num(p.next[0].floor-p.old.floor)+' м. Подъём земли в трёх точках — '+
      c.land.map(num).join(' / ')+' м. '+(c.matches?'Согласуется с рельефом.':'Рельеф объясняет только часть разницы.')+'</p>':'')+
    manualInfo(c)+'<div class="small">'+(closeUp?'Синяя точка показывает вход. '+(c.earlier?'Красный пунктир показывает прежнюю границу.':''):'Приблизьте участок, чтобы увидеть вход и границы.')+'</div>';
}
function reviewOverlay(p) {
  if (!closeUp || !p.inspected) return '';
  const c=p.inspected, {from,to}=c.probes[phase];
  const walk=c.individual?.traces[phase].walk;
  return (c.earlier?'<path class="priorLine" d="'+polygon(c.earlier)+'"/>':'')+
    (walk?'<path class="approach" d="'+d(walk.path)+'"/><path class="gateway" d="'+d(walk.path)+'"/>':
      from&&to?'<path class="gateway" d="'+d([from,to])+'"/>':'')+
    (from?'<circle class="gateway" cx="'+from[0]+'" cy="'+from[1]+'" r=".33"><title>Вход в '+plans[phase].year+' году</title></circle>':'');
}
function medievalMark(p,i) {
  if (phase && p.how === 'lost') return '<path class="mark lost dashed' + (i === current ? ' active' : '') +
    '" data-index="' + i + '" d="' + polygon(p.old.ring) + '"><title>' + street(p) + ' · ' + p.seed + '</title></path>';
  if (phase && p.how === 'merge' && i !== current && (marks[current].seed === p.mate || p.seed > p.mate)) return '';
  const shape = kingdomMark(p, i);
  if (!phase || p.how !== 'split') return shape;
  const [,front,back] = p.next[0].ring;
  return shape + '<path class="split" d="' + d([front,back]) + '"/>';
}
function medievalName(id) {
  const clean = id.replace(/-\d{3,4}(?=$|-)/, '');
  return names[id] || names[clean + '-900'] || clean.split('-').filter(Boolean).map((word,i) =>
    i && ['de','da','das','do','dos','e'].includes(word) ? word : word[0].toUpperCase()+word.slice(1)).join(' ');
}
