import { useCallback, useEffect, useState } from "react";
import { CertificateView, CheckView } from "./components/CertificateAndCheck";
import { DesertMap } from "./components/DesertMap";
import { LessonView } from "./components/LessonView";
import { ParentPanel } from "./components/ParentPanel";
import {
  AchievementsSheetView,
  ConceptSheetView,
  QuizSheetView,
} from "./components/SheetView";
import { STATIONS } from "./data/curriculum";
import { tr } from "./data/script";
import { useAlKhwarizmiVoice } from "./hooks/useAlKhwarizmiVoice";
import type { AppView, ProgressState, Station, VoicePresetId } from "./types";

const STORAGE_KEY = "hisob_yoli_state_v2";

const DEFAULT_PROGRESS: ProgressState = {
  studentName: "Azizbek",
  script: "lat",
  voicePreset: "scholar",
  voiceSpeed: 1.15,
  soundEnabled: true,
  coinValueSom: 1000,
  coins: 45,
  completedSteps: [],
  scores: {},
  history: [],
  unlockedAchievements: [],
};

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return { ...DEFAULT_PROGRESS, ...parsed };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);
  const [view, setView] = useState<AppView>("map");
  const [selectedStationId, setSelectedStationId] = useState<string | null>("bekat-1");
  const [activeStation, setActiveStation] = useState<Station>(STATIONS[0]);
  const [activeStepId, setActiveStepId] = useState<string>("lesson");
  const [toast, setToast] = useState<string | null>(null);

  const voice = useAlKhwarizmiVoice(
    progress.voicePreset,
    progress.soundEnabled,
    progress.voiceSpeed ?? 1.15
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    document.body.classList.toggle("cyr", progress.script === "cyr");
  }, [progress.script]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3200);
  }, []);

  const updateProgress = useCallback((patch: Partial<ProgressState>) => {
    setProgress((prev) => ({ ...prev, ...patch }));
  }, []);

  const recordCompletion = useCallback(
    (
      station: Station,
      stepId: string,
      kindLabel: string,
      earnedCoins: number,
      scorePct?: number
    ) => {
      const key = `${station.id}:${stepId}`;
      const today = new Date().toLocaleDateString("uz-UZ");

      setProgress((prev) => {
        const already = prev.completedSteps.includes(key);
        const nextCoins = prev.coins + (already ? Math.round(earnedCoins * 0.2) : earnedCoins);
        const nextCompleted = already ? prev.completedSteps : [...prev.completedSteps, key];
        const nextScores =
          scorePct !== undefined ? { ...prev.scores, [key]: scorePct } : prev.scores;

        const nextUnlocked = new Set(prev.unlockedAchievements);
        let bonusAchCoins = 0;

        if (nextCompleted.length >= 1 && !nextUnlocked.has("first_step")) {
          nextUnlocked.add("first_step");
          bonusAchCoins += 20;
        }
        if (nextCoins >= 100 && !nextUnlocked.has("coin_100")) {
          nextUnlocked.add("coin_100");
          bonusAchCoins += 30;
        }
        if (nextCompleted.includes("bekat-2:lesson") && !nextUnlocked.has("algebra_master")) {
          nextUnlocked.add("algebra_master");
          bonusAchCoins += 40;
        }
        if (nextCompleted.includes("bekat-5:exam") && !nextUnlocked.has("scholar_star")) {
          nextUnlocked.add("scholar_star");
          bonusAchCoins += 60;
        }

        const entry = {
          id: `${Date.now()}`,
          date: today,
          stationName: station.name,
          kind: kindLabel,
          score: scorePct !== undefined ? `${scorePct}%` : "100%",
          coins: earnedCoins + bonusAchCoins,
        };

        return {
          ...prev,
          coins: nextCoins + bonusAchCoins,
          completedSteps: nextCompleted,
          scores: nextScores,
          unlockedAchievements: Array.from(nextUnlocked),
          history: [entry, ...prev.history].slice(0, 40),
        };
      });

      showToast(
        `${tr("Barakalla!", progress.script)} +${earnedCoins} ${tr("tanga qo'shildi", progress.script)}`
      );
    },
    [progress.script, showToast]
  );

  const handleOpenStep = (
    station: Station,
    kind: "lesson" | "concept" | "test" | "homework" | "exam",
    stepId: string
  ) => {
    voice.stop();
    setActiveStation(station);
    setActiveStepId(stepId);
    setView(kind);
  };

  const handleToggleScript = () => {
    setProgress((prev) => ({
      ...prev,
      script: prev.script === "lat" ? "cyr" : "lat",
    }));
  };

  const handleToggleSound = () => {
    setProgress((prev) => {
      const next = !prev.soundEnabled;
      if (!next) voice.stop();
      return { ...prev, soundEnabled: next };
    });
  };

  const handleChangeVoicePreset = (preset: VoicePresetId) => {
    setProgress((prev) => ({ ...prev, voicePreset: preset }));
  };

  const handleResetProgress = () => {
    voice.stop();
    setProgress(DEFAULT_PROGRESS);
    showToast(tr("Natijalar tozalandi", progress.script));
  };

  const activeStepMeta = activeStation.steps.find((s) => s.id === activeStepId);

  return (
    <div className="h-full w-full relative overflow-hidden">
      {view === "map" && (
        <DesertMap
          stations={STATIONS}
          progress={progress}
          selectedStationId={selectedStationId}
          onSelectStation={setSelectedStationId}
          onOpenStep={handleOpenStep}
          onNavigate={(v) => {
            voice.stop();
            setView(v);
          }}
          onToggleScript={handleToggleScript}
          onToggleSound={handleToggleSound}
        />
      )}

      {view === "lesson" && (
        <LessonView
          station={activeStation}
          script={progress.script}
          soundEnabled={progress.soundEnabled}
          voicePreset={progress.voicePreset}
          voice={voice}
          onChangeVoicePreset={handleChangeVoicePreset}
          onToggleSound={handleToggleSound}
          onBack={() => setView("map")}
          onComplete={(earned) => {
            recordCompletion(activeStation, activeStepId, "Dars", earned, 100);
            setView("map");
          }}
        />
      )}

      {view === "concept" && (
        <ConceptSheetView
          station={activeStation}
          script={progress.script}
          voicePreset={progress.voicePreset}
          voice={voice}
          soundEnabled={progress.soundEnabled}
          onBack={() => setView("map")}
          onComplete={() => {
            recordCompletion(
              activeStation,
              activeStepId,
              "Tushuncha",
              activeStepMeta?.coins ?? 10,
              100
            );
            setView("map");
          }}
        />
      )}

      {(view === "test" || view === "homework" || view === "exam") && (
        <QuizSheetView
          mode={view}
          station={activeStation}
          questions={
            view === "exam"
              ? activeStation.exam
              : view === "homework"
              ? activeStation.homework
              : activeStation.test
          }
          rewardCoins={activeStepMeta?.coins ?? 30}
          script={progress.script}
          onBack={() => setView("map")}
          onSubmit={(pct, earned) => {
            const label =
              view === "exam" ? "Imtihon" : view === "homework" ? "Uy vazifasi" : "Test";
            recordCompletion(activeStation, activeStepId, label, earned, pct);
          }}
        />
      )}

      {view === "achievements" && (
        <AchievementsSheetView progress={progress} onBack={() => setView("map")} />
      )}

      {view === "admin" && (
        <ParentPanel
          progress={progress}
          voice={voice}
          onUpdateProgress={updateProgress}
          onNavigate={(v) => {
            voice.stop();
            setView(v);
          }}
          onResetProgress={handleResetProgress}
        />
      )}

      {view === "certificate" && (
        <CertificateView progress={progress} onBack={() => setView("map")} />
      )}

      {view === "check" && (
        <CheckView progress={progress} onBack={() => setView("map")} />
      )}

      {/* Subtle Toast Notification matching original #toast */}
      <div
        role="status"
        className={`fixed left-1/2 bottom-8 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#121740] text-white font-bold text-sm border border-[#ffd06b]/45 shadow-2xl transition-all duration-200 pointer-events-none ${
          toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
        }`}
      >
        {toast}
      </div>
    </div>
  );
}
