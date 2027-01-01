"""Stands in for the package fast-simplification where it is not installed: the same call, the work is done by meshReduce.mjs (node, meshoptimizer).
Import it before any of the sculpture scripts."""
import subprocess
import sys
import tempfile
import types
from pathlib import Path
import numpy as np


def simplify(points, faces, target_reduction=None, target_count=None, agg=7, **_):
    limit = int(target_count if target_count is not None else len(faces)*(1-target_reduction))
    if len(faces) <= limit:
        return points, faces
    size = 1000/max(float(np.ptp(points, axis=0).max()), 1e-9)  # the reducer counts in mm
    with tempfile.TemporaryDirectory() as folder:
        p, q = Path(folder)/'a.bin', Path(folder)/'b.bin'
        p.write_bytes(np.array([len(points), len(faces)], '<u4').tobytes()+np.asarray(points*size, '<f4').tobytes()+np.asarray(faces, '<u4').tobytes())
        subprocess.run(['node', 'scripts/town/meshReduce.mjs', str(p), str(q), str(limit)], check=True)
        data = q.read_bytes()
    n, m = np.frombuffer(data, '<u4', 2)
    return (np.frombuffer(data, '<f4', n*3, 8).reshape(-1, 3)/size).astype('f4'), np.frombuffer(data, '<u4', m*3, 8+n*12).reshape(-1, 3).astype('i4')


try:
    import fast_simplification  # noqa: F401
except ImportError:
    sys.modules['fast_simplification'] = types.ModuleType('fast_simplification')
    sys.modules['fast_simplification'].simplify = simplify
