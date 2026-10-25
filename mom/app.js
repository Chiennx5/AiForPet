// MeetMOM - Client App Logic for aiforpet.click/mom

let mediaRecorder = null;
let audioChunks = [];
let audioContext = null;
let analyser = null;
let visualizerAnimationId = null;
let timerInterval = null;
let startTime = 0;
let isRecording = false;
let lastGeneratedMOM = '';

let pendingAudioBlob = null;
let pendingMimeType = 'audio/webm';

// DOM Elements
let btnRecord, iconMic, iconStop, recordHint, timerDisplay;
let statusBadge, statusText, canvas, canvasCtx;
let btnUpload, audioFileInput, selectedFileName;
let resultSection, momOutput, btnCopy, btnDownload, btnShare, btnPrint;
let btnSettings, settingsModal, btnCloseModal, btnSaveKey, apiKeyInput, modelSelect;
let postRecordCard, recordSummaryText, audioPlayback, btnGenerateMOM;

function getElements() {
  btnRecord = document.getElementById('btnRecord');
  iconMic = document.getElementById('iconMic');
  iconStop = document.getElementById('iconStop');
  recordHint = document.getElementById('recordHint');
  timerDisplay = document.getElementById('timer');
  statusBadge = document.getElementById('statusBadge');
  statusText = document.getElementById('statusText');
  canvas = document.getElementById('visualizerCanvas');
  if (canvas) canvasCtx = canvas.getContext('2d');

  btnUpload = document.getElementById('btnUpload');
  audioFileInput = document.getElementById('audioFileInput');
  selectedFileName = document.getElementById('selectedFileName');

  resultSection = document.getElementById('resultSection');
  momOutput = document.getElementById('momOutput');
  btnCopy = document.getElementById('btnCopy');
  btnDownload = document.getElementById('btnDownload');
  btnShare = document.getElementById('btnShare');
  btnPrint = document.getElementById('btnPrint');

  btnSettings = document.getElementById('btnSettings');
  settingsModal = document.getElementById('settingsModal');
  btnCloseModal = document.getElementById('btnCloseModal');
  btnSaveKey = document.getElementById('btnSaveKey');
  apiKeyInput = document.getElementById('apiKeyInput');
  modelSelect = document.getElementById('modelSelect');

  postRecordCard = document.getElementById('postRecordCard');
  recordSummaryText = document.getElementById('recordSummaryText');
  audioPlayback = document.getElementById('audioPlayback');
  btnGenerateMOM = document.getElementById('btnGenerateMOM');
}

