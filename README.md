# Field-Ready: lab-to-field plant disease recognition

How much accuracy does a small model trained on clean lab leaf photos (PlantVillage) lose on real field photos (PlantDoc), and how many field images per class recover it? Research project for the Future Impact Challenge (high-school division, solo entry).

**Live app (works offline, nothing is uploaded):** https://mkhubaibzafar01.github.io/field-ready/

## Main results (macro-F1, mean of 3 seeds)
| Setting | Lab test | Field test |
|---|---|---|
| Trained on lab, basic augmentation | 0.961 | 0.122 |
| Trained on lab, strong augmentation | 0.930 | 0.161 |

| Field images per class (k) | Lab-pretrained | ImageNet-only |
|---|---|---|
| 0 | 0.122 | - |
| 5 | 0.208 | 0.083 |
| 10 | 0.264 | 0.151 |
| 25 | 0.344 | 0.297 |
| all (about 65) | 0.435 | 0.414 |

## E4: augmentation ablation (hypothesis not supported)
Strong augmentation during fine-tuning lowered field macro-F1 by about 0.04 at k=10 and k=25 (6 of 6 comparisons). Strong augmentation during lab training helped slightly at k=10 (+0.025) but not clearly at k=25. See `results/results_e4.csv` and `results/fig_e4.png`.

## Contents
- `notebooks/Field_Ready_Starter.ipynb`: data loading, experiments E1-E3, TFLite export (Google Colab, GPU).
- `notebooks/Field_Ready_E4.ipynb`: augmentation ablation (E4).
- `results/`: `results_all.csv` and figures.
- `docs/`: the web app (HTML/JS, ONNX model, onnxruntime-web). Served by GitHub Pages.

## Limitations
Small, internet-scraped, non-expert-labelled field test set (about 755 images, 27 classes); Colab CPU timing only; scores are raw model outputs, not calibrated probabilities. Research prototype, not a diagnosis tool.

## Data and credits
PlantVillage (Hughes and Salathe; GitHub mirror by spMohanty) and PlantDoc (Singh et al., CC BY 4.0). Model: MobileNetV3-Small. In-browser inference: onnxruntime-web.

## AI tools used
Claude (Anthropic) helped plan, write and debug the notebooks, convert the model and draft the app and report. Arena Code produced a second version of the app interface. All experiments were run by the author.
