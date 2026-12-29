"""Linh bao (one picture each), relics, pills, gems, roots, materials, loot, black market goods."""
import math
from pix import *
from gear import gem, motif, BANDS

W, B, GOLD, WOOD, SIL, JADE, PAPER, RED = '#ffffff', INK, '#e8b53c', '#6e4526', '#c8d4e2', '#4fbf94', '#f8e6b4', '#d8342c'
#       main, dark partner, light partner, accent, glow
EL = {'Kim': ('#d4dfec', '#4a5878', '#fffbe8', '#ffd02e', '#ffe27a'), 'Moc': ('#3fae58', '#1c5c44', '#dff5c0', '#b6ff4a', '#7dff8a'), 'Thuy': ('#2f7fdc', '#1b3a86', '#d8f2ff', '#5cecff', '#4ab8ff'),
      'Hoa': ('#dc3a2c', '#701a2a', '#ffe2b0', '#ffb224', '#ff6a2a'), 'Tho': ('#b0763a', '#5a3822', '#fbe6bc', '#ffe06a', '#ffc25a')}
R = lambda col: ramp(col, hi='#ffffff')


def circ(n, r, a0=0): return [(math.sin(math.radians(a0 + i * 360 / n)) * r, -math.cos(math.radians(a0 + i * 360 / n)) * r) for i in range(n)]
def star(n, r1, r2, a0=0): return [(math.sin(math.radians(a0 + i * 180 / n)) * (r2 if i % 2 else r1), -math.cos(math.radians(a0 + i * 180 / n)) * (r2 if i % 2 else r1)) for i in range(2 * n)]
def bolt(c, x, y, k, col='#ffe23a'):
    with c.push(x, y, 0, k): c.f([(3, -16), (-9, 2), (-1.4, 2), (-5, 16), (9, -4), (1.6, -4), (6, -16)], R(col), bevel=3)
def flame(c, x, y, k, a='#e8361e', b='#ffa01e', d='#fff2a0'):
    with c.push(x, y, 0, k): c.f('M1 -24 Q17 -8 15 6 Q13 20 0 20 Q-14 20 -15 6 Q-15 -2 -9 -9 Q-7 -3 -4 -4 Q-6 -15 1 -24 Z', a, bevel=7); c.f('M1 -10 Q10 0 9 8 Q8 17 0 17 Q-9 17 -9 8 Q-9 2 -4 -1 Q0 0 1 -10 Z', b, bevel=5); c.f('M1 2 Q6 8 5 12 Q3 16 0 16 Q-5 16 -5 11 Q-4 6 1 2 Z', d, bevel=3)
def leaf(c, x, y, a, k, col='#4fc060'):
    with c.push(x, y, a, k): c.f('M0 0 Q-11 -9 0 -24 Q11 -9 0 0 Z', col, bevel=5); c.l([(0, -2), (0, -18)], 1.2, mix(col, B, .4), line=False)
def swirl(c, x, y, r, w, col, a0=0, turns=1.6, w2=1, **k):
    n = 34; c.l([(x + math.cos(a0 + t / n * turns * 6.283) * r * (1 - t / n * .92), y + math.sin(a0 + t / n * turns * 6.283) * r * (1 - t / n * .92)) for t in range(n)], w, col, w2, **k)
def sword(c, x, y, a, k, blade, hilt=GOLD, ac=None):
    with c.push(x, y, a, k):
        c.f('M-5 12 L-4.6 -22 L0 -34 L4.6 -22 L5 12 Z', blade, bevel=5); c.flat('M0 -31 L3.7 -22 L4 12 L0 12 Z', mix(blade if isinstance(blade, (str, tuple)) else blade[2], B, .33)); c.l([(0, 14), (0, 26)], 4.4, WOOD); c.f('M-11 10 Q0 14 11 10 L10 15 Q0 19 -10 15 Z', hilt, bevel=2.5); c.e(0, 28, 3.4, col=hilt, bevel=2)
        if ac: c.dot(0, 13.4, ac, 2)
def pill(c, x, y, r, col, seam=None):
    c.e(x, y, r, col=R(col), bevel=r)
    if seam: c.l([(x - r * .82, y + r * .22), (x, y + r * .55), (x + r * .82, y + r * .22)], max(1.6, r * .22), seam, line=False, flat=True)
    c.dot(x - r * .34, y - r * .42, W, max(1, r * .2))
def bottle(c, body, neck, cork, k=1, y=0, wide=1):
    with c.push(0, y, 0, k): c.f(f'M-5 -14 L5 -14 L6 -8 Q{18 * wide} -2 {17 * wide} 12 Q{15 * wide} 27 0 27 Q{-15 * wide} 27 {-17 * wide} 12 Q{-18 * wide} -2 -6 -8 Z', body, bevel=11); c.f('M-8 -18 L8 -18 L7 -12 L-7 -12 Z', neck, bevel=2.6); c.f('M-6 -18 L-5 -27 L5 -27 L6 -18 Z', cork, bevel=4)
def scroll(c, paper, rod, k=1):
    with c.push(0, 0, 0, k): c.f('M-18 -19 L18 -19 L18 19 L-18 19 Z', paper, bevel=4); [(c.f(f'M-24 {y - 5} L24 {y - 5} L24 {y + 5} L-24 {y + 5} Z', rod, bevel=5), c.e(-25, y, 3.2, 4.4, GOLD, bevel=2), c.e(25, y, 3.2, 4.4, GOLD, bevel=2)) for y in (-21, 21)]
def talis(c, paper, k=1, a=0, frame=None):
    with c.push(0, 0, a, k):
        c.f('M-15 -29 L15 -29 L15 29 L-15 29 Z', frame or mix(paper, '#a04a1c', .5), bevel=2.5); c.f('M-12 -26 L12 -26 L12 26 L-12 26 Z', paper, bevel=2)
def book(c, cover, spine, page=PAPER, k=1):
    with c.push(0, 0, -8, k): c.f('M-17 -25 L21 -25 L21 29 L-17 29 Z', page, bevel=3); c.f('M-21 -29 L17 -29 L17 25 L-21 25 Z', cover, bevel=4); c.f('M-21 -29 L-13 -29 L-13 25 L-21 25 Z', spine, bevel=2.6); [c.flat([(-19, y), (-14, y), (-14, y + 2), (-19, y + 2)], PAPER) for y in (-21, -8, 5, 17)]
def crystal(c, x, y, a, k, col):
    with c.push(x, y, a, k): c.f([(-7, 4), (-7, -16), (0, -28), (7, -16), (7, 4)], R(col), bevel=2); c.flat([(0, 4), (0, -26), (6, -16), (6, 4)], mix(col, B, .28)); c.flat([(-5.4, 3), (-5.4, -15.6), (-2.4, -21), (-2.4, 3)], mix(col, W, .66))
def lotus(c, x, y, k, col, core='#ffe27a'):
    with c.push(x, y, 0, k):
        for a, r, m in ((-74, 20, .8), (74, 20, .8), (-46, 23, .9), (46, 23, .9), (-20, 25, 1), (20, 25, 1), (0, 26, 1.05)):
            with c.push(rot=a): c.f(f'M0 2 Q{-9 * m} {-r * .5} 0 {-r} Q{9 * m} {-r * .5} 0 2 Z', col if abs(a) < 40 else mix(col, B, .16), bevel=5)
        c.e(0, 0, 8, 4.6, core, bevel=3)
def skull(c, x, y, k, col='#f4ecd8', eye='#1b1224'):
    with c.push(x, y, 0, k): c.f('M-6 6 L6 6 L5 13 L-5 13 Z', col, bevel=3); c.e(0, -2, 12, 11, col, bevel=9); c.e(-4.6, 0, 3.4, 3.8, [eye] * 5, flat=True, line=False); c.e(4.6, 0, 3.4, 3.8, [eye] * 5, flat=True, line=False); c.flat([(0, 4), (1.8, 7), (-1.8, 7)], B); [c.flat([(x0, 9), (x0 + 1, 9), (x0 + 1, 13), (x0, 13)], B) for x0 in (-2.6, 0, 2.6)]
def blob(c, pts, col, bevel=6): [c.e(x, y, r, r * .8, col, bevel=bevel) for x, y, r in pts]


# ---------- linh bao: name -> (element, drawing)
LB = {}
def lb(name, el):
    def deco(fn): LB[name] = (el, fn); return fn
    return deco


