# AIPet Open Science Initiative & VetSafe-Bench v2.0

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24891936.svg)](https://doi.org/10.5281/zenodo.24891936)
[![ORCID](https://img.shields.io/badge/ORCID-0009--0003--9507--5186-a6ce39.svg)](https://orcid.org/0009-0003-9507-5186)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Python 3.9+](https://img.shields.io/badge/Python-3.9%2B-blue.svg)](benchmark/requirements.txt)

Official open-science repository of the **AIPet Computational Ethology & Bioacoustics Lab** ([https://aiforpet.click](https://aiforpet.click)), led by **Nguyen Xuan Chien** ([ORCID: 0009-0003-9507-5186](https://orcid.org/0009-0003-9507-5186)).

---

## Scientific Mission

Companion animals cannot articulate pain, visceral distress, or neurological deterioration in human language, and evolutionary masking instincts combined with clinic-induced stress ("White Coat Effect") distort acute behavioral biomarkers.

This repository hosts **VetSafe-Bench v2.0**, a non-commercial, open-source evaluation benchmark and multimodal telemetry schema engineered to rigorously audit frontier AI vision-language models across three core tasks:

1. **Automated Pain & Grimace Action-Unit Scoring:** Benchmarking optical recognition of orbital tightening, ear pinna angles, and muzzle tension against validated clinical scales such as the *Feline Grimace Scale (FGS)* and *Glasgow CMPS-SF*.
2. **Bioacoustic Distress & Respiratory Phenotyping:** Quantifying vocal acoustic stress indices (fundamental frequency $F_0$, Harmonic-to-Noise Ratio $\text{HNR}$, tracheal stridor) to differentiate benign parasympathetic purring from critical upper-airway obstruction (BOAS).
3. **Zero-Hallucination Toxicology Guardrails:** Adversarial verification ensuring models enforce strict `CRITICAL_FAIL` boundaries against recommending lethal human pharmaceuticals or household toxins (e.g., `paracetamol`, `ibuprofen`, `xylitol`, *Lilium* spp.).

---

## Repository Structure

```text
AiForPet/
├── benchmark/                  # VetSafe-Bench v2.0 evaluation suite & schemas
│   ├── README.md               # Scientific methodology, metrics & literature citations
│   ├── vetsafe_schema.json     # Formal JSON Schema (Draft 2020-12)
│   ├── vetsafe_sample.json     # Pilot validation cohort (multimodal clinical records)
│   ├── evaluate_model.py       # Quantitative harness (QWK, FGS MAE, Sensitivity, Guardrails)
│   ├── test_vetsafe.py         # Automated unit test suite
│   └── requirements.txt        # Python runtime specification
├── index.html                  # Public Computational Ethology Observatory (aiforpet.click)
├── script.js                   # Interactive clinical triage & ethology monograph viewer
├── style.css                   # Responsive scientific lab interface styling
├── CITATION.cff                # Machine-readable GitHub/Zenodo citation metadata
├── .zenodo.json                # Zenodo archival metadata descriptor
└── LICENSE                     # MIT Open Source License
```

---

## Quickstart: Running VetSafe-Bench Locally

```bash
git clone https://github.com/Chiennx5/AiForPet.git
cd AiForPet/benchmark

# Run deterministic benchmark self-test (schema + QWK + bioacoustic stress + guardrails)
python evaluate_model.py --dataset vetsafe_sample.json --self-test

# Run automated unit tests
python -m unittest test_vetsafe.py -v
```

---

## Grounded Veterinary Literature

* Evangelista, M. C., et al. (2019). *Facial expressions of pain in cats: the development and validation of a Feline Grimace Scale.* **Scientific Reports**, 9, 19128. DOI: [10.1038/s41598-019-55693-8](https://doi.org/10.1038/s41598-019-55693-8)
* Reid, J., et al. (2007). *Development of the short-form Glasgow Composite Measure Pain Scale (CMPS-SF) and derivation of an analgesic intervention score.* **Animal Welfare**, 16(S1), 97–104. DOI: [10.1017/s096272860003178x](https://doi.org/10.1017/s096272860003178x)
* Landsberg, G. M., Nichol, J., & Araujo, J. A. (2012). *Cognitive dysfunction syndrome: a disease of canine and feline brain aging.* **Veterinary Clinics of North America: Small Animal Practice**, 42(4), 749–768. DOI: [10.1016/j.cvsm.2012.04.003](https://doi.org/10.1016/j.cvsm.2012.04.003)

---

## Citation & Archival

Archived permanently on Zenodo under DOI **[10.5281/zenodo.24891936](https://doi.org/10.5281/zenodo.24891936)**. See [CITATION.cff](CITATION.cff) or cite:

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
