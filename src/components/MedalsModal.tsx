import { Award, Check, Lock, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CHAPTER_ROMAN,
  computeMedalBuffs,
  evaluateMedalRow,
  formatMedalStatValue,
  getMedalBuffSummaryValue,
  getMedalPowerContribution,
  MEDAL_ROW_CONFIGS,
  MEDAL_STAT_META,
  MEDAL_STAT_ORDER,
} from '../data/medalSystem';
import { StageMedal } from '../types/game';
import {
  MedalBronzeIcon,
  MedalGoldIcon,
  MedalIronIcon,
  MedalMissIcon,
} from './LobbyIcons';

function renderTinyMedal(medal: StageMedal, className: string) {
  switch (medal) {
    case 'gold':
      return <MedalGoldIcon className={className} />;
    case 'iron':
      return <MedalIronIcon className={className} />;
    case 'bronze':
      return <MedalBronzeIcon className={className} />;
    default:
      return <MedalMissIcon className={className} />;
  }
}

export function MedalsModal({
  stageMedals,
  initialChapter = 1,
  onClose,
}: {
  stageMedals?: Record<string, StageMedal>;
  initialChapter?: number;
  onClose: () => void;
}) {
  const [chapter, setChapter] = useState<number>(
    Math.min(10, Math.max(1, Math.floor(initialChapter)))
  );

  const buffs = useMemo(() => computeMedalBuffs(stageMedals), [stageMedals]);

  const chapterActiveCounts = useMemo(() => {
    const counts = Array(10).fill(0) as number[];
    for (const cfg of MEDAL_ROW_CONFIGS) {
      if (evaluateMedalRow(cfg, stageMedals).active) {
        counts[cfg.chapter - 1] += 1;
      }
    }
    return counts;
  }, [stageMedals]);

  const chapterRows = useMemo(
    () =>
      MEDAL_ROW_CONFIGS.filter((cfg) => cfg.chapter === chapter).map((cfg) =>
        evaluateMedalRow(cfg, stageMedals)
      ),
    [chapter, stageMedals]
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/82 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Hệ thống Huy chương"
    >
      <div className="voxel-panel w-full max-w-4xl max-h-[94dvh] rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-amber-400/80 flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b-2 border-[#0F172A] bg-slate-950/75">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-5 h-5 text-amber-300 shrink-0" />
            <h3 className="font-display font-black text-sm sm:text-lg text-amber-300 text-stroke-dark truncate">
              Huy Chương · Chương {CHAPTER_ROMAN[chapter - 1]}
            </h3>
            <span className="px-2 py-0.5 rounded-md bg-amber-400/18 border border-amber-400/60 font-mono-num font-bold text-[10px] sm:text-[11px] text-amber-200 shrink-0">
              {buffs.activatedRowsCount}/40 hàng
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[10px] font-bold text-slate-300">
            <span className="flex items-center gap-0.5">
              <MedalBronzeIcon className="w-3.5 h-3.5" /> 5%
            </span>
            <span className="flex items-center gap-0.5">
              <MedalIronIcon className="w-3.5 h-3.5" /> 10%
            </span>
            <span className="flex items-center gap-0.5">
              <MedalGoldIcon className="w-3.5 h-3.5" /> 20%
            </span>
            <span className="flex items-center gap-0.5 text-slate-400">
              <MedalMissIcon className="w-3 h-3" /> = 0%
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="voxel-btn w-8 h-8 rounded-lg bg-slate-800 hover:bg-rose-700 text-white flex items-center justify-center cursor-pointer shrink-0"
            title="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body: Left/Top Compact 11-Stat Totals + Right 40-Row Chapter Inspector */}
        <div className="flex-1 min-h-0 flex flex-col sm:flex-row gap-2 p-2.5 sm:p-3 overflow-hidden">
          {/* Summary of 11 Active Medal Buffs */}
          <aside className="sm:w-[235px] shrink-0 rounded-xl border-2 border-[#0F172A] bg-slate-950/75 p-2 flex flex-col gap-1 overflow-y-auto">
            <div className="text-[10px] font-display font-bold uppercase tracking-wider text-amber-300 px-1">
              Tổng Lợi Ích Đang Bật
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-1 gap-1">
              {MEDAL_STAT_ORDER.map((statId) => {
                const meta = MEDAL_STAT_META[statId];
                const valStr = getMedalBuffSummaryValue(statId, buffs);
                const isZero = valStr === '+0' || valStr === '+0/s' || valStr === '+0%' || valStr === '-0%';
                return (
                  <div
                    key={statId}
                    className={`flex items-center justify-between gap-1 px-2 py-1 rounded-lg border text-[10px] ${
                      isZero
                        ? 'bg-slate-900/60 border-slate-800 text-slate-400'
                        : 'bg-emerald-950/45 border-emerald-500/45 text-emerald-200'
                    }`}
                    title={meta.capNote ? `${meta.label} (${meta.capNote})` : meta.label}
                  >
                    <span className="truncate font-semibold">{meta.shortLabel}</span>
                    <span className="font-mono-num font-black shrink-0">{valStr}</span>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right Panel: Chapter Tabs I–X + 4 Rows (5 Stages Each) */}
          <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-2 overflow-hidden">
            {/* Chapter Selector Bar I..X */}
            <div className="shrink-0 flex items-center gap-1 overflow-x-auto pb-0.5">
              {CHAPTER_ROMAN.map((roman, idx) => {
                const c = idx + 1;
                const activeCount = chapterActiveCounts[idx];
                const selected = c === chapter;
                return (
                  <button
                    key={roman}
                    type="button"
                    onClick={() => setChapter(c)}
                    className={`voxel-btn relative shrink-0 min-w-[38px] sm:min-w-[44px] py-1 px-2 rounded-lg font-display font-bold text-xs flex flex-col items-center leading-none cursor-pointer ${
                      selected
                        ? 'bg-gradient-to-b from-amber-300 to-orange-500 text-slate-950 ring-2 ring-yellow-200'
                        : activeCount === 4
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <span>{roman}</span>
                    <span
                      className={`text-[8px] font-mono-num mt-0.5 ${
                        selected ? 'text-slate-900' : 'text-amber-300'
                      }`}
                    >
                      {activeCount}/4
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 4 Rows in Selected Chapter */}
            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1.5 pr-0.5">
              {chapterRows.map((ev) => {
                const meta = MEDAL_STAT_META[ev.config.statType];
                const maxText = formatMedalStatValue(ev.config.statType, ev.config.buffValue);
                const curText = formatMedalStatValue(ev.config.statType, ev.effectiveValue);
                const startS = String(ev.config.stageRange[0]).padStart(3, '0');
                const endS = String(ev.config.stageRange[1]).padStart(3, '0');

                return (
                  <div
                    key={ev.config.index}
                    className={`rounded-xl border-2 px-2.5 py-2 flex items-center justify-between gap-2 ${
                      ev.active
                        ? ev.powerPct === 100
                          ? 'bg-amber-950/45 border-amber-400/80'
                          : 'bg-emerald-950/38 border-emerald-500/60'
                        : 'bg-slate-900/75 border-slate-700/80'
                    }`}
                  >
                    {/* Left: Stage Range & Stat Label */}
                    <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-amber-300 shrink-0">
                          {startS}–{endS}
                        </span>
                        <span className="font-display font-bold text-xs sm:text-[13px] text-white truncate">
                          {meta.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono-num">
                        <span className={ev.active ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
                          {curText} / {maxText}
                        </span>
                        {meta.capNote && (
                          <span className="hidden sm:inline text-slate-500">({meta.capNote})</span>
                        )}
                      </div>
                    </div>

                    {/* Middle: 5 Stage Medals (clean, no round circles) */}
                    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                      {ev.medals.map((m, mi) => {
                        const pct = getMedalPowerContribution(m);
                        return (
                          <div
                            key={mi}
                            className="flex flex-col items-center leading-none w-7 sm:w-8"
                            title={`Màn ${ev.config.mapId}-${ev.config.subStages[mi]}`}
                          >
                            {renderTinyMedal(m, 'w-6 h-6 sm:w-7 sm:h-7 drop-shadow-[0_1px_0_rgba(15,23,42,0.9)]')}
                            <span
                              className={`text-[8px] font-mono-num font-bold mt-0.5 ${
                                m === 'gold'
                                  ? 'text-yellow-300'
                                  : m === 'iron'
                                    ? 'text-slate-200'
                                    : m === 'bronze'
                                      ? 'text-orange-300'
                                      : 'text-slate-500'
                              }`}
                            >
                              {m === 'none' ? 'X' : `${pct}%`}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Right: Activation Power Badge */}
                    <div
                      className={`shrink-0 min-w-[46px] sm:min-w-[54px] py-1 px-1.5 rounded-lg border-2 border-[#0F172A] flex flex-col items-center justify-center leading-none ${
                        ev.active
                          ? ev.powerPct === 100
                            ? 'bg-gradient-to-b from-amber-300 to-orange-500 text-slate-950'
                            : 'bg-emerald-600 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {ev.active ? (
                        <Check className="w-3 h-3 stroke-[3]" />
                      ) : (
                        <Lock className="w-3 h-3" />
                      )}
                      <span className="font-mono-num font-black text-[10px] mt-0.5">
                        {ev.powerPct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
