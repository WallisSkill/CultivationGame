"""Pixel painter for item pictures: vector parts -> bevel light -> 5 tone ramps -> 64 px cell with ink outline."""
import math, re
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

N, S = 64, 6
INK = (27, 18, 36)
_yy, _xx = np.mgrid[0:N * S, 0:N * S]
CROSS = ndi.generate_binary_structure(2, 1)


def rgb(h):
    if not isinstance(h, str): return tuple(h)
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def ramp(h, hi='#fff8e2', lo='#1a1034', k=1.0):
    return [mix(h, lo, min(1, .62 * k)), mix(h, lo, .32 * k), rgb(h), mix(h, hi, .36 * k), mix(h, hi, .74 * k)]


def bez(p, n=14):
    out = []
    for i in range(1, n + 1):
        t = i / n; q = [tuple(v) for v in p]
        while len(q) > 1: q = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(q, q[1:])]
        out.append(q[0])
    return out


def path(d):
    """SVG path (absolute M L Q C Z) or a list of points -> polygon list"""
    if not isinstance(d, str): return [list(d)]
    polys, cur = [], []
    for cmd, args in re.findall(r'([MLQCZ])([^MLQCZ]*)', d):
        v = [float(x) for x in re.findall(r'-?\d*\.?\d+', args)]; pts = list(zip(v[::2], v[1::2]))
        if cmd == 'M':
            if cur: polys.append(cur)
            cur = [pts[0]] + pts[1:]
        elif cmd == 'L': cur += pts
        elif cmd == 'Q':
            for i in range(0, len(pts), 2): cur += bez([cur[-1]] + pts[i:i + 2])
        elif cmd == 'C':
            for i in range(0, len(pts), 3): cur += bez([cur[-1]] + pts[i:i + 3])
    if cur: polys.append(cur)
    return polys


