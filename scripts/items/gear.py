"""Gear: 12 weapon kinds (one per path), 4 crowns, 6 robes, 3 boots, 3 pendants, 1 ring; each in 9 realm bands."""
import math
from pix import *

# met: metal, cl: cloth, tr: trim, ac: the one accent, wo: shaft, rim: thin light edge that lifts the item off dark slots
BANDS = {
    'pham': dict(met='#b8aa98', cl='#86603c', cl2='#dccaa6', tr='#6e4526', ac='#e0483a', wo='#6e4a2e', rim='#f0dcb4'),
    'linh': dict(met='#9fb2c4', cl='#3f6f64', cl2='#e4ead8', tr='#c9a24a', ac='#2fd68a', wo='#4a3430', rim='#dff5e6'),
    'tien': dict(met='#dcecf8', cl='#3f86c8', cl2='#f4faff', tr='#e8c566', ac='#35c8ff', wo='#35507e', rim='#d8f4ff'),
    'thanh': dict(met='#f0b63c', cl='#a02a2c', cl2='#fbe9c0', tr='#ffce4a', ac='#ff7a1e', wo='#7a1f22', rim='#fff0c0'),
    'thien': dict(met='#b9a6ee', cl='#40287c', cl2='#8a6ad0', tr='#e8dcff', ac='#d45cff', wo='#2c1c58', rim='#e6d2ff'),
    'hondon': dict(met='#3fa0a8', cl='#12464e', cl2='#2a7a80', tr='#7ff0e4', ac='#ffd84a', wo='#0e3238', rim='#aefcf4'),
    'hongmong': dict(met='#f6b8dc', cl='#c43c8e', cl2='#ffe6f4', tr='#ffd874', ac='#ff4fb4', wo='#7a2460', rim='#ffe0f2'),
    'chungnguyen': dict(met='#f4f4f6', cl='#26262e', cl2='#f6f6f2', tr='#c4c4d0', ac='#ffffff', wo='#3a3a44', rim='#ffffff'),
    'huvo': dict(met='#5a34b0', cl='#1c0c3c', cl2='#38196e', tr='#9a5cff', ac='#f4e4ff', wo='#1a0c38', rim='#b98aff'),
}
LV = {b: i for i, b in enumerate(BANDS)}


def motif(c, b, p):
    """What the realm band leaves around the item: clouds, lotus, stars, vortex, petals, ring of light, cracks"""
    A = p['ac']
    if b == 'linh': c.spark(20, -21, 3, A)
    if b == 'tien':
        c.glow(0, 0, 30, A, .45)
        for x, y, k in ((-19, 21, 1), (17, 23, .8)):
            for dx, dy, r in ((-7, 2, 4), (0, -1, 5.5), (7, 2, 4)): c.e(x + dx * k, y + dy * k, r * k, r * .8 * k, '#eef8ff', bevel=3)
    if b == 'thanh':
        c.glow(0, 0, 32, '#ffb030', .6)
        for i in range(-3, 4):
            with c.push(0, 27, i * 24): c.f('M0 0 Q-6 -9 0 -18 Q6 -9 0 0 Z', '#ff9a5a' if i % 2 else '#ffc27a', bevel=3)
    if b == 'thien':
        c.glow(0, 0, 31, A, .5)
        for x, y, r in ((-23, -18, 5), (23, 17, 5), (-20, 22, 3), (21, -23, 3)): c.spark(x, y, r, '#e9c8ff')
    if b == 'hondon':
        c.glow(0, 0, 32, '#2fe0d4', .5)
        for a in (0, 180):
            with c.push(rot=a): c.l([(math.cos(t) * r, math.sin(t) * r) for t, r in ((i / 16 * 2.5, 29 - i * .55) for i in range(17))], 5, '#2fc4bc', 1)
    if b == 'hongmong':
        c.glow(0, 0, 32, A, .5)
        for x, y, a in ((-23, -20, 30), (24, 14, 80), (-22, 21, -40), (20, -24, 0)):
            with c.push(x, y, a):
                for i in range(5): t = i * 1.2566; c.e(math.sin(t) * 3.1, -math.cos(t) * 3.1, 2.5, col='#ff9ccf', bevel=2)
                c.dot(0, 0, '#fff2b0', 1.3)
    if b == 'chungnguyen':
        c.glow(0, 0, 32, '#ffffff', .7); c.e(0, 0, 29.5, 29.5, '#e8e8f0', hole=.88, bevel=2)
    if b == 'huvo':
        c.glow(0, 0, 32, '#7a3cff', .75)
        for a, r in ((20, 30), (100, 28), (170, 30), (250, 28), (310, 30)):
            with c.push(rot=a): c.f([(-3, -13), (0, -r), (4, -13)], '#5a2cb8', bevel=2)


