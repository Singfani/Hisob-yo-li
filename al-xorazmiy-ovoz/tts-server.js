import { GoogleGenAI } from "@google/genai";

// Gemini 3.8 TTS talab qilgan v1beta client
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
});

export const VOICE_PRESETS = {
  scholar: {
    voice: "Charon",
    label: "Donishmand (Al-Xorazmiy)",
    style:
      "Speak in natural, crystal-clear Uzbek language (O'zbek tili) with a warm, dignified, wise mature male scholar voice embodying Muhammad al-Khwarizmi. Natural brisk conversational teaching pace (slightly faster than average, zero dragging or long pauses), resonant baritone timbre, crystal-clear articulation of mathematical terms and numbers, reassuring and inspiring tone.",
  },
  crisp: {
    voice: "Orus",
    label: "Vazmin ustoz",
    style:
      "Speak in natural, crystal-clear Uzbek language (O'zbek tili) with a steady, articulate, confident male mathematics teacher voice. Slightly brisk, fluent, smooth rhythm ideal for explaining formulas and rules clearly without slow pauses.",
  },
  warm: {
    voice: "Fenrir",
    label: "Jo'shqin ustoz",
    style:
      "Speak in natural, crystal-clear Uzbek language (O'zbek tili) with a friendly, encouraging, lively male mentor voice. Energetic brisk speaking pace, warm smile in tone, clear diction, engaging storytelling vibe suitable for young students exploring math.",
  },
};

const audioCache = new Map();
const MAX_CACHE = 80;

/**
 * Express ilovasiga qo'shish uchun:
 *   import { registerAlKhwarizmiTts } from "./al-xorazmiy-ovoz/tts-server.js";
 *   registerAlKhwarizmiTts(app);
 */
export function registerAlKhwarizmiTts(app) {
  app.post("/api/tts", async (req, res) => {
    try {
      const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
      const presetKey =
        typeof req.body?.preset === "string" && req.body.preset in VOICE_PRESETS
          ? req.body.preset
          : "scholar";

      if (!text) {
        res.status(400).json({ error: "Matn bo'sh bo'lmasligi kerak." });
        return;
      }
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: "GEMINI_API_KEY env o'zgaruvchisi sozlanmagan." });
        return;
      }

      const key = `${presetKey}::${text}`;
      const cached = audioCache.get(key);
      if (cached) {
        res.json({ audio: cached, mimeType: "audio/wav", preset: presetKey, cached: true });
        return;
      }

      const preset = VOICE_PRESETS[presetKey];
      const interaction = await audioAi.interactions.create({
        model: "gemini-3.8-flash-tts",
        input: [
          {
            type: "text",
            text,
            annotations: [{ type: "speech_metadata", style: preset.style }],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [{ voice: preset.voice }],
        },
        store: false,
      });

      const audio = interaction.output_audio?.data;
      if (!audio) {
        res.status(502).json({ error: "Ovoz yaratib bo'lmadi." });
        return;
      }

      if (audioCache.size >= MAX_CACHE) {
        const oldest = audioCache.keys().next().value;
        if (oldest !== undefined) audioCache.delete(oldest);
      }
      audioCache.set(key, audio);

      res.json({ audio, mimeType: "audio/wav", preset: presetKey, cached: false });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "TTS xatosi" });
    }
  });
}
