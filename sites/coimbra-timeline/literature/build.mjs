// Makes the lists of literature from books.json and the sources kept in data/ and data/cards/.
//   node sites/coimbra-timeline/literature/build.mjs
// books.json: one line a book. s: read | part | plan | own | queue (получено, к разбору) | no; p: 1 first .. 3 last (only "no");
// file is relative to docs/. A local copy can have a reading task (w) before the first result (u).
// a author, t title, pt the title for the Portuguese sheet when t is in Russian, y year, g tags, u what we took, w what we want, l link, m pattern that finds it in the sources.
import fs from 'node:fs';
const here = new URL('.', import.meta.url), root = new URL('../../../', here);
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const books = read(new URL('books.json', here));
const cards = fs.readdirSync(new URL('data/cards/', root)).filter(f => f.endsWith('.json')).map(f => read(new URL('data/cards/' + f, root)));
const things = ['monuments', 'walls', 'streets', 'quarters', 'greens'].flatMap(f => read(new URL(`data/${f}.json`, root)).map(x => x.source || ''));
const name = c => c.name?.ru || c.name?.pt || c.id, STATE = {read: 'прочитано', part: 'есть у нас, прочитаны нужные страницы', plan: 'план или вид, работаем по снимку', own: 'бумажная книга владельца проекта', no: 'не достали'};
for (const b of books) {
  const m = b.m && new RegExp(b.m);
  b.cards = m ? cards.filter(c => (c.sources || []).some(s => m.test(s.title || ''))) : [];
  b.count = m ? things.filter(s => m.test(s)).length : 0;
}
const have = books.filter(b => b.s !== 'no'), usedBooks = have.filter(b => b.s !== 'queue'), queue = have.filter(b => b.s === 'queue'), want = books.filter(b => b.s === 'no');
const head = b => `**${b.a}. ${b.t}**${b.y ? `, ${b.y}` : ''}`, link = b => (b.file ? ` [${b.file.endsWith('.txt') ? 'Текст' : b.file.endsWith('.html') ? 'Читать' : b.file.endsWith('.jpg') ? 'Фото' : 'PDF'}](../../${b.file})` : '') + (b.l ? ` [ссылка](${b.l})` : '');
const where = b => [b.count && `записей в городе: ${b.count}`, b.cards.length && `карточки: ${b.cards.slice(0, 6).map(name).join(', ')}${b.cards.length > 6 ? ` и ещё ${b.cards.length - 6}` : ''}`].filter(Boolean).join('; ');
const used = b => `- ${head(b)} (${STATE[b.s]}).${link(b)}\n  - Взяли: ${b.u}${where(b) ? `\n  - Где видно: ${where(b)}.` : ''}${b.w ? `\n  - Ещё нужно: ${b.w}` : ''}\n  - Теги: ${b.g.join(', ')}.`;
const pending = b => `- ${head(b)}.${link(b)}
  - ${b.w}
  - Темы — ${b.g.join(', ')}.`;
