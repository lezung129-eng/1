import { useEffect, useRef, useState } from 'react';
import {
  DAILY_QUESTS,
  decodeUnitStarAndLevel,
  getAccountExpToNext,
  getMapClearedSubStage,
  normalizeQuestState,
  STAGES,
  UNIT_DEFINITIONS,
  WEEKLY_QUESTS,
} from '../data/gameData';
import { drawChibiCharacter } from '../engine2d/chibiRenderer';
import { drawClassicPlainsLobbyBackdrop } from '../engine2d/lobbyBackdrop';
import { LobbyView, PlayerProgress, UnitId } from '../types/game';
import { HeroAvatarTile, resolveActiveHeroAvatar } from './HeroAvatarTile';
import {
  LobbyQuestsIcon,
  LobbySettingsIcon,
  LobbyShopIcon,
  LobbySquadIcon,
  LobbySummonIcon,
  LobbyUpgradeIcon,
  MinecraftDiamondIcon,
  MinecraftGoldIcon,
  MinecraftNetheriteIcon,
} from './LobbyIcons';

interface MainLobbyProps {
  progress: PlayerProgress;
  avatarUnitId?: UnitId | null;
  shopBadge?: boolean;
  onNavigate: (view: LobbyView) => void;
  onQuickBattle: () => void;
}

