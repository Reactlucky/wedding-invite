"""
Cut the kids out of their photos for the train windows.

Reads public/kids/raw/<name>.jpg, removes the background, crops to the head and
shoulders and writes public/kids/<name>.png (transparent, 480 px tall).

  python3 -m venv ~/.cache/kids-cutout-venv
  ~/.cache/kids-cutout-venv/bin/pip install "rembg[cpu]" pillow
  ~/.cache/kids-cutout-venv/bin/python scripts/cutout-kids.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps
from rembg import new_session, remove
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "public" / "kids" / "raw"
OUT = ROOT / "public" / "kids"
HEIGHT = 480

# Crop box as fractions of the photo (left, top, right, bottom); keeps out other people's hands and labels.
KIDS = {
    "kid-1": {"box": (0.15, 0.19, 0.76, 0.52)},
    "kid-2": {"box": (0.15, 0.04, 0.79, 0.76)},
    # "erase": bright water between the railings that the matting keeps beside his neck
    "kid-3": {"box": (0.32, 0.27, 0.96, 0.56), "flip": True, "erase": [(0.30, 0.405, 0.566, 0.443)]},
    "kid-4": {"box": (0.30, 0.18, 0.99, 0.75)},
    "kid-5": {"box": (0.07, 0.05, 0.84, 0.56)},
}


def keep_largest_shape(img: Image.Image) -> Image.Image:
    """Drop stray background bits the matting left behind, keeping only the child."""
    alpha = np.array(img.getchannel("A"))
    labels, count = ndimage.label(alpha > 24, structure=np.ones((3, 3)))
    if count <= 1:
        return img
    sizes = ndimage.sum(np.ones_like(labels), labels, range(1, count + 1))
    child = 1 + int(np.argmax(sizes))
    keep = ndimage.binary_dilation(labels == child, iterations=2).astype(np.float32)
    out = np.array(img)
    out[..., 3] = (alpha * keep).astype(np.uint8)
    return Image.fromarray(out)


def main() -> None:
    session = new_session("isnet-general-use")
    for name, opts in KIDS.items():
        src = next(RAW.glob(f"{name}.*"))
        photo = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        cut = remove(photo, session=session, post_process_mask=True)
        w, h = cut.size
        alpha = cut.getchannel("A").filter(ImageFilter.MinFilter(3))
        for el, et, er, eb in opts.get("erase", []):
            alpha.paste(0, (round(el * w), round(et * h), round(er * w), round(eb * h)))
        cut.putalpha(alpha)
        l, t, r, b = opts["box"]
        cut = cut.crop((round(l * w), round(t * h), round(r * w), round(b * h)))
        cut = keep_largest_shape(cut)
        bbox = cut.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
        if bbox:
            cut = cut.crop(bbox)
        if opts.get("flip"):
            cut = ImageOps.mirror(cut)
        cut = cut.resize((round(cut.width * HEIGHT / cut.height), HEIGHT), Image.LANCZOS)
        dest = OUT / f"{name}.png"
        cut.save(dest, optimize=True)
        print(f"{dest.relative_to(ROOT)} {cut.width}x{cut.height}")


if __name__ == "__main__":
    main()
