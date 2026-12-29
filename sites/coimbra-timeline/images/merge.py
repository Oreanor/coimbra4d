# -*- coding: utf-8 -*-
"""Joins the collectors' catalogues of old pictures of Coimbra into one.

Run again whenever a collector's folder has changed:
    python -I -X utf8 merge.py            joins, writes catalogue.json and index.html
    python -I -X utf8 merge.py --pairs    also lists the pairs near the threshold (small/pairs.json)

Reads   <label>/catalogue.json  of every folder here (never changes them)
        corrections.json        what was seen by eye: tags, years, mirrored, doubles, left out
Writes  catalogue.json, index.html, small/<label>/<file>.jpg, small/measures.json
Nothing is deleted. A new collector's folder is taken in by itself.

What was measured is kept in small/ (measures.json, fine.json, parts.json): a run with nothing new takes under a minute,
a run with new pictures some eight minutes, for each is looked for as a part of every other.
"""
import hashlib, json, os, re, sys
from collections import Counter, defaultdict
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.abspath(__file__))
SMALL = os.path.join(ROOT, 'small')
SIDE = 360                  # long side of the small pictures
PAIRS = '--pairs' in sys.argv
SAME = .72                  # likeness from which two files are the same picture


def read(path, otherwise):
    if not os.path.exists(path):
        return otherwise
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def write(path, data, **kw):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(data, f, ensure_ascii=False, **kw)
    os.replace(tmp, path)


# ------------------------------------------------------------------ measures

T = Image.Transpose
TURNS = {2: T.FLIP_LEFT_RIGHT, 3: T.ROTATE_180, 4: T.FLIP_TOP_BOTTOM, 5: T.TRANSPOSE,
         6: T.ROTATE_270, 7: T.TRANSVERSE, 8: T.ROTATE_90}


def turning(im):
    """how the camera's own note says the picture is to be turned; broken notes are passed over"""
    try:
        return im.getexif().get(0x0112, 1)
    except Exception:
        return 1


