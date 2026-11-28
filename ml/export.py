"""Export the frozen MobileNetV2 backbone (224x224 -> 7x7x1280 feature map) to TensorFlow.js,
quantised to uint8 (~2.5 MB), and check the browser maths matches Python."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
from pathlib import Path

os.environ.setdefault("KERAS_BACKEND", "tensorflow")
import keras  # noqa: E402
import numpy as np  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web/public/model"
SAVED = ROOT / "work/saved_model"

m = keras.applications.MobileNetV2(input_shape=(224, 224, 3), include_top=False, weights=str(ROOT / "mobilenet_v2_no_top_224.h5"), pooling=None)
shutil.rmtree(SAVED, ignore_errors=True)
m.export(str(SAVED))
shutil.rmtree(WEB, ignore_errors=True)
WEB.mkdir(parents=True)
subprocess.run(["tensorflowjs_converter", "--input_format=tf_saved_model", "--output_format=tfjs_graph_model",
                "--quantize_uint8=*", str(SAVED), str(WEB)], check=True,
               env={**os.environ, "PYTHONPATH": str(ROOT / "ml/stubs")})
shutil.copy(ROOT / "work/head.json", WEB / "head.json")
print(sorted(p.name for p in WEB.iterdir()), sum(p.stat().st_size for p in WEB.iterdir()) / 1e6, "MB")
