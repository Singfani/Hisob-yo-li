import React, { useEffect, useRef } from "react";
import { AL_KHWARIZMI_VIDEO } from "../data/curriculum";
import { stripWhiteBackground } from "../lib/chromaKey";

interface AlKhwarizmiCutoutProps {
  isSpeaking: boolean;
  className?: string;
}

/**
 * Renders the full-body Al-Khwarizmi video with its white studio background
 * cleanly removed in real time via border-seeded flood-fill onto a transparent canvas.
 * Embedded English audio in the video is ALWAYS strictly muted.
 */
export const AlKhwarizmiCutout: React.FC<AlKhwarizmiCutoutProps> = ({
  isSpeaking,
  className = "",
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const speakingRef = useRef(isSpeaking);
  speakingRef.current = isSpeaking;

  useEffect(() => {
    const vid = videoRef.current;
    const canvas = canvasRef.current;
    if (!vid || !canvas) return;

    // Permanently mute original English audio inside the video
    vid.muted = true;
    vid.defaultMuted = true;
    vid.volume = 0;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    // Internal processing resolution kept crisp & ultra-fast (~60fps)
    const cw = 320;
    const ch = 568;
    canvas.width = cw;
    canvas.height = ch;

    let rafId = 0;
    let disposed = false;

    const drawFrame = () => {
      if (disposed) return;
      if (vid.readyState >= 2) {
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(vid, 0, 0, cw, ch);
        const frame = ctx.getImageData(0, 0, cw, ch);
        stripWhiteBackground(frame, {
          threshold: 214,
          softThreshold: 238,
          satTolerance: 30,
          bottomShadowTolerance: 22,
        });
        ctx.putImageData(frame, 0, 0);
      }
      if (speakingRef.current) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const handleLoaded = () => {
      vid.muted = true;
      vid.volume = 0;
      if (!speakingRef.current) {
        try {
          vid.currentTime = 0.08;
        } catch {
          // ignore
        }
      }
      drawFrame();
    };

    const handleSeeked = () => {
      drawFrame();
    };

    vid.addEventListener("loadeddata", handleLoaded);
    vid.addEventListener("seeked", handleSeeked);

    if (vid.readyState >= 2) {
      drawFrame();
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      vid.removeEventListener("loadeddata", handleLoaded);
      vid.removeEventListener("seeked", handleSeeked);
    };
  }, []);

  // Sync play/pause & RAF loop cleanly with Uzbek AI speaking state
  useEffect(() => {
    const vid = videoRef.current;
    const canvas = canvasRef.current;
    if (!vid || !canvas) return;

    vid.muted = true;
    vid.volume = 0;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let rafId = 0;

    const loop = () => {
      if (ctx && vid.readyState >= 2) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        stripWhiteBackground(frame, {
          threshold: 214,
          softThreshold: 238,
          satTolerance: 30,
          bottomShadowTolerance: 22,
        });
        ctx.putImageData(frame, 0, 0);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    if (isSpeaking) {
      vid.play().catch(() => {
        // Autoplay safety
      });
      rafId = window.requestAnimationFrame(loop);
    } else {
      vid.pause();
      if (vid.readyState >= 1) {
        try {
          vid.currentTime = 0.08;
        } catch {
          // ignore
        }
      }
    }

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isSpeaking]);

  return (
    <div className={`relative flex items-end justify-center ${className}`}>
      {/* Hidden source video — ALWAYS muted */}
      <video
        ref={videoRef}
        src={AL_KHWARIZMI_VIDEO}
        muted
        playsInline
        loop
        preload="auto"
        aria-hidden="true"
        className="hidden"
      />

      {/* Crisp transparent cutout canvas showing full-body Al-Khwarizmi */}
      <canvas
        ref={canvasRef}
        aria-label="Al-Xorazmiy ustoz"
        className="h-full w-auto max-w-full object-contain pointer-events-none select-none drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
      />
    </div>
  );
};
