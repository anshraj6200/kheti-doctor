import numpy as np
from PIL import Image

from augment import augment, composite
from classes import PLANTDOC_MAP, PV_CLASSES, crop_of


CROP_WORDS = {"apple": "Apple", "bell_pepper": "Pepper,_bell", "blueberry": "Blueberry", "cherry": "Cherry_(including_sour)",
              "corn": "Corn_(maize)", "peach": "Peach", "potato": "Potato", "raspberry": "Raspberry", "soyabean": "Soybean",
              "squash": "Squash", "strawberry": "Strawberry", "tomato": "Tomato", "grape": "Grape"}


def test_class_list_and_plantdoc_mapping():
    assert len(PV_CLASSES) == 38 and len(set(PV_CLASSES)) == 38
    assert set(PLANTDOC_MAP.values()) <= set(PV_CLASSES)
    for folder, cls in PLANTDOC_MAP.items():      # a field photo of crop X must map to a class of crop X
        assert CROP_WORDS[folder.split()[0].lower()] == crop_of(cls), folder
        assert (folder.split()[-1].lower() == "leaf" and len(folder.split()) == 2) == cls.endswith("healthy"), folder


def _leaf():
    """Synthetic 'segmented' leaf: green ellipse on black, plus the same on lab grey."""
    yy, xx = np.mgrid[:128, :128]
    inside = ((xx - 64) / 40) ** 2 + ((yy - 64) / 25) ** 2 < 1
    seg = np.zeros((128, 128, 3), "uint8"); seg[inside] = (60, 140, 50)
    color = np.full((128, 128, 3), 128, "uint8"); color[inside] = (60, 140, 50)
    return Image.fromarray(color), Image.fromarray(seg), inside


def test_composite_replaces_the_background_but_keeps_the_leaf():
    color, seg, inside = _leaf()
    rng = np.random.default_rng(0)
    for _ in range(10):                       # composite applies 80% of the time
        out = np.asarray(composite(color, seg, rng)).astype(int)
        if not np.allclose(out[~inside], 128, atol=3):
            break
    assert not np.allclose(out[~inside], 128, atol=3)          # background changed
    assert np.abs(out[inside].mean(0) - (60, 140, 50)).max() < 25   # leaf kept


def test_augment_output_shape_and_variety():
    color, seg, _ = _leaf()
    rng = np.random.default_rng(1)
    a, b = (np.asarray(augment(color, seg, rng, out=96)) for _ in range(2))
    assert a.shape == (96, 96, 3) and not np.array_equal(a, b)
