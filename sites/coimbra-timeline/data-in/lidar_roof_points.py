"""Spatial index of individual class 6 returns for offline roof fitting.

Use the same DGT LAZ blocks as lidar_grid.py. Local x east, z south and
elevation in metres. Only compact plane equations go into the town.
"""
import json
import numpy as np
from lidar_tiles import CACHE, TILES, files, read, world

SIDE = 16
FOLDER = CACHE / 'roof-points'


def index():
    FOLDER.mkdir(exist_ok=True)
    total = 0
    for tile in TILES:
        name, points = read(tile)
        roof = points[(points['cls'] == 6) & (points['h'] > 0) & (points['h'] < 40000)]
        del points
        x, z = world(roof['x']*.01, roof['y']*.01)
        xyz = np.column_stack((x, z, roof['h']*.01)).astype('f4')
        col, row = np.floor(xyz[:, :2]/SIDE).astype('i4').T
        order = np.argsort(row*4096 + col, kind='stable')
        starts = np.flatnonzero(np.r_[True, np.diff((row*4096 + col)[order]) != 0])
        np.save(FOLDER/(name+'.npy'), xyz[order])
        # A local bin can straddle two or even four neighbouring LAZ tiles.
        idx = np.column_stack((col[order[starts]], row[order[starts]], starts, np.r_[starts[1:],len(xyz)]))
        np.save(FOLDER/(name+'.bins.npy'), idx.astype('i4'))
        total += len(xyz)
        print(name, len(xyz), flush=True)
    print(total, 'building returns')


class RoofCloud:
    def __init__(self):
        self.bins = {}
        for tile in TILES:
            name = json.loads(files(tile)[0].read_bytes())['filename']
            xyz = np.load(FOLDER/(name+'.npy'), mmap_mode='r')
            for i,j,start,end in np.load(FOLDER/(name+'.bins.npy')):
                self.bins.setdefault((int(i),int(j)), []).append(xyz[start:end])

    def window(self, bounds):
        a,b,c,d = np.floor(np.asarray(bounds)/SIDE).astype(int)
        chunks = [v for i in range(a,c+1) for j in range(b,d+1)
                  for v in self.bins.get((i,j), ())]
        if not chunks:
            return np.empty((0,3))
        pts = np.concatenate(chunks)
        x,z,_ = pts.T
        west,north,east,south = bounds
        return pts[(x>=west) & (z>=north) & (x<=east) & (z<=south)].astype('f8')


if __name__ == '__main__':
    index()
