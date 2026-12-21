import {
  FastForward,
  Pause,
  Pickaxe,
  Play,
  RotateCcw,
  XCircle,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildEffectiveStageConfig,
  getEffectiveUnitStats,
} from '../data/balanceStore';
import {
  applyAccountExpGain,
  getAccountExpToNext,
  getBaseMaxHp,
  getCardEffectiveMaxLevel,
  getDebutEnemyForSubStage,
  getGlobalStageNumber,
  getHeroExpToNext,
  getHeroTotalExpToLevel,
  getMapClearedSubStage,
  getStageAccountExp,
  getStageHeroExp,
  getTntCooldown,
  resolveHeroLevelFromExp,
  SKILL_DEFINITIONS,
} from '../data/gameData';
import {
  applyTntCdMedal,
  applyUnitCdMedal,
  applyUnitCostMedal,
  computeMedalBuffs,
} from '../data/medalSystem';
import { BattleEngine2D } from '../engine2d/BattleEngine2D';
import {
  BattleHudSnapshot,
  BattleState,
  LobbyView,
  PlayerProgress,
  StageMedal,
  UnitId,
} from '../types/game';
import { ChibiPortrait } from './ChibiPortrait';
import {
  BuffAtkSpeedIcon,
  BuffDamageIcon,
  BuffLightningIcon,
  MinecraftDiamondIcon,
} from './LobbyIcons';
import { getCardTierMeta, StarDisplay } from './UnitCard';
import {
  rollVictoryMedal,
  VictoryHeroResult,
  VictorySummaryData,
  VictorySummaryModal,
} from './VictorySummaryModal';

interface BattleView2DProps {
  stageId: number;
  subStage?: number;
  progress: PlayerProgress;
  onMatchFinish: (
    victory: boolean,
    battleGold: number,
    kills: number,
    skillStats?: { tntCasts: number; lightningCasts: number },
    medal?: StageMedal
  ) => void;
  onSpendDiamonds: (amount: number) => boolean;
  onNavigate: (view: LobbyView) => void;
  onNextStage?: () => void;
  onExitToStages: () => void;
  onExitToLobby: () => void;
}

