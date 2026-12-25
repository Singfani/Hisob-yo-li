import React, { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Download,
  History,
  LayoutDashboard,
  Loader2,
  Receipt,
  Settings,
  Volume2,
} from "lucide-react";
import { STATIONS, VOICE_OPTIONS } from "../data/curriculum";
import { tr } from "../data/script";
import type { UseAlKhwarizmiVoiceResult } from "../hooks/useAlKhwarizmiVoice";
import type { AppView, ProgressState, VoicePresetId } from "../types";

interface ParentPanelProps {
  progress: ProgressState;
  voice: UseAlKhwarizmiVoiceResult;
  onUpdateProgress: (patch: Partial<ProgressState>) => void;
  onNavigate: (view: AppView) => void;
  onResetProgress: () => void;
}

type AdminTab = "overview" | "settings" | "voice" | "history";

export const ParentPanel: React.FC<ParentPanelProps> = ({
  progress,
  voice,
  onUpdateProgress,
  onNavigate,
  onResetProgress,
}) => {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [previewId, setPreviewId] = useState<VoicePresetId | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [dlMsg, setDlMsg] = useState<string | null>(null);
  const [customText, setCustomText] = useState(
    "Assalomu alaykum! Men Muhammad al-Xorazmiyman. Keling, matematika olamini birgalikda kashf etamiz."
  );
  const [wavBusyKey, setWavBusyKey] = useState<string | null>(null);
  const s = progress.script;

  const handleDownloadWav = async (
    text: string,
    presetId: VoicePresetId,
    filename: string,
    busyKey: string
  ) => {
    setWavBusyKey(busyKey);
    try {
      await voice.downloadWav(text, presetId, filename);
    } finally {
      setWavBusyKey(null);
    }
  };

  const handleDownloadZip = async () => {
    setDownloading(true);
    setDlMsg(null);
    try {
      const res = await fetch("/api/download", { credentials: "same-origin" });
      if (!res.ok) throw new Error("Serverdan arxiv olinmadi");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "hisob-yoli.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      setDlMsg("hisob-yoli.zip tayyorlandi!");
    } catch (e) {
      const errText = e instanceof Error ? e.message : "Yuklab olib bo'lmadi";
      setDlMsg(errText);
    } finally {
      setDownloading(false);
    }
  };

  const totalSteps = STATIONS.reduce((a, st) => a + st.steps.length, 0);
  const doneSteps = progress.completedSteps.length;
  const totalValueSom = progress.coins * progress.coinValueSom;

  const handleVoiceTest = async (presetId: VoicePresetId) => {
    setPreviewId(presetId);
    onUpdateProgress({ voicePreset: presetId, soundEnabled: true });
    await voice.speak(
      "Assalomu alaykum! Men Muhammad al-Xorazmiyman. Keling, matematika olamini birgalikda kashf etamiz.",
      presetId
    );
  };

  return (
    <div className="h-full w-full grid grid-cols-1 md:grid-cols-[250px_1fr] bg-[#edf2fb]">
      {/* Dark Lapis Sidebar (.admin nav) */}
      <nav className="bg-[#121740] p-5 flex flex-col gap-2 text-white">
        <h2 className="font-display text-lg px-3 pb-4 border-b border-white/10">
          {tr("Ota-ona paneli", s)}
        </h2>

        {(
          [
            { id: "overview", label: "Umumiy natija", Icon: LayoutDashboard },
            { id: "voice", label: "Al-Xorazmiy ovozi", Icon: Volume2 },
            { id: "settings", label: "Sozlamalar", Icon: Settings },
            { id: "history", label: "Tarix", Icon: History },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-extrabold cursor-pointer transition-colors ${
              tab === id
                ? "bg-[#f5ad24] text-[#3a2100]"
                : "text-[#cfd8ff] hover:bg-white/10"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{tr(label, s)}</span>
          </button>
        ))}

        <div className="mt-4 pt-4 border-t border-white/10 grid gap-2">
          <button
            type="button"
            onClick={() => onNavigate("certificate")}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-left text-sm font-bold text-[#a9e2d2] hover:bg-white/10 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>{tr("Sertifikat", s)}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("check")}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-left text-sm font-bold text-[#ffd06b] hover:bg-white/10 cursor-pointer"
          >
            <Receipt className="w-4 h-4 shrink-0" />
            <span>{tr("Chek chiqarish", s)}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            voice.stop();
            onNavigate("map");
          }}
          className="mt-auto w-full flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/18 text-white text-sm font-extrabold cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{tr("Xaritaga qaytish", s)}</span>
        </button>
      </nav>

      {/* Main Content */}
      <main className="overflow-y-auto thin-scroll p-6 sm:p-9 flex flex-col gap-5">
        {tab === "overview" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl">
              <div className="rounded-2xl bg-white p-5 border border-[#dbe3f5]">
                <div className="text-xs font-bold text-[#535f8c]">{tr("To'plangan tangalar", s)}</div>
                <div className="font-display text-3xl font-bold text-[#9a6200] mt-1 tabular-nums">
                  {progress.coins}
                </div>
              </div>
              <div className="rounded-2xl bg-white p-5 border border-[#dbe3f5]">
                <div className="text-xs font-bold text-[#535f8c]">{tr("Rag'bat qiymati", s)}</div>
                <div className="font-display text-3xl font-bold text-[#0c7e79] mt-1 tabular-nums">
                  {totalValueSom.toLocaleString("uz-UZ")} {tr("so'm", s)}
                </div>
              </div>
              <div className="rounded-2xl bg-white p-5 border border-[#dbe3f5]">
                <div className="text-xs font-bold text-[#535f8c]">{tr("Tugallangan bosqichlar", s)}</div>
                <div className="font-display text-3xl font-bold text-[#171e46] mt-1 tabular-nums">
                  {doneSteps}/{totalSteps}
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 border border-[#dbe3f5] max-w-4xl">
              <h3 className="text-lg font-bold text-[#171e46] mb-4">
                {tr("Bekatlar bo'yicha natijalar", s)}
              </h3>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#dde4f5] text-xs text-[#535f8c]">
                    <th className="py-2.5 pr-4">{tr("Bekat", s)}</th>
                    <th className="py-2.5 pr-4">{tr("Mavzu", s)}</th>
                    <th className="py-2.5">{tr("Holati", s)}</th>
                  </tr>
                </thead>
                <tbody className="text-sm font-bold text-[#171e46]">
                  {STATIONS.map((st) => {
                    const done = st.steps.filter((step) =>
                      progress.completedSteps.includes(`${st.id}:${step.id}`)
                    ).length;
                    return (
                      <tr key={st.id} className="border-b border-[#edf1fa] last:border-0">
                        <td className="py-3 pr-4">{tr(st.name, s)}</td>
                        <td className="py-3 pr-4 text-[#535f8c]">{tr(st.tagline, s)}</td>
                        <td className="py-3 tabular-nums text-[#0c7e79]">
                          {done}/{st.steps.length}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "voice" && (
          <div className="rounded-2xl bg-white p-6 border border-[#dbe3f5] max-w-3xl">
            <h3 className="text-xl font-bold text-[#171e46]">
              {tr("Al-Xorazmiy AI ovozi", s)}
            </h3>
            <p className="text-sm text-[#535f8c] mt-1.5 leading-relaxed">
              {tr(
                "Dars davomida Al-Xorazmiy har bir mavzuni o'zbek tilida, vazmin va tushunarli erkak ovozi bilan tushuntiradi. Quyida ovoz uslubini tanlang va sinab ko'ring.",
                s
              )}
            </p>

            <div className="grid gap-3 mt-5">
              {VOICE_OPTIONS.map((opt) => {
                const active = progress.voicePreset === opt.id;
                const loadingThis = previewId === opt.id && voice.isLoading;
                return (
                  <div
                    key={opt.id}
                    className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-4 transition-colors ${
                      active
                        ? "bg-[#fff4d8] border-[#f5ad24]"
                        : "bg-[#f4f7fc] border-[#dce4f7]"
                    }`}
                  >
                    <div>
                      <div className="font-extrabold text-[#171e46] text-base">
                        {tr(opt.label, s)}
                      </div>
                      <div className="text-xs font-semibold text-[#535f8c] mt-0.5">
                        {tr(opt.subtitle, s)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleVoiceTest(opt.id)}
                        disabled={voice.isLoading}
                        className="h-10 px-4 rounded-xl bg-[#121740] hover:bg-[#1e2869] text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {loadingThis ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Volume2 className="w-4 h-4 text-[#ffd06b]" />
                        )}
                        <span>{tr("Sinab ko'rish", s)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleDownloadWav(
                            customText,
                            opt.id,
                            `al-xorazmiy-${opt.id}.wav`,
                            `preset-${opt.id}`
                          )
                        }
                        disabled={wavBusyKey !== null || !customText.trim()}
                        className="h-10 px-3.5 rounded-xl bg-white hover:bg-[#e8effb] border border-[#c8d4f0] text-[#171e46] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        title={tr("WAV fayl sifatida yuklab olish", s)}
                      >
                        {wavBusyKey === `preset-${opt.id}` ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5 text-[#0c7e79]" />
                        )}
                        <span>WAV</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-5 border-t border-[#e3e9f7]">
              <div className="font-extrabold text-[#171e46] text-sm">
                {tr("Ovoz tezligi", s)}
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {[1.0, 1.15, 1.25, 1.35].map((spd) => {
                  const active = (progress.voiceSpeed ?? 1.15) === spd;
                  return (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => onUpdateProgress({ voiceSpeed: spd })}
                      className={`h-10 px-4 rounded-xl text-sm font-extrabold tabular-nums cursor-pointer transition-colors border ${
                        active
                          ? "bg-[#f5ad24] text-[#3a2100] border-[#c9840a]"
                          : "bg-[#f4f7fc] text-[#171e46] border-[#dce4f7] hover:bg-[#e8effb]"
                      }`}
                    >
                      {spd}x
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Uzbek Text -> WAV Exporter for reusing Al-Khwarizmi's voice internally */}
            <div className="mt-6 pt-5 border-t border-[#e3e9f7] grid gap-3">
              <div>
                <div className="font-extrabold text-[#171e46] text-sm">
                  {tr("Istalgan matnni Al-Xorazmiy ovozida WAV qilib yuklab olish", s)}
                </div>
                <small className="text-[#535f8c] font-semibold">
                  {tr(
                    "O'zingizning loyihangizda ichki audio sifatida ishlatish uchun matn yozib WAV fayl yuklab oling.",
                    s
                  )}
                </small>
              </div>
              <textarea
                rows={3}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder={tr("O'zbekcha matn kiriting...", s)}
                className="w-full p-3 rounded-xl border-2 border-[#b9c4e6] font-semibold text-sm text-[#171e46] bg-white resize-y"
              />
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => void voice.speak(customText, progress.voicePreset)}
                  disabled={voice.isLoading || !customText.trim()}
                  className="h-10 px-4 rounded-xl bg-[#121740] hover:bg-[#1e2869] text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Volume2 className="w-4 h-4 text-[#ffd06b]" />
                  <span>{tr("Eshitish", s)}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handleDownloadWav(
                      customText,
                      progress.voicePreset,
                      `al-xorazmiy-${progress.voicePreset}.wav`,
                      "custom"
                    )
                  }
                  disabled={wavBusyKey !== null || !customText.trim()}
                  className="btn-go h-10 px-4 rounded-xl text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {wavBusyKey === "custom" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>{tr("WAV yuklab olish", s)}</span>
                </button>
              </div>
            </div>

            {/* Station Lesson Audio Export List */}
            <div className="mt-6 pt-5 border-t border-[#e3e9f7]">
              <div className="font-extrabold text-[#171e46] text-sm mb-3">
                {tr("Dars ovozlari (WAV eksport)", s)}
              </div>
              <div className="grid gap-2 max-h-72 overflow-y-auto thin-scroll pr-1">
                {STATIONS.flatMap((st) =>
                  st.lesson.map((ls) => {
                    const key = `${st.id}-${ls.id}`;
                    const fname = `al-xorazmiy-${st.id}-${ls.id}.wav`;
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f4f7fc] border border-[#dce4f7]"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#171e46]">
                            {tr(st.region, s)} · {tr(ls.phase, s)}
                          </div>
                          <div className="text-xs text-[#535f8c] truncate mt-0.5">
                            {tr(ls.narration, s)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => void voice.speak(ls.narration, progress.voicePreset)}
                            className="h-8 w-8 grid place-items-center rounded-lg bg-[#121740] text-[#ffd06b] cursor-pointer"
                            title={tr("Eshitish", s)}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleDownloadWav(ls.narration, progress.voicePreset, fname, key)
                            }
                            disabled={wavBusyKey !== null}
                            className="h-8 px-2.5 rounded-lg bg-white border border-[#c8d4f0] text-[#171e46] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            {wavBusyKey === key ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Download className="w-3 h-3 text-[#0c7e79]" />
                            )}
                            <span>WAV</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {voice.error && (
              <div className="mt-4 text-sm font-bold text-[#b82843] bg-[#ffeef2] border border-[#f5bcc7] rounded-xl p-3">
                {tr(voice.error, s)}
              </div>
            )}
          </div>
        )}

        {tab === "settings" && (
          <div className="rounded-2xl bg-white p-6 border border-[#dbe3f5] max-w-3xl grid gap-1">
            <h3 className="text-xl font-bold text-[#171e46] mb-3">
              {tr("Umumiy sozlamalar", s)}
            </h3>

            <label className="grid sm:grid-cols-[1fr_240px] gap-3 items-center py-3.5 border-b border-[#edf1fa]">
              <div>
                <div className="font-extrabold text-[#171e46]">{tr("O'quvchi ismi", s)}</div>
                <small className="text-[#535f8c]">
                  {tr("Xarita, sertifikat va chekda ko'rinadi", s)}
                </small>
              </div>
              <input
                type="text"
                value={progress.studentName}
                onChange={(e) => onUpdateProgress({ studentName: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-[#b9c4e6] font-bold text-[#171e46]"
              />
            </label>

            <label className="grid sm:grid-cols-[1fr_240px] gap-3 items-center py-3.5 border-b border-[#edf1fa]">
              <div>
                <div className="font-extrabold text-[#171e46]">{tr("Alifbo", s)}</div>
                <small className="text-[#535f8c]">{tr("Lotin yoki Кирилл yozuvi", s)}</small>
              </div>
              <select
                value={progress.script}
                onChange={(e) => onUpdateProgress({ script: e.target.value as "lat" | "cyr" })}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-[#b9c4e6] font-bold text-[#171e46] bg-white"
              >
                <option value="lat">O'zbek (Lotin)</option>
                <option value="cyr">Ўзбек (Кирилл)</option>
              </select>
            </label>

            <label className="grid sm:grid-cols-[1fr_240px] gap-3 items-center py-3.5 border-b border-[#edf1fa]">
              <div>
                <div className="font-extrabold text-[#171e46]">
                  {tr("1 tanga qiymati (so'm)", s)}
                </div>
                <small className="text-[#535f8c]">
                  {tr("Chek hisob-kitobi uchun ishlatiladi", s)}
                </small>
              </div>
              <input
                type="number"
                min={100}
                step={100}
                value={progress.coinValueSom}
                onChange={(e) =>
                  onUpdateProgress({ coinValueSom: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full px-3 py-2.5 rounded-xl border-2 border-[#b9c4e6] font-bold text-[#171e46] tabular-nums"
              />
            </label>

            <div className="pt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleDownloadZip()}
                  disabled={downloading}
                  className="h-10 px-4 rounded-xl bg-[#121740] hover:bg-[#1e2869] text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {downloading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 text-[#ffd06b]" />
                  )}
                  <span>
                    {downloading
                      ? tr("Tayyorlanmoqda...", s)
                      : tr("Loyihani yuklab olish (ZIP)", s)}
                  </span>
                </button>
                {dlMsg && (
                  <span className="text-xs font-bold text-[#0c7e79]">{tr(dlMsg, s)}</span>
                )}
              </div>
              <button
                type="button"
                onClick={onResetProgress}
                className="h-10 px-4 rounded-xl bg-[#ffeef2] hover:bg-[#ffdce4] text-[#b82843] text-sm font-extrabold cursor-pointer"
              >
                {tr("Natijalarni tozalash", s)}
              </button>
            </div>
          </div>
        )}

        {tab === "history" && (
          <div className="rounded-2xl bg-white p-6 border border-[#dbe3f5] max-w-4xl">
            <h3 className="text-xl font-bold text-[#171e46] mb-4">
              {tr("O'quv tarixi", s)}
            </h3>
            {progress.history.length === 0 ? (
              <p className="text-sm text-[#535f8c]">
                {tr("Hozircha tugallangan mashg'ulotlar yo'q.", s)}
              </p>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dde4f5] text-xs text-[#535f8c]">
                    <th className="py-2 pr-3">{tr("Sana", s)}</th>
                    <th className="py-2 pr-3">{tr("Bekat", s)}</th>
                    <th className="py-2 pr-3">{tr("Turi", s)}</th>
                    <th className="py-2 pr-3">{tr("Natija", s)}</th>
                    <th className="py-2 text-right">{tr("Tanga", s)}</th>
                  </tr>
                </thead>
                <tbody className="font-bold text-[#171e46]">
                  {progress.history.map((h) => (
                    <tr key={h.id} className="border-b border-[#edf1fa] last:border-0">
                      <td className="py-2.5 pr-3 tabular-nums text-[#535f8c]">{h.date}</td>
                      <td className="py-2.5 pr-3">{tr(h.stationName, s)}</td>
                      <td className="py-2.5 pr-3">{tr(h.kind, s)}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{h.score}</td>
                      <td className="py-2.5 text-right tabular-nums text-[#9a6200]">+{h.coins}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
