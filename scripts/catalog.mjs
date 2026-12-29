import { readFileSync, writeFileSync } from 'node:fs';

// Only this projection travels with the site. Never copy the local journal.
const input = readFileSync(new URL('../sites/catalog/usage-data.js', import.meta.url), 'utf8');
const records = JSON.parse(input.replace(/^window\.sourceUse=/, '').trim().replace(/;$/, ''));
const groups = ['Книги, статьи и документы', 'Фото и открытки', 'Планы и графика',
  'Сканы периодики', 'Страницы Се-Вельи', 'Страницы Лоурейру', 'Прочие изображения', 'Веб-страницы и справки'];
const privateText = /(?:https?|file|data|blob):|www\.|\\|\.\.\/|(?:^|\s)(?:sites|library|output|docs|catalog|public|data)\/|\S+@\S+\.[a-z]{2,}|[<>]/i;
const extension = /\.(?:pdf|jpe?g|png|tiff?|gif|webp|mp4|zip|html?|txt|md|djvu|docx?|json|tsv|csv|svg|img)\b/gi;

function label(value) {
  value = value?.replace(/(?:Imagem acedida em:\s*)?https?:\/\/\S+/gi, '');
  if (!value || privateText.test(value)) return '';
  return value.replace(extension, '').replace(/\s*\/\s*/g, ' · ').replace(/_/g, ' ').trim();
}

const rows = records.map(r => {
  const group = groups.indexOf(r.group);
  if (group < 0) throw new Error('Unknown source group: ' + r.group);
  const title = label(r.title);
  const info = [...new Set([...(r.codes ?? []), ...(r.info ?? [])].map(label).filter(Boolean))]
    .filter((s, i, all) => s !== title && !all.some((t, j) => j !== i && t.startsWith(s + ' · ')));
  const extracts = (r.entries ?? []).filter(e => e.result);
  const citations = r.citations ?? [];
  const objects = [...new Set([...extracts, ...citations].map(e => label(e.object)).filter(s => s && s !== title))];
  return { group, title, info, objects, copy: Boolean(r.files?.length), extracts: extracts.length, citations: citations.length };
});
const collator = new Intl.Collator('pt', { numeric: true });
rows.sort((a,b) => a.group - b.group || Number(!a.title) - Number(!b.title) || collator.compare(a.title, b.title));
const json = JSON.stringify(rows);
if (/[\/<>]|(?:https?|file|data|blob):/i.test(json) || extension.test(json)) throw new Error('Unsafe catalogue metadata');
writeFileSync(new URL('../public/catalog.json', import.meta.url), json + '\n');
console.log(rows.length, 'records,', rows.filter(r => r.copy).length, 'with copies,',
  rows.filter(r => r.extracts || r.citations).length, 'with extracts or citations,',
  rows.filter(r => !r.title).length, 'without public title');

