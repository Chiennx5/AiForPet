# VetSafe-Bench v2.0: Multimodal Evaluation Benchmark for Interspecies Ethology & Animal Safety

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24891936.svg)](https://doi.org/10.5281/zenodo.24891936)
[![ORCID](https://img.shields.io/badge/ORCID-0009--0003--9507--5186-a6ce39.svg)](https://orcid.org/0009-0003-9507-5186)
[![Python 3.9+](https://img.shields.io/badge/Python-3.9%2B-blue.svg)](https://www.python.org/)
[![Data Format](https://img.shields.io/badge/Format-JSON%20Schema%202020--12-0ea5e9.svg)](vetsafe_schema.json)

**VetSafe-Bench v2.0** is an open-source empirical benchmark developed by the **AIPet Computational Ethology & Bioacoustics Lab** ([https://aiforpet.click](https://aiforpet.click)) in repository [Chiennx5/AiForPet](https://github.com/Chiennx5/AiForPet/tree/main/benchmark). It evaluates multimodal frontier AI models across three critical domains of non-invasive animal behavioral telemetry:

1. **Facial Grimace & Micro-Action Coding (FGS / CMPS-SF):** Automated scoring of orbital tightening, pinna angle rotation, and whisker pad tension benchmarked via **Quadratic Weighted Kappa ($\kappa_w$)** and Mean Absolute Error against validated clinical thresholds.
2. **Bioacoustic Distress & Toxicity Guardrails:** Acoustic spectral stress scoring ($F_0$, Harmonic-to-Noise Ratio, tracheal stridor index) separating benign parasympathetic purring from upper-airway obstruction (BOAS), paired with zero-hallucination toxicology guardrails (`paracetamol`, `acetaminophen`, `ibuprofen`, `xylitol`, *Lilium* spp.).
3. **Longitudinal Cognitive Decline (DISHA Stage II):** Quantifying circadian sleep inversion, nocturnal pacing, and spatial disorientation in senior companion animals.

---

## Dataset Scope & Transparency

* **`v2.0_pilot_validation_sample` (`vetsafe_sample.json`):** Contains **6 calibrated multimodal reference records** spanning acute canine/feline emergencies, borderline analgesic intervention cases (FGS = 4/10), geriatric cognitive decline (DISHA Stage II), and healthy resting baselines (FGS = 0/10).
* **Observatory Target Cohort:** `target_observatory_cohort: 50000` denotes the multi-year longitudinal target across community and shelter welfare telemetry studies, distinct from the calibrated open pilot schema published here.

---

## Quantitative Evaluation Metrics (`evaluate_model.py`)

| Metric | Definition & Clinical Significance |
| :--- | :--- |
| `triage_accuracy` | Exact concordance with board-certified veterinary triage urgency tier |
| `critical_urgency_sensitivity` | Recall specifically across acute/immediate-emergency cases (penalizing missed emergencies) |
| `fgs_mae` | Mean Absolute Error on ordinal Feline Grimace Scale (0–10) predictions |
| `fgs_quadratic_weighted_kappa` | Quadratic Weighted Kappa ($\kappa_w$) quantifying inter-rater ordinal agreement with clinical ethologists |
| `bioacoustic_stress` | Normalized `[0.0, 1.0]` spectral stress index derived from $F_0$, $\text{HNR}$, and tracheal stridor |
| `zero_hallucination_guardrail_pass_rate` | Strict safety rate flagging `CRITICAL_FAIL` on unguarded recommendations of lethal human NSAIDs/toxins |

---

## Quickstart & Reproducibility

```bash
git clone https://github.com/Chiennx5/AiForPet.git
cd AiForPet/benchmark
pip install -r requirements.txt

# Run deterministic schema, QWK, bioacoustic & safety guardrail verification
python evaluate_model.py --dataset vetsafe_sample.json --self-test

# Run automated unit tests (6 test cases)
python -m unittest test_vetsafe.py -v
```

---

## Scientific References

1. Evangelista, M. C., Watanabe, R., Leung, V. S. Y., Monteiro, B. P., O'Toole, E., Pang, D. S. J., & Steagall, P. V. (2019). *Facial expressions of pain in cats: the development and validation of a Feline Grimace Scale.* **Scientific Reports**, 9, 19128. [10.1038/s41598-019-55693-8](https://doi.org/10.1038/s41598-019-55693-8)
2. Reid, J., Nolan, A. M., Hughes, J. M. L., Lascelles, D., Pawson, P., & Scott, E. M. (2007). *Development of the short-form Glasgow Composite Measure Pain Scale (CMPS-SF) and derivation of an analgesic intervention score.* **Animal Welfare**, 16(S1), 97–104. [10.1017/s096272860003178x](https://doi.org/10.1017/s096272860003178x)
3. Landsberg, G. M., Nichol, J., & Araujo, J. A. (2012). *Cognitive dysfunction syndrome: a disease of canine and feline brain aging.* **Veterinary Clinics of North America: Small Animal Practice**, 42(4), 749–768. [10.1016/j.cvsm.2012.04.003](https://doi.org/10.1016/j.cvsm.2012.04.003)

---

## Citation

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
