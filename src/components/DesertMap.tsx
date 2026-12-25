import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Lock,
  Receipt,
  Settings,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { DESERT_MAP_IMAGE, PARCHMENT_SCROLL_IMAGE } from "../data/curriculum";
import { tr } from "../data/script";
import { loadTransparentBuilding } from "../lib/chromaKey";
import type { AppView, ProgressState, Station } from "../types";

interface DesertMapProps {
  stations: Station[];
  progress: ProgressState;
  selectedStationId: string | null;
  onSelectStation: (id: string | null) => void;
  onOpenStep: (
    station: Station,
    stepKind: "lesson" | "concept" | "test" | "homework" | "exam",
    stepId: string
  ) => void;
  onNavigate: (view: AppView) => void;
  onToggleScript: () => void;
  onToggleSound: () => void;
}

const DUST_MOTES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${(i * 7.3 + 4) % 96}%`,
  top: `${(i * 11.7 + 12) % 82}%`,
  size: 2 + (i % 3) * 1.4,
  dur: `${6 + (i % 5) * 2.2}s`,
  delay: `${(i % 6) * -1.4}s`,
}));

/** Renders a station's isometric historical building with transparent cutout */
const HistoricalBuilding: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = "" }) => {
  const [cutoutSrc, setCutoutSrc] = useState<string>(src);

  useEffect(() => {
    let active = true;
    loadTransparentBuilding(src).then((url) => {
      if (active) setCutoutSrc(url);
    });
    return () => {
      active = false;
    };
  }, [src]);

  return (
    <img
      src={cutoutSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`select-none pointer-events-none ${className}`}
    />
  );
};

export const DesertMap: React.FC<DesertMapProps> = ({
  stations,
  progress,
  selectedStationId,
  onSelectStation,
  onOpenStep,
  onNavigate,
  onToggleScript,
  onToggleSound,
}) => {
  const s = progress.script;
  const selectedStation = useMemo(
    () => stations.find((st) => st.id === selectedStationId) ?? null,
    [stations, selectedStationId]
  );

  // Smooth quadratic caravan trail connecting all 5 stations
  const routePoints = useMemo(
    () => stations.map((st) => ({ ...st, px: (st.x / 100) * 1000, py: (st.y / 100) * 560 })),
    [stations]
  );

  const routePathD = useMemo(() => {
    if (routePoints.length < 2) return "";
    let d = `M ${routePoints[0].px} ${routePoints[0].py}`;
    for (let i = 1; i < routePoints.length; i += 1) {
      const prev = routePoints[i - 1];
      const curr = routePoints[i];
      const mx = (prev.px + curr.px) / 2;
      const my = (prev.py + curr.py) / 2 + (i % 2 === 0 ? -36 : 36);
      d += ` Q ${mx} ${my}, ${curr.px} ${curr.py}`;
    }
    return d;
  }, [routePoints]);

  const isStationDone = (st: Station) =>
    st.steps.every((step) => progress.completedSteps.includes(`${st.id}:${step.id}`));

  const isStationUnlocked = (index: number) => {
    if (index === 0) return true;
    const prev = stations[index - 1];
    return prev.steps.some((step) => progress.completedSteps.includes(`${prev.id}:${step.id}`));
  };

  const completedCount = stations.reduce(
    (acc, st) =>
      acc + st.steps.filter((step) => progress.completedSteps.includes(`${st.id}:${step.id}`)).length,
    0
  );
  const totalStepsCount = stations.reduce((acc, st) => acc + st.steps.length, 0);

  const hasPendingHomework = stations.some((st) =>
    st.steps.some(
      (step) => step.kind === "homework" && !progress.completedSteps.includes(`${st.id}:${step.id}`)
    )
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#121740]">
      {/* Painterly Desert Panorama */}
      <img
        src={DESERT_MAP_IMAGE}
        alt="Sahro karvon xaritasi"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover select-none pointer-events-none"
      />

      {/* Atmospheric golden warmth & soft corner vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 52% 48%, rgba(255,216,138,0.06) 0%, rgba(16,22,58,0.28) 72%, rgba(11,15,44,0.68) 100%)",
        }}
      />

      {/* Sunlit drifting sand dust motes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {DUST_MOTES.map((m) => (
          <span
            key={m.id}
            className="dust-mote absolute rounded-full bg-[#ffe6a3]"
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              animationDuration: m.dur,
              animationDelay: m.delay,
              boxShadow: "0 0 8px rgba(255, 224, 130, 0.8)",
            }}
          />
        ))}
      </div>

      {/* Click empty desert to close parchment drawer */}
      <div
        className="absolute inset-0"
        onClick={() => {
          if (selectedStationId) onSelectStation(null);
        }}
      />

      {/* Caravan Golden Route SVG */}
      <svg
        viewBox="0 0 1000 560"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d={routePathD}
          fill="none"
          stroke="rgba(38, 26, 8, 0.42)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d={routePathD}
          fill="none"
          stroke="rgba(255, 232, 179, 0.6)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d={routePathD}
          fill="none"
          stroke="#ffd06b"
          strokeWidth="3.5"
          strokeDasharray="10 8"
          strokeLinecap="round"
          filter="url(#routeGlow)"
          className="route-flow"
        />
      </svg>

      {/* Historical Miniature Building Stations (Bekatlar) directly on the dunes */}
      {stations.map((st, idx) => {
        const done = isStationDone(st);
        const unlocked = isStationUnlocked(idx);
        const isSelected = selectedStationId === st.id;
        const doneInStation = st.steps.filter((step) =>
          progress.completedSteps.includes(`${st.id}:${step.id}`)
        ).length;

        return (
          <button
            key={st.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectStation(st.id);
            }}
            style={{ left: `${st.x}%`, top: `${st.y}%` }}
            className={`group absolute -translate-x-1/2 -translate-y-[66%] flex flex-col items-center cursor-pointer focus-visible:outline-none transition-transform duration-200 ${
              isSelected ? "z-20 scale-105" : "z-10 hover:scale-105"
            }`}
            aria-label={`${st.region} — ${st.name}`}
          >
            {/* Glowing beacon halo under selected/active building */}
            {(isSelected || (unlocked && !done)) && (
              <span
                className="beacon-ring absolute bottom-9 w-24 h-12 rounded-full pointer-events-none"
                style={{
                  border: isSelected ? "3px solid #ffd06b" : "2.5px solid #27d2ca",
                }}
              />
            )}

            {/* Ground sand shadow directly beneath the historical building */}
            <div
              aria-hidden="true"
              className="absolute bottom-[36px] w-28 sm:w-32 h-7 rounded-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse, rgba(42,26,6,0.55) 0%, rgba(42,26,6,0.18) 58%, transparent 78%)",
              }}
            />

            {/* Historical Building Cutout */}
            <div
              className={`relative w-[132px] h-[132px] sm:w-[152px] sm:h-[152px] flex items-end justify-center transition-all duration-200 ${
                !unlocked ? "grayscale-[45%] opacity-85" : ""
              } ${isSelected ? "drop-shadow-[0_0_20px_rgba(255,210,95,0.85)]" : "drop-shadow-[0_12px_16px_rgba(24,14,4,0.48)]"}`}
            >
              <HistoricalBuilding
                src={st.image}
                alt={st.region}
                className="w-full h-full object-contain"
              />

              {/* Small status seal tucked on top-right corner of building */}
              <span
                className={`absolute top-3 right-3 w-8 h-8 rounded-full grid place-items-center border-2 border-[#fff8e6] shadow-md font-display text-xs font-bold ${
                  done
                    ? "bg-[#14b8b1] text-[#032c2a]"
                    : unlocked
                    ? "bg-[#f5ad24] text-[#3a2100]"
                    : "bg-[#4a5574] text-white"
                }`}
              >
                {done ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : unlocked ? (
                  st.order
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
              </span>
            </div>

            {/* Clean aged-parchment style station label tag */}
            <div
              className={`-mt-2 px-3.5 py-1.5 rounded-xl transition-colors shadow-lg text-center border-2 ${
                isSelected
                  ? "bg-[#f5e1b6] border-[#b87300] text-[#2c1a08]"
                  : "bg-[#f0dab0]/95 border-[#8f6834] text-[#2c1a08] group-hover:bg-[#f8e7c2]"
              }`}
            >
              <div className="text-[13px] font-black leading-tight whitespace-nowrap">
                {tr(st.region, s)} · {tr(st.name, s)}
              </div>
              <div className="text-[10.5px] font-extrabold text-[#7d4e15] tabular-nums leading-tight mt-0.5 whitespace-nowrap">
                {doneInStation}/{st.steps.length} {tr("bosqich", s)}
              </div>
            </div>
          </button>
        );
      })}

      {/* HUD Top-Left: Clean Brand Lockup */}
      <div className="absolute left-6 top-5 z-20 pointer-events-none">
        <div className="px-4 py-2.5 rounded-2xl bg-[#10163b]/74 backdrop-blur-md border border-white/15 shadow-lg">
          <div className="flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-[#ffd06b]" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {tr("Hisob yo'li", s)}
            </h1>
          </div>
          <div className="mt-0.5 text-xs font-semibold text-[#f3dfb0] flex items-center gap-2">
            <span>{tr(progress.studentName, s)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {completedCount}/{totalStepsCount} {tr("tugallandi", s)}
            </span>
          </div>
        </div>
      </div>

      {/* HUD Top-Right: Coin Purse, Script, Sound, Parent Panel */}
      <div className="absolute right-6 top-5 z-20 flex items-center gap-2.5">
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#341f00]/88 backdrop-blur-md border-2 border-[#f5ad24] px-4 py-2 text-[#ffd06b] shadow-lg">
          <span className="coin-disc" aria-hidden="true" />
          <span className="font-display text-lg font-bold tabular-nums">{progress.coins}</span>
        </div>

        <button
          type="button"
          onClick={onToggleScript}
          className="h-11 px-3.5 rounded-xl bg-[#10163b]/80 hover:bg-[#1a245c]/95 backdrop-blur-md border border-white/18 text-white text-sm font-extrabold cursor-pointer transition-colors whitespace-nowrap"
          title={tr("Alifboni almashtirish", s)}
        >
          {s === "lat" ? "Ўзб / Кирилл" : "O'zb / Lotin"}
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          className="h-11 w-11 grid place-items-center rounded-xl bg-[#10163b]/80 hover:bg-[#1a245c]/95 backdrop-blur-md border border-white/18 text-white cursor-pointer transition-colors"
          aria-label={tr("Ovozni yoqish/o'chirish", s)}
        >
          {progress.soundEnabled ? (
            <Volume2 className="w-5 h-5 text-[#27d2ca]" />
          ) : (
            <VolumeX className="w-5 h-5 text-white/60" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onNavigate("admin")}
          className="h-11 px-4 rounded-xl bg-[#10163b]/80 hover:bg-[#1a245c]/95 backdrop-blur-md border border-white/18 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
        >
          <Settings className="w-4 h-4 text-[#ffd06b]" />
          <span className="hidden sm:inline">{tr("Ota-ona paneli", s)}</span>
        </button>
      </div>

      {/* HUD Bottom-Left: Achievements, Homework, Certificate, Check */}
      <div className="absolute left-6 bottom-6 z-20 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate("achievements")}
          className="h-11 px-4 rounded-xl bg-[#10163b]/82 hover:bg-[#1c265d]/95 backdrop-blur-md border border-white/18 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-colors shadow-lg whitespace-nowrap"
        >
          <Award className="w-4 h-4 text-[#ffd06b]" />
          {tr("Yutuqlar", s)}
        </button>

        <button
          type="button"
          onClick={() => {
            const hwStation = stations.find((st) => st.steps.some((step) => step.kind === "homework"));
            if (hwStation) {
              const step = hwStation.steps.find((st) => st.kind === "homework")!;
              onOpenStep(hwStation, "homework", step.id);
            }
          }}
          className={`h-11 px-4 rounded-xl backdrop-blur-md text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-colors shadow-lg whitespace-nowrap ${
            hasPendingHomework
              ? "bg-[#d93654]/95 hover:bg-[#e5405f] border border-[#ff9eb0]/40"
              : "bg-[#10163b]/82 hover:bg-[#1c265d]/95 border border-white/18"
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          {tr("Uy vazifasi", s)}
        </button>

        <button
          type="button"
          onClick={() => onNavigate("certificate")}
          className="h-11 px-4 rounded-xl bg-[#10163b]/82 hover:bg-[#1c265d]/95 backdrop-blur-md border border-white/18 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-colors shadow-lg whitespace-nowrap"
        >
          <BookOpen className="w-4 h-4 text-[#27d2ca]" />
          {tr("Sertifikat", s)}
        </button>

        <button
          type="button"
          onClick={() => onNavigate("check")}
          className="h-11 px-4 rounded-xl bg-[#10163b]/82 hover:bg-[#1c265d]/95 backdrop-blur-md border border-white/18 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-colors shadow-lg whitespace-nowrap"
        >
          <Receipt className="w-4 h-4 text-[#ffd06b]" />
          {tr("Chek", s)}
        </button>
      </div>

      {/* Right Slide Drawer: Authentic ANCIENT YELLOWED PARCHMENT SCROLL */}
      {selectedStation && (
        <aside
          className="panel-enter absolute right-6 top-20 bottom-6 w-[min(400px,calc(100vw-3rem))] z-30 flex flex-col drop-shadow-[0_24px_48px_rgba(20,10,2,0.68)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top carved wooden scroll rod */}
          <div className="relative z-20 -mx-2 h-5 rounded-full bg-gradient-to-b from-[#a8753e] via-[#6e461d] to-[#3f260d] border border-[#2c1907] shadow-md flex items-center justify-between px-1">
            <span className="w-4 h-6 rounded-sm bg-gradient-to-r from-[#d8a247] to-[#916018] border border-[#4a2e09]" />
            <span className="w-4 h-6 rounded-sm bg-gradient-to-r from-[#916018] to-[#d8a247] border border-[#4a2e09]" />
          </div>

          {/* Aged Yellowed Manuscript Body */}
          <div className="relative flex-1 overflow-hidden border-x-2 border-[#7c5529] bg-[#edd7a9]">
            {/* Real antique parchment texture cropped inside to exclude dark outer photo border */}
            <img
              src={PARCHMENT_SCROLL_IMAGE}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover scale-[1.24] pointer-events-none select-none opacity-95"
            />

            {/* Subtle warm sepia edge vignette & inner double-ink border */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                boxShadow: "inset 0 0 38px rgba(105,64,20,0.42)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-3 border border-[#6e4a1f]/45 outline outline-1 outline-[#6e4a1f]/25 -outline-offset-4 pointer-events-none"
            />

            {/* Scroll Content */}
            <div className="relative z-10 h-full overflow-y-auto thin-scroll p-6 flex flex-col gap-4 text-[#2d1c0b]">
              {/* Header row with station miniature building emblem & close */}
              <div className="flex items-start justify-between gap-3 border-b border-[#7a5428]/35 pb-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-16 h-16 shrink-0 rounded-xl bg-[#dfc28a]/55 border border-[#7c5529]/45 p-1 shadow-inner">
                    <HistoricalBuilding
                      src={selectedStation.image}
                      alt={selectedStation.region}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#7d4914] tracking-wide">
                      {tr(selectedStation.region, s)}
                    </div>
                    <h2 className="font-display text-2xl font-bold leading-tight text-[#2b1a09] truncate">
                      {tr(selectedStation.name, s)}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectStation(null)}
                  aria-label={tr("Yopish", s)}
                  className="w-9 h-9 rounded-full bg-[#6d4820]/15 hover:bg-[#6d4820]/30 text-[#2b1a09] grid place-items-center cursor-pointer transition-colors shrink-0 border border-[#6d4820]/30"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-[14.5px] font-semibold text-[#452e16] leading-relaxed">
                {tr(selectedStation.description, s)}
              </p>

              {/* Manuscript Step Items */}
              <div className="grid gap-2.5">
                {selectedStation.steps.map((step, i) => {
                  const done = progress.completedSteps.includes(`${selectedStation.id}:${step.id}`);
                  const isNext =
                    !done &&
                    (i === 0 ||
                      progress.completedSteps.includes(
                        `${selectedStation.id}:${selectedStation.steps[i - 1].id}`
                      ));
                  const score = progress.scores[`${selectedStation.id}:${step.id}`];

                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => onOpenStep(selectedStation, step.kind, step.id)}
                      className={`w-full grid grid-cols-[40px_1fr_auto] items-center gap-3 p-3.5 rounded-xl text-left cursor-pointer transition-all border ${
                        done
                          ? "bg-[#c9dfc8]/75 border-[#3f7a58] hover:bg-[#b9d4b8]/85"
                          : isNext
                          ? "bg-[#f8e7ba]/90 border-[#a86a12] shadow-sm hover:bg-[#f2dca2]"
                          : "bg-[#e3caa0]/65 border-[#8a6537]/45 hover:bg-[#dcc08e]/80"
                      }`}
                    >
                      {/* Wax / Brass Seal Number */}
                      <span
                        className={`w-10 h-10 rounded-full grid place-items-center font-display text-sm font-bold shrink-0 border ${
                          done
                            ? "bg-[#1a7a6d] text-[#f2fffc] border-[#0e4f46]"
                            : isNext
                            ? "bg-[#b86d10] text-[#fff8e6] border-[#784304]"
                            : "bg-[#bfa170] text-[#2e1c0a] border-[#7d5f32]"
                        }`}
                      >
                        {done ? <Check className="w-5 h-5 stroke-[3]" /> : i + 1}
                      </span>

                      <div className="min-w-0">
                        <b className="block text-[15px] font-extrabold text-[#2b1a09] truncate">
                          {tr(step.title, s)}
                        </b>
                        <small className="block text-xs font-bold text-[#5c3f1d] truncate">
                          {score !== undefined
                            ? `${tr("Natija", s)}: ${score}%`
                            : tr(step.subtitle, s)}
                        </small>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-sm font-extrabold text-[#854e06] tabular-nums">
                          +{step.coins}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#5c3f1d]" />
                      </div>
                    </button>
                  );
                })}
              </div>

              <details className="border-t border-[#7a5428]/35 pt-3 mt-auto">
                <summary className="cursor-pointer font-extrabold text-sm text-[#2b1a09]">
                  {tr("Bekat haqida qisqacha", s)}
                </summary>
                <p className="mt-2 text-xs sm:text-sm font-semibold text-[#4c3318] leading-relaxed">
                  {tr(selectedStation.tagline, s)} —{" "}
                  {tr("Al-Xorazmiy har bir qadamni o'zbek tilida ravon ovoz bilan tushuntirib beradi.", s)}
                </p>
              </details>
            </div>
          </div>

          {/* Bottom carved wooden scroll rod */}
          <div className="relative z-20 -mx-2 h-5 rounded-full bg-gradient-to-b from-[#a8753e] via-[#6e461d] to-[#3f260d] border border-[#2c1907] shadow-lg flex items-center justify-between px-1">
            <span className="w-4 h-6 rounded-sm bg-gradient-to-r from-[#d8a247] to-[#916018] border border-[#4a2e09]" />
            <span className="w-4 h-6 rounded-sm bg-gradient-to-r from-[#916018] to-[#d8a247] border border-[#4a2e09]" />
          </div>
        </aside>
      )}
    </div>
  );
};
