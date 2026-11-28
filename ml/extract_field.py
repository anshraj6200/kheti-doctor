"""Features for PlantDoc *train* (real field photos) for domain adaptation, plus a
duplicate check so no test photo (or near-copy of it) is used for training."""
from __future__ import annotations

import hashlib
import os
from pathlib import Path

os.environ.setdefault("KERAS_BACKEND", "tensorflow")
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3")

import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

from augment import augment  # noqa: E402
from classes import PLANTDOC_MAP, PV_CLASSES  # noqa: E402
from extract import ROOT, backbone, featurize, load  # noqa: E402

PD = ROOT / "raw/plantdoc"
IMG = (".jpg", ".jpeg", ".png")


def ahash(path) -> bytes:
    a = np.asarray(Image.open(path).convert("L").resize((16, 16)))
    return (a > a.mean()).tobytes()


def md5(path) -> str:
    return hashlib.md5(Path(path).read_bytes()).hexdigest()


def main():
    log = lambda m: print(m, flush=True)  # noqa: E731
    test_files = [str(f) for folder in PLANTDOC_MAP for f in sorted((PD / "test" / folder).glob("*")) if (PD / "test" / folder).exists() and f.suffix.lower() in IMG]
    files, labels = [], []
    for folder, cls in PLANTDOC_MAP.items():
        for f in sorted((PD / "train" / folder).glob("*")):
            if f.suffix.lower() in IMG:
                try:
                    Image.open(f).verify()
                except Exception:
                    continue
                files.append(f)
                labels.append(PV_CLASSES.index(cls))
    train_keys = {md5(f) for f in files} | {ahash(f) for f in files}
    test_dup = np.array([md5(f) in train_keys or ahash(f) in train_keys for f in test_files])
    log(f"PlantDoc train usable: {len(files)}; test photos duplicated in train: {test_dup.sum()} (excluded from evaluation)")

    # 85% to train the head, 15% field validation (temperature + 'not sure' threshold)
    rng = np.random.default_rng(3)
    idx = rng.permutation(len(files))
    cut = int(0.85 * len(files))
    tr, va = idx[:cut], idx[cut:]
    model = backbone()
    out = {"field_val": featurize(model, (load(files[i]) for i in va), log, "field_val"), "field_val_y": np.array(labels)[va]}
    feats, ys = [featurize(model, (load(files[i]) for i in tr), log, "field_train")], [np.array(labels)[tr]]
    aug_rng = np.random.default_rng(11)
    for k in range(2):   # two augmented copies of each field photo
        feats.append(featurize(model, (augment(Image.open(files[i]).convert("RGB"), None, aug_rng) for i in tr), log, f"field_aug{k}"))
        ys.append(np.array(labels)[tr])
    out["field_train"], out["field_train_y"] = np.concatenate(feats), np.concatenate(ys)
    out["plantdoc_test_dup"] = test_dup
    np.savez_compressed(ROOT / "work/field.npz", **out)
    log(f"saved work/field.npz: field_train={out['field_train'].shape}, field_val={out['field_val'].shape}")


if __name__ == "__main__":
    main()
