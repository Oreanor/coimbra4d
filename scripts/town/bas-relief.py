"""Low relief as one surface: how high the stone stands over its wall at every point. Bodies, cloth and heads melt into the ground with a
soft foot and into each other, so nothing looks glued on. Millimetres, x to the viewer's right, y up, the wall at 0."""
import numpy as np


def ease(t):
    t = np.clip(t, 0, 1)
    return t*t*(3-2*t)


def curve(rows, n=6):
    """A smooth line through points of any number of columns."""
    q = np.array(rows, float)
    if len(q) < 3:
        return np.array([q[0]+(q[-1]-q[0])*t for t in np.linspace(0, 1, n+1)])
    e = np.vstack([2*q[0]-q[1], q, 2*q[-1]-q[-2]])
    out = []
    for a, b, c, d in zip(e, e[1:], e[2:], e[3:]):
        for t in np.arange(n)/n:
            out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array([*out, q[-1]])


class Relief:
    def __init__(self, x0, x1, y0, y1, step=2.5):
        self.step = step
        self.x, self.y = np.arange(x0, x1+step, step), np.arange(y0, y1+step, step)
        self.X, self.Y = np.meshgrid(self.x, self.y)
        self.H = np.zeros_like(self.X)

    def near(self, g, room):
        """The part of the board round some points, drawn on alone: a Relief that shares this one's stone."""
        q = np.array(g, float)
        i0, i1 = np.searchsorted(self.x, [q[:, 0].min()-room, q[:, 0].max()+room])
        j0, j1 = np.searchsorted(self.y, [q[:, 1].min()-room, q[:, 1].max()+room])
        o = Relief.__new__(Relief)
        o.step, o.x, o.y = self.step, self.x[i0:i1], self.y[j0:j1]
        o.X, o.Y, o.H = self.X[j0:j1, i0:i1], self.Y[j0:j1, i0:i1], self.H[j0:j1, i0:i1]
        return o

    def join(self, h, k):
        """The higher of two surfaces, with a fillet of k mm between them."""
        t = np.clip(.5+.5*(h-self.H)/k, 0, 1)
        self.H[:] = self.H+(h-self.H)*t+k*t*(1-t)*.6

    def along(self, g):
        """Distance to a line and where along it the nearest point lies, 0 to its last index."""
        best, where = np.full_like(self.X, 1e9), np.zeros_like(self.X)
        for i, (a, b) in enumerate(zip(g[:, :2], g[1:, :2])):
            d = b-a
            t = np.clip(((self.X-a[0])*d[0]+(self.Y-a[1])*d[1])/max(d@d, 1e-9), 0, 1)
            r = np.hypot(self.X-a[0]-t*d[0], self.Y-a[1]-t*d[1])
            k = r < best
            best[k], where[k] = r[k], i+t[k]
        return best, where

    def limb(self, *rows, k=6, flat=1.):
        """A rounded length of stone: x, y, height of its axis, radius."""
        g = curve(rows)
        self = self.near(g, 2.6*g[:, 3].max()+g[:, 2].max()+k)
        d, t = self.along(g)
        i = np.arange(len(g))
        z, r = np.interp(t, i, g[:, 2]), np.interp(t, i, g[:, 3])
        u = d/r
        self.join(z+flat*r*np.where(u < .85, np.sqrt(np.maximum(0, 1-u*u)), .527-1.61*(u-.85)), k)

    def inside(self, outline):
        """How deep a point lies within a closed soft outline, negative outside."""
        q = np.array(outline, float)
        g = curve([*q[-2:], *q, *q[:3]], 4)[8:-8]
        d, _ = self.along(g)
        odd = np.zeros(self.X.shape, bool)
        for a, b in zip(g, np.roll(g, -1, 0)):
            if a[1] != b[1]:
                odd ^= ((a[1] > self.Y) != (b[1] > self.Y)) & (self.X < (b[0]-a[0])*(self.Y-a[1])/(b[1]-a[1])+a[0])
        return np.where(odd, d, -d)

    def mass(self, outline, high, soft, k=6, slope=(0, 0)):
        """A swelling within an outline: it rises over `soft` mm from its edge. slope: how it leans, mm of height to a mm."""
        self = self.near(outline, 30)
        d = self.inside(outline)
        c = np.mean(np.array(outline, float), axis=0)
        top = high+slope[0]*(self.X-c[0])+slope[1]*(self.Y-c[1])
        self.join(np.where(d > 0, top*(1-np.exp(-np.maximum(d, 0)/soft)), d*1.2), k)

    def fold(self, rows, wide, high, lean=0.):
        """A ridge, or a valley when high is below 0, that fades at both ends. It lies only on what is already carved."""
        g = curve(rows)
        self = self.near(g, 3*wide)
        d, t = self.along(g)
        u = t/(len(g)-1)
        self.H += high*np.exp(-(d/wide)**2)*np.clip(4*np.minimum(u+.06, 1.06-u), 0, 1)*ease((self.H-.5)/5)

    def raster(self, v, f):
        """The height of the nearest triangle over every cell, -1000 where there is none."""
        top = np.full_like(self.X, -1e3)
        x0, y0 = self.x[0], self.y[0]
        for a, b, c in v[np.asarray(f)]:
            n = (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
            if n <= 1e-6:
                continue
            i0, i1 = (int(np.clip(o, 0, len(self.x))) for o in (np.ceil((min(a[0], b[0], c[0])-x0)/self.step), np.floor((max(a[0], b[0], c[0])-x0)/self.step)+1))
            j0, j1 = (int(np.clip(o, 0, len(self.y))) for o in (np.ceil((min(a[1], b[1], c[1])-y0)/self.step), np.floor((max(a[1], b[1], c[1])-y0)/self.step)+1))
            if i0 >= i1 or j0 >= j1:
                continue
            X, Y = self.X[j0:j1, i0:i1], self.Y[j0:j1, i0:i1]
            s = ((b[0]-X)*(c[1]-Y)-(b[1]-Y)*(c[0]-X))/n
            t = ((c[0]-X)*(a[1]-Y)-(c[1]-Y)*(a[0]-X))/n
            q = np.where((s >= -1e-6) & (t >= -1e-6) & (s+t <= 1+1e-6), s*a[2]+t*b[2]+(1-s-t)*c[2], -1e3)
            top[j0:j1, i0:i1] = np.maximum(top[j0:j1, i0:i1], q)
        return top

    def stamp(self, part, z, squash, k=4):
        """A figure in the round pressed into the ground: z is where its middle comes, squash how flat."""
        v, f = part
        v = np.array(v, float)
        v[:, 2] = z+(v[:, 2]-v[:, 2].mean())*squash
        top = self.raster(v, f)
        solid = top > -500
        e = np.pad(solid, 1)
        rim = solid & ~(e[:-2, 1:-1] & e[2:, 1:-1] & e[1:-1, :-2] & e[1:-1, 2:])
        px, py, pz = self.X[rim], self.Y[rim], top[rim]
        foot = np.full_like(top, -1e3)
        out = np.argwhere(~solid & (np.hypot(self.X-v[:, 0].mean(), self.Y-v[:, 1].mean()) < np.ptp(v[:, 0])+30))
        for c in np.array_split(out, max(1, len(out)//2000)):  # its foot goes down to the ground around it, straight out from the outline
            i, j = c.T
            foot[i, j] = (pz[None]-2.2*np.hypot(self.X[i, j][:, None]-px, self.Y[i, j][:, None]-py)).max(1)
        top = np.where(solid, top, foot)
        for n_ in range(4):  # the outline of the grid is not seen in it
            e = np.pad(top, 1, mode='edge')
            soft = (4*top+2*(e[:-2, 1:-1]+e[2:, 1:-1]+e[1:-1, :-2]+e[1:-1, 2:])+e[:-2, :-2]+e[2:, 2:]+e[:-2, 2:]+e[2:, :-2])/16
            steep = np.hypot(*np.gradient(soft, self.step))
            top = top+(soft-top)*ease((steep-.9)/.8)
        self.join(top, k)

    def smooth(self, times=1):
        for _ in range(times):
            e = np.pad(self.H, 1, mode='edge')
            self.H = (4*self.H+2*(e[:-2, 1:-1]+e[2:, 1:-1]+e[1:-1, :-2]+e[1:-1, 2:])+e[:-2, :-2]+e[2:, 2:]+e[:-2, 2:]+e[2:, :-2])/16

    def mesh(self, limit, sink=1.2, keep=None):
        """The carved part only. Its edge lies `sink` mm within the wall."""
        import fast_simplification
        ny, nx = self.H.shape
        v = np.column_stack([self.X.ravel(), self.Y.ravel(), self.H.ravel()-sink])
        i = np.arange(ny*nx).reshape(ny, nx)
        a, b, c, d = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()
        q = abs(v[a, 2]-v[c, 2]) <= abs(v[b, 2]-v[d, 2])
        f = np.where(np.repeat(q, 2)[:, None], np.stack([np.stack([a, b, c], 1), np.stack([a, c, d], 1)], 1).reshape(-1, 3), np.stack([np.stack([a, b, d], 1), np.stack([b, c, d], 1)], 1).reshape(-1, 3))
        f = f[(v[f][:, :, 2] > -sink+.25).any(1)]
        if keep is not None:
            f = f[keep(v[f].mean(1))]
        u, back = np.unique(f, return_inverse=True)
        v, f = v[u], back.reshape(-1, 3)
        if len(f) > limit:
            v, f = fast_simplification.simplify(v.astype('f4'), f.astype('i4'), target_reduction=1-limit/len(f), agg=7)
        return np.asarray(v, float), np.asarray(f)


def shadow(part, step=4.):
    """The front of a figure as seen from +Z: gives its height at a point, None beside it."""
    v, f = part
    v = np.asarray(v, float)
    r = Relief(v[:, 0].min()-step, v[:, 0].max()+step, v[:, 1].min()-step, v[:, 1].max()+step, step)
    top = r.raster(v, f)
    for _ in range(2):  # narrow slits are bridged
        e = np.pad(top, 1, constant_values=-1e3)
        best = np.maximum.reduce([e[:-2, 1:-1], e[2:, 1:-1], e[1:-1, :-2], e[1:-1, 2:]])
        top = np.where(top > -500, np.maximum(top, best-step*1.5), top)

    def at_(x, y):
        i, j = int(round((x-r.x[0])/step)), int(round((y-r.y[0])/step))
        return top[j, i] if 0 <= j < top.shape[0] and 0 <= i < top.shape[1] and top[j, i] > -500 else None
    return at_


def lay(lines, over, lift, fall=.5, sunk=False):
    """Folds of a cloth that lies on a body: points x, y of every line, a third number is a depth of its own where the body ends or lies deeper.
    Past the edge of the body the cloth hangs: it goes back no faster than `fall`. sunk: its upper edge comes out of the stone."""
    out = []
    for q in lines:
        g = curve([(u[0], u[1]) for u in q], 5)
        t = np.linspace(0, len(q)-1, len(g))
        own = [i for i, u in enumerate(q) if len(u) == 3]
        z = np.array([-1e3 if (o := over(*u)) is None else o+lift for u in g])
        if own:
            e = np.interp(t, own, [q[i][2] for i in own])
            z = np.where((t >= own[0]-.5) & (t <= own[-1]+.5) | (z < -500), np.maximum(z, e), z)
        d = np.concatenate([[0], np.hypot(*np.diff(g, axis=0).T)])
        for i in range(1, len(z)):
            z[i] = max(z[i], z[i-1]-fall*d[i])
        for i in range(len(z)-2, -1, -1):
            z[i] = max(z[i], z[i+1]-1.2*d[i+1])
        for _ in range(4):
            z[1:-1] = np.maximum((z[:-2]+2*z[1:-1]+z[2:])/4, z[1:-1]-1.5)
        if sunk:
            z = z-(1-ease(t/(.16*(len(q)-1))))*lift*2.2
        out.append([(*u, e) for u, e in zip(g[::2], z[::2])])
    return out
