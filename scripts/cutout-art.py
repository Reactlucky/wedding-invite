"""Cut generated artwork off its white background into transparent WebP.

The background is flood-filled from the image edges, so white areas inside the
figure (an ivory sherwani, a candle) stay opaque.

    python3 scripts/cutout-art.py in.jpg out.webp [max_height]
"""

import sys
from collections import deque

from PIL import Image, ImageFilter

THRESHOLD = 232  # every channel at least this bright counts as background
SPREAD = 18  # max channel difference, so pale pinks are not treated as white


def is_bg(px):
    r, g, b = px[:3]
    return min(r, g, b) >= THRESHOLD and max(r, g, b) - min(r, g, b) <= SPREAD


def main(src, dst, max_h=None):
    im = Image.open(src).convert("RGB")
    if max_h and im.height > max_h:
        im = im.resize((round(im.width * max_h / im.height), max_h), Image.LANCZOS)
    w, h = im.size
    px = im.load()
    mask = Image.new("L", (w, h), 255)
    m = mask.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        if not is_bg(px[x, y]):
            continue
        m[x, y] = 0
        if x > 0:
            q.append((x - 1, y))
        if x < w - 1:
            q.append((x + 1, y))
        if y > 0:
            q.append((x, y - 1))
        if y < h - 1:
            q.append((x, y + 1))
    # soften the cut so painted edges don't look stencilled
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    out = im.convert("RGBA")
    out.putalpha(mask)
    out = out.crop(out.getbbox())
    out.save(dst, "WEBP", quality=88, method=6)
    print(f"{dst}: {out.width}x{out.height}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else None)
