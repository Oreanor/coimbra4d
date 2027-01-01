"""Join the owner's photographs with the printed indexes of Sé-Velha, I, pp. 486–490."""
import csv
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
FOLDER = '../library/coimbra/book-photos/sevelha/'
READER = 'architecture/sevelha/tomo-i.html'
TITLE = 'A Sé-Velha de Coimbra'
CONTENTS = {
    3: 'Folha de rosto', 7: 'Dedicatória', 9: 'Praefatiuncula', 13: 'Epígrafes', 15: 'Exórdio',
    19: 'I · Antiguidade da Sé-Velha',
    49: 'II · Reconstrução do templo no século XII',
    79: 'III · A catedral de Santa Maria no século XIII',
    151: 'IV · Modificações ao longo de sete séculos',
    257: 'V · Restauro dos séculos XIX e XX',
    443: 'Notas documentais',
    445: 'Nota I · Construção do claustro',
    451: 'Nota II · Ampliação do adro por D. Jorge de Almeida',
    458: 'Nota III · Catedral e claustro no início do século XVIII',
    475: 'Nota IV · Bispos sepultados na Sé-Velha',
    479: 'Nota V · Dedicação da catedral',
    482: 'Notícia das estampas · autoria',
    484: 'Corrigenda',
    486: 'Índice I · Gravuras no texto',
    488: 'Índice II · Estampas',
    490: 'Índice III · Texto por capítulos e colofão',
}


def inventory():
    with (HERE / 'sevelha-i.tsv').open(encoding='utf-8-sig', newline='') as f:
        for row in csv.DictReader(f, delimiter='\t'):
            row['path'] = FOLDER + row['source']
            row['stamp'] = Path(row['source']).stem[-6:]
            row['pages'] = [p for p in (row['left'], row['right']) if p]
            row['label'] = ' · '.join(row['pages']) or 'Брак'
            if len(row['pages']) == 2 and all(p.isdigit() for p in row['pages']):
                row['label'] = '–'.join(row['pages'])
            row['figures'] = {row[s]: row['figure_'+s] for s in ('left', 'right') if row['figure_'+s]}
            yield row


def reader_data():
    rows = list(inventory())
    available = {p.name for p in (HERE.parent / FOLDER).glob('*.jpg')}
    expected = {r['source'] for r in rows}
    if expected - available:
        raise ValueError(f'Отсутствуют фотографии Sé-Velha: {sorted(expected - available)}')
    if len(expected) != len(rows) or any(r['status'] not in {'main', 'alternate', 'reject'} for r in rows):
        raise ValueError('Проверьте имена и типы кадров в sevelha-i.tsv')
    spreads = []
    alternates = {r['label']: r for r in rows if r['status'] == 'alternate'}
    if len(alternates) != sum(r['status'] == 'alternate' for r in rows):
        raise ValueError('Проверьте повторные снимки одного разворота в sevelha-i.tsv')
    labels = {'CAPA': 'Обложка', 'FIM': 'Колофон'}
    for r in rows:
        if r['status'] != 'main':
            continue
        page = max((int(p) for p in r['pages'] if p.isdigit()), default=0)
        section = next((name for n, name in reversed(CONTENTS.items()) if n <= page), TITLE)
        spread = dict(order=len(spreads), pages=r['pages'], path=r['path'], stamp=r['stamp'],
                      label=' · '.join(labels.get(p, p) for p in r['pages']) if labels.keys() & set(r['pages']) else r['label'],
                      title=section, names=[], figures=list(r['figures'].values()), figurePages=list(r['figures']),
                      turn=int(r['turn']), note=r['note'])
        if r['label'] in alternates:
            alt = alternates.pop(r['label'])
            spread['alternate'] = dict(path=alt['path'], stamp=alt['stamp'], turn=int(alt['turn']), note=alt['note'])
        spreads.append(spread)
    pages = [p for s in spreads for p in s['pages']]
    # The unnumbered title is opposite plate I. No page 6 is printed beside the portrait on III.
    if alternates or len(set(pages)) != len(pages) or [int(p) for p in pages if p.isdigit()] != [3, 4, 5, *range(7, 491)]:
        raise ValueError('Проверьте пагинацию первого тома Sé-Velha')
    inline = [f for s in spreads for f in s['figures'] if f.startswith('Fig. ')]
    plates = [p for p in pages if set(p) <= set('IVX')]
    if len(plates) != 29 or len(inline) != 30 or not {'88A','90A'} <= set(pages):
        raise ValueError('Сверьте листы с указателями на с. 486–489')
    return dict(title=TITLE, volume='I', start='CAPA', labels=labels, root='../../', landscape=True,
                indexLabel='Главы, приложения и указатели', figureLabel='30 рисунков и 29 отдельных таблиц',
                transcribed=['72','73','74','75','318','319'], pageHint='Введите страницу 7–490, 88A, 90A или таблицу I–XXIX.',
                names=[[name, [str(p)]] for p, name in CONTENTS.items()], spreads=spreads)


def ocr():
    path = HERE / 'sevelha-i-ocr.js'
    if not path.exists():
        return {}
    return json.loads(path.read_text('utf8').removeprefix('window.photoOCR=').strip().removesuffix(';'))


def publish():
    book = reader_data()
    payload = json.dumps(book, ensure_ascii=False, separators=(',', ':'))
    (HERE / 'sevelha-i-data.js').write_text('window.photoBook='+payload+';\n', 'utf8')
    return book


if __name__ == '__main__':
    print(len(publish()['spreads']), 'spreads,', len(ocr()), 'text pages')
