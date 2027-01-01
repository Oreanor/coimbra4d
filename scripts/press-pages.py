"""Compress photographed text pages: python -X utf8 scripts/press-pages.py OUT FILE... [--rotate 90] [--long 2600] [--quality 60]

Levels the paper, raises contrast, sharpens slightly and saves a grey JPEG. Only for plain text pages.
Sources are never changed; existing results are skipped. --rotate is clockwise.
"""
import argparse, os
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path


def press(job):
    import numpy as np
    from PIL import Image, ImageFilter, ImageOps
    src, dst, rotate, long, quality = job
    with Image.open(src) as im:
        im.draft('L', im.size)
        page = ImageOps.exif_transpose(im).convert('L')
    page = page.rotate(-rotate, expand=True)
    k = min(1, long / max(page.size))
    page = page.resize((round(page.width * k), round(page.height * k)), Image.LANCZOS)
    paper = page.resize((max(1, page.width // 16), max(1, page.height // 16)), Image.BOX)
    paper = paper.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(5)).resize(page.size, Image.BICUBIC)
    x = np.clip(np.asarray(page, np.float32) / np.maximum(np.asarray(paper, np.float32), 60), 0, 1)
    x = np.clip((x - .30) / .67, 0, 1)
    tmp = dst.with_name(dst.name + '.part')
    Image.fromarray((x * 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2, 60, 3)).save(tmp, 'JPEG', quality=quality, optimize=True)
    os.replace(tmp, dst)
    return src.stat().st_size, dst.stat().st_size


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('out', type=Path)
    p.add_argument('files', type=Path, nargs='+')
    p.add_argument('--rotate', type=int, default=0)
    p.add_argument('--long', type=int, default=2600)
    p.add_argument('--quality', type=int, default=60)
    a = p.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    jobs = [(f, a.out / (f.stem + '.jpg'), a.rotate, a.long, a.quality) for f in a.files]
    if len({j[1] for j in jobs}) < len(jobs) or any(j[0].resolve() == j[1].resolve() for j in jobs):
        p.error('output would overwrite a source or another page')
    jobs = [j for j in jobs if not j[1].exists()]
    with ProcessPoolExecutor(4) as pool:
        sizes = list(pool.map(press, jobs))
    print(len(sizes), 'pages,', sum(s for s, _ in sizes) // 1024, 'KB ->', sum(d for _, d in sizes) // 1024, 'KB')