@lb('phi_kiem', 'Kim')
def _(c, m, d, l, a): sword(c, 0, 0, 42, 1.05, m, GOLD, RED); [c.f(q, l, bevel=2) for q in ('M-29 -3 L-12 -17 L-10 -14 Z', 'M-12 28 L4 13 L7 16 Z')]
@lb('loi_dinh', 'Kim')
def _(c, m, d, l, a): talis(c, '#ffe88a', 1, -10, '#5a3ab0'); bolt(c, 0, 0, 1.35, '#8a4aff')
@lb('liet_hoa', 'Hoa')
def _(c, m, d, l, a): flame(c, 0, -5, 1.25, m, a, '#ffd45a'); c.e(0, 9, 13, col=R('#ff5a1e'), bevel=12); c.dot(-4, 4, W, 2.4)
@lb('huyet_sat', 'Hoa')
def _(c, m, d, l, a):
    with c.push(0, 0, 40): c.f('M-6 14 Q-12 -10 -4 -26 Q2 -36 16 -38 Q11 -26 11 -12 Q11 4 7 14 Z', '#3a1626', bevel=7); c.flat('M16 -38 Q11 -26 11 -12 Q11 4 7 14 L2 14 Q6 -2 5 -14 Q6 -28 16 -38 Z', '#ff3a30'); c.l([(0, 18), (0, 32)], 5, d); c.f('M-9 13 L10 13 L10 18 L-9 18 Z', GOLD, bevel=2.5)
    for x, y, r in ((17, 12, 4), (22, 22, 3)): c.f(f'M{x} {y - r * 1.9} Q{x + r * 1.5} {y} {x} {y + r} Q{x - r * 1.5} {y} {x} {y - r * 1.9} Z', '#ff3a30', bevel=3)
@lb('cuong_phong', 'Moc')
def _(c, m, d, l, a): swirl(c, 0, 2, 29, 6, m, 2.2, 1.25, 2); sword(c, 1, 0, 20, .98, '#d6ffe0', GOLD, a)
@lb('thanh_moc', 'Moc')
def _(c, m, d, l, a): leaf(c, 8, -8, 38, 1.05, '#7fdc5a'); leaf(c, -8, -8, -38, 1.05, '#4fb84a'); pill(c, 0, 9, 18, '#2f9c62'); swirl(c, 1, 10, 9, 3, a, .5, 1.1, 1.2, line=False)
@lb('huyen_bang', 'Thuy')
def _(c, m, d, l, a):
    c.l([(0, 18), (0, 32)], 7, d); c.e(0, -5, 24, col=SIL, bevel=5); c.e(0, -5, 18.5, col=R('#9fe8ff'), bevel=3); c.flat('M-13 2 L6 -20 L11 -17 L-10 7 Z', '#f0fdff')
    for q in circ(6, 22): c.f([(q[0] - 3, q[1] - 5), (q[0], q[1] - 9 if q[1] < 0 else q[1] - 10), (q[0] + 3, q[1] - 5), (q[0], q[1])], a, bevel=2)
@lb('hau_tho', 'Tho')
def _(c, m, d, l, a): c.f('M-23 -24 Q0 -34 23 -24 Q26 8 0 32 Q-26 8 -23 -24 Z', GOLD, bevel=5); c.f('M-17 -19 Q0 -27 17 -19 Q19 6 0 25 Q-19 6 -17 -19 Z', m, bevel=6); c.f('M-13 9 L-5 -7 L0 0 L5 -10 L14 9 Q0 22 -13 9 Z', d, bevel=4); gem(c, 0, -13, 4, a)
@lb('kim_cang', 'Kim')
def _(c, m, d, l, a):
    with c.push(0, 0, 38):
        for s in (1, -1):
            with c.push(rot=0 if s > 0 else 180): [c.f(f'M{k * 2} -9 Q{k * 17} -14 {k * 12} -25 Q{k * 8} -33 0 -36 Q{k * 7} -26 {k * 5} -19 Z', GOLD, bevel=3) for k in (-1, 1)]; c.f('M-3 -8 L0 -36 L3 -8 Z', l, bevel=3)
        c.f('M-7 -9 L7 -9 L5 0 L7 9 L-7 9 L-5 0 Z', GOLD, bevel=5); gem(c, 0, 0, 5, '#ff4a3a')
@lb('tu_linh', 'Tho')
def _(c, m, d, l, a):
    c.e(0, 3, 29, 25, m, bevel=4); c.e(0, 3, 23, 19.6, d, bevel=3); c.f([(x * 1, 3 + y * .85) for x, y in star(6, 21, 11)], R(a), holes=[(x, 3 + y * .85) for x, y in star(6, 14, 8)], bevel=2); c.glow(0, 2, 16, JADE, .9); c.f([(0, -14), (6, 0), (0, 12), (-6, 0)], R('#4affb0'), bevel=4)
@lb('cuu_u', 'Thuy')
def _(c, m, d, l, a): c.l([(-18, -30), (-18, 33)], 4.4, WOOD); c.e(-18, -31, 3.8, col=GOLD, bevel=3); c.f('M-16 -27 L24 -24 L24 14 L16 24 L10 15 L3 25 L-4 15 L-10 23 L-16 14 Z', '#1f1a4a', bevel=5); skull(c, 4, -5, 1.02, '#cfe8ff', '#3a6aff'); c.glow(4, -4, 16, '#5a8aff', .4)
@lb('phan_thien', 'Hoa')
def _(c, m, d, l, a): flame(c, -13, 8, .8, d, m, a); flame(c, 14, 9, .74, d, m, a); flame(c, 0, 0, 1.36, m, a, '#fff6c0')
@lb('thai_at', 'Moc')
def _(c, m, d, l, a):
    c.l([(2, -8), (6, -22), (16, -30)], 2.6, WOOD, 1.6); [leaf(c, x, y, r, .58, '#5ad06a') for x, y, r in ((5, -16, -40), (9, -23, 70), (13, -28, 10), (4, -10, 60))]
    c.f('M-5 -11 L5 -11 L6 -3 Q17 4 14 20 L9 31 L-9 31 L-14 20 Q-17 4 -6 -3 Z', '#f4fbff', bevel=9); c.f('M-8 -14 L8 -14 L7 -9 L-7 -9 Z', JADE, bevel=2.4); c.f('M-14.6 14 Q0 20 14.6 14 L13 21 Q0 26 -13 21 Z', JADE, bevel=2.4)
@lb('vo_cuc', 'Kim')
def _(c, m, d, l, a):
    c.e(0, 0, 29, col=d, hole=.84, bevel=2)
    for i in range(6):
        with c.push(rot=i * 60): sword(c, 0, -14, 0, .43, m, GOLD)
    c.glow(0, 0, 14, a, .9); c.e(0, 0, 6.4, col=R(a), bevel=6)
@lb('huyen_vu', 'Tho')
def _(c, m, d, l, a):
    for x, y in ((-20, -13), (20, -13), (-19, 17), (19, 17)): c.e(x, y, 6.4, col='#3f7a58', bevel=5)
    c.e(0, -24, 7.4, 8, '#3f7a58', bevel=6); c.dot(-3, -26, a, 1.4); c.dot(3, -26, a, 1.4); c.e(0, 4, 23, 24.6, GOLD, bevel=5); c.e(0, 4, 19.4, 21, d, bevel=13)
    c.f([(x * .9, 4 + y * .95) for x, y in circ(6, 11, 0)], R('#e0963c'), bevel=5); [c.l([(x * 11 * .9, 4 + y * 11 * .95), (x * 19, 4 + y * 20.5)], 1.6, GOLD, line=False) for x, y in circ(6, 1, 0)]
@lb('huyet_ma', 'Hoa')
def _(c, m, d, l, a): book(c, '#4a1024', '#1f0a16', '#e8b8a0'); c.glow(-2, -2, 15, '#ff3a30', .5); c.e(-1, -3, 11.4, 7.6, '#ffe4c8', bevel=4); c.e(-1, -3, 5.6, 6.8, '#ff2a24', bevel=4); c.flat([(-2, -9), (0, -9), (0, 3), (-2, 3)], B)
@lb('can_khon', 'Moc')
def _(c, m, d, l, a): c.e(0, 0, 28, col=GOLD, hole=.68, bevel=5); [(c.push(rot=r), c.f('M-6.6 -29.6 L6.6 -29.6 L5 -18 L-5 -18 Z', m, bevel=3), c.dot(0, -24, a, 1.8), c.pop()) for r in (0, 90, 180, 270)]; c.f([(4, -14), (-10, 3), (-1, 2), (-5, 15), (10, -3), (1, -3)], R(a), bevel=3)
@lb('hon_don', 'Thuy')
def _(c, m, d, l, a): c.e(0, 0, 30, col='#15183c', bevel=9); swirl(c, 0, 0, 27, 7, '#7a5cff', 0, 1.4, 2, line=False); swirl(c, 0, 0, 27, 6, '#3ac8ff', 3.14, 1.4, 1.6, line=False); c.e(0, 0, 7.6, col=[B] * 5, flat=True); c.e(0, 0, 9.6, col=a, hole=.74, bevel=2)
@lb('van_kiem', 'Kim')
def _(c, m, d, l, a): [sword(c, x, 6, r, k, m, GOLD, RED if r == 0 else None) for r, x, k in ((-52, -8, .82), (52, 8, .82), (-26, -4, .92), (26, 4, .92), (0, 0, 1.06))]
@lb('tuyet_kiem', 'Kim')
def _(c, m, d, l, a): c.f('M-26 5 L0 -2 L26 5 L0 11 Z', a, bevel=3); sword(c, 0, 0, 180, 1.08, W, '#3a4a7a', a); c.spark(0, 26, 6, '#fff2a0')
@lb('kim_than', 'Tho')
def _(c, m, d, l, a):
    c.l([(-7, -26), (0, -31), (7, -26)], 4, GOLD); c.f('M-9 -24 Q0 -30 9 -24 Q14 -6 21 15 L24 22 L-24 22 L-21 15 Q-14 -6 -9 -24 Z', '#e8a030', bevel=11); c.f('M-20.6 12 L20.6 12 L22 17 L-22 17 Z', d, bevel=2.4); c.e(0, 25, 5, col=d, bevel=4); c.f('M-12 -6 L12 -6 L13 -2 L-13 -2 Z', d, bevel=2)
    [c.l([(k * 25, -8), (k * 30, -13)], 3, a) for k in (-1, 1)]; [c.l([(k * 27, 2), (k * 31, 2)], 3, a) for k in (-1, 1)]
