import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { LESSON_STUDY_IMAGE, VOICE_OPTIONS } from "../data/curriculum";
import { tr } from "../data/script";
import type { UseAlKhwarizmiVoiceResult } from "../hooks/useAlKhwarizmiVoice";
import type { ScriptMode, Station, VoicePresetId } from "../types";
import { AlKhwarizmiCutout } from "./AlKhwarizmiCutout";
import { MathDiagram, MathTokens } from "./MathMarkup";

interface LessonViewProps {
  station: Station;
  script: ScriptMode;
  soundEnabled: boolean;
  voicePreset: VoicePresetId;
  voice: UseAlKhwarizmiVoiceResult;
  onChangeVoicePreset: (preset: VoicePresetId) => void;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (earnedCoins: number) => void;
}

export const LessonView: React.FC<LessonViewProps> = ({
  station,
  script,
  soundEnabled,
  voicePreset,
  voice,
  onChangeVoicePreset,
  onToggleSound,
  onBack,
  onComplete,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [inputVal, setInputVal] = useState("");
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [checkState, setCheckState] = useState<"idle" | "correct" | "wrong">("idle");
  const [bonusCoins, setBonusCoins] = useState(0);
  const [spokenText, setSpokenText] = useState("");

  const step = station.lesson[stepIdx];
  const isLast = stepIdx === station.lesson.length - 1;

  // Speak each step's narration when entering a new step
  useEffect(() => {
    if (!step) return;
    setInputVal("");
    setSelectedOpt(null);
    setCheckState("idle");
    setSpokenText(step.narration);

    if (soundEnabled) {
      void voice.speak(step.narration, voicePreset);
    } else {
      voice.stop();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx, station.id]);

  // Stop audio if user toggles sound off
  useEffect(() => {
    if (!soundEnabled) {
      voice.stop();
    }
  }, [soundEnabled, voice]);

  const handleCheck = () => {
    if (!step.interactive) return;
    const userAns = (step.interactive.type === "mcq" ? selectedOpt : inputVal) || "";
    const normalizedUser = userAns.trim().replace(/\s+/g, "").toLowerCase();
    const normalizedTarget = step.interactive.answer.trim().replace(/\s+/g, "").toLowerCase();

    if (normalizedUser === normalizedTarget) {
      setCheckState("correct");
      setBonusCoins((c) => c + step.interactive!.rewardCoins);
      setSpokenText(step.interactive.correctNarration);
      if (soundEnabled) {
        void voice.speak(step.interactive.correctNarration, voicePreset);
      }
    } else {
      setCheckState("wrong");
      setSpokenText(step.interactive.wrongNarration);
      if (soundEnabled) {
        void voice.speak(step.interactive.wrongNarration, voicePreset);
      }
    }
  };

  const handleNext = () => {
    if (isLast) {
      voice.stop();
      const baseReward = station.steps.find((st) => st.kind === "lesson")?.coins ?? 25;
      onComplete(baseReward + bonusCoins);
    } else {
      setStepIdx((prev) => prev + 1);
    }
  };

  const handleReplay = () => {
    if (spokenText) {
      void voice.speak(spokenText, voicePreset);
    }
  };

  const handlePresetSwitch = (preset: VoicePresetId) => {
    onChangeVoicePreset(preset);
    if (soundEnabled && spokenText) {
      void voice.speak(spokenText, preset);
    }
  };

  const needsAnswer = Boolean(step.interactive) && checkState !== "correct";
  const canSubmit =
    step.interactive?.type === "mcq" ? Boolean(selectedOpt) : inputVal.trim().length > 0;

  return (
    <div className="relative h-full w-full grid grid-cols-1 lg:grid-cols-[1fr_360px] grid-rows-[1fr_auto] overflow-hidden bg-[#2d1a0d]">
      {/* Scholar's study chamber backdrop */}
      <img
        src={LESSON_STUDY_IMAGE}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover opacity-70 pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 82% 55%, rgba(255,204,112,0.16) 0%, rgba(20,16,14,0.48) 56%, rgba(12,14,30,0.72) 100%)",
        }}
      />

      {/* Left Zone: Carved Walnut & Gold Chalkboard (.board) */}
      <section className="relative z-10 m-4 lg:m-5 lg:mr-0 rounded-2xl board-frame flex flex-col overflow-hidden min-h-0">
        <header className="flex items-center justify-between gap-4 px-6 pt-4 pb-2 border-b border-white/10">
          <div className="min-w-0">
            <div className="font-display text-sm text-[#a9e2d2] truncate">
              {tr(station.region, script)} · {tr(station.name, script)}
            </div>
          </div>
          <div className="font-display text-xs sm:text-sm text-[#ffd06b] shrink-0 tabular-nums">
            {tr(step.phase, script)}
          </div>
        </header>

        {/* Handwritten Chalk Lines */}
        <div
          key={`${station.id}-${step.id}`}
          className="flex-1 overflow-y-auto thin-scroll px-7 lg:px-10 py-6 flex flex-col gap-5"
        >
          {step.lines.map((line, i) => (
            <div
              key={i}
              className="chalk-line flex flex-col gap-3"
              style={{ animationDelay: `${i * 0.28}s` }}
            >
              {line.graph && (
                <div className="my-1">
                  <MathDiagram kind={line.graph} />
                </div>
              )}
              <div
                className={`font-chalk leading-[1.35] ${
                  line.kind === "q"
                    ? "text-[34px] lg:text-[42px] font-bold text-[#ffe28d]"
                    : line.kind === "ai"
                    ? "text-[29px] lg:text-[34px] text-[#9de3ff]"
                    : line.kind === "no"
                    ? "text-[29px] lg:text-[34px] text-[#ffb2c1]"
                    : "text-[33px] lg:text-[40px] text-[#f3f7ee]"
                }`}
              >
                <MathTokens tokens={line.tokens} darkSurface />
              </div>
            </div>
          ))}

          {/* Interactive Feedback Chalk Stamp */}
          {checkState === "correct" && (
            <div className="chalk-line font-chalk text-[32px] lg:text-[36px] text-[#5cf0e5] flex items-center gap-2 mt-1">
              <Check className="w-7 h-7 stroke-[3]" />
              <span>
                {tr("Barakalla! To'g'ri javob", script)} (+{step.interactive?.rewardCoins}{" "}
                {tr("tanga", script)})
              </span>
            </div>
          )}

          {checkState === "wrong" && step.interactive && (
            <div className="chalk-line font-chalk text-[28px] lg:text-[32px] text-[#ffb2c1] mt-1">
              {tr("Maslahat", script)}: {tr(step.interactive.hint, script)}
            </div>
          )}

          {/* Subtle chalk stick decoration at bottom-right of board */}
          <div
            aria-hidden="true"
            className="chalk-cursor pointer-events-none ml-auto mt-auto w-3.5 h-10 rounded bg-gradient-to-r from-white to-[#cfd4c8] shadow-lg opacity-80"
          />
        </div>
      </section>

      {/* Right Zone: Full-body transparent Al-Khwarizmi standing right inside the room — NO speech bubble, NO white box */}
      <aside className="relative z-10 hidden lg:flex flex-col items-center justify-end px-2 pt-3 pb-2 min-h-0 overflow-hidden">
        {/* Subtle warm lantern rim behind Al-Khwarizmi */}
        <div
          aria-hidden="true"
          className="absolute bottom-14 left-1/2 -translate-x-1/2 w-[300px] h-[420px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 50% 45%, rgba(255,214,130,0.22) 0%, rgba(255,190,90,0.06) 52%, transparent 74%)",
          }}
        />

        {/* Ground contact shadow under Al-Khwarizmi's shoes */}
        <div
          aria-hidden="true"
          className="absolute bottom-[56px] left-1/2 -translate-x-1/2 w-[210px] h-5 rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(ellipse, rgba(0,0,0,0.58) 0%, transparent 72%)",
          }}
        />

        {/* Full-body cutout standing cleanly with zero white background */}
        <div className="relative flex-1 w-full min-h-0 flex items-end justify-center">
          <AlKhwarizmiCutout
            isSpeaking={voice.isSpeaking}
            className="h-full w-full max-h-[calc(100vh-146px)]"
          />

          {/* Compact floating audio equalizer while Al-Khwarizmi speaks */}
          {(voice.isSpeaking || voice.isLoading) && (
            <div
              className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-end gap-1 h-7 px-3 py-1.5 rounded-full bg-[#121740]/78 backdrop-blur-md border border-[#ffd06b]/35"
              aria-hidden="true"
            >
              {voice.isLoading ? (
                <Loader2 className="w-4 h-4 text-[#ffd06b] animate-spin self-center" />
              ) : (
                [0.45, 0.9, 1, 0.72, 0.42, 0.85, 0.58].map((delay, idx) => (
                  <span
                    key={idx}
                    className="wave-bar w-1 rounded-full bg-[#ffd06b]"
                    style={{
                      height: "14px",
                      animationDelay: `${delay * 0.35}s`,
                      animationDuration: `${0.55 + (idx % 3) * 0.2}s`,
                    }}
                  />
                ))
              )}
            </div>
          )}

          {voice.error && (
            <div className="absolute top-3 inset-x-3 text-[12px] font-bold text-[#ffd4dc] bg-[#4a101d]/90 border border-[#f58aa0]/50 rounded-xl px-3 py-2 text-center shadow-lg">
              {tr(voice.error, script)}
            </div>
          )}
        </div>

        {/* Minimal sleek controls under Al-Khwarizmi's feet */}
        <div className="relative z-20 mt-2 w-full max-w-[320px] flex items-center gap-1.5 bg-[#10163b]/80 backdrop-blur-md p-1 rounded-xl border border-white/15">
          {VOICE_OPTIONS.map((opt) => {
            const active = voicePreset === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePresetSwitch(opt.id)}
                className={`flex-1 py-1.5 px-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors whitespace-nowrap truncate ${
                  active
                    ? "bg-[#f5ad24] text-[#3a2100]"
                    : "text-[#dbe3ff] hover:bg-white/10"
                }`}
                title={tr(opt.subtitle, script)}
              >
                {tr(opt.label, script)}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleReplay}
            disabled={voice.isLoading || !soundEnabled}
            className="h-7 w-7 grid place-items-center rounded-lg bg-white/10 hover:bg-white/20 text-[#ffd06b] cursor-pointer disabled:opacity-40 shrink-0"
            title={tr("Ovozni qayta tinglash", script)}
            aria-label={tr("Ovozni qayta tinglash", script)}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="h-7 w-7 grid place-items-center rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
            aria-label={tr("Ovozni yoqish/o'chirish", script)}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#27d2ca]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#ff9eb0]" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile compact Al-Khwarizmi strip */}
      <div className="lg:hidden relative z-10 mx-4 mt-2 px-3 py-2 rounded-2xl bg-[#10163b]/80 backdrop-blur-md border border-[#d9a342]/45 flex items-center justify-between gap-3 text-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-14 flex items-end justify-center shrink-0">
            <AlKhwarizmiCutout isSpeaking={voice.isSpeaking} className="h-14 w-10" />
          </div>
          <span className="font-display text-xs text-[#ffd06b]">
            {tr("Al-Xorazmiy", script)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReplay}
            disabled={voice.isLoading || !soundEnabled}
            className="p-2 rounded-lg bg-white/12 text-[#ffd06b]"
            aria-label={tr("Tinglash", script)}
          >
            {voice.isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RotateCcw className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="p-2 rounded-lg bg-white/12 text-white"
            aria-label={tr("Ovoz", script)}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#27d2ca]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#ff9eb0]" />
            )}
          </button>
        </div>
      </div>

      {/* Bottom Action Bar (.bar) — Exact original UX */}
      <footer className="relative z-20 lg:col-span-2 px-5 py-4 bg-[#10163b]/88 backdrop-blur-md border-t border-white/12 flex flex-wrap items-center justify-between gap-4 min-h-[84px]">
        {/* Left: Back & Progress Dots */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              voice.stop();
              onBack();
            }}
            className="h-11 px-4 rounded-xl bg-white/12 hover:bg-white/20 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            {tr("Xarita", script)}
          </button>

          <div className="flex items-center gap-2" aria-label="Bosqichlar">
            {station.lesson.map((ls, i) => (
              <span
                key={ls.id}
                className={`h-3 w-3 rounded-full transition-colors ${
                  i < stepIdx
                    ? "bg-[#14b8b1]"
                    : i === stepIdx
                    ? "bg-[#ffd06b] ring-4 ring-[#ffd06b]/25"
                    : "bg-white/25"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right: Interactive Answer Controls + Primary Next/Check Action */}
        <div className="flex items-center gap-3 flex-wrap justify-end">
          {step.interactive && checkState !== "correct" && (
            <>
              {step.interactive.type === "mcq" ? (
                <div className="flex items-center gap-2 flex-wrap">
                  {step.interactive.options?.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSelectedOpt(opt);
                        if (checkState === "wrong") setCheckState("idle");
                      }}
                      className={`h-11 min-w-[74px] px-4 rounded-xl text-base font-extrabold cursor-pointer transition-all ${
                        selectedOpt === opt
                          ? "bg-[#f5ad24] text-[#3a2100] ring-2 ring-white"
                          : "bg-white text-[#171e46] hover:bg-[#edf2fb]"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <label className="flex items-center gap-2 text-white text-sm font-bold">
                  <span>{tr(step.interactive.prompt, script)}</span>
                  <input
                    type="text"
                    value={inputVal}
                    onChange={(e) => {
                      setInputVal(e.target.value);
                      if (checkState === "wrong") setCheckState("idle");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && canSubmit) handleCheck();
                    }}
                    placeholder="?"
                    className="w-24 h-11 px-3 rounded-xl bg-white text-[#171e46] font-extrabold text-xl text-center border-2 border-[#b9c4e6]"
                  />
                </label>
              )}
            </>
          )}

          {needsAnswer ? (
            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleCheck}
              className="btn-go h-12 px-7 rounded-xl text-base cursor-pointer disabled:opacity-45 whitespace-nowrap"
            >
              {tr("Tekshirish", script)}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="btn-go h-12 px-7 rounded-xl text-base flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>{isLast ? tr("Darsni yakunlash", script) : tr("Keyingi", script)}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
