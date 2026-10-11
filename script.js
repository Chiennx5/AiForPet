// Interactive Sample Scenarios for AIPet Live Demo
const samples = {
  derm: {
    status: "Triage Level: Moderate (Non-Emergent)",
    statusClass: "status-moderate",
    confidence: "Confidence: 94.2%",
    title: "Primary Finding: Focal Allergic Contact Dermatitis",
    description: "Superficial localized erythema accompanied by follicular papules. Absence of purulent exudate or systemic shock markers.",
    recommendations: [
      "Cleanse area using isotonic saline solution (0.9% NaCl).",
      "Apply veterinary-grade chlorhexidine wipe (2%) twice daily.",
      "Schedule physical examination if swelling expands beyond 3cm within 48h."
    ],
    boxes: [
      { top: "90px", left: "90px", width: "140px", height: "100px", tag: "Alopecia / Contact Dermatitis (94%)", color: "#22d3ee" }
    ]
  },
  eye: {
    status: "Triage Level: Urgent Priority",
    statusClass: "status-moderate",
    confidence: "Confidence: 91.8%",
    title: "Primary Finding: Unilateral Corneal Opacity / Anterior Uveitis",
    description: "Diffuse grayish corneal haze with photophobia in Left Eye. Elevated intraocular pressure risk indicated.",
    recommendations: [
      "Do NOT administer topical corticosteroid eye drops without fluorescence testing.",
      "Prevent self-trauma with an Elizabethan collar (E-collar) immediately.",
      "Urgent veterinary opthalmic examination within 12-24 hours."
    ],
    boxes: [
      { top: "40px", right: "70px", width: "80px", height: "60px", tag: "Corneal Edema Flag (91%)", color: "#f59e0b" }
    ]
  },
  gait: {
    status: "Triage Level: Low (Rest & Monitor)",
    statusClass: "status-moderate",
    confidence: "Confidence: 89.5%",
    title: "Primary Finding: Grade 1 Hip Joint Stiffness / Minor Sprain",
    description: "Mild asymmetric weight-bearing on right hind limb post-exercise. No crepitus or vocalization on palpation reported.",
    recommendations: [
      "Enforce strict crate or indoor rest for 72 hours; eliminate jumping.",
      "Introduce omega-3 EPA/DHA joint supplementation (veterinary grade).",
      "Consult orthopedic specialist if non-weight bearing persists > 3 days."
    ],
    boxes: [
      { top: "140px", left: "120px", width: "110px", height: "130px", tag: "Hind Limb Asymmetry (89%)", color: "#3b82f6" }
    ]
  }
};

function switchSample(type) {
  // Update buttons
  document.querySelectorAll('.sample-btn').forEach(btn => btn.classList.remove('active'));
  if (event && event.target) {
    event.target.classList.add('active');
  }

  const data = samples[type];
  if (!data) return;

  const consoleOutput = document.getElementById('consoleOutput');
  
  // Re-render diagnosis card
  consoleOutput.innerHTML = `
    <div class="step-log">
      <span class="log-time">[00:00.12]</span>
      <span class="log-info">Ingesting image payload (${type.toUpperCase()}_CASE_STREAM)...</span>
    </div>
    <div class="step-log">
      <span class="log-time">[00:00.31]</span>
      <span class="log-success">Preprocessing visual tensor & morphological masks...</span>
    </div>
    <div class="step-log">
      <span class="log-time">[00:00.44]</span>
      <span class="log-claude">Claude 3.5 Sonnet Differential Triage completed.</span>
    </div>

    <div class="diagnosis-card">
      <div class="diag-header">
        <div class="diag-status ${data.statusClass}">${data.status}</div>
        <div class="diag-confidence">${data.confidence}</div>
      </div>
      
      <h4 class="diag-name">${data.title}</h4>
      <p class="diag-desc">${data.description}</p>

      <div class="diag-actions">
        <div class="action-title">Actionable Recommendation:</div>
        <ul>
          ${data.recommendations.map(r => `<li>${r}</li>`).join('')}
        </ul>
      </div>
    </div>

    <div class="vet-disclaimer">
      ⚠️ AIPet triage adheres to AVMA tele-triage guidelines. Not a replacement for surgical emergency care.
    </div>
  `;
}

function handleWaitlist() {
  const emailInput = document.getElementById('waitlistEmail');
  const btn = document.getElementById('waitlistBtn');
  const feedback = document.getElementById('formFeedback');

  if (!emailInput.value) return;

  btn.disabled = true;
  btn.innerText = "Submitting...";

  setTimeout(() => {
    btn.innerText = "Access Reserved!";
    btn.style.background = "#10b981";
    feedback.className = "form-feedback success";
    feedback.innerText = "🎉 Thank you! Your VIP beta access token has been queued. We will reach out shortly.";
    emailInput.value = "";
  }, 900);
}
