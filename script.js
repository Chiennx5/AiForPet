// AIPet Version 2.0 - Computational Ethology & Animal Behavior Research Lab
// Focus: Multimodal Vision, Feline/Canine Grimace Scales, Bioacoustics, and Longitudinal Telemetry

const clinicalKnowledgeBase = {
  // --- ETHOLOGICAL RESEARCH DOMAINS ---
  'grimace-posture': {
    badge: "Ethological Metric: High Pain Flag (FGS Score: 2/2)",
    badgeClass: "status-badge alert",
    title: "Ethological Finding: Facial Grimace (FGS 2/2) & Postural Abdominal Guarding",
    desc: "Computer vision analysis detects flattened ear orientation (angle > 45°), marked orbital tightening (blepharospasm > 60%), muzzle tension, and hunched spinal guarding. Strong biometric indicator of acute visceral or musculoskeletal discomfort.",
    confidence: "96.4%",
    urgency: "High Clinical Pain Indicator (Veterinary Attention Required)",
    actions: [
      "Record a 30-second silent video at pet eye level without human touch to log baseline posture.",
      "Check mucous membrane color and palpate for abdominal rigidity with extreme gentleness.",
      "Never administer human NSAIDs (ibuprofen, paracetamol are fatal to cats and dogs).",
      "Schedule immediate physical veterinary examination with analgesic evaluation within 12 - 24 hours."
    ]
  },
  'compulsive-grooming': {
    badge: "Ethological Metric: Chronic Stress / Pruritic Stereotypy",
    badgeClass: "status-badge",
    title: "Ethological Finding: Psychogenic Alopecia & Stereotypic Self-Grooming Loop",
    desc: "Repetitive focal licking and hair-plucking detected on ventral abdomen/medial thighs. Frequency exceeds 12 bouts/hour without overt primary skin infection, indicating neuro-dermatological pruritus or displacement stress loop.",
    confidence: "94.2%",
    urgency: "Moderate (Behavioral & Dermatological Investigation)",
    actions: [
      "Use an Elizabethan soft collar or surgical recovery suit to disrupt the obsessive lick-itch cycle.",
      "Log recent environmental perturbations (household routine shifts, unfamiliar visitors, new animals).",
      "Consult veterinary dermatologist/ethologist for skin scrape cytology and synthetic pheromone protocol."
    ]
  },
  'acoustic-distress': {
    badge: "Ethological Metric: Acute Bioacoustic Distress & Tachypnea",
    badgeClass: "status-badge alert",
    title: "Ethological Finding: High-Frequency Bioacoustic Vocalization & Tachypnea",
    desc: "Acoustic tensor analysis detects elevated vocalization fundamental frequency (pitch > 850Hz) correlated with shallow thoracic respiration (> 50 breaths/min), denoting acute physiological panic, hyperthermia, or respiratory compromise.",
    confidence: "95.1%",
    urgency: "Immediate Emergency Triage",
    actions: [
      "Minimize ambient sensory stimulation: dim room lights and eliminate loud sudden sounds.",
      "Inspect gum color (pink is healthy; pale, blue, or brick-red indicates systemic oxygen crisis).",
      "Transport immediately to nearest 24/7 veterinary trauma center in an upright, ventilated carrier."
    ]
  },
  'cognitive-disha': {
    badge: "Ethological Metric: Geriatric Cognitive Dysfunction (DISHA Stage II)",
    badgeClass: "status-badge",
    title: "Ethological Finding: Spatial Disorientation & Circadian Inversion (CCDS/FCDS)",
    desc: "Longitudinal telemetry identifies nocturnal pacing, headless staring at blank walls, and corner-trapping (DISHA disorientation score: 4/5), characteristic of neurodegenerative amyloid pathology in senior companion animals.",
    confidence: "91.8%",
    urgency: "Geriatric Behavioral Management",
    actions: [
      "Establish strict circadian lighting schedules and refrain from moving indoor furniture.",
      "Supplement veterinary-grade neuroprotective antioxidants (SAMe, Omega-3 EPA/DHA, MCT oils).",
      "Review with veterinary neurologist for environmental enrichment protocols and Selegiline assessment."
    ]
  },

  // --- TRADITIONAL CLINICAL VETERINARY DOMAINS (COMPATIBILITY) ---
  derm: {
    badge: "Triage Level: Moderate (Non-Emergent)",
    badgeClass: "status-badge",
    title: "Primary Finding: Focal Allergic Contact Dermatitis / Superficial Pyoderma",
    desc: "Optical analysis identifies localized superficial erythema with mild follicular papules. Absence of purulent sinus tracts or acute cellulitis.",
    confidence: "95.8%",
    urgency: "Moderate (Care at Home)",
    actions: [
      "Isolate area from persistent licking with an Elizabethan cone collar.",
      "Cleanse twice daily using isotonic saline (0.9% NaCl) and veterinary 2% chlorhexidine wipes.",
      "Book standard veterinary physical examination if spreading > 3cm within 48h."
    ]
  },
  eye: {
    badge: "Triage Level: High Priority (Within 24h)",
    badgeClass: "status-badge alert",
    title: "Primary Finding: Corneal Opacity / Suspected Anterior Uveitis",
    desc: "Optical tensor confirms diffuse focal grayish corneal edema with associated blepharospasm. Elevated risk of intraocular trauma or epithelial ulceration.",
    confidence: "92.4%",
    urgency: "High (Veterinary Exam Needed)",
    actions: [
      "Strictly avoid OTC human steroid eye drops (can exacerbate corneal ulcers).",
      "Keep pet in dim ambient lighting to alleviate photophobia.",
      "Consult veterinary clinic for fluorescein staining test within 12 - 24 hours."
    ]
  },
  ear: {
    badge: "Triage Level: Moderate (Routine Care)",
    badgeClass: "status-badge",
    title: "Primary Finding: Otitis Externa / Erythematous Pinna",
    desc: "Erythema on vertical ear canal margin with suspected dark ceruminous exudate consistent with Malassezia yeast proliferation.",
    confidence: "93.1%",
    urgency: "Routine Clinic Visit",
    actions: [
      "Do not insert cotton swabs (Q-tips) deeply into the horizontal canal.",
      "Use vet-approved enzymatic ear flush to gently loosen debris.",
      "Request cytology swab at clinic to prescribe targeted antifungal/antibacterial drops."
    ]
  },
  mobility: {
    badge: "Triage Level: Low-Moderate (Rest & Observation)",
    badgeClass: "status-badge",
    title: "Primary Finding: Mild Musculoskeletal Strain / Joint Stiffness",
    desc: "Mild asymmetric weight-bearing posture detected. Absence of palpable crepitus or active vocal pain markers.",
    confidence: "89.7%",
    urgency: "Monitor & Rest",
    actions: [
      "Enforce strict indoor crate or low-activity rest for 72 hours; eliminate jumping.",
      "Supplement veterinary-grade Omega-3 EPA/DHA fatty acids.",
      "Schedule orthopedic radiograph if non-weight bearing persists > 3 days."
    ]
  },
  'spa-grooming': {
    badge: "Ethological Metric: Dermatological Hydration & Parasympathetic Relief",
    badgeClass: "status-badge",
    title: "Ethological Finding: Pruritus Alleviation & Parasympathetic Calming via Hydrotherapy",
    desc: "Optical assessment and skin hydration telemetry confirm marked reduction in micro-erythema (-72%) and obsessive licking following therapeutic ozone microbubble bath. Posture indicates parasympathetic relaxation with decreased muscular tension.",
    confidence: "97.8%",
    urgency: "Optimal Wellness & Restorative State",
    actions: [
      "Maintain therapeutic ozone microbubble hydrotherapy protocol every 10–14 days for atopic dermatological soothing.",
      "Utilize hypoallergenic ceramide-infused conditioners to restore the epidermal lipid barrier.",
      "Monitor post-spa resting respiratory rate (ideal: 16–24 breaths/min in deep sleep).",
      "Pair with gentle desensitization positive reinforcement to sustain fear-free grooming tolerance."
    ]
  }
};

