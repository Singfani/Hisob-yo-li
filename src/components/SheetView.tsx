import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Volume2,
  XCircle,
} from "lucide-react";
import { ACHIEVEMENTS } from "../data/curriculum";
import { tr } from "../data/script";
import type { UseAlKhwarizmiVoiceResult } from "../hooks/useAlKhwarizmiVoice";
import type { ProgressState, QuizQuestion, ScriptMode, Station, VoicePresetId } from "../types";
import { MathDiagram, MathTokens } from "./MathMarkup";

interface QuizSheetProps {
  mode: "test" | "homework" | "exam";
  station: Station;
  questions: QuizQuestion[];
  rewardCoins: number;
  script: ScriptMode;
  onBack: () => void;
  onSubmit: (pct: number, earnedCoins: number) => void;
}

const LETTERS = ["A", "B", "C", "D"];

export const QuizSheetView: React.FC<QuizSheetProps> = ({
  mode,
  station,
  questions,
  rewardCoins,
  script,
  onBack,
  onSubmit,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(mode === "exam" ? 180 : 0);

  useEffect(() => {
    if (mode !== "exam" || submitted) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(t);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [mode, submitted]);

  const title =
    mode === "exam"
      ? `${tr("Yakuniy imtihon", script)} · ${tr(station.name, script)}`
      : mode === "homework"
      ? `${tr("Uy vazifasi", script)} · ${tr(station.name, script)}`
      : `${tr("Sinov testi", script)} · ${tr(station.name, script)}`;

  const correctCount = questions.filter((q) => answers[q.id] === q.answerIndex).length;
  const pct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const answeredCount = Object.keys(answers).length;

  const handleFinish = () => {
    setSubmitted(true);
    const earned = Math.max(5, Math.round((rewardCoins * pct) / 100));
    onSubmit(pct, earned);
  };

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");
  const progressPct = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;

  return (
    <div className="h-full w-full grid grid-rows-[auto_auto_1fr_auto] bg-[#edf2fb]">
      {/* Dark Lapis Header */}
      <header className="bg-[#121740] text-white px-6 py-4 flex items-center justify-between gap-4 border-b border-white/10">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold truncate">{title}</h2>
          <p className="text-xs text-[#c7d3f5] font-semibold mt-0.5 tabular-nums">
            {answeredCount}/{questions.length} {tr("javob belgilandi", script)}
          </p>
        </div>
        {mode === "exam" && (
          <div
            className={`flex items-center gap-2 font-display text-lg tabular-nums px-4 py-1.5 rounded-xl border ${
              timeLeft < 40
                ? "bg-[#d93654]/25 border-[#ff8ba0] text-[#ffd4dc]"
                : "bg-white/10 border-white/20 text-[#ffd06b]"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>
              {mins}:{secs}
            </span>
          </div>
        )}
      </header>

      {/* Progress Strip (.qbar) */}
      <div className="h-2 bg-[#0b0f2c]">
        <div
          className={`h-full transition-all duration-300 ${
            mode === "exam" && timeLeft < 40 ? "bg-[#d93654]" : "bg-[#14b8b1]"
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Scrollable Question Cards */}
      <main className="overflow-y-auto thin-scroll p-6 sm:p-8 flex flex-col items-center gap-5">
        {submitted && (
          <div className="w-full max-w-[820px] rounded-2xl bg-[#121740] text-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg border border-[#2d3e8a]">
            <div>
              <div className="text-sm font-bold text-[#ffd06b]">
                {pct >= 70 ? tr("Ajoyib natija!", script) : tr("Yaxshi urinish!", script)}
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold mt-1 tabular-nums">
                {correctCount}/{questions.length} ({pct}%)
              </div>
            </div>
            <div className="flex items-center gap-2.5 bg-[#341f00] border-2 border-[#f5ad24] px-5 py-2.5 rounded-2xl text-[#ffd06b] font-display text-lg tabular-nums">
              <span className="coin-disc" />
              <span>+{Math.max(5, Math.round((rewardCoins * pct) / 100))}</span>
            </div>
          </div>
        )}

        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isOk = submitted && picked === q.answerIndex;
          const isBad = submitted && picked !== q.answerIndex;

          return (
            <article
              key={q.id}
              className={`w-full max-w-[820px] rounded-2xl bg-white p-6 shadow-sm border transition-all ${
                isOk
                  ? "border-[#14b8b1] ring-2 ring-[#14b8b1]/20"
                  : isBad
                  ? "border-[#d93654] ring-2 ring-[#d93654]/20"
                  : "border-[#dbe3f5]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-extrabold text-[#535f8c] tabular-nums">
                  {idx + 1}-{tr("savol", script)}
                </span>
                {isOk && (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0c7e79]">
                    <CheckCircle2 className="w-4 h-4" />
                    {tr("To'g'ri", script)}
                  </span>
                )}
                {isBad && (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#c42847]">
                    <XCircle className="w-4 h-4" />
                    {tr("Xato", script)}
                  </span>
                )}
              </div>

              <div className="text-xl sm:text-2xl font-bold text-[#171e46] leading-relaxed">
                <MathTokens tokens={q.question} darkSurface={false} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                {q.options.map((opt, optIdx) => {
                  const active = picked === optIdx;
                  const revealCorrect = submitted && optIdx === q.answerIndex;
                  const revealWrong = submitted && active && optIdx !== q.answerIndex;

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`flex items-center gap-3.5 p-4 rounded-xl text-left text-lg font-extrabold cursor-pointer transition-all border ${
                        revealCorrect
                          ? "bg-[#e3faf8] border-[#14b8b1] text-[#05403d]"
                          : revealWrong
                          ? "bg-[#ffeef2] border-[#d93654] text-[#8d1730]"
                          : active
                          ? "bg-[#ffe3a3] border-[#f5ad24] text-[#3a2100]"
                          : "bg-[#f3f6fc] border-[#dce4f7] text-[#171e46] hover:bg-[#e8effb]"
                      }`}
                    >
                      <span className="w-9 h-9 rounded-full bg-white grid place-items-center font-display text-sm text-[#171e46] shadow-xs shrink-0">
                        {LETTERS[optIdx]}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="mt-4 pt-4 border-t border-dashed border-[#cbd5ed] text-base font-bold text-[#2b3766]">
                  <span className="text-[#535f8c] mr-2">{tr("Yechim", script)}:</span>
                  <MathTokens tokens={q.solution} darkSurface={false} />
                </div>
              )}
            </article>
          );
        })}
      </main>

      {/* Sticky Footer */}
      <footer className="bg-white border-t border-[#d8e1f5] px-6 py-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="h-11 px-5 rounded-xl bg-[#edf2fb] hover:bg-[#dfe7f7] text-[#171e46] text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr("Xaritaga qaytish", script)}
        </button>

        {!submitted ? (
          <button
            type="button"
            disabled={answeredCount < questions.length}
            onClick={handleFinish}
            className="btn-go h-12 px-7 rounded-xl text-base cursor-pointer disabled:opacity-45"
          >
            {tr("Yakunlash va tekshirish", script)}
          </button>
        ) : (
          <button
            type="button"
            onClick={onBack}
            className="btn-tile h-12 px-7 rounded-xl text-base cursor-pointer"
          >
            {tr("Davom etish", script)}
          </button>
        )}
      </footer>
    </div>
  );
};

interface ConceptSheetProps {
  station: Station;
  script: ScriptMode;
  voicePreset: VoicePresetId;
  voice: UseAlKhwarizmiVoiceResult;
  soundEnabled: boolean;
  onBack: () => void;
  onComplete: () => void;
}

export const ConceptSheetView: React.FC<ConceptSheetProps> = ({
  station,
  script,
  voicePreset,
  voice,
  soundEnabled,
  onBack,
  onComplete,
}) => {
  const [activeSecId, setActiveSecId] = useState<string | null>(null);

  const handleReadSection = (id: string, text: string) => {
    setActiveSecId(id);
    if (soundEnabled) {
      void voice.speak(text, voicePreset);
    }
  };

  return (
    <div className="h-full w-full grid grid-rows-[auto_1fr_auto] bg-[#edf2fb]">
      <header className="bg-[#121740] text-white px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">{tr(station.concept.title, script)}</h2>
          <p className="text-xs text-[#c7d3f5] font-semibold mt-0.5">
            {tr(station.name, script)} · {tr("Tushuncha varag'i", script)}
          </p>
        </div>
      </header>

      <main className="overflow-y-auto thin-scroll p-6 sm:p-8 max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="grid gap-4">
          {station.concept.sections.map((sec) => {
            const isReading = activeSecId === sec.id && (voice.isSpeaking || voice.isLoading);
            return (
              <section
                key={sec.id}
                className={`rounded-2xl p-6 transition-all border ${
                  sec.highlight
                    ? "bg-[#fff4d8] border-[#f5ad24]"
                    : "bg-white border-[#dbe3f5]"
                } ${isReading ? "ring-2 ring-[#14b8b1]" : ""}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-[#171e46]">{tr(sec.title, script)}</h3>
                  <button
                    type="button"
                    onClick={() => handleReadSection(sec.id, `${sec.title}. ${sec.body}`)}
                    disabled={!soundEnabled}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors shrink-0 ${
                      isReading
                        ? "bg-[#14b8b1] text-[#032c2a]"
                        : "bg-[#eef3fc] hover:bg-[#dfe8f9] text-[#171e46]"
                    }`}
                  >
                    {isReading && voice.isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>{tr("O'qib berish", script)}</span>
                  </button>
                </div>
                <p className="mt-2.5 text-[17px] leading-relaxed text-[#2e3a66]">
                  {tr(sec.body, script)}
                </p>
              </section>
            );
          })}
        </div>

        <figure className="rounded-2xl board-frame p-6 text-[#f3f7ee] flex flex-col items-center gap-4">
          <div className="text-sm font-display text-[#ffd06b]">{tr("Asosiy formula", script)}</div>
          <div className="font-chalk text-4xl text-center">
            <MathTokens tokens={station.concept.formula} darkSurface />
          </div>
          <MathDiagram kind={station.graph} />
        </figure>
      </main>

      <footer className="bg-white border-t border-[#d8e1f5] px-6 py-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            voice.stop();
            onBack();
          }}
          className="h-11 px-5 rounded-xl bg-[#edf2fb] hover:bg-[#dfe7f7] text-[#171e46] text-sm font-extrabold flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr("Xarita", script)}
        </button>
        <button
          type="button"
          onClick={() => {
            voice.stop();
            onComplete();
          }}
          className="btn-go h-12 px-7 rounded-xl text-base cursor-pointer"
        >
          {tr("Tushundim (+10 tanga)", script)}
        </button>
      </footer>
    </div>
  );
};

export const AchievementsSheetView: React.FC<{
  progress: ProgressState;
  onBack: () => void;
}> = ({ progress, onBack }) => {
  const s = progress.script;
  return (
    <div className="h-full w-full grid grid-rows-[auto_1fr_auto] bg-[#edf2fb]">
      <header className="bg-[#121740] text-white px-6 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">{tr("Yutuqlar", s)}</h2>
          <p className="text-xs text-[#c7d3f5] font-semibold mt-0.5 tabular-nums">
            {progress.unlockedAchievements.length}/{ACHIEVEMENTS.length} {tr("ochilgan", s)}
          </p>
        </div>
      </header>

      <main className="overflow-y-auto thin-scroll p-6 sm:p-8 flex flex-col items-center gap-4">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = progress.unlockedAchievements.includes(ach.id);
          return (
            <div
              key={ach.id}
              className={`w-full max-w-[780px] rounded-2xl p-5 flex items-center justify-between gap-4 border transition-opacity ${
                unlocked
                  ? "bg-white border-[#14b8b1] shadow-sm"
                  : "bg-white/70 border-[#dbe3f5] opacity-65"
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl grid place-items-center shrink-0 ${
                    unlocked ? "bg-[#fff2cf] text-[#b87300]" : "bg-[#e3e9f6] text-[#6d789f]"
                  }`}
                >
                  {unlocked ? <Award className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#171e46]">{tr(ach.title, s)}</h3>
                  <p className="text-sm text-[#535f8c] mt-0.5">{tr(ach.description, s)}</p>
                  <span className="inline-block mt-1 text-xs font-extrabold text-[#0c7e79]">
                    {unlocked ? tr("Qo'lga kiritildi", s) : tr(ach.conditionLabel, s)}
                  </span>
                </div>
              </div>
              <div className="text-base font-display font-bold text-[#9a6200] tabular-nums shrink-0">
                +{ach.coins}
              </div>
            </div>
          );
        })}
      </main>

      <footer className="bg-white border-t border-[#d8e1f5] px-6 py-4 flex justify-start">
        <button
          type="button"
          onClick={onBack}
          className="h-11 px-5 rounded-xl bg-[#edf2fb] hover:bg-[#dfe7f7] text-[#171e46] text-sm font-extrabold flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr("Xaritaga qaytish", s)}
        </button>
      </footer>
    </div>
  );
};
