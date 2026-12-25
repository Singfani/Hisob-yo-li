# Al-Xorazmiy Ovozi (Alohida modul va namunalar)

Ushbu papka asosiy **Hisob yo'li** loyihasiga Al-Xorazmiy ovozini oson ulash uchun tayyorlangan.

## Papka tarkibi
- `al-xorazmiy-donishmand.wav` — Al-Xorazmiy (vazmin, chuqur erkak ovozi — `Charon`)
- `al-xorazmiy-vazmin.wav` — Vazmin ustoz (`Orus`)
- `al-xorazmiy-joshqin.wav` — Jo'shqin ustoz (`Fenrir`)
- `tts-server.js` — Node/Express uchun `POST /api/tts` server moduli (`gemini-3.8-flash-tts`, `apiVersion: "v1beta"`)
- `voice-client.js` — brauzer uchun tayyor ES modul (`edgeSay`, `uzVoices`, `stopVoice`)

## Ulash tartibi

1. Serverga `@google/genai` paketini o'rnating va `.env` ga `GEMINI_API_KEY` qo'ying:
   ```bash
   npm install @google/genai
   ```
2. Express serveringizda (`server.js` / `server.ts`) ro'yxatdan o'tkazing:
   ```js
   import { registerAlKhwarizmiTts } from "./al-xorazmiy-ovoz/tts-server.js";
   registerAlKhwarizmiTts(app);
   ```
3. Brauzerdagi `ovoz.html` ichida eski `./edgevoice.js` importini almashtiring:
   ```js
   import { uzVoices, edgeSay, stopVoice } from "./al-xorazmiy-ovoz/voice-client.js";
   ```

## Sozlamalar
- Standart tezlik: `1.15` (`audio.preservesPitch = true` — ovoz tembri o'zgarmaydi).
- Ovoz uslublari: `"scholar"` (tavsiya etiladi), `"crisp"`, `"warm"`.
