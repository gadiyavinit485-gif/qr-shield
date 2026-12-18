// =====================================================
// QR Shield - script.js
// =====================================================

// ---------- Page elements ----------
const fileInput = document.getElementById("fileInput");
const errorText = document.getElementById("errorText");
const scanBtn = document.getElementById("scanBtn");
const scannerBox = document.getElementById("scannerBox");

const resultCard = document.getElementById("resultCard");
const typeText = document.getElementById("typeText");
const scoreText = document.getElementById("scoreText");
const verdictText = document.getElementById("verdictText");
const meterFill = document.getElementById("meterFill");
const adviceText = document.getElementById("adviceText");
const mlText = document.getElementById("mlText");
const contentText = document.getElementById("contentText");
const detailHead = document.getElementById("detailHead");
const detailList = document.getElementById("detailList");
const reasonList = document.getElementById("reasonList");

const roleModal = document.getElementById("roleModal");
const roleNeedBtn = document.getElementById("roleNeedBtn");
const roleGuardianBtn = document.getElementById("roleGuardianBtn");
const roleCloseBtn = document.getElementById("roleCloseBtn");
const guardianModal = document.getElementById("guardianModal");
const guardianName = document.getElementById("guardianName");
const guardianPhone = document.getElementById("guardianPhone");
const guardianError = document.getElementById("guardianError");
const guardianSaveBtn = document.getElementById("guardianSaveBtn");
const guardianCancelBtn = document.getElementById("guardianCancelBtn");
const settingsBtn = document.getElementById("settingsBtn");
const guardianAlert = document.getElementById("guardianAlert");
const guardianMsg = document.getElementById("guardianMsg");
const whatsappLink = document.getElementById("whatsappLink");
const smsLink = document.getElementById("smsLink");
const callLink = document.getElementById("callLink");

// ---------- Settings ----------
const STORAGE_KEY = "qrshield_guardian";
const ALERT_LIMIT = 50;

const adviceFor = {
  "SAFE": "Low risk. No major warning signs found.",
  "SUSPICIOUS": "Medium risk. Be careful before you continue.",
  "DANGEROUS": "High risk. Do not pay, connect or open this."
};

// Which details to show for each QR type: [key in data, label on screen]
const detailLabels = {
  "Payment": [
    ["name", "Payee name"],
    ["upi_id", "UPI ID"],
    ["amount", "Amount"],
    ["note", "Note"]
  ],
  "Wi-Fi": [
    ["name", "Network name"],
    ["security", "Security"],
    ["hidden", "Hidden network"]
  ]
};

// ---------- Showing results ----------
function addItem(list, text) {
  const li = document.createElement("li");
  li.textContent = text;
  list.appendChild(li);
}

function showError(message) {
  errorText.textContent = message;
  resultCard.classList.add("hidden");
}

function showResult(data) {
  const verdictClass = data.verdict.toLowerCase();

  typeText.textContent = data.type;
  scoreText.textContent = data.score + "%";
  meterFill.style.width = data.score + "%";
  verdictText.textContent = data.verdict;
  adviceText.textContent = adviceFor[data.verdict];
  contentText.textContent = data.content;

  if (data.ml === null || data.ml === undefined) {
    mlText.classList.add("hidden");
  } else {
    mlText.textContent = "ML estimate: " + data.ml + "% (based on the website name only, experimental)";
    mlText.classList.remove("hidden");
  }

  resultCard.classList.remove("safe", "suspicious", "dangerous");
  resultCard.classList.add(verdictClass);
  meterFill.classList.remove("safe", "suspicious", "dangerous");
  meterFill.classList.add(verdictClass);

  detailList.textContent = "";
  const fields = detailLabels[data.type] || [];
  fields.forEach(function (field) {
    const key = field[0];
    const label = field[1];
    const value = data.details[key];
    if (value) {
      addItem(detailList, label + ": " + value);
    }
  });
  if (detailList.children.length === 0) {
    detailHead.classList.add("hidden");
  } else {
    detailHead.classList.remove("hidden");
  }

  reasonList.textContent = "";
  data.reasons.forEach(function (reason) {
    addItem(reasonList, reason);
  });

  updateGuardianAlert(data);
  resultCard.classList.remove("hidden");
}

// ---------- Sending text to the server ----------
async function analyzeText(text) {
  errorText.textContent = "";
  try {
    const response = await fetch("/analyze-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text })
    });
    const data = await response.json();
    if (!response.ok) {
      showError(data.error);
    } else {
      showResult(data);
    }
  } catch (err) {
    showError("Could not reach the server. Is it running?");
  }
}

