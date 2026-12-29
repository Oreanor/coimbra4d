"""Build display cards from the inventory. Keep citation IDs and original paths stable."""
import csv
import json
from pathlib import Path
from collections import defaultdict

ROOT = Path(__file__).resolve().parent
CAT = ROOT.parents[1] / 'catalog'
PREFIX = 'coimbra-timeline/images/'


def table(name):
    with (CAT / name).open(encoding='utf-8-sig', newline='') as f:
        yield from csv.DictReader(f, delimiter='\t')


def prepare(out, records, join):
    raw = {r['id']: r for r in records}
    hand = {r['path']: r['kind'] for r in table('tags-hand.tsv')}
    inferior = json.loads((ROOT / 'quality.json').read_text('utf8'))
    cards, units, extra = [], [], []
    for original in out:
        if not original['also']:
            cards.append(original)
            continue
        groups = defaultdict(list)
        kinds_by_hash = {}
        for o in [original, *original['also']]:
            r = raw[o['id']].copy()
            r.update({k: o.get(k) for k in ('file','width','height','sha1')})
            if r['file']:
                r['small'] = 'small/' + r['file'] + '.jpg'
                label = hand.get(PREFIX + r['file'])
                if label == 'открытка':
                    r['kind'] = 'postcard'
                if r.get('sha1'):
                    r['kind'] = kinds_by_hash.setdefault(r['sha1'], r['kind'])
            else:
                r['kind'] = original['kind']
            groups[r['kind']].append(r)
        for kind, group in groups.items():
            card = join(group) if len(groups)>1 else original.copy()
            card['kind'] = kind
            cards.append(card)
            seen, items = {}, []
            for o in [card, *card['also']]:
                if not o['file']:
                    continue
                path = PREFIX + o['file']
                item = dict(id=o['id'], path=path, thumb=PREFIX+'small/'+o['file']+'.jpg',
                            title=o.get('title'), w=o['width'], h=o['height'])
                if o.get('sha1') and o['sha1'] in seen:
                    item['copy'] = 'Точная копия ' + seen[o['sha1']]
                elif inferior.get(o['id']) in [v['id'] for v in items if not v.get('copy')]:
                    item['copy'] = 'Повтор в худшем качестве · ' + inferior[o['id']]
                if item.get('copy'):
                    o['copy'] = item['copy']
                if o.get('sha1'):
                    seen.setdefault(o['sha1'], o['id'])
                items.append(item)
            if len(items)>1:
                units.append(items)
            if items and card['id'] != original['id']:
                extra.append([kind,items[0],card.get('page'),card.get('year_from'),card.get('year_to'),card.get('holder')])
    duplicates = [r['paths'].split(' | ') for r in table('duplicates.tsv')]
    payload = json.dumps([units,extra,duplicates],ensure_ascii=False,separators=(',',':'))
    (CAT / 'picture-units.js').write_text('window.pictureData='+payload+';\n',encoding='utf8')
    print('Cards',len(cards),'split',len(extra),'groups',len(units),'redundant',sum('copy' in i for u in units for i in u))
    return cards
