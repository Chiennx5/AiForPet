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
let lastGeneratedNotes = '';
let currentViewMode = 'mom';

let pendingAudioBlob = null;
let pendingMimeType = 'audio/webm';
let isDirectRecording = false;
let isAudioAutoSaved = false;

// IndexedDB Persistent Storage for Direct Recording Audit
const DB_NAME = 'MeetMOM_Storage';
const DB_VERSION = 1;
const STORE_NAME = 'audit_audio';

function openMomDB() {
  return new Promise((resolve) => {
    if (!window.indexedDB) return resolve(null);
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
}

async function saveAudioForAudit(blob, meta) {
  try {
    const db = await openMomDB();
    if (!db) return false;
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({
        id: 'last_meeting_audio',
        blob: blob,
        name: meta.filename,
        displayDate: meta.displayDate,
        mimeType: blob.type || 'audio/webm',
        savedAt: Date.now()
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (e) {
    console.warn('Lỗi lưu âm thanh vào IndexedDB:', e);
    return false;
  }
}

async function loadAuditAudio() {
  try {
    const db = await openMomDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get('last_meeting_audio');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (e) {
    return null;
  }
}

async function clearAuditAudio() {
  try {
    const db = await openMomDB();
    if (!db) return;
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete('last_meeting_audio');
  } catch (e) {}
}

function getAudioExtension(mimeType) {
  const m = (mimeType || '').toLowerCase();
  if (m.includes('mp4') || m.includes('m4a') || m.includes('aac')) return '.mp4';
  if (m.includes('wav')) return '.wav';
  if (m.includes('mp3') || m.includes('mpeg')) return '.mp3';
  if (m.includes('ogg')) return '.ogg';
  return '.webm';
}

function autoDownloadBlob(blob, filename) {
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (e) {
    console.warn('Lỗi auto download blob:', e);
  }
}

window.downloadCurrentAudio = function() {
  if (!pendingAudioBlob) {
    alert('Chưa có file âm thanh để tải về!');
    return;
  }
  const savedFilename = localStorage.getItem('mom_last_audio_filename');
  let filename = savedFilename;
  if (!filename) {
    const dt = getFormattedDateTime();
    const ext = getAudioExtension(pendingMimeType);
    filename = `GhiAm_CuocHop_${dt.fileDate}${ext}`;
  }
  autoDownloadBlob(pendingAudioBlob, filename);
};

function showAuditAudioPlayer(blob, filename) {
  const container = document.getElementById('auditAudioContainer');
  const player = document.getElementById('auditAudioPlayer');
  const label = document.getElementById('auditAudioLabel');
  const btnDownloadAudio = document.getElementById('btnDownloadAudio');

  if (player && blob) {
    player.src = URL.createObjectURL(blob);
  }
  if (label && filename) {
    label.textContent = `(${filename})`;
  }
  if (container) {
    container.style.display = 'block';
  }
  if (btnDownloadAudio) {
    btnDownloadAudio.style.display = 'inline-flex';
  }
}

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
  const savedHash = localStorage.getItem('mom_lock_hash');
  sessionStorage.removeItem('mom_session_unlocked');
  showLockOverlay(!savedHash);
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
  const savedHash = localStorage.getItem('mom_lock_hash');
  if (!savedHash) {
    window.closeSettings();
    showLockOverlay(true);
    return;
  }
  const current = prompt('Vui lòng nhập MẬT MÃ HIỆN TẠI để xác thực:');
  if (current === null) return;
  hashPasscode(current).then(currentHash => {
    if (currentHash !== savedHash) {
      alert('Mật mã hiện tại không đúng!');
      return;
    }
    window.closeSettings();
    showLockOverlay(true);
  });
};

window.removePasscodePrompt = function() {
  const savedHash = localStorage.getItem('mom_lock_hash');
  if (!savedHash) {
    alert('Tính năng mật mã bảo vệ hiện đang tắt sẵn.');
    updatePasscodeStatusInSettings();
    return;
  }
  const current = prompt('Nhập MẬT MÃ HIỆN TẠI để TẮT tính năng khóa màn hình:');
  if (current === null) return;
  hashPasscode(current).then(currentHash => {
    if (currentHash !== savedHash) {
      alert('Mật mã không đúng! Không thể tắt khóa.');
      return;
    }
    try { localStorage.removeItem('mom_lock_hash'); } catch(e) {}
    sessionStorage.setItem('mom_session_unlocked', 'true');
    alert('Đã tắt Mật mã bảo vệ thành công! Ứng dụng sẽ không yêu cầu mật mã khi mở.');
    updatePasscodeStatusInSettings();
  });
};

function updatePasscodeStatusInSettings() {
  const tag = document.getElementById('passcodeStatusTag');
  if (tag) {
    tag.className = 'tag';
    tag.style.background = 'rgba(239, 68, 68, 0.2)';
    tag.style.color = '#ef4444';
    tag.textContent = 'Đã bỏ qua';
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
  isDirectRecording = false;
  isAudioAutoSaved = false;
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

    mediaRecorder.onstop = () => {
      stopVisualizer();
      stream.getTracks().forEach(track => track.stop());

      const mimeType = mediaRecorder.mimeType || 'audio/webm';
      pendingAudioBlob = new Blob(audioChunks, { type: mimeType });
      pendingMimeType = mimeType;
      isDirectRecording = true;
      
      // TỰ ĐỘNG LƯU & TẢI FILE GHI ÂM VÀO MÁY LOCAL NGAY KHI KẾT THÚC GHI ÂM
      const dt = getFormattedDateTime();
      const ext = getAudioExtension(pendingMimeType);
      const audioFilename = `GhiAm_CuocHop_${dt.fileDate}${ext}`;
      localStorage.setItem('mom_last_audio_filename', audioFilename);

      // 1. Lưu trữ vĩnh viễn vào IndexedDB máy local
      saveAudioForAudit(pendingAudioBlob, { filename: audioFilename, displayDate: dt.displayDate });

      // 2. Tự động tải file âm thanh gốc về máy local
      autoDownloadBlob(pendingAudioBlob, audioFilename);
      isAudioAutoSaved = true;

      // Show Post Record confirmation card with "Xuất MOM" button
      showPostRecordCard(pendingAudioBlob, audioFilename);
    };

    mediaRecorder.start(1000);
    isRecording = true;
    isDirectRecording = true;
    isAudioAutoSaved = false;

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

// Chuẩn hóa MIME Type tương thích 100% với Google Gemini (Đặc biệt xử lý .m4a và audio/x-m4a trên iPhone)
function getSafeMimeType(blob, fallbackMime) {
  const name = (blob && blob.name ? blob.name : '').toLowerCase();
  let mime = (blob && blob.type ? blob.type : (fallbackMime || '')).toLowerCase().trim();

  // iOS Voice Memos & Safari: định dạng m4a thường có mime là audio/x-m4a hoặc rỗng
  if (name.endsWith('.m4a') || mime === 'audio/x-m4a' || mime === 'audio/m4a') {
    return 'audio/m4a';
  }
  if (name.endsWith('.mp3') || mime === 'audio/mp3' || mime === 'audio/mpeg' || mime === 'audio/x-mp3') {
    return 'audio/mp3';
  }
  if (name.endsWith('.wav') || mime === 'audio/wav' || mime === 'audio/x-wav' || mime === 'audio/wave') {
    return 'audio/wav';
  }
  if (name.endsWith('.aac') || mime === 'audio/aac' || mime === 'audio/x-aac') {
    return 'audio/aac';
  }
  if (name.endsWith('.ogg') || name.endsWith('.oga') || mime === 'audio/ogg' || mime === 'application/ogg') {
    return 'audio/ogg';
  }
  if (name.endsWith('.flac') || mime === 'audio/flac' || mime === 'audio/x-flac') {
    return 'audio/flac';
  }
  if (name.endsWith('.mp4') || mime === 'audio/mp4' || mime === 'video/mp4') {
    return 'audio/mp4';
  }
  if (name.endsWith('.mov') || mime === 'video/quicktime') {
    return 'video/quicktime';
  }
  if (name.endsWith('.webm') || mime.includes('webm')) {
    return 'audio/webm';
  }

  mime = mime.split(';')[0].trim();
  if (!mime || mime === 'application/octet-stream') {
    if (name.endsWith('.m4a')) return 'audio/m4a';
    if (name.endsWith('.wav')) return 'audio/wav';
    if (name.endsWith('.mp4')) return 'audio/mp4';
    return 'audio/mp3';
  }
  return mime;
}

// Show Post Record Confirmation Card
function showPostRecordCard(blob, autoSavedFilename) {
  getElements();
  if (!postRecordCard) return;

  const durationStr = timerDisplay ? timerDisplay.textContent : '00:00:00';
  const sizeMB = (blob.size / 1024 / 1024).toFixed(2);
  
  if (recordSummaryText) {
    recordSummaryText.textContent = `Thời lượng: ${durationStr !== '00:00:00' ? durationStr : 'Đang tính...'} • Dung lượng: ${sizeMB} MB`;
  }

  const notice = document.getElementById('recordSavedNotice');
  const nameHint = document.getElementById('savedAudioNameHint');
  if (notice && nameHint) {
    if (autoSavedFilename) {
      nameHint.textContent = autoSavedFilename;
      notice.style.display = 'flex';
    } else {
      notice.style.display = 'none';
    }
  }
  
  if (audioPlayback) {
    audioPlayback.src = URL.createObjectURL(blob);
    // Tự động tính thời lượng thực tế của file âm thanh tải lên (m4a, mp3...)
    audioPlayback.onloadedmetadata = () => {
      if (audioPlayback.duration && !isNaN(audioPlayback.duration) && audioPlayback.duration !== Infinity) {
        const totalSec = Math.floor(audioPlayback.duration);
        const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
        const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
        const secs = String(totalSec % 60).padStart(2, '0');
        if (recordSummaryText) {
          recordSummaryText.textContent = `Thời lượng: ${hrs}:${mins}:${secs} • Dung lượng: ${sizeMB} MB`;
        }
      }
    };
  }

  postRecordCard.style.display = 'block';
  if (typeof postRecordCard.scrollIntoView === 'function') postRecordCard.scrollIntoView({ behavior: 'smooth' });
}

// Upload File Setup
function setupUpload() {
  getElements();
  if (audioFileInput) {
    audioFileInput.addEventListener('click', () => {
      audioFileInput.value = ''; // Cho phép chọn lại cùng 1 file nếu cần
    });
    audioFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const apiKey = localStorage.getItem('gemini_api_key');
      if (!apiKey) {
        alert('Vui lòng nhập Gemini API Key trong phần Cài đặt trước!');
        window.openSettings();
        return;
      }

      pendingAudioBlob = file;
      pendingMimeType = getSafeMimeType(file, file.type || 'audio/m4a');
      isDirectRecording = false;

      if (selectedFileName) selectedFileName.textContent = `Đã chọn: ${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)`;
      showPostRecordCard(file, null);
    });
  }
}

// Tách 2 phần: Biên bản MOM và Bản Note Ghi Âm Chi Tiết
function parseMOMAndNotes(rawText) {
  if (!rawText) return { mom: '', notes: '' };
  const SPLIT_KEY = '===MEETMOM_NOTE_SPLIT===';
  if (rawText.includes(SPLIT_KEY)) {
    const parts = rawText.split(SPLIT_KEY);
    return {
      mom: parts[0].trim(),
      notes: parts[1].trim()
    };
  }

  // Dự phòng nếu mô hình tự đổi phân cách nhưng có tiêu đề Markdown
  const splitPattern = /(?:^|\n)(#+\s*(?:PHẦN 2[:\s]*|BẢN NOTE GHI ÂM|BẢN NOTE TRAO ĐỔI|NOTE CHI TIẾT|FULL MEETING NOTES)[\s\S]*)/i;
  const match = rawText.match(splitPattern);
  if (match && match.index > 50) {
    return {
      mom: rawText.substring(0, match.index).trim(),
      notes: match[1].trim()
    };
  }

  return {
    mom: rawText.trim(),
    notes: ''
  };
}

// Chuyển đổi chế độ xem: 'mom' | 'notes' | 'split'
function switchResultView(mode) {
  currentViewMode = mode;
  const appContainer = document.querySelector('.app-container');
  const resultContainer = document.getElementById('resultContentContainer');
  const tabMom = document.getElementById('tabBtnMom');
  const tabNotes = document.getElementById('tabBtnNotes');
  const tabSplit = document.getElementById('tabBtnSplit');
  const momCol = document.getElementById('momColumn');
  const notesCol = document.getElementById('notesColumn');
  const momHeader = document.getElementById('momColumnHeader');
  const notesHeader = document.getElementById('notesColumnHeader');

  if (tabMom) tabMom.classList.toggle('active', mode === 'mom');
  if (tabNotes) tabNotes.classList.toggle('active', mode === 'notes');
  if (tabSplit) tabSplit.classList.toggle('active', mode === 'split');

  if (mode === 'mom') {
    if (appContainer) appContainer.classList.remove('split-expanded');
    if (resultContainer) resultContainer.className = 'result-content-container view-mom';
    if (momCol) momCol.style.display = 'block';
    if (notesCol) notesCol.style.display = 'none';
    if (momHeader) momHeader.style.display = 'none';
    if (notesHeader) notesHeader.style.display = 'none';
  } else if (mode === 'notes') {
    if (appContainer) appContainer.classList.remove('split-expanded');
    if (resultContainer) resultContainer.className = 'result-content-container view-notes';
    if (momCol) momCol.style.display = 'none';
    if (notesCol) notesCol.style.display = 'block';
    if (momHeader) momHeader.style.display = 'none';
    if (notesHeader) notesHeader.style.display = 'none';
  } else if (mode === 'split') {
    if (appContainer) appContainer.classList.add('split-expanded');
    if (resultContainer) resultContainer.className = 'result-content-container view-split';
    if (momCol) momCol.style.display = 'block';
    if (notesCol) notesCol.style.display = 'block';
    if (momHeader) momHeader.style.display = 'flex';
    if (notesHeader) notesHeader.style.display = 'flex';
  }
}
window.switchResultView = switchResultView;

// Sao chép riêng từng phần
async function copySpecificSection(type) {
  const text = type === 'notes' ? lastGeneratedNotes : lastGeneratedMOM;
  const label = type === 'notes' ? 'Note chi tiết' : 'Biên bản MOM';
  if (!text) { alert(`Chưa có nội dung ${label}!`); return; }
  try {
    await navigator.clipboard.writeText(text);
    alert(`Đã sao chép ${label} vào bộ nhớ tạm!`);
  } catch (e) {
    alert(`Nội dung ${label}:\n\n` + text);
  }
}
window.copySpecificSection = copySpecificSection;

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

  if (resultSection && typeof resultSection.scrollIntoView === 'function') resultSection.scrollIntoView({ behavior: 'smooth' });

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

    const prompt = `SYSTEM PROMPT — AI EXECUTIVE MOM & CURATED MEETING NOTES

⚠️ NGUYÊN TẮC BẤT KHẢ XÂM PHẠM (QUAN TRỌNG NHẤT):
TRUNG THỰC TUYỆT ĐỐI VỚI NỘI DUNG CUỘC HỌP — KHÔNG BỊA ĐẶT THÊM BẤT KỲ THÔNG TIN NÀO
1. Nguồn dữ liệu duy nhất là âm thanh thực tế: Mọi thông tin, số liệu, tên người, quyết định, công việc phải xuất phát 100% từ lời nói trong cuộc họp.
2. KHÔNG ĐƯỢC LƯỢC BỎ Ý KIẾN CÁC BÊN: Phải tách bạch rõ từng người phát biểu / từng bên tham gia đã nói gì, ủng hộ điểm nào, phản biện điểm nào, đưa ra điều kiện hoặc số liệu gì (nếu không rõ tên thì đánh mã nhất quán \`[Người nói 1 - Vai trò]\`, \`[Người nói 2 - Vai trò]\`).
3. HÀNH ĐỘNG TIẾP THEO PHẢI XUẤT PHÁT TỪ QUYẾT ĐỊNH ĐÃ CHỐT (TRUY VẾT 1-1):
   - Mỗi quyết định đã chốt ở Mục 3 phải đánh mã \`[QĐ-01]\`, \`[QĐ-02]\`...
   - Mọi Action Item ở Mục 5 BẮT BUỘC phải trỏ về mã \`[QĐ-XX]\` hoặc phát ngôn giao việc/nhận việc rõ ràng trong audio.
   - CẤM TUYỆT ĐỐI AI tự sáng tác việc (như "Tiếp tục theo dõi", "Tổng hợp thêm", "Họp lại sau" nếu không ai nói). Các đề xuất chưa chốt phải đưa vào Mục 4, KHÔNG đưa vào Action Items.
   - Nếu cuộc họp không có việc giao cụ thể, BẮT BUỘC ghi rõ: "Không ghi nhận hành động tiếp theo cụ thể được giao từ các quyết định của cuộc họp".
   - Nếu thông tin không rõ hoặc chưa thống nhất, BẮT BUỘC ghi: \`[Chưa phân công]\`, \`[Chưa chốt trong cuộc họp]\` hoặc \`[Không đề cập]\`.

MỤC TIÊU ĐẦU RA:
Xuất đồng thời 2 PHẦN ĐỘC LẬP VÀ HOÀN CHỈNH, ngăn cách nhau DUY NHẤT bởi dòng phân cách chuẩn:
===MEETMOM_NOTE_SPLIT===

---
PHẦN 1: BIÊN BẢN ĐIỀU HÀNH CUỘC HỌP (EXECUTIVE MOM)
(Đầy đủ lập trường các bên, bám sát quyết định thực tế 100%)

# BIÊN BẢN CUỘC HỌP (MINUTES OF MEETING)

### 📌 THÔNG TIN CUỘC HỌP
- **Chủ đề:** [Chủ đề chính được thảo luận trong cuộc họp]
- **Thời gian & Thời lượng:** [Theo dữ liệu âm thanh / Chưa đề cập]
- **Thành phần tham gia & Mã nhận diện:** [Tên hoặc mã vai trò thực tế của toàn bộ những người phát biểu trong âm thanh]

---

### 1. TỔNG QUAN CUỘC HỌP
- **Mục tiêu & Bối cảnh:** Lý do hoặc vấn đề thực tế được nêu trong cuộc họp.
- **Tóm lược kết quả:** Tóm tắt các thống nhất lớn thực sự đạt được và điểm còn vướng (không suy đoán).

---

### 2. CHI TIẾT THẢO LUẬN & Ý KIẾN CÁC BÊN THAM GIA
*(Trình bày đầy đủ theo từng vấn đề thực tế được đưa ra bàn bạc, có kèm mã [Tham chiếu Chặng X])*

#### 2.1. [Tên Chủ đề 1] — *[Tham chiếu Chặng 1]*
- **Vấn đề đưa ra:** [Ai khởi xướng và đặt câu hỏi/bài toán cụ thể gì].
- **Ý kiến chi tiết của từng bên:**
  * **[Tên / Mã người nói A - Vai trò]:** Quan điểm, đề xuất, lập luận và số liệu thực tế nào?
  * **[Tên / Mã người nói B - Vai trò]:** Đồng tình hay phản biện điểm gì? Lo ngại/điều kiện kèm theo?
- **Dữ kiện, con số & điều kiện:** [Giữ nguyên 100% con số, KPI, chi phí, mốc ngày].
- **Kết luận chủ đề 2.1:** [Đã thống nhất gì / Vẫn bảo lưu ý kiến gì / Trạng thái: Đã chốt / Còn mở].

#### 2.2. [Tên Chủ đề 2] — *[Tham chiếu Chặng 2]*
*(Áp dụng cấu trúc tương tự cho các chủ đề tiếp theo)*

---

### 3. CÁC QUYẾT ĐỊNH ĐÃ CHỐT CHÍNH THỨC
*(Chỉ ghi những quyết định được các bên xác nhận rõ ràng bằng lời nói. Nếu không có quyết định nào được chốt, ghi rõ: "Không ghi nhận quyết định chính thức trong cuộc họp")*

| Mã QĐ | Nội dung quyết định đã chốt | Điều kiện / Phạm vi áp dụng | Bên xác nhận chốt |
| :---: | :--- | :--- | :---: |
| **[QĐ-01]** | [Nội dung chốt cụ thể] | [Điều kiện đi kèm hoặc "Không nêu"] | [Người/bên chốt] |

---

### 4. CÁC VẤN ĐỀ CHƯA CHỐT / CÒN Ý KIẾN KHÁC BIỆT
*(Chỉ ghi những nội dung thực tế còn tranh luận, chưa đạt đồng thuận hoặc các bên thống nhất chờ thêm dữ liệu/phê duyệt. Nêu người theo dõi nếu có chỉ định)*

---

### 5. HÀNH ĐỘNG TIẾP THEO (ACTION ITEMS — XUẤT PHÁT TỪ QUYẾT ĐỊNH)
*(Chỉ ghi các công việc triển khai bắt nguồn trực tiếp từ \`[QĐ-XX]\` ở Mục 3 hoặc phát ngôn giao việc rõ ràng trong cuộc họp. Tuyệt đối không tự tạo thêm việc)*

| STT | Căn cứ Quyết định / Nguồn chốt | Công việc cụ thể được giao | Người/bộ phận phụ trách | Thời hạn hoàn thành (Deadline) | Kết quả đầu ra được nêu |
| :---: | :---: | :--- | :---: | :---: | :--- |
| 1 | \`[QĐ-01]\` *(hoặc cam kết Chủ đề X)* | [Hành động cụ thể được giao] | [Tên/vai trò hoặc "Chưa phân công"] | [Thời hạn nêu trong họp hoặc "Chưa chốt"] | [Đầu ra nêu trong họp hoặc "Chưa xác định"] |

===MEETMOM_NOTE_SPLIT===

# BẢN NOTE TRAO ĐỔI CHI TIẾT CUỘC HỌP
*(Ghi chép tường minh diễn biến thảo luận theo dòng thời gian — Đã loại bỏ 100% tạp âm xã giao và từ đệm — Bảo toàn 100% dữ liệu gốc)*

### 1. DIỄN BIẾN CHI TIẾT THEO TIẾN TRÌNH TRAO ĐỔI

#### Chặng 1: [Tên chủ đề trao đổi thứ nhất]
- **Vấn đề khởi xướng:** [Người nêu bài toán/đề xuất và mục tiêu trao đổi ban đầu].
- **Diễn biến thảo luận & Lập luận các bên:**
  * **[Người phát biểu A / Vai trò]:** Nêu quan điểm gì, viện dẫn căn cứ, khó khăn hay số liệu thực tế nào?
  * **[Người phát biểu B / Vai trò]:** Phản biện ra sao? Đưa ra những lo ngại, rủi ro hay ý kiến đối ứng nào?
  * **Chất vấn & Giải trình:** Các câu hỏi thực tế được hỏi và câu trả lời thực tế của người liên quan.
  * **Số liệu & Dữ kiện nguyên bản:** [Giữ nguyên vẹn 100% các con số, chỉ số KPI, chi phí, mốc ngày giờ, tên công cụ/hệ thống được nhắc tới trong lời nói].
- **Kết quả diễn biến chặng 1:** Quá trình các bên đi đến thống nhất (hoặc bảo lưu bất đồng) trước khi chuyển sang nội dung khác.

#### Chặng 2: [Tên chủ đề tiếp theo]
*(Áp dụng cấu trúc tương tự cho các chủ đề kế tiếp đến hết cuộc họp)*

---

### 2. CÁC ĐIỂM LƯU Ý & CẢNH BÁO QUAN TRỌNG TRONG CUỘC HỌP
*(Chỉ trích xuất các phát ngôn cảnh báo rủi ro, nhắc nhở hoặc cam kết thực sự được các thành viên nói ra trong cuộc họp)*`;

    let cleanMime = getSafeMimeType(compressedBlob, finalMime);

    // Kiểm tra dung lượng inline_data nếu vượt quá giới hạn 20MB của Gemini API
    if (compressedBlob.size > 20 * 1024 * 1024) {
      const sizeMB = (compressedBlob.size / 1024 / 1024).toFixed(1);
      throw new Error(`File âm thanh (${sizeMB} MB) vượt quá giới hạn 20MB của Gemini API. Hãy sử dụng file ghi âm ngắn hơn hoặc dùng nút Ghi âm trực tiếp trên ứng dụng.`);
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
      ],
      generationConfig: {
        temperature: 0.1,
        topP: 0.85
      }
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

    const { mom: parsedMOM, notes: parsedNotes } = parseMOMAndNotes(successfulText);
    lastGeneratedMOM = parsedMOM;
    lastGeneratedNotes = parsedNotes;

    // Tự động lưu MOM và Note chi tiết vào bộ nhớ máy và tải file .md hoàn chỉnh có ngày giờ
    const savedInfo = saveMOMToDeviceLocal(parsedMOM, parsedNotes, modelUsed);
    renderMOMDisplay(parsedMOM, parsedNotes, savedInfo);

    setStatus('ready', `Đã tạo xong MOM & Note chi tiết (${savedInfo.displayDate})!`);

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

// Giải mã Audio an toàn trên iOS Safari & mọi trình duyệt
async function safeDecodeAudio(ctx, arrayBuffer) {
  if (ctx.state === 'suspended') {
    try { await ctx.resume(); } catch (e) {}
  }
  // Safari iOS cần bản copy buffer vì decodeAudioData làm detach ArrayBuffer
  const bufferCopy = arrayBuffer.slice(0);

  return new Promise((resolve, reject) => {
    let settled = false;
    try {
      const p = ctx.decodeAudioData(
        bufferCopy,
        (decoded) => {
          if (!settled) { settled = true; resolve(decoded); }
        },
        (err) => {
          if (!settled) { settled = true; reject(err || new Error('Không thể giải mã dữ liệu âm thanh')); }
        }
      );
      if (p && typeof p.then === 'function') {
        p.then(
          (decoded) => { if (!settled) { settled = true; resolve(decoded); } },
          (err) => { if (!settled) { settled = true; reject(err || new Error('Không thể giải mã dữ liệu âm thanh')); } }
        );
      }
    } catch (e) {
      reject(e);
    }
  });
}

// Downsample trực tiếp bằng JS (tránh lỗi Safari OfflineAudioContext không hỗ trợ sample rate 16kHz)
function downsampleAudioBuffer(audioBuffer, targetSampleRate) {
  const srcRate = audioBuffer.sampleRate;
  const numChannels = audioBuffer.numberOfChannels;
  const srcLength = audioBuffer.length;
  
  const ch0 = audioBuffer.getChannelData(0);
  const ch1 = numChannels > 1 ? audioBuffer.getChannelData(1) : null;

  if (srcRate === targetSampleRate && numChannels === 1) {
    return ch0;
  }

  const targetLength = Math.round(srcLength * targetSampleRate / srcRate);
  const result = new Float32Array(targetLength);
  const ratio = srcRate / targetSampleRate;

  for (let i = 0; i < targetLength; i++) {
    const srcIndex = Math.floor(i * ratio);
    if (srcIndex < srcLength) {
      if (ch1) {
        result[i] = (ch0[srcIndex] + ch1[srcIndex]) * 0.5;
      } else {
        result[i] = ch0[srcIndex];
      }
    }
  }
  return result;
}

// Tối ưu và nén âm thanh (16kHz Mono) trước khi gửi lên Gemini
async function optimizeAudioForGemini(blob, mimeType, onProgress) {
  const originalSizeMB = (blob.size / 1024 / 1024).toFixed(2);
  const safeMime = getSafeMimeType(blob, mimeType);
  console.log(`Original audio size: ${originalSizeMB} MB, mime: ${safeMime}`);

  // Nếu file đã là Opus/WebM nhẹ (< 3MB), không cần nén lại
  if (blob.size <= 3 * 1024 * 1024 && (safeMime.includes('opus') || safeMime.includes('webm'))) {
    return { compressedBlob: blob, finalMime: safeMime };
  }

  // Nén bằng Web Audio API tương thích 100% với iOS Safari
  try {
    if (onProgress) onProgress(`Đang nén âm thanh (16kHz Mono)... File gốc: ${originalSizeMB} MB`);

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return { compressedBlob: blob, finalMime: safeMime };
    }

    const tempCtx = new AudioCtx();
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await safeDecodeAudio(tempCtx, arrayBuffer);
    try { tempCtx.close(); } catch (e) {}

    const duration = audioBuffer.duration;
    
    // Tự động tính sample rate tối ưu để dung lượng luôn dưới 18MB (đảm bảo không vượt quá 20MB Gemini)
    const maxBytes = 18 * 1024 * 1024;
    const maxSafeRate = Math.floor(maxBytes / (Math.max(duration, 1) * 2));
    let targetSampleRate = 16000;
    if (maxSafeRate < 16000) {
      if (maxSafeRate >= 11025) {
        targetSampleRate = 11025;
      } else if (maxSafeRate >= 8000) {
        targetSampleRate = 8000;
      } else {
        targetSampleRate = Math.max(6000, maxSafeRate);
      }
    }

    // Downsample âm thanh trong JavaScript (không dùng OfflineAudioContext vì Safari iOS cấm sampleRate < 44100)
    const downsampled = downsampleAudioBuffer(audioBuffer, targetSampleRate);

    // Đóng gói WAV 16-bit Mono chuẩn AI
    const wavBlob = encodeWAVMono(downsampled, targetSampleRate);
    const compressedSizeMB = (wavBlob.size / 1024 / 1024).toFixed(2);
    const savedPercent = Math.max(0, Math.round((1 - wavBlob.size / blob.size) * 100));

    console.log(`Audio compressed: from ${originalSizeMB}MB to ${compressedSizeMB}MB (saved ${savedPercent}%)`);
    
    // Sử dụng file nén nếu nhẹ hơn file gốc hoặc file gốc không phải webm
    if (wavBlob.size < blob.size || !safeMime.includes('webm')) {
      const stats = `${originalSizeMB}MB → ${compressedSizeMB}MB (-${savedPercent}%)`;
      if (onProgress) onProgress(`Đã nén tối ưu: ${stats}`);
      return { compressedBlob: wavBlob, finalMime: 'audio/wav', stats };
    }

    return { compressedBlob: blob, finalMime: safeMime };
  } catch (err) {
    console.warn('Không thể nén qua Web Audio (chuyển sang gửi file gốc):', err);
    return { compressedBlob: blob, finalMime: safeMime };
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

// Tự động lưu MOM vào LocalStorage, lưu file âm thanh đối soát và tải file về thiết bị
function saveMOMToDeviceLocal(momText, notesText, modelUsed) {
  const dt = getFormattedDateTime();
  const filename = `MOM_CuocHop_${dt.fileDate}.md`;
  const fullText = (notesText && notesText.trim().length > 0)
    ? `${momText}\n\n================================================================================\n\n${notesText}`
    : momText;

  localStorage.setItem('mom_last_content', momText);
  localStorage.setItem('mom_last_notes', notesText || '');
  localStorage.setItem('mom_last_time', dt.displayDate);
  localStorage.setItem('mom_last_filename', filename);
  localStorage.setItem('mom_last_model', modelUsed || 'AI');

  autoDownloadMOMFile(fullText, filename);

  // Nếu là thu âm trực tiếp từ web: Đảm bảo file âm thanh đối soát đã lưu vào IndexedDB
  let audioFilename = localStorage.getItem('mom_last_audio_filename');
  if (pendingAudioBlob && isDirectRecording) {
    if (!audioFilename) {
      const ext = getAudioExtension(pendingMimeType);
      audioFilename = `GhiAm_CuocHop_${dt.fileDate}${ext}`;
      localStorage.setItem('mom_last_audio_filename', audioFilename);
    }

    // Đảm bảo lưu trữ an toàn trong IndexedDB của máy local
    saveAudioForAudit(pendingAudioBlob, { filename: audioFilename, displayDate: dt.displayDate });

    // Nếu lúc kết thúc ghi âm chưa tải thì tải tại đây
    if (!isAudioAutoSaved) {
      setTimeout(() => {
        autoDownloadBlob(pendingAudioBlob, audioFilename);
      }, 800);
      isAudioAutoSaved = true;
    }
  }

  return { 
    filename, 
    audioFilename, 
    displayDate: dt.displayDate, 
    displayShort: dt.displayShort, 
    modelUsed, 
    hasNotes: !!(notesText && notesText.trim().length > 0) 
  };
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

// Hiển thị nội dung MOM, Note chi tiết và thông báo lưu trữ an toàn
function renderMOMDisplay(momText, notesText, savedInfo) {
  lastGeneratedMOM = momText;
  lastGeneratedNotes = notesText || '';
  getElements();
  const noticeElem = document.getElementById('momSavedNotice');
  const badgeElem = document.getElementById('savedIndicatorBadge');
  const notesBadge = document.getElementById('notesTabBadge');
  const notesOutput = document.getElementById('notesOutput');

  if (resultSection) resultSection.style.display = 'block';
  if (badgeElem) badgeElem.style.display = 'inline-flex';

  // Hiển thị khung nghe lại file âm thanh đối soát nếu có file
  if (pendingAudioBlob) {
    showAuditAudioPlayer(pendingAudioBlob, (savedInfo && savedInfo.audioFilename) || localStorage.getItem('mom_last_audio_filename'));
  }

  if (noticeElem && savedInfo) {
    noticeElem.style.display = 'block';
    const audioInfoHtml = savedInfo.audioFilename 
      ? `<div style="font-size: 0.78rem; color: #38bdf8; margin-top: 4px;">🎙️ <b>File âm thanh đối soát:</b> Đã lưu trong máy &amp; tải về (<i>${savedInfo.audioFilename}</i>)</div>`
      : '';
    const notesInfoHtml = (notesText && notesText.trim().length > 0)
      ? `<div style="font-size: 0.78rem; color: #a78bfa; margin-top: 4px;">📝 <b>Bản note trao đổi chi tiết:</b> Đã lưu đầy đủ (chuyển tab hoặc bấm "Xem song song" để đọc).</div>`
      : '';
    noticeElem.innerHTML = `
      <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 10px; padding: 10px 14px; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
        <div style="display: flex; flex-direction: column;">
          <div style="display: flex; align-items: center; gap: 8px; font-size: 0.82rem; color: #34d399;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            <span><b>Đã lưu tự động trên điện thoại:</b> ${savedInfo.displayDate} &bull; <i>${savedInfo.filename}</i></span>
          </div>
          ${audioInfoHtml}
          ${notesInfoHtml}
        </div>
        <button onclick="clearSavedMOM()" style="background: none; border: none; color: #f87171; font-size: 0.78rem; cursor: pointer; text-decoration: underline; padding: 0;">Làm mới cuộc họp</button>
      </div>
    `;
  }

  // Render MOM
  if (momOutput) {
    if (window.marked) {
      momOutput.innerHTML = marked.parse(momText || '');
    } else {
      momOutput.innerText = momText || '';
    }
  }

  // Render Note chi tiết
  if (notesOutput) {
    if (notesText && notesText.trim().length > 0) {
      if (window.marked) {
        notesOutput.innerHTML = marked.parse(notesText);
      } else {
        notesOutput.innerText = notesText;
      }
      if (notesBadge) notesBadge.style.display = 'inline-block';
    } else {
      notesOutput.innerHTML = `
        <div style="color: #94a3b8; padding: 24px 16px; text-align: center;">
          <p style="margin-bottom: 8px;">Chưa có bản Note chi tiết cho cuộc họp này.</p>
          <p style="font-size: 0.82rem; color: #64748b;">Ghi âm hoặc tải file mới để hệ thống xuất đồng thời cả Biên bản MOM và Note chi tiết.</p>
        </div>
      `;
      if (notesBadge) notesBadge.style.display = 'none';
    }
  }

  if (typeof switchResultView === 'function') {
    switchResultView(currentViewMode || 'mom');
  }
}

// Làm mới để ghi âm cuộc họp khác
window.clearSavedMOM = function() {
  if (confirm('Bạn có chắc muốn làm mới để bắt đầu cuộc họp mới không?\n(File .md và file âm thanh đối soát đã tải về máy của bạn vẫn được lưu giữ an toàn tuyệt đối).')) {
    localStorage.setItem('mom_last_content', '');
    localStorage.setItem('mom_last_notes', '');
    localStorage.setItem('mom_last_time', '');
    localStorage.setItem('mom_last_filename', '');
    localStorage.setItem('mom_last_audio_filename', '');
    localStorage.setItem('mom_last_model', '');
    lastGeneratedMOM = '';
    lastGeneratedNotes = '';
    currentViewMode = 'mom';
    pendingAudioBlob = null;
    isDirectRecording = false;
    isAudioAutoSaved = false;
    clearAuditAudio();
    getElements();
    if (resultSection) resultSection.style.display = 'none';
    if (postRecordCard) postRecordCard.style.display = 'none';
    const auditContainer = document.getElementById('auditAudioContainer');
    if (auditContainer) auditContainer.style.display = 'none';
    const btnDownloadAudio = document.getElementById('btnDownloadAudio');
    if (btnDownloadAudio) btnDownloadAudio.style.display = 'none';
    const badgeElem = document.getElementById('savedIndicatorBadge');
    if (badgeElem) badgeElem.style.display = 'none';
    const appContainer = document.querySelector('.app-container');
    if (appContainer) appContainer.classList.remove('split-expanded');
    setStatus('ready', 'Sẵn sàng ghi âm cuộc họp mới');
  }
};

// Copy Action
window.copyMOM = async function() {
  let textToCopy = '';
  let label = 'MOM';
  if (currentViewMode === 'notes') {
    textToCopy = lastGeneratedNotes || lastGeneratedMOM;
    label = 'Note chi tiết';
  } else if (currentViewMode === 'split') {
    textToCopy = (lastGeneratedMOM && lastGeneratedNotes)
      ? `${lastGeneratedMOM}\n\n================================================================================\n\n${lastGeneratedNotes}`
      : (lastGeneratedMOM || lastGeneratedNotes);
    label = 'MOM & Note chi tiết';
  } else {
    textToCopy = lastGeneratedMOM;
    label = 'MOM';
  }
  if (!textToCopy) {
    alert('Chưa có nội dung để copy!');
    return;
  }
  getElements();
  try {
    await navigator.clipboard.writeText(textToCopy);
    if (btnCopy) {
      const originalHTML = btnCopy.innerHTML;
      btnCopy.innerHTML = `<span style="color: #10b981; font-weight: 600;">✓ Đã copy ${label}!</span>`;
      setTimeout(() => { btnCopy.innerHTML = originalHTML; }, 2000);
    }
  } catch (err) {
    alert(`Nội dung ${label}:\n\n` + textToCopy);
  }
};

// Share Action (Direct to Zalo, Telegram, Email on mobile)
window.shareMOM = async function() {
  let textToShare = lastGeneratedMOM;
  if (currentViewMode === 'notes' && lastGeneratedNotes) {
    textToShare = lastGeneratedNotes;
  } else if (currentViewMode === 'split' && lastGeneratedNotes) {
    textToShare = `${lastGeneratedMOM}\n\n================================================================================\n\n${lastGeneratedNotes}`;
  }
  if (!textToShare) {
    alert('Chưa có nội dung biên bản để chia sẻ!');
    return;
  }
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Biên Bản & Note Cuộc Họp - MeetMOM AI',
        text: textToShare
      });
    } catch (err) {
      if (err.name !== 'AbortError') {
        window.copyMOM();
      }
    }
  } else {
    window.copyMOM();
    alert('Đã copy nội dung vào bộ nhớ tạm! Bạn có thể dán vào Zalo/Telegram/Email.');
  }
};

// Print / PDF Export
window.printMOM = function() {
  if (!lastGeneratedMOM && !lastGeneratedNotes) {
    alert('Chưa có nội dung biên bản để in/xuất PDF!');
    return;
  }
  window.print();
};

// Download .md File Action
window.downloadMOM = function() {
  if (!lastGeneratedMOM && !lastGeneratedNotes) {
    alert('Chưa có nội dung biên bản để tải!');
    return;
  }
  const dt = getFormattedDateTime();
  let textToDownload = '';
  let filename = '';

  if (currentViewMode === 'notes' && lastGeneratedNotes) {
    textToDownload = lastGeneratedNotes;
    filename = `Note_CuocHop_${dt.fileDate}.md`;
  } else if (currentViewMode === 'split' && lastGeneratedNotes) {
    textToDownload = `${lastGeneratedMOM}\n\n================================================================================\n\n${lastGeneratedNotes}`;
    filename = `MOM_FullNotes_CuocHop_${dt.fileDate}.md`;
  } else {
    const savedFilename = localStorage.getItem('mom_last_filename');
    if (lastGeneratedNotes) {
      textToDownload = `${lastGeneratedMOM}\n\n================================================================================\n\n${lastGeneratedNotes}`;
    } else {
      textToDownload = lastGeneratedMOM;
    }
    filename = savedFilename || `MOM_CuocHop_${dt.fileDate}.md`;
  }

  autoDownloadMOMFile(textToDownload, filename);
};

// Main Initialization Function
function initApp() {
  // 1. Bỏ qua bước nhập/tạo mật khẩu bảo vệ màn hình (truy cập thẳng ứng dụng)
  try { sessionStorage.setItem('mom_session_unlocked', 'true'); } catch (e) {}
  hideLockOverlay();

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

  // Khôi phục MOM & Note chi tiết gần nhất từ bộ nhớ thiết bị
  const savedContent = localStorage.getItem('mom_last_content');
  const savedNotes = localStorage.getItem('mom_last_notes');
  const savedTime = localStorage.getItem('mom_last_time');
  const savedFilename = localStorage.getItem('mom_last_filename');
  const savedAudioFilename = localStorage.getItem('mom_last_audio_filename');
  const savedModelUsed = localStorage.getItem('mom_last_model');

  // Khôi phục file âm thanh đối soát từ IndexedDB nếu có
  loadAuditAudio().then(audioRecord => {
    if (audioRecord && audioRecord.blob) {
      pendingAudioBlob = audioRecord.blob;
      pendingMimeType = audioRecord.mimeType || 'audio/webm';
      isDirectRecording = true;
      showAuditAudioPlayer(audioRecord.blob, audioRecord.name || savedAudioFilename);
    }
  });

  if (savedContent && savedContent.trim().length > 0) {
    lastGeneratedMOM = savedContent;
    lastGeneratedNotes = savedNotes || '';
    renderMOMDisplay(savedContent, savedNotes, {
      displayDate: savedTime || 'Gần đây',
      filename: savedFilename || 'MOM_CuocHop.md',
      audioFilename: savedAudioFilename,
      modelUsed: savedModelUsed || 'AI',
      hasNotes: !!(savedNotes && savedNotes.trim().length > 0)
    });
    setStatus('ready', `Đã khôi phục MOM & Note chi tiết (${savedTime || 'thiết bị'})`);
  }
  
  // If first time visit, prompt user gently
  if (!savedKey) {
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