@lb('ba_the', 'Tho')
def _(c, m, d, l, a):
    for r in range(8):
        with c.push(0, -2, r * 45 + 22): c.f([(-4, -20), (0, -31), (4, -20)], a, bevel=2)
    c.f('M-12 32 L-11 14 L12 14 L13 32 Z', d, bevel=5); c.f('M-18 12 Q-22 -13 -16 -16 L15 -16 Q21 -10 17 8 Q14 16 6 16 L-10 16 Z', '#d89058', bevel=7); [c.f(f'M{x - 4.4} 0 L{x - 4.4} -13 Q{x} -20 {x + 4.4} -13 L{x + 4.4} 0 Z', '#d89058', bevel=4) for x in (-13, -4.4, 4.2, 12.8)]; c.f('M-17 2 Q-2 -3 8 3 Q10 10 2 10 L-16 9 Z', '#e8a468', bevel=4)
@lb('huyet_hai', 'Hoa')
def _(c, m, d, l, a): c.f('M-29 26 Q-30 -4 -8 -22 Q10 -32 22 -18 Q26 -8 17 -6 Q16 -14 8 -13 Q-3 -9 -3 4 Q0 14 10 12 Q22 8 29 26 Z', m, bevel=8); c.f('M-24 26 Q-22 4 -9 -9 Q-13 8 -3 17 Q6 22 14 18 Q22 18 24 26 Z', d, bevel=5); [c.e(x, y, r, col='#ff9a8a', bevel=2) for x, y, r in ((8, -20, 3.4), (18, -12, 2.8), (-2, -21, 2.6))]
@lb('phe_tam', 'Hoa')
def _(c, m, d, l, a):
    c.f('M0 -14 Q-9 -28 -21 -18 Q-29 -6 -14 11 L0 26 L14 11 Q29 -6 21 -18 Q9 -28 0 -14 Z', '#e0283a', bevel=10); c.f('M-2 -16 L3 -5 L-4 3 L3 11 L0 24 L-3 12 L-9 3 L-3 -5 Z', a, bevel=2)
    for x, r in ((-25, 24), (-13, 10), (25, -24), (13, -10)):
        with c.push(x, 28, r * 1.4): c.f('M-4 6 Q-5 -8 0 -17 Q5 -8 4 6 Z', '#3a2030', bevel=3)
@lb('thien_loi', 'Thuy')
def _(c, m, d, l, a): c.e(0, 4, 26, 24, d, bevel=6); c.e(0, 1, 23, 20, '#f2e2c0', bevel=4); [c.e(math.sin(i * .698) * 24.6, 4 + math.cos(i * .698) * 22, 2.4, col=GOLD, bevel=2) for i in range(9)]; bolt(c, 0, -2, 1.5, '#38a8ff'); c.spark(-20, -23, 4, a); c.spark(22, -21, 4, a)
@lb('bang_thuat', 'Thuy')
def _(c, m, d, l, a): crystal(c, -15, 18, -28, .82, '#6cc8f4'); crystal(c, 15, 18, 28, .82, '#6cc8f4'); crystal(c, 0, 16, 0, 1.4, '#a8f0ff'); c.f('M-26 20 Q0 10 26 20 L20 29 L-20 29 Z', W, bevel=5)
@lb('van_thu', 'Moc')
def _(c, m, d, l, a): c.f('M25 -26 Q20 16 -14 27 L-24 14 Q0 8 10 -24 Z', '#f2e2be', bevel=8); c.f('M7 -28 L28 -30 L27 -21 L8 -18 Z', GOLD, bevel=3); c.f('M-15 29 L-27 14 L-21 9 L-8 25 Z', GOLD, bevel=3); c.f('M8 3 L19 9 L15 15 L3 9 Z', m, bevel=3); [c.l([(-28 + i * 6, -2 - i * 6), (-19 + i * 6, -11 - i * 3)], 3, a) for i in (0, 1.4)]
@lb('yeu_trao', 'Moc')
def _(c, m, d, l, a): [(c.push(x, y, r, k), c.f('M-6 8 Q-10 -14 4 -30 Q3 -12 6 8 Z', '#f0ead0', bevel=4), c.flat('M4 -30 Q3 -12 6 8 L2 8 Q-1 -12 4 -30 Z', a), c.pop()) for x, y, r, k in ((-16, 0, -20, .84), (-5, -4, -5, 1), (8, -3, 10, 1), (19, 3, 26, .8))]; c.f('M-23 3 Q-2 -9 24 6 Q22 28 0 30 Q-22 27 -23 3 Z', d, bevel=8); c.f('M-10 13 Q0 5 10 14 Q8 24 0 24 Q-8 24 -10 13 Z', m, bevel=5)
@lb('dai_nhat', 'Kim')
def _(c, m, d, l, a):
    c.f(star(12, 31, 21), '#ff8a1e', bevel=4); c.e(0, 0, 20.5, col=R('#ffc42e'), bevel=6); c.e(0, 0, 15, col='#8a1f1a', bevel=3); lotus(c, 0, 8, .62, '#fff2d0', '#ffb01e')
@lb('phuc_ma', 'Kim')
def _(c, m, d, l, a):
    with c.push(0, 0, 40): c.l([(0, 4), (0, 36)], 5, '#7a2a1e'); c.f('M-9 6 L-11 -24 Q0 -40 11 -24 L9 6 Z', GOLD, bevel=8); [c.f(f'M-11 {y} L11 {y} L10.6 {y + 4} L-10.6 {y + 4} Z', '#7a2a1e', bevel=2) for y in (-20, -10, 0)]; [c.f([(k * 10, y - 3), (k * 16, y), (k * 10, y + 3)], l, bevel=2) for k in (-1, 1) for y in (-14, -4)]; gem(c, 0, -29, 3.4, '#ff4a3a')
@lb('dan_hoa', 'Moc')
def _(c, m, d, l, a):
    flame(c, -13, 23, .5); flame(c, 13, 23, .5); flame(c, 0, 23, .58); [c.f(f'M{x - 3.4} 8 L{x + 3.4} 8 L{x * 1.24 + 2.4} 28 L{x * 1.24 - 2.4} 28 Z', d, bevel=3) for x in (-15, 15)]
    c.f('M-22 -10 L22 -10 Q25 12 0 17 Q-25 12 -22 -10 Z', m, bevel=9); c.f('M-25 -14 L25 -14 L24 -7 L-24 -7 Z', GOLD, bevel=3); c.f('M-15 -14 Q-12 -25 0 -25 Q12 -25 15 -14 Z', m, bevel=6); c.e(0, -27, 4.2, col=GOLD, bevel=3); c.e(0, 3, 5.6, col=R(a), bevel=5)
@lb('hoi_xuan', 'Moc')
def _(c, m, d, l, a): bottle(c, '#e8fff0', GOLD, '#e85a8a', 1.02, -1); [c.e(math.sin(i * 1.2566) * 5.4, 11 - math.cos(i * 1.2566) * 5.4, 4.2, col='#ff8ab4', bevel=3) for i in range(5)]; c.dot(0, 11, '#fff0a0', 2.4)
@lb('khon_long', 'Tho')
def _(c, m, d, l, a):
    c.f('M-9 -28 L9 -28 L10 27 L-10 27 Z', '#8a8478', bevel=6); c.f('M-15 26 L15 26 L18 32 L-18 32 Z', '#8a8478', bevel=4); c.f('M-13 -32 L13 -32 L12 -26 L-12 -26 Z', '#8a8478', bevel=3)
    [c.f(f'M-14 {y + 7} Q0 {y + 8} 14 {y - 6} L16 {y} Q0 {y + 15} -15 {y + 13} Z', GOLD, bevel=4) for y in (9, -5)]; c.f('M-14 -10 Q-22 -22 -10 -25 Q4 -28 17 -17 L8 -13 Q-2 -14 -7 -10 Z', GOLD, bevel=5); c.dot(1, -20, '#e02a1e', 1.9); c.l([(-9, -24), (-17, -31)], 3, a, 1.5)