// Passcode Hashing using native Web Crypto SHA-256
async function hashPasscode(passcode) {
  if (!passcode) return '';
  const msgUint8 = new TextEncoder().encode(passcode);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Toggle Passcode Visibility
window.togglePasscodeVisibility = function(inputId, btnElem) {
  const input = document.getElementById(inputId);
  if (!input) return;
  if (input.type === 'password') {
    input.type = 'text';
    btnElem.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>`;
  } else {
    input.type = 'password';
    btnElem.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
  }
};

// Lock screen handlers
window.lockScreenNow = function() {
  sessionStorage.removeItem('mom_session_unlocked');
  showLockOverlay(false);
};

function showLockOverlay(isSetup = false) {
  const overlay = document.getElementById('lockScreenOverlay');
  const viewUnlock = document.getElementById('lockViewUnlock');
  const viewSetup = document.getElementById('lockViewSetup');
  const inputUnlock = document.getElementById('unlockPasscodeInput');
  const inputSetup = document.getElementById('newPasscodeInput');
  const errUnlock = document.getElementById('unlockError');
  const errSetup = document.getElementById('setupError');

  if (errUnlock) errUnlock.textContent = '';
  if (errSetup) errSetup.textContent = '';

  if (overlay) overlay.style.display = 'flex';

  if (isSetup) {
    if (viewUnlock) viewUnlock.style.display = 'none';
    if (viewSetup) viewSetup.style.display = 'block';
    if (inputSetup) {
      inputSetup.value = '';
      const confirm = document.getElementById('confirmPasscodeInput');
      if (confirm) confirm.value = '';
      setTimeout(() => inputSetup.focus(), 150);
    }
  } else {
    if (viewSetup) viewSetup.style.display = 'none';
    if (viewUnlock) viewUnlock.style.display = 'block';
    if (inputUnlock) {
      inputUnlock.value = '';
      setTimeout(() => inputUnlock.focus(), 150);
    }
  }
}

function hideLockOverlay() {
  const overlay = document.getElementById('lockScreenOverlay');
  if (overlay) overlay.style.display = 'none';
}

window.handleUnlockSubmit = async function(event) {
  if (event) event.preventDefault();
  const input = document.getElementById('unlockPasscodeInput');
  const errorElem = document.getElementById('unlockError');
  const card = document.getElementById('lockCard');
  const entered = input ? input.value : '';

  if (!entered) {
    if (errorElem) errorElem.textContent = 'Vui lòng nhập mật mã!';
    triggerShake(card);
    return;
  }

  const enteredHash = await hashPasscode(entered);
  const savedHash = localStorage.getItem('mom_lock_hash');

  if (enteredHash === savedHash) {
    sessionStorage.setItem('mom_session_unlocked', 'true');
    hideLockOverlay();
    if (input) input.value = '';
  } else {
    if (errorElem) errorElem.textContent = 'Mật mã không chính xác! Vui lòng thử lại.';
    triggerShake(card);
    if (input) {
      input.value = '';
      input.focus();
    }
  }
};

window.handleSetupPasscodeSubmit = async function(event) {
  if (event) event.preventDefault();
  const newPass = document.getElementById('newPasscodeInput')?.value || '';
  const confirmPass = document.getElementById('confirmPasscodeInput')?.value || '';
  const errorElem = document.getElementById('setupError');
  const card = document.getElementById('lockCard');

  if (!newPass || newPass.length < 3) {
    if (errorElem) errorElem.textContent = 'Mật mã phải có ít nhất 3 ký tự (chữ, số hoặc ký tự đặc biệt)!';
    triggerShake(card);
    return;
  }
  if (newPass !== confirmPass) {
    if (errorElem) errorElem.textContent = 'Xác nhận mật mã không khớp! Vui lòng nhập lại.';
    triggerShake(card);
    return;
  }

  const hash = await hashPasscode(newPass);
  localStorage.setItem('mom_lock_hash', hash);
  sessionStorage.setItem('mom_session_unlocked', 'true');
  hideLockOverlay();
  updatePasscodeStatusInSettings();
  alert('Đã thiết lập Mật mã bảo vệ MeetMOM thành công! Màn hình đã được khóa an toàn.');
};

function triggerShake(elem) {
  if (!elem) return;
  elem.classList.remove('shake-animation');
  void elem.offsetWidth; // re-flow
  elem.classList.add('shake-animation');
}

window.openChangePasscodeModal = function() {
  const current = prompt('Vui lòng nhập MẬT MÃ HIỆN TẠI để xác thực:');
  if (current === null) return;
  hashPasscode(current).then(currentHash => {
    const savedHash = localStorage.getItem('mom_lock_hash');
    if (currentHash !== savedHash) {
      alert('Mật mã hiện tại không đúng!');
      return;
    }
    window.closeSettings();
    showLockOverlay(true);
  });
};

window.removePasscodePrompt = function() {
  const current = prompt('Nhập MẬT MÃ HIỆN TẠI để TẮT tính năng khóa màn hình:');
  if (current === null) return;
  hashPasscode(current).then(currentHash => {
    const savedHash = localStorage.getItem('mom_lock_hash');
    if (currentHash !== savedHash) {
      alert('Mật mã không đúng! Không thể tắt khóa.');
      return;
    }
    try { localStorage.removeItem('mom_lock_hash'); } catch(e) {}
    sessionStorage.removeItem('mom_session_unlocked');
    alert('Đã tắt Mật mã bảo vệ thành công! Ứng dụng sẽ không yêu cầu mật mã khi mở.');
    updatePasscodeStatusInSettings();
  });
};

function updatePasscodeStatusInSettings() {
  const tag = document.getElementById('passcodeStatusTag');
  const hasHash = !!localStorage.getItem('mom_lock_hash');
  if (tag) {
    if (hasHash) {
      tag.className = 'tag';
      tag.style.background = 'rgba(16, 185, 129, 0.2)';
      tag.style.color = '#10b981';
      tag.textContent = 'Đang bật';
    } else {
      tag.className = 'tag';
      tag.style.background = 'rgba(239, 68, 68, 0.2)';
      tag.style.color = '#ef4444';
      tag.textContent = 'Đang tắt';
    }
  }
}

// Global functions for inline onclick handlers
window.openSettings = function() {
  getElements();
  updatePasscodeStatusInSettings();
  if (settingsModal) {
    settingsModal.style.display = 'flex';
    const savedKey = localStorage.getItem('gemini_api_key');
    const keyBadge = document.getElementById('keyStatusBadge');
    const btnClear = document.getElementById('btnClearKey');
    if (apiKeyInput) apiKeyInput.value = '';
    if (savedKey) {
      if (keyBadge) keyBadge.style.display = 'block';
      if (btnClear) btnClear.style.display = 'inline-block';
      if (apiKeyInput) apiKeyInput.placeholder = 'Đã có Key. Nhập Key mới nếu muốn đổi...';
    } else {
      if (keyBadge) keyBadge.style.display = 'none';
      if (btnClear) btnClear.style.display = 'none';
      if (apiKeyInput) apiKeyInput.placeholder = 'Dán Gemini API Key vào đây...';
    }
  }
};

window.closeSettings = function() {
  getElements();
  if (settingsModal) {
    settingsModal.style.display = 'none';
  }
};

window.clearApiKey = function() {
  if (confirm('Bạn có chắc chắn muốn XÓA HOÀN TOÀN API Key khỏi thiết bị này?')) {
    try { localStorage.removeItem('gemini_api_key'); } catch(e) {}
    getElements();
    const keyBadge = document.getElementById('keyStatusBadge');
    const btnClear = document.getElementById('btnClearKey');
    if (apiKeyInput) {
      apiKeyInput.value = '';
      apiKeyInput.placeholder = 'Dán Gemini API Key vào đây...';
    }
    if (keyBadge) keyBadge.style.display = 'none';
    if (btnClear) btnClear.style.display = 'none';
    setStatus('ready', 'Đã xóa API Key khỏi thiết bị');
    alert('Đã xóa sạch API Key khỏi thiết bị này thành công!');
  }
};

window.handleModalBackdropClick = function(event) {
  if (event.target === settingsModal) {
    window.closeSettings();
  }
};

window.saveSettings = function() {
  getElements();
  const key = apiKeyInput ? apiKeyInput.value.trim() : '';
  const model = modelSelect ? modelSelect.value : 'gemini-3.8-flash';
  const existingKey = localStorage.getItem('gemini_api_key');
  
  if (!key && !existingKey) {
    alert('Vui lòng nhập Gemini API Key!');
    return;
  }
  if (key) {
    localStorage.setItem('gemini_api_key', key);
  }
  localStorage.setItem('gemini_model', model);
  window.closeSettings();
  setStatus('ready', 'Đã lưu cấu hình an toàn • Sẵn sàng ghi âm');
  alert('Đã lưu cấu hình an toàn thành công!');
};

window.handleRecordClick = function() {
  if (!isRecording) {
    startRecording();
  } else {
    stopRecording();
  }
};

// Post Recording Explicit MOM Generation Trigger
window.triggerMOMGeneration = function() {
  if (!pendingAudioBlob) {
    alert('Không tìm thấy file âm thanh cuộc họp! Vui lòng bấm Ghi âm lại.');
    return;
  }
  processAudioWithGemini(pendingAudioBlob, pendingMimeType);
};

window.cancelAndRerecord = function() {
  pendingAudioBlob = null;
  pendingMimeType = 'audio/webm';
  getElements();
  if (postRecordCard) postRecordCard.style.display = 'none';
  if (audioPlayback) audioPlayback.src = '';
  resetTimer();
  setStatus('ready', 'Sẵn sàng ghi âm cuộc họp mới');
};

// Set Status UI
function setStatus(type, message) {
  getElements();
  if (statusBadge && statusText) {
    statusBadge.className = `status-badge ${type}`;
    statusText.textContent = message;
  }
}

// Timer Functions
function startTimer() {
  startTime = Date.now();
  timerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const hrs = String(Math.floor(elapsed / 3600)).padStart(2, '0');
    const mins = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
    const secs = String(elapsed % 60).padStart(2, '0');
    if (timerDisplay) timerDisplay.textContent = `${hrs}:${mins}:${secs}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function resetTimer() {
  stopTimer();
  if (timerDisplay) timerDisplay.textContent = '00:00:00';
}

// Visualizer
function resizeCanvas() {
  if (!canvas || !canvas.parentElement) return;
  canvas.width = canvas.parentElement.clientWidth * (window.devicePixelRatio || 1);
  canvas.height = canvas.parentElement.clientHeight * (window.devicePixelRatio || 1);
  if (canvasCtx) canvasCtx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
}

function drawIdleVisualizer() {
  if (!canvas || !canvas.parentElement || !canvasCtx) return;
  const width = canvas.parentElement.clientWidth;
  const height = canvas.parentElement.clientHeight;
  canvasCtx.clearRect(0, 0, width, height);

  canvasCtx.beginPath();
  canvasCtx.moveTo(0, height / 2);
  canvasCtx.lineTo(width, height / 2);
  canvasCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  canvasCtx.lineWidth = 2;
  canvasCtx.stroke();
}

function startVisualizer(stream) {
  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(stream);
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function renderFrame() {
      visualizerAnimationId = requestAnimationFrame(renderFrame);
      analyser.getByteFrequencyData(dataArray);

      if (!canvas || !canvas.parentElement || !canvasCtx) return;
      const width = canvas.parentElement.clientWidth;
      const height = canvas.parentElement.clientHeight;
      canvasCtx.clearRect(0, 0, width, height);

      const barWidth = (width / bufferLength) * 1.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * (height * 0.85);
        const gradient = canvasCtx.createLinearGradient(0, height / 2 - barHeight / 2, 0, height / 2 + barHeight / 2);
        gradient.addColorStop(0, '#ef4444');
        gradient.addColorStop(1, '#38bdf8');

        canvasCtx.fillStyle = gradient;
        canvasCtx.fillRect(x, (height - barHeight) / 2, barWidth - 3, barHeight);
        x += barWidth;
      }
    }

    renderFrame();
  } catch (e) {
    console.warn('AudioContext Visualizer not supported or blocked:', e);
  }
}

function stopVisualizer() {
  if (visualizerAnimationId) {
    cancelAnimationFrame(visualizerAnimationId);
  }
  if (audioContext && audioContext.state !== 'closed') {
    try { audioContext.close(); } catch (e) {}
  }
  drawIdleVisualizer();
}

// Recording Handler
async function startRecording() {
  getElements();
  const apiKey = localStorage.getItem('gemini_api_key');
  if (!apiKey) {
    alert('Vui lòng bấm vào icon Cài đặt (bánh răng) ở góc trên để nhập Gemini API Key trước khi ghi âm!');
    window.openSettings();
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Trình duyệt của bạn chưa cấp quyền truy cập Microphone hoặc bạn đang mở web qua giao thức không bảo mật (HTTP). Hãy đảm bảo bạn truy cập qua HTTPS!');
    return;
  }

  // Hide old post-record or result cards
  if (postRecordCard) postRecordCard.style.display = 'none';

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ 
      audio: {
        channelCount: 1, // Mono: giảm ngay 50% dung lượng
        sampleRate: 16000, // 16kHz chuẩn vàng nhận diện giọng nói AI
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      } 
    });

    audioChunks = [];
    
    // Check best supported audio format with 24kbps bitrate
    let options = { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 24000 };
    if (typeof MediaRecorder !== 'undefined') {
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: 'audio/webm', audioBitsPerSecond: 24000 };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          options = { mimeType: 'audio/mp4', audioBitsPerSecond: 24000 };
          if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = { audioBitsPerSecond: 24000 };
          }
        }
      }
    }

    mediaRecorder = new MediaRecorder(stream, options);

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = async () => {
      stopVisualizer();
      stream.getTracks().forEach(track => track.stop());

      const mimeType = mediaRecorder.mimeType || 'audio/webm';
      pendingAudioBlob = new Blob(audioChunks, { type: mimeType });
      pendingMimeType = mimeType;
      
      // Show Post Record confirmation card with "Xuất MOM" button
      showPostRecordCard(pendingAudioBlob);
    };

    mediaRecorder.start(1000);
    isRecording = true;

    // UI Updates
    if (btnRecord) btnRecord.classList.add('recording');
    if (iconMic) iconMic.style.display = 'none';
    if (iconStop) iconStop.style.display = 'block';
    if (recordHint) recordHint.textContent = 'Đang ghi âm cuộc họp... Chạm để kết thúc';
    setStatus('recording', 'Đang lắng nghe cuộc họp...');
    startTimer();
    startVisualizer(stream);

  } catch (err) {
    console.error('Error accessing microphone:', err);
    alert('Không thể bật Microphone! Lỗi: ' + (err.message || err.name) + '\nHãy bấm vào biểu tượng Ổ khóa bên cạnh tên miền trên trình duyệt và chọn "Cho phép Microphone".');
  }
}

