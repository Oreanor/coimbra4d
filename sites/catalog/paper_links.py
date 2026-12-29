"""Migrate newspaper links and refresh page references in an existing atlas."""
import csv
from pathlib import Path
import links

H = links.HERE
MARK = '/old/conimbricense/'
NEWS = 'sites/catalog/news/'

def rows(path):
    with path.open(encoding='utf-8-sig', newline='') as f:
        yield from csv.DictReader(f, delimiter='\t')

def main():
    table, script = H/'file-links.tsv', H/'file-links.js'
    old = [p.read_bytes() for p in (table, script)]
    papers = {r['path'].split(MARK)[1]: (links.DOCS/r['path']).resolve().relative_to(links.ROOT).as_posix()
              for r in rows(H/'files.tsv') if MARK in r['path']}
    assert len(papers) == 9855
    links.LINKS.clear()
    for r in rows(table):
        target, origin = r['target'], r['referenced_by']
        if MARK in target:
            if origin.startswith(NEWS):
                continue
            target = papers[target.split(MARK)[1]]
        links.LINKS[target, origin].update(r['lines_or_folder'].split(' | '))
    for name in ('index.tsv', 'verified.tsv'):
        for i, r in enumerate(rows(H/'news'/name), 2):
            target = papers[r['path'].split(MARK)[1]]
            assert '../'+target == r['path']
            links.LINKS[target, NEWS+name].add(str(i))
    assert sum(o == NEWS+'index.tsv' for _,o in links.LINKS) == 9854
    tmp, js = [p.with_suffix(p.suffix+'.papers.tmp') for p in (table, script)]
    with tmp.open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f, delimiter='\t', lineterminator='\n')
        writer.writerow(['target','referenced_by','lines_or_folder'])
        for (target, origin), positions in sorted(links.LINKS.items()):
            writer.writerow([target, origin, ' | '.join(sorted(positions, key=lambda x:(len(x),x)))])
    links.publish_links(js)
    assert old == [p.read_bytes() for p in (table, script)], 'Concurrent update, retry'
    tmp.replace(table)
    js.replace(script)
    print('Newspaper references', sum(MARK in t for t,o in links.LINKS))

if __name__ == '__main__':
    main()
