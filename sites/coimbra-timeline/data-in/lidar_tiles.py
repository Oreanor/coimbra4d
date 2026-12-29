"""Download the public LiDAR levels used by DGT's Portugal 3D viewer.

Offline preparation only. Requires numpy, lazrs and pyproj. No viewer code
or service credentials. Source: Direção-Geral do Território (DGT), CC BY 4.0.
https://dados.gov.pt/pt/datasets/dados-lidar-de-portugal-continental/
"""
from pathlib import Path
import concurrent.futures
import io
import json
import re
import struct
import subprocess
import sys
import lazrs
import numpy as np
from pyproj import Transformer

APP = Path(__file__).resolve().parents[3]
CACHE = APP / 'node_modules/.cache/coimbra-lidar'
BASE = 'https://portugal3d.dgterritorio.gov.pt'
# PT-TM06 kilometre squares containing today's houses, southwest corners.
TILES = [
    (-25, 60), (-26, 60), (-25, 59), (-24, 60), (-26, 59), (-24, 59),
    (-24, 58), (-26, 58), (-25, 58), (-25, 61), (-24, 61), (-23, 59),
    (-23, 58), (-23, 60), (-26, 61), (-27, 59), (-24, 57), (-23, 61),
    (-23, 57), (-25, 57), (-27, 58), (-27, 60), (-27, 61), (-24, 62)]
# LAS point format 8. XYZ are integer centimetres, not map pixels.
DTYPE = np.dtype(dict(names=['x', 'y', 'h', 'cls', 'red', 'nir'],
                      formats=['<i4', '<i4', '<i4', 'u1', '<u2', '<u2'],
                      offsets=[0, 4, 8, 16, 30, 36], itemsize=38))
FORUM = (-8.4257, 40.2091)
MIDDLE = Transformer.from_crs(4326, 3857, always_xy=True).transform(*FORUM)
SCALE = np.cos(np.radians(FORUM[1])) * (40075016.7 / (2 * np.pi * 6378137))
PROJECT = Transformer.from_crs(3763, 3857, always_xy=True)


def world(x, y):
    """Same local metres as scripts/town/ground.mjs, east and south."""
    a, b = PROJECT.transform(x, y)
    return (a - MIDDLE[0]) * SCALE, (MIDDLE[1] - b) * SCALE


def request(path, span=None):
    cmd = ['curl', '--fail', '--silent', '--show-error', '--connect-timeout', '15',
           '--max-time', '100', '--retry', '2', '--max-filesize', '70000000']
    if span:
        cmd.extend(['--range', '%d-%d' % span])
    data = subprocess.run(cmd + [BASE + path], check=True, stdout=subprocess.PIPE).stdout
    if span and len(data) != span[1] - span[0] + 1:
        raise ValueError(f'Incomplete byte range for {path}')
    return data


def chunks(meta, tile):
    # The viewer publishes the LAS header, VLRs and LAZ chunk table together.
    start, offset, count, fmt, size = struct.unpack_from('<HIIBH', meta, 94)
    if (start, count, fmt & 127, size) != (375, 3, 8, DTYPE.itemsize):
        raise ValueError('Unexpected DGT point format')
    scales = struct.unpack_from('<6d', meta, 131)
    if scales != (.01, .01, .01, 0, 0, 0):
        raise ValueError('Check coordinate scales')
    x1, x0, y1, y0 = struct.unpack_from('<4d', meta, 179)
    if any(abs(a - b) > 2 for a, b in zip([x0, y0, x1, y1],
            [1000*tile[0], 1000*tile[1], 1000*tile[0]+1000, 1000*tile[1]+1000])):
        raise ValueError(f'Unexpected tile bounds: {tile}')
    vlrs = {}
    for _ in range(count):
        name, _, length = struct.unpack_from('<16sHH', meta, start+2)
        start += 54
        vlrs[name.rstrip(b'\0')] = meta[start:start+length]
        start += length
    if start != offset:
        raise ValueError('Unexpected variable length records')
    vlr, tree = vlrs[b'laszip encoded'], vlrs[b'Hierarchy data']
    table = lazrs.read_chunk_table_only(io.BytesIO(meta[offset+8:]), lazrs.LazVlr(vlr))
    levels = {}
    for i in range(len(table)):
        _, depth, index = struct.unpack_from('<QBI', tree, 21+25*i)
        levels[index] = depth
    if sorted(levels) != list(range(len(table))) or min(levels.values()) != 1:
        raise ValueError('Unexpected DGT hierarchy')
    # Keep overview levels down to 125 m blocks. These normally sit at
    # the end, but a sparse leaf can be at the beginning of a tile.
    starts = [offset + 8]
    for _, n in table:
        starts.append(starts[-1] + n)
    if struct.unpack_from('<Q', meta, offset)[0] != starts[-1]:
        raise ValueError('Unexpected chunk offsets')
    spans, records = [], []
    chosen = sorted(i for i, d in levels.items() if d <= 4)
    first = last = chosen[0]
    for i in chosen[1:] + [None]:
        if i is None or starts[i+1] - starts[first] > 60000000 or i - last > 48:
            spans.append((starts[first], starts[last+1] - 1))
            records.extend(table[first:last+1])
            first = i
        last = i
    return vlr, records, spans


def files(tile):
    name = CACHE / ('%d_%d' % tile)
    return name.with_suffix('.json'), name.with_suffix('.meta'), name.with_suffix('.part')


def fetch(tile):
    info, header, block = files(tile)
    u, v = tile
    if not info.exists():
        p = request(f'/info/point?x={u*1000+500}&y={v*1000+500}&location=portugal')
        obj = json.loads(p)
        if not obj.get('exists') or obj.get('type') != 'single' or obj.get('epsg') != '3763':
            raise ValueError(f'No PT-TM06 tile for {tile}')
        info.write_bytes(p)
    name = json.loads(info.read_bytes())['filename']
    if not re.fullmatch(r'LO-[0-9_-]+v\d+\.laz', name):
        raise ValueError(name)
    tail = name + '?location=portugal'
    if not header.exists():
        header.write_bytes(request('/laz/meta/' + tail))
    _, table, spans = chunks(header.read_bytes(), tile)
    if not block.exists() or block.stat().st_size != sum(b-a+1 for a, b in spans):
        block.write_bytes(b''.join(request('/laz/' + tail, span) for span in spans))
    print(tile, name, sum(n for n, _ in table), 'points', block.stat().st_size, 'bytes', flush=True)


def read(tile):
    info, header, block = files(tile)
    vlr, table, spans = chunks(header.read_bytes(), tile)
    if block.stat().st_size != sum(b-a+1 for a, b in spans):
        raise ValueError(f'Incomplete point block for {tile}')
    out = np.empty(sum(n for n, _ in table), dtype=DTYPE)
    lazrs.decompress_points_with_chunk_table(block.read_bytes(), vlr, out.view('u1'), table)
    return json.loads(info.read_bytes())['filename'], out


if __name__ == '__main__':
    CACHE.mkdir(parents=True, exist_ok=True)
    failed = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        jobs = {pool.submit(fetch, tile): tile for tile in TILES}
        for job in concurrent.futures.as_completed(jobs):
            if job.exception():
                print(jobs[job], job.exception(), file=sys.stderr)
                failed.append(jobs[job])
    if failed:
        sys.exit(f'Missing squares: {failed}')
