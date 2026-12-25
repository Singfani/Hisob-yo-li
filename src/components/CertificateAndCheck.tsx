import React from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { CERTIFICATE_BG_IMAGE, STATIONS } from "../data/curriculum";
import { tr } from "../data/script";
import type { ProgressState } from "../types";

export const CertificateView: React.FC<{
  progress: ProgressState;
  onBack: () => void;
}> = ({ progress, onBack }) => {
  const s = progress.script;
  const totalSteps = STATIONS.reduce((a, st) => a + st.steps.length, 0);
  const doneSteps = progress.completedSteps.length;
  const dateStr = new Date().toLocaleDateString("uz-UZ");

  return (
    <div className="h-full w-full flex flex-col bg-[#1b2149] overflow-auto">
      <div className="no-print px-6 py-4 flex items-center justify-between bg-[#121740] border-b border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-4 rounded-xl bg-white/12 hover:bg-white/20 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr("Orqaga", s)}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-go h-10 px-5 rounded-xl text-sm flex items-center gap-2 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          {tr("Chop etish", s)}
        </button>
      </div>

      <div className="flex-1 grid place-items-center p-6">
        <div
          className="print-area relative w-full max-w-[980px] aspect-[297/209] bg-[#fffaf0] rounded-xl shadow-2xl overflow-hidden text-[#1a1f4d]"
        >
          <img
            src={CERTIFICATE_BG_IMAGE}
            alt="Sertifikat naqshli hoshiya"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />

          <div className="relative z-10 h-full px-[12%] py-[10%] flex flex-col items-center text-center">
            <div className="font-display text-sm sm:text-base font-semibold text-[#0e8580]">
              {tr("Hisob yo'li · Al-Xorazmiy maktabi", s)}
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold mt-4 text-[#171e46]">
              {tr("Sertifikat", s)}
            </h1>
            <p className="text-sm sm:text-base text-[#535f8c] mt-3">
              {tr("Ushbu faxriy yorliq quyidagi o'quvchiga topshiriladi:", s)}
            </p>
            <div className="font-display text-2xl sm:text-4xl font-bold mt-3 px-8 pb-2 border-b-[3px] border-[#f5ad24] text-[#171e46]">
              {tr(progress.studentName, s)}
            </div>
            <p className="text-sm sm:text-lg leading-relaxed max-w-xl mt-4 text-[#2c3563]">
              {tr(
                "Xorazm sahrosi bo'ylab matematika sarguzashtida faol qatnashib, Al-Xorazmiy saboqlarini muvaffaqiyatli o'zlashtirgani uchun.",
                s
              )}
            </p>

            <div className="flex flex-wrap justify-center gap-4 mt-5">
              <div className="min-w-[130px] px-5 py-2.5 rounded-xl bg-[#121740] text-white">
                <b className="block font-display text-xl text-[#ffd06b] tabular-nums">
                  {progress.coins}
                </b>
                <span className="text-[11px] font-bold">{tr("Oltin tanga", s)}</span>
              </div>
              <div className="min-w-[130px] px-5 py-2.5 rounded-xl bg-[#121740] text-white">
                <b className="block font-display text-xl text-[#27d2ca] tabular-nums">
                  {doneSteps}/{totalSteps}
                </b>
                <span className="text-[11px] font-bold">{tr("Bosqich", s)}</span>
              </div>
            </div>

            <div className="mt-auto w-full flex items-end justify-between text-xs sm:text-sm font-bold text-[#171e46]">
              <div className="text-left">
                <div>{tr("Sana", s)}: {dateStr}</div>
              </div>
              <div className="w-44 border-t border-[#171e46] pt-1.5 text-center">
                {tr("Ustoz Al-Xorazmiy", s)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CheckView: React.FC<{
  progress: ProgressState;
  onBack: () => void;
}> = ({ progress, onBack }) => {
  const s = progress.script;
  const totalSom = progress.coins * progress.coinValueSom;
  const dateStr = new Date().toLocaleDateString("uz-UZ");

  return (
    <div className="h-full w-full flex flex-col bg-[#1b2149] overflow-auto">
      <div className="no-print px-6 py-4 flex items-center justify-between bg-[#121740] border-b border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-4 rounded-xl bg-white/12 hover:bg-white/20 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr("Orqaga", s)}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-go h-10 px-5 rounded-xl text-sm flex items-center gap-2 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          {tr("Chop etish", s)}
        </button>
      </div>

      <div className="flex-1 grid place-items-center p-6">
        <div className="print-area w-full max-w-[760px] aspect-[210/147] p-4 bg-white rounded-xl shadow-2xl text-[#171e46]">
          <div className="h-full border-4 border-[#24388e] outline-2 outline-[#f5ad24] -outline-offset-[10px] p-8 flex flex-col bg-[#fffaf0]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold text-[#0e8580]">
                  {tr("Hisob yo'li · Rag'bat cheki", s)}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                  {tr("Oltin Tanga Cheki", s)}
                </h1>
              </div>
              <div className="font-display text-xl sm:text-2xl font-bold bg-[#f5ad24] text-[#3a2100] px-5 py-2.5 rounded-xl tabular-nums shrink-0">
                {totalSom.toLocaleString("uz-UZ")} {tr("so'm", s)}
              </div>
            </div>

            <div className="grid grid-cols-[150px_1fr] gap-y-4 gap-x-4 my-8 text-base sm:text-lg">
              <span className="text-[#535f8c] font-bold">{tr("O'quvchi", s)}:</span>
              <b className="border-b border-[#171e46] pb-0.5">{tr(progress.studentName, s)}</b>

              <span className="text-[#535f8c] font-bold">{tr("To'plangan tanga", s)}:</span>
              <b className="border-b border-[#171e46] pb-0.5 tabular-nums">
                {progress.coins} {tr("tanga", s)}
              </b>

              <span className="text-[#535f8c] font-bold">{tr("1 tanga qiymati", s)}:</span>
              <b className="border-b border-[#171e46] pb-0.5 tabular-nums">
                {progress.coinValueSom.toLocaleString("uz-UZ")} {tr("so'm", s)}
              </b>
            </div>

            <div className="mt-auto flex items-end justify-between text-xs sm:text-sm font-bold">
              <span>{tr("Sana", s)}: {dateStr}</span>
              <div className="w-52 border-t border-[#171e46] pt-1.5 text-center">
                {tr("Ota-ona imzosi", s)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