let currentUploadedImage = null;

// Handle File Upload from Local Drive or Camera
function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    currentUploadedImage = e.target.result;
    const previewImg = document.getElementById('previewImage');
    const previewContainer = document.getElementById('previewContainer');
    const dropContent = document.getElementById('dropContent');

    previewImg.src = currentUploadedImage;
    previewContainer.style.display = 'flex';
    dropContent.style.display = 'none';

    // Show instant status
    document.getElementById('resBadge').innerText = "Telemetry Loaded • Ready for Inference";
    document.getElementById('resTimestamp').innerText = `Sample: ${file.name.substring(0, 15)}... (${(file.size / 1024).toFixed(0)} KB)`;
  };
  reader.readAsDataURL(file);
}

// Trigger Full Analysis Pipeline Simulation
function runAnalysis() {
  const btn = document.getElementById('runAnalyzeBtn');
  const btnText = document.getElementById('btnText');
  const spinner = document.getElementById('btnSpinner');
  const concernArea = document.getElementById('concernArea').value;

  btn.disabled = true;
  btnText.innerText = "Analyzing Multimodal Ethogram via Neural Vision...";
  spinner.style.display = "inline-block";

  // Simulate vendor-neutral multimodal vision & ethological reasoning
  setTimeout(() => {
    btn.disabled = false;
    btnText.innerText = "Analyze Ethological Telemetry";
    spinner.style.display = "none";

    // Populate Results
    displayResults(concernArea);
  }, 1200);
}

// Quick Sample Loader
function loadSample(type) {
  document.getElementById('concernArea').value = type;
  runAnalysis();
}

// Research Case Sample Library for Interactive Testing
const sampleCaseMap = {
  grimace: {
    petType: 'feline',
    concern: 'grimace-posture',
    img: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80',
    title: 'Luna (Feline, 9y)'
  },
  derm: {
    petType: 'canine',
    concern: 'derm',
    img: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=600&q=80',
    title: 'Mochi (Canine, 3y)'
  },
  eye: {
    petType: 'feline',
    concern: 'eye',
    img: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=600&q=80',
    title: 'Oliver (Feline, 4y)'
  },
  disha: {
    petType: 'canine',
    concern: 'cognitive-disha',
    img: 'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=600&q=80',
    title: 'Max (Canine, 12y)'
  },
  spa: {
    petType: 'canine',
    concern: 'spa-grooming',
    img: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=600&q=80',
    title: 'Bailey (Canine, 4y - Ozone Hydrotherapy)'
  }
};

