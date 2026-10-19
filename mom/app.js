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

// Global functions for inline onclick handlers
window.openSettings = function() {
  getElements();
  if (settingsModal) {
    settingsModal.style.display = 'flex';
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey && apiKeyInput) apiKeyInput.value = savedKey;
  }
};

window.closeSettings = function() {
  getElements();
  if (settingsModal) {
    settingsModal.style.display = 'none';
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
  
  if (!key) {
    alert('Vui lòng nhập Gemini API Key!');
    return;
  }
  localStorage.setItem('gemini_api_key', key);
  localStorage.setItem('gemini_model', model);
  window.closeSettings();
  setStatus('ready', 'Đã lưu API Key • Sẵn sàng ghi âm');
  alert('Đã lưu API Key thành công! Bây giờ bạn có thể bấm nút Ghi âm.');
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
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      } 
    });

    audioChunks = [];
    
    // Check best supported audio format
    let options = { mimeType: 'audio/webm;codecs=opus' };
    if (typeof MediaRecorder !== 'undefined') {
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: 'audio/webm' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          options = { mimeType: 'audio/mp4' };
          if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = {}; // Default fallback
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

// Process with Gemini API
async function processAudioWithGemini(blob, mimeType) {
  getElements();
  const apiKey = localStorage.getItem('gemini_api_key');
  let model = localStorage.getItem('gemini_model');
  if (!model || model === 'gemini-2.0-flash') {
    model = 'gemini-3.8-flash';
    localStorage.setItem('gemini_model', 'gemini-3.8-flash');
  }

  setStatus('processing', 'AI đang nghe và trích xuất MOM...');
  if (resultSection) resultSection.style.display = 'block';
  if (momOutput) {
    momOutput.innerHTML = `
      <div style="text-align: center; padding: 30px 10px; color: #94a3b8;">
        <div style="display: inline-block; width: 32px; height: 32px; border: 3px solid rgba(56, 189, 248, 0.2); border-top-color: #38bdf8; border-radius: 50%; animation: rotate-ring 0.8s linear infinite; margin-bottom: 12px;"></div>
        <p style="font-size: 0.95rem; font-weight: 600; color: #f1f5f9;">Gemini đang phân tích âm thanh & lập biên bản...</p>
        <p style="font-size: 0.78rem; margin-top: 4px;">Thời gian xử lý thường mất từ 10 - 25 giây tùy độ dài cuộc họp.</p>
      </div>
    `;
  }

  if (resultSection) resultSection.scrollIntoView({ behavior: 'smooth' });

  try {
    const base64Data = await blobToBase64(blob);

    const prompt = `
Bạn là một Thư ký điều hành và Chuyên gia biên soạn Biên bản Cuộc họp (Minutes of Meeting - MOM) cấp cao.
Hãy lắng nghe cẩn thận toàn bộ âm thanh cuộc họp này và lập Biên bản Cuộc họp hoàn chỉnh bằng TIẾNG VIỆT thật chuẩn xác, chuyên nghiệp và có tính hành động cao.

CẤU TRÚC BIÊN BẢN (MOM) BẮT BUỘC:

# BIÊN BẢN CUỘC HỌP (MINUTES OF MEETING)
> **Thời lượng ước tính:** [Thời lượng file âm thanh]  
> **Chủ đề chính:** [Tóm tắt 1 câu về trọng tâm cuộc họp]  
> **Người tham gia chính:** [Liệt kê các giọng nói/vai trò nhận diện được]

---

## 1. TỔNG QUAN & MỤC TIÊU CUỘC HỌP
- Tóm tắt điều hành (Executive Summary) trong 3 - 5 câu ngắn gọn, súc tích.
- Mục tiêu chính cần giải quyết trong buổi họp.

## 2. NỘI DUNG THẢO LUẬN TRỌNG TÂM
*(Nhóm theo từng chủ đề hoặc vấn đề được trao đổi, nêu rõ ý kiến và lập luận của các bên)*

## 3. CÁC QUYẾT ĐỊNH ĐÃ THỐNG NHẤT (KEY DECISIONS)
- [Quyết định 1]
- [Quyết định 2]

## 4. BẢNG PHÂN CÔNG CÔNG VIỆC (ACTION ITEMS)
*(Trình bày dưới dạng Markdown Table rõ ràng, không để trống)*

| STT | Công việc cần làm (Task) | Người phụ trách (Assignee) | Hạn chót (Deadline) | Trạng thái/Ghi chú |
| :---: | :--- | :---: | :---: | :--- |
| 1 | ... | ... | ... | ... |

---
*Lưu ý: Giữ giọng văn khách quan, rành mạch, chỉ tập trung vào dữ kiện thực tế được trao đổi trong audio.*
`;

    let cleanMime = mimeType.split(';')[0];
    if (!cleanMime || cleanMime === 'application/octet-stream') {
      cleanMime = 'audio/mp3';
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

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

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `Lỗi API HTTP: ${response.status}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    const generatedText = candidate?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error('Gemini không trả về nội dung biên bản!');
    }

    lastGeneratedMOM = generatedText;

    if (momOutput) {
      if (window.marked) {
        momOutput.innerHTML = marked.parse(generatedText);
      } else {
        momOutput.innerText = generatedText;
      }
    }

    setStatus('ready', 'Đã tạo xong Biên bản Cuộc họp (MOM)!');

  } catch (err) {
    console.error('Gemini API Error:', err);
    if (momOutput) {
      momOutput.innerHTML = `
        <div style="color: #f87171; padding: 16px; border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 10px; background: rgba(239, 68, 68, 0.05);">
          <h4 style="margin-bottom: 6px; font-weight: 600;">Xử lý thất bại!</h4>
          <p style="font-size: 0.84rem; line-height: 1.5;">${err.message}</p>
          <p style="font-size: 0.78rem; margin-top: 10px; color: #94a3b8;">
            * Mẹo: Kiểm tra lại API Key trong phần Cài đặt hoặc thử giảm dung lượng file ghi âm.
          </p>
        </div>
      `;
    }
    setStatus('ready', 'Có lỗi xảy ra trong quá trình xử lý');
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
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const timeStr = now.toTimeString().slice(0, 5).replace(':', '-');
  const filename = `MOM_${dateStr}_${timeStr}.md`;

  const blob = new Blob([lastGeneratedMOM], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Main Initialization Function
function initApp() {
  getElements();
  setupUpload();

  const savedKey = localStorage.getItem('gemini_api_key');
  const savedModel = localStorage.getItem('gemini_model');
  
  if (savedKey && apiKeyInput) apiKeyInput.value = savedKey;
  if (savedModel && modelSelect) modelSelect.value = savedModel;
  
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
