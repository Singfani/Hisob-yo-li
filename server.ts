import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));

// Dedicated v1beta client for Gemini 3.8 TTS voice design
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const VOICE_PRESETS = {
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

// Simple bounded in-memory audio cache so repeated topic lines play instantaneously
const MAX_CACHE_ENTRIES = 80;
const audioCache = new Map();

function getCacheKey(presetKey: string, text: string): string {
  return `v2::${presetKey}::${text.trim()}`;
}

function setCachedAudio(key: string, wavBase64: string): void {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey !== undefined) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, wavBase64);
}

app.post("/api/tts", async (req, res) => {
  try {
    const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    const rawPreset = typeof req.body?.preset === "string" ? req.body.preset : "scholar";

    if (!rawText) {
      res.status(400).json({ error: "Matn bo'sh bo'lmasligi kerak." });
      return;
    }

    if (rawText.length > 1400) {
      res.status(400).json({ error: "Matn juda uzun (1400 belgidan oshmasin)." });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: "GEMINI_API_KEY sozlanmagan. Settings > Secrets bo'limida API kalitni tekshiring.",
      });
      return;
    }

    const presetKey = rawPreset in VOICE_PRESETS ? rawPreset : "scholar";
    const preset = VOICE_PRESETS[presetKey as keyof typeof VOICE_PRESETS];
    const cacheKey = getCacheKey(presetKey, rawText);

    const cached = audioCache.get(cacheKey);
    if (cached) {
      res.json({ audio: cached, mimeType: "audio/wav", preset: presetKey, cached: true });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: "gemini-3.8-flash-tts",
      input: [
        {
          type: "text",
          text: rawText,
          annotations: [
            {
              type: "speech_metadata",
              style: preset.style,
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [
          {
            voice: preset.voice,
          },
        ],
      },
      store: false,
    });

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      res.status(502).json({ error: "Ovoz yaratib bo'lmadi. Iltimos, qayta urinib ko'ring." });
      return;
    }

    setCachedAudio(cacheKey, audioData);
    res.json({ audio: audioData, mimeType: "audio/wav", preset: presetKey, cached: false });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server xatosi";
    console.error("[TTS error]", message);
    res.status(500).json({ error: message });
  }
});

app.get("/api/tts/presets", (_req, res) => {
  const list = Object.entries(VOICE_PRESETS).map(([id, p]) => ({
    id,
    label: p.label,
    voice: p.voice,
  }));
  res.json({ presets: list });
});

app.get("/api/tts/download", async (req, res) => {
  try {
    const rawText = typeof req.query.text === "string" ? req.query.text.trim() : "";
    const rawPreset = typeof req.query.preset === "string" ? req.query.preset : "scholar";

    if (!rawText) {
      res.status(400).json({ error: "Matn bo'sh bo'lmasligi kerak." });
      return;
    }
    if (rawText.length > 1400) {
      res.status(400).json({ error: "Matn juda uzun (1400 belgidan oshmasin)." });
      return;
    }
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: "GEMINI_API_KEY sozlanmagan." });
      return;
    }

    const presetKey = rawPreset in VOICE_PRESETS ? rawPreset : "scholar";
    const preset = VOICE_PRESETS[presetKey as keyof typeof VOICE_PRESETS];
    const cacheKey = getCacheKey(presetKey, rawText);

    let audioData = audioCache.get(cacheKey);
    if (!audioData) {
      const interaction = await audioAi.interactions.create({
        model: "gemini-3.8-flash-tts",
        input: [
          {
            type: "text",
            text: rawText,
            annotations: [
              {
                type: "speech_metadata",
                style: preset.style,
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [{ voice: preset.voice }],
        },
        store: false,
      });
      audioData = interaction.output_audio?.data;
      if (!audioData) {
        res.status(502).json({ error: "Ovoz yaratib bo'lmadi." });
        return;
      }
      setCachedAudio(cacheKey, audioData);
    }

    const wavBuf = Buffer.from(audioData, "base64");
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Content-Disposition", `attachment; filename="al-xorazmiy-${presetKey}.wav"`);
    res.setHeader("Content-Length", String(wavBuf.length));
    res.end(wavBuf);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server xatosi";
    console.error("[TTS download error]", message);
    res.status(500).json({ error: message });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
});

// Safe read-only project ZIP download (excludes secrets, node_modules, dist, .git)
app.get("/api/download", async (_req, res) => {
  try {
    const { execFile } = await import("child_process");
    const os = await import("os");
    const tmpZip = path.join(os.tmpdir(), `hisob-yoli-${Date.now()}.zip`);
    const rootDir = __dirname;
    const pyScript = [
      "import os, sys, zipfile",
      "root, out = sys.argv[1], sys.argv[2]",
      "skip_dirs = {'node_modules', 'dist', '.git', '.aistudio'}",
      "skip_files = {'.env', '.env.local', '.env.production'}",
      "with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:",
      "  for dirpath, dirnames, filenames in os.walk(root):",
      "    dirnames[:] = [d for d in dirnames if d not in skip_dirs]",
      "    for f in filenames:",
      "      if f in skip_files:",
      "        continue",
      "      full = os.path.join(dirpath, f)",
      "      rel = os.path.relpath(full, root)",
      "      z.write(full, rel)",
    ].join("\n");

    execFile("python3", ["-c", pyScript, rootDir, tmpZip], (err) => {
      if (err) {
        console.error("[download error]", err.message);
        res.status(500).json({ error: "ZIP arxiv yaratib bo'lmadi." });
        return;
      }
      res.download(tmpZip, "hisob-yoli.zip", (sendErr) => {
        fs.unlink(tmpZip, () => {});
        if (sendErr && !res.headersSent) {
          res.status(500).end();
        }
      });
    });
  } catch (e) {
    console.error("[download error]", e);
    res.status(500).json({ error: "ZIP arxiv yaratib bo'lmadi." });
  }
});

async function start() {
  const isProd = process.env.NODE_ENV === "production";
  if (isProd) {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);

    // Explicitly fall back to index.html for SPA routes in dev
    app.use(async (req, res, next) => {
      if (req.path.startsWith("/api/")) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, "index.html");
        const template = fs.readFileSync(indexPath, "utf-8");
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(html);
      } catch (e) {
        next(e);
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Hisob yo'li server running on http://localhost:${PORT}`);
  });
}

start();
