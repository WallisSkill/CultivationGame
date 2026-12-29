"""python scripts/items/build.py : draws every item picture into assets/items/items.webp and writes the key list into js/base/itemicons.js"""
import json, os, re, sys
from multiprocessing import Pool
from PIL import Image
import gear, misc
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); COLS = 20


def main():
    with Pool(4) as p: cells = dict(p.map(gear._one, gear.gear_jobs(), 8))
    cells.update(misc.misc_cells()); keys = list(cells); rows = -(-len(keys) // COLS)
    im = Image.new('RGBA', (COLS * 64, rows * 64))
    for i, k in enumerate(keys): im.paste(cells[k], (i % COLS * 64, i // COLS * 64))
    a = im.getchannel('A'); q = im.convert('RGB').quantize(255, Image.Quantize.MEDIANCUT, dither=0).convert('RGB') if '--fullcolor' not in sys.argv else im.convert('RGB')
    q.putalpha(a); out = os.path.join(ROOT, 'assets', 'items', 'items.webp'); q.save(out, lossless=True, quality=100, method=4)
    js = os.path.join(ROOT, 'js', 'base', 'itemicons.js'); b = open(js, 'rb').read(); nl = b'\r\n' if b'\r\n' in b else b'\n'
    s = re.sub(rb"/\*KEYS\*/'[^']*'", lambda m: b"/*KEYS*/'" + ' '.join(keys).encode() + b"'", b); open(js, 'wb').write(s)
    print(len(keys), 'pictures', im.size, os.path.getsize(out) // 1024, 'KB', 'keys in js:', b'/*KEYS*/' in b, nl == b'\r\n' and 'CRLF' or 'LF')


if __name__ == '__main__': main()