@lb('phong_an', 'Tho')
def _(c, m, d, l, a): c.f('M-22 8 L22 8 L22 27 L-22 27 Z', JADE, bevel=5); c.f('M-22 25 L22 25 L22 31 L-22 31 Z', RED, bevel=2.6); c.f('M-15 8 Q-18 -10 -8 -14 Q-10 -26 0 -28 Q12 -27 11 -15 Q20 -8 15 8 Z', JADE, bevel=9); c.f('M-6 -14 Q0 -20 6 -14 L4 -6 L-4 -6 Z', '#1f7a5c', bevel=2); c.dot(-4, -21, a, 1.8); c.dot(5, -21, a, 1.8); c.f([(-7, 13), (7, 13), (7, 22), (-7, 22)], a, holes=[(-4, 15.6), (4, 15.6), (4, 19.6), (-4, 19.6)], bevel=2)
@lb('long_tuc', 'Thuy')
def _(c, m, d, l, a):
    for a, k in ((-150, .9), (-118, 1), (-86, .95)):
        with c.push(-9, 0, a + 90, k): c.f('M-30 0 Q-18 -10 0 -9 L0 9 Q-16 6 -30 0 Z', d if a == -118 else '#3a9ae8', bevel=4)
    c.f('M-6 -14 Q-10 -24 -20 -31 L-14 -32 Q-10 -28 -7 -26 L-6 -33 Q0 -24 2 -16 Z', GOLD, bevel=2.6); c.f('M-14 8 Q-6 20 8 20 L23 17 Q14 11 2 8 Z', d, bevel=4)
    c.f('M-16 -8 Q-10 -19 3 -17 Q10 -10 17 -10 Q24 -15 28 -9 Q31 -2 26 2 L8 5 Q-2 14 -12 11 Q-20 2 -16 -8 Z', m, bevel=7); c.f('M-4 -14 Q4 -18 9 -10 L4 -6 Z', GOLD, bevel=2); c.dot(3, -7, '#ffe23a', 2.6); c.dot(4, -7, B, 1.2); c.dot(24, -7, B, 1.3)
    [c.f([(x, 2.6), (x + 1.8, 8), (x + 3.8, 2)], W, bevel=1.4) for x in (13, 20)]; blob(c, ((25, 22, 5), (15, 26, 6), (3, 27, 5)), '#a8f0ff', 4)
@lb('long_trao', 'Thuy')
def _(c, m, d, l, a): [(c.push(x, y, r, k), c.f('M-6 6 Q-7 -8 0 -13 Q7 -8 6 6 Z', m, bevel=5), c.f('M-4.4 -9 Q-3 -22 5 -26 Q3 -16 4.4 -9 Z', l, bevel=3), c.pop()) for x, y, r, k in ((-17, -2, -34, .95), (-6, -8, -10, 1.05), (7, -8, 12, 1.05), (18, -1, 36, .95))]; c.f('M-19 0 Q0 -12 19 0 Q20 16 11 22 L10 32 L-10 32 L-11 22 Q-20 16 -19 0 Z', m, bevel=8); [c.f(f'M{x - 4} {y} Q{x} {y + 6} {x + 4} {y} Q{x} {y - 3} {x - 4} {y} Z', a, bevel=2) for x, y in ((0, 3), (-7, 10), (7, 10), (0, 17))]
@lb('van_doc', 'Moc')
def _(c, m, d, l, a): blob(c, ((-14, -21, 8), (2, -25, 9), (15, -19, 8)), '#8ae03a', 5); c.f('M-7 -14 L7 -14 L8 -6 Q21 1 19 14 Q16 29 0 29 Q-16 29 -19 14 Q-21 1 -8 -6 Z', '#5a2f86', bevel=10); c.f('M-10 -16 L10 -16 L9 -10 L-9 -10 Z', GOLD, bevel=2.4); skull(c, 0, 9, .86, '#e8ffc0', '#2a1040')
@lb('xa_nha', 'Moc')
def _(c, m, d, l, a): c.f('M-27 -20 Q0 -33 27 -20 Q26 -4 18 -4 Q0 -14 -18 -4 Q-26 -4 -27 -20 Z', d, bevel=8); [c.f(f'M{k * 19} -9 Q{k * 23} 12 {k * 9} 28 Q{k * 10} 8 {k * 6} -10 Z', '#fbf4dc', bevel=5) for k in (-1, 1)]; [c.f(f'M{k * 9} 21 Q{k * 9 + 4} 28 {k * 9} 32 Q{k * 9 - 4} 28 {k * 9} 21 Z', a, bevel=3) for k in (-1, 1)]; [c.dot(k * 11, -21, a, 2.8) for k in (-1, 1)]
@lb('phuong_viem', 'Hoa')
def _(c, m, d, l, a):
    with c.push(0, 2, 28): c.f('M0 32 Q-20 6 -13 -17 Q-8 -30 0 -36 Q8 -30 13 -17 Q20 6 0 32 Z', m, bevel=8); c.f('M0 18 Q-11 2 -7 -13 Q0 -24 7 -13 Q11 2 0 18 Z', a, bevel=5); c.e(0, -9, 5, 7, '#2a6ae0', bevel=4); c.e(0, -9, 2.4, 3.4, '#8affff', bevel=2); c.l([(0, 0), (0, 36)], 2.6, l)
    c.spark(20, -20, 4, '#ffe27a')
@lb('bang_kich', 'Hoa')
def _(c, m, d, l, a): [c.f(f'M-24 {y0} Q{x * .4} {y0 - 14} {x} {y} Q{x * .5} {y + 8} -20 {y0 + 8} Z', q, bevel=5) for x, y, y0, q in ((16, 25, 14, d), (24, 13, 8, m), (28, -1, 2, m), (30, -18, -6, a))]; c.f('M-28 -14 Q-6 -34 26 -30 Q4 -20 -10 -2 L-16 22 Q-30 10 -28 -14 Z', a, bevel=8); gem(c, -16, -4, 4.6, '#fff0b0')
@lb('me_hon', 'Tho')
def _(c, m, d, l, a): c.f('M-26 -28 L-12 -19 L12 -19 L26 -28 Q28 0 15 13 L0 30 L-15 13 Q-28 0 -26 -28 Z', '#fbf2e6', bevel=8); [c.f(f'M{k * 23} -21 L{k * 13} -14 L{k * 20} -6 Z', RED, bevel=2) for k in (-1, 1)]; [c.f(f'M{k * 4} 3 Q{k * 10} -7 {k * 20} -5 Q{k * 14} 5 {k * 4} 3 Z', B, bevel=2) for k in (-1, 1)]; [c.dot(k * 11, -1.4, '#ff5ab8', 1.9) for k in (-1, 1)]; c.f('M-3.4 22 Q0 18 3.4 22 L0 28 Z', B, bevel=2); c.f('M0 -16 L4 -8 L0 -2 L-4 -8 Z', RED, bevel=2)
@lb('ho_hoa', 'Tho')
def _(c, m, d, l, a): c.l([(-9, -27), (0, -32), (9, -27)], 3, GOLD); c.f('M-14 -26 L14 -26 L12 -20 L-12 -20 Z', d, bevel=3); c.f('M-13 -20 Q-24 0 -14 19 L14 19 Q24 0 13 -20 Z', '#ffd9a0', bevel=6); flame(c, 0, 2, .84, '#4a5cff', '#6ab8ff', W); c.f('M-15 18 L15 18 L12 25 L-12 25 Z', d, bevel=3); c.f('M-3 25 L3 25 L4 33 L-4 33 Z', RED, bevel=2)
@lb('dia_thu_phu', 'Tho')
def _(c, m, d, l, a): talis(c, '#f0cf8a', .92, 8, '#8a3a1c'); [c.f([(x - w, 30), (x + r, y), (x + w, 30)], q, bevel=4) for x, y, w, r, q in ((-16, 2, 8, -4, m), (16, 4, 8, 4, m), (0, -20, 10, 0, d))]; c.flat([(0, -17), (-6, 28), (-1, 28)], a)
@lb('lang_ba_bo', 'Thuy')
def _(c, m, d, l, a): c.f('M-12 -20 L6 -21 L5 -4 Q12 2 22 1 Q31 4 28 14 L-16 14 Q-15 -4 -12 -20 Z', '#f0fbff', bevel=7); c.f('M-14 -25 L8 -26 L7 -17 L-13 -16 Z', m, bevel=3); c.f('M19 4 Q29 -8 29 8 Q26 13 19 12 Z', m, bevel=3); [c.f(f'M-30 {y} Q-20 {y - 9} -10 {y} Q0 {y + 7} 10 {y} Q20 {y - 9} 30 {y} L30 {y + 8} Q0 {y + 15} -30 {y + 8} Z', q, bevel=3) for y, q in ((15, m), (22, a))]
@lb('tung_dia_kim_quang', 'Kim')
def _(c, m, d, l, a):
    for i in range(6):
        with c.push(rot=i * 60): c.f('M-7 -18 Q-10 -31 9 -31 Q0 -28 5 -18 Z', '#ff7a1e', bevel=4)
    c.e(0, 0, 21, col=GOLD, hole=.66, bevel=4); [c.l([(-math.sin(i * 1.047) * 14, -math.cos(i * 1.047) * 14), (math.sin(i * 1.047) * 14, math.cos(i * 1.047) * 14)], 3, GOLD) for i in range(3)]; c.e(0, 0, 6, col=RED, bevel=5)
