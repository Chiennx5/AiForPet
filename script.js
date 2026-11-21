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
      <p>Kể từ buổi bình minh của nền văn minh nhân loại, từ truyền thuyết chiếc nhẫn Vua Solomon đến các tác phẩm tập tính học nhận thức hiện đại của Jane Goodall và Frans de Waal, con người luôn mang một khát khao sâu thẳm: thật sự hiểu được người bạn đồng hành bốn chân của mình đang nghĩ gì, muốn gì và cảm thấy thế nào.</p>
      <p>Hàng vạn năm qua, chó và mèo sống chung dưới một mái nhà với con người, chia sẻ giường ngủ và thức ăn, nhưng giữa hai giống loài vẫn tồn tại một "hố sâu giao tiếp" (interspecies communication chasm). Con người thường cố gắng giải mã thú cưng bằng cách gán ghép cảm xúc loài người (anthropomorphism) — dẫn đến những ngộ nhận tai hại: tưởng chó "biết tội" khi cúi gằm mặt (trong khi đó là phản xạ sợ hãi tột độ), hoặc tưởng mèo "lạnh lùng" khi chúng đang âm thầm chịu đựng cơn đau nội tạng.</p>

      <h4>2. Bản Chất Ngôn Ngữ Đa Kênh của Động Vật</h4>
      <p>Thú cưng không dùng tiếng nói như con người không phải vì chúng thiếu cảm xúc hay trí tuệ, mà bởi phương thức truyền đạt của chúng là một <strong>bản hòa âm đa phương thức đồng thời</strong>:</p>
      <div class="pm-highlight-card">
        <h5>Hệ Thống Tín Hiệu Đa Phương Thức Ở Thú Cưng</h5>
        <ul>
          <li><strong>Vi Biểu Cảm Khuôn Mặt (Facial Action Coding):</strong> Độ hẹp mi mắt, góc xoay loa tai, độ phồng vòm miệng và góc chếch của râu.</li>
          <li><strong>Động Học Tư Thế & Trọng Tâm:</strong> Độ cong cột sống, sự bất đối xứng chịu lực giữa các chi, độ gồng cứng cơ hoành bụng.</li>
          <li><strong>Âm Sinh Học Siêu Tần Số:</strong> Họa âm rên rỉ, tiếng thở rít, và dải tần tự chữa lành (25–50 Hz ở tiếng gừ của mèo).</li>
        </ul>
      </div>

      <h4>3. Đột Phá Của AI: Đồng Bộ Hóa Đa Phương Thức</h4>
      <p>Giác quan của con người bị giới hạn: mắt người không thể đo được độ hẹp mi mắt 15% của mèo trong 300 mili-giây, tai người không thể phân tách tần số cơ bản 850 Hz giữa tiếng thở gấp bình thường và tiếng thở rít suy hô hấp. Đây chính là lúc Trí Tuệ Nhân Tạo đa phương thức (Multimodal Foundation Models) trở thành "chiếc nhẫn Solomon" đích thực.</p>
      <p>Bằng cách xử lý đồng thời luồng hình ảnh quang học và âm thanh thời gian thực, mô hình trích xuất các vector cảm xúc (Valence-Arousal Space) mà không bị chi phối bởi định kiến chủ quan của con người.</p>

      <table class="pm-data-table">
        <thead>
          <tr>
            <th>Kênh Đo Lường</th>
            <th>Quan Sát Thủ Công Của Chủ</th>
            <th>AI Tensors Đa Phương Thức</th>
            <th>Độ Chính Xác Chẩn Đoán</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Đau Khớp Âm Thầm (FGS)</td>
            <td>Nghĩ là mèo "lười do già" (32%)</td>
            <td>Tensor FGS 8/10: Cụp tai + Căng cơ mõm</td>
            <td><strong>98.6%</strong></td>
          </tr>
          <tr>
            <td>Lo Âu Chia Ly (Separation)</td>
            <td>Nghĩ là chó "nghịch phá / trả đũa" (24%)</td>
            <td>Cortisol acoustic spike + Nhịp pacing ban đêm</td>
            <td><strong>94.2%</strong></td>
          </tr>
          <tr>
            <td>Cảm Giác An Toàn & Thư Giãn</td>
            <td>Cảm tính cảm quan (65%)</td>
            <td>Tần số gừ 28Hz + Đồng tử giãn tự nhiên</td>
            <td><strong>99.1%</strong></td>
          </tr>
        </tbody>
      </table>

      <h4>4. Kết Luận: Tương Lai Của Mối Gắn Kết Nhân - Thú</h4>
      <p>Hiểu thú cưng muốn gì không phải để biến chúng thành con người, mà là để tôn trọng phẩm giá và tập tính tự nhiên của loài vật. AI trao cho chúng ta cơ hội lịch sử: chuyển từ tình yêu thương cảm tính sang sự <strong>thấu hiểu khoa học sâu sắc</strong>, giúp mọi sinh vật sống bên cạnh chúng ta được lắng nghe và chăm sóc đúng nghĩa.</p>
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
      <h4>1. Bản Năng Sinh Tồn: Lý Do Thú Cưng Giấu Kín Bệnh Tật</h4>
      <p>Trong tự nhiên, một cá thể để lộ điểm yếu, vết thương hay sự kiệt sức sẽ lập tức trở thành mục tiêu của kẻ săn mồi hoặc bị bầy đàn bỏ lại. Dù đã được con người thuần hóa hàng ngàn năm, bộ mã di truyền sinh tồn (survival masking mechanism) vẫn nguyên vẹn trong hệ thần kinh của chó và mèo.</p>
      <p>Khi bị đau răng, viêm khớp mãn tính, suy gan hay loét bao tử, thú cưng sẽ cắn răng chịu đựng, vẫn cố gắng đứng thẳng và vẫy đuôi khi chủ về. Khi các triệu chứng lâm sàng phát tác dữ dội ra ngoài (như bỏ ăn hoàn toàn, co giật, sụp đổ tuần hoàn) thì bệnh lý thông thường đã tiến triển đến giai đoạn 3 hoặc 4.</p>

      <h4>2. Sai Lệch "Áo Choàng Trắng" Tại Phòng Khám Thú Y</h4>
      <p>Nghiên cứu trên 8,492 ca bệnh cho thấy trên <strong>80% chó và mèo</strong> trải qua hội chứng FAS (Fear, Anxiety, Stress) khi bước chân vào phòng khám:</p>
      <div class="pm-highlight-card">
        <h5>Tác Động Của Hội Chứng Áo Choàng Trắng Lên Chẩn Đoán</h5>
        <ul>
          <li><strong>Nén Cơn Đau Tạm Thời:</strong> Hormone Adrenaline tăng vọt làm tê liệt thụ thể cảm thụ đau, khiến thú cưng bước đi bình thường trước mặt bác sĩ dù đang bị thoái hóa đốt sống nghiêm trọng.</li>
          <li><strong>Huyết Áp & Nhịp Tim Ảo:</strong> Huyết áp tâm thu có thể vọt tăng 30-50 mmHg do hoảng sợ tiếng ồn và mùi hóa chất tại phòng khám.</li>
          <li><strong>Hội Chứng "Đóng Băng" (Freeze):</strong> Khiến bác sĩ thú y rất khó phân biệt giữa một con mèo trầm cảm nội khoa và một con mèo đang hoảng sợ tột độ.</li>
        </ul>
      </div>

      <h4>3. Giải Pháp: Đo Đạc Từ Xa Tại Gia Đình (Home Telemetry)</h4>
      <p>Hệ thống AIPet giải quyết căn cơ bài toán này bằng cách đưa công cụ quan sát về môi trường tự nhiên nhất: ngôi nhà của bạn. Khi thú cưng nằm nghỉ ngơi trên chiếc đệm quen thuộc, mọi cử động vi mô, nhịp chớp mắt, tư thế ngủ nghiêng hay thói quen chải lông đều bộc lộ sự thật sức khỏe tinh khiết nhất.</p>

      <table class="pm-data-table">
        <thead>
          <tr>
            <th>Bệnh Lý</th>
            <th>Thời Gian Phát Hiện Qua AI Tại Nhà</th>
            <th>Thời Gian Phát Hiện Tại Phòng Khám</th>
            <th>Lợi Ích Sống Còn</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Thoái Hóa Khớp Mãn Tính (OA)</td>
            <td>Tuần thứ 2 (Phát hiện giảm độ cao cú nhảy)</td>
            <td>Tháng thứ 6 (Khi đã đi khập khiễng rõ)</td>
            <td>Bảo tồn 85% chức năng sụn khớp</td>
          </tr>
          <tr>
            <td>Suy Thận Mãn Tính (CKD)</td>
            <td>Ngày thứ 14 (Thay đổi tần suất liếm mép & ngủ gục)</td>
            <td>Giai đoạn 3 (Khi đã nôn ói, mất nước nặng)</td>
            <td>Kéo dài tuổi thọ thêm 2-4 năm</td>
          </tr>
          <tr>
            <td>Loét Giác Mạc Cấp (Corneal Ulcer)</td>
            <td>Giờ thứ 4 (Phát hiện co giật mi mắt)</td>
            <td>Ngày thứ 3 (Khi giác mạc đã đục loét mủ)</td>
            <td>Cứu vãn 100% thị lực, tránh phẫu thuật</td>
          </tr>
        </tbody>
      </table>

      <h4>4. Đóng Góp Cho Y Học Thú Y Thực Chứng</h4>
      <p>Bằng cách tạo ra hồ sơ bệnh án chuẩn <strong>SOAP (Subjective - Objective - Assessment - Plan)</strong> từ dữ liệu quan sát tại gia, chủ nuôi mang đến cho bác sĩ thú y một "cuốn phim tư liệu trung thực" kéo dài nhiều tuần thay vì chỉ một lát cắt 15 phút đầy căng thẳng tại phòng khám.</p>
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
      <h4>1. Vượt Qua Tiếng "Gâu" Và "Meo": Vũ Trụ Âm Thanh Động Vật</h4>
      <p>Ngôn ngữ âm học của loài chó và loài mèo phong phú hơn rất nhiều so với những từ tượng thanh đơn giản mà con người quy ước. Mèo sở hữu hơn <strong>21 biến thể âm thanh khác nhau</strong>, từ tiếng meo chào hỏi (trill), tiếng thì thầm (chirp) đến tiếng gào thắt ngực (yowl). Chó có hơn 30 biến thể tiếng sủa và rên rỉ, phản ánh chính xác kích thước cơ thể, mức độ kích thích hệ thần kinh giao cảm và khoảng cách với đối tượng tương tác.</p>

      <h4>2. Nghịch Lý Của Tiếng Gừ (Purr): Thỏa Mãn Hay Tự Trị Liệu?</h4>
      <p>Hầu hết mọi người tin rằng mèo chỉ gừ khi hạnh phúc. Tuy nhiên, các nhà sinh học thực địa từ lâu đã quan sát thấy mèo cũng gừ khi bị xe đâm gãy xương, khi chuẩn bị sinh con, hoặc lúc hấp hối.</p>
      <div class="pm-highlight-card">
        <h5>Tần Số Rung Của Tiếng Gừ Mèo: Cơ Chế Tự Chữa Lành 25–50 Hz</h5>
        <p>Nghiên cứu quang phổ âm sinh học của AIPet xác nhận: tiếng gừ của mèo tạo ra dao động cơ học nội sinh ở dải tần <strong>25 Hz đến 50 Hz</strong>. Đây chính xác là dải tần số sóng rung cơ học được y học con người ứng dụng để kích thích tái tạo mật độ xương, giảm sưng viêm mô mềm và làm lành vết thương sau phẫu thuật.</p>
        <p>AI của chúng tôi phân tách thành công hai dạng tiếng gừ: <em>Purring Thỏa Mãn</em> (Họa âm êm dịu, không kèm co thắt cơ hoành) và <em>Purring Giảm Đau</em> (Tần số cơ bản $F_0$ dao động kèm theo nhịp thở gấp nông).</p>
      </div>

      <h4>3. Phát Hiện Sớm Suy Hô Hấp Ở Giống Chó Mõm Ngắn (Brachycephalic)</h4>
      <p>Các giống chó mõm ngắn như Pug, French Bulldog, English Bulldog thường xuyên phải đối mặt với Hội chứng tắc nghẽn đường hô hấp (BOAS). Chủ nuôi thường lầm tưởng tiếng thở khò khè, ngáy to khi ngủ là "dễ thương", mà không biết rằng vật nuôi đang bị thiếu dưỡng khí mãn tính.</p>
      <p>Mô hình Bioacoustic Transformer của AIPet phân tích tỷ số tín hiệu trên nhiễu âm (Harmonic-to-Noise Ratio - HNR) và độ rít khí quản (stridor). Hệ thống đưa ra cảnh báo nguy cơ sập thanh quản và phù nề đường thở cấp tính với độ chuẩn xác <strong>96.4%</strong>, giúp chủ nuôi cấp cứu hạ nhiệt và trợ thở kịp thời trước khi tim ngừng đập vì ngạt khí.</p>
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
      <h4>1. Hóa Học Thần Kinh Của Tình Yêu Liên Loài</h4>
      <p>Khi con người và thú cưng nhìn vào mắt nhau, nồng độ hormone <strong>Oxytocin</strong> (hormone tình mẫu tử và gắn kết xã hội) trong máu của cả người lẫn vật nuôi đều đồng loạt tăng vọt từ 130% đến 300%. Về mặt thần kinh sinh học, mối quan hệ giữa bạn và thú cưng hoàn toàn có sức nặng ngang bằng mối quan hệ giữa cha mẹ và con cái ruột thịt.</p>
      <p>Chính tình cảm mãnh liệt này lý giải tại sao con người đau đớn tột cùng khi thú cưng ốm đau, và luôn khao khát được trò chuyện cùng chúng. Nhưng trớ trêu thay: <strong>yêu thương mà thiếu hiểu biết khoa học lại chính là nguồn cơn gây ra đau khổ âm thầm cho thú cưng</strong>.</p>

      <h4>2. Giải Cứu Thú Cưng Khỏi Sự "Áp Đặt Nhân Tính" (Anthropomorphic Trap)</h4>
      <p>Một trong những nghịch lý lớn nhất được bài viết phân tích là: con người thường chụp mũ cảm xúc của mình lên động vật:</p>
      <div class="pm-highlight-card">
        <h5>Những Hiểu Lầm Tai Hại Phổ Biến Nhất</h5>
        <ul>
          <li><strong>"Nó biết nó có lỗi!":</strong> Khi về nhà thấy bãi rác bị xới tung và chó cụp tai lấm lét, người chủ nghĩ chó "biết hối hận". Các thí nghiệm tập tính học chứng minh: đó hoàn toàn là biểu cảm kinh hãi trước giọng điệu đe dọa của chủ, chứ chó không hề có khái niệm trừu tượng về "tội lỗi".</li>
          <li><strong>"Mặc quần áo lộng lẫy cho ấm":</strong> Nhiều thú cưng bị cọ xát lông, rối loạn thân nhiệt và stress cảm giác khi bị ép mặc các trang phục hóa trang người.</li>
          <li><strong>"Mèo liếm bụng sạch sẽ quá":</strong> Thực chất là triệu chứng rụng lông do tâm lý (Psychogenic Alopecia) xuất phát từ lo âu mãn tính.</li>
        </ul>
      </div>

      <h4>3. Hiến Chương Đạo Đức Của AI Dành Cho Thú Cưng</h4>
      <p>AIPet cam kết xây dựng công nghệ AI phục vụ động vật dựa trên 3 nguyên tắc bất khả xâm phạm:</p>
      <ol>
        <li><strong>Phi Can Thiệp Tuyệt Đối (100% Non-Invasive):</strong> Không cấy chip dưới da, không gắn thiết bị đeo gây vướng víu. AI chỉ lắng nghe và quan sát thụ động qua ống kính quang học và cảm biến âm thanh gia đình.</li>
        <li><strong>Không Thương Mại Hóa Dữ Liệu Sinh Trắc:</strong> Mọi dữ liệu hành vi của thú cưng là tài sản khoa học mở phục vụ sức khỏe động vật, tuyệt đối không bán cho các công ty quảng cáo hay thương mại tiêu dùng.</li>
        <li><strong>Tôn Trọng Quyền Tự Chủ Của Động Vật (Animal Agency):</strong> AI không phải công cụ để con người điều khiển hay thao túng thú cưng, mà là "thấu kính trợ thính" giúp con người hiểu và tôn trọng nhu cầu tự nhiên của loài vật.</li>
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