def gem(c, x, y, r, col): c.glow(x, y, r * 3.2, col, .8); c.e(x, y, r, col=ramp(col, hi='#ffffff'), bevel=r); c.dot(x - r * .3, y - r * .35, '#ffffff', max(.7, r * .28))


# ---------- weapons: drawn upright, turned by the caller
def sword(c, p, b, w=6):
    n = LV[b]; void = b == 'huvo'
    c.f(f'M{-w} 13 L{-w * .92} -25 L0 -39 L{w * .92} -25 L{w} 13 Z', p['met'], bevel=w)
    c.flat(f'M0 -36 L{w * .8} -25 L{w * .86} 13 L0 13 Z', mix(p['met'], INK, .34))
    if n >= 2 or void: c.flat('M-1.3 10 L-1.3 -26 L0 -31 L1.3 -26 L1.3 10 Z', p['ac'])
    g = ['M-9 12 L9 12 L9 17 L-9 17 Z', 'M-11 11 Q0 15 11 11 L12 16 Q0 21 -12 16 Z', 'M-14 8 Q-6 14 0 12 Q6 14 14 8 Q13 18 0 20 Q-13 18 -14 8 Z'][min(2, (n + 1) // 2)]
    c.l([(0, 18), (0, 31)], 5, p['wo']); c.f(g, p['tr'], bevel=3); c.e(0, 33, 4, col=p['tr'], bevel=3); gem(c, 0, 15.5, 2.6 + .25 * min(n, 4), p['ac'])


def saber(c, p, b):
    c.f('M-6 13 Q-8 -10 -3 -26 Q2 -36 13 -39 Q10 -30 10 -18 Q10 0 6 13 Z', p['met'], bevel=6)
    c.flat('M-6 13 Q-8 -10 -3 -26 Q2 -36 13 -39 Q3 -29 0 -20 Q-3 -6 -2 13 Z', mix(p['cl'], INK, .25)); c.flat('M9 -31 Q8 -28 8 -18 Q8 0 4.4 12 L6 13 Q10 0 10 -18 Q10 -28 13 -39 Z', p['ac'])
    if LV[b] >= 2:
        for y in (-19, -9, 1): c.e(-2.6 + (y + 9) * -.05, y, 2, col=p['tr'], bevel=2)
    c.l([(0, 17), (-1, 30)], 5.4, p['wo']); c.f('M-10 12 L10 11 L10 16 L-10 17 Z', p['tr'], bevel=2.6); c.e(-1, 32, 4.6, 4.6, p['tr'], hole=.42, bevel=2)


def spear(c, p, b):
    c.l([(0, -12), (0, 39)], 4.4, p['wo']); c.f('M-8 -12 Q-11 -3 -6 3 L0 -2 L6 3 Q11 -3 8 -12 Z', p['ac'], bevel=3)
    c.f('M0 -40 Q10 -27 7 -17 L3 -12 L-3 -12 L-7 -17 Q-10 -27 0 -40 Z', p['met'], bevel=6); c.flat('M0 -37 Q8 -26 5.6 -17 L2 -13 L0 -13 Z', mix(p['met'], INK, .32))
    if LV[b] >= 2:
        for k in (-1, 1): c.f(f'M{k * 3} -13 Q{k * 14} -15 {k * 12} -25 Q{k * 9} -18 {k * 4} -18 Z', p['tr'], bevel=2)
    c.f('M-5 -14 L5 -14 L4 -9 L-4 -9 Z', p['tr'], bevel=2); c.e(0, 39, 3.2, col=p['tr'], bevel=2)
    if LV[b] >= 1: gem(c, 0, -20, 2.3, p['ac'])


def khakkhara(c, p, b):
    c.l([(0, -8), (0, 39)], 4.6, p['wo']); c.e(0, -23, 13.5, 14.5, p['tr'] if b != 'huvo' else p['met'], hole=.62, bevel=2.6)
    for k in (-1, 1):
        for y in (-27, -17): c.e(k * 15, y + 3, 4.2, 4.8, p['met'], hole=.42, bevel=1.6)
    c.f('M0 -43 Q5 -38 3 -35 L-3 -35 Q-5 -38 0 -43 Z', p['tr'], bevel=2); c.f('M-5 -11 L5 -11 L4 -5 L-4 -5 Z', p['tr'], bevel=2); gem(c, 0, -23, 4.6, p['ac'])


def fan(c, p, b):
    with c.push(0, 23):
        n = 7
        for i in range(n):
            a = -66 + i * 22
            with c.push(rot=a): c.f('M-1.6 0 L-8.4 -40 Q0 -46 8.4 -40 L1.6 0 Z', p['cl2'] if i % 2 else mix(p['cl2'], p['cl'], .22), bevel=5)
        c.f([(math.sin(math.radians(a)) * r, -math.cos(math.radians(a)) * r) for r, s in ((44, 1), (36, -1)) for a in list(range(-76, 77, 6))[::s]], p['ac'], bevel=3)
        for i in range(n + 1):
            a = math.radians(-77 + i * 22); c.l([(0, 0), (math.sin(a) * 38, -math.cos(a) * 38)], 1.6, p['tr'], line=False)
        c.e(0, 0, 4.2, col=p['tr'], bevel=3); c.dot(0, 0, p['ac'], 1.5)
    c.glow(0, -6, 26, p['ac'], .35)


def gauntlet(c, p, b):
    c.f('M-12 30 L-15 9 L13 9 L11 30 Z', p['cl'], bevel=6); c.f('M-16 12 L-15 5 L14 5 L14 12 Z', p['tr'], bevel=3); c.f('M-13 32 L-13 26 L12 26 L12 32 Z', p['tr'], bevel=3)
    c.f('M-18 7 Q-22 -14 -12 -20 L14 -20 Q21 -12 17 7 Z', p['met'], bevel=8)
    for i in range(4):
        with c.push(-13 + i * 9, -20): c.f('M-5 6 L-5 -5 Q0 -11 5 -5 L5 6 Z', p['met'], bevel=4); c.f([(-2.8, -4), (0, -12), (2.8, -4)], p['ac'], bevel=2)
    c.f('M14 -8 Q25 -10 24 2 Q22 9 12 7 Z', p['met'], bevel=4); gem(c, -1, -4, 5, p['ac'])


def claw(c, p, b):
    for x, r, k in ((-13, -14, .92), (0, 0, 1.06), (13, 14, .92)):
        with c.push(x * .75, -2, r, k): c.f('M-5 4 Q-7 -18 5 -36 Q3 -16 5 4 Z', p['met'], bevel=4); c.flat('M5 -36 Q3 -16 5 4 L2.4 4 Q0 -14 5 -36 Z', p['ac'])
    c.f('M-19 0 Q0 -9 19 0 L16 13 Q0 6 -16 13 Z', p['tr'], bevel=5); c.f('M-14 11 Q0 5 14 11 L12 31 Q0 35 -12 31 Z', p['cl'], bevel=6); c.f('M-13 21 Q0 17 13 21 L13 26 Q0 22 -13 26 Z', p['tr'], bevel=2); gem(c, 0, 3, 4, p['ac'])


def staff(c, p, b):
    c.l([(0, -8), (0, 39)], 4.8, p['wo'])
    c.f('M-3 -6 Q-21 -13 -14 -36 Q-11 -20 0 -15 Q11 -20 14 -36 Q21 -13 3 -6 Z', p['tr'], bevel=3); c.f('M-5 -9 L5 -9 L4 -2 L-4 -2 Z', p['tr'], bevel=2)
    c.glow(0, -27, 17, p['ac'], .95); c.f([(0, -43), (7, -29), (0, -16), (-7, -29)], ramp(p['ac'], hi='#ffffff'), bevel=5); c.flat([(0, -41), (0, -18), (-5, -29)], mix(p['ac'], '#ffffff', .62)); c.e(0, 39, 3.2, col=p['tr'], bevel=2)


def gourd(c, p, b):
    body = p['cl'] if b not in ('pham',) else '#c98436'
    c.e(0, 13, 18.5, 17.5, body, bevel=13); c.e(0, -11, 11.5, 11, body, bevel=9); c.f('M-7 -5 Q0 1 7 -5 L8 1 Q0 6 -8 1 Z', p['tr'], bevel=3)
    c.f('M-4 -20 L-3 -28 L4 -28 L4 -20 Z', body, bevel=3); c.f('M-5 -27 L-3 -34 L5 -33 L6 -27 Z', p['ac'], bevel=3)
    c.glow(0, 14, 15, p['ac'], .5); c.e(0, 14, 9, 9, p['cl2'], bevel=4); c.f('M0 7 Q6 14 4 18 Q0 22 -4 18 Q-6 14 0 7 Z', p['ac'], bevel=3)


def banner(c, p, b):
    c.l([(-15, -30), (-15, 34)], 4.6, p['wo']); c.f([(-15, -40), (-10.5, -31), (-15, -25), (-19.5, -31)], p['tr'], bevel=3)
    c.f('M-13 -26 Q4 -32 26 -20 L16 -7 L26 7 Q4 14 -13 8 Z', p['cl'], bevel=7); c.f('M-13 -26 Q4 -32 26 -20 L23.6 -17 Q4 -27 -13 -21 Z M-13 3 Q4 9 23.6 3.6 L26 7 Q4 14 -13 8 Z', p['tr'], bevel=2)
    c.glow(2, -9, 13, p['ac'], .6); c.e(2, -9, 8.4, 8.4, p['cl2'], bevel=4)
    for y in (-13, -9, -5): c.flat([(-3, y - 1), (7, y - 1), (7, y + 1), (-3, y + 1)], p['ac'] if y == -9 or b != 'chungnguyen' else p['cl'])


def flute(c, p, b):
    c.l([(0, -36), (0, 36)], 7.6, p['met'] if b not in ('pham',) else '#8aa04a')
    for y in (-37, -20, 37): c.f([(-5.4, y - 2.6), (5.4, y - 2.6), (5.4, y + 2.6), (-5.4, y + 2.6)], p['tr'], bevel=2)
    for y in (12, 20, 28): c.dot(0, y, INK, 1.4)
    sn = p['cl'] if b != 'pham' else '#4f8a3a'
    for y in (2, -13): c.f(f'M-8.4 {y + 4} Q0 {y + 5} 8.4 {y - 5} L9 {y} Q0 {y + 11} -8.6 {y + 9} Z', sn, bevel=3)
    c.f('M-6 -20 Q-12 -29 -4 -33 Q6 -36 13 -28 Q8 -22 0 -21 Z', sn, bevel=4); gem(c, 1, -28.5, 2.4, p['ac'])


def orb(c, p, b):
    c.glow(0, -7, 27, p['ac'], .8)
    for a, r in ((-28, 22), (0, 28), (28, 22)):
        with c.push(0, -7, a): c.f(f'M-9 -8 Q-7 {-r + 6} 0 {-r - 5} Q7 {-r + 6} 9 -8 Z', mix(p['ac'], p['cl'], .3), bevel=5)
    c.f('M-15 14 Q-17 28 -10 30 L10 30 Q17 28 15 14 Q0 20 -15 14 Z', p['tr'], bevel=5); c.e(0, 0, 17, col=ramp(p['ac'], hi='#ffffff'), bevel=15); c.e(-5.5, -6, 5, 4, ['#ffffff'] * 5, flat=True, line=False)
    c.f('M-17 8 Q-12 13 -7 21 L-15 20 Z M17 8 Q12 13 7 21 L15 20 Z', p['met'], bevel=3)


WEAPONS = {'kiem': (sword, 42, 1.0), 'phat': (khakkhara, 33, .82), 'dan': (gourd, 14, .92), 'phap': (staff, 42, .86), 'ma': (saber, 40, .98), 'the': (gauntlet, 12, .92), 'tran': (banner, 6, .82),
           'yeu': (claw, 20, .92), 'doc': (flute, 45, .94), 'long': (spear, 42, 1.0), 'cam': (fan, 10, .8), 'ho': (orb, 0, .84)}


# ---------- armour
def _body(c, p, skirt, sleeve, body):
    c.f(sleeve, body, bevel=6); c.f(skirt, body, bevel=8)


def robe(c, p, b):
    C = p['cl']
    c.f('M-8 -25 Q-22 -22 -30 6 L-29 13 L-16 14 L-10 -4 Z M8 -25 Q22 -22 30 6 L29 13 L16 14 L10 -4 Z', C, bevel=6); c.f('M-30 7 L-29 14 L-16 15 L-14.6 9 Z M30 7 L29 14 L16 15 L14.6 9 Z', p['tr'], bevel=2)
    c.f('M-9 -26 L9 -26 Q13 -8 12 4 L19 30 Q0 34 -19 30 L-12 4 Q-13 -8 -9 -26 Z', C, bevel=8)
    c.f('M-4 5 L4 5 L8 31 Q0 33 -8 31 Z', p['cl2'], bevel=5); c.f('M-9 -26 L-3 -27 L4 -8 L-2 2 Z', p['cl2'], bevel=3); c.f('M9 -26 L3 -27 L-8 0 L-1 4 Z', p['cl2'], bevel=3)
    c.f('M-12.6 1 Q0 5 12.6 1 L13 8 Q0 12 -13 8 Z', p['tr'], bevel=3); gem(c, 0, 6, 3.4, p['ac'])


def martial(c, p, b):
    C = p['cl']
    c.f('M-9 -25 Q-22 -23 -26 -6 L-22 5 L-13 3 L-9 -8 Z M9 -25 Q22 -23 26 -6 L22 5 L13 3 L9 -8 Z', p['cl2'], bevel=5); c.f('M-25 -2 L-22 7 L-13 5 L-12 -4 Z M25 -2 L22 7 L13 5 L12 -4 Z', p['tr'], bevel=3)
    c.f('M-10 -27 L10 -27 Q15 -10 12 3 L15 24 L6 26 L0 16 L-6 26 L-15 24 L-12 3 Q-15 -10 -10 -27 Z', C, bevel=8); c.f('M10 -27 L4 -28 L-13 -3 L-11 3 Z', p['tr'], bevel=3)
    c.f('M-13 1 L13 1 L13.6 9 L-13.6 9 Z', p['wo'], bevel=3); c.f('M-5 0 L5 0 L5 10 L-5 10 Z', p['tr'], bevel=3); gem(c, 0, 5, 3, p['ac'])


def plate(c, p, b):
    M = p['met']
    for y, w in ((22, 18), (15, 16)): c.f(f'M{-w} {y - 7} L{w} {y - 7} L{w + 2} {y + 7} L4 {y + 9} L0 {y + 4} L-4 {y + 9} L{-w - 2} {y + 7} Z', mix(M, p['cl'], .35), bevel=4)
    c.f('M-11 -27 Q0 -20 11 -27 Q18 -20 15 -4 L14 9 L-14 9 L-15 -4 Q-18 -20 -11 -27 Z', M, bevel=9)
    for k in (-1, 1): c.f(f'M{k * 9} -28 Q{k * 25} -31 {k * 29} -14 L{k * 27} -6 Q{k * 18} -11 {k * 12} -9 Z', M, bevel=5); c.f(f'M{k * 28} -13 L{k * 26} 1 L{k * 16} 0 L{k * 15} -10 Q{k * 20} -12 {k * 28} -13 Z', p['cl'], bevel=4); c.f(f'M{k * 12} -10 Q{k * 18} -12 {k * 27} -7 L{k * 27} -4 Q{k * 18} -8 {k * 12} -6 Z', p['tr'], bevel=2)
    c.f('M-14.6 5 L14.6 5 L15 11 L-15 11 Z', p['tr'], bevel=2.6); c.glow(0, -8, 12, p['ac'], .8); c.f([(0, -18), (8, -8), (0, 2), (-8, -8)], p['tr'], bevel=3); gem(c, 0, -8, 4, p['ac'])


def kasaya(c, p, b):
    c.f('M-8 -25 Q-24 -20 -28 9 L-14 13 L-9 -4 Z M8 -25 Q24 -20 28 9 L14 13 L9 -4 Z', p['cl2'], bevel=6); c.f('M-9 -26 L9 -26 L13 0 L18 30 Q0 34 -18 30 L-13 0 Z', p['cl2'], bevel=8)
    c.f('M9 -27 Q18 -22 18 -14 L-4 32 Q-14 33 -19 30 L-15 4 Q-6 -2 2 -27 Z', p['cl'] if b != 'pham' else '#c8642c', bevel=7)
    c.f('M9 -27 Q18 -22 18 -14 L-4 32 L-8 32.6 L13 -14 Q13 -20 6 -23 Z', p['tr'], bevel=2)
    for i in range(7): t = math.radians(-20 - i * 23.4); c.e(math.cos(t) * 9.4, -24 - math.sin(t) * 15, 2.9, col=p['wo'], bevel=2)
    gem(c, 0, -6, 3.8, p['ac'])


def dancer(c, p, b):
    c.f('M-9 -22 Q-27 -20 -31 8 Q-28 23 -20 25 Q-15 10 -9 -4 Z M9 -22 Q27 -20 31 8 Q28 23 20 25 Q15 10 9 -4 Z', p['cl2'], bevel=6)
    c.f('M-9 -20 Q0 -13 9 -20 L9 0 Q12 14 22 30 Q0 36 -22 30 Q-12 14 -9 0 Z', p['cl'], bevel=8); c.f('M-9 -20 Q0 -13 9 -20 L9 -12 Q0 -5 -9 -12 Z', p['tr'], bevel=3)
    for x in (-12, 0, 12): c.f(f'M{x * .4} 4 L{x + 4} 31 L{x - 4} 31 Z', p['cl2'], bevel=3)
    c.f('M-9.6 -3 Q0 1 9.6 -3 L10 4 Q0 8 -10 4 Z', p['tr'], bevel=3)
    with c.push(0, 1):
        for i in range(5):
            with c.push(rot=i * 72): c.e(0, -4.4, 3, 3.6, p['ac'], bevel=3)
        c.dot(0, 0, '#ffffff', 1.8)
    c.glow(0, 1, 12, p['ac'], .6)


def cloak(c, p, b):
    C = mix(p['cl'], INK, .35)
    c.f('M-13 -20 Q-30 -12 -30 28 L-22 22 L-17 31 L-9 25 L0 32 L9 25 L17 31 L22 22 L30 28 Q30 -12 13 -20 Z', C, bevel=8); c.f('M-7 -10 L7 -10 L11 27 L0 31 L-11 27 Z', p['cl2'], bevel=6)
    c.f('M-16 -10 Q-20 -30 -13 -34 Q-6 -20 0 -18 Q6 -20 13 -34 Q20 -30 16 -10 Q0 -3 -16 -10 Z', C, bevel=5); c.f('M-16 -10 Q0 -3 16 -10 L15 -5 Q0 2 -15 -5 Z', p['tr'], bevel=2.4)
    c.f('M-9 6 L9 6 L9.6 12 L-9.6 12 Z', p['wo'], bevel=2.4); gem(c, 0, -5, 4.4, p['ac'])


ARMOR = {'robe': robe, 'martial': martial, 'plate': plate, 'kasaya': kasaya, 'dancer': dancer, 'cloak': cloak}


# ---------- crowns
def guan(c, p, b):
    c.l([(-30, 8), (30, 1)], 5, p['tr'], 3); c.e(-29, 8, 4.4, col=p['ac'], bevel=3)
    for k in (-1, 1): c.f(f'M{k * 4} 14 Q{k * 26} 8 {k * 23} -18 Q{k * 10} -12 {k * 3} 2 Z', p['met'], bevel=6)
    c.f('M0 -32 Q17 -14 11 14 L-11 14 Q-17 -14 0 -32 Z', p['cl'], bevel=8); c.f('M0 -32 Q6 -14 3 14 L-3 14 Q-6 -14 0 -32 Z', p['tr'], bevel=3)
    c.f('M-19 10 Q0 17 19 10 L18 21 Q0 28 -18 21 Z', p['tr'], bevel=5); gem(c, 0, -6, 5, p['ac'])


def crown(c, p, b):
    M = p['tr'] if b != 'pham' else p['met']
    for k in (-1, 1): c.f(f'M{k * 12} 12 Q{k * 33} 6 {k * 27} -21 Q{k * 21} -6 {k * 9} -4 Z', p['met'], bevel=4)
    c.f('M-19 16 L-17 -7 L-9 3 L-6 -17 L0 -31 L6 -17 L9 3 L17 -7 L19 16 Z', M, bevel=6); c.f('M-20 13 Q0 19 20 13 L20 22 Q0 28 -20 22 Z', p['cl'], bevel=4)
    c.f('M-20 13 Q0 19 20 13 L20 16 Q0 22 -20 16 Z', M, bevel=2); gem(c, 0, -5, 5.4, p['ac'])
    for x in (-12, 12): c.dot(x, 20, p['ac'], 1.8)


def hood(c, p, b):
    c.f('M0 -31 Q26 -28 25 6 L29 28 Q14 32 9 24 L-9 24 Q-14 32 -29 28 L-25 6 Q-26 -28 0 -31 Z', p['cl'], bevel=9); c.f('M0 -18 Q15 -15 14 6 Q12 20 0 24 Q-12 20 -14 6 Q-15 -15 0 -18 Z', INK if b != 'huvo' else '#0a0418', bevel=20, tone=-1)
    c.f('M0 -21 Q18 -18 17 6 Q14 22 0 27 Q-14 22 -17 6 Q-18 -18 0 -21 Z', p['tr'], holes='M0 -16 Q13 -13 12.6 6 Q10 18 0 22 Q-10 18 -12.6 6 Q-13 -13 0 -16 Z', bevel=2.4)
    for k in (-1, 1): c.glow(k * 5.6, 3, 6, p['ac'], .6); c.flat(f'M{k * 2} 5 L{k * 10} 0 L{k * 8.4} 6 Z', p['ac'])
    gem(c, 0, -23, 3.4, p['ac'])


def warhelm(c, p, b):
    c.f('M-3 -22 Q-9 -37 5 -39 Q14 -36 9 -28 Q5 -26 4 -20 Z', p['ac'], bevel=4); c.f('M-22 7 Q-24 -22 0 -25 Q24 -22 22 7 Z', p['met'], bevel=11)
    for k in (-1, 1): c.f(f'M{k * 13} 5 L{k * 24} 4 L{k * 28} 24 Q{k * 19} 30 {k * 12} 25 Z', mix(p['met'], p['cl'], .45), bevel=4)
    c.f('M-25 3 Q0 -9 25 3 L24 10 Q0 -1 -24 10 Z', p['tr'], bevel=3); c.f('M-3.4 -25 L3.4 -25 L4 14 L0 20 L-4 14 Z', p['tr'], bevel=3); gem(c, 0, -4, 4.8, p['ac'])


def phoenix(c, p, b):
    for i, (a, k) in enumerate(((-58, .84), (58, .84), (-30, .95), (30, .95), (0, 1.08))):
        with c.push(0, 12, a, k): c.f('M-3 0 Q-10 -26 0 -40 Q10 -26 3 0 Z', p['cl'] if i < 2 else p['met'] if i < 4 else p['tr'], bevel=5); c.e(0, -28, 4.4, 5.4, p['tr'] if i < 4 else p['cl'], bevel=3); c.dot(0, -28, p['ac'], 2)
    c.f('M-21 10 Q0 -2 21 10 L18 23 Q0 14 -18 23 Z', p['tr'], bevel=5); gem(c, 0, 9, 4.6, p['ac'])
    for x in (-15, 15): c.l([(x, 20), (x, 28)], 2.4, p['tr']); c.e(x, 29, 2.8, col=p['ac'], bevel=2)


def veil(c, p, b):
    c.f('M-23 0 L23 0 L25 29 Q19 25 14 30 Q7 25 0 31 Q-7 25 -14 30 Q-19 25 -25 29 Z', p['cl2'], bevel=5)
    for x in (-15, -5, 5, 15): c.l([(x, 6), (x * 1.08, 26)], 1.4, mix(p['cl2'], INK, .3), line=False)
    c.f('M0 -29 Q8 -15 31 -2 Q26 8 0 8 Q-26 8 -31 -2 Q-8 -15 0 -29 Z', p['cl'], bevel=9); c.f('M-31 -2 Q-26 4 0 4 Q26 4 31 -2 Q27 9 0 9 Q-27 9 -31 -2 Z', p['tr'], bevel=2.4); gem(c, 0, -9, 4.4, p['ac'])


HELM = {'guan': guan, 'crown': crown, 'hood': hood, 'warhelm': warhelm, 'phoenix': phoenix, 'veil': veil}


# ---------- boots (a pair, the far one darker)
def _pair(c, fn, p):
    with c.push(8, -5, 0, .92): fn({**p, **{k: mix(p[k], INK, .34) for k in ('met', 'cl', 'cl2', 'tr')}}, False)
    with c.push(-6, 4): fn(p, True)


def cloth(c, p, b):
    def one(q, near):
        c.f('M-12 -8 L4 -9 Q4 4 11 8 Q25 10 26 19 L26 23 L-15 23 Q-15 6 -12 -8 Z', q['cl'], bevel=7); c.f('M-16 21 L27 21 Q28 27 25 28 L-15 28 Z', q['cl2'], bevel=3)
        c.f('M-13.4 -12 L5.4 -13 L5 -6 L-13 -5 Z', q['tr'], bevel=3); c.f('M16 10 Q27 5 26 17 Q22 16 16 17 Z', q['tr'], bevel=3)
        if near: gem(c, 6, 13, 3.4, p['ac'])
    _pair(c, one, p)


def boot(c, p, b):
    def one(q, near):
        c.f('M-12 -26 L5 -27 L4 4 Q8 9 18 10 Q27 13 26 23 L-14 23 Q-12 0 -12 -26 Z', q['cl'], bevel=7); c.f('M-15 21 L27 21 L27 28 L4 28 L2 25 L-1 28 L-15 28 Z', q['wo'], bevel=3)
        c.f('M-14 -30 L7 -31 L6 -21 L-13 -20 Z', q['tr'], bevel=3); c.f('M-12.6 0 L4.4 -2 L5 5 L-13 6.6 Z', q['tr'], bevel=2.4)
        if near: gem(c, -4, 2.6, 3.6, p['ac'])
    _pair(c, one, p)


def greave(c, p, b):
    def one(q, near):
        c.f('M-11 -18 L4 -18 L4 5 Q9 9 20 12 Q28 15 27 24 L-14 24 Q-12 2 -11 -18 Z', q['met'], bevel=7); c.f('M-15 22 L28 22 L27 28 L-15 28 Z', q['tr'], bevel=3)
        c.f('M-15 -20 Q-4 -37 8 -20 L5 -9 Q-4 -15 -12 -9 Z', q['tr'], bevel=5)
        for y in (-3, 4): c.f(f'M-12.6 {y} L5 {y - 1} L6 {y + 4} L-13 {y + 5} Z', q['cl'], bevel=2)
        c.f('M9 10 L15 4 L17 12 Z', q['tr'], bevel=2)
        if near: gem(c, -3.6, -20, 3.8, p['ac'])
    _pair(c, one, p)


BOOTS = {'cloth': cloth, 'boots': boot, 'greaves': greave}


def ring(c, p, b):
    n = LV[b]; M = p['tr'] if n not in (0, 7, 8) else p['met']
    c.e(0, 11, 19.5, 18, M, hole=.66, bevel=4)
    for k in (-1, 1): c.f(f'M{k * 5} -5 Q{k * 17} -9 {k * 16} 4 Q{k * 10} 0 {k * 4} 0 Z', M, bevel=3)
    c.glow(0, -15, 19, p['ac'], .85); A = ramp(p['ac'], hi='#ffffff')
    if n < 2: c.e(0, -13, 10, col=M, bevel=3); c.e(0, -13, 7.4, col=A, bevel=6)
    elif n < 4: c.f('M-12 -22 L-5 -30 L5 -30 L12 -22 L0 -2 Z', A, bevel=4); c.flat('M-5 -30 L5 -30 L7 -22 L-7 -22 Z', mix(p['ac'], '#ffffff', .7)); c.flat('M7 -22 L12 -22 L0 -2 Z', mix(p['ac'], INK, .35))
    elif n < 7: c.f([(math.sin(math.radians(i * 36)) * (15 if i % 2 == 0 else 7), -15 - math.cos(math.radians(i * 36)) * (15 if i % 2 == 0 else 7)) for i in range(10)], A, bevel=5)
    else: c.e(0, -15, 13, col=INK if n == 7 else '#0a0418', bevel=12); c.e(0, -15, 13, col=p['ac'], hole=.74, bevel=2); c.dot(0, -15, '#ffffff', 2.6)
    if n < 7: c.dot(-3, -18, '#ffffff', 1.6)


def jade(c, p, b):
    c.l([(-9, -31), (0, -22), (9, -31)], 3, p['wo']); c.f('M-6 -25 L6 -25 L5 -17 L-5 -17 Z', p['tr'], bevel=3)
    c.glow(0, 0, 22, p['ac'], .5); c.e(0, 0, 18, col=ramp(p['ac'], hi='#ffffff') if b not in ('chungnguyen',) else p['met'], hole=.32, bevel=6)
    for a in range(4):
        with c.push(rot=a * 90 + 45): c.f([(-2.6, -10), (2.6, -10), (1.6, -15), (-1.6, -15)], mix(p['ac'], INK, .45), bevel=2)
    c.f('M-4.6 17 L4.6 17 L4 22 L-4 22 Z', p['tr'], bevel=2); c.f('M-4 22 L4 22 L6 33 L-6 33 Z', p['cl'], bevel=3)


def necklace(c, p, b):
    for i in range(13):
        t = math.radians(-128 + i * 21.33 + 90); r = 2.9 + (1 if i % 3 == 0 else 0); c.e(math.cos(t - math.pi / 2 + math.pi / 2) * 20 * 1, -9 + math.sin(t) * 19, r + .5, col=p['tr'] if i % 3 else p['met'], bevel=3)
    c.glow(0, 17, 17, p['ac'], .8); c.f('M0 4 Q14 12 11 23 Q0 35 -11 23 Q-14 12 0 4 Z', p['tr'], bevel=4); c.f('M0 9 Q9 15 7 22 Q0 29 -7 22 Q-9 15 0 9 Z', ramp(p['ac'], hi='#ffffff'), bevel=5); c.dot(-2.4, 16, '#ffffff', 1.6)


def talisman(c, p, b):
    c.f('M-15 -20 L15 -20 L15 25 L8 30 L0 26 L-8 30 L-15 25 Z', p['cl'], bevel=4); c.f('M-10.5 -15 L10.5 -15 L10.5 20 L-10.5 20 Z', '#fbe6a4' if b not in ('chungnguyen', 'huvo') else p['cl2'], bevel=3)
    c.f('M-19 -27 Q0 -34 19 -27 L18 -18 Q0 -24 -18 -18 Z', p['tr'], bevel=4); c.e(0, -30, 3.4, col=p['tr'], bevel=2)
    c.glow(0, 2, 13, p['ac'], .5); A = p['ac'] if b != 'chungnguyen' else INK
    for d in ('M-1.6 -13 L1.6 -13 L1.6 18 L-1.6 18 Z', 'M-7 -9 L7 -9 L7 -6 L-7 -6 Z', 'M-8 1 L-3 -3 L-1 -1 L-6 4 Z M8 1 L3 -3 L1 -1 L6 4 Z', 'M-6 9 L6 9 L6 12 L-6 12 Z'): c.flat(d, A)


AMULET = {'jade': jade, 'necklace': necklace, 'talisman': talisman}


def _one(job):
    fam, key, b, rot, k, dy = job; p = BANDS[b]; c = Cell(); motif(c, b, p)
    with c.push(0, dy, rot, k): FAM[fam](key)(c, p, b)
    return f"{fam}{'_' if key else ''}{key}_{b}", c.out(p['rim'])


FAM = {'w': lambda k: WEAPONS[k][0], 'a': ARMOR.get, 'h': HELM.get, 'b': BOOTS.get, 'm': AMULET.get, 'ring': lambda k: ring}


def gear_jobs():
    out = []; add = lambda key, fn, b, rot=0, k=1, dy=0: out.append((*(key.split('_') if '_' in key else (key, '')), b, rot, k, dy))
    for b in BANDS:
        for w, (fn, rot, k) in WEAPONS.items(): add(f'w_{w}', fn, b, rot, k * .94)
        for a, fn in ARMOR.items(): add(f'a_{a}', fn, b, 0, .92, -2)
        for h, fn in HELM.items(): add(f'h_{h}', fn, b, 0, .92, 2 if h != 'warhelm' else 4)
        for h, fn in BOOTS.items(): add(f'b_{h}', fn, b, 0, .92, 1)
        add('ring', ring, b, 0, .95)
        for h, fn in AMULET.items(): add(f'm_{h}', fn, b, 0, .9)
    return out