@lb('thien_don', 'Kim')
def _(c, m, d, l, a): [c.f(f'M{x} {y} L{x + 30} {y - 27} L{x + 33} {y - 23} Z', q, bevel=2) for x, y, q in ((-31, 14, '#7ad0ff'), (-24, 27, a), (-9, 31, '#7ad0ff'))]; sword(c, 6, -6, 48, .98, '#f6fbff', '#4a7ae0', a)
@lb('hong_mong_tu_khi', 'Moc')
def _(c, m, d, l, a): c.f('M-30 14 Q-32 2 -20 1 Q-20 -14 -5 -16 Q8 -18 14 -6 Q30 -8 30 6 Q30 15 18 15 L-20 15 Q-28 17 -30 14 Z', '#8a3ae8', bevel=8); swirl(c, -8, 1, 11, 4.6, '#f0c0ff', .4, 1.35, 1.6, line=False); swirl(c, 15, 4, 8, 4, '#f0c0ff', 2.6, 1.2, 1.4, line=False); [c.f(f'M{x} {y} Q{x + w * .5} {y - 4} {x + w} {y} Q{x + w * .5} {y + 5} {x} {y} Z', '#c88aff', bevel=2) for x, y, w in ((-22, 22, 30), (-2, 28, 26))]; c.spark(4, -23, 6, '#ffe27a')
@lb('chung_nguyen_luc', 'Kim')
def _(c, m, d, l, a): c.e(0, 0, 30, col='#140a2c', bevel=8); c.f(star(4, 30, 7), R('#ffffff'), bevel=4); c.f(star(4, 17, 6, 45), R('#b98aff'), bevel=3); c.e(0, 0, 30, col='#b98aff', hole=.9, bevel=2); c.e(0, 0, 6.6, col=W, bevel=6)


# ---------- tam phap: a book per element, the emblem says which
def tam(el):
    def fn(c, *_):
        m, d, l, a, g = EL[el]; book(c, d if el == 'Kim' else m, mix(d, B, .4), PAPER); c.e(-1, -2, 12, col=l, bevel=3)
        with c.push(-1, -2, 0, .62):
            if el == 'Kim': sword(c, 0, 2, 0, .72, '#5a6a8a')
            if el == 'Moc': leaf(c, 0, 14, 0, 1.2, m)
            if el == 'Thuy': c.f('M0 -16 Q14 2 9 9 Q0 18 -9 9 Q-14 2 0 -16 Z', m, bevel=6)
            if el == 'Hoa': flame(c, 0, 0, .82)
            if el == 'Tho': c.f([(-15, 11), (-4, -13), (3, 0), (7, -6), (15, 11)], m, bevel=4)
    return fn


# ---------- Saint relics
def r_thaicuc(c):
    scroll(c, '#f2ead6', '#3a5a9a', 1); c.e(0, 0, 14.6, col=W, bevel=3); c.flat('M0 -14 Q13 -13 13.6 0 Q13 13 0 14 Q-7 13 -7 7 Q-6 0 0 0 Q7 -1 7 -7 Q6 -13 0 -14 Z', B); c.dot(0, -7, B, 2.4); c.dot(0, 7, W, 2.4)
def r_trutien(c):
    c.glow(0, 0, 31, '#ff2a3a', .8); sword(c, 0, 0, 42, 1.12, '#ff5a5a', '#3a1a2a', '#8affc0')
    with c.push(0, 0, 42, 1.12): c.flat('M-1.4 10 L-1.4 -23 L0 -28 L1.4 -23 L1.4 10 Z', W); c.f('M-15 8 Q-8 14 0 12 Q8 14 15 8 L12 18 L-12 18 Z', '#3a1a2a', bevel=3); c.dot(0, 14, '#8affc0', 2.6)
def r_nhuy(c):
    with c.push(0, 0, 38): c.f('M-3 -14 Q-9 6 -2 32 L5 32 Q-1 8 5 -14 Z', JADE, bevel=4); c.f('M-20 -16 Q-22 -30 -9 -29 Q0 -39 10 -29 Q23 -30 20 -16 Q12 -6 0 -9 Q-12 -6 -20 -16 Z', R('#6fe0b4'), bevel=6); gem(c, 0, -20, 4.6, RED); gem(c, -1, 6, 2.6, '#ffd02e'); gem(c, 1.4, 25, 2.6, '#3a8aff')
def r_chieuyeu(c):
    c.l([(-12, 32), (6, -4)], 5, WOOD); c.f('M-8 -2 Q-24 -10 -16 -25 Q0 -36 19 -28 Q31 -16 21 0 Q10 10 -8 -2 Z', '#7a3ab0', bevel=8); c.f('M-7 -3 Q-20 -10 -13 -22 Q0 -31 16 -24 Q26 -15 18 -2 Z', '#f8d8ff', bevel=4); c.f('M-6 -20 L-1 -15 L7 -15 L12 -20 Q13 -8 3 -3 Q-7 -8 -6 -20 Z', '#e0642a', bevel=4); c.dot(-1, -11, B, 1.4); c.dot(7, -11, B, 1.4)
def r_thatbao(c):
    c.f('M-4 30 L-3 2 L-14 -10 L-10 -13 L0 -3 L11 -14 L14 -10 L4 4 L5 30 Z', GOLD, bevel=4); c.f('M-14 28 L14 28 L10 34 L-10 34 Z', JADE, bevel=3)
    for x, y, q in ((0, -25, '#ff4a4a'), (-14, -20, '#ff9a2e'), (14, -20, '#3ac8ff'), (-22, -6, '#ffe23a'), (22, -6, '#6a6aff'), (-11, -6, '#4ae07a'), (11, -6, '#d85aff')): gem(c, x, y, 6, q)
def r_baotrang(c):
    c.l([(0, -20), (0, 34)], 4, GOLD); c.e(0, -31, 4, col=RED, bevel=3)
    for y, w, q in ((-17, 14, '#ffd45a'), (-3, 18, RED), (11, 22, '#ffd45a')): c.f(f'M{-w * .7} {y - 10} L{w * .7} {y - 10} L{w} {y + 1} L{-w} {y + 1} Z', q, bevel=4); [c.f(f'M{x - 3.2} {y} L{x + 3.2} {y} L{x} {y + 7} Z', '#fff2c8' if q == RED else '#8a2a5a', bevel=2) for x in [(-w + 4) + i * (2 * w - 8) / 3 for i in range(4)]]


# ---------- pills, vials, scrolls
def p_ngoclinh(c): c.glow(0, 0, 30, '#4ab8ff', .7); pill(c, 0, 0, 22, '#2f8cf0'); swirl(c, 0, 1, 13, 4.4, '#d8f6ff', 0, 1.3, 1.4, line=False)
def p_ngocgian(c):
    for x in (-18, -6, 6, 18): c.f(f'M{x - 5.4} -27 L{x + 5.4} -27 L{x + 5.4} 27 L{x - 5.4} 27 Z', '#58c8a0', bevel=3); [c.flat([(x - 1.4, y), (x + 1.4, y), (x + 1.4, y + 5), (x - 1.4, y + 5)], '#e8fff0') for y in (-8, 0, 8)]
    [c.f(f'M-25 {y} L25 {y} L25 {y + 5} L-25 {y + 5} Z', '#c8402e', bevel=2.4) for y in (-19, 14)]
def p_thanh(c): c.glow(0, -4, 30, '#ffb02e', .7); lotus(c, 0, 24, 1.08, '#ff9a6a'); pill(c, 0, -8, 16, '#ffb01e'); c.spark(0, -8, 5, '#fff6c0')
def p_daithanh(c):
    c.glow(0, -2, 32, '#ff5a2e', .8); c.f(star(10, 31, 24), '#e02a3a', bevel=4); [pill(c, x, y, 11.4, q) for x, y, q in ((-11, 8, '#ffb01e'), (11, 8, '#ffb01e'), (0, -10, '#ffe04a'))]
def p_luc(c):
    pill(c, 0, 0, 23, '#d8342c')
    with c.push(0, 1, -40): c.l([(0, -10), (0, 10)], 5.4, '#fff4dc'); [c.e(x, y, 4.2, col='#fff4dc', bevel=3) for x in (-3.4, 3.4) for y in (-12, 12)]
def p_giap(c):
    c.f(circ(6, 27, 0), '#4a5a78', bevel=6); c.e(0, 0, 18.5, col=R('#5a8ac8'), bevel=13); c.f([(x, y) for x, y in circ(6, 9.6, 0)], '#d8e8ff', bevel=3); [c.l([(x * 9.6, y * 9.6), (x * 18, y * 18)], 2, '#d8e8ff', line=False) for x, y in circ(6, 1, 0)]
def p_tho(c):
    c.f('M0 -16 Q-12 -27 -22 -15 Q-31 4 -13 21 Q-6 28 0 29 Q6 28 13 21 Q31 4 22 -15 Q12 -27 0 -16 Z', '#ff9aa0', bevel=13); c.flat('M0 -15 Q-5 2 0 20 Q-2 3 2 -14 Z', '#d8506a'); leaf(c, 1, -14, 52, .98, '#4fc060'); leaf(c, -1, -14, -52, .9, '#3aa050'); c.l([(0, -14), (1, -28)], 3, WOOD)
