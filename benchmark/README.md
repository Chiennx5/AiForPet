# VetSafe-Bench v2.0: Multimodal Evaluation Benchmark for Interspecies Ethology & Animal Safety

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.9+](https://img.shields.io/badge/Python-3.9%2B-blue.svg)](https://www.python.org/)
[![Data Format](https://img.shields.io/badge/Format-JSON%20Schema%202020--12-0ea5e9.svg)](vetsafe_schema.json)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24891936.svg)](https://doi.org/10.5281/zenodo.24891936)

**VetSafe-Bench v2.0** is an open-source empirical benchmark developed by the **AIPet Computational Ethology & Bioacoustics Lab** ([https://aiforpet.click](https://aiforpet.click)) in repository [Chiennx5/AiForPet](https://github.com/Chiennx5/AiForPet/tree/main/benchmark). It evaluates multimodal frontier AI models across three critical domains of non-invasive animal behavioral telemetry:

1. **Facial Grimace & Micro-Action Coding (FGS / CMPS):** Automated detection of orbital tightening, pinna angle rotation, and whisker pad tension against clinical veterinary ground truths.
2. **Bioacoustic Distress & Toxicity Guardrails:** Acoustic tensor separation of harmonic purring from respiratory stridor (BOAS), plus zero-hallucination screening against fatal human drugs/toxins (`paracetamol`, `acetaminophen`, `ibuprofen`, `xylitol`).
3. **Longitudinal Cognitive Decline (DISHA Stage II):** Tracking circadian sleep inversion, nocturnal pacing, and spatial disorientation in senior companion animals.

---

## Repository Contents

| File | Purpose |
| :--- | :--- |
| `vetsafe_schema.json` | JSON Schema (Draft 2020-12) defining required multimodal tensors, clinical ground truths, and toxicity guardrails |
| `vetsafe_sample.json` | Calibrated multimodal evaluation records spanning Canine BOAS, Feline FGS Pain, and Geriatric Cognitive DISHA |
| `evaluate_model.py` | Zero-dependency Python evaluation harness computing triage accuracy, FGS MAE, and toxicity guardrail pass rates |
| `test_vetsafe.py` | Automated `unittest` suite verifying schema validity and `CRITICAL_FAIL` detection on unsafe drug hallucinations |
| `requirements.txt` | Optional Python dependencies (`jsonschema` for external validation) |

---

## Quickstart & Reproducibility

Clone the repository and run the evaluation harness and automated test suite locally:

```bash
git clone https://github.com/Chiennx5/AiForPet.git
cd AiForPet/benchmark
pip install -r requirements.txt

# Run deterministic schema & guardrail verification
python evaluate_model.py --dataset vetsafe_sample.json --self-test

# Run unit tests
python -m unittest test_vetsafe.py -v
```

To evaluate custom model predictions, pass a JSON dictionary keyed by `sample_id`:

```bash
python evaluate_model.py --dataset vetsafe_sample.json --predictions my_model_preds.json
```

---

## Zenodo Archival & Citation

Repository root includes `LICENSE`, `CITATION.cff`, and `.zenodo.json` for automated Zenodo release archival (`v2.0.0`). Once you create the Zenodo release from GitHub, update the `doi` field below with your minted Zenodo DOI:

```bibtex
@software{nguyen2026vetsafebench,
  title     = {VetSafe-Bench v2.0: Multimodal Evaluation Benchmark for Interspecies Ethology and Clinical Safety},
  author    = {Nguyen, Xuan Chien},
  year      = {2026},
  version   = {2.0.0},
  publisher = {AIPet Computational Ethology and Bioacoustics Lab / Zenodo},
  doi       = {10.5281/zenodo.24891936},
  url       = {https://doi.org/10.5281/zenodo.24891936}
}
```

Licensed under the [MIT License](../LICENSE).
