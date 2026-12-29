"""Draws the castle of Coimbra from volumes.json, survey.json and context.json (streets and neighbours):
castelo-coimbra-castelo-coimbra-plan-<year>.png for the nine years, castelo-coimbra-side.png (silhouettes at one scale) and castelo-coimbra-ground.png (the hill then and now).
Run: python -I -X utf8 draw.py [year ... | side | ground]      numpy and PIL only."""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageFilter
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
load = lambda f: json.load(open(os.path.join(HERE, f), encoding='utf8'))
V, S, C = load('volumes.json'), load('survey.json'), load('context.json')
NOTE = V['notes']
YEARS = (100, 1000, 1185, 1500, 1660, 1777, 1873, 1934, 2026)
SS = 2                                   # drawn twice as large, then made smaller: smooth edges
FD = 'C:/Windows/Fonts/'
def font(px, bold=False): return ImageFont.truetype(FD + ('arialbd.ttf' if bold else 'arial.ttf'), int(px * SS))
INK, SOFT, PAPER = (38, 34, 30), (112, 104, 96), (252, 250, 245)
COL = {'tower': (150, 52, 38), 'wall': (178, 112, 58), 'house': (201, 142, 122), 'garden': (128, 140, 92), 'water': (70, 128, 178),
       'obs': (212, 174, 84), 'arch': (206, 112, 40), 'heap': (150, 140, 128), 'statue': (92, 92, 104), 'town': (142, 128, 112), 'near': (206, 200, 190)}
KIND = {'castleKeep': 'tower', 'castleKeepStump': 'tower', 'castleTowerFive': 'tower', 'castleRoof': None, 'castleTower': 'tower', 'castleGatehouse': 'wall',
        'castleSouthBlock': 'wall', 'castleHouses': 'house', 'castleTank': 'water', 'observatoryBegun': 'obs', 'observatoryRoof': None, 'rubbleHeap': 'heap',
        'castleArchBlock': 'arch', 'castleChapel': 'house', 'statue': 'statue'}
R = lambda i: S[i].get('ring') or S[i]['line']
on = lambda e, y: e['from'] <= y and (not e.get('to') or y < e['to'])
def sure(id, y):
    s = 'guess'
    for frm, c in NOTE[id].get('cls', []):
        if y >= frm: s = c
    return s

# ── the sheet ──
X0, X1, Z0, Z1, K = 171, 323, 66, 190, 7.6          # the window in metres; pixels to a metre
LEFT, RIGHT, TOP, BOT = 330, 330, 128, 156
PW, PH = int((X1 - X0) * K), int((Z1 - Z0) * K)
W, H = LEFT + PW + RIGHT, TOP + PH + BOT
P = lambda p: ((LEFT + (p[0] - X0) * K) * SS, (TOP + (p[1] - Z0) * K) * SS)

