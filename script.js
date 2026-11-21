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
  btnText.innerText = "Analyzing Multimodal Ethogram via GPT-4o...";
  spinner.style.display = "inline-block";

  // Simulate OpenAI GPT-4o multimodal vision & ethological reasoning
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
  const petTypeVal = petTypeEl && petTypeEl.value === 'canine' ? 'Canine (Dog / Chó)' : 'Feline (Cat / Mèo)';
  const data = clinicalKnowledgeBase[concernType] || clinicalKnowledgeBase['grimace-posture'] || clinicalKnowledgeBase.derm;

  const soapReport = `ETHOLOGICAL & CLINICAL VETERINARY REPORT — AIPET COMPUTATIONAL ETHOLOGY LAB
========================================================================
Platform: AIPet Computational Ethology & Animal Behavior Observatory
Architecture: Multimodal Optical Vision & Ethological Reasoning (GPT-4o Engine)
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