def measure(records):
    """sha1, true size and the small picture of every file, kept between runs."""
    keep_path = os.path.join(SMALL, 'measures.json')
    keep = read(keep_path, {})
    done = 0
    for r in records:
        rel = r['file']
        if not rel:
            continue
        full = os.path.join(ROOT, rel)
        small = os.path.join(SMALL, rel + '.jpg')
        if not os.path.exists(full):
            r['notes'] = (r.get('notes') or '') + ' [the file named here is not on the disk]'
            r['file'] = None
            continue
        st = os.stat(full)
        stamp = [st.st_size, int(st.st_mtime)]
        m = keep.get(rel)
        if not m or m['stamp'] != stamp or not os.path.exists(small):
            h = hashlib.sha1()
            with open(full, 'rb') as f:
                for part in iter(lambda: f.read(1 << 20), b''):
                    h.update(part)
            with Image.open(full) as im:
                w, hgt = im.size
                turn = turning(im)
                im.draft('RGB', (SIDE * 2, SIDE * 2))
                if im.mode in ('RGBA', 'LA', 'P'):
                    im = im.convert('RGBA')
                    im.thumbnail((SIDE * 2, SIDE * 2))
                    ground = Image.new('RGB', im.size, 'white')
                    ground.paste(im, mask=im.getchannel('A'))
                    im = ground
                else:
                    im = im.reduce(max(1, min(im.size) // (SIDE * 2))) if im.mode in ('RGB', 'L') else im
                    im = im.convert('RGB')
                if turn in TURNS:
                    im = im.transpose(TURNS[turn])
                im.thumbnail((SIDE, SIDE), Image.LANCZOS)
                os.makedirs(os.path.dirname(small), exist_ok=True)
                im.save(small, quality=76)
            if turn in (5, 6, 7, 8):
                w, hgt = hgt, w
            m = keep[rel] = {'stamp': stamp, 'sha1': h.hexdigest(), 'w': w, 'h': hgt}
            done += 1
            if done % 100 == 0:
                write(keep_path, keep)
                print('measured', done, flush=True)
        r['width'], r['height'], r['sha1'] = m['w'], m['h'], m['sha1']
        r['small'] = 'small/' + rel + '.jpg'
        r['bytes'] = m['stamp'][0]
    write(keep_path, keep)


# ------------------------------------------------------------------ doubles

N = 40                      # side of the grid the pictures are compared on


def trimmed(a):
    """cuts what lies round the picture (table, album page, mount): band after band of one plain tone"""
    for turn in range(3):
        h, w = a.shape
        if min(h, w) < 60:
            break
        mid = a[int(h * .15):int(h * .85), int(w * .15):int(w * .85)]
        rows, cols = a[:, int(w * .15):int(w * .85)], a[int(h * .15):int(h * .85), :]
        rs, rm, cs, cm = rows.std(axis=1), rows.mean(axis=1), cols.std(axis=0), cols.mean(axis=0)

        def edge(sd, mean, n):
            if sd[0] > 10 and sd[1] > 10:
                return 0
            k, tone = 1, mean[1]
            while k < n * .3 and (sd[k] < 10 and abs(mean[k] - tone) < 14):
                k += 1
            return min(k + 2, int(n * .3)) if k > 1 else 0
        t, b = edge(rs, rm, h), edge(rs[::-1], rm[::-1], h)
        l, r = edge(cs, cm, w), edge(cs[::-1], cm[::-1], w)
        if t + b + l + r == 0 or mid.std() < 4:
            break
        a = a[t:h - b, l:w - r]
    return a


def on_mount(a):
    """the picture that lies on a mount (book page, album leaf, archive card): the largest patch unlike the mount's tone"""
    h, w = a.shape
    f = a.astype(np.float32)
    ring = np.concatenate([f[int(h * .07):int(h * .12)].ravel(), f[int(h * .88):int(h * .93)].ravel(),
                           f[:, int(w * .07):int(w * .12)].ravel(), f[:, int(w * .88):int(w * .93)].ravel()])
    tone = np.median(ring)
    if np.mean(np.abs(ring - tone) < 14) < .6:
        return None
    e = int(min(h, w) * .07)                # the black frame of the scan itself is left out
    unlike = np.zeros((h, w), bool)
    unlike[e:h - e, e:w - e] = np.abs(f[e:h - e, e:w - e] - tone) > 16

    def longest(share, n):
        """the longest run of rows (or columns) that are mostly unlike the mount; small breaks are passed over"""
        yes = np.flatnonzero(share > .45 * max(share.max(), .2))
        if not len(yes):
            return 0, 0
        parts = np.split(yes, np.flatnonzero(np.diff(yes) > max(3, n // 50) + 1) + 1)
        best = max(parts, key=lambda p: p[-1] - p[0])
        return best[0], best[-1] + 1
    x0, x1 = 0, w
    for _ in range(3):
        y0, y1 = longest(unlike[:, x0:x1].mean(axis=1), h)
        if y1 - y0 < 25:
            return None
        x0, x1 = longest(unlike[y0:y1].mean(axis=0), w)
        if x1 - x0 < 25:
            return None
    return None if (y1 - y0) * (x1 - x0) > .62 * h * w else a[y0:y1, x0:x1]


G = 96                      # every picture is kept as a grey square of this side, cut free of its border


def squares(files, name='greys.npz', cut=trimmed):
    """the grey squares of all pictures, kept between runs in small/; an empty square where there is nothing to cut"""
    path = os.path.join(SMALL, name)
    old = {}
    if os.path.exists(path):
        with np.load(path) as z:
            old = dict(zip([str(n) for n in z['names']], z['greys']))
    out = np.zeros((len(files), G, G), np.uint8)
    for i, (key, small) in enumerate(files):
        if key in old:
            out[i] = old[key]
        else:
            with Image.open(small) as im:
                a = cut(np.asarray(im.convert('L')))
            if a is not None:
                out[i] = np.asarray(Image.fromarray(a).resize((G, G), Image.BOX))
    np.savez(path, names=np.array([k for k, _ in files]), greys=out)
    for i in range(len(out)):               # softened a little, so that the paper's grain does not count
        f = np.pad(out[i].astype(np.uint16), ((0, 1), (0, 1)), mode='edge')
        out[i] = (f[:-1, :-1] + f[1:, :-1] + f[:-1, 1:] + f[1:, 1:]) // 4
    return out


def grid(a, box=(0, 0, 1, 1), n=N):
    """a window of a grey square, brought to n by n"""
    x = (box[0] + (np.arange(n) + .5) / n * (box[2] - box[0])) * G - .5
    y = (box[1] + (np.arange(n) + .5) / n * (box[3] - box[1])) * G - .5
    x0, y0 = np.clip(np.floor(x).astype(int), 0, G - 2), np.clip(np.floor(y).astype(int), 0, G - 2)
    fx, fy = np.clip(x - x0, 0, 1).astype(np.float32), np.clip(y - y0, 0, 1).astype(np.float32)[:, None]
    top, low = a[y0].astype(np.float32), a[y0 + 1].astype(np.float32)
    return (top[:, x0] * (1 - fx) + top[:, x0 + 1] * fx) * (1 - fy) + (low[:, x0] * (1 - fx) + low[:, x0 + 1] * fx) * fy


def signature(g):
    """slopes of the grey, so that a paler or browner print is the same picture"""
    g = np.pad(g, 1, mode='edge')
    soft = (g[:-2, 1:-1] + g[2:, 1:-1] + g[1:-1, :-2] + g[1:-1, 2:] + 4 * g[1:-1, 1:-1]) / 8
    gx = np.diff(soft, axis=1)[:-1, :]
    gy = np.diff(soft, axis=0)[:, :-1]
    k = np.sqrt(gx * gx + gy * gy) + 2.0
    v = np.concatenate([(gx / np.sqrt(k)).ravel(), (gy / np.sqrt(k)).ravel()])
    v -= v.mean()
    n = np.linalg.norm(v)
    return v / n if n else v


VARIANTS = [(0, 0, 1, 1), (.05, .05, .95, .95), (.1, .1, .9, .9), (0, 0, 1, .9), (0, .1, 1, 1),
            (0, 0, .9, 1), (.1, 0, 1, 1), (.17, .17, .83, .83)]


def fine(a, b):
    """best likeness of picture b with any near window of picture a"""
    best, box = -1, (0, 0, 1, 1)
    sb = signature(grid(b))
    step = .06
    for turn in range(4):
        bettered = True
        while bettered:
            bettered = False
            for i in range(4):
                for d in (-step, step):
                    t = list(box); t[i] += d
                    if min(t) < 0 or max(t) > 1 or t[2] - t[0] < .5 or t[3] - t[1] < .5:
                        continue
                    s = float(signature(grid(a, t)) @ sb)
                    if s > best + 1e-4:
                        best, box, bettered = s, tuple(t), True
        step /= 2
    return best


PART = .90                   # likeness from which a part of one picture is taken for the whole of another


def parts(records, pictures):
    """pictures of which one is a cut-out of the other: windows of each against the whole of all the rest.
    Slow (some minutes for three thousand), so what was once compared is kept in small/parts.json."""
    path = os.path.join(SMALL, 'parts.json')
    kept = read(path, {'seen': [], 'pairs': {}})
    seen, pairs = set(kept['seen']), kept['pairs']
    sha = [r['sha1'][:16] for r in records]
    fresh = np.array([s not in seen for s in sha])
    if fresh.any():
        print('looking for cut-outs:', int(fresh.sum()), 'new pictures', flush=True)
        windows = []
        for s in (1, .88, .76, .65, .55):
            for t in (1, .88, .76, .65, .55):
                if abs(s - t) <= .25:
                    windows += [(x, y, x + s, y + t) for x in sorted({0, (1 - s) / 2, 1 - s}) for y in sorted({0, (1 - t) / 2, 1 - t})]
        whole = [(0, 0, 1, 1), (.1, .1, .9, .9)]
        n = len(pictures)
        wholes = [np.stack([signature(grid(a, b)) for a in pictures]).astype(np.float32).T for b in whole]
        best, which = np.full((n, n), -1, np.float32), np.zeros((n, n), np.int16)
        for k, w in enumerate(windows):
            v = np.stack([signature(grid(a, w)) for a in pictures]).astype(np.float32)
            for q, b in enumerate(wholes):
                s = v @ b
                better = s > best
                best[better] = s[better]
                which[better] = k * 2 + q
        np.fill_diagonal(best, -1)
        for i, j in zip(*np.where(best > .36)):
            if not (fresh[i] or fresh[j]) or sha[i] == sha[j]:
                continue
            k = int(which[i, j])
            s = near_window(pictures[i], pictures[j], windows[k // 2], whole[k % 2])
            key = ' '.join(sorted((sha[i], sha[j])))
            if s > max(.45, pairs.get(key, 0)):
                pairs[key] = round(s, 3)
        write(path, {'seen': sorted(seen | set(sha)), 'pairs': pairs}, indent=0)
    where = {s: i for i, s in reversed(list(enumerate(sha)))}
    out = []
    for key, s in pairs.items():
        a, b = key.split()
        if a in where and b in where:
            out.append((s, where[a], where[b]))
    return sorted(out, reverse=True)


def near_window(a, b, box, cut):
    """moves the window of picture a until it is most like the given part of picture b"""
    sb, step = signature(grid(b, cut)), .05
    best = float(signature(grid(a, box)) @ sb)
    for turn in range(4):
        bettered = True
        while bettered:
            bettered = False
            for i in range(4):
                for d in (-step, step):
                    t = list(box); t[i] += d
                    if min(t) < 0 or max(t) > 1 or t[2] - t[0] < .3 or t[3] - t[1] < .3:
                        continue
                    s = float(signature(grid(a, t)) @ sb)
                    if s > best + 1e-4:
                        best, box, bettered = s, tuple(t), True
        step /= 2
    return best


def doubles(records, corrections):
    with_file = [r for r in records if r['file']]
    greys = squares([(r['file'] + ' ' + r['sha1'] + ' v3', os.path.join(ROOT, r['small'])) for r in with_file])
    n = len(greys)
    base = np.stack([signature(grid(a)) for a in greys])
    like = np.full((n, n), -1, np.float32)
    mirror = np.stack([signature(grid(a)[:, ::-1]) for a in greys])
    mirrored = base @ mirror.T
    for box in VARIANTS:
        v = np.stack([signature(grid(a, box)) for a in greys])
        s = v @ base.T
        np.maximum(like, s, out=like)
        np.maximum(like, s.T, out=like)
    np.fill_diagonal(like, -1)
    # once more with the picture cut out of its mount, for all that is not a plan
    inner = squares([(r['file'] + ' ' + r['sha1'] + ' m1', os.path.join(ROOT, r['small'])) for r in with_file],
                    'greys-on-mount.npz', on_mount)
    cards = [i for i in range(n) if inner[i].any() and with_file[i]['kind'] != 'plan']
    small_base = np.stack([signature(grid(inner[i])) for i in cards])
    card_like = np.maximum(small_base @ base.T, -1)
    card_card = small_base @ small_base.T
    for box in VARIANTS[1:]:
        v = np.stack([signature(grid(inner[i], box)) for i in cards])
        np.maximum(card_like, v @ base.T, out=card_like)
        np.maximum(card_card, v @ small_base.T, out=card_card)
        np.maximum(card_like, small_base @ np.stack([signature(grid(a, box)) for a in greys]).T, out=card_like)
    card_card = np.maximum(card_card, card_card.T)
    parent = list(range(n))

    def top(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    where = {r['id']: i for i, r in enumerate(with_file)}
    never = {frozenset(p) for p in corrections.get('not_same', [])}
    near, joined, mounts = [], [], []
    by_sha = defaultdict(list)
    for i, r in enumerate(with_file):
        by_sha[r['sha1']].append(i)
    for same in by_sha.values():
        for j in same[1:]:
            parent[top(j)] = top(same[0])
    for a, b in corrections.get('same', []):
        if a in where and b in where:
            parent[top(where[b])] = top(where[a])
    cache_path = os.path.join(SMALL, 'fine.json')
    cache, fresh = read(cache_path, {}), 0

    def close(i, j, how='3 '):
        """the slow comparison, kept between runs; how: '3m ' mirrored, 'i ' i cut out of its mount, 'ii ' both"""
        nonlocal fresh
        key = how + with_file[i]['sha1'][:16] + with_file[j]['sha1'][:16]
        if key not in cache:
            one = inner[i] if how[0] == 'i' else greys[i]
            other = greys[j][:, ::-1] if how == '3m ' else inner[j] if how == 'ii ' else greys[j]
            cache[key] = round(max(fine(one, other), fine(other, one)), 3)
            fresh += 1
            if fresh % 200 == 0:
                write(cache_path, cache)
                print('compared', fresh, flush=True)
        return cache[key]
    # scholars draw one plan of the town or the palace over and over for other years: likeness proves nothing there
    redrawn = [r['kind'] in ('plan', 'drawing', 'other') and 'reconstruction' in r['shows'] for r in with_file]
    ii, jj = np.where(np.triu(like, 1) > .42)
    pairs = [(float(like[i, j]), int(i), int(j), '3 ') for i, j in zip(ii, jj)]
    for k, j in zip(*np.where(card_like > .42)):
        if cards[k] != j and like[cards[k], j] < SAME:
            pairs.append((float(card_like[k, j]), cards[k], int(j), 'i '))
    for k, m in zip(*np.where(np.triu(card_card, 1) > .42)):
        if like[cards[k], cards[m]] < SAME:
            pairs.append((float(card_card[k, m]), cards[k], cards[m], 'ii '))
    for s, i, j, how in sorted(pairs, key=lambda p: -p[0]):
        a, b = with_file[i], with_file[j]
        if a['sha1'] == b['sha1'] or frozenset((a['id'], b['id'])) in never or (redrawn[i] and redrawn[j]):
            continue
        if how != '3 ' and top(i) == top(j):
            continue
        if s < .80:
            s = max(s, close(i, j, how))
        if s >= SAME:
            joined.append((round(s, 3), a['id'], b['id']))
            if how != '3 ':
                mounts.append(joined[-1])
            parent[top(j)] = top(i)
        elif s >= .5:
            near.append((round(s, 3), a['id'], b['id']))
    # cut-outs: joined by themselves only when there is no doubt; the rest are listed for the eye
    cuts = []
    for s, i, j in parts(with_file, [inner[i] if inner[i].any() and with_file[i]['kind'] != 'plan' else greys[i] for i in range(n)]):
        a, b = with_file[i], with_file[j]
        if top(i) == top(j) or frozenset((a['id'], b['id'])) in never or (redrawn[i] and redrawn[j]):
            continue
        if s >= PART and not (a['kind'] == 'plan' and b['kind'] == 'plan'):
            joined.append((s, a['id'], b['id']))
            parent[top(j)] = top(i)
        elif s >= .6:
            cuts.append((s, a['id'], b['id']))
    flipped = []
    mi, mj = np.where(np.triu(mirrored, 1) > .42)
    for i, j in zip(mi, mj):
        if like[i, j] < .6:
            s = max(float(mirrored[i, j]), close(i, j, '3m '))
            if s > .58:
                flipped.append((round(s, 3), with_file[i]['id'], with_file[j]['id']))
    write(cache_path, cache)
    if PAIRS:
        write(os.path.join(SMALL, 'pairs.json'),
              {'joined': sorted(joined), 'by_mount': sorted(mounts), 'near': sorted(near, reverse=True), 'cut_outs': cuts, 'mirrored': sorted(flipped, reverse=True)}, indent=0)
        print('pairs: joined', len(joined), 'near', len(near), 'mirrored', len(flipped))
    groups = defaultdict(list)
    for i in range(n):
        groups[top(i)].append(with_file[i])
    return list(groups.values())


# ------------------------------------------------------------------ rights

FREE = re.compile(r'public domain|publicdomain|no known (copyright )?restrictions|cc0|no copyright|not_in_copyright|'
                  r'licen[cs]e ouverte|\bcc[ -]by(?!-nc)|licenses/by/|licenses/by-sa/|attribution \(cc-by\)', re.I)
OPEN = re.compile(r'cc0|zero/1\.0|\bcc[ -]by(?!-nc)|licenses/by/|licenses/by-sa/|attribution|atribui|licen[cs]e ouverte', re.I)
CLOSED = re.compile(r'all rights reserved|rights ?statements\.org/vocab/inc|non-commercial|uso comercial|by-nc|by-nc-nd', re.I)


def rights(r):
    """a second look at 'yes': never more generous than the page and the maker's years allow"""
    if r.get('paid_app') not in ('yes', 'ask', 'no', 'unknown'):
        r['paid_app'] = 'unknown'
    if r['paid_app'] != 'yes':
        return
    lic = r.get('licence') or ''
    why = None
    if re.search(r'by-nc', lic, re.I):
        r['paid_app'], why = 'no', 'the licence forbids commercial use'
    elif CLOSED.search(lic):
        r['paid_app'], why = 'ask', 'the page keeps its rights'
    elif not OPEN.search(lic) and (r.get('year_to') or 9999) > 1955:
        r['paid_app'], why = 'ask', 'made less than 70 years ago or of unsure date, and no free licence by its maker'
    if why:
        r['paid_why'] = why + '. (Changed at the merging; it was "yes": ' + (r.get('paid_why') or '') + ')'
        r['checked'] = True


# ------------------------------------------------------------------ joining

ORDER = {'sure': 0, 'likely': 1, 'unknown': 2}
BRIEF = ('id', 'file', 'width', 'height', 'title', 'year_from', 'year_to', 'year_sure', 'author', 'holder',
         'page', 'file_url', 'licence', 'paid_app', 'paid_why', 'sha1', 'notes')


def join(group):
    """one record of several copies: the largest file first, the others named in 'also'"""
    group = sorted(group, key=lambda r: (-(r.get('width') or 0) * (r.get('height') or 0), -(r.get('bytes') or 0), r['id']))
    main = dict(group[0])
    rest = group[1:]
    main['also'] = [{k: r.get(k) for k in BRIEF} for r in rest]
    if not rest:
        return main
    tags = list(main['shows'])
    for r in rest:
        tags += [t for t in r['shows'] if t not in tags]
    main['shows'] = tags
    if not main.get('hand_year'):
        def span(r):
            return (0 if r.get('hand_year') else 1, 0 if r.get('year_sure') else 1,
                    (r['year_to'] or 9999) - (r['year_from'] or 0))
        best = min(group, key=span)
        if best is not group[0] and best.get('year_from'):
            if (best['year_from'], best['year_to']) != (main['year_from'], main['year_to']):
                main['notes'] = (main.get('notes') or '') + ' [Years taken from the copy %s; here they were %s-%s.]' % (
                    best['id'], main['year_from'], main['year_to'])
            for k in ('year_from', 'year_to', 'year_sure'):
                main[k] = best[k]
    best = min(group, key=lambda r: (ORDER.get(r.get('place_sure'), 2), 0 if r.get('lng') else 1))
    if ORDER.get(best.get('place_sure'), 2) < ORDER.get(main.get('place_sure'), 2) or (not main.get('lng') and best.get('lng')):
        for k in ('lng', 'lat', 'heading', 'place_sure'):
            main[k] = best.get(k)
        if best.get('view_from'):
            main['view_from'], main['view_to'] = best['view_from'], best.get('view_to', '')
    nobody = re.compile(r'(unknown|not named|not known|n[ãa]o identificado|signature not read|anonymous)', re.I)
    for k in ('author', 'title', 'title_en', 'view_from', 'view_to'):
        if not main.get(k) or (k == 'author' and nobody.match(str(main[k]))):
            for r in rest:
                if r.get(k) and not (k == 'author' and nobody.match(str(r[k]))):
                    main[k] = r[k]
                    if k == 'author':
                        main['notes'] = (main.get('notes') or '') + ' [Author as the copy %s names him.]' % r['id']
                    break
    free = [r for r in group if r['paid_app'] == 'yes' and r.get('file')]
    if main['paid_app'] != 'yes' and free:
        b = free[0]
        main['free_copy'] = {k: b.get(k) for k in ('id', 'file', 'width', 'height', 'holder', 'page', 'licence')}
    if any(r.get('mirrored') for r in rest) and not main.get('mirrored'):
        main['notes'] = (main.get('notes') or '') + ' [One of the copies is printed mirrored.]'
    return main


def inputs():
    names = read(os.path.join(ROOT, 'merge-names.json'), {'same': {}, 'ru': {}, 'kinds': {}})
    corr = read(os.path.join(ROOT, 'corrections.json'), {})
    records, labels = [], []
    for label in sorted(os.listdir(ROOT)):
        path = os.path.join(ROOT, label, 'catalogue.json')
        if label == 'small' or not os.path.isfile(path):
            continue
        labels.append(label)
        for r in read(path, []):
            r = dict(r)
            r['label'] = label
            r['file'] = label + '/' + r['file'] if r.get('file') else None
            r.setdefault('shows', [])
            records.append(r)
    ids = Counter(r['id'] for r in records)
    assert not [i for i, n in ids.items() if n > 1], 'the same id twice'
    fixes, unknown = corr.get('records', {}), []
    for i in fixes:
        if i not in ids:
            unknown.append(i)
    for r in records:
        c = fixes.get(r['id'])
        if c:
            for k, v in c.get('set', {}).items():
                r[k] = v
                if k in ('year_from', 'year_to'):
                    r['hand_year'] = True
            drop = set(c.get('drop', []))
            r['shows'] = [t for t in r['shows'] if t not in drop] + [t for t in c.get('add', []) if t not in r['shows']]
            if c.get('why'):
                r['notes'] = ((r.get('notes') or '') + ' [Merging: ' + c['why'] + ']').strip()
            if c.get('left_out'):
                r['left_out'] = c['left_out']
            r['checked'] = True
        tags = []
        for t in r['shows']:
            t = names['same'].get(t, t)
            if t and t not in tags:
                tags.append(t)
        r['shows'] = tags
        rights(r)
    return names, corr, records, labels, unknown


def main():
    names, corr, records, labels, unknown = inputs()
    measure(records)
    groups = doubles(records, corr)
    # a record without a file belongs to the one that has the same page
    by_page = defaultdict(list)
    for g in groups:
        for r in g:
            by_page[r.get('page')].append(g)
    alone = []
    told = dict(corr.get('no_file_is', {}))
    for r in records:                       # a later round says in its notes which empty record it fills
        for i in re.findall(r'\bFills ([a-z0-9]+-\d+)', r.get('notes') or ''):
            told.setdefault(i, r['id'])
    where = {r['id']: g for g in groups for r in g}
    for r in records:
        if r['file']:
            continue
        if r['id'] in told and told[r['id']] in where:
            where[told[r['id']]].append(r)
        elif r.get('page') and len({id(g) for g in by_page.get(r['page'], [])}) == 1 and r['page'].count('/') > 3:
            by_page[r['page']][0].append(r)
        else:
            alone.append([r])
    out = [join(g) for g in groups + alone]
    for r in out:
        r.pop('bytes', None)
        r.pop('hand_year', None)
    out.sort(key=lambda r: (r['year_from'] or 9999, r['year_to'] or 9999, r['id']))
    write(os.path.join(ROOT, 'catalogue.json'), out, indent=1)
    page(out, names, records)
    shown = [r for r in out if not r.get('left_out')]
    print('labels', labels, 'records', len(records), 'pictures', len(out), 'joined', len(records) - len(out),
          'left out', len(out) - len(shown))
    print('with a file', sum(1 for r in shown if r['file']), 'paid_app', dict(Counter(r['paid_app'] for r in shown)),
          'free by a copy', sum(1 for r in shown if r.get('free_copy')))
    print('names wanted for', sorted({t for r in out for t in r['shows']} - set(names['ru'])))
    if unknown:
        print('corrections for ids that are not there:', unknown)


# ------------------------------------------------------------------ page

def page(out, names, records):
    import runpy
    prepare = runpy.run_path(os.path.join(ROOT, 'units.py'))['prepare']
    out = prepare(out, records, join)
    rows = []
    for r in out:
        rows.append({k: v for k, v in {
            'i': r['id'], 'f': r['file'], 's': r.get('small'), 't': r.get('title'), 'e': r.get('title_en'),
            'a': r['year_from'], 'b': r['year_to'], 'y': 1 if r.get('year_sure') else 0, 'm': r.get('author'),
            'k': r['kind'], 'p': r['shows'], 'vf': r.get('view_from'), 'vt': r.get('view_to'),
            'c': [round(r['lat'], 5), round(r['lng'], 5)] if r.get('lat') and r.get('lng') else None, 'cs': r.get('place_sure'),
            'h': r.get('holder'), 'u': r.get('page'), 'l': r.get('licence'), 'r': r['paid_app'], 'w': r.get('paid_why'),
            'W': r.get('width'), 'H': r.get('height'), 'n': r.get('notes'), 'x': r.get('left_out'), 'g': r.get('free_copy'),
            'q': r.get('mirrored'), 'z': r.get('turn'), 'da': r.get('depicts_from'), 'db': r.get('depicts_to'),
            'o': [{'i': o['id'], 't': o.get('title'), 'copy': o.get('copy'), 'f': o['file'], 'u': o['page'], 'h': o['holder'], 'W': o['width'], 'H': o['height'], 'r': o['paid_app']} for o in r['also']] or None,
        }.items() if v not in (None, '', [], 0)})
    data = json.dumps({'rows': rows, 'ru': names['ru'], 'kinds': names['kinds']}, ensure_ascii=False,
                      separators=(',', ':')).replace('</', '<\\/')
    with open(os.path.join(ROOT, 'merge-page.html'), encoding='utf-8') as f:
        html = f.read()
    tmp = os.path.join(ROOT, 'index.html.tmp')
    with open(tmp, 'w', encoding='utf-8', newline='\n') as f:
        f.write(html.replace('/*DATA*/', data, 1))
    os.replace(tmp, os.path.join(ROOT, 'index.html'))


if __name__ == '__main__':
    if '--cards' in sys.argv:
        names, _, records, _, _ = inputs()
        page(read(os.path.join(ROOT, 'catalogue.json'), []), names, records)
    else:
        main()