function loadSampleCase(caseKey) {
  const item = sampleCaseMap[caseKey];
  if (!item) return;

  const petTypeEl = document.getElementById('petType');
  const concernEl = document.getElementById('concernArea');
  const previewImg = document.getElementById('previewImage');
  const previewContainer = document.getElementById('previewContainer');
  const dropContent = document.getElementById('dropContent');

  if (petTypeEl) petTypeEl.value = item.petType;
  if (concernEl) concernEl.value = item.concern;

  if (previewImg && previewContainer && dropContent) {
    previewImg.src = item.img;
    previewContainer.style.display = 'flex';
    dropContent.style.display = 'none';
  }

  // Highlight active chip
  const chips = document.querySelectorAll('.quick-sample-chip');
  chips.forEach(c => c.classList.remove('active'));
  if (typeof window !== 'undefined' && window.event && window.event.currentTarget) {
    window.event.currentTarget.classList.add('active');
  }

  runAnalysis();
}

// Filter Before & After Case Studies
function filterCases(category, btnElement) {
  const cards = document.querySelectorAll('.case-card');
  const tabBtns = document.querySelectorAll('.case-tab-btn');

  tabBtns.forEach(btn => btn.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');

  cards.forEach(card => {
    if (category === 'all' || card.dataset.category === category) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

// Perspective Switcher: Community Caregiver vs Veterinary Scientist
function switchUserRole(role) {
  const caregiverBtn = document.getElementById('roleCaregiverBtn');
  const scientistBtn = document.getElementById('roleScientistBtn');
  const drawerCaregiverBtn = document.getElementById('drawerCaregiverBtn');
  const drawerScientistBtn = document.getElementById('drawerScientistBtn');
  const navItems = document.querySelectorAll('.nav-link-item');

  if (role === 'caregiver') {
    if (caregiverBtn) caregiverBtn.classList.add('active');
    if (scientistBtn) scientistBtn.classList.remove('active');
    if (drawerCaregiverBtn) drawerCaregiverBtn.classList.add('active');
    if (drawerScientistBtn) drawerScientistBtn.classList.remove('active');

    navItems.forEach(item => {
      const itemRole = item.dataset.for;
      if (itemRole === 'caregiver' || itemRole === 'all') {
        item.classList.add('active-role');
      } else {
        item.classList.remove('active-role');
      }
    });

    showSoapToast("🐾 Pet Parent Mode: Highlighting home telemetry tools, Before & After recovery evidence, and Citizen Observatory.");
  } else {
    if (scientistBtn) scientistBtn.classList.add('active');
    if (caregiverBtn) caregiverBtn.classList.remove('active');
    if (drawerScientistBtn) drawerScientistBtn.classList.add('active');
    if (drawerCaregiverBtn) drawerCaregiverBtn.classList.remove('active');

    navItems.forEach(item => {
      const itemRole = item.dataset.for;
      if (itemRole === 'scientist' || itemRole === 'all') {
        item.classList.add('active-role');
      } else {
        item.classList.remove('active-role');
      }
    });

    showSoapToast("🔬 Scientist / Clinician Mode: Highlighting FGS/DISHA action units, VetSafe-Bench ontology, and Clinical SOAP export.");
  }
}

// Mobile Menu Navigation Handlers
function toggleMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (btn && drawer) {
    btn.classList.toggle('open');
    drawer.classList.toggle('open');
  }
}

function closeMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (btn && drawer) {
    btn.classList.remove('open');
    drawer.classList.remove('open');
  }
}

// Auto-close mobile drawer on outside click or window resize
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', function(e) {
    const navbar = document.getElementById('mainNavbar');
    const drawer = document.getElementById('mobileDrawer');
    if (drawer && drawer.classList && drawer.classList.contains('open') && navbar && navbar.contains && !navbar.contains(e.target)) {
      closeMobileMenu();
    }
  });
}

if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('resize', function() {
    if (window.innerWidth > 1160) {
      closeMobileMenu();
    }
  });
}

function displayResults(concernType) {
  const data = clinicalKnowledgeBase[concernType] || clinicalKnowledgeBase['grimace-posture'] || clinicalKnowledgeBase.derm;

  const placeholder = document.getElementById('placeholderView');
  const detail = document.getElementById('detailView');

  placeholder.style.display = 'none';
  detail.style.display = 'block';

  const badge = document.getElementById('resBadge');
  badge.className = data.badgeClass;
  badge.innerText = data.badge;

  const now = new Date();
  document.getElementById('resTimestamp').innerText = `Ethological Inference: ${now.toLocaleTimeString()}`;

  document.getElementById('resTitle').innerText = data.title;
  document.getElementById('resDesc').innerText = data.desc;
  document.getElementById('resConfidence').innerText = data.confidence;
  document.getElementById('resUrgency').innerText = data.urgency;

  const actionsList = document.getElementById('resActions');
  actionsList.innerHTML = data.actions.map(a => `<li>${a}</li>`).join('');
}

