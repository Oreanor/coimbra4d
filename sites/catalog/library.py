"""Build the browsable library from the complete archive inventory."""
import os
from collections import Counter
from pathlib import Path
from urllib.parse import quote

catalog = Path(__file__).resolve().parent
docs = catalog.parent
library = docs.parent / 'library'
scopes = dict(coimbra='Коимбра', conimbriga='Конимбрига', centro='Центр Португалии',
              portugal='Португалия', other='Другие территории', mixed='Несколько территорий',
              unknown='Территория не уточнена')
folders = {
    "Коимбра": "coimbra",
    "Конимбрига": "conimbriga",
    "Центр Португалии": "centro",
    "Португалия": "portugal",
    "Другие территории": "other",
    "Несколько территорий": "mixed",
    "Территория не уточнена": "unknown",
    "Альбом": "albums",
    "Архивная опись": "archival-inventories",
    "Архивы": "archives",
    "Веб-страницы": "web",
    "Векторная графика": "vector-graphics",
    "Видео": "videos",
    "Газеты": "newspapers",
    "Геоданные": "geodata",
    "Глава": "chapters",
    "Гравюры": "engravings",
    "Данные": "data",
    "Диссертации": "dissertations",
    "Документ": "documents",
    "Живопись": "paintings",
    "Журналы": "journals",
    "Заметка": "notes",
    "Изображения": "images",
    "Иллюстрация": "illustrations",
    "Карты": "maps",
    "Каталог": "catalogs",
    "Книги": "books",
    "Литография": "lithographs",
    "Опись": "inventories",
    "Опись домов": "house-inventories",
    "Ортофото": "orthophotos",
    "Открытки": "postcards",
    "Отчёт": "reports",
    "Ошибка веб-страницы": "web-errors",
    "Ошибка загрузки": "download-errors",
    "Паспорт ремонта": "repair-records",
    "Планы": "plans",
    "Предмет": "objects",
    "Прочее": "other",
    "Публикации": "publications",
    "Публикация": "individual-publications",
    "Путеводитель": "guidebooks",
    "Рисунки": "drawings",
    "Скан": "scans",
    "Служебные файлы": "support-files",
    "Справка": "references",
    "Статьи": "articles",
    "Тексты": "texts",
    "Указатель иллюстраций": "illustration-indexes",
    "Указатель названий": "name-indexes",
    "Фото книги": "book-photos",
    "Фотографии": "photos",
}
folders = {
    "Коимбра": "coimbra",
    "Конимбрига": "conimbriga",
    "Центр Португалии": "centro",
    "Португалия": "portugal",
    "Другие территории": "other",
    "Несколько территорий": "mixed",
    "Территория не уточнена": "unknown",
    "Альбом": "albums",
    "Архивная опись": "archival-inventories",
    "Архивы": "archives",
    "Веб-страницы": "web",
    "Векторная графика": "vector-graphics",
    "Видео": "videos",
    "Газеты": "newspapers",
    "Геоданные": "geodata",
    "Глава": "chapters",
    "Гравюры": "engravings",
    "Данные": "data",
    "Диссертации": "dissertations",
    "Документ": "documents",
    "Живопись": "paintings",
    "Журналы": "journals",
    "Заметка": "notes",
    "Изображения": "images",
    "Иллюстрация": "illustrations",
    "Карты": "maps",
    "Каталог": "catalogs",
    "Книги": "books",
    "Литография": "lithographs",
    "Опись": "inventories",
    "Опись домов": "house-inventories",
    "Ортофото": "orthophotos",
    "Открытки": "postcards",
    "Отчёт": "reports",
    "Ошибка веб-страницы": "web-errors",
    "Ошибка загрузки": "download-errors",
    "Паспорт ремонта": "repair-records",
    "Планы": "plans",
    "Предмет": "objects",
    "Прочее": "other",
    "Публикации": "publications",
    "Публикация": "individual-publications",
    "Путеводитель": "guidebooks",
    "Рисунки": "drawings",
    "Скан": "scans",
    "Служебные файлы": "support-files",
    "Справка": "references",
    "Статьи": "articles",
    "Тексты": "texts",
    "Указатель иллюстраций": "illustration-indexes",
    "Указатель названий": "name-indexes",
    "Фото книги": "book-photos",
    "Фотографии": "photos",
}
fallback = {
    'jpg jpeg png gif webp tif tiff img bmp': 'Изображения',
    'pdf djvu epub': 'Публикации', 'htm html': 'Веб-страницы',
    'md txt doc docx': 'Тексты', 'mp4 mov': 'Видео', 'svg': 'Векторная графика',
    'gpkg geojson kml': 'Геоданные', 'zip gz rar': 'Архивы',
    'csv tsv json xml npz xlsx': 'Данные', 'py sh js css': 'Служебные файлы'
}
extensions = {ext: label for group,label in fallback.items() for ext in group.split()}
labels = dict(zip('книга статья фото карта план рисунок газета журнал диссертация гравюра открытка изображение текст веб-страница'.split(),
                  'Книги Статьи Фотографии Карты Планы Рисунки Газеты Журналы Диссертации Гравюры Открытки Изображения Тексты Веб-страницы'.split()))


names = {slug: name for name,slug in folders.items()}
counts = Counter()
for base, dirs, files in os.walk(library):
    parts = Path(base).relative_to(library).parts
    if files:
        area, category = parts[:2]
        counts[names[category], scopes[area]] += len(files)

def cell(category,scope):
    n = counts[category,scope]
    if not n:
        return '<td>·</td>'
    path = quote(folders[scope]+'/'+folders[category])
    return f'<td><a href="../../library/{path}/">{n}</a></td>'

table = ['<details open style="margin:18px 0"><summary style="cursor:pointer;font-weight:600">Библиотека по территориям и видам материалов · '+str(sum(counts.values()))+' файлов</summary>',
         '<div style="overflow:auto;max-height:45vh"><table style="width:100%;text-align:right;font-variant-numeric:tabular-nums"><thead style="position:sticky;top:0;background:var(--bg)"><tr><th>Вид материала</th>']
table.extend(f'<th>{name}</th>' for name in scopes.values())
table.append('<th>Всего</th></tr></thead><tbody>')
for category in sorted({c for c,s in counts}):
    table.append(f'<tr><th style="text-align:left">{category}</th>')
    table.extend(cell(category,s) for s in scopes.values())
    table.append(f'<td>{sum(counts[category,s] for s in scopes.values())}</td></tr>')
table.append('<tr><th>Итого</th>')
for scope in scopes.values():
    table.append(f'<th>{sum(v for (c,s),v in counts.items() if s==scope)}</th>')
table.append(f'<th>{sum(counts.values())}</th></tr></tbody></table></div><small>Сканы страниц и сопроводительные файлы учтены отдельно. Числа открывают папки локальной библиотеки.</small></details>')
page = docs.parent / 'sites/catalog/index.html'
html = page.read_text('utf8')
start = html.index('<details open style="margin:18px')
end = html.index('</details>',start)+len('</details>')
page.write_text(html[:start]+'\n'.join(table)+html[end:], encoding='utf8')
print(sum(counts.values()))
