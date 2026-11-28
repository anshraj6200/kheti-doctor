"""Split the data and extract MobileNetV2 features (frozen backbone, 224x224).

Outputs work/features.npz with:
  train_orig, train_aug (field-style augmented copy), val, test (PlantVillage), plantdoc (field photos)
"""
from __future__ import annotations

import os
import sys
import time
from pathlib import Path

os.environ.setdefault("KERAS_BACKEND", "tensorflow")
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3")

import keras  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

from classes import PLANTDOC_MAP, PV_CLASSES  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
PV = ROOT / "raw/pv/raw"
PD = ROOT / "raw/plantdoc/test"
WEIGHTS = ROOT / "mobilenet_v2_no_top_224.h5"
CAP = 1200          # max images per class (keeps big classes from dominating and fits CPU time)
SIZE = 224


def backbone():
    return keras.applications.MobileNetV2(input_shape=(SIZE, SIZE, 3), include_top=False, weights=str(WEIGHTS), pooling="avg")


def load(path, size=SIZE):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))   # centre square, like the app
    return im.resize((size, size), Image.BILINEAR)


def featurize(model, images, log, tag):
    out, batch = [], []
    t0 = time.time()
    for i, im in enumerate(images):
        batch.append(np.asarray(im, dtype="float32"))
        if len(batch) == 64:
            out.append(model.predict(keras.applications.mobilenet_v2.preprocess_input(np.stack(batch)), verbose=0))
            batch = []
        if i and i % 2000 == 0:
            log(f"{tag}: {i} images ({i / (time.time() - t0):.0f}/s)")
    if batch:
        out.append(model.predict(keras.applications.mobilenet_v2.preprocess_input(np.stack(batch)), verbose=0))
    return np.concatenate(out).astype("float16")


def main():
    rng = np.random.default_rng(42)
    log = lambda m: print(f"[{time.strftime('%H:%M:%S')}] {m}", flush=True)  # noqa: E731
    files, labels = [], []
    for ci, c in enumerate(PV_CLASSES):
        fs = sorted((PV / "color" / c).iterdir())
        rng.shuffle(fs)
        fs = fs[:CAP]
        files += fs
        labels += [ci] * len(fs)
    files, labels = np.array(files), np.array(labels)
    # stratified 70 / 15 / 15 split
    split = np.empty(len(files), dtype="<U5")
    for ci in range(len(PV_CLASSES)):
        idx = np.where(labels == ci)[0]
        rng.shuffle(idx)
        n = len(idx)
        split[idx[: int(0.7 * n)]] = "train"
        split[idx[int(0.7 * n): int(0.85 * n)]] = "val"
        split[idx[int(0.85 * n):]] = "test"
    log(f"{len(files)} images: " + ", ".join(f"{s}={int((split == s).sum())}" for s in ("train", "val", "test")))

    seg_dir = PV / "segmented"
    def segmented_for(p: Path):
        uid = p.name.split("___")[0]
        cands = list((seg_dir / p.parent.name).glob(uid + "*"))
        return Image.open(cands[0]) if cands else None

    model = backbone()
    feats = {}
    for s in ("val", "test", "train"):
        sel = files[split == s]
        feats[s] = featurize(model, (load(f) for f in sel), log, s)
        feats[f"{s}_y"] = labels[split == s]
        log(f"{s} done: {feats[s].shape}")
    tr = files[split == "train"]
    aug_rng = np.random.default_rng(7)
    feats["train_aug"] = featurize(model, (augment_one(f, segmented_for, aug_rng) for f in tr), log, "train_aug")
    feats["train_aug_y"] = labels[split == "train"]
    log("train_aug done")

    pd_files, pd_labels = [], []
    for folder, c in PLANTDOC_MAP.items():
        for f in sorted((PD / folder).glob("*")):
            if f.suffix.lower() in (".jpg", ".jpeg", ".png"):
                pd_files.append(f)
                pd_labels.append(PV_CLASSES.index(c))
    feats["plantdoc"] = featurize(model, (load(f) for f in pd_files), log, "plantdoc")
    feats["plantdoc_y"] = np.array(pd_labels)
    np.savez_compressed(ROOT / "work/features.npz", **feats, test_files=np.array([str(f) for f in files[split == "test"]]),
                        plantdoc_files=np.array([str(f) for f in pd_files]))
    log("saved work/features.npz")


def augment_one(path, segmented_for, rng):
    from augment import augment
    color = Image.open(path).convert("RGB")
    return augment(color, segmented_for(Path(path)), rng, SIZE)


if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).parent))
    main()