export function BattleView2D({
  stageId,
  subStage = 1,
  progress,
  onMatchFinish,
  onSpendDiamonds,
  onNavigate,
  onNextStage,
  onExitToStages,
  onExitToLobby,
}: BattleView2DProps) {
  const stage = useMemo(
    () => buildEffectiveStageConfig(stageId, subStage),
    [stageId, subStage]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<BattleEngine2D | null>(null);
  // Keep latest progress ref so victory summary snapshots exact pre-reward levels/EXP
  const progressRef = useRef<PlayerProgress>(progress);
  progressRef.current = progress;

  const medalBuffs = useMemo(
    () => computeMedalBuffs(progress.stageMedals),
    [progress.stageMedals]
  );

  const introEnemyId = useMemo(
    () => getDebutEnemyForSubStage(stageId, subStage),
    [stageId, subStage]
  );

  const [battleState, setBattleState] = useState<BattleState>('PLAYING');
  const [preBattlePhase, setPreBattlePhase] = useState<'BUFF' | 'FIGHT'>('BUFF');
  const [matchKey, setMatchKey] = useState(0);
  const [victoryData, setVictoryData] = useState<VictorySummaryData | null>(null);
  const [defeatGold, setDefeatGold] = useState(0);

  const [hud, setHud] = useState<BattleHudSnapshot>({
    elapsed: 0,
    mineral: 95,
    maxMineral: 150,
    mineralTier: 1,
    mineralUpgradeCost: 70,
    maxMineralTier: 7,
    allyBaseHp: getBaseMaxHp(progress.baseLevel) + medalBuffs.baseHpFlat,
    allyBaseMaxHp: getBaseMaxHp(progress.baseLevel) + medalBuffs.baseHpFlat,
    enemyBaseHp: stage.enemyBaseHp,
    enemyBaseMaxHp: stage.enemyBaseHp,
    unitCooldowns: {},
    skillCooldowns: { lightning: 0, meteor: 0, heal: 0, tempest: 0 },
    kills: 0,
    goldEarned: 0,
    speedMultiplier: 1,
    allyCount: 0,
    enemyCount: 0,
    distanceLevel: stage.distanceLevel ?? 1,
    zoomedOut: false,
    bossActive: false,
    buffDmgActive: false,
    buffAtkSpeedActive: false,
    lightningBuffBought: false,
    freeLightningCharges: 1,
  });

  const handleEnd = useCallback(
    (
      victory: boolean,
      battleGold: number,
      kills: number,
      skillStats?: { tntCasts: number; lightningCasts: number }
    ) => {
      if (victory) {
        const snap = progressRef.current;
        const activeBuffs = computeMedalBuffs(snap.stageMedals);
        const globalStageNum = getGlobalStageNumber(stage.id, subStage);
        const accGain = Math.round(
          getStageAccountExp(globalStageNum) * (1 + activeBuffs.expGainPct / 100)
        );
        const accBeforeLv = Math.max(1, Math.floor(snap.accountLevel ?? 1));
        const accBeforeExp = Math.max(0, Math.floor(snap.accountExp ?? 0));
        const nextAcc = applyAccountExpGain(accBeforeLv, accBeforeExp, accGain);
        const accNeed = getAccountExpToNext(nextAcc.accountLevel);

        const heroExpGain = getStageHeroExp(globalStageNum);
        const heroes: VictoryHeroResult[] = [];
        for (let i = 0; i < 5; i++) {
          const cardUid = snap.squadCardIds[i];
          const card = cardUid ? snap.ownedCards.find((c) => c.uid === cardUid) : undefined;
          if (!card) continue;
          const maxLv = getCardEffectiveMaxLevel(card);
          const beforeLevel = Math.max(1, card.level);
          const totalExp =
            getHeroTotalExpToLevel(beforeLevel) +
            Math.max(0, Math.floor(card.exp ?? 0)) +
            heroExpGain;
          const resolved = resolveHeroLevelFromExp(totalExp, maxLv);
          heroes.push({
            uid: card.uid,
            unitId: card.unitId,
            star: card.star,
            beforeLevel,
            afterLevel: resolved.level,
            expGain: heroExpGain,
            expIntoLevel: resolved.expIntoLevel,
            expToNext: getHeroExpToNext(resolved.level),
            isMaxLevel: resolved.level >= maxLv,
          });
        }

        const isReplay = subStage <= getMapClearedSubStage(snap.clearedStages, stage.id);
        const boostedStageGold = Math.round(stage.rewardGold * (1 + activeBuffs.goldGainPct / 100));
        const rawTotalGold = battleGold + boostedStageGold;
        const awardedTotalGold = isReplay
          ? rawTotalGold > 0
            ? Math.max(1, Math.round(rawTotalGold * 0.1))
            : 0
          : rawTotalGold;
        const rolledMedal: StageMedal = rollVictoryMedal();

        setVictoryData({
          stageId: stage.id,
          subStage,
          totalGold: awardedTotalGold,
          medal: rolledMedal,
          accountBeforeLv: accBeforeLv,
          accountAfterLv: nextAcc.accountLevel,
          accountExpGain: accGain,
          accountExpInto: nextAcc.accountExp,
          accountExpNeed: accNeed,
          heroes,
        });
        setBattleState('VICTORY');
        onMatchFinish(victory, battleGold, kills, skillStats, rolledMedal);
      } else {
        setDefeatGold(battleGold);
        setBattleState('DEFEAT');
        onMatchFinish(victory, battleGold, kills, skillStats);
      }
    },
    [onMatchFinish, stage, subStage]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBattleState('PLAYING');
    setVictoryData(null);
    setDefeatGold(0);
    setPreBattlePhase('BUFF');

    const freshStage = buildEffectiveStageConfig(stageId, subStage);
    const engine = new BattleEngine2D(canvas, freshStage, progress, {
      onHudUpdate: (snap) => setHud(snap),
      onMatchEnd: handleEnd,
    });
    engine.setPaused(true);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [stageId, subStage, matchKey]);

  useEffect(() => {
    engineRef.current?.setPaused(battleState === 'PAUSED' || preBattlePhase !== 'FIGHT');
  }, [battleState, preBattlePhase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        setBattleState((p) => (p === 'PLAYING' ? 'PAUSED' : p === 'PAUSED' ? 'PLAYING' : p));
        return;
      }
      if (battleState !== 'PLAYING' || preBattlePhase !== 'FIGHT' || !engineRef.current) return;
      if (k >= '1' && k <= '5') {
        const slotIdx = Number(k) - 1;
        const cardUid = progress.squadCardIds[slotIdx];
        const fallbackUnit = progress.squad[slotIdx];
        const keyToDeploy = cardUid || fallbackUnit;
        if (keyToDeploy) engineRef.current.deployUnit(keyToDeploy);
      } else if (k === 'q') engineRef.current.castSkill('lightning');
      else if (k === 'w') engineRef.current.castSkill('meteor');
      else if (k === 'z' && hud.distanceLevel === 3) engineRef.current.toggleZoomOut();
      else if (k === ' ') {
        e.preventDefault();
        engineRef.current.upgradeMineralTier();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [battleState, preBattlePhase, progress.squad, progress.squadCardIds, hud.distanceLevel]);

  const mineralPct = Math.max(0, Math.min(100, (hud.mineral / hud.maxMineral) * 100));
  const distLevel = hud.distanceLevel;
  const showZoomButton = distLevel === 3; // Normal & short maps have NO zoom button!

  const freeLightnings = hud.freeLightningCharges ?? 0;
  const lightningReady = freeLightnings > 0 && preBattlePhase === 'FIGHT';

  const tntDef = SKILL_DEFINITIONS.find((s) => s.id === 'meteor')!;
  const tntCd = hud.skillCooldowns.meteor || 0;
  const tntMaxCd = applyTntCdMedal(getTntCooldown(progress.tntCooldownLevel ?? 1), medalBuffs);
  const tntReady = preBattlePhase === 'FIGHT' && tntCd <= 0 && hud.mineral >= tntDef.manaCost;

  const lightningBuffBought = Boolean(hud.lightningBuffBought);
  const canBuyDmg = !hud.buffDmgActive && progress.diamonds >= 2;
  const canBuyAtk = !hud.buffAtkSpeedActive && progress.diamonds >= 2;
  const canBuyBolt = !lightningBuffBought && progress.diamonds >= 2;

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 select-none">
      {/* Fullscreen 2D Minecraft Battlefield Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* CLEAN TOP HUD: Lightning Orb (0 mineral, charge-based) + Conditional Zoom (Left) · Speed (Right) */}
      <header className="pointer-events-none fixed top-0 inset-x-0 z-10 flex items-start justify-between gap-2 px-3 sm:px-5 pt-2.5">
        {/* TOP-LEFT: Lightning Charge Button + Conditional Zoom Button */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            disabled={!lightningReady}
            onClick={() => engineRef.current?.castSkill('lightning')}
            title="Sấm Sét [Q] (Miễn phí năng lượng)"
            className={`voxel-btn relative w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center ${
              lightningReady
                ? 'bg-gradient-to-b from-cyan-300 via-sky-400 to-blue-600 ring-2 ring-yellow-300 cursor-pointer'
                : 'bg-slate-800 opacity-55 cursor-not-allowed'
            }`}
          >
            <Zap className="w-5.5 h-5.5 text-yellow-200 fill-yellow-200 drop-shadow" />
            <span
              className={`absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full border-2 border-[#0F172A] text-[10px] font-mono-num font-black flex items-center justify-center ${
                freeLightnings > 0 ? 'bg-amber-400 text-slate-950' : 'bg-slate-700 text-slate-300'
              }`}
            >
              {freeLightnings}
            </span>
          </button>

          {/* Zoom In/Out Button — ONLY shown on long maps (distanceLevel === 3)! */}
          {showZoomButton && (
            <button
              type="button"
              onClick={() => engineRef.current?.toggleZoomOut()}
              title={hud.zoomedOut ? 'Thu gần chiến trường' : 'Phóng rộng toàn bản đồ [Z]'}
              className={`voxel-btn relative w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center cursor-pointer ${
                hud.zoomedOut
                  ? 'bg-amber-400 text-slate-950 ring-2 ring-white'
                  : 'bg-[#8B6A3E] text-amber-100 ring-2 ring-amber-300'
              }`}
            >
              {hud.zoomedOut ? <ZoomIn className="w-5 h-5" /> : <ZoomOut className="w-5 h-5" />}
            </button>
          )}
        </div>

        {/* TOP-RIGHT: Speed Multiplier ONLY (NO top HP card, NO gold/KC/netherite!) */}
        <div className="pointer-events-auto flex items-center gap-1.5 text-[11px] font-mono-num shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = hud.speedMultiplier === 1 ? 1.5 : hud.speedMultiplier === 1.5 ? 2 : 1;
              engineRef.current?.setSpeedMultiplier(next);
            }}
            className="voxel-btn flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 text-white font-bold cursor-pointer"
          >
            <FastForward className="w-3.5 h-3.5 text-amber-400" />
            {hud.speedMultiplier}x
          </button>
        </div>
      </header>

      {/* BOTTOM WOODEN COMMAND CONSOLE: Single Big TNT Button + Mineral Upgrade + 5 Squad Head-Portrait Cards + Pause */}
      <footer className="pointer-events-auto fixed bottom-0 inset-x-0 z-10 bg-gradient-to-b from-[#927042] to-[#6B4E2A] border-t-[3px] border-[#0F172A] px-2 sm:px-4 pt-1 pb-1.5">
        {/* Top Console Strip: Mineral Meter Left + Army Count Right */}
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3 px-1 pb-1">
          <div className="flex items-center gap-2 flex-1 max-w-xs">
            <div className="flex-1 h-3 rounded-md bg-slate-950 border-2 border-[#0F172A] overflow-hidden relative">
              <div
                style={{ width: `${mineralPct}%` }}
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-100"
              />
            </div>
            <span className="font-mono-num text-[11px] font-bold text-white text-stroke-dark whitespace-nowrap">
              {hud.mineral}/{hud.maxMineral}
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono-num font-bold text-amber-100">
            <span>Quân: {hud.allyCount} · Địch: {hud.enemyCount}</span>
          </div>
        </div>

        {/* Bottom Deck Row: Big TNT Fire Button (Left) + Mineral Upgrade + 5 Squad Head Cards + Pause */}
        <div className="max-w-5xl mx-auto grid grid-cols-12 gap-1.5 items-stretch">
          {/* SINGLE BIG TNT FIRE BUTTON (replaces the 4 left skill buttons!) */}
          <button
            type="button"
            disabled={!tntReady}
            onClick={() => engineRef.current?.castSkill('meteor')}
            title="Bắn TNT [W]"
            className={`voxel-btn col-span-2 relative overflow-hidden flex flex-col items-center justify-between py-1 px-1 rounded-xl ${
              tntReady
                ? 'bg-gradient-to-b from-red-500 via-red-600 to-orange-700 cursor-pointer'
                : 'bg-slate-800 opacity-70 cursor-not-allowed'
            }`}
          >
            {tntCd > 0 && (
              <div
                style={{ height: `${Math.min(100, (tntCd / Math.max(1, tntMaxCd)) * 100)}%` }}
                className="absolute bottom-0 inset-x-0 bg-slate-950/80 pointer-events-none"
              />
            )}
            <div className="relative z-10 flex items-center justify-center">
              {/* Crisp Minecraft-style TNT Crate icon */}
              <div className="w-8 h-8 rounded-md bg-red-600 border-2 border-[#0F172A] shadow flex flex-col items-center justify-center overflow-hidden">
                <div className="w-full h-3 bg-slate-100 flex items-center justify-center border-y border-[#0F172A]">
                  <span className="font-mono-num font-black text-[8px] leading-none text-slate-950">
                    TNT
                  </span>
                </div>
              </div>
            </div>
            <div className="relative z-10 w-full flex items-center justify-between px-1 text-[9.5px] font-display font-bold leading-none">
              <span className="text-yellow-200 truncate">Bắn TNT</span>
              <span className="font-mono-num text-white">
                {tntCd > 0 ? `${Math.ceil(tntCd)}s` : tntDef.manaCost}
              </span>
            </div>
          </button>

          {/* Mineral Crystal Upgrade Card */}
          <button
            type="button"
            disabled={
              hud.mineralTier >= hud.maxMineralTier || hud.mineral < hud.mineralUpgradeCost
            }
            onClick={() => engineRef.current?.upgradeMineralTier()}
            className="voxel-btn col-span-2 flex flex-col items-center justify-between py-1 rounded-xl bg-gradient-to-b from-sky-400 to-sky-700 disabled:from-slate-700 disabled:to-slate-800 disabled:opacity-65 cursor-pointer"
          >
            <div className="flex items-center gap-1 text-[10px] font-display font-bold text-white text-stroke-dark">
              <Pickaxe className="w-3.5 h-3.5 text-amber-300" />
              Mỏ Lv.{hud.mineralTier}
            </div>
            <div className="w-full border-t border-[#0F172A]/40 pt-0.5 text-[10px] font-mono-num font-bold text-cyan-100">
              {hud.mineralTier >= hud.maxMineralTier ? 'MAX' : hud.mineralUpgradeCost}
            </div>
          </button>

          {/* 5 Squad Character Deploy Cards — exact HEAD portrait framing from Squad's 5 deployed cards! */}
          <div className="col-span-7 grid grid-cols-5 gap-1">
            {[0, 1, 2, 3, 4].map((idx) => {
              const cardUid = progress.squadCardIds[idx];
              const card = cardUid
                ? progress.ownedCards.find((c) => c.uid === cardUid)
                : undefined;
              const id: UnitId | undefined = card?.unitId ?? progress.squad[idx];
              if (!id) {
                return (
                  <div
                    key={idx}
                    className="rounded-lg border-2 border-[#0F172A] bg-[#3E2A14]/70 flex items-center justify-center text-[10px] text-amber-200/40"
                  >
                    --
                  </div>
                );
              }
              const deployKey = card ? card.uid : id;
              const rawLv = card
                ? card.star * 1000 + card.level
                : progress.unitLevels[id] || 1001;
              const stats = getEffectiveUnitStats(id, rawLv);
              const effectiveCost = applyUnitCostMedal(stats.cost, medalBuffs);
              const effectiveCd = applyUnitCdMedal(stats.cooldown, medalBuffs);
              const meta = getCardTierMeta(stats.star);
              const cd = hud.unitCooldowns[deployKey] || 0;
              const ready = cd <= 0 && hud.mineral >= effectiveCost;

              const isBom = id === 'bom';
              const isTitan7 = id === 'titan_golem' && stats.star >= 7;
              const isTitan6 = id === 'titan_golem' && stats.star === 6;
              const isGolemLut = id === 'golem_lut' || id === 'golem_lanh_lan';
              const isGolemMecha = id === 'golem_mecha';
              const isRuaSieuPhao = id === 'rua_sieu_phao_thu';
              const isRuaThuThanh = id === 'rua_thu_thanh';
              const isRuaLucSi = id === 'rua_luc_si';
              const isRua = id === 'rua' || id === 'rua_sat';
              const isRuaLon = id === 'rua_lon';
              const isRuaVang = id === 'rua_vang';
              const faceScale = isRuaSieuPhao
                ? 0.36
                : isTitan7
                  ? 0.39
                  : isRuaThuThanh
                    ? 0.42
                    : isTitan6
                      ? 0.44
                      : isGolemMecha
                        ? 0.44
                        : isRuaLucSi
                          ? 0.47
                          : isGolemLut
                            ? 0.48
                            : isRuaVang
                              ? 0.5
                              : isRuaLon
                                ? 0.55
                                : isRua
                                  ? 0.72
                                  : isBom && stats.star >= 7
                                    ? 0.43
                                    : isBom && stats.star === 6
                                      ? 0.46
                                      : 0.52;
              const faceAnchorY =
                isRuaSieuPhao || isTitan7 || isTitan6 || isGolemMecha || isGolemLut || isRuaThuThanh || isRuaLucSi || isRuaLon || isRuaVang || (isBom && stats.star >= 6) ? 1.0 : 1.01;

              return (
                <button
                  key={deployKey}
                  type="button"
                  disabled={!ready}
                  onClick={() => engineRef.current?.deployUnit(deployKey)}
                  className={`relative overflow-hidden h-[62px] sm:h-[68px] rounded-lg p-[2px] border-2 flex flex-col transition-transform duration-100 ${
                    meta.outerClass
                  } ${
                    ready
                      ? 'cursor-pointer hover:-translate-y-0.5 active:scale-[0.96]'
                      : 'opacity-60 grayscale-[0.25] cursor-not-allowed'
                  }`}
                >
                  {/* Top gold stars bar (identical to Squad deployed cards) */}
                  <div className="shrink-0 h-[11px] flex items-center justify-center px-0.5 leading-none">
                    <StarDisplay star={stats.star} size="xxs" />
                  </div>

                  {/* Dark inner portrait box cropped cleanly to character HEAD */}
                  <div className="relative flex-1 min-h-0 w-full rounded-[5px] bg-slate-950 overflow-hidden flex items-end justify-center">
                    <ChibiPortrait
                      kind={id}
                      width={78}
                      height={44}
                      anchorXRatio={0.5}
                      anchorYRatio={faceAnchorY}
                      scale={faceScale}
                      animate={false}
                      tierLevel={rawLv}
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent" />
                    <span
                      className={`absolute bottom-[1px] inset-x-0 text-center font-mono-num text-[10px] sm:text-[11px] font-bold text-stroke-dark leading-none ${
                        cd > 0 ? 'text-amber-300' : ready ? 'text-white' : 'text-rose-300'
                      }`}
                    >
                      {cd > 0 ? `${cd.toFixed(1)}s` : effectiveCost}
                    </span>
                  </div>

                  {/* Cooldown sweep curtain */}
                  {cd > 0 && (
                    <div
                      style={{ height: `${Math.min(100, (cd / Math.max(0.2, effectiveCd)) * 100)}%` }}
                      className="absolute bottom-0 inset-x-0 bg-slate-950/65 pointer-events-none"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Rightmost Wooden Pause Button */}
          <button
            type="button"
            onClick={() =>
              setBattleState((p) => (p === 'PLAYING' ? 'PAUSED' : p === 'PAUSED' ? 'PLAYING' : p))
            }
            className="voxel-btn col-span-1 rounded-xl bg-[#7A5D36] text-amber-200 flex items-center justify-center cursor-pointer"
            title="Tạm dừng"
          >
            {battleState === 'PAUSED' ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
          </button>
        </div>
      </footer>

      {/* PRE-BATTLE BUFF MODAL (shows debut enemy IMAGE ONLY alongside buffs; every buff 1-time purchase) */}
      {battleState === 'PLAYING' && preBattlePhase === 'BUFF' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/68 backdrop-blur-[2px] p-2.5 sm:p-4">
          <div className="voxel-panel w-full max-w-[540px] rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-amber-400/75 p-3.5 sm:p-4 flex flex-col gap-3 shadow-[0_14px_40px_rgba(0,0,0,0.72)]">
            <div className="w-full flex items-center justify-between gap-2">
              <h3 className="font-display font-black text-base sm:text-lg text-amber-300 text-stroke-dark">
                Chọn Buff Ra Trận
              </h3>
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-cyan-950 border-2 border-[#0F172A] font-mono-num font-bold text-xs text-cyan-200">
                <MinecraftDiamondIcon className="w-4 h-4 shrink-0" />
                {progress.diamonds.toLocaleString()}
              </div>
            </div>

            <div className="w-full flex items-stretch gap-2.5 sm:gap-3">
              {/* Debut New Enemy: IMAGE ONLY (no name, no role, no description!) */}
              {introEnemyId && (
                <div className="shrink-0 w-[96px] sm:w-[116px] rounded-xl border-[3px] border-rose-500/80 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 flex items-center justify-center overflow-hidden shadow-inner">
                  <ChibiPortrait
                    kind={introEnemyId}
                    width={106}
                    height={106}
                    anchorXRatio={0.5}
                    anchorYRatio={0.92}
                    scale={0.78}
                    animate
                  />
                </div>
              )}

              {/* 3 Buff Cards — crisp illustrated icons + separated bottom price bar + strictly 1 purchase each */}
              <div className="flex-1 min-w-0 grid grid-cols-3 gap-2">
                {/* Buff 1: +50% Dam */}
                <button
                  type="button"
                  disabled={!canBuyDmg}
                  onClick={() => {
                    if (onSpendDiamonds(2)) engineRef.current?.activateBuffDmg();
                  }}
                  className={`voxel-btn overflow-hidden flex flex-col justify-between rounded-xl border-2 border-[#0F172A] transition-all ${
                    hud.buffDmgActive
                      ? 'bg-orange-950/70 ring-2 ring-orange-400 cursor-default'
                      : canBuyDmg
                        ? 'bg-gradient-to-b from-orange-500 to-red-700 hover:brightness-110 cursor-pointer'
                        : 'bg-slate-800 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div className="flex-1 flex flex-col items-center justify-center gap-1 px-1 pt-2 pb-1.5">
                    <BuffDamageIcon className="w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_2px_0_rgba(15,23,42,0.85)]" />
                    <span className="font-display font-black text-[11px] sm:text-xs text-white text-stroke-dark leading-none whitespace-nowrap">
                      +50% Dam
                    </span>
                  </div>
                  <div
                    className={`w-full py-1 px-1 border-t-2 border-[#0F172A] flex items-center justify-center gap-1 font-mono-num font-black text-[11px] leading-none ${
                      hud.buffDmgActive
                        ? 'bg-orange-500/35 text-orange-200'
                        : 'bg-slate-950/88 text-cyan-200'
                    }`}
                  >
                    {hud.buffDmgActive ? (
                      'Đã mua'
                    ) : (
                      <>
                        <MinecraftDiamondIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>2</span>
                      </>
                    )}
                  </div>
                </button>

                {/* Buff 2: +50% Công */}
                <button
                  type="button"
                  disabled={!canBuyAtk}
                  onClick={() => {
                    if (onSpendDiamonds(2)) engineRef.current?.activateBuffAtk();
                  }}
                  className={`voxel-btn overflow-hidden flex flex-col justify-between rounded-xl border-2 border-[#0F172A] transition-all ${
                    hud.buffAtkSpeedActive
                      ? 'bg-amber-950/70 ring-2 ring-amber-400 cursor-default'
                      : canBuyAtk
                        ? 'bg-gradient-to-b from-amber-400 to-amber-700 hover:brightness-110 cursor-pointer'
                        : 'bg-slate-800 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div className="flex-1 flex flex-col items-center justify-center gap-1 px-1 pt-2 pb-1.5">
                    <BuffAtkSpeedIcon className="w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_2px_0_rgba(15,23,42,0.85)]" />
                    <span className="font-display font-black text-[11px] sm:text-xs text-white text-stroke-dark leading-none whitespace-nowrap">
                      +50% Công
                    </span>
                  </div>
                  <div
                    className={`w-full py-1 px-1 border-t-2 border-[#0F172A] flex items-center justify-center gap-1 font-mono-num font-black text-[11px] leading-none ${
                      hud.buffAtkSpeedActive
                        ? 'bg-amber-500/35 text-amber-200'
                        : 'bg-slate-950/88 text-cyan-200'
                    }`}
                  >
                    {hud.buffAtkSpeedActive ? (
                      'Đã mua'
                    ) : (
                      <>
                        <MinecraftDiamondIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>2</span>
                      </>
                    )}
                  </div>
                </button>

                {/* Buff 3: +1 Sấm sét */}
                <button
                  type="button"
                  disabled={!canBuyBolt}
                  onClick={() => {
                    if (onSpendDiamonds(2)) engineRef.current?.addFreeLightningCharge();
                  }}
                  className={`voxel-btn overflow-hidden flex flex-col justify-between rounded-xl border-2 border-[#0F172A] transition-all ${
                    lightningBuffBought
                      ? 'bg-sky-950/70 ring-2 ring-sky-400 cursor-default'
                      : canBuyBolt
                        ? 'bg-gradient-to-b from-sky-400 to-blue-700 hover:brightness-110 cursor-pointer'
                        : 'bg-slate-800 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div className="flex-1 flex flex-col items-center justify-center gap-1 px-1 pt-2 pb-1.5">
                    <BuffLightningIcon className="w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_2px_0_rgba(15,23,42,0.85)]" />
                    <span className="font-display font-black text-[11px] sm:text-xs text-white text-stroke-dark leading-none whitespace-nowrap">
                      +1 Sấm sét
                    </span>
                  </div>
                  <div
                    className={`w-full py-1 px-1 border-t-2 border-[#0F172A] flex items-center justify-center gap-1 font-mono-num font-black text-[11px] leading-none ${
                      lightningBuffBought
                        ? 'bg-sky-500/35 text-sky-200'
                        : 'bg-slate-950/88 text-cyan-200'
                    }`}
                  >
                    {lightningBuffBought ? (
                      'Đã mua'
                    ) : (
                      <>
                        <MinecraftDiamondIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>2</span>
                      </>
                    )}
                  </div>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPreBattlePhase('FIGHT')}
              className="voxel-btn w-full py-2.5 rounded-xl bg-gradient-to-b from-emerald-400 via-emerald-500 to-green-700 text-white font-display font-black text-base tracking-wide text-stroke-dark cursor-pointer hover:brightness-110 active:scale-[0.98]"
            >
              Chiến!
            </button>
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {battleState === 'PAUSED' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80">
          <div className="voxel-panel w-72 p-5 rounded-2xl bg-slate-900 flex flex-col gap-3 text-center">
            <h3 className="font-display text-xl font-bold text-white">Tạm Dừng</h3>
            <button
              onClick={() => setBattleState('PLAYING')}
              className="voxel-btn py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              Tiếp Tục
            </button>
            <button
              onClick={() => setMatchKey((k) => k + 1)}
              className="voxel-btn py-2.5 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
            >
              Chơi Lại
            </button>
            <button
              onClick={onExitToStages}
              className="voxel-btn py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer"
            >
              Chọn Bàn Khác
            </button>
            <button
              onClick={onExitToLobby}
              className="voxel-btn py-2.5 rounded-xl bg-slate-700 text-slate-100 text-xs font-bold cursor-pointer"
            >
              Về Sảnh Chính
            </button>
          </div>
        </div>
      )}

      {/* Brand-new Redesigned Victory Summary Modal */}
      {battleState === 'VICTORY' && victoryData && (
        <VictorySummaryModal
          data={victoryData}
          onGoSquad={() => onNavigate('SQUAD')}
          onGoUpgrades={() => onNavigate('UPGRADES')}
          onGoLobby={onExitToLobby}
          onGoStages={onExitToStages}
          onNextStage={onNextStage}
        />
      )}

      {/* Clean Defeat Modal */}
      {battleState === 'DEFEAT' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="voxel-panel w-80 p-5 rounded-2xl bg-slate-900 flex flex-col items-center gap-3 text-center border-rose-500/70">
            <XCircle className="w-11 h-11 text-rose-500" />
            <h3 className="font-display text-2xl font-bold text-white">
              Thất Bại · Màn {stage.id}-{subStage}
            </h3>
            <div className="voxel-panel w-full p-3 rounded-xl bg-slate-950 flex items-center justify-center gap-2 font-mono-num text-sm">
              <span className="text-slate-400">Vàng nhặt được:</span>
              <span className="font-bold text-amber-400">+{defeatGold.toLocaleString()}</span>
            </div>
            <div className="w-full grid grid-cols-3 gap-2">
              <button
                onClick={onExitToLobby}
                className="voxel-btn py-2.5 rounded-xl bg-slate-700 text-white text-xs font-bold cursor-pointer"
              >
                Sảnh
              </button>
              <button
                onClick={onExitToStages}
                className="voxel-btn py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                Chọn Bàn
              </button>
              <button
                onClick={() => setMatchKey((k) => k + 1)}
                className="voxel-btn py-2.5 rounded-xl bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
