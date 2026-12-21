import { ArrowUp } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getAccountExpToNext,
  getHeroExpToNext,
} from '../data/gameData';
import { soundEngine } from '../engine/audio';
import { drawChibiCharacter } from '../engine2d/chibiRenderer';
import { drawVictoryMeadowBackdrop } from '../engine2d/lobbyBackdrop';
import { UnitId } from '../types/game';
import {
  LobbyHomeIcon,
  LobbyMapIcon,
  LobbyNextStageIcon,
  LobbySquadIcon,
  LobbyUpgradeIcon,
  MedalBronzeIcon,
  MedalGoldIcon,
  MedalIronIcon,
  MedalMissIcon,
  MinecraftGoldIcon,
} from './LobbyIcons';

export type VictoryMedal = 'none' | 'bronze' | 'iron' | 'gold';

/** Exact internal drop rates: 20% Gold, 20% Iron, 20% Bronze, 40% X (hidden from UI) */
export function rollVictoryMedal(): VictoryMedal {
  const r = Math.random();
  if (r < 0.2) return 'gold';
  if (r < 0.4) return 'iron';
  if (r < 0.6) return 'bronze';
  return 'none';
}

export interface VictoryHeroResult {
  uid: string;
  unitId: UnitId;
  star: number;
  beforeLevel: number;
  afterLevel: number;
  expGain: number;
  expIntoLevel: number;
  expToNext: number;
  isMaxLevel: boolean;
}

export interface VictorySummaryData {
  stageId: number;
  subStage: number;
  totalGold: number;
  medal: VictoryMedal;
  accountBeforeLv: number;
  accountAfterLv: number;
  accountExpGain: number;
  accountExpInto: number;
  accountExpNeed: number;
  heroes: VictoryHeroResult[];
}

interface VictorySummaryModalProps {
  data: VictorySummaryData;
  onGoSquad: () => void;
  onGoUpgrades: () => void;
  onGoLobby: () => void;
  onGoStages: () => void;
  onNextStage?: () => void;
}

const SLOT_CYCLE: VictoryMedal[] = ['gold', 'none', 'iron', 'bronze', 'none'];
const SLOT_TARGET_INDEX = 22;
const SLOT_ITEM_PX = 46;