// ---------- Upload ----------
// Shrinks a big photo so the upload stays small
function shrinkImage(file) {
  return new Promise(function (resolve) {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = function () {
      const maxSide = 1600;
      let w = img.width;
      let h = img.height;
      if (Math.max(w, h) > maxSide) {
        const k = maxSide / Math.max(w, h);
        w = Math.round(w * k);
        h = Math.round(h * k);
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (blob) {
        resolve(blob || file);
      }, "image/jpeg", 0.92);
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

fileInput.addEventListener("change", async function () {
  const file = fileInput.files[0];
  if (!file) {
    return;
  }

  errorText.textContent = "";

  const toSend = await shrinkImage(file);
  const formData = new FormData();
  formData.append("qr_image", toSend, "qr.jpg");

  try {
    const response = await fetch("/upload", {
      method: "POST",
      body: formData
    });
    const data = await response.json();

    if (!response.ok) {
      showError(data.error);
    } else {
      showResult(data);
    }
  } catch (err) {
    showError("Could not reach the server. Is it running?");
  }

  fileInput.value = "";
});

// ---------- Live camera ----------
let scanner = null;
let running = false;

async function stopScanner() {
  if (running) {
    running = false;
    try {
      await scanner.stop();
    } catch (err) {
      // camera was already stopped
    }
  }
  scannerBox.classList.add("hidden");
  scanBtn.textContent = "Scan QR";
}

async function startScanner() {
  errorText.textContent = "";
  if (typeof Html5Qrcode === "undefined") {
    showError("Scanner library did not load. Check your internet connection.");
    return;
  }

  scannerBox.classList.remove("hidden");
  scanBtn.textContent = "Stop scanning";
  scanner = new Html5Qrcode("reader");
  running = true;

  try {
    await scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 250, height: 250 } },
      async function (decodedText) {
        if (!running) {
          return;
        }
        await stopScanner();
        await analyzeText(decodedText);
      },
      function () {}
    );
  } catch (err) {
    running = false;
    scannerBox.classList.add("hidden");
    scanBtn.textContent = "Scan QR";
    showError("Could not open the camera. Allow camera permission and open this page in Chrome.");
  }
}

scanBtn.addEventListener("click", function () {
  if (running) {
    stopScanner();
  } else {
    startScanner();
  }
});

// ---------- Guardian mode ----------
function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch (err) {
    return false;
  }
}

function cleanPhone(value) {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  if (digits.length !== 10 || !/^[6-9]/.test(digits)) {
    return "";
  }
  return "91" + digits;
}

function openRoleModal(canClose) {
  if (canClose) {
    roleCloseBtn.classList.remove("hidden");
  } else {
    roleCloseBtn.classList.add("hidden");
  }
  roleModal.classList.remove("hidden");
}

function updateGuardianAlert(data) {
  guardianAlert.classList.add("hidden");

  const settings = loadSettings();
  if (!settings || settings.role !== "need") {
    return;
  }
  if (data.score <= ALERT_LIMIT) {
    return;
  }

  const message = "Your elderly person or child has scanned a QR code that has a threat level of "
    + data.score + "% (" + data.type + "). Please contact them and see what they are doing.";

  guardianMsg.textContent = "Risky scan (" + data.score + "%). Tell " + settings.name + " now.";
  whatsappLink.href = "https://wa.me/" + settings.phone + "?text=" + encodeURIComponent(message);
  smsLink.href = "sms:+" + settings.phone + "?body=" + encodeURIComponent(message);
  callLink.href = "tel:+" + settings.phone;
  guardianAlert.classList.remove("hidden");
}

roleNeedBtn.addEventListener("click", function () {
  roleModal.classList.add("hidden");
  const settings = loadSettings();
  guardianName.value = settings && settings.name ? settings.name : "";
  guardianPhone.value = settings && settings.phone ? settings.phone.slice(2) : "";
  guardianError.textContent = "";
  guardianModal.classList.remove("hidden");
});

roleGuardianBtn.addEventListener("click", function () {
  saveSettings({ role: "guardian", name: "", phone: "" });
  roleModal.classList.add("hidden");
});

roleCloseBtn.addEventListener("click", function () {
  roleModal.classList.add("hidden");
});

guardianSaveBtn.addEventListener("click", function () {
  const name = guardianName.value.trim();
  const phone = cleanPhone(guardianPhone.value);

  if (name === "") {
    guardianError.textContent = "Please enter the guardian's name.";
    return;
  }
  if (phone === "") {
    guardianError.textContent = "Enter a valid 10-digit Indian mobile number.";
    return;
  }
  if (!saveSettings({ role: "need", name: name, phone: phone })) {
    guardianError.textContent = "Could not save settings in this browser.";
    return;
  }
  guardianModal.classList.add("hidden");
});

guardianCancelBtn.addEventListener("click", function () {
  guardianModal.classList.add("hidden");
  openRoleModal(loadSettings() !== null);
});

settingsBtn.addEventListener("click", function () {
  openRoleModal(loadSettings() !== null);
});

// First launch: nothing saved yet, so ask who is using the app
if (loadSettings() === null) {
  openRoleModal(false);
}