class Cell:
    def __init__(s):
        s.col = np.zeros((N, N, 3), float); s.on = np.zeros((N, N), bool)
        s.g = np.zeros((N, N, 3), float); s.ga = np.zeros((N, N), float)
        s.m = [(1, 0, 32, 0, 1, 32)]; s.tops = []

    # ---- transform: units are cell pixels, origin at the middle
    def push(s, x=0, y=0, rot=0, k=1, kx=None):
        a, b, c, d, e, f = s.m[-1]; r = math.radians(rot); kx = k if kx is None else kx
        A, B, D, E = math.cos(r) * kx, -math.sin(r) * k, math.sin(r) * kx, math.cos(r) * k
        s.m.append((a * A + b * D, a * B + b * E, a * x + b * y + c, d * A + e * D, d * B + e * E, d * x + e * y + f)); return s

    def pop(s): s.m.pop()
    def __enter__(s): return s
    def __exit__(s, *a): s.pop()

    def pt(s, x, y):
        a, b, c, d, e, f = s.m[-1]; return a * x + b * y + c, d * x + e * y + f

    def mask(s, polys, holes=()):
        im = Image.new('1', (N * S, N * S)); dr = ImageDraw.Draw(im)
        for p in polys: dr.polygon([(x * S, y * S) for x, y in (s.pt(*q) for q in p)], fill=1)
        for p in holes: dr.polygon([(x * S, y * S) for x, y in (s.pt(*q) for q in p)], fill=0)
        return np.asarray(im)

    def paint(s, hi, col, bevel=5, tone=0, flat=False, line=True, thr=.46):
        cov = hi.reshape(N, S, N, S).mean((1, 3)); px = cov > thr
        if not px.any(): return px
        r = col if isinstance(col, list) else ramp(col)
        if flat: idx = np.full((N, N), 2 + tone)
        else:
            ys, xs = np.where(px); y0, y1, x0, x1 = max(0, ys.min() - 2), min(N, ys.max() + 3), max(0, xs.min() - 2), min(N, xs.max() + 3)
            q = np.pad(hi[y0 * S:y1 * S, x0 * S:x1 * S], 1); d = np.minimum(ndi.distance_transform_edt(q) / (bevel * S), 1)
            h = ndi.gaussian_filter(np.sqrt(1 - (1 - d) ** 2) * bevel * S, S * .7, truncate=3); gy, gx = np.gradient(h); nz = 1 / np.sqrt(gx * gx + gy * gy + 1)
            v = ((gx * .5 + gy * .66 + .56) * nz)[1:-1, 1:-1]; q = q[1:-1, 1:-1]; box = lambda A: A.reshape(y1 - y0, S, x1 - x0, S).sum((1, 3))
            idx = np.zeros((N, N), int); idx[y0:y1, x0:x1] = np.digitize(box(v * q) / np.maximum(box(q), 1), [.12, .40, .68, .93]) + tone
        idx = np.clip(idx, 0, len(r) - 1); c = np.array([rgb(q) for q in r], float)[idx]
        if line:
            e = ndi.binary_dilation(px, CROSS) & ~px & s.on; s.col[e] = s.col[e] * .42 + np.array(INK) * .36
        s.col[px] = c[px]; s.on |= px; return px

    # ---- parts
    def f(s, d, col, holes=None, **k): return s.paint(s.mask(path(d), path(holes) if holes else ()), col, **k)

    def e(s, x, y, a, b=None, col='#fff', rot=0, hole=0, **k):
        b = a if b is None else b; r = math.radians(rot); q = lambda A, B: [(x + math.cos(t) * A * math.cos(r) - math.sin(t) * B * math.sin(r), y + math.cos(t) * A * math.sin(r) + math.sin(t) * B * math.cos(r)) for t in np.linspace(0, 2 * math.pi, 48)]
        return s.paint(s.mask([q(a, b)], [q(a * hole, b * hole)] if hole else ()), col, **k)

    def l(s, pts, w, col, w2=None, **k):
        """stroke with round ends, width can taper from w to w2"""
        pts = path(pts)[0]; w2 = w if w2 is None else w2; ps = []; n = len(pts)
        dense = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            m = max(1, int(math.dist(a, b) / .6)); dense += [(a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m) for i in range(1, m + 1)]
        for i, (x, y) in enumerate(dense):
            r = (w + (w2 - w) * i / max(1, len(dense) - 1)) / 2; ps.append([(x + math.cos(t) * r, y + math.sin(t) * r) for t in np.linspace(0, 2 * math.pi, 14)])
        return s.paint(s.mask(ps), col, **{'bevel': max(w, w2) / 2, **k})

    def dot(s, x, y, col, r=1.0): s.e(x, y, r, col=[col] * 5, flat=True, line=False, thr=.3)
    def flat(s, d, col, **k): return s.f(d, [rgb(col)] * 5, flat=True, line=False, **k)

    def glow(s, x, y, r, col, a=.8):
        X, Y = s.pt(x, y); d = np.hypot(_xx[::S, ::S] / S - X + .5, _yy[::S, ::S] / S - Y + .5) / r
        v = np.clip(1 - d, 0, 1); v = np.floor(v * 5) / 5 * a * 1.25; v = np.clip(v, 0, a); m = v > s.ga; s.g[m] = rgb(col); s.ga = np.maximum(s.ga, v)

    def spark(s, x, y, r=4, col='#ffffff', core='#ffffff'): X, Y = s.pt(x, y); s.tops.append((X, Y, r, rgb(col), rgb(core)))

    def out(s, rim=None, ink=INK, rim_a=.8):
        on = s.on; edge = ndi.binary_dilation(on, CROSS) & ~on
        rgbA = np.zeros((N, N, 4), float); rgbA[..., :3] = s.g; rgbA[..., 3] = s.ga * 255
        if rim:
            r2 = ndi.binary_dilation(on | edge, CROSS) & ~on & ~edge; rgbA[r2] = (*rgb(rim), 255 * rim_a)
        rgbA[edge] = (*ink, 255); rgbA[on, :3] = s.col[on]; rgbA[on, 3] = 255
        for X, Y, r, c, core in s.tops:
            cx, cy = int(X), int(Y)
            for dx in range(-r, r + 1):
                for dy in range(-r, r + 1):
                    if dx and dy and not (abs(dx) == abs(dy) == 1 and r > 3): continue
                    x, y = cx + dx, cy + dy
                    if 0 <= x < N and 0 <= y < N: t = 1 - (abs(dx) + abs(dy)) / (r + 1); rgbA[y, x] = (*(core if abs(dx) + abs(dy) <= r * .45 else c), max(rgbA[y, x, 3], 255 * min(1, .35 + t)))
        a = np.clip(rgbA, 0, 255); a[..., 3] = np.round(a[..., 3] / 17) * 17; a[a[..., 3] < 20] = 0
        return Image.fromarray(a.round().astype('uint8'), 'RGBA')
