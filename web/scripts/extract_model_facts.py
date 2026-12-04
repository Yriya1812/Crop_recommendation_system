"""
Regenerates web/lib/data/{model-facts,crop-stats}.json from the project's real
artifacts, so every number on the website can be traced back to them.

Reads
    data/Crop_recommendation.csv
    models/crop_recommendation_model.pkl   (the tuned Random Forest)
    models/label_encoder.pkl

Needs only numpy + joblib. scikit-learn is NOT required: the pickle is opened
with stand-in classes and the forest's trees are walked directly, which gives
the same feature importances and predict_proba as scikit-learn would.
Only run this on model files you trust (it unpickles them).

Usage (from the repository root):
    python web/scripts/extract_model_facts.py . web/lib/data
"""

import csv
import json
import os
import sys

import numpy as np
from joblib.numpy_pickle import NumpyUnpickler

FEATS = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]


# --------------------------------------------------------------------------
# Opening the pickles without scikit-learn
# --------------------------------------------------------------------------
class _Stub:
    def __init__(self, *args, **kwargs):
        self._args = args

    def __setstate__(self, state):
        self.state = state


_stubs = {}


class _Unpickler(NumpyUnpickler):
    def find_class(self, module, name):
        if module.startswith(("sklearn", "xgboost")):
            return _stubs.setdefault(name, type(name, (_Stub,), {}))
        return super().find_class(module, name)


def load(path):
    with open(path, "rb") as f:
        return _Unpickler(path, f, None).load()


# --------------------------------------------------------------------------
# Random Forest maths, straight from the tree arrays
# --------------------------------------------------------------------------
def tree_proba(tree, X):
    nodes, values = tree["nodes"], tree["values"][:, 0, :]
    values = values / values.sum(axis=1, keepdims=True)
    node = np.zeros(len(X), dtype=int)
    while True:
        left, right = nodes["left_child"][node], nodes["right_child"][node]
        leaf = left == -1
        if leaf.all():
            break
        feat, thr = nodes["feature"][node], nodes["threshold"][node]
        go_left = X[np.arange(len(X)), feat] <= thr
        node = np.where(leaf, node, np.where(go_left, left, right))
    return values[node]


def importances(trees):
    total = np.zeros(len(FEATS))
    for t in trees:
        n, per_tree = t["nodes"], np.zeros(len(FEATS))
        w = n["weighted_n_node_samples"]
        for i in range(len(n)):
            l, r = n["left_child"][i], n["right_child"][i]
            if l == -1:
                continue
            per_tree[n["feature"][i]] += (
                w[i] * n["impurity"][i] - w[l] * n["impurity"][l] - w[r] * n["impurity"][r]
            )
        if per_tree.sum() > 0:
            total += per_tree / per_tree.sum()
    total /= len(trees)
    return total / total.sum()


def softmax_t(ll, T):
    p = ll / T
    p = np.exp(p - p.max(1, keepdims=True))
    return p / p.sum(1, keepdims=True)


def main(root, out):
    rows = list(csv.DictReader(open(os.path.join(root, "data", "Crop_recommendation.csv"))))
    X = np.array([[float(r[f]) for f in FEATS] for r in rows])
    model = load(os.path.join(root, "models", "crop_recommendation_model.pkl"))
    enc = load(os.path.join(root, "models", "label_encoder.pkl"))
    classes = [str(c) for c in enc.state["classes_"]]
    idx = {c: i for i, c in enumerate(classes)}
    y = np.array([idx[r["label"]] for r in rows])
    K = len(classes)

    trees = [e.state["tree_"].state for e in model.state["estimators_"]]
    rf_proba = np.mean([tree_proba(t, X) for t in trees], axis=0)
    rf_pred = rf_proba.argmax(1)
    imp = importances(trees)

    # Per-crop statistics (the in-browser demo engine and every range bar use these)
    stats = {}
    for c in classes:
        m = X[y == idx[c]]
        stats[c] = {
            f: {
                "mean": round(float(m[:, j].mean()), 2),
                "std": round(float(m[:, j].std()), 3),
                "p10": round(float(np.percentile(m[:, j], 10)), 1),
                "p90": round(float(np.percentile(m[:, j], 90)), 1),
                "min": round(float(m[:, j].min()), 1),
                "max": round(float(m[:, j].max()), 1),
            }
            for j, f in enumerate(FEATS)
        }
        stats[c]["_count"] = int(len(m))
    glob = {
        f: {"min": round(float(X[:, j].min()), 1), "max": round(float(X[:, j].max()), 1), "mean": round(float(X[:, j].mean()), 2)}
        for j, f in enumerate(FEATS)
    }

    # Demo engine: Gaussian class-conditionals, equal priors
    mu = np.array([X[y == k].mean(0) for k in range(K)])
    sd = np.maximum(np.array([X[y == k].std(0) for k in range(K)]), 1e-3)
    ll = (-0.5 * ((X[:, None, :] - mu[None]) / sd[None]) ** 2 - np.log(sd[None])).sum(2)
    rf_conf = float(rf_proba.max(1).mean())
    lo, hi = 1.0, 60.0
    for _ in range(60):  # temperature T so the engine's mean confidence matches the forest's
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if softmax_t(ll, mid).max(1).mean() > rf_conf else (lo, mid)
    T = round((lo + hi) / 2, 2)

    facts = {
        "classes": classes,
        "features": FEATS,
        "rf": {
            "n_estimators": len(trees),
            "max_depth": model.state["max_depth"],
            "min_samples_split": model.state["min_samples_split"],
            "max_features": model.state["max_features"],
            "criterion": model.state["criterion"],
            "sklearn": str(model.state["_sklearn_version"]),
            "importance": {f: round(float(imp[j]), 4) for j, f in enumerate(FEATS)},
        },
        "dataset": {
            "rows": len(rows),
            "classes": K,
            "per_class_min": min(s["_count"] for s in stats.values()),
            "per_class_max": max(s["_count"] for s in stats.values()),
        },
        "global": glob,
        "corr": [[round(float(v), 3) for v in r] for r in np.corrcoef(X.T)],
        "engine": {
            "T": float(T),
            "accuracy_on_dataset": round(float((ll.argmax(1) == y).mean()), 4),
            "agreement_with_rf": round(float((ll.argmax(1) == rf_pred).mean()), 4),
            "mean_confidence": round(float(softmax_t(ll, T).max(1).mean()), 4),
            "rf_mean_confidence": round(rf_conf, 4),
        },
    }
    os.makedirs(out, exist_ok=True)
    json.dump(facts, open(os.path.join(out, "model-facts.json"), "w"), indent=1)
    json.dump(stats, open(os.path.join(out, "crop-stats.json"), "w"), separators=(",", ":"))
    print(f"Wrote {out}/model-facts.json and crop-stats.json")
    print("engine:", facts["engine"])


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