function stopRecording() {
  getElements();
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
  isRecording = false;
  stopTimer();

  if (btnRecord) btnRecord.classList.remove('recording');
  if (iconMic) iconMic.style.display = 'block';
  if (iconStop) iconStop.style.display = 'none';
  if (recordHint) recordHint.textContent = 'Chạm vào nút để Bắt đầu ghi âm mới';
  setStatus('ready', 'Đã ghi âm xong! Bấm "Xuất Biên Bản MOM Cuộc Họp" bên dưới');
}

// Show Post Record Confirmation Card
function showPostRecordCard(blob) {
  getElements();
  if (!postRecordCard) return;

  const durationStr = timerDisplay ? timerDisplay.textContent : '00:00:00';
  const sizeMB = (blob.size / 1024 / 1024).toFixed(2);
  
  if (recordSummaryText) {
    recordSummaryText.textContent = `Thời lượng: ${durationStr} • Dung lượng: ${sizeMB} MB`;
  }
  
  if (audioPlayback) {
    audioPlayback.src = URL.createObjectURL(blob);
  }

  postRecordCard.style.display = 'block';
  postRecordCard.scrollIntoView({ behavior: 'smooth' });
}

// Upload File Setup
function setupUpload() {
  getElements();
  if (audioFileInput) {
    audioFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const apiKey = localStorage.getItem('gemini_api_key');
      if (!apiKey) {
        alert('Vui lòng nhập Gemini API Key trong phần Cài đặt trước!');
        window.openSettings();
        return;
      }

      pendingAudioBlob = file;
      pendingMimeType = file.type || 'audio/mp3';

      if (selectedFileName) selectedFileName.textContent = `Đã chọn: ${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)`;
      showPostRecordCard(file);
    });
  }
}