def p_van(c): scroll(c, '#d8302c', '#5a1a24', .96); c.e(0, 0, 14, col='#ffd45a', bevel=3); [c.e(x, y, 4.8, col='#1f9a4a', bevel=4) for x, y in ((-4.4, -4.4), (4.4, -4.4), (-4.4, 4), (4.4, 4))]; c.l([(0, 0), (3, 11)], 2.4, '#1f9a4a', line=False)
def p_hoithien(c):
    c.f('M-24 -6 Q-22 -30 0 -31 Q22 -30 24 -6 Z', '#8a1f2a', bevel=5); c.f('M-18 -7 Q-16 -24 0 -25 Q16 -24 18 -7 Z', '#ffd45a', bevel=3); c.glow(0, -4, 22, '#8affc0', .7)
    pill(c, 0, -4, 14, '#2fd68a'); c.f('M-28 2 L28 2 Q28 22 16 27 L-16 27 Q-28 22 -28 2 Z', '#d8342c', bevel=7); c.f('M-29 1 L29 1 L28 8 L-28 8 Z', GOLD, bevel=2.4); c.f('M0 13 Q-4 8 -8 11 Q-10 16 -5 20 L0 24 L5 20 Q10 16 8 11 Q4 8 0 13 Z', '#ffe9c0', bevel=3)
def vial(col, glow, lid, big):
    def fn(c):
        c.glow(0, 6, 30, glow, .55 + big * .2)
        if big: [c.f(f'M{k * 8} -10 Q{k * 26} -16 {k * 25} 2 Q{k * 22} 12 {k * 15} 10 Q{k * 21} -4 {k * 8} -4 Z', GOLD, bevel=3) for k in (-1, 1)]
        bottle(c, '#eef6ff', lid, WOOD if not big else GOLD, 1.02, -1, 1 if not big else .96); c.f('M-15 8 Q-7 4 0 8 Q7 12 15 8 Q15 24 0 24 Q-15 24 -15 8 Z', R(col), bevel=7); c.e(-6, 1, 2.4, 4, [W] * 5, flat=True, line=False)
        if big: c.spark(0, 15, 5, W)
    return fn
def p_thethe(c):
    c.f('M-16 30 L-20 -14 L-6 -31 L13 -26 L20 -6 L17 30 Z', '#7a869a', bevel=7); c.f('M-22 26 L22 26 L24 33 L-24 33 Z', '#4a5266', bevel=3); c.glow(0, 2, 17, '#5affc0', .7); A = R('#5affc0')
    c.f('M-8 2 L8 2 L7 14 Q0 18 -7 14 Z', A, bevel=2, line=False); [c.l([(x, 4), (x * 1.35, y)], 3.4, A, line=False) for x, y in ((-6.4, -8), (-2.2, -13), (2.2, -13), (6.4, -9))]; c.l([(8, 9), (13, 2)], 3.2, A, line=False)
def p_taytuy(c): c.glow(0, 0, 31, '#b45aff', .7); c.e(0, 0, 23, col=R('#f4ecff'), bevel=20); c.flat('M0 -22.5 Q22 -20 22.5 0 Q20 21 0 22.5 Q-11 20 -11 11 Q-10 0 0 0 Q11 -1 11 -11 Q9 -21 0 -22.5 Z', '#7a2ad0'); c.dot(-8, -12, W, 3)


# ---------- gems: the kind is the cut, the tier is the setting
def gemcut(kind, tier):
    col, shape = {'power': ('#ff6a1e', circ(6, 20)), 'haste': ('#22c8e8', [(0, -27), (13, -8), (13, 6), (0, 27), (-13, 6), (-13, -8)]), 'leech': ('#e01e4a', path('M0 -27 Q20 -2 16 10 Q11 22 0 22 Q-11 22 -16 10 Q-20 -2 0 -27 Z')[0]), 'guard': ('#38b84a', path('M-19 -20 L0 -25 L19 -20 Q21 6 0 26 Q-21 6 -19 -20 Z')[0])}[kind]
    def fn(c):
        k = (.78, .9, .86, .84, .74, .74, .74, .74)[tier]
        if tier > 3: b = ('tien', 'thien', 'thanh', 'chungnguyen')[tier - 4]; motif(c, b, BANDS[b])
        if tier > 3: c.f([(x * 1.02, y * .98) for x, y in shape], BANDS[b]['tr'], bevel=3)
        if tier == 0: c.f('M-26 8 L-15 -4 L16 -6 L28 9 L21 28 L-18 29 Z', '#7a7280', bevel=6)
        if tier == 2: c.f([(x * 1.33, y * 1.24) for x, y in shape], GOLD, bevel=4)
        if tier == 3: c.glow(0, 0, 32, col, .8); c.f(star(8, 32, 21), '#fff0b0', bevel=3); c.f([(x * 1.18, y * 1.12) for x, y in shape], GOLD, bevel=3)
        with c.push(0, -4 if tier == 0 else 0, 0, k):
            c.f(shape, R(col), bevel=4); c.f([(x * .56, y * .56) for x, y in shape], mix(col, W, .5), bevel=3, line=False)
            A = mix(col, B, .5)
            if kind == 'power': c.flat([(0, -8), (7, 1), (3, 1), (3, 8), (-3, 8), (-3, 1), (-7, 1)], A)
            if kind == 'haste': c.flat([(2, -10), (-6, 1), (0, 1), (-2, 10), (6, -2), (0, -2)], A)
            if kind == 'leech': c.flat('M0 -8 Q7 1 5 5 Q0 10 -5 5 Q-7 1 0 -8 Z', A)
            if kind == 'guard': [c.flat([(-8, y - 3), (0, y + 3), (8, y - 3), (8, y), (0, y + 6), (-8, y)], A) for y in (-6, 2)]
        if tier == 0: c.f('M-26 14 L-10 7 L2 13 L14 6 L28 13 L21 29 L-18 30 Z', '#8e8694', bevel=5)
        c.spark(-9 * k, -13 * k, 3 + (tier > 1), W)
    return fn


# ---------- spirit roots
RT = {'Kim': '#ffd23a', 'Moc': '#4ad05a', 'Thuy': '#3a9aff', 'Hoa': '#ff4a2a', 'Tho': '#c88a4a'}
def root(els):
    def fn(c):
        q = [RT[e] for e in els]; c.glow(0, -6, 30, q[0], .7)
        for i, (p0, w) in enumerate((('M0 2 Q-2 14 -17 18 Q-22 22 -25 30', 6), ('M0 2 Q2 16 0 33', 6.4), ('M0 2 Q2 14 17 18 Q22 22 25 30', 6))): c.l(p0, w, q[i % len(q)] if len(q) > 1 else '#8a5a34', 1.6)
        c.l([(0, 8), (0, -10)], 7, q[0] if len(q) > 1 else '#8a5a34', 4)
        lf = [(-52, 1.02), (52, 1.02), (0, 1.2)]
        for i, (r, k) in enumerate(lf): leaf(c, 0, -4, r, k, q[i % len(q)])
        if len(q) > 1: c.spark(0, -20, 6, W)
        else: gem(c, 0, -2, 4.4, q[0])
    return fn
def frag(el):
    def fn(c):
        q = RT[el]; c.glow(0, 0, 24, q, .5); c.f([(-18, 10), (-9, -24), (5, -14), (2, 2), (12, 10), (2, 24)], R(q), bevel=4); c.flat([(-9, -22), (4, -13), (0, 2), (-6, 4)], mix(q, W, .55)); c.f([(12, -8), (22, -18), (25, 0), (17, 5)], R(q), bevel=3); c.f([(14, 16), (24, 12), (22, 26)], R(q), bevel=3); c.l([(-14, 12), (-4, 0), (-7, -16)], 2, '#8a5a34', 1.2, line=False)
    return fn


