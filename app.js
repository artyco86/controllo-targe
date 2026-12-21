const AUTORIZZATE = [
  "GA169CX",
  "EF456GH",
  "XY789ZW"
];

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const result = document.getElementById("result");
const statusEl = document.getElementById("status");
const manual = document.getElementById("manual");

const norm = s => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
const autorizzate = new Set(AUTORIZZATE.map(norm));
const REGEX = /^[A-Z]{2}\d{3}[A-Z]{2}$/;

const TO_LETTER = { "0":"O", "1":"I", "5":"S", "8":"B", "2":"Z", "6":"G" };
const TO_DIGIT  = { "O":"0", "I":"1", "S":"5", "B":"8", "Z":"2", "G":"6", "Q":"0", "D":"0" };

function correggi(t) {
  return [...t].map((c, i) =>
    (i < 2 || i > 4) ? (TO_LETTER[c] || c) : (TO_DIGIT[c] || c)
  ).join("");
}

function estrai(testo) {
  const n = norm(testo);
  for (let i = 0; i + 7 <= n.length; i++) {
    const c = correggi(n.slice(i, i + 7));
    if (REGEX.test(c)) return c;
  }
  return null;
}

function mostra(targa) {
  if (!targa) {
    result.className = "result";
    result.textContent = "Targa non riconosciuta, riprova";
    return;
  }
  const ok = autorizzate.has(targa);
  result.className = "result " + (ok ? "ok" : "ko");
  result.textContent = `${targa}: ${ok ? "✅ AUTORIZZATA" : "❌ NON AUTORIZZATA"}`;
}

async function avviaCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } },
      audio: false
    });
    video.srcObject = stream;
  } catch (e) {
    statusEl.textContent = "Camera non disponibile: " + e.message;
  }
}

async function leggi() {
  if (!video.videoWidth) return;
  const w = video.videoWidth, h = video.videoHeight;
  const cw = w * 0.8, ch = h * 0.25;
  const cx = (w - cw) / 2, cy = (h - ch) / 2;
  canvas.width = cw; canvas.height = ch;
  const ctx = canvas.getContext("2d");
  ctx.filter = "grayscale(1) contrast(1.6)";
  ctx.drawImage(video, cx, cy, cw, ch, 0, 0, cw, ch);

  statusEl.textContent = "Lettura in corso…";
  result.className = "result";
  result.textContent = "…";
  try {
    const { data } = await Tesseract.recognize(canvas, "eng", {
      tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    });
    statusEl.textContent = "Testo letto: " + data.text.trim();
    mostra(estrai(data.text));
  } catch (e) {
    statusEl.textContent = "Errore OCR: " + e.message;
  }
}

document.getElementById("scan").onclick = leggi;
document.getElementById("check").onclick = () => {
  const t = norm(manual.value);
  mostra(t || null);
};
avviaCamera();