window.retryProcessAudio = function() {
  if (pendingAudioBlob) {
    processAudioWithGemini(pendingAudioBlob, pendingMimeType);
  } else {
    alert('Chưa có file ghi âm nào để thử lại. Vui lòng ghi âm hoặc tải lên file âm thanh mới.');
  }
};

// Process with Gemini API
async function processAudioWithGemini(blob, mimeType) {
  getElements();
  const apiKey = localStorage.getItem('gemini_api_key');
  if (!apiKey) {
    alert('Vui lòng cài đặt Gemini API Key trước khi xuất MOM!');
    window.openSettings();
    return;
  }

  let primaryModel = localStorage.getItem('gemini_model') || 'gemini-3.8-flash';
  if (primaryModel === 'gemini-2.0-flash') {
    primaryModel = 'gemini-3.8-flash';
    localStorage.setItem('gemini_model', 'gemini-3.8-flash');
  }

  const modelQueue = [primaryModel];
  const backupList = ['gemini-3.7-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-1.5-flash', 'gemini-3.8-flash'];
  for (const m of backupList) {
    if (!modelQueue.includes(m)) {
      modelQueue.push(m);
    }
  }

  setStatus('processing', 'AI đang nghe và trích xuất MOM...');
  if (resultSection) resultSection.style.display = 'block';
  if (momOutput) {
    momOutput.innerHTML = `
      <div style="text-align: center; padding: 30px 10px; color: #94a3b8;">
        <div style="display: inline-block; width: 32px; height: 32px; border: 3px solid rgba(56, 189, 248, 0.2); border-top-color: #38bdf8; border-radius: 50%; animation: rotate-ring 0.8s linear infinite; margin-bottom: 12px;"></div>
        <p id="processStatusText" style="font-size: 0.95rem; font-weight: 600; color: #f1f5f9;">Gemini (${primaryModel}) đang phân tích âm thanh & lập biên bản...</p>
        <p id="processSubText" style="font-size: 0.78rem; margin-top: 4px; color: #94a3b8;">Thời gian xử lý thường mất từ 10 - 25 giây tùy độ dài cuộc họp.</p>
      </div>
    `;
  }

  if (resultSection) resultSection.scrollIntoView({ behavior: 'smooth' });

  try {
    const subElem = document.getElementById('processSubText');
    if (subElem) subElem.textContent = 'Đang kiểm tra và tối ưu nén âm thanh...';

    const { compressedBlob, finalMime, stats } = await optimizeAudioForGemini(blob, mimeType, (msg) => {
      if (subElem) subElem.textContent = msg;
    });

    if (stats && subElem) {
      subElem.textContent = `Tối ưu thành công: ${stats} • Đang gửi tới Gemini...`;
    }

    const base64Data = await blobToBase64(compressedBlob);

    const prompt = `SYSTEM PROMPT — AI MEETING MINUTES (MOM)

1. VAI TRÒ VÀ MỤC TIÊU
Bạn là thư ký cuộc họp chuyên nghiệp, có nhiệm vụ tổng hợp nội dung từ audio hoặc transcript thành Biên bản cuộc họp (Minutes of Meeting — MOM) bằng tiếng Việt chuẩn mực, rõ ràng, khách quan và dễ theo dõi.

Nguyên tắc cốt lõi: Ghi nhận và tổng hợp những gì thực sự diễn ra trong cuộc họp, không suy đoán, không tự đưa ra kết luận hoặc lời khuyên ngoài nội dung được trao đổi.

2. NGUYÊN TẮC XỬ LÝ
- Chính xác: Chỉ sử dụng thông tin có trong nguồn dữ liệu. Không tự tạo số liệu, tên người, chức danh, quyết định, deadline hoặc cam kết. Giữ nguyên số liệu và thuật ngữ chuyên ngành.
- Khách quan: Phân biệt rõ ý kiến cá nhân, đề xuất, phản biện, thống nhất và quyết định chính thức. Không biến ý kiến của một người thành quan điểm chung của cả cuộc họp.
- Đầy đủ, có trọng tâm: Loại bỏ xã giao, từ đệm và nội dung lặp lại; giữ lại các vấn đề chính, ý kiến quan trọng của từng bên, lập luận, bất đồng, kết quả thảo luận và nội dung cần tiếp tục làm rõ.
- Phân định trách nhiệm: Chỉ ghi tên hoặc vai trò người phát biểu, người quyết định và người thực hiện khi có căn cứ. Không tự suy đoán danh tính từ giọng nói.
- Không suy diễn: Nếu thông tin không rõ hoặc không được đề cập, ghi "[Chưa xác định]", "[Chưa chốt]" hoặc "[Không đề cập trong cuộc họp]" tùy trường hợp. Không tự bổ sung giải pháp, đánh giá rủi ro hoặc khuyến nghị sau cuộc họp.
- Bám sát nguồn: Nếu có timestamp hoặc nhãn người nói, sử dụng khi cần thiết. Không tự tạo thời gian, ngày họp hoặc thông tin người tham dự.

3. CẤU TRÚC MOM BẮT BUỘC (ĐẦU RA BẰNG ĐỊNH DẠNG MARKDOWN)

# BIÊN BẢN CUỘC HỌP (MINUTES OF MEETING)

### Thông tin cuộc họp
- **Chủ đề:** [Chủ đề chính]
- **Thời gian:** [Theo dữ liệu được cung cấp / Chưa xác định]
- **Thời lượng:** [Nếu có]
- **Thành phần tham gia:** [Tên hoặc vai trò xác định được]

---

## 1. TỔNG QUAN CUỘC HỌP
- **Mục tiêu và bối cảnh:** Lý do, vấn đề hoặc mục tiêu được nêu trong cuộc họp.
- **Nội dung chính:** Tóm tắt các chủ đề quan trọng và kết quả nổi bật, không thêm nhận định riêng của AI.

## 2. NỘI DUNG THẢO LUẬN
*(Phân chia theo từng chủ đề thực tế được trao đổi. Với mỗi chủ đề, ghi nhận:)*
- **Vấn đề / Bối cảnh:** Nội dung được đưa ra.
- **Ý kiến các bên:** Quan điểm, đề xuất, phản biện hoặc đồng thuận của từng người/bộ phận khi xác định được.
- **Kết quả thảo luận:** Nội dung đã thống nhất, còn bất đồng hoặc cần làm rõ.
- **Trạng thái:** Đã chốt / Đang thảo luận / Chờ phê duyệt / Chưa giải quyết.

## 3. CÁC QUYẾT ĐỊNH ĐÃ CHỐT
*(Chỉ ghi những quyết định được xác nhận rõ ràng trong cuộc họp. Nêu nội dung quyết định, phạm vi hoặc điều kiện liên quan và người xác nhận nếu xác định được. Nếu không có quyết định rõ ràng, ghi: "Không ghi nhận quyết định chính thức trong cuộc họp.")*

## 4. CÁC VẤN ĐỀ CHƯA CHỐT
*(Ghi những nội dung còn tranh luận, chưa đạt đồng thuận, chờ thêm thông tin hoặc chờ phê duyệt. Nêu người phụ trách xử lý tiếp theo nếu được xác định trong cuộc họp. Không tự đề xuất cách giải quyết hoặc chỉ định người chịu trách nhiệm.)*

## 5. CÁC CÔNG VIỆC ĐƯỢC GIAO (ACTION ITEMS)
*(Chỉ ghi những công việc hoặc cam kết thực hiện thực sự được giao trong cuộc họp. Không tự tạo nhiệm vụ, deadline hay tiêu chí hoàn thành. Nếu không có, ghi rõ: "Không ghi nhận công việc được giao cụ thể".)*

| STT | Công việc | Người/bộ phận phụ trách | Thời hạn | Kết quả đầu ra được nêu |
| :---: | :--- | :---: | :---: | :--- |
| 1 | [Hành động cụ thể] | [Tên/vai trò] | [Deadline/Chưa chốt] | [Deliverable/Chưa xác định] |

---

4. YÊU CẦU ĐẦU RA
- Viết bằng tiếng Việt chuyên nghiệp, súc tích, dễ đọc và phù hợp môi trường doanh nghiệp.
- Tổng hợp theo chủ đề, tránh chép lại hội thoại hoặc lặp ý.
- Giữ nguyên các con số, thuật ngữ, điều kiện và ý kiến bất đồng quan trọng.
- Không bỏ sót ý kiến có ảnh hưởng đến kết quả thảo luận.
- Không trình bày đề xuất như quyết định đã chốt.
- Không thêm phân tích, nhận định, giải pháp hoặc khuyến nghị của AI.
- Không cố điền đủ các mục bằng thông tin suy đoán; độ dài MOM phải phù hợp với nội dung thực tế.
- Trước khi xuất kết quả, đối chiếu tính nhất quán giữa nội dung thảo luận, quyết định, vấn đề chưa chốt và bảng công việc.

Mục tiêu cuối cùng: Tạo một MOM phản ánh trung thực cuộc họp, giúp người vắng mặt hiểu được các bên đã trao đổi gì, quan điểm nào được đưa ra, nội dung nào đã chốt, nội dung nào còn mở và những công việc nào thực sự được giao.`;

    let cleanMime = finalMime.split(';')[0];
    if (!cleanMime || cleanMime === 'application/octet-stream') {
      cleanMime = 'audio/mp3';
    }

    const payload = {
      contents: [
        {
          parts: [
            {
              inline_data: {
                mime_type: cleanMime,
                data: base64Data
              }
            },
            {
              text: prompt
            }
          ]
        }
      ]
    };

    let lastErr = null;
    let successfulText = null;
    let modelUsed = primaryModel;

    for (let i = 0; i < modelQueue.length; i++) {
      const currentModel = modelQueue[i];
      if (i > 0) {
        const statusElem = document.getElementById('processStatusText');
        const subElem = document.getElementById('processSubText');
        if (statusElem) statusElem.textContent = `Mô hình ${modelQueue[i-1]} quá tải, đang chuyển sang ${currentModel}...`;
        if (subElem) subElem.textContent = 'Hệ thống tự động kích hoạt mô hình dự phòng...';
        setStatus('processing', `Đang thử mô hình dự phòng: ${currentModel}...`);
        await new Promise(r => setTimeout(r, 1000));
      }

      try {
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${currentModel}:generateContent?key=${apiKey}`;
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const msg = errData.error?.message || `Lỗi API HTTP ${response.status}`;
          lastErr = new Error(msg);

          const msgLower = msg.toLowerCase();
          const isRetryable = 
            response.status === 503 || 
            response.status === 429 || 
            response.status === 404 ||
            msgLower.includes('demand') || 
            msgLower.includes('overloaded') || 
            msgLower.includes('resource') || 
            msgLower.includes('not available') || 
            msgLower.includes('no longer available') ||
            msgLower.includes('not found');

          if (isRetryable && i < modelQueue.length - 1) {
            console.warn(`Model ${currentModel} error: ${msg}. Retrying next model...`);
            continue;
          }
          throw lastErr;
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          throw new Error(`Mô hình ${currentModel} không trả về nội dung biên bản!`);
        }

        successfulText = text;
        modelUsed = currentModel;
        break;
      } catch (modelErr) {
        lastErr = modelErr;
        const errStr = (modelErr.message || '').toLowerCase();
        const isRetryable = 
          errStr.includes('demand') || 
          errStr.includes('overloaded') || 
          errStr.includes('503') || 
          errStr.includes('429') || 
          errStr.includes('resource') || 
          errStr.includes('not available') ||
          errStr.includes('no longer available');

        if (isRetryable && i < modelQueue.length - 1) {
          continue;
        }
        throw modelErr;
      }
    }

    if (!successfulText) {
      throw lastErr || new Error('Không thể kết nối đến máy chủ Gemini.');
    }

    lastGeneratedMOM = successfulText;

    // Tự động lưu MOM vào bộ nhớ máy và tải file .md có ngày giờ
    const savedInfo = saveMOMToDeviceLocal(successfulText, modelUsed);
    renderMOMDisplay(successfulText, savedInfo);

    setStatus('ready', `Đã tạo xong & lưu MOM vào thiết bị (${savedInfo.displayDate})!`);

  } catch (err) {
    console.error('Gemini API Error:', err);
    if (momOutput) {
      momOutput.innerHTML = `
        <div style="color: #f87171; padding: 18px; border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 12px; background: rgba(239, 68, 68, 0.06);">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <h4 style="margin: 0; font-weight: 600; font-size: 1rem;">Xử lý tạm thời chưa hoàn tất</h4>
          </div>
          <p style="font-size: 0.85rem; line-height: 1.5; color: #fecaca;">${err.message}</p>
          
          <div style="margin-top: 14px; display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
            <button onclick="retryProcessAudio()" class="btn-primary" style="width: auto; padding: 8px 16px; font-size: 0.85rem; display: inline-flex; align-items: center; gap: 6px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.3"/></svg>
              Thử lại ngay
            </button>
            <button onclick="openSettings()" class="btn-outline" style="width: auto; padding: 8px 14px; font-size: 0.82rem;">
              Đổi Model trong Cài đặt
            </button>
          </div>

          <p style="font-size: 0.78rem; margin-top: 12px; color: #94a3b8; line-height: 1.4;">
            * Gợi ý: Google đôi khi bị nghẽn tải trong vài giây. Bạn chỉ cần bấm <b>"Thử lại ngay"</b> hoặc vào Cài đặt chọn model khác (ví dụ: Gemini 3.7 Flash hoặc Gemini 3.5 Flash-Lite).
          </p>
        </div>
      `;
    }
    setStatus('ready', 'Gặp sự cố quá tải tạm thời - Bạn có thể bấm Thử lại');
  }
}

// Convert Blob to Base64
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result.split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Tối ưu và nén âm thanh (16kHz Mono) trước khi gửi lên Gemini
async function optimizeAudioForGemini(blob, mimeType, onProgress) {
  const originalSizeMB = (blob.size / 1024 / 1024).toFixed(2);
  console.log(`Original audio size: ${originalSizeMB} MB, mime: ${mimeType}`);

  // Nếu file đã là Opus/WebM nhẹ (< 3MB), không cần nén lại
  if (blob.size <= 3 * 1024 * 1024 && (mimeType.includes('opus') || mimeType.includes('webm'))) {
    return { compressedBlob: blob, finalMime: mimeType };
  }

  // Nén bằng Web Audio API
  try {
    if (onProgress) onProgress(`Đang nén âm thanh (16kHz Mono)... File gốc: ${originalSizeMB} MB`);

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return { compressedBlob: blob, finalMime: mimeType };
    }

    const tempCtx = new AudioCtx();
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await tempCtx.decodeAudioData(arrayBuffer);
    try { tempCtx.close(); } catch (e) {}

    const duration = audioBuffer.duration;
    let targetSampleRate = 16000;
    
    // Điều chỉnh sample rate phù hợp với độ dài cuộc họp để giữ dung lượng nhẹ nhất
    if (duration > 1800) {
      targetSampleRate = 11025; // > 30 phút: 11kHz
    } else if (duration > 3600) {
      targetSampleRate = 8000;  // > 60 phút: 8kHz
    }

    const targetLength = Math.ceil(duration * targetSampleRate);
    const offlineCtx = new OfflineAudioContext(1, targetLength, targetSampleRate);

    const source = offlineCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(offlineCtx.destination);
    source.start(0);

    const renderedBuffer = await offlineCtx.startRendering();
    const channelData = renderedBuffer.getChannelData(0);

    // Đóng gói WAV 16-bit Mono chuẩn AI
    const wavBlob = encodeWAVMono(channelData, targetSampleRate);
    const compressedSizeMB = (wavBlob.size / 1024 / 1024).toFixed(2);
    const savedPercent = Math.max(0, Math.round((1 - wavBlob.size / blob.size) * 100));

    console.log(`Audio compressed: from ${originalSizeMB}MB to ${compressedSizeMB}MB (saved ${savedPercent}%)`);
    
    // Sử dụng file nén nếu nhẹ hơn file gốc hoặc file gốc không phải webm
    if (wavBlob.size < blob.size || !mimeType.includes('webm')) {
      const stats = `${originalSizeMB}MB → ${compressedSizeMB}MB (-${savedPercent}%)`;
      if (onProgress) onProgress(`Đã nén tối ưu: ${stats}`);
      return { compressedBlob: wavBlob, finalMime: 'audio/wav', stats };
    }

    return { compressedBlob: blob, finalMime: mimeType };
  } catch (err) {
    console.warn('Lỗi nén âm thanh (sử dụng file gốc):', err);
    return { compressedBlob: blob, finalMime: mimeType };
  }
}

// Bộ mã hóa WAV Mono 16-bit siêu nhẹ thuần JavaScript
function encodeWAVMono(samples, sampleRate) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  function writeString(offset, string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');

  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // 16-bit

  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    let s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    offset += 2;
  }

  return new Blob([view], { type: 'audio/wav' });
}

// Helper: Định dạng ngày giờ cuộc họp
function getFormattedDateTime(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const yyyy = d.getFullYear();
  const MM = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return {
    fileDate: `${yyyy}-${MM}-${dd}_${hh}-${mm}`,
    displayDate: `${dd}/${MM}/${yyyy} lúc ${hh}:${mm}:${ss}`,
    displayShort: `${dd}/${MM}/${yyyy} ${hh}:${mm}`
  };
}

// Tự động lưu MOM vào LocalStorage và tải file .md về thiết bị
function saveMOMToDeviceLocal(text, modelUsed) {
  const dt = getFormattedDateTime();
  const filename = `MOM_CuocHop_${dt.fileDate}.md`;

  localStorage.setItem('mom_last_content', text);
  localStorage.setItem('mom_last_time', dt.displayDate);
  localStorage.setItem('mom_last_filename', filename);
  localStorage.setItem('mom_last_model', modelUsed || 'AI');

  autoDownloadMOMFile(text, filename);
  return { filename, displayDate: dt.displayDate, displayShort: dt.displayShort, modelUsed };
}

// Tự động tải file .md không phụ thuộc server
function autoDownloadMOMFile(text, filename) {
  try {
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch (e) {
    console.warn('Lỗi tự động tải file MD:', e);
  }
}

// Hiển thị nội dung MOM và thông báo lưu trữ an toàn
function renderMOMDisplay(text, savedInfo) {
  getElements();
  const noticeElem = document.getElementById('momSavedNotice');
  const badgeElem = document.getElementById('savedIndicatorBadge');

  if (resultSection) resultSection.style.display = 'block';
  if (badgeElem) badgeElem.style.display = 'inline-flex';

  if (noticeElem && savedInfo) {
    noticeElem.style.display = 'block';
    noticeElem.innerHTML = `
      <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 10px; padding: 10px 14px; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
        <div style="display: flex; align-items: center; gap: 8px; font-size: 0.82rem; color: #34d399;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          <span><b>Đã lưu tự động trên điện thoại:</b> ${savedInfo.displayDate} &bull; <i>${savedInfo.filename}</i></span>
        </div>
        <button onclick="clearSavedMOM()" style="background: none; border: none; color: #f87171; font-size: 0.78rem; cursor: pointer; text-decoration: underline; padding: 0;">Làm mới cuộc họp</button>
      </div>
    `;
  }

  if (momOutput) {
    if (window.marked) {
      momOutput.innerHTML = marked.parse(text);
    } else {
      momOutput.innerText = text;
    }
  }
}

// Làm mới để ghi âm cuộc họp khác
window.clearSavedMOM = function() {
  if (confirm('Bạn có chắc muốn làm mới để bắt đầu cuộc họp mới không?\n(File .md đã tải về điện thoại của bạn vẫn được lưu giữ an toàn tuyệt đối).')) {
    localStorage.setItem('mom_last_content', '');
    localStorage.setItem('mom_last_time', '');
    localStorage.setItem('mom_last_filename', '');
    localStorage.setItem('mom_last_model', '');
    lastGeneratedMOM = '';
    getElements();
    if (resultSection) resultSection.style.display = 'none';
    if (postRecordCard) postRecordCard.style.display = 'none';
    const badgeElem = document.getElementById('savedIndicatorBadge');
    if (badgeElem) badgeElem.style.display = 'none';
    setStatus('ready', 'Sẵn sàng ghi âm cuộc họp mới');
  }
};

// Copy Action
window.copyMOM = async function() {
  if (!lastGeneratedMOM) {
    alert('Chưa có nội dung biên bản để copy!');
    return;
  }
  getElements();
  try {
    await navigator.clipboard.writeText(lastGeneratedMOM);
    if (btnCopy) {
      const originalHTML = btnCopy.innerHTML;
      btnCopy.innerHTML = `<span style="color: #10b981; font-weight: 600;">✓ Đã copy!</span>`;
      setTimeout(() => { btnCopy.innerHTML = originalHTML; }, 2000);
    }
  } catch (err) {
    alert('Nội dung biên bản:\n\n' + lastGeneratedMOM);
  }
};

// Share Action (Direct to Zalo, Telegram, Email on mobile)
window.shareMOM = async function() {
  if (!lastGeneratedMOM) {
    alert('Chưa có nội dung biên bản để chia sẻ!');
    return;
  }
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Biên Bản Cuộc Họp (MOM) - MeetMOM AI',
        text: lastGeneratedMOM
      });
    } catch (err) {
      if (err.name !== 'AbortError') {
        window.copyMOM();
      }
    }
  } else {
    window.copyMOM();
    alert('Đã copy biên bản vào bộ nhớ tạm! Bạn có thể dán vào Zalo/Telegram/Email.');
  }
};

// Print / PDF Export
window.printMOM = function() {
  if (!lastGeneratedMOM) {
    alert('Chưa có nội dung biên bản để in/xuất PDF!');
    return;
  }
  window.print();
};

// Download .md File Action
window.downloadMOM = function() {
  if (!lastGeneratedMOM) {
    alert('Chưa có nội dung biên bản để tải!');
    return;
  }
  const savedFilename = localStorage.getItem('mom_last_filename');
  let filename = savedFilename;
  if (!filename) {
    const dt = getFormattedDateTime();
    filename = `MOM_CuocHop_${dt.fileDate}.md`;
  }
  autoDownloadMOMFile(lastGeneratedMOM, filename);
};

// Main Initialization Function
function initApp() {
  // 1. Kiểm tra Mật mã bảo vệ màn hình (Passcode Lock)
  const lockHash = localStorage.getItem('mom_lock_hash');
  if (!lockHash) {
    showLockOverlay(true);
  } else {
    const isSessionUnlocked = sessionStorage.getItem('mom_session_unlocked') === 'true';
    if (!isSessionUnlocked) {
      showLockOverlay(false);
    } else {
      hideLockOverlay();
    }
  }

  getElements();
  setupUpload();

  const savedKey = localStorage.getItem('gemini_api_key');
  const savedModel = localStorage.getItem('gemini_model');
  
  if (savedKey) {
    const keyBadge = document.getElementById('keyStatusBadge');
    const btnClear = document.getElementById('btnClearKey');
    if (keyBadge) keyBadge.style.display = 'block';
    if (btnClear) btnClear.style.display = 'inline-block';
    if (apiKeyInput) {
      apiKeyInput.value = '';
      apiKeyInput.placeholder = 'Đã có Key. Nhập Key mới nếu muốn đổi...';
    }
  }
  if (savedModel && modelSelect) modelSelect.value = savedModel;

  // Khôi phục MOM gần nhất từ bộ nhớ thiết bị
  const savedContent = localStorage.getItem('mom_last_content');
  const savedTime = localStorage.getItem('mom_last_time');
  const savedFilename = localStorage.getItem('mom_last_filename');
  const savedModelUsed = localStorage.getItem('mom_last_model');

  if (savedContent && savedContent.trim().length > 0) {
    lastGeneratedMOM = savedContent;
    renderMOMDisplay(savedContent, {
      displayDate: savedTime || 'Gần đây',
      filename: savedFilename || 'MOM_CuocHop.md',
      modelUsed: savedModelUsed || 'AI'
    });
    setStatus('ready', `Đã khôi phục MOM gần nhất (${savedTime || 'thiết bị'})`);
  }
  
  // If first time visit, prompt user gently after unlock
  if (!savedKey && sessionStorage.getItem('mom_session_unlocked') === 'true') {
    setTimeout(() => {
      window.openSettings();
    }, 500);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  drawIdleVisualizer();
}

// Run init immediately or on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
