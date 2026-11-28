"""Field-style augmentation.

PlantVillage photos show one leaf on a plain grey lab background. Field photos have
soil, other leaves, sky, shadows and blur. Using the segmented (cut-out) version of
each leaf, we paste it on a random synthetic background, then vary framing, light
and focus, so the model can't rely on the lab background.
"""
from __future__ import annotations

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter


def _noise_texture(rng, size: int) -> np.ndarray:
    """Random multi-scale noise in soil / foliage / sky / concrete colours."""
    palettes = [((70, 50, 35), (140, 105, 70)), ((25, 60, 20), (95, 140, 60)), ((120, 160, 210), (220, 230, 245)),
                ((90, 90, 90), (180, 175, 165)), ((150, 120, 80), (210, 190, 150))]
    lo, hi = np.array(palettes[rng.integers(len(palettes))], dtype=float)
    acc = np.zeros((size, size))
    for octave in (4, 8, 16, 32):
        small = rng.random((octave, octave))
        acc += np.asarray(Image.fromarray((small * 255).astype("uint8")).resize((size, size), Image.BICUBIC), dtype=float) / 255 / octave
    acc = (acc - acc.min()) / (np.ptp(acc) + 1e-6)
    img = lo + acc[..., None] * (hi - lo)
    return np.clip(img + rng.normal(0, 8, img.shape), 0, 255)


def composite(color: Image.Image, segmented: Image.Image | None, rng) -> Image.Image:
    size = color.size[0]
    if segmented is not None and rng.random() < 0.8:
        seg = np.asarray(segmented.convert("RGB").resize(color.size), dtype=float)
        mask = (seg.max(axis=2) > 18).astype(float)
        mask = np.asarray(Image.fromarray((mask * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.5)), dtype=float)[..., None] / 255
        bg = _noise_texture(rng, size)
        img = np.asarray(color, dtype=float) * mask + bg * (1 - mask)
        color = Image.fromarray(img.astype("uint8"))
    return color


def augment(color: Image.Image, segmented: Image.Image | None, rng, out: int = 224) -> Image.Image:
    im = composite(color.convert("RGB"), segmented, rng)
    # framing: random zoom/crop and rotation
    w = im.size[0]
    scale = rng.uniform(0.65, 1.0)
    cw = int(w * scale)
    x, y = rng.integers(0, w - cw + 1, size=2)
    im = im.crop((x, y, x + cw, y + cw)).rotate(float(rng.uniform(-30, 30)), resample=Image.BILINEAR, fillcolor=tuple(int(v) for v in rng.integers(40, 200, 3)))
    if rng.random() < 0.5:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    # light and colour
    im = ImageEnhance.Brightness(im).enhance(rng.uniform(0.6, 1.35))
    im = ImageEnhance.Contrast(im).enhance(rng.uniform(0.7, 1.3))
    im = ImageEnhance.Color(im).enhance(rng.uniform(0.7, 1.3))
    # focus
    if rng.random() < 0.35:
        im = im.filter(ImageFilter.GaussianBlur(rng.uniform(0.5, 1.8)))
    return im.resize((out, out), Image.BILINEAR)
