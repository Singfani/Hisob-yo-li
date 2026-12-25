import { useCallback, useEffect, useRef, useState } from "react";
import type { VoicePresetId } from "../types";

export interface UseAlKhwarizmiVoiceResult {
  isSpeaking: boolean;
  isLoading: boolean;
  error: string | null;
  speak: (text: string, presetOverride?: VoicePresetId, speedOverride?: number) => Promise<void>;
  downloadWav: (text: string, presetOverride?: VoicePresetId, filename?: string) => Promise<void>;
  stop: () => void;
}

// Client-side object URL cache so replaying or downloading any Al-Khwarizmi clip is instantaneous
const clientAudioCache = new Map<string, string>();

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const byteString = atob(base64);
  const bytes = new Uint8Array(byteString.length);
  for (let i = 0; i < byteString.length; i += 1) {
    bytes[i] = byteString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export function useAlKhwarizmiVoice(
  defaultPreset: VoicePresetId,
  soundEnabled: boolean,
  playbackRate = 1.15
): UseAlKhwarizmiVoiceResult {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const reqIdRef = useRef(0);

  const stop = useCallback(() => {
    reqIdRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsSpeaking(false);
    setIsLoading(false);
  }, []);

  // Apply playbackRate live if user adjusts voice speed while speaking
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.preservesPitch = true;
    }
  }, [playbackRate]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const fetchOrGetUrl = useCallback(async (text: string, preset: VoicePresetId): Promise<string> => {
    const key = `v2::${preset}::${text}`;
    const existing = clientAudioCache.get(key);
    if (existing) return existing;

    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, preset }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      audio?: string;
      mimeType?: string;
      error?: string;
    };

    if (!res.ok || !data.audio) {
      throw new Error(data.error || "Ovozni yuklab bo'lmadi.");
    }

    const url = base64ToBlobUrl(data.audio, data.mimeType || "audio/wav");
    clientAudioCache.set(key, url);
    return url;
  }, []);

  const speak = useCallback(
    async (text: string, presetOverride?: VoicePresetId, speedOverride?: number) => {
      const cleaned = text.trim();
      if (!cleaned || !soundEnabled) {
        stop();
        return;
      }

      stop();
      const currentReq = reqIdRef.current;
      const preset = presetOverride || defaultPreset;
      const rate = speedOverride ?? playbackRate;

      setError(null);

      try {
        const key = `v2::${preset}::${cleaned}`;
        if (!clientAudioCache.has(key)) setIsLoading(true);

        const url = await fetchOrGetUrl(cleaned, preset);
        if (currentReq !== reqIdRef.current) return;

        const audio = new Audio(url);
        audio.preservesPitch = true;
        audio.playbackRate = rate;
        audioRef.current = audio;

        audio.onplay = () => {
          if (currentReq === reqIdRef.current) {
            setIsLoading(false);
            setIsSpeaking(true);
          }
        };

        audio.onended = () => {
          if (currentReq === reqIdRef.current) {
            setIsSpeaking(false);
            setIsLoading(false);
            audioRef.current = null;
          }
        };

        audio.onerror = () => {
          if (currentReq === reqIdRef.current) {
            setIsSpeaking(false);
            setIsLoading(false);
            setError("Audio ijro etishda xatolik yuz berdi.");
            audioRef.current = null;
          }
        };

        await audio.play();
      } catch (err) {
        if (currentReq !== reqIdRef.current) return;
        setIsLoading(false);
        setIsSpeaking(false);
        const msg = err instanceof Error ? err.message : "Ovoz xatosi";
        setError(msg);
      }
    },
    [defaultPreset, fetchOrGetUrl, playbackRate, soundEnabled, stop]
  );

  const downloadWav = useCallback(
    async (text: string, presetOverride?: VoicePresetId, filename?: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      const preset = presetOverride || defaultPreset;
      setError(null);
      setIsLoading(true);
      try {
        const url = await fetchOrGetUrl(cleaned, preset);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename || `al-xorazmiy-${preset}.wav`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "WAV yuklab olishda xatolik";
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [defaultPreset, fetchOrGetUrl]
  );

  return { isSpeaking, isLoading, error, speak, downloadWav, stop };
}
