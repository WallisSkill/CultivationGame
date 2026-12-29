"""view.py <out.png> <columns> <prefix...>: contact sheet at 2x on a dark slot, on the gold disc at 42 px and at 22 px"""
import sys
from PIL import Image, ImageDraw
def disc(im, d):
    bg = Image.new('RGBA', (d, d)); dr = ImageDraw.Draw(bg); dr.ellipse((0, 0, d - 1, d - 1), fill='#e2c28a', outline='#3b2513', width=max(1, d // 20)); bg.alpha_composite(im.resize((d, d), Image.LANCZOS)); return bg
def sheet(cells, cols, out, z=2):
    W, H = 64 * z + 4, 64 * z + 48; n = len(cells); im = Image.new('RGBA', (cols * W, -(-n // cols) * H), '#2a1a12'); d = ImageDraw.Draw(im)
    for i, (k, c) in enumerate(cells.items()):
        x, y = i % cols * W, i // cols * H; im.alpha_composite(c.resize((64 * z, 64 * z), 0), (x + 2, y + 2)); im.alpha_composite(disc(c, 42), (x + 6, y + 64 * z + 2)); im.alpha_composite(disc(c, 22), (x + 56, y + 64 * z + 12)); im.alpha_composite(c.resize((28, 28), Image.LANCZOS), (x + 88, y + 64 * z + 10))
    im.convert('RGB').save(out)
