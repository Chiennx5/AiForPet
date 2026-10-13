// AIPet Version 2.0 - Client Interactive Diagnostic Suite & Photo Upload Simulator

const clinicalKnowledgeBase = {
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
    document.getElementById('resBadge').innerText = "Image Loaded • Ready for Inference";
    document.getElementById('resTimestamp').innerText = `File: ${file.name.substring(0, 15)}... (${(file.size / 1024).toFixed(0)} KB)`;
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
  btnText.innerText = "Analyzing Multimodal Tokens...";
  spinner.style.display = "inline-block";

  // Simulate Claude 3.5 sub-second multimodal reasoning
  setTimeout(() => {
    btn.disabled = false;
    btnText.innerText = "Analyze with Claude AI Engine";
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

function displayResults(concernType) {
  const data = clinicalKnowledgeBase[concernType] || clinicalKnowledgeBase.derm;

  const placeholder = document.getElementById('placeholderView');
  const detail = document.getElementById('detailView');

  placeholder.style.display = 'none';
  detail.style.display = 'block';

  const badge = document.getElementById('resBadge');
  badge.className = data.badgeClass;
  badge.innerText = data.badge;

  const now = new Date();
  document.getElementById('resTimestamp').innerText = `Analyzed: ${now.toLocaleTimeString()}`;

  document.getElementById('resTitle').innerText = data.title;
  document.getElementById('resDesc').innerText = data.desc;
  document.getElementById('resConfidence').innerText = data.confidence;
  document.getElementById('resUrgency').innerText = data.urgency;

  const actionsList = document.getElementById('resActions');
  actionsList.innerHTML = data.actions.map(a => `<li>${a}</li>`).join('');
}

// Plan Registration Modal Interactions
function openPlanModal(planName) {
  const modal = document.getElementById('planModal');
  const badge = document.getElementById('modalPlanBadge');
  const title = document.getElementById('modalPlanTitle');
  const hiddenInput = document.getElementById('formPlanName');
  const feedback = document.getElementById('modalFeedback');

  hiddenInput.value = planName;
  badge.innerText = `Selected: ${planName}`;
  title.innerText = `Get Started with ${planName}`;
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
  const planName = document.getElementById('formPlanName').value;
  const name = document.getElementById('custName').value;
  const email = document.getElementById('custEmail').value;
  const phone = document.getElementById('custPhone').value;
  const btn = document.getElementById('modalSubmitBtn');
  const feedback = document.getElementById('modalFeedback');

  btn.disabled = true;
  btn.innerText = "Securing Your Spot...";

  setTimeout(() => {
    btn.disabled = false;
    btn.innerText = "Registration Confirmed!";
    btn.style.background = "#10b981";
    feedback.className = "modal-feedback success";
    feedback.innerHTML = `🎉 Thank you, <strong>${name}</strong>! Your registration for <strong>${planName}</strong> has been received. Our onboarding specialist will reach out via <strong>${email}</strong> / <strong>${phone}</strong> shortly.`;

    // Clear form
    document.getElementById('planForm').reset();

    // Auto-close after 3 seconds
    setTimeout(() => {
      closePlanModal();
      btn.innerText = "Confirm Plan Registration";
      btn.style.background = "";
      feedback.innerText = "";
    }, 3500);
  }, 900);
}

// EARLY VIP PIONEER & MYSTERY REDEEM HANDLERS
let claimedSlots = 387;

function handleVipRegistration() {
  const emailInput = document.getElementById('vipEmail');
  const roleSelect = document.getElementById('vipPetRole');
  const btn = document.getElementById('vipSubmitBtn');
  const formBox = document.getElementById('vipFormBox');
  const revealCard = document.getElementById('vipRevealCard');
  const codeDisplay = document.getElementById('generatedCode');
  const emailSpan = document.getElementById('registeredEmailSpan');

  const email = emailInput.value.trim();
  if (!email) return;

  btn.disabled = true;
  btn.innerText = "Minting Pioneer Pass...";

  // Increment live slot counter
  claimedSlots = Math.min(claimedSlots + 1, 499);
  const percent = Math.round((claimedSlots / 500) * 100);
  document.getElementById('counterSlots').innerText = `${claimedSlots} / 500 Claimed (${percent}%)`;
  document.getElementById('counterProgress').style.width = `${percent}%`;

  // Generate unique VIP Redeem Code
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const prefixes = ["GOLD", "ALPHA", "PIONEER", "FOUNDER"];
  const chosenPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const fullCode = `AIPET-${chosenPrefix}-${randomSuffix}-VIP`;

  setTimeout(() => {
    // Hide form, reveal ticket
    formBox.style.display = "none";
    codeDisplay.innerText = fullCode;
    emailSpan.innerText = email;
    revealCard.style.display = "block";
  }, 1000);
}

function copyRedeemCode() {
  const codeText = document.getElementById('generatedCode').innerText;
  const btnText = document.getElementById('copyBtnText');

  navigator.clipboard.writeText(codeText).then(() => {
    btnText.innerText = "Copied to Clipboard!";
    setTimeout(() => {
      btnText.innerText = "Copy Code";
    }, 2500);
  }).catch(() => {
    btnText.innerText = "Code Copied!";
  });
}