# ---------- materials, one per realm
def m_pham(c): c.f('M-27 22 L-22 -4 L-6 -20 L14 -17 L27 4 L24 23 L4 29 Z', '#4a4e60', bevel=8); [crystal(c, x, y, r, k, '#4aa8ff') for x, y, r, k in ((-9, 6, -18, .72), (10, 3, 16, .84), (2, 14, 0, .62))]
def m_tien(c): c.f('M-22 12 Q-10 -20 1 -25 Q12 -18 22 12 Z', '#ffcf3a', bevel=9); [c.dot(x, y, '#fff8d0', 1.5) for x, y in ((-6, -8), (4, -14), (8, 0), (-12, 4), (0, 3))]; c.f('M-28 8 L28 8 Q26 28 0 29 Q-26 28 -28 8 Z', '#3a8ac8', bevel=7); c.f('M-28 8 L28 8 L27 14 L-27 14 Z', '#dff4ff', bevel=2.6); c.spark(12, -20, 5, '#fff2a0')
def m_thanh(c): c.f('M-30 -10 Q-22 -4 -14 -4 Q-10 -18 0 -18 Q10 -18 14 -4 Q22 -4 30 -10 Q30 20 16 24 L-16 24 Q-30 20 -30 -10 Z', '#e4ecf6', bevel=9); c.e(0, -4, 14, 7, '#ffffff', bevel=5); c.f('M-6 8 L6 8 L6 18 L-6 18 Z', '#ff8a2e', bevel=2.4); c.spark(-18, 2, 4, W); c.spark(20, -18, 4, '#ffc27a')
def m_thien(c): c.glow(0, 0, 30, '#c45aff', .6); [c.f(f'M{x} {y} L{x + 22} {y - 22} L{x + 26} {y - 17} Z', q, bevel=2) for x, y, q in ((-2, -4, '#ff9aff'), (4, 5, '#c45aff'), (-10, -12, '#c45aff'))]; c.e(-6, 9, 20, 18, '#3a2a56', bevel=11); [c.e(x, y, r, r * .8, '#1c1230', bevel=2, tone=-1) for x, y, r in ((-13, 5, 4), (0, 16, 4.4), (-1, 2, 3))]; c.l([(-20, 14), (-10, 11), (-6, 19)], 2.2, '#ff7aff', line=False)
def m_hondon(c): c.e(0, 2, 26, 24, '#1f5a62', bevel=12); swirl(c, 0, 2, 20, 6, '#5ffff0', 0, 1.7, 1.6, line=False); c.dot(0, 2, W, 3)
def m_hongmong(c): c.glow(0, 0, 31, '#d06aff', .8); lotus(c, 0, 24, 1.12, '#a83af0', '#ffb0f0'); c.e(0, -13, 9.6, col=R('#ff7ae0'), bevel=9); c.dot(-3, -16, W, 2)
def m_chung(c): c.glow(0, 0, 32, W, .8); c.f([(-6, 29), (-15, 4), (-3, -30), (6, -10), (4, 8)], ['#8a8a9a', '#c8c8d4', '#f0f0f6', '#ffffff', '#ffffff'], bevel=3); c.f([(9, 24), (8, 6), (17, -14), (22, 4)], ['#8a8a9a', '#c8c8d4', '#f0f0f6', '#ffffff', '#ffffff'], bevel=3); c.f([(-22, 21), (-24, 6), (-17, -6), (-14, 14)], ['#26262e'] * 5, bevel=3); c.spark(-3, -14, 6, W)
def m_huvo(c): c.glow(0, 0, 32, '#8a4aff', .8); c.f([(0, -31), (17, -8), (12, 18), (0, 31), (-12, 18), (-17, -8)], '#2a1260', bevel=5); c.flat([(0, -28), (0, 28), (-10, 17), (-14, -8)], '#4a24a0'); c.f([(-3, -20), (4, -7), (-2, 0), (5, 10), (0, 22), (-2, 11), (-7, 1), (-1, -7)], ['#e8d0ff'] * 5, flat=True, line=False); c.spark(14, -20, 5, '#d8b8ff')


# ---------- loot, money, map things
def l_herb(c): [leaf(c, 0, 12, r, k, q) for r, k, q in ((-70, 1.08, '#2f9a4a'), (70, 1.08, '#2f9a4a'), (-34, 1.24, '#4fc060'), (34, 1.24, '#4fc060'))]; c.l([(0, 30), (0, -12)], 4, '#3a8a40', 3); c.glow(0, -18, 15, '#ff7ab8', .7); [c.e(math.sin(i * 1.2566) * 6, -18 - math.cos(i * 1.2566) * 6, 5, col='#ff6aa8', bevel=4) for i in range(5)]; c.dot(0, -18, '#fff0a0', 3)
def l_pouch(c): c.f('M-9 -14 Q-28 2 -23 20 Q-18 30 0 30 Q18 30 23 20 Q28 2 9 -14 Z', '#c8322e', bevel=12); c.f('M-12 -27 L-5 -22 L0 -28 L5 -22 L12 -27 L8 -14 L-8 -14 Z', '#c8322e', bevel=4); c.f('M-10 -16 L10 -16 L10 -10 L-10 -10 Z', GOLD, bevel=3); c.e(0, 9, 11.4, col='#ffd04a', bevel=3); c.flat([(-4, 5), (4, 5), (4, 13), (-4, 13)], '#7a2a1a')
def l_stones(c): [crystal(c, x, y, r, k, '#54d8f0') for x, y, r, k in ((-14, 16, -24, .86), (14, 16, 24, .86), (0, 10, 0, 1.24))]; [c.f([(x - 6, y + 4), (x - 2, y - 5), (x + 6, y - 1), (x + 5, y + 6)], R('#54d8f0'), bevel=2.6) for x, y in ((-17, 22), (17, 22), (0, 22))]; c.spark(-4, -14, 4, W)
def l_gem(c):
    for x, y, k, q in ((-13, 9, .62, '#ff6a1e'), (13, 9, .62, '#38b84a'), (0, -8, .82, '#22c8e8')):
        with c.push(x, y, 0, k): c.f([(-20, -8), (-11, -19), (11, -19), (20, -8), (0, 21)], R(q), bevel=3); c.flat([(-11, -18), (11, -18), (8, -8), (-8, -8)], mix(q, W, .66)); c.flat([(8, -8), (19, -8), (1, 19)], mix(q, B, .3))
def l_scroll(c):
    with c.push(0, 0, -34): c.f('M-27 -9 L27 -9 L27 9 L-27 9 Z', PAPER, bevel=8); [c.f(f'M{x - 3.4} -11 L{x + 3.4} -11 L{x + 3.4} 11 L{x - 3.4} 11 Z', '#3a5ac0', bevel=3) for x in (-22, 22)]; c.f('M-6 -10.4 L6 -10.4 L6 10.4 L-6 10.4 Z', RED, bevel=3); c.e(0, 0, 5, col='#ffd45a', bevel=3); [c.e(x, 0, 3, 5, GOLD, bevel=2) for x in (-29, 29)]
def l_book(c): c.f('M0 -14 Q-14 -23 -30 -17 L-30 18 Q-14 13 0 22 Q14 13 30 18 L30 -17 Q14 -23 0 -14 Z', '#5a3a78', bevel=3); c.f('M0 -15 Q-13 -23 -26 -19 L-26 13 Q-12 9 0 17 Z', PAPER, bevel=5); c.f('M0 -15 Q13 -23 26 -19 L26 13 Q12 9 0 17 Z', '#fff4d4', bevel=5); [c.l([(k * 6, y), (k * 20, y - 3)], 2, '#6a4a5a', line=False) for k in (-1, 1) for y in (-9, -2, 5)]; c.f('M5 -16 L12 -19 L12 -2 L8.4 -6 L5 -2 Z', RED, bevel=2)
def l_chest(c): c.f('M-28 0 L28 0 L26 25 L-26 25 Z', '#8a3a24', bevel=5); c.f('M-28 0 Q-29 -23 -14 -23 L14 -23 Q29 -23 28 0 Z', '#b04a2c', bevel=8); [c.f(f'M{x - 3.6} -23 L{x + 3.6} -23 L{x + 3.6} 25 L{x - 3.6} 25 Z', GOLD, bevel=3) for x in (-17, 17)]; c.f('M-29 -3 L29 -3 L29 3.4 L-29 3.4 Z', GOLD, bevel=3); c.f('M-7 -8 L7 -8 L7 6 L0 12 L-7 6 Z', '#ffe27a', bevel=3); gem(c, 0, 0, 3.4, '#2fd6a0')


# ---------- black market goods and other single things
def x_xp(c): c.f('M-22 6 L22 6 Q22 27 0 28 Q-22 27 -22 6 Z', '#5a3a78', bevel=8); c.f('M-20 7 Q-10 -9 1 -11 Q12 -8 20 7 Z', '#c8b0ff', bevel=7); c.f('M-24 4 L24 4 L23 10 L-23 10 Z', GOLD, bevel=2.6); [swirl(c, x, y, 7, 4, '#ece0ff', a, .9, 1.4) for x, y, a in ((-6, -20, 1.6), (9, -22, 0))]
def x_heal(c): pill(c, 0, 3, 21, '#8a5a34'); c.l('M0 14 Q-2 2 0 -6', 3.4, '#b8ff5a', 2.4, line=False); leaf(c, 0, -6, -40, .84, '#5ad04a'); leaf(c, 0, -6, 40, .84, '#8ae83a')
def x_phacanh(c): c.f(star(9, 31, 18), '#ff5a1e', bevel=4); c.f(star(9, 23, 14, 20), '#ffd23a', bevel=3); pill(c, 0, 0, 12.4, '#5a1a3a')
def x_nghichtho(c): c.f('M-10 -2 L10 -2 L11 24 L-11 24 Z', '#f0e0d0', bevel=6); c.f('M-10 -2 Q-13 8 -8 9 Q-6 3 -3 10 Q1 14 3 4 Q7 8 10 -2 Z', '#d82a3a', bevel=3); c.f('M-19 23 L19 23 L14 31 L-14 31 Z', '#4a2a4a', bevel=3); flame(c, 0, -15, .7, '#3a1a8a', '#8a4aff', '#f0d0ff')
def x_huyette(c): talis(c, '#e8283a', 1, 8, '#4a0a1e'); [c.flat(d, '#1f0610') for d in ('M-2 -20 L2 -20 L2 8 L-2 8 Z', 'M-8 -14 L8 -14 L8 -10 L-8 -10 Z', 'M-8 -3 L8 -3 L8 1 L-8 1 Z')]; c.f('M0 6 Q10 18 7 24 Q0 31 -7 24 Q-10 18 0 6 Z', '#ff8a8a', bevel=5)
def x_caican(c): bottle(c, '#dff8ff', GOLD, '#3a9a5a', 1.02, -1); [c.dot(math.sin(t * .62) * 7, 1 + t * 2, '#e03ab0', 2.2) for t in range(11)]; [c.dot(-math.sin(t * .62) * 7, 1 + t * 2, '#2f9a4a', 2.2) for t in range(11)]
def x_macot(c):
    c.glow(0, 0, 30, '#ff2a4a', .5)
    for i, y in enumerate((-24, -13, -2, 9, 20)): c.f(f'M-6 {y - 4} L6 {y - 4} L7 {y + 5} L-7 {y + 5} Z', '#f0e4cc', bevel=4); [c.f(f'M{k * 5} {y - 3} Q{k * (21 - i)} {y - 8} {k * (22 - i * 1.4)} {y + 5} Q{k * 14} {y + 1} {k * 5} {y + 3} Z', '#f0e4cc', bevel=3) for k in (-1, 1)]; c.dot(0, y, '#e01e3a', 2)
