"""Train the classifier head, calibrate it, evaluate it, and run the augmentation experiment.

Head = one linear (softmax) layer on MobileNetV2's pooled features. Because it is
linear, the class activation map (which part of the leaf drove the prediction) is
exact and cheap in the browser: CAM_c = sum_k W[k, c] * feature_map[:, :, k].
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from scipy.optimize import minimize_scalar
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score

from classes import PV_CLASSES, crop_of

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "work"
d = np.load(OUT / "features.npz")
f32 = lambda k: d[k].astype("float32")  # noqa: E731

mu = f32("train").mean(0)
sd = f32("train").std(0) + 1e-6
Z = lambda X: (X - mu) / sd  # noqa: E731


def fit(X, y, C):
    return LogisticRegression(C=C, max_iter=3000, n_jobs=2).fit(Z(X), y)


def softmax(z):
    z = z - z.max(1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(1, keepdims=True)


def logits_full(m, X):
    """Logits for all 38 classes, even if a model never saw some of them (those get -1e9)."""
    out = np.full((len(X), len(PV_CLASSES)), -1e9)
    out[:, m.classes_] = m.decision_function(Z(X))
    return out


def temperature(m, X, y):
    logits = logits_full(m, X)
    nll = lambda T: -np.log(softmax(logits / T)[np.arange(len(y)), y] + 1e-12).mean()  # noqa: E731
    return float(minimize_scalar(nll, bounds=(0.3, 10), method="bounded").x)


def ece(p, y, bins=10):
    conf, pred = p.max(1), p.argmax(1)
    edges = np.linspace(0, 1, bins + 1)
    return float(sum(abs((pred[m] == y[m]).mean() - conf[m].mean()) * m.mean()
                     for lo, hi in zip(edges[:-1], edges[1:]) if (m := (conf > lo) & (conf <= hi)).any()))


def evaluate(m, T, X, y):
    p = softmax(logits_full(m, X) / T)
    top3 = np.argsort(-p, 1)[:, :3]
    pred = p.argmax(1)
    crops = np.array([crop_of(c) for c in PV_CLASSES])
    return p, {
        "accuracy": float(accuracy_score(y, pred)), "macro_f1": float(f1_score(y, pred, average="macro")),
        "top3_accuracy": float((top3 == y[:, None]).any(1).mean()),
        "crop_accuracy": float((crops[pred] == crops[y]).mean()), "ece": ece(p, y), "n": int(len(y)),
    }


def selective(p, y, thresholds=(0.0, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9)):
    conf, pred = p.max(1), p.argmax(1)
    return [{"threshold": t, "coverage": float((conf >= t).mean()),
             "accuracy": float((pred[conf >= t] == y[conf >= t]).mean()) if (conf >= t).any() else None} for t in thresholds]


fd = np.load(OUT / "field.npz")
keep = ~fd["plantdoc_test_dup"]                       # drop test photos that also appear in PlantDoc train
assert len(keep) == len(d["plantdoc_y"])
Xpd, ypd = f32("plantdoc")[keep], d["plantdoc_y"][keep]
Xfv, yfv = fd["field_val"].astype("float32"), fd["field_val_y"]
Xft, yft = fd["field_train"].astype("float32"), fd["field_train_y"]
Xlab, ylab = f32("train"), d["train_y"]
Xaug, yaug = np.vstack([f32("train"), f32("train_aug")]), np.concatenate([d["train_y"], d["train_aug_y"]])
FIELD_WEIGHT = 4.0


def fit_w(X, y, C, w=None):
    return LogisticRegression(C=C, max_iter=3000, n_jobs=2).fit(Z(X), y, sample_weight=w)


EXPERIMENTS = {
    "1_lab_only": (Xlab, ylab, None),
    "2_lab_plus_background_aug": (Xaug, yaug, None),
    "3_lab_aug_plus_field": (np.vstack([Xaug, Xft]), np.concatenate([yaug, yft]),
                             np.concatenate([np.ones(len(yaug)), np.full(len(yft), FIELD_WEIGHT)])),
    "4_field_only": (Xft, yft, None),
}

results = {"notes": {"plantdoc_test_used": int(keep.sum()), "plantdoc_test_duplicates_removed": int((~keep).sum()),
                     "field_weight": FIELD_WEIGHT, "calibration_and_thresholds": "PlantDoc field validation split (never the test set)"}}
models = {}
for name, (X, y, w) in EXPERIMENTS.items():
    # choose C on field validation (what we care about), temperature on field validation too
    # (the slow combined model reuses C=0.05, which won the same field-validation search in an earlier run)
    grid = (0.05,) if name == "3_lab_aug_plus_field" else (0.01, 0.05, 0.2)
    scored = [(C, accuracy_score(yfv, fit_w(X, y, C, w).predict(Z(Xfv)))) for C in grid]
    C = max(scored, key=lambda t: t[1])[0]
    m = fit_w(X, y, C, w)
    T = temperature(m, Xfv, yfv)
    _, test = evaluate(m, T, f32("test"), d["test_y"])
    pd_p, field = evaluate(m, T, Xpd, ypd)
    fv_p, _ = evaluate(m, T, Xfv, yfv)
    results[name] = {"C": C, "temperature": T, "plantvillage_test": test, "plantdoc_field_test": field,
                     "plantdoc_selective": selective(pd_p, ypd), "field_val_selective": selective(fv_p, yfv)}
    models[name] = (m, T, pd_p)
    print(f"{name:28s} lab acc {test['accuracy']:.3f} | field acc {field['accuracy']:.3f} top3 {field['top3_accuracy']:.3f} crop {field['crop_accuracy']:.3f} ECE {field['ece']:.3f} | C={C} T={T:.2f}")

DEPLOY = "3_lab_aug_plus_field"
deployed, deployed_T, pd_probs = models[DEPLOY]

# 'not sure' threshold: lowest confidence at which field-validation accuracy reaches 75%
fv = results[DEPLOY]["field_val_selective"]
unsure = next((r["threshold"] for r in fv if r["accuracy"] is not None and r["accuracy"] >= 0.75), 0.6)
confident = next((r["threshold"] for r in fv if r["accuracy"] is not None and r["accuracy"] >= 0.9 and r["threshold"] > unsure), max(unsure + 0.2, 0.8))
results["deployed"] = {"model": DEPLOY, "unsure_below": unsure, "confident_from": confident}
print("thresholds", results["deployed"])

# per-class report + confusion on the PlantVillage test set for the deployed model
pt = deployed.predict(Z(f32("test")))
results["per_class"] = classification_report(d["test_y"], pt, target_names=PV_CLASSES, output_dict=True, zero_division=0)
results["confusion_plantdoc"] = confusion_matrix(ypd, pd_probs.argmax(1), labels=range(len(PV_CLASSES))).tolist()
(OUT / "results.json").write_text(json.dumps(results, indent=1))

# Fold the standardisation into the weights: logits = x @ W + b on raw pooled features.
W = (deployed.coef_ / sd).T                      # (1280, n_classes)
b = deployed.intercept_ - (deployed.coef_ * (mu / sd)).sum(1)
(OUT / "head.json").write_text(json.dumps({"classes": PV_CLASSES, "temperature": round(deployed_T, 4), "thresholds": {"unsure_below": unsure, "confident_from": confident},
                                           "W": np.round(W, 5).tolist(), "b": np.round(b, 5).tolist()}, separators=(",", ":")))
lab, fld = results[DEPLOY]["plantvillage_test"], results[DEPLOY]["plantdoc_field_test"]
sel = next(r for r in results[DEPLOY]["plantdoc_selective"] if r["threshold"] == unsure)
(OUT / "metrics.json").write_text(json.dumps({"lab": round(lab["accuracy"], 3), "field": round(fld["accuracy"], 3), "field_top3": round(fld["top3_accuracy"], 3),
    "field_crop": round(fld["crop_accuracy"], 3), "field_confident_accuracy": round(sel["accuracy"], 3), "field_confident_coverage": round(sel["coverage"], 3)}))
print("saved head.json, results.json, metrics.json")