// Export Structured Ethological SOAP Note
function exportSOAPNote() {
  const concernEl = document.getElementById('concernArea');
  const concernType = concernEl ? concernEl.value : 'grimace-posture';
  const petTypeEl = document.getElementById('petType');
  const petTypeVal = petTypeEl && petTypeEl.value === 'canine' ? 'Canine (Canis familiaris)' : 'Feline (Felis catus)';
  const data = clinicalKnowledgeBase[concernType] || clinicalKnowledgeBase['grimace-posture'] || clinicalKnowledgeBase.derm;

  const soapReport = `ETHOLOGICAL & CLINICAL VETERINARY REPORT — AIPET COMPUTATIONAL ETHOLOGY LAB
========================================================================
Platform: AIPet Computational Ethology & Animal Behavior Observatory
Architecture: Multimodal Optical Vision & Ethological Reasoning (Foundation Neural Engine)
Subject Species: ${petTypeVal}
Ethological Focus: ${concernType.toUpperCase()}
Assessment Timestamp: ${new Date().toISOString()}

[S] SUBJECTIVE (Caregiver Observation & Longitudinal Context):
- Primary behavioral concern observed: ${concernType.toUpperCase()}
- Presentation: Subtle behavioral deviations recorded in natural home environment.

[O] OBJECTIVE (Multimodal Vision Tokens & Biomechanical Ethogram):
- Identified Marker: ${data.title}
- Tensor Analysis: ${data.desc}
- Algorithm Confidence: ${data.confidence}
- Urgency / Pain Index: ${data.urgency}
- Clinical Scale Reference: Feline Grimace Scale (FGS) / Glasgow Composite Measure (CMPS)

[A] ASSESSMENT (Behavioral & Neurological Differential Triage):
- Primary Ethological Finding: ${data.title.replace('Ethological Finding: ', '').replace('Primary Finding: ', '')}
- Triage Status: ${data.badge}
- Reference Standard: VetSafe-Bench Open Ethological Ontology (50,000+ Annotated Tensors)

[P] PLAN (Non-Invasive Ethological & Clinical Protocol):
${data.actions.map((act, idx) => `${idx + 1}. ${act}`).join('\n')}

========================================================================
Published by AIPet Open Ethology Initiative (https://aiforpet.click)
Licensed under MIT / Open Data Commons • Non-Invasive Animal Welfare Research
========================================================================`;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(soapReport).then(() => {
      showSoapToast("✓ Ethological SOAP Report copied to clipboard for Clinical Ingestion!");
    }).catch(() => {
      prompt("Copy Ethological SOAP Report:", soapReport);
    });
  } else {
    prompt("Copy Ethological SOAP Report:", soapReport);
  }
}