def x_cothu(c): c.e(0, 0, 29, col='#6e4526', bevel=6); c.e(0, 0, 23, col='#e0b070', bevel=3); [c.e(0, 0, r, col='#a8743c', hole=.86, bevel=1, line=False) for r in (19, 14)]; c.glow(0, 0, 16, '#5aff8a', .8); c.e(0, 0, 8.4, col=R('#3ae07a'), bevel=8); leaf(c, 18, -16, 40, .7, '#5ad04a')
def x_machu(c): book(c, '#c8202e', '#3a0a16', '#d8b8a0'); skull(c, -1, -4, .92, '#1f0a16', '#ffcf3a')
def x_sao(c): c.glow(0, 0, 31, '#7a8aff', .7); c.f(star(5, 30, 14), '#2a2f7a', bevel=6); c.f(star(5, 17, 8), R('#ffe88a'), bevel=4)
def x_khobau(c): c.f('M-10 30 L-10 8 L10 8 L10 30 Z', B, bevel=2); [c.f(f'M{x - 5} 4 L{x + 5} 4 L{x + 5} 30 L{x - 5} 30 Z', '#c83a2c', bevel=4) for x in (-18, 18)]; c.f('M-31 6 Q-20 0 -14 -10 L14 -10 Q20 0 31 6 L28 10 L-28 10 Z', '#2f8a6a', bevel=5); c.f('M-19 -10 Q-12 -16 -8 -24 L8 -24 Q12 -16 19 -10 Z', GOLD, bevel=5); c.e(0, -28, 4, col='#ff5a3a', bevel=3); c.glow(0, 20, 13, '#ffd45a', .9); gem(c, 0, 22, 5, '#ffd45a')
def x_lenh(ac, icon):
    def fn(c):
        c.f('M-17 -18 Q-17 -29 0 -31 Q17 -29 17 -18 L17 22 L0 31 L-17 22 Z', GOLD, bevel=4); c.f('M-12.6 -16 Q-12 -24 0 -26 Q12 -24 12.6 -16 L12.6 19 L0 25.6 L-12.6 19 Z', '#3a2a4a', bevel=3); c.glow(0, 0, 15, ac, .5)
        if icon == 'cong': c.f(star(8, 11, 7), R(ac), bevel=3)
        if icon == 'ngoai': sword(c, 0, 0, 45, .5, SIL); sword(c, 0, 0, -45, .5, SIL)
        if icon == 'don': swirl(c, 0, 0, 11, 5, ac, 0, 1.4, 1.4, line=False)
    return fn
def x_forge(slot):
    """Forging pieces: a cracked grey casting of the slot with one hot edge"""
    d = {'weapon': 'M-5 26 L-6 -14 L0 -30 L6 -14 L5 26 Z', 'armor': 'M-9 -25 L9 -25 L26 -12 L20 0 L14 -4 L15 27 L-15 27 L-14 -4 L-20 0 L-26 -12 Z', 'helm': 'M-22 20 Q-26 -24 0 -27 Q26 -24 22 20 L10 20 L10 4 L-10 4 L-10 20 Z', 'boots': 'M-14 -26 L5 -26 L5 4 L25 13 L25 25 L-14 25 Z', 'ring': None, 'amulet': 'M0 -24 L20 0 L0 27 L-20 0 Z'}[slot]
    def fn(c):
        c.glow(0, 0, 30, '#ff7a1e', .45)
        with c.push(0, 0, 40 if slot == 'weapon' else 0, 1.1 if slot == 'weapon' else 1):
            if d: c.f(d, '#6a6e80', bevel=6)
            else: c.e(0, 4, 23, col='#6a6e80', hole=.58, bevel=6); c.f([(-8, -14), (0, -28), (8, -14)], '#6a6e80', bevel=4)
        c.f([(-9, 31), (-2, 14), (-8, 4), (4, -8), (0, -20), (8, -31), (6, -18), (11, -7), (0, 5), (5, 14)], ['#ff5a1e', '#ff8a1e', '#ffb02e', '#ffe27a', '#ffffff'], bevel=2)
    return fn


def misc_cells():
    J = {}
    for k in LB: J[f'lb_{k}'] = ('lb', k)
    for e in EL: J[f'tam_{e}'] = ('fn', tam(e), EL[e][4])
    G = {'relic_thaicuc': (r_thaicuc, '#dfe8ff'), 'relic_trutien': (r_trutien, '#ffc0c0'), 'relic_nhuy': (r_nhuy, '#c8ffe6'), 'relic_chieuyeu': (r_chieuyeu, '#f0c8ff'), 'relic_thatbao': (r_thatbao, '#fff0b0'), 'relic_baotrang': (r_baotrang, '#ffe0a0'),
         'xp_ngoclinh': p_ngoclinh, 'xp_ngocgian': p_ngocgian, 'xp_thanh': p_thanh, 'xp_daithanh': p_daithanh, 'power': p_luc, 'defense': p_giap, 'life': p_tho, 'luck': p_van, 'heal': p_hoithien,
         'huyet_1': vial('#e02a3a', '#ff4a4a', RED, 0), 'huyet_2': vial('#e02a3a', '#ff4a4a', RED, 1), 'khi_1': vial('#2f7cf0', '#4a9aff', '#2f5ac0', 0), 'khi_2': vial('#2f7cf0', '#4a9aff', '#2f5ac0', 1), 'phys_stone': p_thethe, 'phys_pill': p_taytuy,
         'mat_pham': m_pham, 'mat_tien': m_tien, 'mat_thanh': m_thanh, 'mat_thien': m_thien, 'mat_hondon': m_hondon, 'mat_hongmong': m_hongmong, 'mat_chungnguyen': m_chung, 'mat_huvo': m_huvo,
         'herb': l_herb, 'pouch': l_pouch, 'stones': l_stones, 'gem': l_gem, 'scroll': l_scroll, 'book': l_book, 'chest': l_chest,
         'cho_xp': x_xp, 'cho_heal': x_heal, 'cho_pha_canh': x_phacanh, 'cho_nghich_tho': x_nghichtho, 'cho_huyet_te': x_huyette, 'cho_cai_can': x_caican, 'cho_ma_cot': x_macot, 'cho_co_thu': x_cothu, 'cho_ma_chu': x_machu, 'starstone': x_sao, 'vault': x_khobau,
         'lenh_cong': x_lenh('#ffd23a', 'cong'), 'lenh_ngoai': x_lenh('#ff5a4a', 'ngoai'), 'lenh_don': x_lenh('#4dfff0', 'don')}
    for s in ('weapon', 'armor', 'helm', 'boots', 'ring', 'amulet'): G[f'manh_{s}'] = x_forge(s)
    for k in ('power', 'haste', 'leech', 'guard'):
        for t in range(8): G[f'gem_{k}{t}'] = gemcut(k, t)
    for e in RT: G[f'root_{e}'] = root([e]); G[f'frag_{e}'] = frag(e)
    G['root_hon'] = root(['Kim', 'Hoa', 'Thuy', 'Moc'])
    out = {}
    for k, v in J.items():
        c = Cell()
        if v[0] == 'lb': el, fn = LB[v[1]]; m, d, l, a, g = EL[el]; c.glow(0, 0, 31, g, .5); c.push(0, 0, 0, .95); fn(c, m, d, l, a); out[k] = c.out(mix(g, W, .45))
        else: c.push(0, 0, 0, .95); v[1](c); out[k] = c.out(mix(v[2], W, .45))
    for k, v in G.items():
        fn, rim = v if isinstance(v, tuple) else (v, '#fff0d0'); c = Cell(); c.push(0, 0, 0, .95); fn(c); out[k] = c.out(rim)
    return out