class Sheet:
    def __init__(s, w, h, paper=PAPER):
        s.w, s.h = w * SS, h * SS
        s.im = Image.new('RGB', (s.w, s.h), paper); s.d = ImageDraw.Draw(s.im)
        yy, xx = np.mgrid[0:s.h, 0:s.w]
        g = 9 * SS
        s.hatch = Image.fromarray((((xx + yy) % g) < 2.2 * SS).astype(np.uint8) * 255)
        s.dash = Image.fromarray(((((xx + yy) // (6 * SS)) % 2) == 0).astype(np.uint8) * 255)
    def shape(s, mask, box, colour, how, line=None):
        """mask: an L picture of the box (x0,y0,x1,y1); how: sure | likely | guess"""
        x0, y0, x1, y1 = box
        edge = ImageChops.subtract(mask.filter(ImageFilter.MaxFilter(2 * SS + 1)), mask.filter(ImageFilter.MinFilter(3)))
        dark = line or tuple(int(c * .55) for c in colour)
        if how == 'sure': s.im.paste(colour, (x0, y0), mask)
        else:
            light = tuple(int(c + (255 - c) * (.52 if how == 'likely' else .86)) for c in colour)
            s.im.paste(light, (x0, y0), mask)
            h = ImageChops.multiply(mask, s.hatch.crop(box)); s.im.paste(colour, (x0, y0), h)
            if how == 'guess': edge = ImageChops.multiply(edge, s.dash.crop(box))
        s.im.paste(dark, (x0, y0), edge)
    def region(s, pts, pad):
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        b = (max(0, int(min(xs) - pad)), max(0, int(min(ys) - pad)), min(s.w, int(max(xs) + pad)), min(s.h, int(max(ys) + pad)))
        return b if b[2] > b[0] + 2 and b[3] > b[1] + 2 else None
    def poly(s, pts, colour, how='sure', line=None):
        b = s.region(pts, 4 * SS)
        if not b: return
        m = Image.new('L', (b[2] - b[0], b[3] - b[1])); ImageDraw.Draw(m).polygon([(x - b[0], y - b[1]) for x, y in pts], fill=255)
        s.shape(m, b, colour, how, line)
    def strip(s, pts, wide, colour, how='sure', gaps=(), extra=(), line=None):
        """a wall: a strip along pts; gaps: (point, direction, width, depth) cut out; extra: rings added"""
        b = s.region(list(pts) + [q for r in extra for q in r], wide + 4 * SS)
        if not b: return
        m = Image.new('L', (b[2] - b[0], b[3] - b[1])); d = ImageDraw.Draw(m); o = lambda p: (p[0] - b[0], p[1] - b[1])
        for i in range(len(pts) - 1):
            a, c = o(pts[i]), o(pts[i + 1]); l = math.hypot(c[0] - a[0], c[1] - a[1]) or 1
            n = (-(c[1] - a[1]) / l * wide / 2, (c[0] - a[0]) / l * wide / 2)
            d.polygon([(a[0] + n[0], a[1] + n[1]), (c[0] + n[0], c[1] + n[1]), (c[0] - n[0], c[1] - n[1]), (a[0] - n[0], a[1] - n[1])], fill=255)
            if 0 < i: d.ellipse((a[0] - wide / 2, a[1] - wide / 2, a[0] + wide / 2, a[1] + wide / 2), fill=255)
        for r in extra: d.polygon([o(q) for q in r], fill=255)
        for p, t, w, dp in gaps:
            q = o(p); u = (t[0] * w / 2, t[1] * w / 2); n = (-t[1] * dp / 2, t[0] * dp / 2)
            d.polygon([(q[0] + u[0] + n[0], q[1] + u[1] + n[1]), (q[0] - u[0] + n[0], q[1] - u[1] + n[1]), (q[0] - u[0] - n[0], q[1] - u[1] - n[1]), (q[0] + u[0] - n[0], q[1] + u[1] - n[1])], fill=0)
        s.shape(m, b, colour, how, line)
    def dashed(s, pts, colour, wide=1, on_=7, off=5, close=False):
        pts = list(pts) + ([pts[0]] if close else []); k = 0.0; period = (on_ + off) * SS
        for a, b in zip(pts, pts[1:]):
            l = math.hypot(b[0] - a[0], b[1] - a[1]); t = 0
            while t < l:
                ph = (k + t) % period; seg = (on_ * SS - ph) if ph < on_ * SS else (period - ph); e = min(l, t + seg)
                if ph < on_ * SS: s.d.line([(a[0] + (b[0] - a[0]) * q / l, a[1] + (b[1] - a[1]) * q / l) for q in (t, e)], fill=colour, width=int(wide * SS))
                t = e + 1e-6
            k += l
    def text(s, xy, t, px, colour=INK, bold=False, anchor='la', halo=None):
        kw = {'stroke_width': 3 * SS, 'stroke_fill': halo} if halo else {}
        s.d.text((xy[0], xy[1]), t, font=font(px, bold), fill=colour, anchor=anchor, **kw)
    def save(s, name):
        s.im.resize((s.w // SS, s.h // SS), Image.LANCZOS).save(os.path.join(HERE, name), optimize=True)

CAP = {
 100: ('Около 100 года', 'Замка нет. Открытая каменистая вершина на краю римского города.',
       'Построек этого времени здесь не найдено. Римские надгробия, вынутые в 1773 году из фундамента двора, говорят, что рядом хоронили. Самое древнее, что найдено, — яма раннего железного века (VIII–VI века до н. э.) у будущих ворот.'),
 1000: ('Около 1000 года', 'Замка ещё нет — только городская стена и ворота.',
        'Ни один текст и ни один раскоп не показывает здесь замка раньше XII века. Ворота Солнца названы в грамотах 1087 и 1088 годов; что они стояли именно здесь — обычное мнение, не доказательство. Кто и когда построил стену — спорят. Замок XI века, при графе Сиснанду, учёные предполагают, но это уже позже 1000 года.'),
 1185: ('1185 год', 'Главная башня, по мнению учёных, уже стоит. Замок маленький: башня, тесный двор, городская стена.',
        'Место и размер башни доказаны, век — мнение: по кладке её относят к XII столетию, но есть и надпись о «новой башне», начатой в 1374 году. Стены двора показаны как догадка: башня могла стоять и отдельно. Пятиугольная башня появится в 1198-м.'),
 1500: ('Около 1500 года', 'Замок в полную величину: две большие башни, два двора, внешняя стена.',
        'Башни, ворота и стены — по съёмке 1772 года. Башня Женщин и дом коменданта названы в смете 1573 года, их место — догадка. Южный двор есть только на гравюре 1598 года и, может быть, выдуман. Барбакан с юга назван в 1622 году, его линия — догадка.'),
 1660: ('1660 год', 'Замок ветшает и обрастает домами. К югу от него встала коллегия военных орденов.',
        'План снят в 1772 году, за 112 лет до сноса он вряд ли сильно менялся. Больших арок у ворот ещё нет: их построили в 1667-м. Зубцы пятиугольной башни уже обломаны — так на рисунке 1669 года.'),
 1777: ('1777 год', 'Замок снесён. На его месте брошенный первый этаж обсерватории.',
        'Главная башня срезана до пятой доли… и заделана внутрь постройки. Стройка остановилась в сентябре 1775 года. Из стен замка осталась южная.'),
 1873: ('1873 год', 'Та же недостроенная обсерватория, теперь при больнице.',
        'План больниц 1870–1884 годов рисует здесь закрытое здание и сушильню для белья на насыпи, где стояла пятиугольная башня. Были ли крыша и прачечная уже в 1873 году, точно не известно: мы показываем, что были.'),
 1934: ('1934 год', 'Больничная прачечная под черепицей, с кирпичной трубой. Внутри — низ главной башни.',
        'Арка и южная стена с зубцами ещё стоят: стену открыли в 1932 году, когда снесли дома перед ней. Всё это исчезнет между 1944 и 1956 годами.'),
 2026: ('Сегодня', 'Над землёй от замка здесь не осталось ничего.',
        'Под мостовой площади Дона Диниша лежит основание главной башни, до 1,5 м высотой (раскоп 2008 года). На углу Сан-Жерониму видна оборванная кладка арки. Холм срыт на 4–6 м, поэтому замок стоял выше нынешней мостовой.'),
}
CAP[1777] = (CAP[1777][0], CAP[1777][1], 'Главная башня срезана примерно до 6 м и оказалась внутри новой постройки. Стройка встала в сентябре 1775 года, крыши нет. Из стен замка уцелела южная. Дорога в город идёт под нижней аркой: её запирали на засов до осени 1836 года, потом снесли. Большую арку снесут в 1947-м.')
CAP[1660] = (CAP[1660][0], CAP[1660][1], 'Очертания взяты со съёмки 1772 года. Арок у ворот ещё нет: их построят в 1667-м. На рисунке 1669 года над крышами видны только две башни, без черепицы, зубцы пятиугольной обломаны. Поэтому Башня Женщин здесь под вопросом: после 1573 года бумаги того времени её не называют.')

def ru(v, n=1):
    t = f'{v:.{n}f}'.rstrip('0').rstrip('.') if n else str(int(round(v)))
    return t.replace('.', ',')
def label(e):
    n = NOTE[e['id']]; lv = n['levels']; h = lv['top'] - lv['foot']; g = '≈' if n['how']['height'] == 'G' else ''
    if 'size' in e:
        id = e['id']
        if id == 'castle-keep': return n['ru'], '16,2 × 16,2 м, высота 21,7 м; внутри водоём'
        if id == 'castle-five': return n['ru'], 'стороны 10–15,7 м, высота 22,9 м'
        if id == 'dom-dinis': return n['ru'], 'стоит с 1950 года или раньше'
        if id == 'castle-tower-women': return n['ru'], 'названа в 1573 году; место и размер неизвестны'
        a, b = sorted(e['size'][:2], reverse=True)
        return n['ru'], f"{ru(a, 0)} × {ru(b, 0)} м, высота {g}{ru(h, 0 if g else 1)} м"
    if e['id'] == 'castle-arch-great': return n['ru'], 'пролёт 10 м, проезд 10,2 м в высоту'
    if e['id'] == 'castle-south-court': return n['ru'], 'только на гравюре 1598 года; может быть, выдуман'
    if e['id'] == 'castle-outer-south': return n['ru'], 'назван в 1622 году; линия и высота — догадка'
    if e['id'].endswith('-early'): return n['ru'], 'догадка; высота ≈8 м'
    if e['id'] == 'castle-stub-east': return n['ru'], 'толщина 0,7 м, высота неизвестна'
    if e['id'] == 'castle-arch-low': return n['ru'], 'арка толщиной 4 м, с дверью; высота и южная опора — догадка'
    return n['ru'], f"толщина {ru(e['thick'])} м, высота {g}{ru(h, 0 if g else 1)} м"
SKIP = {'castle-five-roof', 'observatory-roof', 'castle-house-martins', 'castle-house-napoles', 'castle-house-telles', 'castle-house-college', 'castle-forewall-north', 'castle-old-wall-gate', 'castle-stub-west', 'castle-arch-low-pier', 'castle-yard-west-early'}
ANCHOR = {'castle-outer': (281, 131), 'castle-outer-south': (274, 159.3), 'castle-stub-east': (246, 148.6), 'castle-jeronimos-wall': (285, 118.2), 'castle-alcaide-house': (241.6, 134.4), 'castle-yard-south-early': (239, 137), 'castle-arch-low': (245.6, 96.4), 'castle-garden-wall': (281, 167.5), 'castle-court-west': (209.6, 105.9), 'castle-yard-west': (238.4, 113.2),
          'castle-old-wall': (254.3, 123.4), 'castle-ladeira-wall': (277, 128), 'castle-south-court': (219, 156), 'castle-forewall': (272.6, 144.7), 'castle-court-east': (233.2, 103.6),
          'castle-road-wall': (292, 133.4), 'castle-court-south': (206.5, 135.4), 'castle-arch-great': (216.2, 89.5), 'castle-town-gate': (246.6, 93.6), 'castle-town-gate-late': (246.6, 93.6), 'castle-sun-gate': (246.6, 93.6),
          'castle-house-barreto': (224.5, 103), 'castle-college-wall': (254, 163), 'castle-yard-south': (239, 137), 'castle-yard-east': (253, 134.6), 'castle-arch-block': (213.4, 97.6),
          'castle-gatehouse': (246, 104), 'castle-senhor-houses': (246.5, 98), 'castle-town-gate-inner': (237.4, 91), 'castle-tank': (254.5, 102.5), 'castle-south-block': (231, 147.4)}
RU_OVER = {'castle-house-barreto': ('Частные дома у стен', 'место по плану, высота ≈8 м')}
SIDE = {'castle-keep': 'L', 'castle-keep-stump': 'L', 'castle-lodging': 'R', 'castle-yard-south': 'R', 'castle-yard-east': 'R', 'castle-south-court': 'L', 'castle-alcaide-house': 'R', 'castle-yard-south-early': 'R', 'castle-stub-east': 'R', 'castle-south-block': 'L',
        'castle-arch-great': 'L', 'castle-arch-block': 'L', 'castle-court-east': 'L', 'castle-house-barreto': 'L', 'castle-town-gate-inner': 'R', 'castle-yard-west': 'R', 'castle-college-wall': 'R', 'observatory-begun': 'R'}

def details(s, y):
    """small things of the survey, drawn when their wall stands"""
    line = lambda i, c=INK, w=1: s.d.line([P(p) for p in R(i)] + [P(R(i)[0])], fill=c, width=w * SS)
    stands = {e['id'] for e in V['monuments'] + V['walls'] if on(e, y)}
    white = (255, 255, 255)
    if 'castle-keep' in stands: s.d.polygon([P(p) for p in S[3]['ring']], fill=(214, 232, 244), outline=INK, width=SS)
    if 'castle-court-west' in stands:
        for i in (15, 16): s.poly([P(p) for p in R(i)], COL['wall'], sure('castle-court-west', y))
        for i in (29, 30, 31): stair(s, R(i))
        for i in (23, 24, 25, 26, 27, 28):
            a, b = R(i); s.d.line([P(a), P(b)], fill=white, width=int(4.5 * SS)); s.d.line([P(a), P(b)], fill=INK, width=SS)
    if 'castle-gatehouse' in stands:
        for i in (34, 35, 36, 37): s.d.polygon([P(p) for p in R(i)], fill=(250, 244, 232), outline=INK, width=SS)
    if y >= 1573 and 'castle-court-west' in stands: s.poly([P(p) for p in S[32]['ring']], COL['house'], 'likely')
def stair(s, r):
    """treads across the long side of a four-cornered ring"""
    r = [P(p) for p in r[:4]]; L = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
    if L(r[0], r[1]) < L(r[1], r[2]): r = r[1:] + r[:1]
    s.d.polygon(r, fill=(250, 244, 232), outline=INK)
    n = max(3, int(L(r[0], r[1]) / (4.5 * SS)))
    for k in range(n + 1):
        t = k / n; s.d.line([(r[0][0] + (r[1][0] - r[0][0]) * t, r[0][1] + (r[1][1] - r[0][1]) * t), (r[3][0] + (r[2][0] - r[3][0]) * t, r[3][1] + (r[2][1] - r[3][1]) * t)], fill=INK, width=max(1, SS // 2))

def plan(y):
    s = Sheet(W, H); d = s.d
    fr = (LEFT * SS, TOP * SS, (LEFT + PW) * SS, (TOP + PH) * SS)
    d.rectangle(fr, fill=(241, 237, 226))
    # streets of the year
    for pas in (0, 1):
        for e in C['streets']:
            if not (e['from'] <= y and (e['to'] is None or y < e['to'])) or y in (1660, 1777) and e['id'].startswith('rua-de-sao-bento'): continue
            pts = [P(p) for p in e['line']]
            if e['kind'] == 'square': d.polygon(pts, fill=(255, 255, 255)); continue
            w_ = int(e['width'] * K * SS)
            if pas == 0: d.line(pts, fill=(214, 208, 194), width=w_ + 2 * SS, joint='curve')
            else: d.line(pts, fill=(255, 255, 255), width=w_, joint='curve')
        if y in (1660, 1777):                                 # the road of the survey, through the gate
            pts = [P(p) for p in [(323, 187), (319.8, 181.2), (314, 160)] + S[42]['line'] + [(238, 92.6), (226, 92), (214, 91)]]; d.line(pts, fill=(214, 208, 194) if pas == 0 else (255, 255, 255), width=int(6.5 * K * SS) + (2 * SS if pas == 0 else 0), joint='curve')
    # the rock edge
    if y < 1773 and y >= 100:
        r = R(45); q = [P(p) for p in r]
        for a, b in zip(q, q[1:]):
            l = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(l / (5 * SS)))
            for k in range(n):
                t = (k + .5) / n; x, z = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
                u = ((b[1] - a[1]) / l, -(b[0] - a[0]) / l); ln = (13 if k % 2 else 8) * SS
                cx, cz = P((258, 141)); sg = 1 if (x + u[0] - cx) ** 2 + (z + u[1] - cz) ** 2 > (x - cx) ** 2 + (z - cz) ** 2 else -1
                d.line([(x, z), (x + sg * u[0] * ln, z + sg * u[1] * ln)], fill=(168, 156, 136), width=SS)
    # neighbours
    if y >= 1565: s.poly([P(p) for p in next(t['ring'] for t in C['today'] if t['built'] == 1813)], COL['near'], line=(150, 142, 130))
    for h in C['houses']:
        if h['from'] <= y < h['to']: s.poly([P(p) for p in h['ring']], COL['near'], line=(150, 142, 130))
    if y == 2026:
        for t in C['today']:
            if t['built'] != 1813: s.poly([P(p) for p in t['ring']], COL['near'], line=(150, 142, 130))
    elif y < 2026:
        for t in C['today']:
            if t['built'] in (1946, 1956): s.dashed([P(p) for p in t['ring']], (150, 172, 196), 1, 5, 5, True)
    for e in C['walls']:
        if e['from'] <= y < (e['to'] or 9999):
            aq = e['kind'] == 'aqueduct'
            s.strip([P(p) for p in e['line']], (e['thick'] or 2) * K * SS, COL['water'] if aq else COL['town'], 'guess' if e['trust'] == 'guess' else 'likely' if not aq else 'sure')
    # the castle of 1772 as a ghost under later years
    if y >= 1777:
        for i in (1, 4): s.dashed([P(p) for p in R(i)], (150, 52, 38), 1.4, 6, 4, True)
        for id in ('castle-yard-north', 'castle-yard-south', 'castle-yard-west', 'castle-court-west', 'castle-outer') + (('castle-court-south',) if y == 2026 else ()):
            s.dashed([P(p) for p in next(w for w in V['walls'] if w['id'] == id)['line']], (196, 134, 118), 1.2, 6, 4)
    # volumes: gardens and walls, then houses, then towers
    ms = [e for e in V['monuments'] if on(e, y)]; ws = [e for e in V['walls'] if on(e, y)]
    prio = {'garden': 0, 'town': 1, 'castle': 2}
    big = lambda e: {'house': 0, 'water': 1, 'heap': 1, 'wall': 2, 'obs': 2, 'arch': 3, 'tower': 4, 'statue': 5}.get(KIND.get(e['kind']) or '', 0)
    def dw(w):
        c = COL['garden'] if w['kind'] == 'garden' else COL['arch'] if w['id'].startswith('castle-arch') else COL['wall']
        L = [P(p) for p in w['line']]; gaps = []; extra = []
        if w['kind'] == 'garden' and sure(w['id'], y) == 'guess': s.dashed(L, tuple(int(v * .7) for v in c), .6 * K, 9, 5); return
        for g in w['gates']:
            best = min(range(len(L) - 1), key=lambda i: segd(P(g['at']), L[i], L[i + 1])); a, b = L[best], L[best + 1]; l = math.hypot(b[0] - a[0], b[1] - a[1])
            if w['id'].startswith('castle-arch'): continue
            gaps.append((P(g['at']), ((b[0] - a[0]) / l, (b[1] - a[1]) / l), g['width'] * K * SS, 8 * K * SS))
        s.strip(L, max(w['thick'], .6) * K * SS, c, sure(w['id'], y), gaps, extra)
        for t in w['towers']:
            x, z = P(t['at']); r = t['size'] / 2 * K * SS
            s.poly([(x + r * math.cos(k * math.pi / 16), z + r * math.sin(k * math.pi / 16)) for k in range(32)], c, sure(w['id'], y))
    def dm(e):
        c = KIND.get(e['kind'])
        if c: s.poly([P(p) for p in NOTE[e['id']]['ring']], COL[c], sure(e['id'], y))
    for w in sorted(ws, key=lambda w: prio.get(w['kind'], 1)):
        if w['kind'] == 'garden': dw(w)
    for e in sorted(ms, key=big):
        if big(e) < 2: dm(e)
    for w in sorted(ws, key=lambda w: prio.get(w['kind'], 1)):
        if w['kind'] != 'garden' and not w['id'].startswith('castle-arch'): dw(w)
    for e in sorted(ms, key=big):
        if big(e) >= 2 and e['id'] != 'castle-keep-stump': dm(e)
    for w in ws:
        if w['id'].startswith('castle-arch'): dw(w)
    for e in ms:
        if e['id'] == 'castle-keep-stump': dm(e)
    if any(e['id'] == 'observatory-begun' for e in ms):       # the arcade
        r = S[67]['ring']; a, b, c_, d_ = r
        def piers(a, b, n):
            for k in range(n):
                t = (k + .5) / n; p = P((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); l = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / l * 1.2 * K * SS, (b[1] - a[1]) / l * 1.2 * K * SS)
                d.line([(p[0] - u[0], p[1] - u[1]), (p[0] + u[0], p[1] + u[1])], fill=(255, 255, 255), width=5 * SS)
        piers(a, b, 13); piers(b, c_, 5); piers(d_, a, 5)
    if y == 2026:                                            # what lies under the paving
        q = [P(p) for p in S[1]['ring']]
        for i, p in enumerate(q):
            if i == 3: continue
            for o in (q[i - 1], q[(i + 1) % 4]):
                l = math.hypot(o[0] - p[0], o[1] - p[1]); d.line([p, (p[0] + (o[0] - p[0]) / l * 34 * SS, p[1] + (o[1] - p[1]) / l * 34 * SS)], fill=(150, 52, 38), width=5 * SS)
        x, z = P((214.8, 83.4)); d.ellipse((x - 6 * SS, z - 6 * SS, x + 6 * SS, z + 6 * SS), fill=COL['arch'], outline=INK, width=SS)
        dm(next(e for e in ms if e['id'] == 'dom-dinis'))
    details(s, y)
    for b in ((0, 0, s.w, fr[1]), (0, 0, fr[0], s.h), (fr[2], 0, s.w, s.h), (0, fr[3], s.w, s.h)): d.rectangle(b, fill=PAPER)
    # names of the ground
    halo = (252, 250, 245); g = lambda p, t, px=17, c=SOFT, b=False: s.text(P(p), t, px, c, b, 'mm', halo)
    if y >= 1565: g((234, 75), 'Коллегия' if y < 2026 else 'Сан-Жерониму', 17); g((234, 78.4), 'Сан-Жерониму' if y < 2026 else 'стоит и сегодня', 17)
    if 1615 <= y < 1961: g((212, 176), 'Коллегия', 17); g((212, 179.4), 'военных орденов', 17)
    if 1150 <= y < 1773: g((240.8, 124.2), 'старый' if y >= 1300 else 'двор', 16, INK)
    if 1300 <= y < 1773: g((240.8, 127.2), 'двор', 16, INK); g((214.6, 111.6), 'новый двор', 16, INK)
    if y in (1000, 1185, 1500): g((187, 92), 'город', 18)
    if y == 100: g((226, 126), 'каменистая вершина', 18); g((226, 129.6), 'без построек', 18)
    if y == 1000: g((222, 126), 'здесь потом будет', 17); g((222, 129.4), 'замок', 17)
    if 900 <= y < 1773: g((234.5, 183), 'городская стена', 15)
    if y == 2026: g((250, 161), 'Математика'); g((290, 104), 'Монументальная'); g((290, 107.2), 'лестница'); g((184, 112.5), 'Руа Ларга')
    elif y >= 100: g((254, 178), 'сегодня: Математика', 15, (120, 146, 176))
    if y in (1777, 1873, 1934): g((258.6, 137.4), 'сушильня' if y != 1777 else 'здесь стояла', 15, INK); g((258.6, 140.6), 'на насыпи' if y != 1777 else 'пятиугольная башня', 15, INK)
    if y in (1185, 1500): g((304, 84), 'за город', 17)
    if y >= 1570 and y < 1958: g((301, 178), 'акведук', 16, (52, 98, 140))
    # names of the volumes in two columns
    items = []
    for e in ms + ws:
        if e['id'] in SKIP: continue
        t, m = RU_OVER.get(e['id']) or label(e)
        if e['id'] == 'castle-court-west': t, m = 'Ворота нового двора и две башенки', 'проход 2,3 м, башенки ≈11 м, стены ≈9 м'
        if e['id'] == 'castle-yard-west': m = 'проход 1,5 м; стена 13,9 м'
        if e['id'] == 'observatory-begun' and y >= 1870: t, m = 'Прачечная в недостроенной обсерватории', '56 × 24 м, стены 6,4 м, конёк крыши 9 м'
        if e['id'] == 'observatory-begun' and y == 1873: t, m = 'Недостроенная обсерватория', '56 × 24 м, стены 6,4 м; крыша — догадка'
        if e['id'] in ('castle-town-gate', 'castle-town-gate-late', 'castle-sun-gate'): m = 'проход 3,4 м, стена ≈9 м' if y > 1100 else 'вид неизвестен, показаны условно'
        ring_ = NOTE[e['id']].get('ring'); p = ANCHOR.get(e['id']) or (tuple(np.mean(ring_, axis=0)) if ring_ else e['line'][len(e['line']) // 2])
        if e['id'] == 'castle-keep-stump': p = (218, 122)
        if e['id'] == 'observatory-begun': p = (238, 121)
        items.append((e['id'], t, m, p, sure(e['id'], y)))
    if y == 100: items += [('g1', 'Яма раннего железного века', 'найдена в 2008 году у будущих ворот', (240.5, 94), 'sure'), ('g2', 'Римские надгробия', 'вынуты в 1773 году, место неточно', (240, 122), 'likely'), ('g3', 'Римский водопровод', 'догадка по ходу позднего акведука', (281, 137), 'guess')]
    if y == 2026: items += [('n1', 'Основание главной башни', 'под мостовой, до 1,5 м; три угла найдены', (224.0, 135.2), 'sure'), ('n2', 'След арки на стене', 'оборванная кладка видна и сейчас', (214.8, 83.4), 'sure'), ('n3', 'Пунктир: замок по съёмке 1772 года', 'над землёй его нет', (263, 133.8), 'sure')]
    cx = (X0 + X1) / 2 - 12 if y != 1777 else 240
    cols = {'L': [], 'R': []}
    for it in items: cols[SIDE.get(it[0]) or ('L' if it[3][0] < cx else 'R')].append(it)
    for side, c in cols.items():
        c.sort(key=lambda i: i[3][1]); n = len(c)
        if not n: continue
        hs = [len(wrap(i[1], 18, True, 292)) * 21 + len(wrap(i[2], 15, False, 300)) * 18 + 10 for i in c]
        ys = [TOP + (i[3][1] - Z0) * K for i in c]
        lo, hi = TOP + 26, TOP + PH - 30
        for _ in range(400):                                  # push apart
            for k in range(n - 1):
                g_ = (hs[k] + hs[k + 1]) / 2 - (ys[k + 1] - ys[k])
                if g_ > 0: ys[k] -= g_ / 2; ys[k + 1] += g_ / 2
            ys[0] = max(ys[0], lo); ys[-1] = min(ys[-1], hi)
            for k in range(n - 1): ys[k + 1] = max(ys[k + 1], lo)
            for k in range(n): ys[k] = min(max(ys[k], lo), hi)
        for (id, t, m, p, c_), yy in zip(c, ys):
            x = 12 if side == 'L' else LEFT + PW + 16; yy *= SS; q = P(p)
            lines = wrap(t, 18, True, 292); y0 = yy - hs[c.index(next(i for i in c if i[0] == id))] / 2 * SS + 4 * SS
            for ln in lines: s.text((x * SS, y0), ln, 18, INK, True); y0 += 21 * SS
            for ln in wrap(m, 15, False, 300): s.text((x * SS, y0), ln, 15, SOFT); y0 += 18 * SS
            e0 = (LEFT - 8) * SS if side == 'L' else (LEFT + PW + 10) * SS
            d.line([(e0, yy), q], fill=(255, 255, 255), width=3 * SS); d.line([(e0, yy), q], fill=INK, width=SS)
            d.ellipse((q[0] - 3.5 * SS, q[1] - 3.5 * SS, q[0] + 3.5 * SS, q[1] + 3.5 * SS), fill=INK, outline=(255, 255, 255), width=SS)
    # keep margins clean, frame, title, legend
    d.rectangle(fr, outline=(120, 112, 100), width=SS)
    s.text((16 * SS, 14 * SS), CAP[y][0], 40, INK, True); s.text((16 * SS, 66 * SS), CAP[y][1], 24, INK)
    yy = (TOP + PH + 14) * SS
    for ln in wrap(CAP[y][2], 18, False, 860): s.text((16 * SS, yy), ln, 18, INK); yy += 25 * SS
    lx = 930; ly = TOP + PH + 14
    for k, (h, t) in enumerate((('sure', 'доказано съёмкой, раскопом или датой'), ('likely', 'место известно, год или вид — предположение'), ('guess', 'догадка'))):
        x, z = lx * SS, (ly + k * 30) * SS; s.poly([(x, z), (x + 44 * SS, z), (x + 44 * SS, z + 20 * SS), (x, z + 20 * SS)], COL['wall'], h); s.text((x + 56 * SS, z + 10 * SS), t, 17, INK, anchor='lm')
    if y < 2026: s.dashed([(lx * SS, (ly + 100) * SS), ((lx + 44) * SS, (ly + 100) * SS)], (150, 172, 196), 1.4, 5, 5); s.text(((lx + 56) * SS, (ly + 100) * SS), 'сегодняшние здания', 17, INK, anchor='lm')
    ox = 260 if y < 2026 else 0
    if y >= 1777: s.dashed([((lx + ox) * SS, (ly + 100) * SS), ((lx + ox + 44) * SS, (ly + 100) * SS)], (150, 52, 38), 1.4, 6, 4); s.text(((lx + ox + 56) * SS, (ly + 100) * SS), 'где стоял замок', 17, INK, anchor='lm')
    bx, by = W - 40 - 30 * K, TOP + PH + 44                    # scale bar, 30 m
    for k in range(3): d.rectangle(((bx + k * 10 * K) * SS, by * SS, (bx + (k + 1) * 10 * K) * SS, (by + 9) * SS), fill=INK if k % 2 == 0 else (255, 255, 255), outline=INK, width=SS)
    for k in range(4): s.text(((bx + k * 10 * K) * SS, (by - 6) * SS), f'{k * 10}' + (' м' if k == 3 else ''), 16, INK, anchor='mb')
    nx, ny = (LEFT + 34) * SS, (TOP + PH - 50) * SS                # north
    d.polygon([(nx, ny - 30 * SS), (nx - 12 * SS, ny + 12 * SS), (nx, ny + 3 * SS), (nx + 12 * SS, ny + 12 * SS)], fill=INK); s.text((nx, ny + 16 * SS), 'север', 15, INK, anchor='ma', halo=halo)
    s.text(((W - 16) * SS, (H - 12) * SS), 'Замок в Коимбре. План и съёмка — sites/coimbra-timeline/castle; сегодняшние здания — OpenStreetMap', 13, SOFT, anchor='rd')
    s.save(f'castelo-coimbra-plan-{y}.png')
def segd(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz or 1)))
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz)
def wrap(t, px, bold, wide):
    f = font(px, bold); out = ['']
    for w in t.split():
        q = (out[-1] + ' ' + w).strip()
        if f.getlength(q) <= wide * SS or not out[-1]: out[-1] = q
        else: out.append(w)
    return out

# ── silhouettes ──
STONE, SHADE, HOLE = (222, 202, 160), (176, 150, 108), (70, 58, 48)
class Side(Sheet):
    def __init__(s, w, h, k): super().__init__(w, h); s.k = k
    def r(s, x, base, x0, y0, x1, y1): return (x + x0 * s.k) * SS, (base - y1 * s.k) * SS, (x + x1 * s.k) * SS, (base - y0 * s.k) * SS
    def body(s, x, base, pts, how, colour=STONE): s.poly([((x + a * s.k) * SS, (base - b * s.k) * SS) for a, b in pts], colour, how, INK)
    def hole(s, x, base, cx, y0, w, h, arch='round', c=HOLE):
        r = w / 2; pts = [(cx - r, y0), (cx - r, y0 + h - r)]
        n = 12
        if arch == 'pointed': pts += [(cx - r + 2 * r * (1 - math.cos(a)) , y0 + h - r + 1.155 * r * math.sin(a) ) for a in [k * math.pi / 3 / n for k in range(n + 1)]]; pts += [(2 * cx - p[0], p[1]) for p in pts[:1:-1]]
        elif arch == 'flat': pts = [(cx - r, y0), (cx - r, y0 + h), (cx + r, y0 + h)]
        else: pts += [(cx - r * math.cos(k * math.pi / n), y0 + h - r + r * math.sin(k * math.pi / n)) for k in range(n + 1)]
        pts += [(cx + r, y0)]
        s.d.polygon([((x + a * s.k) * SS, (base - b * s.k) * SS) for a, b in pts], fill=c)
def crown(w, h, n, tooth, high):
    """outline from the left foot over n merlons to the right foot"""
    gap = (w - n * tooth) / (n - 1); p = [(0, 0), (0, h)]; x = 0
    for k in range(n):
        p += [(x, h), (x + tooth, h)]; x += tooth
        if k < n - 1: p += [(x, h - high), (x + gap, h - high)]; x += gap
    return p + [(w, 0)]
def courses(s, x, base, w, h, step=1.05, c=(196, 172, 128)):
    z = step
    while z < h: s.d.line([((x + .15 * s.k) * SS, (base - z * s.k) * SS), ((x + (w - .15) * s.k) * SS, (base - z * s.k) * SS)], fill=c, width=SS); z += step
def person(s, x, base, h=1.7):
    k = s.k; X = x * SS; c = (28, 60, 104)
    s.d.ellipse((X - .16 * k * SS, (base - h * k) * SS, X + .16 * k * SS, (base - (h - .32) * k) * SS), fill=c)
    s.d.polygon([(X - .26 * k * SS, (base - (h - .36) * k) * SS), (X + .26 * k * SS, (base - (h - .36) * k) * SS), (X + .17 * k * SS, base * SS), (X - .17 * k * SS, base * SS)], fill=c)
def jeronimo(s, x, base, drop=0.0):
    """Sao Jeronimo's front to the square, by the drawing of 1934; drop: how much lower the street is now"""
    d = s.d; wall, trim, tile = (248, 246, 238), (226, 214, 164), (206, 128, 76); foot = lambda t: -3.6 * t - drop
    q = lambda a, b: ((x + a * s.k) * SS, (base - b * s.k) * SS)
    d.polygon([q(0, foot(0)), q(0, 15.6), q(35.2, 15.6), q(35.2, foot(1))], fill=wall, outline=INK)
    d.polygon([q(0, 15.6), q(0.2, 19.2), q(8.6, 22.2), q(26.4, 22.2), q(35, 19.2), q(35.2, 15.6)], fill=tile, outline=INK)
    d.rectangle(q(-.6, 15.9) + q(35.8, 14.9), fill=trim, outline=INK)
    for a in (0, 33.6): d.rectangle(q(a, 14.9) + q(a + 1.1, foot(0) if a == 0 else foot(1)), fill=trim, outline=SOFT)
    for a in (9.8, 14.8, 19.8, 24.8, 29.8):
        for b, hh in ((1.2, 3.8), (7, 2.7), (11.4, 2.7), (16.2, 2.5)): d.rectangle(q(a - .9, b + hh) + q(a + .9, b), fill=(150, 152, 156), outline=SOFT)
    d.rectangle(q(1.1, 12.6) + q(5.1, 7.8), fill=(168, 150, 124), outline=SOFT)
def side():
    k = 11.6; w, h = 1900, 1024; s = Side(w, h, k); d = s.d; A = 430; B = 900
    s.text((16 * SS, 14 * SS), 'Замок рядом с человеком и с Сан-Жерониму', 36, INK, True)
    s.text((16 * SS, 62 * SS), 'Всё в одном масштабе. Высота считается от земли у подножия каждой постройки.', 20, INK)
    def cap(x, base, wide, t, m, how=''):
        yy = base + 12
        for ln in wrap(t, 17, True, max(wide * k, 150)): s.text(((x + wide * k / 2) * SS, yy * SS), ln, 17, INK, True, 'ma'); yy += 21
        for ln in wrap(m, 15, False, max(wide * k, 150)): s.text(((x + wide * k / 2) * SS, yy * SS), ln, 15, SOFT, False, 'ma'); yy += 18
    for base in (A, B):
        d.rectangle((0, base * SS, w * SS, (base + 5) * SS), fill=(206, 198, 180))
    for base in (A, B):
        for m in (5, 10, 15, 20, 25):
            yy = (base - m * k) * SS; s.dashed([(46 * SS, yy), ((w - 10) * SS, yy)], (226, 218, 204), 1, 3, 6); s.text((40 * SS, yy), f'{m} м', 14, SOFT, anchor='rm')
    # row 1
    x = 80; person(s, x, A); cap(x - 40, A, 80 / k, 'Человек', '1,7 м')
    x = 175; s.body(x, A, crown(16.2, 21.65, 10, 1.02, 1.05), 'sure'); courses(s, x, A, 16.2, 20.5); s.d.rectangle(s.r(x, A, -.4, 0, 16.6, .85), fill=SHADE, outline=INK, width=SS)
    s.hole(x, A, 8.1, 11.9, 1.5, 2.64); cap(x, A, 16.2, 'Главная башня', 'до зубцов 21,7 м; дверь на высоте 11,9 м. Съёмка 1772')
    x += 16.2 * k + 0; X = x; s.body(x, A, [(0, 0)] + [(a, b) for a, b in crown(20, 13.9, 16, .68, .9)][1:-1] + [(20, 0)], 'sure', (232, 214, 178)); cap(x, A, 20, 'Стена между башнями', 'до зубцов 13,9 м, ход на 11,9 м — вровень с дверью башни')
    s.dashed([((x) * SS, (A - 11.9 * k) * SS), ((x + 20 * k) * SS, (A - 11.9 * k) * SS)], SHADE, 1.5)
    x += 20 * k; f = [(0, 0), (0, 22.9), (1.1, 22.9), (1.1, 21.4), (4.6, 21.4), (4.6, 22.9), (7.2, 22.9), (7.2, 21.2), (12.4, 21.2), (12.4, 22.9), (13.6, 22.9), (13.6, 21.4), (17.6, 21.4), (17.6, 0)]
    s.body(x, A, f, 'sure'); courses(s, x, A, 17.6, 5.2, .5); d.line([s.r(x, A, 6.6, 0, 0, 21.2)[0::3], (s.r(x, A, 6.6, 0, 0, 0)[0], (A - 21.2 * k) * SS)], fill=SHADE, width=SS)
    cap(x, A, 17.6, 'Пятиугольная башня', '22,9 м (104 пальмы); зубцы обломаны, как в 1669 году; дверь на севере, к ней вела лестница в 5,5 м')
    x += 17.6 * k + 90; s.body(x, A, crown(7, 17, 5, .8, 1), 'guess'); cap(x, A, 7, 'Башня Женщин', 'названа в смете 1573 года; место и размер — догадка')
    x += 7 * k + 110; s.body(x, A, [(0, 0)] + [(a, b) for a, b in crown(8, 9, 7, .7, .9)][1:-1] + [(8, 0)], 'likely'); s.body(x + 8 * k, A, crown(3.7, 11, 4, .6, .9), 'likely'); s.body(x + 11.7 * k, A, [(0, 0)] + crown(4, 9, 4, .6, .9)[1:-1] + [(4, 0)], 'likely'); s.body(x + 15.7 * k, A, crown(3.7, 11, 4, .6, .9), 'likely')
    s.hole(x + 11.7 * k, A, 2, 0, 2.3, 3.8, 'pointed'); cap(x, A, 19.4, 'Ворота замка и стена нового двора', 'ширина измерена, высота — догадка: стена ≈9 м, башенки 8–14 м')
    x += 19.4 * k + 90; s.body(x, A, [(0, 0)] + crown(13, 9.1, 11, .7, .95)[1:-1] + [(13, 0)], 'likely'); s.hole(x, A, 6.5, 0, 3.4, 4.6); cap(x, A, 13, 'Городские ворота', 'проход 3,4 м измерен; высота ≈9 м — догадка (7–11)')
    # row 2
    x = 80; person(s, x, B); cap(x - 40, B, 80 / k, 'Человек', '1,7 м')
    x = 165; s.body(x, B, [(0, 0)] + crown(12, 6.6, 10, .7, .95)[1:-1] + [(12, 0)], 'likely'); cap(x, B, 12, 'Внешняя стена', 'толщина 1,65 м; высота ≈6,6 м — догадка (4,5–8,5)')
    x += 12 * k + 60; top = [(0, 0), (0, 15.4), (21, 12.8), (21, 0)]      # one even slope: the photograph of 1920
    s.body(x, B, top, 'sure', (228, 208, 176)); s.hole(x, B, 8.2, 0, 10, 10.2, c=(238, 236, 230)); d.line([s.r(x, B, 0, 6.2, 0, 6.2)[:2], s.r(x, B, 3.2, 6.2, 0, 6.2)[:2]], fill=SHADE, width=SS); s.hole(x, B, 17.8, 6.2, 1.2, 2.4)
    person(s, x + 6 * k, B); cap(x, B, 21, 'Большая арка, 1667–1947', 'проезд 10 м в ширину и 10,2 в высоту; верх покатый, от 15,4 до 12,8 м. По двум фотографиям; чертежи дают на 1,5–2 м меньше')
    x += 21 * k + 60; s.body(x, B, [(-.4, 0), (-.4, .7), (0, .7), (0, 6), (-.4, 6.1), (-.4, 6.4), (56.5, 6.4), (56.5, 6.1), (56.1, 6), (56.1, .7), (56.5, .7), (56.5, 0)], 'sure', (226, 204, 150)); courses(s, x, B, 56.1, 6, .55, (204, 178, 120))
    for i in range(13): s.hole(x, B, 56.1 / 2 + (i - 6) * 4.05, .7, 2.5, 4.7 - .3)
    s.body(x, B, [(-.6, 6.4), (9, 9), (47, 9), (56.7, 6.4)], 'likely', (214, 128, 84)); s.body(x, B, [(24.2, 9), (24.3, 17), (25.1, 17), (25.2, 9)], 'sure', (190, 104, 70))
    s.dashed([((x + a * k) * SS, (B - b * k) * SS) for a, b in ((19.2, 0), (19.2, 6), (35.4, 6), (35.4, 0))], (150, 52, 38), 2.2, 7, 5)
    cap(x, B, 56.1, 'Недостроенная обсерватория, 1774–1944', 'стены 6,4 м, 13 арок к дороге; крыша и труба — уже прачечная. Красный пунктир: низ главной башни внутри')
    x += 56.1 * k + 70; jeronimo(s, x, B - 3.6 * k); s.d.rectangle((x * SS, (B) * SS, (x + 35.2 * k) * SS, (B + 5) * SS), fill=(206, 198, 180))
    # the street falls along the front: fill under it
    s.d.polygon([(x * SS, (B - 3.6 * k) * SS), ((x + 35.2 * k) * SS, B * SS), (x * SS, B * SS)], fill=(206, 198, 180)); cap(x, B, 35.2, 'Сан-Жерониму', 'фасад 35 м, до карниза 16–19 м, до конька 22–26 м. По чертежу 1934 года; стоит сегодня')
    lx = 1290; ly = 20
    for i, (hw, t) in enumerate((('sure', 'измерено по съёмке, чертежу или фотографии'), ('likely', 'ширина известна, высота — предположение'), ('guess', 'догадка'))):
        X, Z = lx * SS, (ly + i * 27) * SS; s.poly([(X, Z), (X + 40 * SS, Z), (X + 40 * SS, Z + 18 * SS), (X, Z + 18 * SS)], STONE, hw, INK); s.text((X + 52 * SS, Z + 9 * SS), t, 17, INK, anchor='lm')
    s.save('castelo-coimbra-side.png')
def ground():
    """the hill along Rua Larga and past the castle: the old ground over today's, true heights over the sea"""
    G = load('after/rua-larga-profile.json')['rows']; rows = [r for r in G if 100 <= r['x'] <= 300 and r['old_north'] and r['new_north']]
    kx, kz = 8.6, 8.6; w, h = 1880, 560; s = Side(w, h, kx); d = s.d; bx, base = 90, 470; z0 = 88
    q = lambda x, e: ((bx + (x - 100) * kx) * SS, (base - (e - z0) * kz) * SS)
    old = [(r['x'], (r['old_north'] + r['old_south']) / 2) for r in rows]; new = [(r['x'], r['new_north']) for r in rows if r['x'] != 165]      # 165: a step of a building, not the ground
    s.text((16 * SS, 14 * SS), 'Холм был выше: земля до 1943 года и сегодня', 34, INK, True); s.text((16 * SS, 58 * SS), 'Разрез с запада на восток вдоль Руа Ларги. Высоты над уровнем моря, без растяжения.', 19, INK)
    for e in range(90, 131, 10): s.dashed([q(100, e), q(300, e)], (226, 218, 204), 1, 3, 6); s.text((q(100, e)[0] - 10 * SS, q(100, e)[1]), f'{e} м', 15, SOFT, anchor='rm')
    j = lambda x, e: q(x, e)
    d.polygon([j(214.8, 103.5), j(214.8, 119.4), j(216, 123), j(223, 126), j(240, 126), j(247.5, 123), j(248.7, 119.4), j(248.7, 99.8)], fill=(238, 234, 226), outline=(178, 170, 160)); s.text(j(231.7, 128), 'Сан-Жерониму (стоит и сейчас)', 16, SOFT, anchor='mb')
    d.polygon([q(*p) for p in old] + [q(300, z0), q(100, z0)], fill=(232, 212, 178)); d.polygon([q(*p) for p in new] + [q(300, z0), q(100, z0)], fill=(196, 186, 170))
    pl = [(196, 104.6), (207, 104.2), (265, 104.0), (275, 103.2), (276, 97.4)]     # the castle's platform
    d.polygon([q(*p) for p in pl] + [q(276, 95), q(196, 95)], fill=(232, 212, 178)); d.polygon([q(*p) for p in new if 194 <= p[0] <= 281] + [q(280, z0), q(194, z0)], fill=(196, 186, 170))
    tw = lambda a, b, f, t: s.poly([q(a, f), q(a, t), q(b, t), q(b, f)], COL['tower'], 'guess')
    s.poly([q(228, 104.2), q(228, 118.1), q(252, 118.1), q(252, 104.2)], COL['wall'], 'guess')
    tw(210.5, 232.3, 104.2, 125.85); tw(248, 267.4, 104.2, 127.1)
    s.text(q(221.4, 114), 'главная', 17, INK, True, 'mm', PAPER); s.text(q(221.4, 111.6), 'башня', 17, INK, True, 'mm', PAPER); s.text(q(257.7, 114), 'пятиугольная', 17, INK, True, 'mm', PAPER); s.text(q(257.7, 111.6), 'башня', 17, INK, True, 'mm', PAPER)
    d.line([q(*p) for p in old if p[0] <= 196] + [q(*p) for p in pl], fill=(168, 108, 40), width=4 * SS, joint='curve'); s.dashed([q(*p) for p in old if p[0] >= 194], (168, 108, 40), 2, 7, 5)
    d.line([q(*p) for p in new], fill=INK, width=3 * SS, joint='curve')
    s.text(q(128, 108.8), 'земля до 1943 года', 18, (150, 92, 28), True, 'mm'); s.text(q(128, 96), 'земля сегодня', 18, INK, True, 'mm', (196, 186, 170)); s.text(q(290, 99.2), 'старая дорога вниз', 15, (150, 92, 28), False, 'mm')
    for x, a, b, t in ((185, 100.6, 105.3, '−4,6 м'), (205, 100.5, 104.2, '−3,7 м')): 
        d.line([q(x, a), q(x, b)], fill=(170, 30, 30), width=2 * SS); s.text((q(x, 0)[0] + 6 * SS, q(x, (a + b) / 2)[1]), t, 17, (170, 30, 30), True, 'lm', PAPER)
    s.text(q(106, 91), 'К Двору университета земля не менялась (99,8 м).', 15, INK); s.text((16 * SS, 496 * SS), 'Рыжее — слой, который сняли в 1940-х годах при постройке университетского городка. У главной башни он 4,7 м, у пятиугольной 5,9 м. Ошибка измерения около полуметра. Какой земля была до XVIII века, неизвестно.', 18, INK)
    s.text((16 * SS, 524 * SS), 'Измерено по чертежам Р. Виласа Боаша (2010) и плану 1960 года; башни показаны штриховкой на своей настоящей высоте.', 16, SOFT)
    s.save('castelo-coimbra-ground.png')

if __name__ == '__main__':
    for a in sys.argv[1:] or [str(y) for y in YEARS] + ['side', 'ground']:
        side() if a == 'side' else ground() if a == 'ground' else plan(int(a)); print(a)
