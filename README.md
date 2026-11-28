# Kheti Doctor · खेती डॉक्टर

**Photograph a crop leaf, get the likely disease and what to do, in Hindi or English. The neural network runs on the phone itself.**

**Live app:** https://anshraj6200.github.io/kheti-doctor/

![Late blight detected, with heatmap](docs/screenshot.png)

## What it does

- 📷 Take a photo, or choose one, of a leaf from **14 crops** (tomato, potato, maize, grape, apple, capsicum and more): **38 classes**, 26 diseases plus healthy leaves.
- 🧠 A **MobileNetV2** network runs in the browser with **TensorFlow.js** (3.3 MB, ~300 ms per photo). The photo never leaves the phone.
- 🔥 A **heatmap** (class activation map) shows which part of the leaf drove the answer.
- 🗣️ **Hindi and English** guidance: cause, symptoms and practical steps, plus an urgent warning for fast-spreading problems (late blight, leaf curl virus, citrus greening). Medicines and doses are deliberately left to the local **KVK / Kisan Call Centre (1800-180-1551)**.
- 🤔 It says **"Not sure"** instead of guessing when confidence is low, using a threshold tuned on real field photos.

## The real story: lab accuracy is not field accuracy

The standard dataset (PlantVillage) has 54,000 leaf photos taken in a lab on a plain background. Models trained on it score 95%+, but farmers photograph leaves in fields. So every model here is also tested on **223 real field photos from PlantDoc** (after removing 13 test photos that also appear in PlantDoc's training set).

![Experiment](docs/experiment.png)

| Training data | Lab test (5,368) | Field test (223) | Field top-3 | Field: right crop | Calibration error (field) |
|---|---|---|---|---|---|
| lab only | 94.8% | 29.6% | 44.8% | 51.6% | 0.150 |
| lab plus background aug | 94.7% | 27.8% | 49.8% | 52.5% | 0.108 |
| lab aug plus field | 93.3% | 49.8% | 73.1% | 68.2% | 0.063 |
| field only | 18.3% | 53.8% | 78.5% | 72.6% | 0.043 |

What I learned:

1. **Lab-only training collapses in the field**: 95% → 30%.
2. **Synthetic backgrounds aren't enough.** Pasting segmented leaves onto random soil, foliage and sky textures improved top-3 accuracy (45% → 50%) but not top-1.
3. **A little real data goes a long way.** Adding ~2,000 real field photos (weighted 4×) raises field accuracy to **50%**, top-3 to **73%**, and roughly halves the calibration error, while keeping 93% on lab photos.
4. **Field-only is slightly better on field photos but unusable overall:** it only knows 28 classes and fails on clean photos. The combined model ships.
5. **Knowing when not to answer.** When the shipped model is ≥ 70% confident (24% of field photos), it is right **83%** of the time. Below 50% the app says "Not sure" and asks for a better photo.

![Selective accuracy](docs/selective.png)

## How it works

```
photo ─► centre crop 224×224 ─► MobileNetV2 (ImageNet weights, frozen, uint8 in TF.js)
                                   │ 7×7×1280 feature map
                                   ├─► average pool ─► linear softmax head (38 classes, temperature-scaled) ─► diagnosis
                                   └─► Σ_k W[k, class] · map[:, :, k] ─────────────────────────────────────► heatmap (CAM)
```

- **Transfer learning:** the backbone is frozen. Only the 1280→38 linear head is trained (multinomial logistic regression), which trains on a CPU and keeps the class activation map exact and cheap.
- **Field-style augmentation:** PlantVillage's segmented leaves are composited onto procedural backgrounds, then randomly cropped, rotated, re-lit and blurred ([`ml/augment.py`](ml/augment.py)).
- **Domain adaptation:** PlantDoc training photos (85%) plus two augmented copies each. The other 15% is a **field validation set** used to choose the regularisation, fit the temperature and set the "not sure" thresholds. The test set is never touched.
- **Leakage checks:** stratified splits, and PlantDoc test photos duplicated in its train set (MD5 and perceptual hash) are excluded.
- **Browser parity:** the TF.js app gives the same top class as Python on the sample images (confidence within a few points after uint8 quantisation).

## Honest limitations

- **Rice, wheat, brinjal, chilli and many other crops are not covered** (no open dataset of comparable quality), and the app says so.
- About 1 in 2 real field photos is classified correctly. The app is a **first opinion that knows when to say "not sure"**, not a replacement for an agronomist.
- PlantDoc is small (2,342 training photos), so per-class field numbers are noisy.

## Run it

```bash
# web app
cd web && npm install && npm run dev        # http://localhost:5173/kheti-doctor/
npm test                                    # 43 tests: inference maths + Hindi/English guidance for all 38 classes

# retrain (CPU, ~45 min) - needs the datasets in raw/ (see ml/extract.py)
pip install -r ml/requirements.txt          # tensorflowjs with --no-deps
python ml/extract.py && python ml/extract_field.py && python ml/train_head.py && python ml/export.py
cd ml && pytest -q                          # augmentation and label-mapping tests
```

## Project structure

```
ml/augment.py        field-style augmentation (background compositing, light, blur, framing)
ml/extract.py        splits + MobileNetV2 feature extraction (lab, augmented, PlantDoc test)
ml/extract_field.py  PlantDoc train features + duplicate detection
ml/train_head.py     4-way experiment, temperature scaling, thresholds, export of head weights
ml/export.py         backbone -> TensorFlow.js graph model (uint8)
web/src/logic.ts     pooling, softmax head, class activation map, verdict (pure, tested)
web/src/knowledge.ts bilingual guidance for 38 classes
web/src/main.ts      camera / gallery UI, heatmap overlay, language switch
```

## Credits

- [PlantVillage](https://github.com/spMohanty/PlantVillage-Dataset), Hughes & Salathé (CC BY-SA 3.0)
- [PlantDoc](https://github.com/pratikkayal/PlantDoc-Dataset), Singh et al. 2020 (CC BY 4.0)
- MobileNetV2 ImageNet weights (Apache 2.0)
- Kisan Call Centre helpline from the Ministry of Agriculture & Farmers Welfare

Code: MIT License · Built by [Ansh Raj](https://anshraj6200.github.io)
