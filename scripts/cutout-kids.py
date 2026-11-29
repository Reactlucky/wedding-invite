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
    "kid-3": {"box": (0.08, 0.17, 0.93, 0.60)},
    "kid-4": {"box": (0.30, 0.18, 0.99, 0.75)},
    "kid-5": {"box": (0.07, 0.05, 0.84, 0.56)},
    "kid-6": {"box": (0.06, 0.30, 0.78, 0.795)},
    # "sky": grey sky caught in the top of his hair
    "kid-7": {"box": (0.12, 0.19, 0.90, 0.72), "sky": 0.3},
    # "erase": people in the park behind him
    "kid-8": {"box": (0.0, 0.07, 1.0, 0.85), "erase": [(0.62, 0.0, 1.0, 0.47), (0.0, 0.0, 0.243, 0.52)]},
    "kid-9": {"box": (0.05, 0.0, 0.92, 1.0)},
    # sofa below her sleeve; "erase_dark": the chair back behind her shoulder, keeping her pink shirt
    "kid-10": {"box": (0.0, 0.32, 0.90, 0.89), "erase": [(0.0, 0.69, 0.13, 0.9)], "erase_dark": [(0.76, 0.60, 0.92, 0.71)]},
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


def fill_holes(img: Image.Image) -> Image.Image:
    """Close gaps inside the child, e.g. where bright lights confused the matting."""
    alpha = np.array(img.getchannel("A"))
    solid = alpha > 24
    holes = ndimage.binary_fill_holes(solid) & ~solid
    if not holes.any():
        return img
    out = np.array(img)
    # paint each hole pixel with the nearest solid pixel's colour (transparent pixels are black)
    _, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
    out[holes, :3] = out[iy[holes], ix[holes], :3]
    out[..., 3] = np.where(holes, 255, alpha).astype(np.uint8)
    return Image.fromarray(out)


def drop_sky(img: Image.Image, top: float) -> Image.Image:
    """Remove pale, grey sky pixels left in the top `top` fraction (around the hair)."""
    px = np.array(img).astype(np.int16)
    rgb = px[..., :3]
    pale = (rgb.min(axis=2) > 140) & (rgb.max(axis=2) - rgb.min(axis=2) < 40)
    pale[round(top * px.shape[0]) :, :] = False
    pale = ndimage.binary_dilation(pale, iterations=1)
    px[..., 3] = np.where(pale, 0, px[..., 3])
    return Image.fromarray(px.astype(np.uint8))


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
        if opts.get("erase_dark"):
            a = np.array(alpha)
            dark = np.array(photo).max(axis=2) < 90
            for el, et, er, eb in opts["erase_dark"]:
                box = np.s_[round(et * h) : round(eb * h), round(el * w) : round(er * w)]
                a[box] = np.where(dark[box], 0, a[box])
            alpha = Image.fromarray(a)
        cut.putalpha(alpha)
        l, t, r, b = opts["box"]
        cut = cut.crop((round(l * w), round(t * h), round(r * w), round(b * h)))
        if opts.get("sky"):
            cut = drop_sky(cut, opts["sky"])
        cut = keep_largest_shape(cut)
        cut = fill_holes(cut)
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