const asked = b => `- [ ] ${head(b)}.${link(b)}\n  - Зачем: ${b.w}\n  - Теги: ${b.g.join(', ')}.`;
const ARCH = ['соборы и церкви', 'Се-Велья', 'монастыри', 'Санта-Круш', 'Санта-Клара', 'стены и замок', 'королевский дворец', 'колледжи и университет', 'рядовые дома', 'форум', 'история зданий', 'цвет и отделка'];
const REST = [...new Set(books.flatMap(b => b.g))].filter(g => !ARCH.includes(g)).sort((a, b) => a.localeCompare(b, 'ru'));
const theme = g => { const h = have.filter(b => b.g.includes(g)), n = want.filter(b => b.g.includes(g)); return `### ${g[0].toUpperCase() + g.slice(1)}\n\n${h.map(b => `- ${b.a}. ${b.t}${b.y ? `, ${b.y}` : ''}: ${b.s === 'queue' ? 'К разбору. ' + b.w : b.u}`).join('\n') || '- Своих источников по теме пока нет.'}${n.length ? `\n- **Спросить:** ${n.map(b => `${b.a}, ${b.t}`).join('; ')}.` : ''}\n`; };
const note = '<!-- Собрано из books.json и карточек: node sites/coimbra-timeline/literature/build.mjs. Руками не править. -->\n';
fs.writeFileSync(new URL('literature.md', here), `# Литература по Коимбре: что использовано и что спросить

${note}
Книг и планов в списке: ${books.length}. Есть у нас: ${have.length}. Не достали: ${want.length}.
[Журнал использования и повторных проверок](../../catalog/usage.html) · [Новые материалы 27 декабря](../../catalog/usage.html?q=archives)
По каждому зданию и месту отдельно: [objects.md](objects.md). Лист на португальском для библиотеки: [pedido.md](pedido.md).

«Прочитаны нужные страницы» значит, что всю книгу мы не читали. Поступление в библиотеку само по себе не подтверждает чтение. В журнале отдельно указаны задачи, выписки и страницы.

## Получены, к разбору · ${queue.length}

${queue.map(pending).join('\n')}

## 1. Использовано

${usedBooks.map(used).join('\n')}

## 2. Не достали, спросить в университете

${[1, 2, 3].map(p => `### ${['Сначала', 'Потом', 'Если останется время'][p - 1]}\n\n${want.filter(b => b.p === p).map(asked).join('\n')}`).join('\n\n')}

## 3. Если спросят по теме: архитектура

${ARCH.map(theme).join('\n')}
## 4. Если спросят по теме: остальное

${REST.map(theme).join('\n')}`);
const src = s => `${s.author ? `${s.author}. ` : ''}${s.title || ''}${s.year ? `, ${s.year}` : ''}${s.page ? `, ${s.page}` : ''}`.replace(/\s+/g, ' ');
const KIND = [['Прочитано', s => s.read !== 'quoted'], ['Только по чужим выдержкам', s => s.read === 'quoted']];
fs.writeFileSync(new URL('objects.md', here), `# Источники по зданиям и местам

${note}
Мест: ${cards.length}. Названия источников и вопросы оставлены на языке записи.

${cards.map(c => [name(c), c]).sort((a, b) => a[0].localeCompare(b[0], 'ru')).map(([n, c]) => `## ${n}${c.name?.pt && c.name.pt !== n ? ` (${c.name.pt})` : ''}\n\n${KIND.map(([t, f]) => { const l = [...new Set((c.sources || []).filter(f).map(src))]; return l.length ? `${t}:\n\n${l.map(x => `- ${x}`).join('\n')}\n` : ''; }).filter(Boolean).join('\n')}${(c.open || []).length ? `\nЧего не знаем:\n\n${c.open.map(x => `- ${typeof x === 'string' ? x : x.ru || x.en || JSON.stringify(x)}`).join('\n')}\n` : ''}`).join('\n')}`);
const cyr = /[А-Яа-яЁё]/, pt = b => [b.ptAuthor || b.a, b.pt || b.t.replace(/ \([^()]*[А-Яа-яЁё][^()]*\)/g, ''), cyr.test(b.y) ? '' : b.y].filter(Boolean).join(', ');
fs.writeFileSync(new URL('pedido.md', here), `# Coimbra ao longo do tempo: pedido de bibliografia

${note}
Estamos a fazer uma reconstituição digital da cidade de Coimbra em nove momentos: cerca de 100, 1000, 1185, 1500, 1660, 1777, 1873, 1934 e hoje. Procuramos as obras seguintes e tudo o que houver sobre os temas indicados no fim.

## Obras que não conseguimos consultar

${[...want].sort((a, b) => a.p - b.p).map(b => `- [ ] ${pt(b)}${b.l ? ` (${b.l})` : ''}`).join('\n')}

## Plantas e desenhos em tamanho original

- [ ] Guilherme Elsden, plantas de 1772-1773 (BGUC, Ms. 3377): todas as folhas
- [ ] J. C. Magne, planta da Alta, depois de 1777: as restantes folhas
- [ ] Isidoro Emílio Baptista, planta de 1845, 1:4000
- [ ] Francisque e César Goullard, planta de 1873-1874, 1:500, folha a folha
- [ ] José Baptista Lopes, levantamento de 1934, 1:1000, e os dois álbuns de fotografia aérea
- [ ] Sé Velha: desenhos de 1962 em tamanho original e levantamento por laser, se existir

## Temas sobre os quais temos pouco

- [ ] Casas correntes por volta de 1660: chaminés, vidros, varandas, cores
- [ ] Coimbra islâmica: casas, ruas e banhos
- [ ] Traçado e pavimento das ruas antes de 1772
- [ ] Muralhas: altura, torres e portas
- [ ] Rio Mondego: margens, cais e pontes antes de 1873
- [ ] Vegetação antiga do vale: pólen, hortas, olivais
- [ ] Alturas da capela-mor e da sacristia de Santa Cruz
- [ ] Fotografias da cidade anteriores a 1870

## Obras e plantas que já temos

${have.map(b => `- ${pt(b)}`).join('\n')}
`);
const left = books.filter(b => cyr.test(pt(b))); if (left.length) throw new Error('no Portuguese title: ' + left.map(b => b.a).join(', '));
console.log(books.length, 'books;', have.length, 'have,', want.length, 'want; found nowhere:', books.filter(b => b.m && !b.count && !b.cards.length).map(b => b.a + ' ' + b.y).join(' | '));
