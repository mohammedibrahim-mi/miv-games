#!/usr/bin/env python3
"""Make the dithered category tiles in covers/cat/.

Each genre's tile is built from the most detailed of its six most popular covers (the top part,
without the corner badge and baked-in title), reduced to luminance and dithered with an 8x8
Bayer matrix into a four-colour palette, darkening toward the bottom so the
label stays readable. Output is a small palette PNG with visible square dots.

Usage:  python3 tools/make_cat_art.py      (needs Pillow)
"""
import json, os, re
from PIL import Image, ImageOps, ImageFilter, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)

# dark -> light
PAL = {
    'coral':  ['#1a1226', '#5b2840', '#c55c4d', '#f59a74'],
    'lime':   ['#121d16', '#2c5230', '#88ad50', '#d8ea86'],
    'peri':   ['#13153a', '#2b3078', '#6a6ed6', '#aeacf7'],
    'peach':  ['#25131d', '#6b3639', '#c88468', '#f5c497'],
    'teal':   ['#0e1c29', '#1b4656', '#3d97a0', '#8ae2dc'],
    'rose':   ['#211020', '#57203e', '#b0466b', '#ee8fa8'],
    'olive':  ['#1b1a12', '#4c4828', '#a3974a', '#e6d57c'],
    'blue':   ['#101839', '#243878', '#5074c6', '#a0bbf5'],
    'indigo': ['#0e1030', '#20245e', '#464ca9', '#8a8fe6'],
    'green':  ['#0f1d18', '#284a38', '#6b9759', '#bbdb8c'],
}
CAT_PAL = {
    'Cricket': 'lime', 'Puzzle': 'peri', 'Board': 'peach', 'Racing': 'blue', 'Driving': 'teal',
    'Arcade': 'indigo', 'Action & Shooting': 'coral', 'Open World': 'rose', 'Casino': 'olive', 'Skill': 'rose', 'Adventure': 'green', 'Casual': 'coral',
    'Physics': 'teal', 'Sports': 'peach', 'Strategy': 'olive', '2 Player': 'rose',
}
# a specific cover reads better than the most popular one for a few genres
PICK = {'Cricket': 'super-over', 'Action & Shooting': 'apex-strike', 'Casino': 'royal-casino', 'Open World': 'palm-vice'}

BAYER = [[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38],
         [60, 28, 52, 20, 62, 30, 54, 22], [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25],
         [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]]
W, H, DOT = 160, 90, 3


def slug(c):
    return re.sub(r'[^a-z0-9]+', '-', c.lower()).strip('-')


def hexrgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def band(src):
    """Top band of a cover, below the corner badge and above the baked-in title, as luminance."""
    im = Image.open(src).convert('L')
    w, h = im.size
    x0, x1 = int(w * .04), int(w * .9)
    y0 = int(h * .1)
    return im.crop((x0, y0, x1, y0 + int((x1 - x0) * H / W))).resize((W, H), Image.LANCZOS)


def detail(src):
    g = band(src)
    return ImageStat.Stat(g.filter(ImageFilter.FIND_EDGES)).mean[0] + .25 * ImageStat.Stat(g).stddev[0]


def tile(src, pal):
    g = ImageOps.equalize(band(src)).filter(ImageFilter.SMOOTH)
    g = Image.blend(g, ImageOps.autocontrast(band(src), cutoff=2), .45)
    px = g.load()
    out = Image.new('P', (W, H))
    flat = []
    for c in pal:
        flat += hexrgb(c)
    out.putpalette(flat + [0] * (768 - len(flat)))
    op = out.load()
    n = len(pal) - 1
    for y in range(H):
        fade = 1 - .62 * (y / (H - 1)) ** 1.7     # darker toward the label
        for x in range(W):
            v = (px[x, y] / 255) ** .9 * fade * n
            base = int(v)
            lvl = base + (1 if v - base > (BAYER[y % 8][x % 8] + .5) / 64 else 0)
            op[x, y] = min(n, lvl)
    return out.resize((W * DOT, H * DOT), Image.NEAREST)


def main():
    lines = [l for l in open(P('data', 'games.txt'), encoding='utf-8').read().splitlines() if l.strip() and not l.startswith('#')]
    games = [l.split('|') for l in lines]
    pop = json.load(open(P('data', 'popularity.json')))
    rank = {g: i for i, g in enumerate(pop)}
    os.makedirs(P('covers', 'cat'), exist_ok=True)
    for cat, pk in CAT_PAL.items():
        ids = sorted([g[0] for g in games if g[2] == cat], key=lambda i: rank.get(i, 999))
        if not ids:
            continue
        gid = PICK.get(cat) or max(ids[:6], key=lambda i: detail(P('covers', i + '.jpg')))
        tile(P('covers', gid + '.jpg'), PAL[pk]).save(P('covers', 'cat', slug(cat) + '.png'), optimize=True)
        print('%-10s %-8s %s' % (cat, pk, gid))


if __name__ == '__main__':
    main()
