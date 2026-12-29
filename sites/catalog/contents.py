"""Index native PDF outlines and printed contents. Never substitute a printed folio for a PDF page."""
import gzip
import json
import re
from collections import Counter
from crosswalk import H, D, C, norm, rows, tsv

HEADER = re.compile(r'^(?:(?:indice|sumario|conteudo|contents|table of contents|sommaire|'
                    r'table des matieres|inhaltsverzeichnis|sommario|оглавление|содержание)'
                    r'(?: geral| general| dos capitulos| de materias| do volume| das materias)?)(?: \d{1,3})?$')
ENTRY = re.compile(r'(.{3,190}?)(\s*[.·…_]{2,}\s*|\s+)([1-9]\d{0,3})\s*\.?$')
GENERIC = re.compile(r'^(?:(?:pag(?:e|ina)?s?|p|img|scan|fol(?:ha)?|slide|diapositivo|'
                     r'untitled|untitled section|untitled document|document|bookmark|sem titulo|'
                     r'microsoft word|book|section|blank page|pagina em branco) ?\d*|[0-9ivxlcdm ]+)$')


def usable(title):
    text = norm(title)
    return (3 <= len(text) <= 190 and len(re.findall('[a-zа-я]', text)) >= 3
            and not GENERIC.fullmatch(text) and not re.search(r'\.(pdf|indd|docx?|jpe?g|tiff?|png|bmp)\b', title, re.I)
            and not re.search(r'https?://|\\|_\d{4}|_Im\d|[.·]{4}|[\x00-\x08]',title)
            and not re.match(r'^(?:model|paginas? principales\d*|p a g i n a|a{4,}|untitled.*|(?:front |back )?cover|capa|contracapa|encadernacao|folha em branco|rosto|anterrosto|blank|estampa \d+)$',text)
            and not re.search(r'^[;,]|(?:\bp\.\s*\d+.*){2}',title))


def bookmarks(path, count):
    import pypdfium2 as pdf
    with pdf.PdfDocument(D / path) as doc:
        for mark in doc.get_toc():
            dest = mark.get_dest()
            index = dest.get_index() if dest else None
            if index is None or not 0 <= index < count:
                continue
            title = ' '.join(mark.get_title().strip('\u200e\u200f').replace('\x00', '').split())
            if usable(title):
                yield ('bookmark', index+1, '', '', title)


def printed(pages):
    """Keep the index sheet as evidence, including when its entries cannot be parsed."""
    prev = -1
    for n, text in enumerate(pages, 1):
        if not text or len(text) < 35:
            continue
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        head = next((line for line in lines[:9] if len(line) < 55 and HEADER.fullmatch(norm(line))), '')
        if not head and n != prev + 1 and not re.search(r'[.·…_]{3,}\s*\d', text):
            continue
        if not head and re.search(r'\b(?:indice|lista|list of|table) (?:de |das? |dos? |of )?'
                                  r'(?:figuras|ilustracoes|figures|tabelas|tables|quadros|mapas|graficos)', norm(text[:300])):
            continue
        found = []
        dotted = 0
        for line in lines:
            match = ENTRY.fullmatch(line)
            if not match:
                continue
            name, sep, number = match.groups()
            title = ' '.join(name.strip(' .·…_-').split())
            if not usable(title) or re.match(r'^(?:fig(?:ura)?|estampa|tab(?:ela)?|quadro|plate|foto|grafico)\s*\d',norm(title)):
                continue
            if int(number) > 1600 or title.count('...') or re.search(r'[,;:]$',title):
                continue
            dotted += bool(sep.strip())
            found.append((title, int(number)))
        up = sum(b[1] >= a[1] for a, b in zip(found, found[1:]))
        if len(found) < 3 or up < .85*(len(found)-1) or (not head and n != prev+1 and dotted < 5):
            if head and len(lines) >= 5 and norm(head) not in ('sumario', 'conteudo'):
                yield ('index', '', n, '', head)
            continue
        prev = n
        for title, number in found:
            yield ('printed', '', n, number, title)


def contents(row, marks):
    with gzip.open(C / (row['sha256']+'.json.gz'), 'rt', encoding='utf8') as f:
        pages = json.load(f)['pages']
    seen = set()
    for entry in marks:
        key = (norm(entry[-1]), entry[1])
        if usable(entry[-1]) and key not in seen:
            yield entry
            seen.add(key)
    titles = {name for name, _ in seen}
    index = list(printed(pages))
    skip = {i[2] for i in index}
    # Require a unique heading near the top of a different physical sheet.
    starts = {}
    if index:
        for n, text in enumerate(pages, 1):
            if n not in skip and text:
                starts[n] = ' '+norm(text[:420])+' '
    for kind, _, sheet, folio, title in index:
        key = norm(title)
        if not usable(title) or (key in titles and kind != 'index'):
            continue
        page = ''
        if kind == 'printed' and len(key) >= 10:
            matches = [n for n, text in starts.items() if ' '+key+' ' in text]
            if len(matches) == 1:
                page = matches[0]
        if (key, sheet, folio) not in seen:
            yield (kind, page, sheet, folio, title)
            seen.add((key, sheet, folio))


def main():
    cache = C / 'outlines.json'
    outlines = json.loads(cache.read_text('utf8')) if cache.exists() else {}
    output = []
    for r in rows('pdf.tsv'):
        sha, path, count = r['sha256'], r['path'], int(r['pages'])
        if not count:
            continue
        if sha not in outlines:
            outlines[sha] = list(bookmarks(path, count))
        output.extend((path, *item) for item in contents(r, outlines[sha]))
    cache.write_text(json.dumps(outlines, ensure_ascii=False), 'utf8')
    tsv('contents.tsv', 'path kind pdf_page index_page printed_page title', output)
    print('Contents', len({x[0] for x in output}), 'PDFs', Counter(x[1] for x in output),
          'matched headings', sum(bool(x[2]) and x[1]=='printed' for x in output))


if __name__ == '__main__':
    main()