function renderMedalEmblem(medal: VictoryMedal, className: string) {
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

function getMedalFrameClass(medal: VictoryMedal, settled: boolean): string {
  if (!settled) return 'bg-slate-900/95 border-amber-300';
  if (medal === 'gold')
    return 'bg-gradient-to-b from-amber-300/35 to-amber-900/80 border-yellow-300 shadow-[0_0_20px_rgba(250,204,21,0.7)]';
  if (medal === 'iron')
    return 'bg-gradient-to-b from-sky-200/30 to-slate-800/90 border-slate-200 shadow-[0_0_16px_rgba(226,232,240,0.55)]';
  if (medal === 'bronze')
    return 'bg-gradient-to-b from-orange-300/30 to-amber-950/90 border-orange-300 shadow-[0_0_16px_rgba(251,146,60,0.55)]';
  return 'bg-slate-900/90 border-slate-500';
}

/** Vertical Arcade Slot-Machine Medal Reel — NO text label, NO drop % */
function MedalSlotReel({ medal }: { medal: VictoryMedal }) {
  const strip = useMemo(() => {
    const arr: VictoryMedal[] = [];
    for (let i = 0; i < SLOT_TARGET_INDEX; i++) {
      arr.push(SLOT_CYCLE[(i * 3 + Math.floor(i / 2)) % SLOT_CYCLE.length]);
    }
    arr.push(medal);
    // Extra trailing symbol for seamless edge blur framing
    arr.push(SLOT_CYCLE[(SLOT_TARGET_INDEX + 1) % SLOT_CYCLE.length]);
    return arr;
  }, [medal]);

  const [offsetPx, setOffsetPx] = useState(0);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const targetOffset = SLOT_TARGET_INDEX * SLOT_ITEM_PX;

    if (reducedMotion) {
      setOffsetPx(targetOffset);
      setSettled(true);
      soundEngine.playMedalReveal(medal !== 'none');
      return;
    }

    let raf = 0;
    let lastRow = -1;
    const start = performance.now();
    const durationMs = 2100;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      // Smooth arcade reel deceleration with tiny tactile overshoot settle
      const eased = 1 - Math.pow(1 - p, 4);
      const currentOffset = eased * targetOffset;
      setOffsetPx(currentOffset);

      const row = Math.floor((currentOffset + SLOT_ITEM_PX * 0.5) / SLOT_ITEM_PX);
      if (row !== lastRow && p < 0.99) {
        lastRow = row;
        soundEngine.playSlotTick();
      }

      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setOffsetPx(targetOffset);
        setSettled(true);
        soundEngine.playMedalReveal(medal !== 'none');
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [medal]);

  return (
    <div
      className={`relative w-[52px] h-[52px] rounded-xl border-[3px] shadow-[0_3px_0_#0F172A] overflow-hidden shrink-0 transition-shadow duration-300 ${getMedalFrameClass(
        medal,
        settled
      )}`}
      aria-label="Huy chương"
    >
      {/* Top & bottom arcade glass roller shade */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-2.5 z-10 bg-gradient-to-b from-slate-950/65 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2.5 z-10 bg-gradient-to-t from-slate-950/65 to-transparent" />

      {/* Center payline ticks */}
      <div className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 w-1 h-2 bg-amber-300/90 z-10" />
      <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-1 h-2 bg-amber-300/90 z-10" />

      {/* Vertical scrolling reel strip */}
      <div
        className="w-full will-change-transform"
        style={{
          transform: `translateY(${Math.round(-offsetPx)}px)`,
        }}
      >
        {strip.map((sym, idx) => (
          <div
            key={idx}
            className="w-full flex items-center justify-center"
            style={{ height: `${SLOT_ITEM_PX}px` }}
          >
            {renderMedalEmblem(sym, 'w-8 h-8 sm:w-9 sm:h-9 drop-shadow-[0_2px_0_rgba(15,23,42,0.85)]')}
          </div>
        ))}
      </div>
    </div>
  );
}

export function VictorySummaryModal({
  data,
  onGoSquad,
  onGoUpgrades,
  onGoLobby,
  onGoStages,
  onNextStage,
}: VictorySummaryModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strikeIdxRef = useRef<number | null>(null);
  const strikeClockRef = useRef(0);

  const accLeveledUp = data.accountAfterLv > data.accountBeforeLv;
  const accNeed = Math.max(1, data.accountExpNeed || getAccountExpToNext(data.accountAfterLv));
  const accPct = Math.min(100, Math.max(4, Math.round((data.accountExpInto / accNeed) * 100)));

  // Full-screen 2D sunlit Victory Meadow Canvas + 5 animated Chibi heroes standing right on the grass!
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    const start = performance.now();
    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (now: number) => {
      const t = (now - start) / 1000;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Dedicated golden sunlit 2D Victory Meadow
      const { platTop } = drawVictoryMeadowBackdrop({
        ctx,
        w,
        h,
        t,
        reducedMotion,
      });

      // 2. Five live animated Chibi heroes standing right on the victory walkway (no cards!)
      const heroCount = Math.max(1, data.heroes.length);
      const maxSpanW = w * (heroCount >= 5 ? 0.84 : 0.72);
      const spacing = Math.min(144, maxSpanW / 5);
      const startX = w * 0.5 - ((heroCount - 1) * spacing) / 2;
      const charY = platTop + 8;

      if (strikeIdxRef.current !== null) {
        strikeClockRef.current += 0.036;
        if (strikeClockRef.current >= 1) {
          strikeClockRef.current = 0;
          strikeIdxRef.current = null;
        }
      }

      const scaleByH = Math.min(1.16, Math.max(0.68, h / 385));
      const scaleByW = Math.min(1.16, Math.max(0.56, w / 510));
      const baseCharScale = Math.min(scaleByH, scaleByW);

      for (let i = 0; i < data.heroes.length; i++) {
        const hero = data.heroes[i];
        if (!hero) continue;
        const ux = startX + i * spacing;
        const rawLv = hero.star * 1000 + hero.afterLevel;
        const isBom = hero.unitId === 'bom';
        const slotScale =
          hero.unitId === 'titan_golem'
            ? hero.star >= 7
              ? baseCharScale * 1.2
              : baseCharScale * 1.06
            : hero.unitId === 'rua_sieu_phao_thu'
              ? baseCharScale * 1.15
            : hero.unitId === 'golem_mecha' || hero.unitId === 'rua_thu_thanh'
              ? baseCharScale * 1.08
              : hero.unitId === 'rua_luc_si'
                ? baseCharScale * 1.03
                : hero.unitId === 'golem_lut' || hero.unitId === 'golem_lanh_lan'
                  ? baseCharScale * 1.02
                : hero.unitId === 'rua_vang'
                  ? baseCharScale * 1.04
                  : hero.unitId === 'rua_lon'
                    ? baseCharScale * 1.06
                  : hero.unitId === 'rua' || hero.unitId === 'rua_sat'
                    ? baseCharScale * 1.12
                  : isBom && hero.star >= 7
                    ? baseCharScale * 1.12
                    : isBom && hero.star === 6
                      ? baseCharScale * 1.05
                      : baseCharScale;

        // Subtle joyful victory bounce (synced softly per hero index)
        const hop = reducedMotion ? 0 : Math.abs(Math.sin(t * 3.1 + i * 0.9)) * 4;
        const isStriking = strikeIdxRef.current === i;
        // Brief celebratory cheer strike on arrival
        const introCheer = !reducedMotion && t > 0.35 + i * 0.14 && t < 0.9 + i * 0.14;
        const showStrike = isStriking || introCheer;
        const atkProg = isStriking
          ? strikeClockRef.current
          : Math.min(1, (t - (0.35 + i * 0.14)) / 0.55);

        // Ground contact shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
        const shW = (44 - hop * 1.4) * slotScale;
        ctx.fillRect(ux - shW / 2, charY - 3, shW, 8);

        drawChibiCharacter(ctx, {
          kind: hero.unitId,
          x: ux,
          y: charY - hop,
          facing: 1,
          state: showStrike ? 'STRIKE' : 'IDLE',
          time: t + i * 0.75,
          attackProgress: showStrike ? atkProg : 0,
          recoil: 0,
          flash: 0,
          scale: slotScale,
          tierLevel: rawLv,
        });

        // Clean unboxed level readout + ↑ arrow when leveled up
        const leveledUp = hero.afterLevel > hero.beforeLevel;
        const lblY = charY + 19;
        const lvText = `Lv.${hero.afterLevel}`;
        ctx.font = w < 460 ? '700 10.5px "Chakra Petch", sans-serif' : '700 12px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 3.5;

        const textOffsetX = leveledUp ? -5 : 0;
        ctx.strokeText(lvText, ux + textOffsetX, lblY);
        ctx.fillStyle = leveledUp ? '#6EE7B7' : '#FFFFFF';
        ctx.fillText(lvText, ux + textOffsetX, lblY);

        if (leveledUp) {
          // Crisp upward green chevron beside Lv.X
          const ax = ux + (w < 460 ? 17 : 20);
          const ay = lblY - 4;
          ctx.beginPath();
          ctx.moveTo(ax, ay - 6);
          ctx.lineTo(ax + 5, ay + 1);
          ctx.lineTo(ax + 2, ay + 1);
          ctx.lineTo(ax + 2, ay + 5);
          ctx.lineTo(ax - 2, ay + 5);
          ctx.lineTo(ax - 2, ay + 1);
          ctx.lineTo(ax - 5, ay + 1);
          ctx.closePath();
          ctx.strokeStyle = '#0F172A';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = '#34D399';
          ctx.fill();
        }

        // Compact slim EXP progress bar neatly beneath Lv.X
        const barW = Math.min(62, Math.max(36, spacing * 0.64));
        const barH = 6;
        const bx = ux - barW / 2;
        const by = lblY + 5;
        const need = Math.max(1, hero.expToNext || getHeroExpToNext(hero.afterLevel));
        const pct = hero.isMaxLevel
          ? 1
          : Math.min(1, Math.max(0.06, hero.expIntoLevel / need));

        ctx.fillStyle = '#0F172A';
        ctx.fillRect(bx - 1.5, by - 1.5, barW + 3, barH + 3);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(bx, by, barW, barH);
        ctx.fillStyle = hero.isMaxLevel
          ? '#FACC15'
          : leveledUp
            ? '#34D399'
            : '#38BDF8';
        ctx.fillRect(bx, by, barW * pct, barH);
      }

      raf = requestAnimationFrame(drawFrame);
    };

    raf = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [data.heroes]);

  const footerButtons = [
    {
      label: 'Đội hình',
      Icon: LobbySquadIcon,
      bg: 'bg-gradient-to-b from-sky-500 to-sky-700',
      onClick: onGoSquad,
      disabled: false,
    },
    {
      label: 'Nâng cấp',
      Icon: LobbyUpgradeIcon,
      bg: 'bg-gradient-to-b from-emerald-500 to-emerald-700',
      onClick: onGoUpgrades,
      disabled: false,
    },
    {
      label: 'Sảnh',
      Icon: LobbyHomeIcon,
      bg: 'bg-gradient-to-b from-slate-500 to-slate-700',
      onClick: onGoLobby,
      disabled: false,
    },
    {
      label: 'Chọn bàn',
      Icon: LobbyMapIcon,
      bg: 'bg-gradient-to-b from-indigo-500 to-indigo-700',
      onClick: onGoStages,
      disabled: false,
    },
    {
      label: 'Màn tiếp',
      Icon: LobbyNextStageIcon,
      bg: 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500',
      onClick: onNextStage ?? (() => {}),
      disabled: !onNextStage,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-40 h-[100dvh] w-full overflow-hidden flex flex-col justify-between select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Tổng kết chiến thắng"
    >
      {/* Full-screen Animated 2D Golden Meadow + 5 Standing Live Chibi Heroes */}
      <canvas
        ref={canvasRef}
        onClick={(e) => {
          if (data.heroes.length === 0) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const heroCount = data.heroes.length;
          const maxSpanW = rect.width * (heroCount >= 5 ? 0.84 : 0.72);
          const spacing = Math.min(144, maxSpanW / 5);
          const startX = rect.width * 0.5 - ((heroCount - 1) * spacing) / 2;
          const idx = Math.round((e.clientX - rect.left - startX) / spacing);
          if (idx >= 0 && idx < heroCount) {
            strikeIdxRef.current = idx;
            strikeClockRef.current = 0;
          }
        }}
        className="absolute inset-0 w-full h-full cursor-pointer"
      />

      {/* TOP FLOATING BAND (no big dark frame!) */}
      <header className="relative z-10 flex items-center justify-between gap-1.5 sm:gap-3 px-2.5 sm:px-6 pt-2 sm:pt-3.5 pointer-events-none">
        {/* LEFT: Player Level + clean bare EXP bar (NO EXP numbers, NO %) */}
        <div className="voxel-panel pointer-events-auto flex flex-col gap-1 bg-slate-900/78 rounded-xl px-2 sm:px-3 py-1.5 sm:py-2 min-w-[82px] sm:min-w-[148px]">
          <div className="flex items-center gap-1 leading-none">
            <span className="font-display font-extrabold text-[11px] sm:text-sm text-white text-stroke-dark">
              Lv.{data.accountAfterLv}
            </span>
            {accLeveledUp && (
              <ArrowUp
                className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400 stroke-[3.5] animate-bounce"
                aria-label="Tăng cấp"
              />
            )}
          </div>
          <div className="w-full h-2 sm:h-2.5 rounded-sm bg-slate-950 border-2 border-[#0F172A] overflow-hidden">
            <div
              style={{ width: `${accPct}%` }}
              className="h-full bg-amber-400 transition-all duration-500"
            />
          </div>
        </div>

        {/* CENTER: Floating Golden Victory Title + Stage Number */}
        <div className="flex flex-col items-center text-center leading-none shrink-0">
          <h2 className="font-display font-black text-base sm:text-3xl tracking-wide text-amber-300 drop-shadow-[0_3px_0_#0F172A] text-stroke-dark whitespace-nowrap">
            CHIẾN THẮNG
          </h2>
          <span className="mt-0.5 sm:mt-1 font-mono-num font-extrabold text-[11px] sm:text-sm text-white text-stroke-dark tracking-wider whitespace-nowrap">
            Màn {data.stageId}-{data.subStage}
          </span>
        </div>

        {/* RIGHT: Vertical Arcade Medal Slot Reel (no name, no %) + Gold Earned */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          <MedalSlotReel medal={data.medal} />

          <div className="voxel-panel flex items-center gap-1 sm:gap-1.5 bg-amber-950/82 border-amber-400/90 rounded-xl px-2 sm:px-3 py-1.5 sm:py-2">
            <MinecraftGoldIcon className="w-5 h-5 sm:w-7 sm:h-7 shrink-0" />
            <span className="font-mono-num text-xs sm:text-base font-black text-amber-200 text-stroke-dark leading-none whitespace-nowrap">
              +{data.totalGold.toLocaleString()}
            </span>
          </div>
        </div>
      </header>

      {/* Open middle showcase for sunlit meadow & 5 live animated heroes */}
      <div className="flex-1 pointer-events-none" />

      {/* BOTTOM BAR: 5 Lobby-style square voxel icon buttons with small labels underneath */}
      <footer className="relative z-10 flex items-end justify-center gap-2.5 sm:gap-5 px-2 sm:px-5 pb-2.5 sm:pb-4">
        {footerButtons.map(({ label, Icon, bg, onClick, disabled }) => (
          <button
            key={label}
            type="button"
            disabled={disabled}
            onClick={onClick}
            className="group flex flex-col items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-xl"
          >
            <div
              className={`voxel-btn relative w-11 h-11 sm:w-14 sm:h-14 rounded-xl ${bg} flex items-center justify-center`}
            >
              <Icon className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-[0_2px_0_rgba(15,23,42,0.8)] transition-transform duration-150 group-hover:scale-105 group-active:scale-95" />
            </div>
            <span className="font-display font-bold text-[10px] sm:text-xs text-white text-stroke-dark whitespace-nowrap leading-none">
              {label}
            </span>
          </button>
        ))}
      </footer>
    </div>
  );
}