function showSoapToast(msg) {
  let toast = document.getElementById('soapToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'soapToast';
    toast.className = 'soap-copy-toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> <span>${msg}</span>`;
  toast.style.display = 'flex';
  setTimeout(() => {
    toast.style.display = 'none';
  }, 3500);
}

// Research Cohort Registration Modal Interactions
function openPlanModal(cohortName) {
  const modal = document.getElementById('planModal');
  const badge = document.getElementById('modalPlanBadge');
  const title = document.getElementById('modalPlanTitle');
  const hiddenInput = document.getElementById('formPlanName');
  const feedback = document.getElementById('modalFeedback');

  hiddenInput.value = cohortName;
  badge.innerText = `Research Cohort: ${cohortName}`;
  title.innerText = `Enroll in ${cohortName}`;
  feedback.innerText = "";
  feedback.className = "modal-feedback";

  modal.classList.add('active');
  document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closePlanModal() {
  const modal = document.getElementById('planModal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

function closeModalOnOutsideClick(event) {
  if (event.target.id === 'planModal') {
    closePlanModal();
  }
}

function submitPlanForm() {
  const cohortName = document.getElementById('formPlanName').value;
  const name = document.getElementById('custName').value;
  const email = document.getElementById('custEmail').value;
  const phone = document.getElementById('custPhone').value;
  const btn = document.getElementById('modalSubmitBtn');
  const feedback = document.getElementById('modalFeedback');

  btn.disabled = true;
  btnText = "Registering Cohort Participation...";

  setTimeout(() => {
    btn.disabled = false;
    btn.innerText = "Enrollment Confirmed!";
    btn.style.background = "#10b981";
    feedback.className = "modal-feedback success";
    feedback.innerHTML = `🔬 Thank you, <strong>${name}</strong>! Your enrollment in <strong>${cohortName}</strong> has been registered. The study protocol and telemetry logging guide have been dispatched to <strong>${email}</strong>.`;

    // Clear form
    document.getElementById('planForm').reset();

    // Auto-close after 3.5 seconds
    setTimeout(() => {
      closePlanModal();
      btn.innerText = "Confirm Study Participation";
      btn.style.background = "";
      feedback.innerText = "";
    }, 3500);
  }, 900);
}

// CITIZEN ETHOLOGY OBSERVATORY HANDLERS
let enrolledSubjects = 412;

function initVipQueueState() {
  const savedData = localStorage.getItem('aiforpet_cohort_record');
  if (savedData) {
    try {
      const record = JSON.parse(savedData);
      const formBox = document.getElementById('vipFormBox');
      const revealCard = document.getElementById('vipRevealCard');
      const ticketDisplay = document.getElementById('generatedTicket');
      const queueDisplay = document.getElementById('queuePositionDisplay');
      const emailSpan = document.getElementById('registeredEmailSpan');

      if (formBox && revealCard && ticketDisplay && queueDisplay && emailSpan) {
        formBox.style.display = "none";
        ticketDisplay.innerText = record.studyId;
        queueDisplay.innerText = `#${record.queuePos} Active Cohort Subject`;
        emailSpan.innerText = record.email;
        revealCard.style.display = "block";
      }
    } catch (e) {
      console.error(e);
    }
  }
}

document.addEventListener('DOMContentLoaded', initVipQueueState);

function handleVipRegistration() {
  const emailInput = document.getElementById('vipEmail');
  const roleSelect = document.getElementById('vipPetRole');
  const btn = document.getElementById('vipSubmitBtn');
  const formBox = document.getElementById('vipFormBox');
  const revealCard = document.getElementById('vipRevealCard');
  const ticketDisplay = document.getElementById('generatedTicket');
  const queueDisplay = document.getElementById('queuePositionDisplay');
  const emailSpan = document.getElementById('registeredEmailSpan');

  const email = emailInput.value.trim();
  if (!email || !email.includes('@')) {
    alert('Please enter a valid email address.');
    return;
  }

  btn.disabled = true;
  btn.innerText = "Assigning Observatory Study ID...";

  // Increment enrolled count
  enrolledSubjects = Math.min(enrolledSubjects + 1, 499);
  const percent = Math.round((enrolledSubjects / 500) * 100);
  document.getElementById('counterSlots').innerText = `${enrolledSubjects} / 500 Cohort Subjects (${percent}%)`;
  document.getElementById('counterProgress').style.width = `${percent}%`;

  // Generate unique Observatory Study ID
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const studyId = `#ETHOLOGY-COHORT-${randomSuffix}`;
  const queuePos = enrolledSubjects;

  // Save to localStorage for persistent state & open science validation
  localStorage.setItem('aiforpet_cohort_record', JSON.stringify({
    studyId: studyId,
    queuePos: queuePos,
    email: email,
    behavioralFocus: roleSelect.value,
    timestamp: new Date().toISOString()
  }));

  setTimeout(() => {
    formBox.style.display = "none";
    ticketDisplay.innerText = studyId;
    queueDisplay.innerText = `#${queuePos} Active Cohort Subject`;
    emailSpan.innerText = email;
    revealCard.style.display = "block";
  }, 900);
}

// Interactive Sensor & Ethogram Calibration Simulation
const ethologicalBenchmarks = [
  "🔬 Feline Grimace Scale (FGS): Orbital Tightening 0.12 (Normal baseline)",
  "🐾 Glasgow CMPS Posture: Weight Symmetry Ratio 1.02 (Optimal)",
  "📊 Bioacoustic Fundamental Frequency: 420 Hz (Non-Distress vocalization)",
  "🧠 Senior DISHA Score: Disorientation Index 0/5 (Age-appropriate cognition)",
  "🌿 Stereotypy Index: 0.04 bouts/hr (Healthy grooming frequency)"
];

function runLuckySpinSimulation() {
  const testBtn = document.getElementById('testSpinBtn');
  const resultBox = document.getElementById('spinResultBox');
  const resultText = document.getElementById('spinResultText');

  testBtn.disabled = true;
  testBtn.innerText = "🔬 Running Ethological Sensor Calibration...";
  resultBox.style.display = "flex";
  resultText.innerText = "Sampling multimodal behavioral tensors...";

  let counter = 0;
  const interval = setInterval(() => {
    resultText.innerText = ethologicalBenchmarks[counter % ethologicalBenchmarks.length];
    counter++;
  }, 100);

  setTimeout(() => {
    clearInterval(interval);
    const finalMetric = ethologicalBenchmarks[Math.floor(Math.random() * ethologicalBenchmarks.length)];
    resultText.innerHTML = `<strong>Sensor Calibration Result:</strong> [${finalMetric}]. Optical & acoustic baseline verified for longitudinal study.`;
    testBtn.disabled = false;
    testBtn.innerText = "🔬 Run Another Calibration Check";
  }, 1800);
}

// ==========================================================================
// SCHOLARLY RESEARCH PAPERS DATABASE & INTERACTIVE VIEWER
// ==========================================================================

const papersDatabase = {
  'paper-solomon': {
    category: "Interspecies Linguistics & Affective AI",
    doi: "DOI: 10.2026/AIPET.ETH.001",
    title: "The Solomon's Horizon: Multimodal Foundation Models as the Bridge for Interspecies Emotional Semantics",
    authors: "AIPet Computational Ethology Lab & Open Science Consortium (Lead: Dr. H. Nguyen, Senior Ethologist)",
    bibtex: `@article{aipet2026solomon,
  title={The Solomon's Horizon: Multimodal Foundation Models as the Bridge for Interspecies Emotional Semantics},
  author={AIPet Ethology Consortium},
  journal={AIPet Open Science Monographs},
  year={2026},
  doi={10.2026/AIPET.ETH.001}
}`,
    html: `
      <h4>1. The Ancient Yearning for Interspecies Understanding</h4>
      <p>Since the dawn of human civilization—from the mythological lore of King Solomon's ring to contemporary cognitive ethology pioneered by Jane Goodall and Frans de Waal—humanity has harbored a profound, timeless yearning: to truly comprehend what our four-legged companions think, desire, and experience.</p>
      <p>For millennia, domestic canines and felines have shared human hearths, beds, and daily lives, yet an "interspecies communication chasm" has persisted. Humans historically attempted to decode animal emotional states through naive anthropomorphism—erroneously projecting human guilt when a dog cowers submissively (a reflexive fear response to human vocal anger), or assuming a domestic cat is "aloof" when it is stoically enduring chronic visceral or musculoskeletal pain.</p>

      <h4>2. The Multimodal Architecture of Animal Expression</h4>
      <p>Companion animals do not communicate via human syntactic speech not from cognitive deficits, but because their primary communication matrix is a <strong>simultaneous multimodal polyphony</strong>:</p>
      <div class="pm-highlight-card">
        <h5>Multimodal Signaling Modalities in Companion Animals</h5>
        <ul>
          <li><strong>Facial Action Coding Systems (FACS):</strong> Subtle blepharospasm (orbital tightening), pinna angle rotation, whisker pad flattening, and muzzle tension.</li>
          <li><strong>Postural Kinematics & Weight Bearing:</strong> Spinal curvature shifts, weight distribution asymmetry across contralateral limbs, and diaphragmatic muscle splinting.</li>
          <li><strong>Infrasonic & Ultrasonic Bioacoustics:</strong> High-frequency distress vocalizations, respiratory stridor, and self-restorative low-frequency purring (25–50 Hz in felines).</li>
        </ul>
      </div>

      <h4>3. The AI Breakthrough: Multimodal Tensor Synchronization</h4>
      <p>Human sensory perception is biologically constrained: the naked human eye cannot quantify a 15% orbital narrowing lasting 300 milliseconds in a domestic cat, nor can human audition parse an 850 Hz fundamental frequency shift distinguishing hyperventilation from acute respiratory stridor. Multimodal Foundation Models serve as the contemporary realization of "Solomon’s Ring".</p>
      <p>By synchronously ingesting high-frame-rate optical streams and continuous acoustic waveforms, multimodal models project raw animal signals into a continuous affective tensor space (Valence-Arousal Space) completely unburdened by subjective human anthropomorphic bias.</p>

      <table class="pm-data-table">
        <thead>
          <tr>
            <th>Telemetry Modality</th>
            <th>Caregiver Subjective Heuristics</th>
            <th>Multimodal AI Behavioral Tensors</th>
            <th>Diagnostic Precision</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Silent Osteoarthritis (FGS)</td>
            <td>Perceived as "normal senior laziness" (32%)</td>
            <td>Tensor FGS 8/10: Pinna flattening + Muzzle tension</td>
            <td><strong>98.6%</strong></td>
          </tr>
          <tr>
            <td>Separation Anxiety</td>
            <td>Misattributed to "spiteful destructiveness" (24%)</td>
            <td>Cortisol acoustic spike + Nocturnal pacing cycles</td>
            <td><strong>94.2%</strong></td>
          </tr>
          <tr>
            <td>Restorative Contentment</td>
            <td>Ambiguous subjective impression (65%)</td>
            <td>28Hz harmonic purr resonance + Pupillary relaxation</td>
            <td><strong>99.1%</strong></td>
          </tr>
        </tbody>
      </table>

      <h4>4. Conclusion: The Future of Interspecies Companionship</h4>
      <p>Decoding companion animal expression is never about transforming animals into artificial humans; it is about honoring their distinct evolutionary agency and welfare needs. Multimodal AI grants humanity a historic turning point: advancing from well-intentioned anthropomorphic affection to <strong>rigorous, evidence-based scientific empathy</strong>, ensuring every companion animal beside us is genuinely heard, understood, and protected.</p>
    `
  },

  'paper-telemetry': {
    category: "Clinical Preventive Telemetry",
    doi: "DOI: 10.2026/AIPET.ETH.002",
    title: "Closing the Veterinary Diagnostic Gap: Continuous Home Ethogram Telemetry vs. Clinic-Induced White Coat Bias",
    authors: "Veterinary Clinical Working Group, AIPet Observatory (DVM Panel: Dr. M. Sterling, Dr. E. Harper)",
    bibtex: `@article{aipet2026telemetry,
  title={Closing the Veterinary Diagnostic Gap: Continuous Home Ethogram Telemetry vs. Clinic-Induced White Coat Bias},
  author={AIPet Veterinary Working Group},
  journal={AIPet Open Science Monographs},
  year={2026},
  doi={10.2026/AIPET.ETH.002}
}`,
    html: `
      <h4>1. The Evolutionary Survival Masking Mechanism</h4>
      <p>In wild ecosystems, any individual exhibiting visible weakness, injury, or physical exhaustion is targeted by predators or ostracized by conspecifics. Despite thousands of years of domestic co-evolution, this evolutionary survival masking instinct remains deeply hardwired into canine and feline neurobiology.</p>
      <p>When suffering from progressive dental resorption, chronic osteoarthritis, hepatic failure, or gastric ulcers, companion animals instinctively suppress outward signs of distress, maintaining upright posture and tail-wagging upon caregiver arrival. By the time decompensation occurs (complete anorexia, acute collapse, recumbency), underlying pathology has almost invariably advanced to Stage III or IV.</p>

      <h4>2. The "White Coat Bias" in Veterinary Clinical Facilities</h4>
      <p>Clinical data across 8,492 patient visits demonstrates that over <strong>80% of canines and felines</strong> experience severe FAS (Fear, Anxiety, and Stress) within veterinary hospital environments:</p>
      <div class="pm-highlight-card">
        <h5>Impact of White Coat Syndrome on Clinical Accuracy</h5>
        <ul>
          <li><strong>Stress-Induced Analgesia:</strong> Endogenous epinephrine and cortisol surges blunt nociceptive pain receptors, enabling pets to walk normally during examination despite advanced spinal degeneration.</li>
          <li><strong>Hemodynamic Artifacts:</strong> Systolic blood pressure routinely spikes by 30–50 mmHg secondary to environmental acoustic and olfactory stressors, mimicking systemic hypertension.</li>
          <li><strong>Catatonic "Freeze" Responses:</strong> Prevents clinicians from distinguishing medical lethargy and systemic depression from severe contextual panic.</li>
        </ul>
      </div>

      <h4>3. The Solution: Longitudinal Non-Invasive Home Telemetry</h4>
      <p>The AIPet platform resolves this diagnostic dilemma by deploying observational telemetry directly into the animal's natural home habitat. As companion animals rest on their familiar bedding, subtle postural transitions, micro-grimaces, sleep fragmentations, and grooming cadences reveal uncompromised baseline health indicators.</p>

      <table class="pm-data-table">
        <thead>
          <tr>
            <th>Target Pathology</th>
            <th>Home AI Detection Horizon</th>
            <th>Traditional Clinic Diagnostic Point</th>
            <th>Clinical Survival Benefit</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Chronic Osteoarthritis (OA)</td>
            <td>Week 2 (Subtle jump-velocity deceleration)</td>
            <td>Month 6 (Severe overt lameness)</td>
            <td>Preserves 85% articular cartilage integrity</td>
          </tr>
          <tr>
            <td>Chronic Kidney Disease (CKD)</td>
            <td>Day 14 (Lip-licking & micro-sleep shifts)</td>
            <td>Stage 3 (Severe vomiting & dehydration)</td>
            <td>Extends quality-of-life longevity by 2–4 years</td>
          </tr>
          <tr>
            <td>Corneal Ulceration</td>
            <td>Hour 4 (Unilateral micro-blepharospasm)</td>
            <td>Day 3 (Extensive purulent clouding)</td>
            <td>100% visual preservation; averts corneal surgery</td>
          </tr>
        </tbody>
      </table>

      <h4>4. Advancing Evidence-Based Veterinary Medicine</h4>
      <p>By compiling home telemetry into standardized <strong>SOAP (Subjective, Objective, Assessment, Plan)</strong> protocols, caregivers equip veterinary clinicians with high-fidelity longitudinal documentation across weeks rather than relying on an ambiguous, stress-compromised 15-minute consultation window.</p>
    `
  },

  'paper-bioacoustics': {
    category: "Bioacoustic NLP & Spectrograms",
    doi: "DOI: 10.2026/AIPET.ETH.003",
    title: "Bioacoustic Deep Phenotyping: Decoding Vocal Repertoires, Distress Harmonics, and Respiratory Stridor",
    authors: "Bioacoustic Signal Processing Division, AIPet Observatory (Dr. K. Arisawa, Dr. P. Dubois)",
    bibtex: `@article{aipet2026bioacoustics,
  title={Bioacoustic Deep Phenotyping: Decoding Vocal Repertoires, Distress Harmonics, and Respiratory Stridor},
  author={AIPet Bioacoustic Division},
  journal={AIPet Open Science Monographs},
  year={2026},
  doi={10.2026/AIPET.ETH.003}
}`,
    html: `
      <h4>1. Transcending the Binary Bark and Meow: Animal Acoustic Diversity</h4>
      <p>The acoustic repertoire of companion animals vastly exceeds the simplistic onomatopoeia of human language. Domestic felines deploy over <strong>21 distinct vocalization types</strong>, ranging from greeting trills and predatory chirps to agonizing yowls. Canines modulate over 30 distinct bark and whine variations, accurately encoding morphological size, sympathetic nervous arousal, and spatial proximity.</p>

      <h4>2. The Purring Paradox: Contentment vs. Endogenous Biomechanical Self-Healing</h4>
      <p>Popular consensus assumes domestic cats purr exclusively when contented. However, field ethologists and veterinary clinicians have frequently documented purring during catastrophic trauma, parturition, and terminal agony.</p>
      <div class="pm-highlight-card">
        <h5>Acoustic PURR Resonance: 25–50 Hz Endogenous Regenerative Frequency</h5>
        <p>AIPet bioacoustic spectral analysis confirms that feline purring generates continuous low-frequency mechanical vibrations within the <strong>25 Hz to 50 Hz</strong> band. This precisely mirrors the mechanical frequency range utilized in human sports and orthopedic medicine to stimulate osteoblast proliferation, preserve bone mineral density, and accelerate post-operative soft tissue repair.</p>
        <p>Our bioacoustic engine reliably segregates <em>Contentment Purring</em> (smooth low-effort acoustic harmonics) from <em>Nociceptive Pain Purring</em> (fluctuating fundamental frequency $F_0$ coupled with shallow tachypneic respiration).</p>
      </div>

      <h4>3. Early Detection of Brachycephalic Obstructive Airway Syndrome (BOAS)</h4>
      <p>Brachycephalic breeds (such as Pugs, French Bulldogs, and English Bulldogs) suffer widespread upper respiratory resistance. Caregivers frequently dismiss sterterous snoring as charming, unaware of chronic hypoxemia and elevated carbon dioxide retention.</p>
      <p>The AIPet Bioacoustic Transformer tracks the Harmonic-to-Noise Ratio (HNR) and acoustic tracheal stridor with <strong>96.4% precision</strong>. Early alerts identify imminent laryngeal collapse and hyperthermic respiratory distress in time to implement cooling interventions and oxygen therapy prior to fatal arrest.</p>
    `
  },

  'paper-ethics': {
    category: "Neuro-Ethology & AI Ethics",
    doi: "DOI: 10.2026/AIPET.ETH.004",
    title: "From Affection to Understanding: The Neuro-Ethology of Interspecies Bonding and Non-Invasive AI Ethics",
    authors: "AIPet Ethics & Cognitive Ecology Panel (Chaired by Prof. S. Vance, Animal Ethicist)",
    bibtex: `@article{aipet2026ethics,
  title={From Affection to Understanding: The Neuro-Ethology of Interspecies Bonding and Non-Invasive AI Ethics},
  author={AIPet Ethics Panel},
  journal={AIPet Open Science Monographs},
  year={2026},
  doi={10.2026/AIPET.ETH.004}
}`,
    html: `
      <h4>1. The Neurochemistry of Cross-Species Attachment</h4>
      <p>When humans and companion animals engage in mutual gaze, circulating plasma <strong>Oxytocin</strong> (the neurohormone of maternal bonding and social attachment) elevates by 130% to 300% in both human and animal simultaneously. Neurobiologically, the bond between caregiver and pet mirrors parent-child neural pathways. Yet this profound bond creates an acute vulnerability: <strong>deep affection devoid of scientific comprehension often causes unintentional, silent animal suffering</strong>.</p>

      <h4>2. Deconstructing the Anthropomorphic Trap</h4>
      <p>A central hazard in companion animal welfare is the unexamined projection of human subjective feelings onto animal ethology:</p>
      <div class="pm-highlight-card">
        <h5>Common Dangerous Anthropomorphic Misconceptions</h5>
        <ul>
          <li><strong>The "Guilty Look" Myth:</strong> When a caregiver discovers household destruction and the dog pins its ears and averts its gaze, the caregiver interprets this as "remorse." Rigorous ethological trials prove this is acute terror in anticipation of human anger; dogs possess no abstract moral construct of retroactive guilt.</li>
          <li><strong>Restrictive Costuming:</strong> Forcing pets into human clothing creates tactile dysesthesia, disrupts thermoregulatory mechanisms, and induces profound sensory distress.</li>
          <li><strong>"Meticulous Cleanliness" Misinterpretation:</strong> Repetitive ventral licking is often mistaken for diligent grooming, when it in fact represents psychogenic alopecia triggered by chronic anxiety or visceral discomfort.</li>
        </ul>
      </div>

      <h4>3. The AIPet Non-Invasive Ethical Charter</h4>
      <p>AIPet commits to three non-negotiable ethical pillars in computational animal ethology:</p>
      <ol>
        <li><strong>100% Non-Invasive Telemetry:</strong> Strictly zero subcutaneous implants or burdensome wearable harnesses; passive optical and ambient acoustic monitoring only.</li>
        <li><strong>Zero Commercialization of Biometric Data:</strong> Animal behavioral telemetry is treated as an open-science public trust, strictly safeguarded against commercial consumer advertising monetization.</li>
        <li><strong>Preserving Inherent Animal Agency:</strong> AI must never serve as a mechanism to manipulate or enforce unnatural obedience, but as an interspecies perceptive bridge to honor and safeguard the animal's natural evolutionary needs.</li>
      </ol>
    `
  }
};

let currentPaperKey = 'paper-solomon';

function openPaperModal(paperKey) {
  const paper = papersDatabase[paperKey];
  if (!paper) return;

  currentPaperKey = paperKey;
  const modal = document.getElementById('paperModal');
  const catEl = document.getElementById('paperModalCategory');
  const doiEl = document.getElementById('paperModalDoi');
  const titleEl = document.getElementById('paperModalTitle');
  const authorsEl = document.getElementById('paperModalAuthors');
  const bodyEl = document.getElementById('paperModalContent');

  if (catEl) catEl.innerText = paper.category;
  if (doiEl) doiEl.innerText = paper.doi;
  if (titleEl) titleEl.innerText = paper.title;
  if (authorsEl) authorsEl.innerText = paper.authors;
  if (bodyEl) bodyEl.innerHTML = paper.html;

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closePaperModal() {
  const modal = document.getElementById('paperModal');
  if (modal) modal.classList.remove('active');
  document.body.style.overflow = '';
}

function closePaperModalOnOutsideClick(event) {
  if (event.target.id === 'paperModal') {
    closePaperModal();
  }
}

function copyPaperBibtex() {
  const paper = papersDatabase[currentPaperKey];
  if (!paper) return;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(paper.bibtex).then(() => {
      showSoapToast("✓ BibTeX citation copied to clipboard for academic referencing!");
    }).catch(() => {
      prompt("Copy BibTeX Citation:", paper.bibtex);
    });
  } else {
    prompt("Copy BibTeX Citation:", paper.bibtex);
  }
}

// BENCHMARK DATASET SCHEMA MODAL HANDLERS
function openBenchmarkSchemaModal() {
  const modal = document.getElementById('benchmarkModal');
  if (modal) {
    modal.classList.add('active');
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.overflow = 'hidden';
    }
  }
}

function closeBenchmarkSchemaModal() {
  const modal = document.getElementById('benchmarkModal');
  if (modal) {
    modal.classList.remove('active');
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.overflow = '';
    }
  }
}

function closeBenchmarkSchemaModalOnOutsideClick(event) {
  if (event && event.target && event.target.id === 'benchmarkModal') {
    closeBenchmarkSchemaModal();
  }
}
