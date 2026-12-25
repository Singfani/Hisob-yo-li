// Asl proyektdagi edgevoice.js o'rniga to'g'ridan-to'g'ri ishlatish uchun ES modul.
// Kerakli API: POST /api/tts (tts-server.js)

const cache = new Map();
let currentAudio = null;

function base64ToBlobUrl(base64, mimeType = "audio/wav") {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}

export async function uzVoices() {
  return [
    { name: "scholar", label: "Donishmand (Al-Xorazmiy)" },
    { name: "crisp", label: "Vazmin ustoz" },
    { name: "warm", label: "Jo'shqin ustoz" },
  ];
}

export function stopVoice() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

/**
 * Al-Xorazmiy ovozida istalgan o'zbekcha matnni o'qitish.
 * @param {string} text
 * @param {{ preset?: "scholar"|"crisp"|"warm", rate?: number, onstart?: () => void }} opt
 */
export async function edgeSay(text, opt = {}) {
  const cleaned = String(text || "").trim();
  if (!cleaned) return;

  stopVoice();
  const preset = opt.preset || "scholar";
  const rate = opt.rate ?? 1.15;
  const key = `${preset}::${cleaned}`;

  let url = cache.get(key);
  if (!url) {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: cleaned, preset }),
    });
    const data = await res.json();
    if (!res.ok || !data.audio) {
      throw new Error(data.error || "Ovoz yuklanmadi");
    }
    url = base64ToBlobUrl(data.audio, data.mimeType || "audio/wav");
    cache.set(key, url);
  }

  return new Promise((resolve, reject) => {
    const audio = new Audio(url);
    audio.preservesPitch = true;
    audio.playbackRate = rate;
    currentAudio = audio;

    audio.onplay = () => {
      if (typeof opt.onstart === "function") opt.onstart();
    };
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      reject(new Error("Audio ijro etishda xatolik"));
    };

    audio.play().catch(reject);
  });
}