export function MainLobby({
  progress,
  avatarUnitId,
  shopBadge = false,
  onNavigate,
  onQuickBattle,
}: MainLobbyProps) {
  const activeAvatar = resolveActiveHeroAvatar(progress, avatarUnitId);
  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [attackPulseIdx, setAttackPulseIdx] = useState<number | null>(null);
  const attackPulseIdxRef = useRef<number | null>(null);
  attackPulseIdxRef.current = attackPulseIdx;

  const accountLv = Math.max(1, Math.floor(progress.accountLevel ?? 1));
  const accountExp = Math.max(0, Math.floor(progress.accountExp ?? 0));
  const accountExpNeed = getAccountExpToNext(accountLv);
  const accountExpPct = Math.min(99, Math.round((accountExp / accountExpNeed) * 100));
  const netheriteCount = Math.max(0, Math.floor(progress.netheriteIngots ?? 0));

  const qs = normalizeQuestState(progress.questState);
  const dailyReady = DAILY_QUESTS.filter(
    (q) => !q.comingSoon && !qs.claimedDaily.includes(q.id) && qs.daily[q.statKey] >= q.target
  ).length;
  const weeklyReady = WEEKLY_QUESTS.filter(
    (q) => !qs.claimedWeekly.includes(q.id) && qs.weekly[q.statKey] >= q.target
  ).length;
  const mapReady = STAGES.filter(
    (s) =>
      !progress.claimedQuests.includes(`q_map_${s.id}`) &&
      getMapClearedSubStage(progress.clearedStages, s.id) >= 20
  ).length;
  const levelReady = Math.max(0, accountLv - Math.max(1, Math.floor(qs.claimedAccountLevel ?? 1)));
  const claimableCount = dailyReady + weeklyReady + mapReady + levelReady;

  const canAffordSummon = progress.diamonds >= 30 || progress.gold >= 80;

  useEffect(() => {
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let attackClock = 0;
    const start = performance.now();
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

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

      // 1. Classic scenic Plains lobby backdrop (distinct from Battle Map 1)
      const { platTop } = drawClassicPlainsLobbyBackdrop({
        ctx,
        w,
        h,
        t,
        reducedMotion,
      });

      // 2. Five centered, slightly enlarged heroes on the ground plateau
      const slotCenterX = w * 0.5;
      const spacing = Math.min(148, (w * 0.72) / 5);
      const startX = slotCenterX - 2 * spacing;
      const charY = platTop + 11;

      const activeIdx = attackPulseIdxRef.current;
      if (activeIdx !== null) {
        attackClock += 0.034;
        if (attackClock >= 1) {
          attackClock = 0;
          setAttackPulseIdx(null);
        }
      }

      const baseCharScale = Math.min(1.24, Math.max(0.84, h / 370));

      for (let i = 0; i < 5; i++) {
        const ux = startX + i * spacing;
        const cardUid = progress.squadCardIds[i];
        const card = cardUid
          ? progress.ownedCards.find((c) => c.uid === cardUid)
          : undefined;
        const unitId = card?.unitId ?? progress.squad[i];

        if (!unitId) {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
          ctx.lineWidth = 2;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
          ctx.fillRect(ux - 22, charY - 6, 44, 10);
          ctx.strokeRect(ux - 22, charY - 6, 44, 10);
          continue;
        }

        const raw = card ? card.star * 1000 + card.level : progress.unitLevels[unitId] || 1001;
        const maxStar = UNIT_DEFINITIONS[unitId]?.maxStar ?? 7;
        const { star, level } = decodeUnitStarAndLevel(raw, maxStar);
        const isStriking = activeIdx === i;
        const slotScale =
          unitId === 'titan_golem'
            ? star >= 7
              ? baseCharScale * 1.24
              : baseCharScale * 1.08
            : unitId === 'rua_sieu_phao_thu'
              ? baseCharScale * 1.18
            : unitId === 'golem_mecha' || unitId === 'rua_thu_thanh'
              ? baseCharScale * 1.12
              : unitId === 'golem_lut' || unitId === 'golem_lanh_lan' || unitId === 'rua_luc_si'
                ? baseCharScale * 1.05
                : unitId === 'rua_vang'
                  ? baseCharScale * 1.06
                  : unitId === 'rua_lon'
                    ? baseCharScale * 1.08
                  : unitId === 'rua' || unitId === 'rua_sat'
                    ? baseCharScale * 1.15
                  : unitId === 'bom' && star >= 7
                    ? baseCharScale * 1.14
                    : unitId === 'bom' && star === 6
                      ? baseCharScale * 1.06
                      : baseCharScale;

        // Ground contact shadow beneath hero
        ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
        ctx.fillRect(ux - 24 * slotScale, charY - 4, 48 * slotScale, 9);

        drawChibiCharacter(ctx, {
          kind: unitId,
          x: ux,
          y: charY,
          facing: 1,
          state: isStriking ? 'STRIKE' : 'IDLE',
          time: t + i * 0.8,
          attackProgress: isStriking ? attackClock : 0,
          recoil: 0,
          flash: 0,
          scale: slotScale,
          tierLevel: raw,
        });

        // Level label strictly white with crisp dark outline
        const lblY = charY + 24;
        ctx.font = '700 13px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 4;
        const levelLabel = `Lv.${level}`;
        ctx.strokeText(levelLabel, ux, lblY);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(levelLabel, ux, lblY);
      }

      raf = requestAnimationFrame(drawFrame);
    };

    raf = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [progress.squad, progress.squadCardIds, progress.ownedCards, progress.unitLevels]);

  const featureButtons = [
    {
      view: 'SQUAD' as LobbyView,
      label: 'Đội hình',
      Icon: LobbySquadIcon,
      bg: 'bg-gradient-to-b from-sky-500 to-sky-700',
      badge: false,
    },
    {
      view: 'UPGRADES' as LobbyView,
      label: 'Nâng cấp',
      Icon: LobbyUpgradeIcon,
      bg: 'bg-gradient-to-b from-emerald-500 to-emerald-700',
      badge: false,
    },
    {
      view: 'SUMMON' as LobbyView,
      label: 'Chiêu mộ',
      Icon: LobbySummonIcon,
      bg: 'bg-gradient-to-b from-violet-500 to-purple-700',
      badge: canAffordSummon,
    },
    {
      view: 'SHOP' as LobbyView,
      label: 'Cửa hàng',
      Icon: LobbyShopIcon,
      bg: 'bg-gradient-to-b from-rose-500 to-red-700',
      badge: shopBadge,
    },
    {
      view: 'QUESTS' as LobbyView,
      label: 'Nhiệm vụ',
      Icon: LobbyQuestsIcon,
      bg: 'bg-gradient-to-b from-amber-500 to-amber-700',
      badge: claimableCount > 0,
    },
    {
      view: 'SETTINGS' as LobbyView,
      label: 'Cài đặt',
      Icon: LobbySettingsIcon,
      bg: 'bg-gradient-to-b from-slate-500 to-slate-700',
      badge: false,
    },
  ];

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col justify-between bg-slate-950">
      {/* Full-viewport Animated 2D Biome + 5 Centered Heroes Canvas */}
      <canvas
        ref={stageCanvasRef}
        onClick={(e) => {
          if (progress.squad.length === 0) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = e.clientX - rect.left;
          const slotCenterX = rect.width * 0.5;
          const spacing = Math.min(148, (rect.width * 0.72) / 5);
          const startX = slotCenterX - 2 * spacing;
          const idx = Math.round((relX - startX) / spacing);
          if (idx >= 0 && idx < 5 && (progress.squadCardIds[idx] || progress.squad[idx])) {
            setAttackPulseIdx(idx);
          } else {
            const r = Math.floor(Math.random() * progress.squad.length);
            setAttackPulseIdx(r);
          }
        }}
        className="absolute inset-0 w-full h-full cursor-pointer"
      />

      {/* TOP BAR: Level + Name + XP Bar (Left) · 3 Minecraft Currencies (Right) */}
      <header className="relative z-10 flex items-start justify-between gap-3 px-3 sm:px-5 pt-3">
        {/* TOP-LEFT: Selected Hero Avatar + Level, Player Name & XP Progress Bar */}
        <button
          type="button"
          onClick={() => onNavigate('SETTINGS')}
          className="voxel-panel flex items-center gap-2.5 bg-slate-900/90 rounded-xl px-2.5 py-2 min-w-[196px] max-w-[280px] text-left cursor-pointer hover:bg-slate-800/95 transition-colors"
        >
          {activeAvatar && (
            <HeroAvatarTile option={activeAvatar} size={40} showStar={false} />
          )}
          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-mono-num text-xs font-bold text-white text-stroke-dark shrink-0">
                Lv.{accountLv}
              </span>
              <span className="text-slate-500 text-xs" aria-hidden="true">
                ·
              </span>
              <span className="font-display font-bold text-sm text-white truncate">
                {progress.displayName}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 h-2.5 rounded-sm bg-slate-950 border-2 border-[#0F172A] overflow-hidden">
                <div
                  style={{ width: `${Math.max(4, accountExpPct)}%` }}
                  className="h-full bg-amber-400 transition-all duration-300"
                />
              </div>
              <span className="font-mono-num text-[11px] font-bold text-white shrink-0">
                {accountExpPct}%
              </span>
            </div>
          </div>
        </button>

        {/* TOP-RIGHT: Gold, Diamond & Netherite Ingot (white numbers, themed Minecraft borders/icons) */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Gold Ingot */}
          <div className="voxel-panel flex items-center gap-2 bg-amber-950/90 border-amber-400/80 rounded-xl px-3 py-1.5">
            <MinecraftGoldIcon className="w-6 h-6 shrink-0" />
            <span className="font-mono-num text-xs sm:text-sm font-bold text-white text-stroke-dark">
              {progress.gold.toLocaleString()}
            </span>
          </div>

          {/* Diamond */}
          <div className="voxel-panel flex items-center gap-2 bg-cyan-950/90 border-cyan-400/80 rounded-xl px-3 py-1.5">
            <MinecraftDiamondIcon className="w-6 h-6 shrink-0" />
            <span className="font-mono-num text-xs sm:text-sm font-bold text-white text-stroke-dark">
              {progress.diamonds.toLocaleString()}
            </span>
          </div>

          {/* Netherite Ingot */}
          <div className="voxel-panel flex items-center gap-2 bg-stone-900/92 border-stone-500/90 rounded-xl px-3 py-1.5">
            <MinecraftNetheriteIcon className="w-6 h-6 shrink-0" />
            <span className="font-mono-num text-xs sm:text-sm font-bold text-white text-stroke-dark">
              {netheriteCount.toLocaleString()}
            </span>
          </div>
        </div>
      </header>

      {/* Open center breathing room so the animated biome & 5 heroes shine */}
      <div className="flex-1 pointer-events-none" />

      {/* BOTTOM BAR: 6 Custom Game-Art Feature Buttons (Left) · Minimal "Chiến đấu" Button (Right) */}
      <footer className="relative z-10 flex items-end justify-between gap-2 sm:gap-3 px-2.5 sm:px-5 pb-3.5">
        <div className="flex items-end gap-1.5 sm:gap-3">
          {featureButtons.map(({ view, label, Icon, bg, badge }) => (
            <button
              key={view}
              onClick={() => onNavigate(view)}
              className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-xl"
            >
              <div
                className={`voxel-btn relative w-11 h-11 sm:w-14 sm:h-14 rounded-xl ${bg} flex items-center justify-center`}
              >
                <Icon className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-[0_2px_0_rgba(15,23,42,0.8)] transition-transform duration-150 group-hover:scale-105" />
                {badge && (
                  <span className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-md bg-rose-600 border-2 border-[#0F172A] text-white font-mono-num text-[10px] sm:text-[11px] font-bold flex items-center justify-center leading-none">
                    !
                  </span>
                )}
              </div>
              <span className="font-display font-bold text-[10px] sm:text-xs text-white text-stroke-dark whitespace-nowrap">
                {label}
              </span>
            </button>
          ))}
        </div>

        {/* BOTTOM-RIGHT: Clean, minimal "Chiến đấu" primary action button */}
        <button
          onClick={onQuickBattle}
          className="voxel-btn px-8 sm:px-12 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-display text-xl sm:text-2xl font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Chiến đấu
        </button>
      </footer>
    </div>
  );
}
