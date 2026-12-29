'use strict'
const { records, areas, archive, cards, plans } = window.coimbraPhotos
const byId = new Map(records.map(p => [p.id, p]))
const $ = id => document.getElementById(id)
const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
function el(tag, text, cls) {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (cls) node.className = cls
  return node
}
function link(path, label) {
  const a = el('a',label)
  a.href = path
  a.target = '_blank'
  a.rel = 'noopener'
  return a
}
function photo(path, title, lazy = false) {
  const img = el('img')
  img.alt = title
  if (lazy) img.loading = 'lazy'
  img.src = path
  img.onerror = () => { img.alt = 'Нужен локальный файл · ' + title }
  return img
}
const source = p => '../../' + p.path.split('/').map(encodeURIComponent).join('/')
const archivePath = ref => '../../coimbra-timeline/images/' + archive[ref][0].split('/').map(encodeURIComponent).join('/')
const planPath = key => key === '1929' ? '../maps/mapa-portugal-coimbra-1929-vintage-map.jpg' : archivePath(key)
const shortcuts = new Map([
  ['Все сюжеты', () => true],
  ['Трамваи',p => /трамва|вагон|рельс|коле[ияю]/i.test(p.search)],
  ['Фасады и лавки',p => /фасад|лавк|магазин|балкон|маркиз|витрин|вывеск/i.test(p.search)],
  ['Сносы и стройки',p => /снос|разбор|стройк|котлован|разобран|расчищ|падение|реставраци/i.test(p.search)],
  ['Сады и вода',p => /сад|фонтан|дерев|каскад|мостик|рек[иуеа]|Мондегу|аллея/i.test(p.search)],
  ['Варианты кадра',p => p.variant],
  ['Есть в фототеке',p => p.ref],
  ['Связано с Chiado',p => p.chiado],
  ['Повторная сверка',p => p.before],
  ['С планом',p => p.plan],
  ['Уточнить место',p => p.place !== 'Опознано']
])
let topic = 'Все сюжеты', selection = [], current, match
const viewer = $('viewer')
for (const [k,v] of Object.entries(areas)) $('area').add(new Option(v,k))
for (const [label] of shortcuts) {
  const button = el('button',label)
  button.dataset.topic = label
  button.onclick = () => { topic = label; render() }
  $('shortcuts').append(button)
}
const filters = ['query','area','place','batch']
const query = new URLSearchParams(location.search)
for (const k of filters) if (query.has(k)) $(k).value = query.get(k)
if (shortcuts.has(query.get('topic'))) topic = query.get('topic')
function remember() {
  const url = new URL(location.href)
  for (const key of filters) {
    if ($(key).value) url.searchParams.set(key,$(key).value)
    else url.searchParams.delete(key)
  }
  if (topic === 'Все сюжеты') url.searchParams.delete('topic')
  else url.searchParams.set('topic',topic)
  url.hash = current ? current.code + (match ? '/' + match : '') : ''
  try { history.replaceState(null,'',url) } catch { /* local file with restricted history */ }
}
const unitOf = p => window.pictureUnits.get(p.code)
const primary = p => unitOf(p)?.main || p.code
const unique = list => [...new Set(list.map(primary))].map(code => byId.get(Number(code.slice(1))))
function tile(p) {
  const card = el('article'), open = el('button','','open'), body = el('div','','body')
  open.setAttribute('aria-label','Открыть ' + p.code + ' · ' + p.title)
  open.append(photo(source(p),p.title,true))
  open.onclick = () => display(p)
  const meta = el('div','','meta')
  meta.append(el('span',p.code + ' · ' + p.kind),el('span',p.place,p.place === 'Опознано' ? '' : 'unsure'))
  body.append(meta,el('h3',p.title),el('p',p.note))
  const extra = [p.date,p.variant?.at(-1),p.ref,p.plan && (p.mark ? 'Отметка на плане' : 'План для сверки')].filter(Boolean).join(' · ')
  if (extra) body.append(el('div',extra,'small'))
  const unit = unitOf(p)
  if (unit) {
    for (const v of unit.items.slice(1)) {
      const other = byId.get(Number(v.id.slice(1)))
      if (v.copy) {
        body.append(el('div',other.code + ' · ' + other.w + ' × ' + other.h + ' · ' + v.copy,'small'))
        continue
      }
      const button = el('button','','open')
      button.append(photo(source(other),other.title,true))
      button.onclick = () => display(other,p.code)
      body.append(button,el('div',other.code + ' · ' + other.title + ' · ' + other.w + ' × ' + other.h,'small'))
    }
  }
  card.append(open,body)
  return card
}
function render() {
  const words = normalize($('query').value).split(' ').filter(Boolean)
  const exact = records.find(p => p.code.toLowerCase() === $('query').value.trim().toLowerCase())
  selection = unique(records.filter(p => {
    if (exact && exact !== p) return false
    if (['area','place','batch'].some(key => $(key).value && $(key).value !== p[key])) return false
    const text = normalize(p.search)
    return shortcuts.get(topic)(p) && words.every(word => text.includes(word))
  }))
  for (const btn of $('shortcuts').children) btn.setAttribute('aria-pressed',String(btn.dataset.topic === topic))
  $('grid').replaceChildren(...selection.map(tile))
  $('empty').hidden = selection.length > 0
  $('export').disabled = selection.length === 0
  $('count').textContent = 'Снимки · ' + selection.length + ' из ' + unique(records).length + '     /     новых в выборке · ' + selection.filter(p => p.batch === 'Новые').length
  remember()
}
function figure(path, caption, mark) {
  const f = el('figure'), a = link(path,''), c = el('figcaption')
  const img = photo(path,caption)
  if (mark) {
    const sheet = el('span','','sheet'), ring = el('span','','ring')
    a.className = 'locator'
    ring.style.left = mark[0] + '%'
    ring.style.top = mark[1] + '%'
    img.onload = () => {
      sheet.style.setProperty('--ratio', img.naturalWidth / img.naturalHeight)
      sheet.append(ring)
    }
    sheet.append(img)
    a.append(sheet)
    caption += ' · кругом отмечен участок'
  } else a.append(img)
  c.append(link(path,caption + ' ↗'))
  f.append(a,c)
  return f
}
function display(p, second = '') {
  current = p
  const idx = selection.findIndex(x => primary(x) === primary(p))
  const options = new Map()
  if (p.ref) options.set(p.ref,{path:archivePath(p.ref),caption:'Фототека · ' + p.ref})
  if (p.plan) options.set(p.plan,{path:planPath(p.plan),caption:'План · ' + plans[p.plan],mark:p.mark})
  for (const ref of [p.compare,...(p.views || [])].filter(Boolean)) {
    options.set(ref,{path:archivePath(ref),caption:'Для сверки · ' + ref})
  }
  for (const id of p.related) {
    const other = byId.get(id)
    options.set(other.code,{path:source(other),caption:other.code + ' · ' + other.title})
  }
  match = options.has(second) ? second : ''
  const pictures = $('pictures')
  pictures.replaceChildren(figure(source(p),p.code + ' · ' + p.w + ' × ' + p.h + ' · оригинал'))
  if (match) {
    const {path,caption,mark} = options.get(match)
    pictures.append(figure(path,caption,mark))
  }
  $('position').textContent = idx < 0 ? p.code : (idx+1) + ' / ' + selection.length
  $('heading').textContent = p.title
  $('note').textContent = p.note
  $('flags').textContent = [p.code,p.areaName,p.place,p.kind,p.date].filter(Boolean).join(' · ')
  $('file').textContent = p.file
  const compare = $('compare')
  compare.replaceChildren()
  if (options.size) compare.append(el('strong','Сравнить','compareTitle'))
  for (const [key,option] of options) {
    const label = key === p.plan ? 'План · ' + plans[key].split(' · ')[0] : key
    const btn = el('button',label + (key === match ? ' ×' : ''))
    btn.title = option.caption
    btn.setAttribute('aria-pressed',String(match === key))
    btn.onclick = () => display(p,key === match ? '' : key)
    compare.append(btn)
  }
  const refs = $('refs')
  refs.replaceChildren()
  if (p.before) refs.append(el('span','Первая оценка · ' + p.before,'small'))
  if (p.src) refs.append(link(p.src[1],p.src[0]))
  if (p.tram) {
    refs.append(link('https://www.smtuc.pt/quem-somos/historia-dos-transportes-urbanos-em-coimbra/','История линий · SMTUC'))
    refs.append(link('https://www.ernstkers.nl/blog/coimbra-trams/','Маршруты по годам · Ernst Kers'))
  }
  if (p.variant) refs.append(el('span',p.variant.at(-1) + ' · ' + p.variant.slice(0,-1).map(id => byId.get(id).code).join(', '),'small'))
  if (p.sidecar) refs.append(link(encodeURIComponent(p.sidecar),'Исходная заметка'))
  if (p.ref) refs.append(link('../../catalog/index.html?q='+p.ref,'Запись фототеки · '+p.ref))
  if (match && match !== p.ref && archive[match]) refs.append(link('../../catalog/index.html?q='+match,'Источник · '+match))
  for (const n of p.chiado || []) refs.append(link('../cards/'+cards[n],'Сверить с Chiado № '+n))
  for (const slug of p.objects || []) refs.append(link('../../../data/cards/'+slug+'.json','Досье · '+slug))
  if (!viewer.open) viewer.showModal()
  viewer.scrollTop = 0
  remember()
}
function step(n) {
  if (selection.length) display(selection[(selection.findIndex(x => primary(x) === primary(current))+n+selection.length)%selection.length])
}
$('prev').onclick = () => step(-1)
$('next').onclick = () => step(1)
$('close').onclick = () => viewer.close()
viewer.onclose = () => { current = null; match = ''; remember() }
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') step(-1)
  if (event.key === 'ArrowRight') step(1)
}
$('filters').oninput = render
$('filters').onsubmit = e => { e.preventDefault(); render() }
$('filters').onreset = () => { topic = 'Все сюжеты'; setTimeout(render,0) }
$('export').onclick = () => {
  const table = [['Код','Файл','Ширина','Высота','Подборка','Место или тема','Привязка','Вид','Название','Наблюдения','Дата и основание','Фототека','Chiado','Досье','Сравнить','SHA-256','Первая оценка','Другие источники','План','Название плана','Участок X %','Участок Y %','Документ']]
  const exported=selection.flatMap(p=>unitOf(p)?.items.filter(v=>!v.copy).map(v=>byId.get(Number(v.id.slice(1))))||[p])
  for (const p of exported) table.push([p.code,p.file,p.w,p.h,p.batch,p.areaName,p.place,p.kind,p.title,p.note,p.date,p.ref,
    p.chiado?.join(', '),p.objects?.join(', '),p.related.map(id=>byId.get(id).code).join(', '),p.sha,
    p.before,[p.compare,...(p.views || [])].filter(Boolean).join(', '),p.plan,plans[p.plan],p.mark?.[0],p.mark?.[1],p.src?.[1]])
  const tsv = table.map(row => row.join('\t')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff',tsv],{type:'text/tab-separated-values;charset=utf-8'}))
  const a = el('a')
  a.href = url
  a.download = 'coimbra-photos.tsv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url),2000)
}
const [first,other] = location.hash.slice(1).split('/')
render()
const initial = records.find(p => p.code === first)
if (initial) display(initial,other)
