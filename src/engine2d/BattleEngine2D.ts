import {
  getEffectiveEnemyDef,
  getEffectiveUnitStats,
} from '../data/balanceStore';
import {
  getBaseMaxHp,
  getLightningBoltCount,
  getLightningBoltDamage,
  getMineralConfig,
  getSkillPowerMultiplier,
  getTntCooldown,
  getTntDamage,
  SKILL_DEFINITIONS,
} from '../data/gameData';
import {
  AggregatedMedalBuffs,
  applyTntCdMedal,
  applyUnitCdMedal,
  applyUnitCostMedal,
  computeMedalBuffs,
} from '../data/medalSystem';
import { soundEngine } from '../engine/audio';
import { drawBiomeMidgroundProps, drawBiomeSkyBackdrop } from './lobbyBackdrop';
import {
  ActorAnimState,
  AllyProjectileKind,
  BattleHudSnapshot,
  DistanceLevel,
  EnemyId,
  EnemyProjectileKind,
  PlayerProgress,
  SkillId,
  StageDefinition,
  UnitId,
} from '../types/game';
import { ChibiKind, drawChibiCharacter } from './chibiRenderer';

interface Actor2D {
  id: string;
  isAlly: boolean;
  kind: ChibiKind;
  star: number;
  x: number;
  laneYOffset: number;
  hp: number;
  maxHp: number;
  damage: number;
  range: number;
  speed: number;
  attackRate: number;
  aoeRadius: number;
  knockback: number;
  critChance: number;
  goldReward: number;
  rewardEnergy: number;
  isRanged: boolean;
  isHealer?: boolean;
  isBuffer?: boolean;
  isFlying?: boolean;
  isExploder: boolean;
  isBoss: boolean;
  projectileKind?: EnemyProjectileKind | AllyProjectileKind;
  healAlliesPctOnAttack?: number;
  specialEffect?: string;
  armorReduction?: number;
  armorType?: 'ALL' | 'PHYSICAL';
  teleportOnHit?: boolean;
  teleportCooldown?: number;
  splitInto?: { kind: 'slime_medium' | 'slime_small'; count: number; hpRatio: number };
  dodgeRangedChance?: number;
  regenPctPerSec?: number;
  poisonPctPerSec?: number;
  burnPctPerSec?: number;
  slowOnHitPct?: number;
  weakenAtkSpeedPct?: number;
  drainEnergyOnHit?: number;
  pierceTargets?: number;
  immuneSlow?: boolean;
  revealed?: boolean;
  witchHealed?: boolean;
  deathHandled?: boolean;
  actorScale: number;
  name: string;

  animState: ActorAnimState;
  animTime: number;
  attackElapsed: number;
  attackFired: boolean;
  attackCount: number;
  recoil: number;
  flash: number;
  stunTimer: number;
  slowTimer: number;
  slowPct: number;
  weakenTimer: number;
  buffTimer: number;
  poisonTimer: number;
  poisonDps: number;
  burnTimer: number;
  burnDps: number;
  knockbackVx: number;
  deathTimer: number;
  tierLevel: number;
  staggeredAtHalfHp: boolean;
  enlarged?: boolean;
  immortalUsed?: boolean;
  lightningPulseTimer?: number;
  steamTickTimer?: number;
  selfDrainTimer?: number;
  summonTimer?: number;
  summonBlastDone?: boolean;
}

interface Projectile2D {
  isAlly: boolean;
  kind:
    | 'arrow'
    | 'fireball'
    | AllyProjectileKind
    | 'stinger'
    | 'poison_arrow'
    | 'frost_arrow'
    | 'tidal_arrow'
    | 'crossbow'
    | 'potion'
    | 'fang'
    | 'ice_block'
    | 'trident'
    | 'note'
    | 'mortar_shell';
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  aoeRadius: number;
  knockback: number;
  critChance: number;
  slowDuration?: number;
  slowPct?: number;
  poisonDps?: number;
  weakenDuration?: number;
  drainEnergy?: number;
  pierceLeft?: number;
  hitIds?: Set<string>;
  targetX?: number;
  aaTargeted?: boolean;
  aaWillHit?: boolean;
  age: number;
}

interface LaserBeamVfx2D {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  age: number;
  life: number;
}

interface Particle2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  age: number;
  life: number;
  gravity: number;
  spin: number;
  rot: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

interface SlashVfx2D {
  x: number;
  y: number;
  dir: 1 | -1;
  color: string;
  secondaryColor?: string;
  lineWidth?: number;
  doubleArc?: boolean;
  radius: number;
  age: number;
  life: number;
}

interface RingVfx2D {
  x: number;
  y: number;
  color: string;
  maxR: number;
  age: number;
  life: number;
}

interface LightningVfx2D {
  x: number;
  points: { x: number; y: number }[];
  branches: { x: number; y: number }[][];
  age: number;
  life: number;
  color?: 'cyan' | 'gold';
}

interface MegaLaserVfx2D {
  x1: number;
  x2: number;
  y: number;
  theme: 'lava' | 'cyber';
  age: number;
  life: number;
}

interface InterceptorMissile2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  targetProj?: Projectile2D;
  targetActorId?: string;
  theme: 'lava' | 'cyber';
  blockPct: number;
  willHit: boolean;
  age: number;
  life: number;
  isVisualOnly?: boolean;
  trail: { x: number; y: number }[];
}

interface PixelExplosionVfx2D {
  x: number;
  y: number;
  scale: number;
  age: number;
  life: number;
}

interface MeteorTnt2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  rot: number;
  onImpact: (ix: number) => void;
}

interface TempestWave2D {
  x: number;
  speed: number;
  hitIds: Set<string>;
  onHitX: (wx: number, hitIds: Set<string>) => void;
}

interface FloatingPopup2D {
  x: number;
  y: number;
  text: string;
  color: string;
  scale: number;
  age: number;
  life: number;
}

export interface BattleCallbacks2D {
  onHudUpdate: (snap: BattleHudSnapshot) => void;
  onMatchEnd: (
    victory: boolean,
    battleGold: number,
    kills: number,
    skillStats?: { tntCasts: number; lightningCasts: number }
  ) => void;
}

function getWorldDimensions(distanceLevel: DistanceLevel) {
  if (distanceLevel === 2) {
    // Gần nhau: nhỏ hơn một nửa đường đi
    return { worldWidth: 560, allyBaseX: 92, enemyBaseX: 468 };
  }
  if (distanceLevel === 3) {
    // Xa: gấp đôi bình thường
    return { worldWidth: 1960, allyBaseX: 135, enemyBaseX: 1825 };
  }
  // 1: Bình thường - nhìn thấy 2 nhà chính
  return { worldWidth: 1020, allyBaseX: 108, enemyBaseX: 912 };
}

export class BattleEngine2D {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stage: StageDefinition;
  private progress: PlayerProgress;
  private callbacks: BattleCallbacks2D;

  private distanceLevel: DistanceLevel;
  private worldWidth: number;
  private allyBaseX: number;
  private enemyBaseX: number;

  private actors: Actor2D[] = [];
  private projectiles: Projectile2D[] = [];
  private lasers: LaserBeamVfx2D[] = [];
  private particles: Particle2D[] = [];
  private slashes: SlashVfx2D[] = [];
  private rings: RingVfx2D[] = [];
  private lightnings: LightningVfx2D[] = [];
  private laserBeams: MegaLaserVfx2D[] = [];
  private aaMissiles: InterceptorMissile2D[] = [];
  private aaInterceptCooldown = 0;
  private pixelExplosions: PixelExplosionVfx2D[] = [];
  private meteors: MeteorTnt2D[] = [];
  private tempests: TempestWave2D[] = [];
  private popups: FloatingPopup2D[] = [];
  private ambientMotes: AmbientMote[] = [];
  private waveQueue: { time: number; enemyId: EnemyId; spawned: boolean }[] = [];

  private rafId = 0;
  private lastTime = performance.now();
  private disposed = false;
  private paused = false;
  private matchEnded = false;

  private elapsed = 0;
  private mineral = 95;
  private mineralTier = 1;
  private allyBaseHp: number;
  private allyBaseMaxHp: number;
  private enemyBaseHp: number;
  private enemyBaseMaxHp: number;
  private kills = 0;
  private goldEarned = 0;
  private tntCasts = 0;
  private lightningCasts = 0;
  private speedMultiplier = 1;

  private unitCooldowns: Record<string, number> = {};
  private skillCooldowns: Record<SkillId, number> = {
    lightning: 0,
    meteor: 0,
    heal: 0,
    tempest: 0,
  };

  private buffDmgActive = false;
  private buffAtkSpeedActive = false;
  private lightningBuffBought = false;
  private freeLightningCharges = 1;
  private medalBuffs: AggregatedMedalBuffs;

  private cameraX = 0;
  private zoomedOut = false;
  private zoomFactor = 1; // smoothly lerped
  private shakeIntensity = 0;
  private screenFlash = 0;
  private hudTimer = 0;
  private idSeq = 1;

  constructor(
    canvas: HTMLCanvasElement,
    stage: StageDefinition,
    progress: PlayerProgress,
    callbacks: BattleCallbacks2D
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.stage = stage;
    this.progress = progress;
    this.callbacks = callbacks;

    this.distanceLevel = stage.distanceLevel ?? 1;
    const dims = getWorldDimensions(this.distanceLevel);
    this.worldWidth = dims.worldWidth;
    this.allyBaseX = dims.allyBaseX;
    this.enemyBaseX = dims.enemyBaseX;

    this.medalBuffs = computeMedalBuffs(progress.stageMedals);
    this.allyBaseMaxHp = getBaseMaxHp(progress.baseLevel) + this.medalBuffs.baseHpFlat;
    this.allyBaseHp = this.allyBaseMaxHp;
    this.enemyBaseMaxHp = stage.enemyBaseHp;
    this.enemyBaseHp = stage.enemyBaseHp;

    const initEcon = this.getEffectiveMineralCfg(1);
    this.mineral = Math.min(initEcon.maxMineral, Math.max(95, Math.round(initEcon.maxMineral * 0.42)));

    for (const u of progress.squad) {
      this.unitCooldowns[u] = 0;
    }

    for (const w of stage.waves) {
      for (let i = 0; i < w.count; i++) {
        this.waveQueue.push({
          time: w.time + i * w.interval,
          enemyId: w.enemyId,
          spawned: false,
        });
      }
    }
    this.waveQueue.sort((a, b) => a.time - b.time);

    // Seed ambient biome motes (snowflakes, bubbles, fireflies, embers, spores)
    for (let i = 0; i < 34; i++) {
      this.ambientMotes.push({
        x: Math.random() * this.worldWidth,
        y: 45 + Math.random() * 280,
        vx: (Math.random() - 0.5) * 18,
        vy: stage.biome === 'OCEAN' ? -14 - Math.random() * 14 : 10 + Math.random() * 14,
        size: 3 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.bindInput();
    this.handleResize();
    this.syncHud();
    this.loop();
  }

  private cleanupEvents = () => {};

  private bindInput() {
    const onResize = () => this.handleResize();
    window.addEventListener('resize', onResize);
    this.cleanupEvents = () => {
      window.removeEventListener('resize', onResize);
    };
  }

  private handleResize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
  }

  public setPaused(p: boolean) {
    this.paused = p;
  }

  public setSpeedMultiplier(mult: number) {
    this.speedMultiplier = mult;
    this.syncHud();
  }

  public setZoomedOut(z: boolean) {
    this.zoomedOut = z;
    this.syncHud();
  }

  public toggleZoomOut(): boolean {
    this.zoomedOut = !this.zoomedOut;
    this.syncHud();
    return this.zoomedOut;
  }

  private getEffectiveMineralCfg(tier = this.mineralTier) {
    const base = getMineralConfig(tier, this.progress.mineralLevel, this.stage.id, this.progress.mineralCapLevel);
    return {
      ...base,
      regenPerSec: base.regenPerSec + this.medalBuffs.mineralRateFlat,
      maxMineral: base.maxMineral + this.medalBuffs.mineralCapFlat,
    };
  }

  public upgradeMineralTier(): boolean {
    if (this.matchEnded || this.paused) return false;
    const cfg = this.getEffectiveMineralCfg();
    if (this.mineralTier >= cfg.maxTier || this.mineral < cfg.upgradeCost) return false;
    this.mineral -= cfg.upgradeCost;
    this.mineralTier += 1;
    soundEngine.playHeal();
    this.rings.push({ x: this.allyBaseX + 20, y: 315, color: '#10B981', maxR: 75, age: 0, life: 0.45 });
    this.popups.push({
      x: this.allyBaseX + 20,
      y: 230,
      text: `Mỏ Lv.${this.mineralTier}!`,
      color: '#34D399',
      scale: 1.2,
      age: 0,
      life: 0.9,
    });
    this.syncHud();
    return true;
  }

  public deployUnit(cardUidOrId: string): boolean {
    if (this.matchEnded || this.paused) return false;
    const card = this.progress.ownedCards.find(
      (c) => c.uid === cardUidOrId && this.progress.squadCardIds.includes(c.uid)
    );
    const id: UnitId = card ? card.unitId : cardUidOrId;
    const cooldownKey = card ? card.uid : id;

    if (!card && !this.progress.squad.includes(id)) return false;
    if ((this.unitCooldowns[cooldownKey] || 0) > 0) return false;

    const rawLevel = card ? card.star * 1000 + card.level : this.progress.unitLevels[id] || 1001;
    const stats = getEffectiveUnitStats(id, rawLevel);
    const effectiveCost = applyUnitCostMedal(stats.cost, this.medalBuffs);
    if (this.mineral < effectiveCost) return false;

    this.mineral -= effectiveCost;
    this.unitCooldowns[cooldownKey] = applyUnitCdMedal(stats.cooldown, this.medalBuffs);

    const laneY = (Math.random() - 0.5) * 26;
    const isRanged = Boolean(stats.isRanged);
    const visualScale =
      'visualScale' in stats && typeof stats.visualScale === 'number'
        ? stats.visualScale
        : stats.star >= 7
          ? 1.66
          : stats.star === 6
            ? 1.52
            : 1;
    const projKind: AllyProjectileKind | undefined =
      'projectileKind' in stats ? stats.projectileKind : undefined;
    const healAlliesPct =
      'healAlliesPctOnAttack' in stats && typeof stats.healAlliesPctOnAttack === 'number'
        ? stats.healAlliesPctOnAttack
        : 0;

    const unitMaxHp = Math.round(stats.hp * (1 + this.medalBuffs.unitHpPct / 100));
    const unitBaseDmg = stats.damage * (1 + this.medalBuffs.unitApPct / 100);

    this.actors.push({
      id: `ally_${this.idSeq++}`,
      isAlly: true,
      kind: id,
      star: stats.star,
      x: this.allyBaseX + 42,
      laneYOffset: laneY,
      hp: unitMaxHp,
      maxHp: unitMaxHp,
      damage: Math.round(unitBaseDmg * (this.buffDmgActive ? 1.5 : 1)),
      range: stats.range,
      speed: stats.speed,
      attackRate: stats.attackRate * (this.buffAtkSpeedActive ? 1.5 : 1),
      aoeRadius: stats.aoeRadius ?? 0,
      knockback: (stats.knockback ?? 20) * (this.buffAtkSpeedActive ? 1.25 : 1),
      critChance: stats.critChance ?? 0.14,
      goldReward: 0,
      rewardEnergy: 0,
      isRanged,
      isHealer: Boolean(stats.isHealer),
      isBuffer: Boolean(stats.isBuffer),
      isFlying: Boolean(stats.isFlying),
      isExploder: false,
      isBoss: stats.star >= 6,
      projectileKind: projKind,
      healAlliesPctOnAttack: healAlliesPct,
      actorScale: visualScale,
      name: stats.name,
      animState: 'WALK',
      animTime: Math.random() * 5,
      attackElapsed: 0,
      attackFired: false,
      attackCount: 0,
      recoil: 0,
      flash: 0,
      stunTimer: 0,
      slowTimer: 0,
      slowPct: 0.3,
      weakenTimer: 0,
      buffTimer: 0,
      poisonTimer: 0,
      poisonDps: 0,
      burnTimer: 0,
      burnDps: 0,
      knockbackVx: 0,
      deathTimer: 0,
      tierLevel: rawLevel,
      staggeredAtHalfHp: false,
      lightningPulseTimer: 0,
      steamTickTimer: 0,
      selfDrainTimer: 0,
      summonTimer: id === 'titan_golem' && stats.star >= 7 ? 0 : undefined,
      summonBlastDone: id === 'titan_golem' && stats.star >= 7 ? false : undefined,
    });

    const spawnX = this.allyBaseX + 42;
    if (id === 'rua_vang') {
      // Đặc biệt Rùa Vàng 4★: Xuất trận cộng 10% khoáng tối đa (tối đa 500)
      const mCfg = this.getEffectiveMineralCfg();
      const bonusMineral = Math.min(500, Math.round(mCfg.maxMineral * 0.1));
      if (bonusMineral > 0) {
        this.mineral = Math.min(mCfg.maxMineral, this.mineral + bonusMineral);
        soundEngine.playHeal();
        this.rings.push({ x: spawnX, y: 335 + laneY - 22, color: '#FACC15', maxR: 68, age: 0, life: 0.42 });
        this.rings.push({ x: spawnX, y: 335 + laneY - 22, color: '#FEF08A', maxR: 46, age: 0, life: 0.3 });
        this.spawnParticles(spawnX, 335 + laneY - 28, '#FACC15', 14, 1.15, -90);
        this.spawnParticles(spawnX, 335 + laneY - 32, '#FEF9C3', 8, 0.9, -105);
        this.popups.push({
          x: spawnX,
          y: 335 + laneY - 72,
          text: `+${bonusMineral} Khoáng`,
          color: '#FDE047',
          scale: 1.2,
          age: 0,
          life: 1.1,
        });
      }
    }
    if (id === 'titan_golem' && stats.star >= 7) {
      // Row 4 Phase 1 (Summon / Lightning): golden sky lightning strikes & ally base drops 5% current HP!
      // Phase 2 (Earth Shatter slam) & Phase 3 (Nuclear Explosion) trigger inside update() at 0.62s.
      soundEngine.playLightning();
      this.triggerShake(20);
      this.screenFlash = 0.85;

      const pts: { x: number; y: number }[] = [];
      let cx = spawnX + (Math.random() - 0.5) * 28;
      const segs = 10;
      for (let s = 0; s <= segs; s++) {
        const y = -28 + (s / segs) * (363 + laneY);
        pts.push({ x: cx, y });
        cx = spawnX + (Math.random() - 0.5) * (s < segs - 1 ? 64 : 18);
      }
      pts[pts.length - 1].x = spawnX;
      pts[pts.length - 1].y = 335 + laneY;

      const branches: { x: number; y: number }[][] = [];
      for (let b = 0; b < 3; b++) {
        const anchor = pts[2 + b * 2];
        if (!anchor) continue;
        const bDir = b % 2 === 0 ? -1 : 1;
        const br: { x: number; y: number }[] = [{ x: anchor.x, y: anchor.y }];
        let bx = anchor.x;
        let by = anchor.y;
        for (let k = 1; k <= 3; k++) {
          bx += bDir * (26 + Math.random() * 28);
          by += 30 + Math.random() * 28;
          br.push({ x: bx, y: Math.min(335 + laneY, by) });
        }
        branches.push(br);
      }
      this.lightnings.push({ x: spawnX, points: pts, branches, age: 0, life: 0.72, color: 'gold' });

      // Player base current HP drops by 5% (clamped min 1 so it never self-kills base)
      const baseSelfDmg = Math.round(this.allyBaseHp * 0.05);
      if (baseSelfDmg > 0) {
        this.allyBaseHp = Math.max(1, this.allyBaseHp - baseSelfDmg);
        this.popups.push({
          x: this.allyBaseX + 14,
          y: 220,
          text: `-${baseSelfDmg.toLocaleString()}`,
          color: '#FACC15',
          scale: 1.25,
          age: 0,
          life: 1.15,
        });
      }

      this.rings.push({ x: spawnX, y: 335 + laneY, color: '#FACC15', maxR: 150, age: 0, life: 0.5 });
      this.spawnParticles(spawnX, 295 + laneY, '#FEF08A', 20, 1.5, -130);
      this.popups.push({
        x: spawnX + 8,
        y: 185 + laneY,
        text: 'TITAN LAVA GIÁNG LÂM!',
        color: '#FEF08A',
        scale: 1.38,
        age: 0,
        life: 1.15,
      });
    } else {
      soundEngine.playDeploy();
      const deployCol =
        stats.star >= 7
          ? '#EF4444'
          : stats.star === 6
            ? '#A855F7'
            : stats.star === 5
              ? '#C084FC'
              : stats.star === 4
                ? '#22D3EE'
                : stats.star === 3
                  ? '#FACC15'
                  : '#38BDF8';
      this.rings.push({
        x: spawnX,
        y: 335 + laneY,
        color: deployCol,
        maxR: stats.star >= 6 ? 78 : 44,
        age: 0,
        life: 0.36,
      });
      if (stats.star >= 5) {
        this.spawnParticles(spawnX, 310 + laneY, deployCol, stats.star >= 7 ? 20 : 12, 1.3, -90);
      }
    }
    this.syncHud();
    return true;
  }

  private spawnEnemy(id: EnemyId, customX?: number, customHp?: number, customScale?: number) {
    const def = getEffectiveEnemyDef(id);
    const statScale = this.stage.enemyStatScale ?? 1;
    const count = customX !== undefined ? 1 : def.swarmCount ?? 1;

    for (let s = 0; s < count; s++) {
      const hp = customHp ?? Math.round(def.hp * this.stage.hpMult * statScale);
      const dmg = Math.round(def.damage * this.stage.atkMult * statScale);
      const laneY = def.isBoss ? 0 : (Math.random() - 0.5) * 28;
      const spawnX = customX !== undefined ? customX : this.enemyBaseX - 38 - s * 22;

      this.actors.push({
        id: `enemy_${this.idSeq++}`,
        isAlly: false,
        kind: id,
        star: 1,
        x: spawnX,
        laneYOffset: laneY,
        hp,
        maxHp: hp,
        damage: dmg,
        range: def.range,
        speed: def.speed,
        attackRate: def.attackRate,
        aoeRadius: def.aoeRadius ?? 0,
        knockback: def.knockback ?? 18,
        critChance: def.critChance ?? 0.08,
        goldReward: def.goldReward,
        rewardEnergy: def.rewardEnergy,
        isRanged: Boolean(def.isRanged),
        isFlying: Boolean(def.isFlying),
        isExploder: Boolean(def.isExploder),
        isBoss: Boolean(def.isBoss) && customX === undefined,
        projectileKind: def.projectileKind,
        specialEffect: def.specialEffect,
        armorReduction: def.armorReduction,
        armorType: def.armorType,
        teleportOnHit: def.teleportOnHit,
        teleportCooldown: 0,
        splitInto: def.splitInto,
        dodgeRangedChance: def.dodgeRangedChance,
        regenPctPerSec: def.regenPctPerSec,
        poisonPctPerSec: def.poisonPctPerSec,
        burnPctPerSec: def.burnPctPerSec,
        slowOnHitPct: def.slowOnHitPct,
        weakenAtkSpeedPct: def.weakenAtkSpeedPct,
        drainEnergyOnHit: def.drainEnergyOnHit,
        pierceTargets: def.pierceTargets,
        immuneSlow: def.immuneSlow,
        revealed: id !== 'invis_spider',
        actorScale: customScale ?? def.scale ?? (def.isBoss ? 1.3 : 1),
        name: def.name,
        animState: 'WALK',
        animTime: Math.random() * 5,
        attackElapsed: 0,
        attackFired: false,
        attackCount: 0,
        recoil: 0,
        flash: 0,
        stunTimer: 0,
        slowTimer: 0,
        slowPct: 0.3,
        weakenTimer: 0,
        buffTimer: 0,
        poisonTimer: 0,
        poisonDps: 0,
        burnTimer: 0,
        burnDps: 0,
        knockbackVx: 0,
        deathTimer: 0,
        tierLevel: 1001,
        staggeredAtHalfHp: false,
      });
    }

    if (def.isBoss && customX === undefined) {
      this.triggerShake(10);
      this.popups.push({
        x: this.enemyBaseX - 70,
        y: 205,
        text: `${def.name}!`,
        color: '#22D3EE',
        scale: 1.35,
        age: 0,
        life: 1.3,
      });
    }
  }

  private spawnSplitSlimeSmall(x: number, hp: number) {
    const baseDef = getEffectiveEnemyDef('slime_medium');
    const statScale = this.stage.enemyStatScale ?? 1;
    const laneY = (Math.random() - 0.5) * 32;
    this.actors.push({
      id: `enemy_${this.idSeq++}`,
      isAlly: false,
      kind: 'slime_small',
      star: 1,
      x,
      laneYOffset: laneY,
      hp,
      maxHp: hp,
      damage: Math.max(8, Math.round(baseDef.damage * 0.55 * this.stage.atkMult * statScale)),
      range: 46,
      speed: Math.round(baseDef.speed * 1.25),
      attackRate: 1.15,
      aoeRadius: 0,
      knockback: 14,
      critChance: 0.05,
      goldReward: 8,
      rewardEnergy: 8,
      isRanged: false,
      isExploder: false,
      isBoss: false,
      actorScale: 0.85,
      name: 'Slime nhỏ',
      animState: 'WALK',
      animTime: Math.random() * 4,
      attackElapsed: 0,
      attackFired: false,
      attackCount: 0,
      recoil: 0,
      flash: 0,
      stunTimer: 0,
      slowTimer: 0,
      slowPct: 0.3,
      weakenTimer: 0,
      buffTimer: 0,
      poisonTimer: 0,
      poisonDps: 0,
      burnTimer: 0,
      burnDps: 0,
      knockbackVx: 0,
      deathTimer: 0,
      tierLevel: 1001,
      staggeredAtHalfHp: false,
      revealed: true,
    });
  }

  public activateBuffDmg(): boolean {
    if (this.buffDmgActive || this.matchEnded) return false;
    this.buffDmgActive = true;
    for (const a of this.actors) {
      if (a.isAlly && a.hp > 0) a.damage = Math.round(a.damage * 1.5);
    }
    soundEngine.playHeal();
    this.rings.push({ x: this.allyBaseX + 35, y: 315, color: '#F97316', maxR: 95, age: 0, life: 0.55 });
    this.popups.push({ x: this.allyBaseX + 40, y: 215, text: '+50% DAM!', color: '#FDBA74', scale: 1.35, age: 0, life: 1.0 });
    this.syncHud();
    return true;
  }

  public activateBuffAtk(): boolean {
    if (this.buffAtkSpeedActive || this.matchEnded) return false;
    this.buffAtkSpeedActive = true;
    for (const a of this.actors) {
      if (a.isAlly && a.hp > 0) {
        a.attackRate *= 1.5;
        a.knockback *= 1.25;
      }
    }
    soundEngine.playHeal();
    this.rings.push({ x: this.allyBaseX + 35, y: 315, color: '#FACC15', maxR: 95, age: 0, life: 0.55 });
    this.popups.push({ x: this.allyBaseX + 40, y: 215, text: '+50% CÔNG!', color: '#FEF08A', scale: 1.35, age: 0, life: 1.0 });
    this.syncHud();
    return true;
  }

  public addFreeLightningCharge(): boolean {
    if (this.lightningBuffBought || this.matchEnded) return false;
    this.lightningBuffBought = true;
    this.freeLightningCharges += 1;
    soundEngine.playLightning();
    this.rings.push({ x: this.allyBaseX + 35, y: 315, color: '#38BDF8', maxR: 95, age: 0, life: 0.55 });
    this.popups.push({ x: this.allyBaseX + 40, y: 215, text: '+1 SẤM SÉT!', color: '#7DD3FC', scale: 1.35, age: 0, life: 1.0 });
    this.syncHud();
    return true;
  }

  public castSkill(skillId: SkillId): boolean {
    if (this.matchEnded || this.paused) return false;
    const def = SKILL_DEFINITIONS.find((s) => s.id === skillId);
    if (!def) return false;

    if (skillId === 'lightning') {
      if (this.freeLightningCharges <= 0) return false;
      this.freeLightningCharges -= 1;
    } else {
      if (this.skillCooldowns[skillId] > 0 || this.mineral < def.manaCost) return false;
      this.mineral -= def.manaCost;
      this.skillCooldowns[skillId] =
        skillId === 'meteor'
          ? applyTntCdMedal(getTntCooldown(this.progress.tntCooldownLevel ?? 1), this.medalBuffs)
          : def.cooldown;
    }
    const mult = getSkillPowerMultiplier(this.progress.skillLevel);
    const dmgBuffMult = this.buffDmgActive ? 1.5 : 1;

    const enemies = this.actors.filter((a) => !a.isAlly && a.hp > 0);
    const frontX =
      enemies.length > 0
        ? Math.min(...enemies.map((e) => e.x))
        : (this.allyBaseX + this.enemyBaseX) * 0.55;

    if (skillId === 'lightning') {
      this.lightningCasts += 1;
      soundEngine.playLightning();
      this.triggerShake(18);
      this.screenFlash = 0.68;
      const boltCount = getLightningBoltCount(this.progress.lightningCountLevel ?? 1);
      const boltDmg = Math.round(getLightningBoltDamage(this.progress.lightningDamageLevel ?? 1) * dmgBuffMult);
      const center = Math.max(this.allyBaseX + 90, Math.min(this.enemyBaseX - 50, frontX + 40));
      for (let i = 0; i < boltCount; i++) {
        const offset = boltCount === 1 ? 0 : (i - (boltCount - 1) / 2) * 52;
        const lx = Math.max(
          this.allyBaseX + 55,
          Math.min(this.enemyBaseX - 30, center + offset + (Math.random() - 0.5) * 18)
        );
        const pts: { x: number; y: number }[] = [];
        let cx = lx + (Math.random() - 0.5) * 32;
        const segs = 9;
        for (let s = 0; s <= segs; s++) {
          const y = -20 + (s / segs) * 355;
          pts.push({ x: cx, y });
          cx = lx + (Math.random() - 0.5) * (s < segs - 1 ? 56 : 16);
        }
        pts[pts.length - 1].x = lx;
        pts[pts.length - 1].y = 335;

        // 2 forked side branches for dramatic sky-to-ground impact
        const branches: { x: number; y: number }[][] = [];
        for (let b = 0; b < 2; b++) {
          const startIdx = 2 + b * 2;
          const anchor = pts[startIdx];
          if (!anchor) continue;
          const dir = b === 0 ? -1 : 1;
          const br: { x: number; y: number }[] = [{ x: anchor.x, y: anchor.y }];
          let bx = anchor.x;
          let by = anchor.y;
          for (let k = 1; k <= 3; k++) {
            bx += dir * (22 + Math.random() * 24);
            by += 30 + Math.random() * 26;
            br.push({ x: bx, y: Math.min(335, by) });
          }
          branches.push(br);
        }

        this.lightnings.push({ x: lx, points: pts, branches, age: 0, life: 0.72 });
        this.rings.push({ x: lx, y: 335, color: '#38BDF8', maxR: 92, age: 0, life: 0.62 });
        this.rings.push({ x: lx, y: 335, color: '#FEF08A', maxR: 58, age: 0, life: 0.48 });
        this.spawnParticles(lx, 320, '#7DD3FC', 18, 1.6);
        this.spawnParticles(lx, 320, '#FEF08A', 10, 1.35);
        this.damageEnemiesInRadius(lx, 85, boltDmg, 26, true, 2.0);
      }
      this.syncHud();
    } else if (skillId === 'meteor') {
      this.tntCasts += 1;
      soundEngine.playExplosion(false);
      const tntDmg = Math.round(
        (getTntDamage(this.progress.tntDamageLevel ?? 1) + this.medalBuffs.tntDmgFlat) * dmgBuffMult
      );
      const startX = this.allyBaseX + 42;
      const startY = 238;
      const targetX = Math.max(
        this.allyBaseX + 160,
        Math.min(this.enemyBaseX - 30, frontX)
      );
      const groundY = 322;
      const dist = Math.max(120, Math.abs(targetX - startX));
      const flightTime = Math.max(0.62, Math.min(0.95, 0.56 + dist / 1450));
      const gravity = 860;
      const vx = (targetX - startX) / flightTime;
      const vy = (groundY - startY - 0.5 * gravity * flightTime * flightTime) / flightTime;

      this.meteors.push({
        x: startX,
        y: startY,
        vx,
        vy,
        gravity,
        rot: 0,
        onImpact: (ix) => {
          soundEngine.playExplosion(true);
          this.triggerShake(18);
          this.rings.push({ x: ix, y: 335, color: '#F97316', maxR: 120, age: 0, life: 0.5 });
          this.rings.push({ x: ix, y: 335, color: '#FEF08A', maxR: 72, age: 0, life: 0.38 });
          this.spawnParticles(ix, 315, '#F97316', 24, 1.6);
          this.spawnParticles(ix, 315, '#FDE047', 14, 1.3);
          this.damageEnemiesInRadius(ix, 125, tntDmg, 82, true, 0.55);
        },
      });
      this.syncHud();
    } else if (skillId === 'heal') {
      soundEngine.playHeal();
      const healAmt = Math.round(160 * mult);
      for (const a of this.actors) {
        if (!a.isAlly || a.hp <= 0) continue;
        a.hp = Math.min(a.maxHp, a.hp + healAmt);
        a.buffTimer = 6.0;
        a.slowTimer = 0;
        this.rings.push({ x: a.x, y: 335 + a.laneYOffset, color: '#10B981', maxR: 55, age: 0, life: 0.5 });
        this.spawnParticles(a.x, 305 + a.laneYOffset, '#34D399', 8, 0.9, -120);
        this.popups.push({
          x: a.x,
          y: 255 + a.laneYOffset,
          text: `+${healAmt}`,
          color: '#34D399',
          scale: 1.05,
          age: 0,
          life: 0.85,
        });
      }
      this.allyBaseHp = Math.min(this.allyBaseMaxHp, this.allyBaseHp + healAmt);
    } else if (skillId === 'tempest') {
      soundEngine.playTempest();
      this.triggerShake(16);
      this.screenFlash = 0.35;
      const dmg = Math.round(310 * mult);
      this.tempests.push({
        x: this.allyBaseX + 30,
        speed: 940,
        hitIds: new Set(),
        onHitX: (wx, hitIds) => {
          for (const e of this.actors) {
            if (e.isAlly || e.hp <= 0 || hitIds.has(e.id)) continue;
            if (Math.abs(e.x - wx) < 55) {
              hitIds.add(e.id);
              this.applyDamageToActor(e, dmg, true, 65, '#C084FC');
            }
          }
        },
      });
    }

    this.syncHud();
    return true;
  }

  private damageEnemiesInRadius(
    cx: number,
    radius: number,
    dmg: number,
    kb: number,
    crit: boolean,
    stun = 0
  ) {
    for (const e of this.actors) {
      if (e.isAlly || e.hp <= 0) continue;
      if (Math.abs(e.x - cx) <= radius) {
        if (stun > 0) e.stunTimer = Math.max(e.stunTimer, stun);
        this.applyDamageToActor(e, dmg, crit, kb, '#38BDF8');
      }
    }
  }

  private triggerShake(amount: number) {
    if (!this.progress.settings.shakeEnabled) return;
    this.shakeIntensity = Math.max(this.shakeIntensity, amount);
  }

  private spawnParticles(
    x: number,
    y: number,
    color: string,
    count: number,
    power = 1,
    gravity = 560
  ) {
    const actualCount = this.progress.settings.highParticles
      ? count
      : Math.max(2, Math.floor(count * 0.45));
    for (let i = 0; i < actualCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (80 + Math.random() * 190) * power;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: -Math.abs(Math.sin(a)) * spd - 60 * power,
        size: (4 + Math.random() * 5) * Math.min(1.4, power),
        color,
        age: 0,
        life: 0.35 + Math.random() * 0.25,
        gravity,
        spin: (Math.random() - 0.5) * 14,
        rot: Math.random() * 3,
      });
    }
  }

  private loop = () => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (!this.paused) {
      this.update(rawDt * this.speedMultiplier);
    }
    this.updateCamera(rawDt);
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private updateCamera(rawDt: number) {
    const parent = this.canvas.parentElement;
    const aspect = parent && parent.clientHeight > 0 ? parent.clientWidth / parent.clientHeight : 2;
    const baseLogicalW = 480 * aspect;

    // Fit whole world when Level 1/2 OR when Zoom Out ('Phóng rộng') is toggled!
    const fitZoom = Math.min(1, (baseLogicalW - 24) / Math.max(480, this.worldWidth));
    const targetZoom =
      this.zoomedOut || this.distanceLevel !== 3 ? fitZoom : Math.max(0.88, Math.min(1.04, fitZoom * 1.95));

    this.zoomFactor += (targetZoom - this.zoomFactor) * (1 - Math.exp(-8 * rawDt));

    const visibleW = baseLogicalW / this.zoomFactor;
    let targetCam = (this.worldWidth - visibleW) * 0.5;

    if (this.distanceLevel === 3 && !this.zoomedOut && visibleW < this.worldWidth) {
      // Auto-follow frontline cleanly (no swipe needed!)
      const allies = this.actors.filter((a) => a.isAlly && a.hp > 0);
      const enemies = this.actors.filter((a) => !a.isAlly && a.hp > 0);
      let focusX = this.allyBaseX + visibleW * 0.35;
      if (allies.length > 0 && enemies.length > 0) {
        const frontAlly = Math.max(...allies.map((a) => a.x));
        const frontEnemy = Math.min(...enemies.map((e) => e.x));
        focusX = (frontAlly + frontEnemy) * 0.5;
      } else if (allies.length > 0) {
        focusX = Math.max(...allies.map((a) => a.x));
      } else if (enemies.length > 0) {
        focusX = Math.min(...enemies.map((e) => e.x));
      }
      const maxCam = Math.max(0, this.worldWidth - visibleW);
      targetCam = Math.max(0, Math.min(maxCam, focusX - visibleW * 0.5));
    }

    this.cameraX += (targetCam - this.cameraX) * (1 - Math.exp(-6 * rawDt));
    this.shakeIntensity = Math.max(0, this.shakeIntensity - rawDt * 34);
    this.screenFlash = Math.max(0, this.screenFlash - rawDt * 2.5);
  }

  private update(dt: number) {
    // Animate ambient motes even on victory
    for (const m of this.ambientMotes) {
      m.phase += dt * 2.5;
      m.x += (m.vx + Math.sin(m.phase) * 8) * dt;
      m.y += m.vy * dt;
      if (m.y > 335) {
        m.y = 40;
        m.x = Math.random() * this.worldWidth;
      } else if (m.y < 30) {
        m.y = 320;
        m.x = Math.random() * this.worldWidth;
      }
    }

    if (this.matchEnded) {
      this.updateVfxOnly(dt);
      return;
    }

    this.elapsed += dt;
    const mineralCfg = this.getEffectiveMineralCfg();
    this.mineral = Math.min(mineralCfg.maxMineral, this.mineral + mineralCfg.regenPerSec * dt);

    for (const k of Object.keys(this.unitCooldowns)) {
      if (this.unitCooldowns[k] > 0) this.unitCooldowns[k] = Math.max(0, this.unitCooldowns[k] - dt);
    }
    for (const k of Object.keys(this.skillCooldowns) as SkillId[]) {
      if (this.skillCooldowns[k] > 0) this.skillCooldowns[k] = Math.max(0, this.skillCooldowns[k] - dt);
    }

    for (const entry of this.waveQueue) {
      if (!entry.spawned && this.elapsed >= entry.time) {
        entry.spawned = true;
        this.spawnEnemy(entry.enemyId);
      }
    }

    const lastTime = this.waveQueue[this.waveQueue.length - 1]?.time ?? 50;
    if (this.elapsed > lastTime + 7) {
      const cycle = Math.floor((this.elapsed - lastTime) / 7);
      const prevCycle = Math.floor((this.elapsed - dt - lastTime) / 7);
      if (cycle > prevCycle) {
        const pool = this.stage.enemyIds;
        this.spawnEnemy(pool[cycle % pool.length]);
        this.spawnEnemy(pool[(cycle + 2) % pool.length]);
      }
    }

    for (let i = this.actors.length - 1; i >= 0; i--) {
      const a = this.actors[i];
      a.animTime += dt;
      a.recoil = Math.max(0, a.recoil - dt * 4.5);
      a.flash = Math.max(0, a.flash - dt * 6);
      a.stunTimer = Math.max(0, a.stunTimer - dt);
      a.slowTimer = Math.max(0, a.slowTimer - dt);
      a.weakenTimer = Math.max(0, a.weakenTimer - dt);
      a.buffTimer = Math.max(0, a.buffTimer - dt);
      if (a.teleportCooldown && a.teleportCooldown > 0) {
        a.teleportCooldown = Math.max(0, a.teleportCooldown - dt);
      }

      // Creaking / Witch HP regeneration (blocked when poisoned or burning!)
      if (a.hp > 0 && a.hp < a.maxHp && a.regenPctPerSec && a.regenPctPerSec > 0 && a.poisonTimer <= 0 && a.burnTimer <= 0) {
        a.hp = Math.min(a.maxHp, a.hp + a.maxHp * a.regenPctPerSec * dt);
      }

      if (a.poisonTimer > 0 && a.hp > 0) {
        a.poisonTimer = Math.max(0, a.poisonTimer - dt);
        a.hp = Math.max(0, a.hp - a.poisonDps * dt);
        if (Math.random() < 0.14) {
          this.spawnParticles(a.x, 300 + a.laneYOffset, '#4ADE80', 1, 0.4, -40);
        }
      }

      if (a.burnTimer > 0 && a.hp > 0) {
        a.burnTimer = Math.max(0, a.burnTimer - dt);
        a.hp = Math.max(0, a.hp - a.burnDps * dt);
        if (Math.random() < 0.18) {
          this.spawnParticles(a.x, 298 + a.laneYOffset, '#F97316', 1, 0.5, -55);
        }
      }

      // Golem Titan Lava 7★ passive: every 3s, heat wave deals 5% of its max HP to all enemies within 5m
      // and simultaneously drains 1% of its own max HP. (Golem Quỷ Lửa 6★ has no passive!)
      if (a.isAlly && a.kind === 'titan_golem' && a.star >= 7 && a.hp > 0) {
        if (Math.random() < 0.09) {
          this.spawnParticles(
            a.x + (Math.random() - 0.5) * 44,
            286 + a.laneYOffset,
            Math.random() < 0.5 ? '#F97316' : '#FEF08A',
            1,
            0.55,
            -70
          );
        }
        a.steamTickTimer = (a.steamTickTimer ?? 0) + dt;
        if (a.steamTickTimer >= 3.0) {
          a.steamTickTimer -= 3.0;
          const steamDmg = Math.max(1, Math.round(a.maxHp * 0.05));
          const drainDmg = Math.max(1, Math.round(a.maxHp * 0.01));
          const steamRange = 64; // 5m (40px) radiating outward past the 10m-tall Golem's body radius
          this.rings.push({
            x: a.x,
            y: 332 + a.laneYOffset,
            color: 'rgba(249, 115, 22, 0.9)',
            maxR: steamRange,
            age: 0,
            life: 0.52,
          });
          this.rings.push({
            x: a.x,
            y: 332 + a.laneYOffset,
            color: 'rgba(254, 240, 138, 0.85)',
            maxR: steamRange * 0.72,
            age: 0,
            life: 0.38,
          });
          this.spawnParticles(a.x, 286 + a.laneYOffset, '#F97316', 10, 0.95, -95);
          this.spawnParticles(a.x, 292 + a.laneYOffset, '#FEF08A', 6, 0.75, -80);
          for (const e of this.actors) {
            if (!e.isAlly && e.hp > 0 && Math.abs(e.x - a.x) <= steamRange) {
              this.applyDamageToActor(e, steamDmg, false, 0, '#FB923C', false, 'MAGIC');
            }
          }
          a.hp = Math.max(0, a.hp - drainDmg);
          a.flash = 0.24;
          this.spawnParticles(a.x, 268 + a.laneYOffset, '#FCA5A5', 6, 0.85, -110);
          this.popups.push({
            x: a.x,
            y: 222 + a.laneYOffset,
            text: `-${drainDmg.toLocaleString()}`,
            color: '#FCA5A5',
            scale: 0.95,
            age: 0,
            life: 0.72,
          });
        }
      }

      if (a.hp <= 0) {
        if (!a.deathHandled) {
          this.handleActorDeath(a);
        }
        a.animState = 'DYING';
        a.deathTimer += dt;
        if (a.kind === 'titan_golem' && a.star >= 7) {
          if (Math.random() < 0.25 && a.deathTimer < 1.8) {
            this.spawnParticles(a.x + (Math.random() - 0.5) * 52, 316 + a.laneYOffset, '#94A3B8', 1, 0.85, -70);
          }
          if (a.deathTimer > 2.15) {
            this.actors.splice(i, 1);
          }
        } else if (a.deathTimer > 0.35) {
          this.actors.splice(i, 1);
        }
        continue;
      }

      // Stealth reveal check for Nhện tàng hình (reveals within 1.5 tiles = 105px!)
      if (!a.isAlly && a.kind === 'invis_spider' && !a.revealed) {
        const nearestAlly = this.findNearestTarget(a);
        const distToThreat = nearestAlly
          ? Math.min(Math.abs(nearestAlly.x - a.x), Math.abs(this.allyBaseX - a.x))
          : Math.abs(this.allyBaseX - a.x);
        if (distToThreat <= 105) {
          a.revealed = true;
          this.rings.push({ x: a.x, y: 335 + a.laneYOffset, color: '#C084FC', maxR: 48, age: 0, life: 0.3 });
          this.popups.push({
            x: a.x,
            y: 265 + a.laneYOffset,
            text: 'LỘ DIỆN!',
            color: '#E879F9',
            scale: 0.9,
            age: 0,
            life: 0.6,
          });
        }
      }

      if (Math.abs(a.knockbackVx) > 2) {
        a.x = Math.max(this.allyBaseX + 18, Math.min(this.enemyBaseX - 18, a.x + a.knockbackVx * dt));
        a.knockbackVx *= Math.pow(0.03, dt);
      } else {
        a.knockbackVx = 0;
      }

      if (a.stunTimer > 0) {
        a.animState = 'IDLE';
        continue;
      }

      // Titan Golem 7★ Summon sequence: Lightning (0..0.54s) -> Earth Shatter slam (0.54..0.95s) -> Nuclear Explosion!
      if (a.isAlly && a.kind === 'titan_golem' && a.star >= 7 && a.summonTimer !== undefined) {
        a.summonTimer += dt;
        a.animState = 'IDLE';
        if (!a.summonBlastDone && a.summonTimer >= 0.62) {
          a.summonBlastDone = true;
          // Fire shockwave explosion deals 50% ATK once to all enemies and the enemy base
          const blastDmg = Math.max(1, Math.round(a.damage * 0.5));
          soundEngine.playExplosion(true);
          this.triggerShake(26);
          this.screenFlash = 0.92;
          this.pixelExplosions.push({
            x: a.x,
            y: 334 + a.laneYOffset,
            scale: 1.5,
            age: 0,
            life: 0.9,
          });
          const maxRingR = Math.min(this.worldWidth, 960);
          this.rings.push({ x: a.x, y: 335 + a.laneYOffset, color: '#FACC15', maxR: maxRingR, age: 0, life: 0.72 });
          this.rings.push({ x: a.x, y: 335 + a.laneYOffset, color: '#EA580C', maxR: maxRingR * 0.65, age: 0, life: 0.56 });
          this.spawnParticles(a.x, 305 + a.laneYOffset, '#F97316', 16, 1.7, -135);
          this.spawnParticles(a.x, 305 + a.laneYOffset, '#FEF08A', 10, 1.5, -145);
          this.spawnParticles(a.x, 305 + a.laneYOffset, '#574942', 10, 1.5, -155);
          for (const enemy of this.actors) {
            if (!enemy.isAlly && enemy.hp > 0) {
              this.applyDamageToActor(enemy, blastDmg, true, 32, '#F97316', true, 'MAGIC');
              this.spawnParticles(enemy.x, 305 + enemy.laneYOffset, '#F97316', 4, 1.0, -80);
            }
          }
          this.damageBase(true, blastDmg);
        }
        if (a.summonTimer >= 0.98) {
          a.summonTimer = undefined;
        }
        continue;
      }

      // Healer target scan (Allay prioritizes injured allies in range)
      const healTarget = a.isHealer ? this.findLowestHpAllyInRange(a) : null;
      const target = this.findNearestTarget(a);
      const baseX = a.isAlly ? this.enemyBaseX : this.allyBaseX;
      const distBase = Math.abs(baseX - a.x);
      const distTarget = target ? Math.abs(target.x - a.x) : Infinity;

      const inTarget = target && distTarget <= a.range;
      const inBase = distBase <= a.range + 35;

      const slowMult = a.slowTimer > 0 ? Math.max(0.5, 1 - (a.slowPct || 0.3)) : 1.0;
      const oceanSurgeMult = !a.isAlly && a.kind === 'drowned' && this.stage.biome === 'OCEAN' ? 1.2 : 1.0;

      if (healTarget || inTarget || inBase) {
        const haste = a.buffTimer > 0 ? 1.45 : 1.0;
        const weakenMult = a.weakenTimer > 0 ? 0.8 : 1.0;
        a.attackElapsed += dt * haste * slowMult * weakenMult;
        const prog = Math.min(1, a.attackElapsed / a.attackRate);
        const isTitan7 = a.kind === 'titan_golem' && a.star >= 7;
        const isFireDemon6 = a.kind === 'titan_golem' && a.star === 6;
        const isRuaLucSiAnim = a.kind === 'rua_luc_si';
        const isRuaCannonAnim = a.kind === 'rua_thu_thanh' || a.kind === 'rua_sieu_phao_thu';
        a.animState = isTitan7
          ? prog < 0.085
            ? 'WINDUP'
            : prog < 0.225
              ? 'STRIKE'
              : 'IDLE'
          : isFireDemon6
            ? prog < 0.11
              ? 'WINDUP'
              : prog < 0.36
                ? 'STRIKE'
                : 'IDLE'
            : isRuaLucSiAnim
              ? prog < 0.09
                ? 'WINDUP'
                : prog < 0.37
                  ? 'STRIKE'
                  : 'IDLE'
              : isRuaCannonAnim
                ? prog < 0.72
                  ? 'WINDUP'
                  : prog < 0.88
                    ? 'STRIKE'
                    : 'IDLE'
                : prog < 0.42
                  ? 'WINDUP'
                  : 'STRIKE';

        const fireThreshold = isTitan7
          ? 0.115
          : isFireDemon6
            ? 0.135
            : isRuaLucSiAnim
              ? 0.19
              : isRuaCannonAnim
                ? 0.74
                : 0.46;
        if (!a.attackFired && prog >= fireThreshold) {
          a.attackFired = true;
          a.attackCount += 1;
          this.executeAttack(a, healTarget ? healTarget : inTarget ? target : null, !healTarget && !inTarget && inBase);
        }

        if (a.attackElapsed >= a.attackRate) {
          a.attackElapsed = 0;
          a.attackFired = false;
        }
      } else {
        a.attackElapsed = 0;
        a.attackFired = false;
        a.animState = 'WALK';
        a.x += (a.isAlly ? 1 : -1) * a.speed * slowMult * oceanSurgeMult * dt;
      }
    }

    this.updateProjectiles(dt);
    this.updateVfxOnly(dt);

    if (this.enemyBaseHp <= 0) {
      this.finishMatch(true);
    } else if (this.allyBaseHp <= 0) {
      this.finishMatch(false);
    }

    this.hudTimer += dt;
    if (this.hudTimer >= 0.08) {
      this.hudTimer = 0;
      this.syncHud();
    }
  }

  private findLowestHpAllyInRange(actor: Actor2D): Actor2D | null {
    let best: Actor2D | null = null;
    let lowestPct = 0.99;
    for (const o of this.actors) {
      if (!o.isAlly || o.hp <= 0 || o.id === actor.id) continue;
      const d = Math.abs(o.x - actor.x);
      const pct = o.hp / o.maxHp;
      if (d <= actor.range && pct < lowestPct) {
        lowestPct = pct;
        best = o;
      }
    }
    return best;
  }

  private findNearestTarget(actor: Actor2D): Actor2D | null {
    let best: Actor2D | null = null;
    let bestD = Infinity;
    for (const o of this.actors) {
      if (o.isAlly === actor.isAlly || o.hp <= 0) continue;
      // Stealthed invis_spider cannot be locked onto at long range until revealed!
      if (o.kind === 'invis_spider' && !o.revealed) continue;
      const d = Math.abs(o.x - actor.x);
      if (d < bestD) {
        bestD = d;
        best = o;
      }
    }
    return best;
  }

  private executeAttack(actor: Actor2D, target: Actor2D | null, hittingBase: boolean) {
    const dir: 1 | -1 = actor.isAlly ? 1 : -1;
    const baseY = 335 + actor.laneYOffset;

    if (actor.isExploder) {
      const charged = actor.kind === 'charged_creeper';
      const ringCol = charged ? '#38BDF8' : '#4ADE80';
      soundEngine.playExplosion(true);
      this.triggerShake(charged ? 18 : 12);
      this.rings.push({ x: actor.x, y: baseY, color: ringCol, maxR: actor.aoeRadius || 120, age: 0, life: 0.45 });
      this.spawnParticles(actor.x, baseY - 25, ringCol, charged ? 24 : 18, 1.4);
      for (const o of this.actors) {
        if (o.isAlly === actor.isAlly || o.hp <= 0) continue;
        if (Math.abs(o.x - actor.x) <= actor.aoeRadius) {
          if (charged) o.stunTimer = Math.max(o.stunTimer, 1.5);
          this.applyDamageToActor(o, actor.damage, true, actor.knockback, ringCol, true, 'MAGIC');
        }
      }
      if (hittingBase) this.damageBase(actor.isAlly, actor.damage);
      actor.hp = 0;
      return;
    }

    // Guardian / Elder Guardian Laser Beam!
    if (actor.projectileKind === 'laser') {
      const tx = target ? target.x : actor.isAlly ? this.enemyBaseX : this.allyBaseX;
      const ty = target ? 305 + target.laneYOffset : 270;
      const eyeY = baseY - 46 * actor.actorScale;
      const beamCol = actor.kind === 'elder_guardian' ? '#C084FC' : '#F97316';
      soundEngine.playLightning();
      this.lasers.push({ x1: actor.x, y1: eyeY, x2: tx, y2: ty, color: beamCol, age: 0, life: 0.25 });
      this.rings.push({ x: tx, y: 335, color: beamCol, maxR: actor.aoeRadius || 75, age: 0, life: 0.3 });

      // Guardian / Elder Guardian ramping lock-on beam (+10% dmg per lock pulse!)
      const rampMult = 1 + Math.min(1.0, actor.attackCount * 0.1);
      const beamDmg = Math.round(actor.damage * rampMult);
      if (target) {
        this.applyDamageToActor(target, beamDmg, false, actor.knockback, beamCol, false, 'MAGIC');
      } else if (hittingBase) {
        this.damageBase(actor.isAlly, beamDmg);
      }

      // Elder Guardian Tsunami pushback every 3rd beam!
      if (actor.kind === 'elder_guardian' && actor.attackCount % 3 === 0) {
        this.triggerShake(13);
        this.rings.push({ x: actor.x - 160, y: 335, color: '#2DD4BF', maxR: 260, age: 0, life: 0.55 });
        this.spawnParticles(actor.x - 120, 310, '#67E8F9', 20, 1.3, -120);
        this.popups.push({ x: actor.x, y: 215, text: 'SÓNG THẦN!', color: '#2DD4BF', scale: 1.25, age: 0, life: 0.9 });
        for (const ally of this.actors) {
          if (!ally.isAlly || ally.hp <= 0) continue;
          ally.knockbackVx = -240;
          this.applyDamageToActor(ally, Math.round(actor.damage * 0.45), false, 85, '#2DD4BF', false, 'MAGIC');
        }
      }
      return;
    }

    // Evoker summons a Vex every 2nd spell cast!
    if (!actor.isAlly && actor.kind === 'evoker' && actor.attackCount % 2 === 0) {
      this.spawnEnemy('vex', actor.x - 28);
      this.popups.push({ x: actor.x, y: 230, text: 'TRIỆU HỒI VEX!', color: '#38BDF8', scale: 1.0, age: 0, life: 0.85 });
    }

    // Kanh 7★ Angel passive: heal all living allies by 5% max HP on every attack!
    if (actor.healAlliesPctOnAttack && actor.healAlliesPctOnAttack > 0) {
      let healedAny = false;
      for (const o of this.actors) {
        if (o.isAlly !== actor.isAlly || o.hp <= 0) continue;
        const healAmt = Math.max(1, Math.round(o.maxHp * actor.healAlliesPctOnAttack));
        if (o.hp < o.maxHp) {
          const actual = Math.min(o.maxHp - o.hp, healAmt);
          o.hp += actual;
          healedAny = true;
          this.spawnParticles(o.x, 300 + o.laneYOffset, '#4ADE80', 6, 0.9, -70);
          this.popups.push({
            x: o.x,
            y: 252 + o.laneYOffset,
            text: `+${actual}`,
            color: '#4ADE80',
            scale: 0.92,
            age: 0,
            life: 0.65,
          });
        } else {
          this.spawnParticles(o.x, 300 + o.laneYOffset, '#FEF08A', 2, 0.65, -45);
        }
      }
      this.rings.push({
        x: actor.x,
        y: baseY,
        color: healedAny ? '#4ADE80' : '#FEF08A',
        maxR: 120,
        age: 0,
        life: 0.42,
      });
      if (healedAny) {
        soundEngine.playHeal();
      }
    }

    if (
      actor.isRanged &&
      actor.kind !== 'rua_thu_thanh' &&
      actor.kind !== 'rua_sieu_phao_thu'
    ) {
      const tx = target ? target.x : actor.isAlly ? this.enemyBaseX : this.allyBaseX;
      const kind: Projectile2D['kind'] = actor.projectileKind ?? 'arrow';

      if (
        kind === 'arrow' ||
        kind === 'poison_arrow' ||
        kind === 'frost_arrow' ||
        kind === 'tidal_arrow' ||
        kind === 'crossbow' ||
        kind === 'crossbow_bolt'
      ) {
        soundEngine.playBow();
      } else if (kind === 'angel_wave') {
        soundEngine.playHeal();
      } else if (kind === 'minigun_bullet' || kind === 'bullet_cute') {
        soundEngine.playSlash(false);
      } else {
        soundEngine.playSlash(kind === 'shuriken' || kind === 'golden_axe');
      }

      const startX =
        actor.x +
        dir *
          (kind === 'dragon_fire'
            ? 68
            : kind === 'angel_wave'
              ? 46
              : kind === 'minigun_bullet'
                ? 42
                : kind === 'bullet_cute'
                  ? 30
                  : 20);
      const startY =
        kind === 'dragon_fire'
          ? baseY - 76
          : kind === 'angel_wave'
            ? baseY - 58
            : kind === 'minigun_bullet'
              ? baseY - 36
              : kind === 'air_kiss'
                ? baseY - 46
                : actor.isFlying
                  ? baseY - 38
                  : baseY - 28;
      const dx = tx - startX;
      const spd =
        kind === 'dragon_fire'
          ? 520
          : kind === 'angel_wave'
            ? 660
            : kind === 'minigun_bullet'
              ? 940
              : kind === 'bullet_cute'
                ? 820
                : kind === 'shuriken' || kind === 'crossbow_bolt'
                  ? 760
                  : kind === 'air_kiss'
                    ? 540
                    : kind === 'golden_axe'
                      ? 610
                      : kind === 'stick'
                        ? 580
                        : kind === 'potion' || kind === 'ice_block'
                          ? 460
                          : kind === 'trident'
                            ? 640
                            : 590;
      const t = Math.max(0.14, Math.abs(dx) / spd);
      const isFlatShot =
        kind === 'bullet_cute' ||
        kind === 'shuriken' ||
        kind === 'crossbow_bolt' ||
        kind === 'air_kiss' ||
        kind === 'minigun_bullet' ||
        kind === 'angel_wave';
      const vy =
        kind === 'dragon_fire'
          ? (318 - startY) / t
          : kind === 'potion' || kind === 'ice_block'
            ? -155
            : kind === 'golden_axe'
              ? -0.5 * 220 * t
              : isFlatShot
                ? (308 - startY) / t * 0.45
                : -0.5 * 520 * t;

      if (kind === 'dragon_fire') {
        soundEngine.playExplosion(false);
        this.triggerShake(8);
        this.spawnParticles(startX, startY, '#F97316', 14, 1.4, -40);
        this.spawnParticles(startX, startY, '#FEF08A', 8, 1.1, -60);
        this.rings.push({
          x: startX,
          y: startY,
          color: '#FACC15',
          maxR: 46,
          age: 0,
          life: 0.28,
        });
        this.popups.push({
          x: actor.x + 12,
          y: baseY - 155,
          text: 'RỒNG PHUN LỬA!',
          color: '#FDE047',
          scale: 1.32,
          age: 0,
          life: 0.85,
        });
      } else if (kind === 'angel_wave') {
        this.triggerShake(7);
        this.spawnParticles(startX, startY, '#FEF08A', 14, 1.3, -60);
        this.spawnParticles(startX, startY, '#4ADE80', 10, 1.2, -55);
        this.spawnParticles(startX, startY, '#F472B6', 8, 1.1, -50);
        this.rings.push({
          x: startX,
          y: startY,
          color: '#FEF08A',
          maxR: 62,
          age: 0,
          life: 0.34,
        });
        this.popups.push({
          x: actor.x + 10,
          y: baseY - 148,
          text: 'THIÊN THẦN +5% HP!',
          color: '#4ADE80',
          scale: 1.18,
          age: 0,
          life: 0.85,
        });
      } else if (kind === 'bullet_cute') {
        this.spawnParticles(startX, startY, '#F472B6', 4, 0.75, -20);
        this.spawnParticles(startX, startY, '#A3E635', 3, 0.7, -15);
      } else if (kind === 'minigun_bullet') {
        this.spawnParticles(startX, startY, '#FACC15', 7, 1.0, -30);
        this.spawnParticles(startX, startY, '#F97316', 5, 0.9, -20);
      } else if (kind === 'air_kiss') {
        this.spawnParticles(startX, startY, '#F472B6', 6, 0.9, -40);
      }

      const pierce = actor.pierceTargets ?? 1;
      const enemyPoison =
        !actor.isAlly && actor.poisonPctPerSec && target
          ? Math.max(4, Math.round(target.maxHp * actor.poisonPctPerSec))
          : 0;

      this.projectiles.push({
        isAlly: actor.isAlly,
        kind,
        x: startX,
        y: startY,
        vx: dx / t,
        vy,
        damage: Math.round(actor.damage),
        aoeRadius: actor.aoeRadius,
        knockback: actor.knockback,
        critChance: actor.critChance,
        slowDuration: actor.specialEffect === 'FREEZE' ? 2.4 : 0,
        slowPct: actor.slowOnHitPct ?? 0.3,
        poisonDps: enemyPoison,
        pierceLeft: pierce,
        hitIds: new Set(),
        age: 0,
      });
      return;
    }

    const isCrit = Math.random() < actor.critChance;
    const buffMult = actor.buffTimer > 0 ? 1.2 : 1;
    const dmg = Math.round(actor.damage * buffMult * (isCrit ? 1.55 : 1));
    const isHeavy =
      actor.kind === 'ravager' ||
      actor.kind === 'slime_giant' ||
      actor.kind === 'creaking' ||
      actor.kind === 'titan_golem' ||
      actor.kind === 'golem_lut' ||
      actor.kind === 'golem_lanh_lan' ||
      actor.kind === 'golem_mecha' ||
      actor.kind === 'rua_luc_si' ||
      (actor.isAlly && actor.kind === 'bom' && actor.star >= 5);
    const isBom = actor.isAlly && actor.kind === 'bom';
    const isGolemLut = actor.isAlly && actor.kind === 'golem_lut';
    const isGolemLanhLan = actor.isAlly && actor.kind === 'golem_lanh_lan';
    const isGolemMecha = actor.isAlly && actor.kind === 'golem_mecha';
    const isRua = actor.isAlly && actor.kind === 'rua';
    const isRuaSat = actor.isAlly && actor.kind === 'rua_sat';
    const isRuaLon = actor.isAlly && actor.kind === 'rua_lon';
    const isRuaVang = actor.isAlly && actor.kind === 'rua_vang';
    const isRuaLucSi = actor.isAlly && actor.kind === 'rua_luc_si';
    const isRuaThuThanh = actor.isAlly && actor.kind === 'rua_thu_thanh';
    const isRuaSieuPhao = actor.isAlly && actor.kind === 'rua_sieu_phao_thu';
    const isTitan = actor.isAlly && actor.kind === 'titan_golem' && actor.star >= 7;
    const isFireDemon = actor.isAlly && actor.kind === 'titan_golem' && actor.star === 6;

    // Star-scaled flashy palette for Bom (1★, 2★ Pickaxe, 5★ Fire Fist, 6★ Ravager) & Titan Golem
    const slashCol = isTitan
      ? '#DC2626'
      : isBom
        ? actor.star === 6
          ? '#E879F9'
          : actor.star === 5
            ? '#F97316'
            : actor.star === 2
              ? '#22D3EE'
              : '#FEF08A'
        : actor.kind === 'enderman' || actor.kind === 'enderman_block'
          ? '#E879F9'
          : actor.isAlly
            ? '#38BDF8'
            : '#FB7185';

    const slashSecondary = isBom
      ? actor.star === 6
        ? '#FACC15'
        : actor.star === 5
          ? '#FEF08A'
          : actor.star === 2
            ? '#E0F2FE'
            : undefined
      : undefined;

    // Ravager enemy or Bom 6★ Ravager charges forward on strike!
    if (!actor.isAlly && actor.kind === 'ravager') {
      actor.x = Math.max(this.allyBaseX + 36, actor.x - 26);
    }
    if (isBom && actor.star === 6) {
      actor.x = Math.min(this.enemyBaseX - 42, actor.x + 28);
      this.triggerShake(12);
      soundEngine.playExplosion(false);
      this.rings.push({ x: actor.x + 42, y: baseY, color: '#E879F9', maxR: 112, age: 0, life: 0.42 });
      this.rings.push({ x: actor.x + 42, y: baseY, color: '#FACC15', maxR: 78, age: 0, life: 0.34 });
      this.spawnParticles(actor.x + 42, baseY - 36, '#E879F9', 22, 1.5, -80);
      this.spawnParticles(actor.x + 42, baseY - 30, '#FACC15', 14, 1.2, -100);
      this.slashes.push({
        x: actor.x + 44,
        y: baseY - 40,
        dir,
        color: '#E879F9',
        secondaryColor: '#FACC15',
        lineWidth: 22,
        doubleArc: true,
        radius: 86,
        age: 0,
        life: 0.32,
      });
      this.popups.push({
        x: actor.x + 12,
        y: baseY - 122,
        text: 'HÚC THẲNG!',
        color: '#F0ABFC',
        scale: 1.22,
        age: 0,
        life: 0.72,
      });
    } else if (isBom && actor.star === 5) {
      // Bom 5★ Enraged Fire Fist lunge & blazing splash shockwave!
      actor.x = Math.min(this.enemyBaseX - 38, actor.x + 20);
      this.triggerShake(9);
      soundEngine.playExplosion(false);
      this.rings.push({ x: actor.x + 36, y: baseY, color: '#F97316', maxR: actor.aoeRadius || 86, age: 0, life: 0.38 });
      this.rings.push({ x: actor.x + 36, y: baseY, color: '#FEF08A', maxR: (actor.aoeRadius || 86) * 0.65, age: 0, life: 0.28 });
      this.spawnParticles(actor.x + 38, baseY - 34, '#EA580C', 18, 1.4, -90);
      this.spawnParticles(actor.x + 38, baseY - 30, '#FEF08A', 12, 1.2, -110);
      this.slashes.push({
        x: actor.x + 38,
        y: baseY - 34,
        dir,
        color: '#F97316',
        secondaryColor: '#FEF08A',
        lineWidth: 20,
        doubleArc: true,
        radius: 74,
        age: 0,
        life: 0.3,
      });
      this.popups.push({
        x: actor.x + 10,
        y: baseY - 108,
        text: 'HỎA QUYỀN!',
        color: '#FDBA74',
        scale: 1.15,
        age: 0,
        life: 0.68,
      });
    } else if (isTitan) {
      soundEngine.playExplosion(false);
      this.triggerShake(13);
      const impactX = target ? target.x : actor.x + dir * 35;
      this.rings.push({ x: impactX, y: baseY, color: '#F97316', maxR: Math.max(actor.aoeRadius || 40, 56), age: 0, life: 0.42 });
      this.rings.push({ x: impactX, y: baseY, color: '#FEF08A', maxR: actor.aoeRadius || 40, age: 0, life: 0.32 });
      this.spawnParticles(impactX, baseY - 36, '#FEF08A', 14, 1.35, -90);
      this.spawnParticles(impactX, baseY - 32, '#EA580C', 14, 1.3, -80);
      this.spawnParticles(impactX, baseY - 12, '#A8A29E', 8, 1.0, -45);
      this.slashes.push({
        x: actor.x + dir * 42,
        y: baseY - 46,
        dir,
        color: '#EA580C',
        secondaryColor: '#FEF08A',
        lineWidth: 24,
        doubleArc: true,
        radius: 82,
        age: 0,
        life: 0.36,
      });
    } else if (isFireDemon) {
      // Golem Quỷ Lửa 6★: Thổi lửa rực cháy 100% công sang phe địch phạm vi 15m (120px phía trước!)
      soundEngine.playExplosion(false);
      this.triggerShake(9);
      this.rings.push({ x: actor.x + dir * 116, y: baseY - 10, color: '#DC2626', maxR: 92, age: 0, life: 0.42 });
      this.rings.push({ x: actor.x + dir * 74, y: baseY - 12, color: '#F97316', maxR: 120, age: 0, life: 0.4 });
      this.rings.push({ x: actor.x + dir * 60, y: baseY - 14, color: '#FEF08A', maxR: 84, age: 0, life: 0.28 });
      for (let f = 0; f < 22; f++) {
        const fx = actor.x + dir * (22 + Math.random() * 102);
        const fy = baseY - 44 + (Math.random() - 0.5) * 34;
        const col = f % 3 === 0 ? '#FEF08A' : f % 3 === 1 ? '#F97316' : '#DC2626';
        this.spawnParticles(fx, fy, col, 1, 0.72, -65);
      }
      this.slashes.push({
        x: actor.x + dir * 72,
        y: baseY - 40,
        dir,
        color: '#EA580C',
        secondaryColor: '#FEF08A',
        lineWidth: 24,
        doubleArc: true,
        radius: 78,
        age: 0,
        life: 0.32,
      });
    } else if (isGolemLut) {
      // Golem Lứt: Đập tay sắt nứt xuống đất gây sát thương phạm vi 3m (24px)
      soundEngine.playExplosion(false);
      this.triggerShake(7);
      const impactX = target ? target.x : actor.x + dir * 28;
      const slamR = Math.max(actor.aoeRadius || 24, 38);
      this.rings.push({ x: impactX, y: baseY, color: '#CBD5E1', maxR: slamR, age: 0, life: 0.34 });
      this.rings.push({ x: impactX, y: baseY, color: '#64748B', maxR: slamR * 0.65, age: 0, life: 0.24 });
      this.spawnParticles(impactX, baseY - 10, '#94A3B8', 12, 1.05, -70);
      this.spawnParticles(impactX, baseY - 8, '#CBD5E1', 6, 0.85, -85);
      this.slashes.push({
        x: actor.x + dir * 28,
        y: baseY - 26,
        dir,
        color: '#E2E8F0',
        secondaryColor: '#64748B',
        lineWidth: 16,
        doubleArc: false,
        radius: 52,
        age: 0,
        life: 0.26,
      });
    } else if (isGolemLanhLan) {
      // Golem Lành lặn: Đập song quyền sắt sáng bóng gây sát thương phạm vi 3m (24px)
      soundEngine.playExplosion(false);
      this.triggerShake(8);
      const impactX = target ? target.x : actor.x + dir * 28;
      const slamR = Math.max(actor.aoeRadius || 24, 40);
      this.rings.push({ x: impactX, y: baseY, color: '#F8FAFC', maxR: slamR, age: 0, life: 0.34 });
      this.rings.push({ x: impactX, y: baseY, color: '#93C5FD', maxR: slamR * 0.68, age: 0, life: 0.25 });
      this.spawnParticles(impactX, baseY - 12, '#FFFFFF', 10, 1.1, -80);
      this.spawnParticles(impactX, baseY - 10, '#CBD5E1', 8, 0.95, -65);
      this.slashes.push({
        x: actor.x + dir * 28,
        y: baseY - 28,
        dir,
        color: '#FFFFFF',
        secondaryColor: '#93C5FD',
        lineWidth: 18,
        doubleArc: true,
        radius: 56,
        age: 0,
        life: 0.26,
      });
    } else if (isGolemMecha) {
      // Golem Mecha 5★: Cú giậm thủy lực xung kích cyan-vàng phạm vi 4m (32px)
      soundEngine.playExplosion(false);
      this.triggerShake(10);
      const impactX = target ? target.x : actor.x + dir * 32;
      const slamR = Math.max(actor.aoeRadius || 32, 52);
      this.rings.push({ x: impactX, y: baseY, color: '#38BDF8', maxR: slamR, age: 0, life: 0.38 });
      this.rings.push({ x: impactX, y: baseY, color: '#FACC15', maxR: slamR * 0.65, age: 0, life: 0.26 });
      this.spawnParticles(impactX, baseY - 14, '#7DD3FC', 14, 1.25, -90);
      this.spawnParticles(impactX, baseY - 12, '#FACC15', 8, 1.05, -75);
      this.slashes.push({
        x: actor.x + dir * 34,
        y: baseY - 34,
        dir,
        color: '#38BDF8',
        secondaryColor: '#FEF08A',
        lineWidth: 20,
        doubleArc: true,
        radius: 66,
        age: 0,
        life: 0.3,
      });
    } else if (isRua) {
      // Rùa 1★: Cắn đơn mục tiêu 100% công
      soundEngine.playSlash(isCrit);
      const impactX = target ? target.x : actor.x + dir * 20;
      this.rings.push({ x: impactX, y: baseY - 12, color: '#4ADE80', maxR: 26, age: 0, life: 0.22 });
      this.spawnParticles(impactX, baseY - 14, '#86EFAC', 6, 0.72, -52);
      this.spawnParticles(impactX, baseY - 14, '#FEF9C3', 3, 0.55, -45);
      this.slashes.push({
        x: actor.x + dir * 18,
        y: baseY - 13,
        dir,
        color: '#4ADE80',
        secondaryColor: '#FEF9C3',
        lineWidth: 8,
        doubleArc: false,
        radius: 22,
        age: 0,
        life: 0.18,
      });
    } else if (isRuaSat) {
      // Rùa Sắt 2★: Cắn thép xanh đơn mục tiêu 100% công
      soundEngine.playSlash(isCrit);
      const impactX = target ? target.x : actor.x + dir * 24;
      this.rings.push({ x: impactX, y: baseY - 14, color: '#38BDF8', maxR: 30, age: 0, life: 0.24 });
      this.spawnParticles(impactX, baseY - 16, '#38BDF8', 8, 0.85, -60);
      this.spawnParticles(impactX, baseY - 18, '#E0F2FE', 5, 0.72, -70);
      this.slashes.push({
        x: actor.x + dir * 20,
        y: baseY - 15,
        dir,
        color: '#0EA5E9',
        secondaryColor: '#E0F2FE',
        lineWidth: 10,
        doubleArc: true,
        radius: 26,
        age: 0,
        life: 0.2,
      });
    } else if (isRuaLon) {
      // Rùa lớn 3★: Cắn hạng nặng đơn mục tiêu 100% công
      soundEngine.playSlash(isCrit);
      this.triggerShake(4.2);
      const impactX = target ? target.x : actor.x + dir * 28;
      this.rings.push({ x: impactX, y: baseY - 18, color: '#10B981', maxR: 42, age: 0, life: 0.28 });
      this.rings.push({ x: impactX, y: baseY - 16, color: '#FBBF24', maxR: 30, age: 0, life: 0.22 });
      this.spawnParticles(impactX, baseY - 20, '#34D399', 10, 0.95, -68);
      this.spawnParticles(impactX, baseY - 22, '#FDE68A', 6, 0.8, -62);
      this.slashes.push({
        x: actor.x + dir * 24,
        y: baseY - 19,
        dir,
        color: '#10B981',
        secondaryColor: '#FCD34D',
        lineWidth: 13,
        doubleArc: true,
        radius: 34,
        age: 0,
        life: 0.24,
      });
    } else if (isRuaVang) {
      // Rùa Vàng 4★: Cắn ánh kim đơn mục tiêu 100% công
      soundEngine.playSlash(isCrit);
      this.triggerShake(5);
      const impactX = target ? target.x : actor.x + dir * 32;
      this.rings.push({ x: impactX, y: baseY - 20, color: '#FACC15', maxR: 48, age: 0, life: 0.3 });
      this.rings.push({ x: impactX, y: baseY - 20, color: '#FEF9C3', maxR: 32, age: 0, life: 0.22 });
      this.spawnParticles(impactX, baseY - 22, '#FACC15', 12, 1.05, -75);
      this.spawnParticles(impactX, baseY - 24, '#FFFFFF', 6, 0.85, -70);
      this.slashes.push({
        x: actor.x + dir * 28,
        y: baseY - 21,
        dir,
        color: '#EAB308',
        secondaryColor: '#FEF9C3',
        lineWidth: 15,
        doubleArc: true,
        radius: 38,
        age: 0,
        life: 0.25,
      });
    } else if (isRuaLucSi) {
      // Rùa Lực Sĩ 5★: Nhảy dậm vào đội hình địch (phạm vi 5m = 40px) rồi nảy về!
      soundEngine.playExplosion(false);
      this.triggerShake(7.5);
      const slamX = target ? target.x : actor.x + dir * 54;
      this.rings.push({ x: slamX, y: baseY, color: '#EF4444', maxR: actor.aoeRadius || 40, age: 0, life: 0.36 });
      this.rings.push({ x: slamX, y: baseY - 4, color: '#FACC15', maxR: (actor.aoeRadius || 40) * 0.78, age: 0, life: 0.26 });
      this.spawnParticles(slamX, baseY - 8, '#DC2626', 12, 1.15, -80);
      this.spawnParticles(slamX, baseY - 6, '#FDE047', 10, 1.0, -70);
      this.spawnParticles(slamX, baseY - 4, '#E2E8F0', 8, 0.85, -45);
    } else if (isRuaThuThanh) {
      // Rùa Thủ thành 6★: Pháo cối dung nham trên lưng bắn đạn pháo cầu vồng gây sát thương phạm vi 30m (240px)!
      soundEngine.playExplosion(false);
      this.triggerShake(5.5);
      const scale = actor.actorScale || 1.08;
      const mx = actor.x + dir * Math.round(31 * scale);
      const my = baseY - Math.round(99 * scale);
      let tx = target ? target.x : this.enemyBaseX - 18;
      if (!target && !hittingBase) {
        let bestDist = Infinity;
        for (const o of this.actors) {
          if (o.isAlly === actor.isAlly || o.hp <= 0) continue;
          const d = (o.x - actor.x) * dir;
          if (d >= -16 && d <= actor.range + 40 && d < bestDist) {
            bestDist = d;
            tx = o.x;
          }
        }
      }
      const g = 860;
      const flightT = Math.max(0.55, Math.min(0.95, 0.42 + Math.abs(tx - mx) / 680));
      const vx = (tx - mx) / flightT;
      const vy = (326 - my - 0.5 * g * flightT * flightT) / flightT;
      this.projectiles.push({
        isAlly: actor.isAlly,
        kind: 'mortar_shell',
        x: mx,
        y: my,
        vx,
        vy,
        damage: Math.round(actor.damage * buffMult),
        aoeRadius: actor.aoeRadius || 240,
        knockback: actor.knockback,
        critChance: actor.critChance,
        targetX: tx,
        age: 0,
      });
      this.rings.push({ x: mx, y: my, color: '#FB923C', maxR: 42, age: 0, life: 0.28 });
      this.spawnParticles(mx, my, '#F97316', 12, 1.15, -60);
      this.spawnParticles(mx, my, '#E7E5E4', 8, 0.9, -85);
      this.popups.push({
        x: actor.x + dir * 8,
        y: baseY - 118,
        text: 'ĐẠN PHÁO!',
        color: '#FDBA74',
        scale: 1.08,
        age: 0,
        life: 0.78,
      });
      return;
    } else if (isRuaSieuPhao) {
      // Rùa Siêu Pháo Thủ 7★: Siêu pháo railgun góc cạnh phía trước bắn tia laser xuyên phá toàn bộ địch & nhà chính địch!
      soundEngine.playExplosion(true);
      this.triggerShake(14);
      this.screenFlash = Math.max(this.screenFlash, 0.28);
      const scale = actor.actorScale || 1.15;
      const muzzleX = actor.x + dir * Math.round(80 * scale);
      const beamY = baseY - Math.round(76 * scale);
      const endX = Math.max(this.enemyBaseX + 24, muzzleX + 120);
      const colMain = '#22D3EE';
      const colBright = '#E0F2FE';
      this.laserBeams.push({
        x1: muzzleX,
        x2: endX,
        y: beamY,
        theme: 'cyber',
        age: 0,
        life: 0.95,
      });
      this.rings.push({ x: muzzleX, y: beamY, color: colBright, maxR: 72, age: 0, life: 0.38 });
      this.spawnParticles(muzzleX, beamY, colMain, 20, 1.4, -45);
      this.spawnParticles(this.enemyBaseX - 10, beamY, colBright, 24, 1.55, -75);
      this.rings.push({ x: this.enemyBaseX - 8, y: beamY + 12, color: colMain, maxR: 90, age: 0, life: 0.42 });
      this.popups.push({
        x: actor.x + dir * 20,
        y: baseY - 132,
        text: 'SIÊU PHÁO XUYÊN!',
        color: colBright,
        scale: 1.24,
        age: 0,
        life: 0.88,
      });
      for (const o of this.actors) {
        if (o.isAlly === actor.isAlly || o.hp <= 0) continue;
        const delta = (o.x - actor.x) * dir;
        if (delta >= -45) {
          this.applyDamageToActor(o, dmg, isCrit, actor.knockback, colMain, false, 'MAGIC', false, false);
          const ey = 305 + o.laneYOffset;
          this.rings.push({ x: o.x, y: ey, color: colBright, maxR: 48, age: 0, life: 0.28 });
          this.spawnParticles(o.x, ey, colMain, 8, 1.15, -55);
        }
      }
      this.damageBase(actor.isAlly, dmg);
      return;
    } else if (isHeavy) {
      soundEngine.playExplosion(false);
      this.triggerShake(6);
      this.rings.push({
        x: actor.x + dir * 32,
        y: baseY,
        color: slashCol,
        maxR: actor.aoeRadius || 78,
        age: 0,
        life: 0.35,
      });
    } else {
      soundEngine.playSlash(isCrit);
      const bomRadius = isBom && actor.star === 2 ? 48 : 38;
      const bomLineW = isBom && actor.star === 2 ? 12 : 10;
      this.slashes.push({
        x: actor.x + dir * 24,
        y: baseY - 30,
        dir,
        color: slashCol,
        secondaryColor: slashSecondary,
        lineWidth: bomLineW,
        doubleArc: isBom && actor.star === 2,
        radius: bomRadius,
        age: 0,
        life: 0.24,
      });
      if (isBom && actor.star === 2) {
        this.spawnParticles(actor.x + dir * 28, baseY - 30, '#22D3EE', 7, 1.0, -55);
      }
    }

    const doStun = !actor.isAlly && actor.kind === 'creaking';

    const isMeleeSingle = actor.aoeRadius <= 0 && !actor.isRanged;

    const applyOnHitSpecials = (victim: Actor2D) => {
      if (actor.specialEffect === 'FREEZE') {
        if (!victim.immuneSlow) {
          victim.slowTimer = Math.max(victim.slowTimer, actor.kind === 'frostbite' ? 2.5 : 1.8);
          victim.slowPct = actor.slowOnHitPct ?? 0.3;
        }
      }
      if (!actor.isAlly && actor.poisonPctPerSec) {
        victim.poisonTimer = 3.0;
        victim.poisonDps = Math.max(victim.poisonDps, Math.max(3, Math.round(victim.maxHp * actor.poisonPctPerSec)));
      }
      if (!actor.isAlly && actor.burnPctPerSec) {
        victim.burnTimer = 3.0;
        victim.burnDps = Math.max(victim.burnDps, Math.max(4, Math.round(victim.maxHp * actor.burnPctPerSec)));
      }
      if (!actor.isAlly && actor.weakenAtkSpeedPct) {
        victim.weakenTimer = Math.max(victim.weakenTimer, 2.0);
      }
      if (!actor.isAlly && actor.drainEnergyOnHit) {
        this.mineral = Math.max(0, this.mineral - actor.drainEnergyOnHit);
        this.popups.push({ x: victim.x, y: 245 + victim.laneYOffset, text: `-${actor.drainEnergyOnHit}⚡`, color: '#F59E0B', scale: 0.8, age: 0, life: 0.55 });
      }
      if (doStun) {
        victim.stunTimer = Math.max(victim.stunTimer, actor.kind === 'creaking' ? 0.5 : 0.8);
      }
    };

    if (isFireDemon) {
      // Exact forward 15m (120px) flame breath hitting every living enemy in front + enemy base!
      const breathLen = actor.aoeRadius || 120;
      for (const o of this.actors) {
        if (o.isAlly === actor.isAlly || o.hp <= 0) continue;
        const delta = (o.x - actor.x) * dir;
        if (delta >= -16 && delta <= breathLen) {
          applyOnHitSpecials(o);
          this.applyDamageToActor(o, dmg, isCrit, actor.knockback, '#F97316', false, 'MAGIC', false, false);
        }
      }
      const distToEnemyBase = Math.abs(this.enemyBaseX - actor.x);
      if (hittingBase || distToEnemyBase <= breathLen + 35) {
        this.damageBase(actor.isAlly, dmg);
      }
    } else if (actor.aoeRadius > 0) {
      const ix = target ? target.x : actor.x + dir * 35;
      for (const o of this.actors) {
        if (o.isAlly === actor.isAlly || o.hp <= 0) continue;
        if (Math.abs(o.x - ix) <= actor.aoeRadius) {
          applyOnHitSpecials(o);
          this.applyDamageToActor(o, dmg, isCrit, actor.knockback, slashCol, false, 'PHYSICAL', false, false);
          // Golem Titan Lava 7★ basic attack: 45% chance to knock enemy back 10m (80px)
          if (isTitan && o.hp > 0 && Math.random() < 0.45) {
            o.knockbackVx = dir * (o.isBoss ? 165 : 281); // ∫ 281 * 0.03^t dt ≈ 80px = 10m
            o.stunTimer = Math.max(o.stunTimer, o.isBoss ? 0.14 : 0.25);
            this.spawnParticles(o.x, 326 + o.laneYOffset, '#FDBA74', 6, 0.85, -55);
            this.popups.push({
              x: o.x,
              y: 256 + o.laneYOffset,
              text: 'ĐẨY LÙI!',
              color: '#FDE047',
              scale: 0.92,
              age: 0,
              life: 0.58,
            });
          }
          // Rùa Lực Sĩ 5★: 20% gây choáng phạm vi 5m
          if (isRuaLucSi && o.hp > 0 && Math.random() < 0.2) {
            o.stunTimer = Math.max(o.stunTimer, o.isBoss ? 0.65 : 1.25);
            this.spawnParticles(o.x, 290 + o.laneYOffset, '#FACC15', 7, 0.85, -60);
            this.popups.push({
              x: o.x,
              y: 252 + o.laneYOffset,
              text: 'CHOÁNG!',
              color: '#FDE047',
              scale: 0.95,
              age: 0,
              life: 0.72,
            });
          }
        }
      }
      if (hittingBase) this.damageBase(actor.isAlly, dmg, actor);
    } else if (target) {
      applyOnHitSpecials(target);
      this.applyDamageToActor(target, dmg, isCrit, actor.knockback, slashCol, false, 'PHYSICAL', isMeleeSingle && actor.isAlly && !actor.isFlying, false);
    } else if (hittingBase) {
      this.damageBase(actor.isAlly, dmg, actor);
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.age += dt;
      if (p.kind === 'mortar_shell') {
        p.vy += 860 * dt;
      } else if (
        p.kind === 'arrow' ||
        p.kind === 'poison_arrow' ||
        p.kind === 'frost_arrow' ||
        p.kind === 'tidal_arrow' ||
        p.kind === 'potion' ||
        p.kind === 'ice_block' ||
        p.kind === 'stick'
      ) {
        p.vy += 520 * dt;
      } else if (p.kind === 'golden_axe') {
        p.vy += 220 * dt;
      } else if (p.kind === 'fireball' || p.kind === 'note') {
        p.vy += 65 * dt;
      }

      if (p.kind === 'mortar_shell') {
        if (Math.random() < 0.85) {
          this.spawnParticles(p.x - 4, p.y, Math.random() < 0.55 ? '#F97316' : '#E7E5E4', 1, 0.72, -30);
        }
      } else if (p.kind === 'dragon_fire') {
        if (Math.random() < 0.85) {
          this.spawnParticles(p.x - 10, p.y, Math.random() < 0.5 ? '#F97316' : '#FACC15', 2, 1.0, -35);
        }
      } else if (p.kind === 'angel_wave') {
        if (Math.random() < 0.9) {
          const cols = ['#FEF08A', '#4ADE80', '#F472B6', '#38BDF8'];
          this.spawnParticles(p.x - 8, p.y + (Math.random() - 0.5) * 32, cols[Math.floor(Math.random() * cols.length)], 2, 0.95, -40);
        }
      } else if (p.kind === 'air_kiss') {
        if (Math.random() < 0.65) {
          this.spawnParticles(p.x - 4, p.y, '#F472B6', 1, 0.75, -25);
        }
      } else if (p.kind === 'bullet_cute') {
        if (Math.random() < 0.55) {
          this.spawnParticles(p.x - 4, p.y, Math.random() < 0.5 ? '#F472B6' : '#A3E635', 1, 0.55, -10);
        }
      } else if (p.kind === 'minigun_bullet') {
        if (Math.random() < 0.6) {
          this.spawnParticles(p.x - 6, p.y, '#FACC15', 1, 0.6, -15);
        }
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Active Anti-Air Missile Interception:
      // If an enemy projectile flies near the ally base or AA turtle, launch a homing AA missile
      // with hit chance 90% (7★) / 40% (6★), non-stacking.
      if (!p.isAlly && p.vx < 0 && !p.aaTargeted && p.kind !== 'mortar_shell') {
        const sieuPhao = this.actors.find(
          (a) => a.isAlly && a.kind === 'rua_sieu_phao_thu' && a.hp > 0
        );
        const thuThanh = !sieuPhao
          ? this.actors.find((a) => a.isAlly && a.kind === 'rua_thu_thanh' && a.hp > 0)
          : undefined;
        const aaUnit = sieuPhao || thuThanh;
        if (aaUnit) {
          const nearBase = p.x <= Math.max(this.allyBaseX + 300, aaUnit.x + 260);
          const noAllyInFront = !this.actors.some(
            (a) => a.isAlly && a.hp > 0 && a.x > this.allyBaseX + 18 && a.x < p.x
          );
          if (nearBase || (noAllyInFront && p.x <= this.allyBaseX + 520)) {
            p.aaTargeted = true;
            const blockPct = sieuPhao ? 0.9 : 0.4;
            const willHit = Math.random() < blockPct;
            p.aaWillHit = willHit;
            const podScale = aaUnit.actorScale || (sieuPhao ? 1.15 : 1.08);
            const sx = aaUnit.x - Math.round((sieuPhao ? 24 : 22) * podScale);
            const sy = 336 + aaUnit.laneYOffset - Math.round((sieuPhao ? 64 : 60) * podScale);
            const tdx = p.x - sx;
            const tdy = p.y - sy;
            const dist = Math.max(1, Math.hypot(tdx, tdy));
            this.aaMissiles.push({
              x: sx,
              y: sy,
              vx: (tdx / dist) * 160,
              vy: -260,
              targetX: willHit ? p.x : p.x - 22,
              targetY: willHit ? p.y : p.y - 36,
              targetProj: p,
              theme: sieuPhao ? 'cyber' : 'lava',
              blockPct,
              willHit,
              age: 0,
              life: 1.25,
              trail: [{ x: sx, y: sy }],
            });
            this.spawnParticles(sx, sy, sieuPhao ? '#67E8F9' : '#F8FAFC', 4, 0.55, -35);
          }
        }
      }

      const hitRadius =
        p.kind === 'angel_wave'
          ? 52
          : p.kind === 'dragon_fire'
            ? 38
            : p.kind === 'minigun_bullet' || p.kind === 'golden_axe' || p.kind === 'shuriken'
              ? 28
              : 24;
      const hitTarget =
        p.kind === 'mortar_shell'
          ? undefined
          : this.actors.find(
              (a) =>
                a.isAlly !== p.isAlly &&
                a.hp > 0 &&
                !p.hitIds?.has(a.id) &&
                !(a.kind === 'invis_spider' && !a.revealed) &&
                Math.abs(a.x - p.x) < hitRadius &&
                p.y > 200
            );
      const hitEnemyBase = p.isAlly && p.x >= this.enemyBaseX - 30;
      const hitAllyBase = !p.isAlly && p.x <= this.allyBaseX + 30;

      if (
        hitTarget ||
        hitEnemyBase ||
        hitAllyBase ||
        (p.kind === 'mortar_shell' ? p.y >= 326 || p.age > 2.2 : p.y >= 340 || p.age > 3)
      ) {
        const isCrit = Math.random() < p.critChance;
        const dmg = isCrit ? Math.round(p.damage * 1.5) : p.damage;

        if (p.kind === 'mortar_shell') {
          const rad = p.aoeRadius || 240;
          soundEngine.playExplosion(true);
          this.triggerShake(12);
          this.screenFlash = Math.max(this.screenFlash, 0.16);
          this.pixelExplosions.push({ x: p.x, y: 332, scale: 1.05, age: 0, life: 0.58 });
          this.rings.push({ x: p.x, y: 332, color: '#DC2626', maxR: rad, age: 0, life: 0.52 });
          this.rings.push({ x: p.x, y: 332, color: '#F97316', maxR: rad * 0.72, age: 0, life: 0.42 });
          this.rings.push({ x: p.x, y: 332, color: '#FEF08A', maxR: rad * 0.42, age: 0, life: 0.32 });
          this.spawnParticles(p.x, 305, '#EF4444', 24, 1.85, -155);
          this.spawnParticles(p.x, 300, '#FACC15', 16, 1.55, -185);
          this.spawnParticles(p.x, 315, '#78716C', 14, 1.3, -120);
          this.popups.push({
            x: p.x,
            y: 235,
            text: 'NỔ 30M!',
            color: '#FEF08A',
            scale: 1.15,
            age: 0,
            life: 0.76,
          });
          for (const a of this.actors) {
            if (a.isAlly === p.isAlly || a.hp <= 0) continue;
            if (Math.abs(a.x - p.x) <= rad) {
              this.applyDamageToActor(a, dmg, isCrit, p.knockback, '#F97316', true, 'MAGIC');
            }
          }
          if (hitEnemyBase || Math.abs(this.enemyBaseX - p.x) <= rad) {
            this.damageBase(p.isAlly, dmg);
          }
          this.projectiles.splice(i, 1);
          continue;
        }

        if (p.kind === 'dragon_fire') {
          const rad = p.aoeRadius || 140;
          soundEngine.playExplosion(true);
          this.triggerShake(18);
          // Triple expanding inferno shockwaves + rainbow-gold core!
          this.rings.push({ x: p.x, y: 335, color: '#EF4444', maxR: rad * 1.15, age: 0, life: 0.55 });
          this.rings.push({ x: p.x, y: 335, color: '#F97316', maxR: rad * 0.85, age: 0, life: 0.44 });
          this.rings.push({ x: p.x, y: 335, color: '#FEF08A', maxR: rad * 0.55, age: 0, life: 0.34 });
          this.spawnParticles(p.x, 305, '#EF4444', 22, 1.8, -140);
          this.spawnParticles(p.x, 300, '#FACC15', 16, 1.5, -180);
          this.spawnParticles(p.x, 300, '#E879F9', 8, 1.2, -160);
          for (const a of this.actors) {
            if (a.isAlly === p.isAlly || a.hp <= 0) continue;
            if (Math.abs(a.x - p.x) <= rad) {
              this.applyDamageToActor(a, dmg, isCrit, p.knockback, '#F97316', true, 'MAGIC');
            }
          }
          if (hitEnemyBase || hitAllyBase) this.damageBase(p.isAlly, dmg);
          this.projectiles.splice(i, 1);
          continue;
        }

        if (p.kind === 'angel_wave') {
          const rad = p.aoeRadius || 420;
          soundEngine.playHeal();
          this.triggerShake(9);
          this.rings.push({ x: p.x, y: 335, color: '#FEF08A', maxR: Math.min(260, rad * 0.65), age: 0, life: 0.5 });
          this.rings.push({ x: p.x, y: 335, color: '#4ADE80', maxR: Math.min(200, rad * 0.48), age: 0, life: 0.4 });
          this.rings.push({ x: p.x, y: 335, color: '#F472B6', maxR: Math.min(140, rad * 0.34), age: 0, life: 0.32 });
          this.spawnParticles(p.x, 295, '#FEF08A', 20, 1.5, -130);
          this.spawnParticles(p.x, 295, '#4ADE80', 14, 1.3, -120);
          this.spawnParticles(p.x, 295, '#38BDF8', 10, 1.2, -110);
          for (const a of this.actors) {
            if (a.isAlly === p.isAlly || a.hp <= 0) continue;
            if (Math.abs(a.x - p.x) <= rad) {
              this.applyDamageToActor(a, dmg, isCrit, p.knockback, '#FEF08A', false, 'MAGIC');
            }
          }
          if (hitEnemyBase || hitAllyBase) this.damageBase(p.isAlly, dmg);
          this.projectiles.splice(i, 1);
          continue;
        }

        if (p.kind === 'potion' || p.kind === 'fang' || p.kind === 'ice_block' || (p.kind === 'fireball' && !p.isAlly)) {
          const splashCol = p.kind === 'potion' ? '#22C55E' : p.kind === 'fang' ? '#A855F7' : p.kind === 'ice_block' ? '#38BDF8' : '#F97316';
          soundEngine.playExplosion(false);
          this.rings.push({ x: p.x, y: 335, color: splashCol, maxR: p.aoeRadius || 85, age: 0, life: 0.36 });
          this.spawnParticles(p.x, p.y, splashCol, 12, 1.1);
          for (const a of this.actors) {
            if (a.isAlly === p.isAlly || a.hp <= 0) continue;
            if (Math.abs(a.x - p.x) <= (p.aoeRadius || 85)) {
              if (p.poisonDps && p.poisonDps > 0) {
                a.poisonTimer = 3.0;
                a.poisonDps = Math.max(a.poisonDps, p.poisonDps);
              }
              this.applyDamageToActor(a, dmg, isCrit, p.knockback, splashCol, false, p.kind === 'ice_block' ? 'PHYSICAL' : 'MAGIC');
            }
          }
          if (hitEnemyBase || hitAllyBase) {
            this.damageBase(
              p.isAlly,
              dmg,
              undefined,
              !p.isAlly && p.aaTargeted ? (p.aaWillHit ? 'BLOCK' : 'SKIP') : undefined
            );
          }
          this.projectiles.splice(i, 1);
          continue;
        }

        const spark =
          p.kind === 'stinger' || p.kind === 'golden_axe'
            ? '#FACC15'
            : p.kind === 'note'
              ? '#67E8F9'
              : p.kind === 'fireball' || p.kind === 'minigun_bullet'
                ? '#F97316'
                : p.kind === 'frost_arrow'
                  ? '#38BDF8'
                  : p.kind === 'tidal_arrow' || p.kind === 'trident'
                    ? '#2DD4BF'
                    : p.kind === 'poison_arrow'
                      ? '#4ADE80'
                      : p.kind === 'air_kiss' || p.kind === 'bullet_cute'
                        ? '#F472B6'
                        : p.kind === 'shuriken' || p.kind === 'crossbow_bolt'
                          ? '#E0F2FE'
                          : p.kind === 'stick'
                            ? '#D97706'
                            : p.isAlly
                              ? '#34D399'
                              : '#FB7185';

        if (hitTarget) {
          p.hitIds?.add(hitTarget.id);
          if (p.slowDuration && p.slowDuration > 0 && !hitTarget.immuneSlow) {
            hitTarget.slowTimer = Math.max(hitTarget.slowTimer, p.slowDuration);
            hitTarget.slowPct = p.slowPct ?? 0.3;
          }
          if (p.poisonDps && p.poisonDps > 0) {
            hitTarget.poisonTimer = 3.0;
            hitTarget.poisonDps = Math.max(hitTarget.poisonDps, p.poisonDps);
          }
          this.applyDamageToActor(
            hitTarget,
            dmg,
            isCrit,
            p.knockback,
            spark,
            false,
            p.kind === 'fireball' || p.kind === 'poison_arrow' || p.kind === 'air_kiss' ? 'MAGIC' : 'PHYSICAL',
            false,
            true
          );

          if (p.pierceLeft && p.pierceLeft > 1) {
            p.pierceLeft -= 1;
            continue;
          }
        } else if (hitEnemyBase || hitAllyBase) {
          this.damageBase(
            p.isAlly,
            dmg,
            undefined,
            !p.isAlly && p.aaTargeted ? (p.aaWillHit ? 'BLOCK' : 'SKIP') : undefined
          );
        }
        this.projectiles.splice(i, 1);
      }
    }
  }

  private applyDamageToActor(
    target: Actor2D,
    rawDmg: number,
    isCrit: boolean,
    kb: number,
    sparkColor: string,
    fromExplosion = false,
    dmgCategory: 'PHYSICAL' | 'MAGIC' | 'TRUE' = 'PHYSICAL',
    isMeleeDirect = false,
    isRangedProj = false
  ) {
    // 1. Vex / Phantom air evasion against pure ground melee
    if (!target.isAlly && target.isFlying && isMeleeDirect && target.stunTimer <= 0 && Math.random() < 0.45) {
      this.popups.push({
        x: target.x,
        y: 255 + target.laneYOffset,
        text: 'BAY NÉ!',
        color: '#BAE6FD',
        scale: 0.78,
        age: 0,
        life: 0.48,
      });
      return;
    }

    // 2. Baby Zombie small hitbox ranged evasion
    if (!target.isAlly && target.dodgeRangedChance && isRangedProj && Math.random() < target.dodgeRangedChance) {
      this.popups.push({
        x: target.x,
        y: 268 + target.laneYOffset,
        text: 'NÉ ĐẠN!',
        color: '#E2E8F0',
        scale: 0.75,
        age: 0,
        life: 0.45,
      });
      return;
    }

    // 3. Damage mitigation (Armored Enemies)
    let dmg = rawDmg;
    if (!target.isAlly && target.armorReduction && target.armorReduction > 0) {
      if (target.armorType === 'ALL' || dmgCategory === 'PHYSICAL') {
        dmg = Math.max(1, Math.round(dmg * (1 - target.armorReduction)));
      }
    }

    target.hp = Math.max(0, target.hp - dmg);
    target.flash = 1;
    void fromExplosion;

    // 5. Witch self-heal potion below 40% HP!
    if (!target.isAlly && target.kind === 'witch' && !target.witchHealed && target.hp > 0 && target.hp <= target.maxHp * 0.4) {
      target.witchHealed = true;
      const healVal = Math.round(target.maxHp * 0.2);
      target.hp = Math.min(target.maxHp, target.hp + healVal);
      target.regenPctPerSec = 0.05;
      this.rings.push({ x: target.x, y: 335 + target.laneYOffset, color: '#A855F7', maxR: 55, age: 0, life: 0.4 });
      this.popups.push({
        x: target.x,
        y: 245 + target.laneYOffset,
        text: `+${healVal} THUỐC`,
        color: '#C084FC',
        scale: 0.9,
        age: 0,
        life: 0.75,
      });
    }

    // 6. Enderman / Enderman Block teleport 1.5 tiles (105px) past frontline when hit!
    if (!target.isAlly && target.teleportOnHit && target.hp > 0 && (target.teleportCooldown ?? 0) <= 0) {
      target.teleportCooldown = 4.2;
      this.spawnParticles(target.x, 300 + target.laneYOffset, '#D946EF', 12, 1.0);
      target.x = Math.max(this.allyBaseX + 55, target.x - 105);
      this.rings.push({ x: target.x, y: 335 + target.laneYOffset, color: '#D946EF', maxR: 52, age: 0, life: 0.35 });
      this.popups.push({
        x: target.x,
        y: 240 + target.laneYOffset,
        text: 'DỊCH CHUYỂN!',
        color: '#E879F9',
        scale: 0.85,
        age: 0,
        life: 0.65,
      });
    }

    // 7. ONLY stagger / recoil / knockback ONCE when dropping to <= 50% HP!
    if (!target.staggeredAtHalfHp && target.hp > 0 && target.hp <= target.maxHp * 0.5) {
      target.staggeredAtHalfHp = true;
      target.recoil = 1;
      target.stunTimer = Math.max(target.stunTimer, target.isBoss ? 0.18 : 0.32);
      const kbDir = target.isAlly ? -1 : 1;
      const effectiveKb = Math.max(24, kb);
      target.knockbackVx = kbDir * effectiveKb * (target.isBoss ? 2.4 : 6.4);

      this.popups.push({
        x: target.x,
        y: 280 + target.laneYOffset - 45 * target.actorScale,
        text: 'CHỰNG!',
        color: '#FDE047',
        scale: 0.85,
        age: 0,
        life: 0.5,
      });
    }

    const py = 305 + target.laneYOffset;
    this.spawnParticles(target.x, py, isCrit ? '#FDE047' : sparkColor, isCrit ? 11 : 6, isCrit ? 1.2 : 0.85);
    this.popups.push({
      x: target.x + (Math.random() - 0.5) * 16,
      y: py - (target.isBoss ? 75 : 42),
      text: isCrit ? `${dmg}!` : `${dmg}`,
      color: isCrit ? '#FDE047' : '#FFFFFF',
      scale: isCrit ? 1.25 : 0.95,
      age: 0,
      life: 0.78,
    });

    if (target.hp <= 0 && !target.deathHandled) {
      this.handleActorDeath(target);
    }
  }

  private handleActorDeath(target: Actor2D) {
    if (target.deathHandled) return;
    target.deathHandled = true;
    const py = 305 + target.laneYOffset;
    this.spawnParticles(target.x, py, target.isAlly ? '#38BDF8' : '#4ADE80', 14, 1.1);

    if (!target.isAlly) {
      this.kills += 1;

      // Slime splits on death (Slime to -> 2 Slime trung -> 4 Slime nhỏ)!
      if (target.splitInto) {
        const childHp = Math.max(25, Math.round(target.maxHp * target.splitInto.hpRatio));
        this.rings.push({ x: target.x, y: 335, color: '#4ADE80', maxR: 60, age: 0, life: 0.35 });
        this.popups.push({ x: target.x, y: py - 50, text: 'TÁCH SLIME!', color: '#4ADE80', scale: 0.9, age: 0, life: 0.65 });
        for (let c = 0; c < target.splitInto.count; c++) {
          const offsetX = (c === 0 ? -16 : 16);
          if (target.splitInto.kind === 'slime_medium') {
            this.spawnEnemy('slime_medium', target.x + offsetX, childHp, 1.0);
          } else {
            this.spawnSplitSlimeSmall(target.x + offsetX, childHp);
          }
        }
      }

      const finalGold = Math.round(target.goldReward * (1 + this.medalBuffs.goldGainPct / 100));
      this.goldEarned += finalGold;
      const energyGain = target.rewardEnergy || 8;
      this.mineral = Math.min(this.getEffectiveMineralCfg().maxMineral, this.mineral + energyGain);
      this.popups.push({
        x: target.x,
        y: py - 65,
        text: `+${finalGold}G · +${energyGain}⚡`,
        color: '#FBBF24',
        scale: 0.9,
        age: 0,
        life: 0.85,
      });
    }
  }

  private damageBase(
    attackerIsAlly: boolean,
    dmg: number,
    attacker?: Actor2D,
    aaOverride?: 'BLOCK' | 'SKIP'
  ) {
    if (attackerIsAlly) {
      this.enemyBaseHp = Math.max(0, this.enemyBaseHp - dmg);
      this.spawnParticles(this.enemyBaseX - 20, 275, '#F97316', 7, 1.0);
      this.popups.push({
        x: this.enemyBaseX - 20,
        y: 185,
        text: `-${dmg}`,
        color: '#FCA5A5',
        scale: 1.1,
        age: 0,
        life: 0.75,
      });
    } else {
      // Bị động phòng không (không cộng dồn, ưu tiên mức cao nhất):
      // - Rùa Siêu Pháo Thủ 7★ chặn 90% sát thương địch nhắm vào nhà chính
      // - Rùa Thủ thành 6★ chặn 40% sát thương địch nhắm vào nhà chính
      const sieuPhao = this.actors.find(
        (a) => a.isAlly && a.kind === 'rua_sieu_phao_thu' && a.hp > 0
      );
      const thuThanh = !sieuPhao
        ? this.actors.find((a) => a.isAlly && a.kind === 'rua_thu_thanh' && a.hp > 0)
        : undefined;
      const aaUnit = sieuPhao || thuThanh;
      const hasSieuPhao = Boolean(sieuPhao);
      const hasThuThanh = Boolean(thuThanh);
      const blockPct = hasSieuPhao ? 0.9 : hasThuThanh ? 0.4 : 0;
      const intercepted =
        aaOverride === 'BLOCK'
          ? true
          : aaOverride === 'SKIP'
            ? false
            : blockPct > 0 && Math.random() < blockPct;
      const finalDmg = intercepted ? 0 : dmg;
      if (finalDmg > 0) {
        this.allyBaseHp = Math.max(0, this.allyBaseHp - finalDmg);
      }
      this.spawnParticles(
        this.allyBaseX + 20,
        275,
        intercepted ? (hasSieuPhao ? '#22D3EE' : '#38BDF8') : '#EF4444',
        intercepted ? 10 : 7,
        1.05
      );
      if (blockPct > 0 && aaUnit && aaOverride === undefined) {
        // Phóng tên lửa phòng không tự sinh từ lưng rùa: trúng theo tỉ lệ 90% (7★) / 40% (6★)!
        const podScale = aaUnit.actorScale || (hasSieuPhao ? 1.15 : 1.08);
        const sx = aaUnit.x - Math.round((hasSieuPhao ? 24 : 22) * podScale);
        const sy = 336 + aaUnit.laneYOffset - Math.round((hasSieuPhao ? 64 : 60) * podScale);
        const tx = attacker ? attacker.x : this.allyBaseX + 34;
        const ty = attacker ? (attacker.isFlying ? 210 : 286) + attacker.laneYOffset : 258;
        this.aaMissiles.push({
          x: sx,
          y: sy,
          vx: (tx - sx) * 0.6,
          vy: -280,
          targetX: intercepted ? tx : tx - 26,
          targetY: intercepted ? ty : ty - 34,
          targetActorId: attacker?.id,
          theme: hasSieuPhao ? 'cyber' : 'lava',
          blockPct,
          willHit: intercepted,
          age: 0,
          life: 0.72,
          isVisualOnly: true,
          trail: [{ x: sx, y: sy }],
        });
        if (intercepted) {
          this.rings.push({
            x: this.allyBaseX + 24,
            y: 268,
            color: hasSieuPhao ? '#22D3EE' : '#38BDF8',
            maxR: hasSieuPhao ? 72 : 52,
            age: 0,
            life: 0.36,
          });
          this.popups.push({
            x: this.allyBaseX + 28,
            y: 158,
            text: hasSieuPhao ? 'CHẶN (90%)!' : 'CHẶN (40%)!',
            color: hasSieuPhao ? '#67E8F9' : '#7DD3FC',
            scale: hasSieuPhao ? 1.02 : 0.92,
            age: 0,
            life: 0.78,
          });
        } else {
          this.popups.push({
            x: this.allyBaseX + 28,
            y: 158,
            text: 'AA TRƯỢT!',
            color: '#CBD5E1',
            scale: 0.84,
            age: 0,
            life: 0.6,
          });
        }
      }
      this.popups.push({
        x: this.allyBaseX + 20,
        y: 185,
        text: intercepted ? 'CHẶN 0' : `-${finalDmg}`,
        color: intercepted ? '#BAE6FD' : '#FCA5A5',
        scale: intercepted ? 0.98 : 1.1,
        age: 0,
        life: 0.75,
      });
    }
    this.triggerShake(4);
  }

  private updateVfxOnly(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      if (p.y > 338 && p.vy > 0) {
        p.y = 338;
        p.vy = -p.vy * 0.42;
        p.vx *= 0.75;
      }
    }

    for (let i = this.lasers.length - 1; i >= 0; i--) {
      this.lasers[i].age += dt;
      if (this.lasers[i].age >= this.lasers[i].life) this.lasers.splice(i, 1);
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].age += dt;
      if (this.slashes[i].age >= this.slashes[i].life) this.slashes.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].age += dt;
      if (this.rings[i].age >= this.rings[i].life) this.rings.splice(i, 1);
    }
    for (let i = this.lightnings.length - 1; i >= 0; i--) {
      this.lightnings[i].age += dt;
      if (this.lightnings[i].age >= this.lightnings[i].life) this.lightnings.splice(i, 1);
    }
    for (let i = this.laserBeams.length - 1; i >= 0; i--) {
      this.laserBeams[i].age += dt;
      if (this.laserBeams[i].age >= this.laserBeams[i].life) this.laserBeams.splice(i, 1);
    }

    // Active Anti-Air turret auto-fires interceptor missiles at approaching enemy flyers near ally base
    if (!this.matchEnded) {
      this.aaInterceptCooldown = Math.max(0, this.aaInterceptCooldown - dt);
      if (this.aaInterceptCooldown <= 0) {
        const sieuPhao = this.actors.find(
          (a) => a.isAlly && a.kind === 'rua_sieu_phao_thu' && a.hp > 0
        );
        const thuThanh = !sieuPhao
          ? this.actors.find((a) => a.isAlly && a.kind === 'rua_thu_thanh' && a.hp > 0)
          : undefined;
        const aaUnit = sieuPhao || thuThanh;
        if (aaUnit) {
          const flyer = this.actors.find(
            (e) =>
              !e.isAlly &&
              e.hp > 0 &&
              e.isFlying &&
              e.x <= Math.max(this.allyBaseX + 460, aaUnit.x + 360)
          );
          if (flyer) {
            const blockPct = sieuPhao ? 0.9 : 0.4;
            const willHit = Math.random() < blockPct;
            this.aaInterceptCooldown = sieuPhao ? 0.9 : 1.25;
            const podScale = aaUnit.actorScale || (sieuPhao ? 1.15 : 1.08);
            const sx = aaUnit.x - Math.round((sieuPhao ? 24 : 22) * podScale);
            const sy = 336 + aaUnit.laneYOffset - Math.round((sieuPhao ? 64 : 60) * podScale);
            this.aaMissiles.push({
              x: sx,
              y: sy,
              vx: (flyer.x - sx) * 0.5,
              vy: -300,
              targetX: willHit ? flyer.x : flyer.x - 24,
              targetY: willHit ? 210 + flyer.laneYOffset : 176 + flyer.laneYOffset,
              targetActorId: flyer.id,
              theme: sieuPhao ? 'cyber' : 'lava',
              blockPct,
              willHit,
              age: 0,
              life: 0.95,
              trail: [{ x: sx, y: sy }],
            });
            this.spawnParticles(sx, sy, sieuPhao ? '#67E8F9' : '#F8FAFC', 4, 0.55, -35);
          }
        }
      }
    }

    // Update homing Anti-Air Interceptor Missiles
    for (let i = this.aaMissiles.length - 1; i >= 0; i--) {
      const m = this.aaMissiles[i];
      m.age += dt;
      if (m.targetProj) {
        const idx = this.projectiles.indexOf(m.targetProj);
        if (idx !== -1) {
          m.targetX = m.willHit ? m.targetProj.x : m.targetProj.x - 24;
          m.targetY = m.willHit ? m.targetProj.y : m.targetProj.y - 34;
        }
      } else if (m.targetActorId) {
        const act = this.actors.find((a) => a.id === m.targetActorId && a.hp > 0);
        if (act) {
          const baseTy = (act.isFlying ? 210 : 286) + act.laneYOffset;
          m.targetX = m.willHit ? act.x : act.x - 24;
          m.targetY = m.willHit ? baseTy : baseTy - 34;
        }
      }
      const dx = m.targetX - m.x;
      const dy = m.targetY - m.y;
      const dist = Math.hypot(dx, dy);
      const speed = 560 + m.age * 480;
      const steer = Math.min(1, dt * 15);
      if (dist > 1) {
        m.vx += ((dx / dist) * speed - m.vx) * steer;
        m.vy += ((dy / dist) * speed - m.vy) * steer;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > 9) m.trail.shift();

      if (dist < 24 || m.age >= m.life) {
        const col = m.theme === 'cyber' ? '#22D3EE' : '#38BDF8';
        const colBright = m.theme === 'cyber' ? '#E0F2FE' : '#FEF08A';
        if (m.willHit) {
          this.rings.push({ x: m.x, y: m.y, color: colBright, maxR: 34, age: 0, life: 0.24 });
          this.spawnParticles(m.x, m.y, col, 8, 0.9, -40);
          this.spawnParticles(m.x, m.y, '#FFFFFF', 4, 0.65, -25);
        } else {
          this.spawnParticles(m.x, m.y, '#CBD5E1', 5, 0.5, -25);
        }

        if (m.targetProj) {
          const idx = this.projectiles.indexOf(m.targetProj);
          if (idx !== -1) {
            if (m.willHit) {
              this.projectiles.splice(idx, 1);
              this.popups.push({
                x: m.x,
                y: m.y - 14,
                text: 'ĐÁNH CHẶN!',
                color: colBright,
                scale: 0.9,
                age: 0,
                life: 0.68,
              });
            } else {
              this.popups.push({
                x: m.x,
                y: m.y - 12,
                text: 'TRƯỢT!',
                color: '#CBD5E1',
                scale: 0.78,
                age: 0,
                life: 0.52,
              });
            }
          }
        } else if (!m.isVisualOnly && m.targetActorId) {
          const act = this.actors.find((a) => a.id === m.targetActorId && a.hp > 0);
          if (act) {
            if (m.willHit) {
              const aaUnit = this.actors.find(
                (a) =>
                  a.isAlly &&
                  (a.kind === 'rua_sieu_phao_thu' || a.kind === 'rua_thu_thanh') &&
                  a.hp > 0
              );
              const aaDmg = aaUnit ? Math.max(10, Math.round(aaUnit.damage * 0.2)) : 120;
              this.applyDamageToActor(act, aaDmg, false, 10, col, false, 'MAGIC', false, true);
              act.knockbackVx = 68;
              this.popups.push({
                x: act.x,
                y: 185 + act.laneYOffset,
                text: 'TRÚNG AA!',
                color: colBright,
                scale: 0.88,
                age: 0,
                life: 0.64,
              });
            } else {
              this.popups.push({
                x: m.x,
                y: m.y - 10,
                text: 'TRƯỢT!',
                color: '#CBD5E1',
                scale: 0.78,
                age: 0,
                life: 0.52,
              });
            }
          }
        }
        this.aaMissiles.splice(i, 1);
      }
    }
    for (let i = this.pixelExplosions.length - 1; i >= 0; i--) {
      this.pixelExplosions[i].age += dt;
      if (this.pixelExplosions[i].age >= this.pixelExplosions[i].life) this.pixelExplosions.splice(i, 1);
    }
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.vx * dt;
      m.vy += m.gravity * dt;
      m.y += m.vy * dt;
      m.rot += dt * 9;
      if (Math.random() < 0.75) this.spawnParticles(m.x, m.y - 8, '#F97316', 1, 0.55, -35);
      if (m.y >= 322) {
        m.onImpact(m.x);
        this.meteors.splice(i, 1);
      }
    }
    for (let i = this.tempests.length - 1; i >= 0; i--) {
      const w = this.tempests[i];
      w.x += w.speed * dt;
      this.spawnParticles(w.x, 260 + Math.random() * 60, '#C084FC', 2, 0.9, 60);
      w.onHitX(w.x, w.hitIds);
      if (w.x >= this.enemyBaseX + 60) this.tempests.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const f = this.popups[i];
      f.age += dt;
      f.y -= 36 * dt;
      if (f.age >= f.life) this.popups.splice(i, 1);
    }
  }

  private finishMatch(victory: boolean) {
    if (this.matchEnded) return;
    this.matchEnded = true;
    this.syncHud();
    if (victory) {
      soundEngine.playVictory();
      this.rings.push({ x: this.enemyBaseX, y: 270, color: '#FBBF24', maxR: 180, age: 0, life: 0.7 });
      this.spawnParticles(this.enemyBaseX, 240, '#FBBF24', 32, 1.7);
    } else {
      soundEngine.playDefeat();
      this.rings.push({ x: this.allyBaseX, y: 270, color: '#EF4444', maxR: 180, age: 0, life: 0.7 });
      this.spawnParticles(this.allyBaseX, 240, '#EF4444', 32, 1.7);
    }
    setTimeout(() => {
      if (!this.disposed) {
        this.callbacks.onMatchEnd(victory, this.goldEarned, this.kills, {
          tntCasts: this.tntCasts,
          lightningCasts: this.lightningCasts,
        });
      }
    }, 850);
  }

  /* ==================== RICH SCENIC 10-BIOME RENDERING ==================== */
  private render() {
    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const logicalH = 480;
    const baseScale = ch / logicalH;
    const logicalW = cw / baseScale;

    ctx.save();
    ctx.scale(baseScale, baseScale);

    // 1. Scenic Biome Sky Backdrop (fills full canvas)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 345);
    skyGrad.addColorStop(0, this.stage.skyTop);
    skyGrad.addColorStop(1, this.stage.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, logicalW, logicalH);

    this.renderSkyLayer(ctx, logicalW, logicalH);

    // 2. Apply Dynamic Zoom & Camera X Transform for World Space
    const zoom = this.zoomFactor;
    const sx = (Math.random() - 0.5) * this.shakeIntensity;
    const sy = (Math.random() - 0.5) * this.shakeIntensity;

    ctx.save();
    // Anchor road/ground at ~72% screen height even when zoomed out
    const groundScreenY = 345;
    ctx.translate(0, groundScreenY * (1 - zoom));
    ctx.scale(zoom, zoom);
    ctx.translate(-this.cameraX + sx, sy);

    // Fill far-left and far-right dirt margins if worldWidth < visibleW
    const worldStart = -600;
    const worldSpan = this.worldWidth + 1200;

    // 3. Textured Ground, Battle Lane & Dirt Subsurface
    ctx.fillStyle = this.stage.groundTop;
    ctx.fillRect(worldStart, 306, worldSpan, 34);
    ctx.fillStyle = this.stage.pathColor;
    ctx.fillRect(worldStart, 324, worldSpan, 34);
    ctx.fillStyle = this.stage.groundDirt;
    ctx.fillRect(worldStart, 358, worldSpan, 360);

    // Crisp Minecraft pixel top overhang & tile seams
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(worldStart, 306, worldSpan, 6);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    for (let gx = 0; gx < this.worldWidth; gx += 48) {
      ctx.fillRect(gx, 306, 2, 190);
      if ((gx / 48) % 2 === 0) {
        ctx.fillRect(gx + 10, 336, 20, 4);
      }
    }

    // 4. Midground Biome Landmarks & Props across the entire worldWidth
    this.renderBiomeMidground(ctx);

    // 5. Ambient Biome Particles (Snow / Bubbles / Fireflies / Spores)
    for (const m of this.ambientMotes) {
      ctx.fillStyle =
        this.stage.biome === 'OCEAN'
          ? 'rgba(186, 230, 253, 0.5)'
          : this.stage.biome === 'SNOW' || this.stage.biome === 'ICE_CAVE'
            ? 'rgba(255, 255, 255, 0.72)'
            : this.stage.biome === 'SWAMP'
              ? `rgba(250, 204, 21, ${0.4 + Math.sin(m.phase * 2) * 0.35})`
              : this.stage.biome === 'MUSHROOM'
                ? 'rgba(232, 121, 249, 0.55)'
                : 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(m.x, m.y, m.size, m.size);
    }

    // 6. Ally & Enemy Fortresses with Floating HP Bars (like El Dorado screenshot!)
    this.drawFortress(ctx, this.allyBaseX, true);
    this.drawFortress(ctx, this.enemyBaseX, false);

    // 7. Actors (sorted by laneYOffset)
    const sorted = [...this.actors].sort((a, b) => a.laneYOffset - b.laneYOffset);
    for (const a of sorted) {
      const prog = a.attackRate > 0 ? Math.min(1, a.attackElapsed / a.attackRate) : 0;
      drawChibiCharacter(ctx, {
        kind: a.kind,
        x: a.x,
        y: 336 + a.laneYOffset,
        facing: a.isAlly ? 1 : -1,
        state: a.animState,
        time: a.animTime,
        attackProgress: prog,
        recoil: a.recoil,
        flash: a.flash,
        scale: a.actorScale,
        buffed: a.buffTimer > 0,
        tierLevel: a.tierLevel,
        stealthed: a.kind === 'invis_spider' && !a.revealed,
        deathProgress:
          a.kind === 'titan_golem' && a.star >= 7 && a.animState === 'DYING'
            ? Math.min(1, a.deathTimer / 2.15)
            : 0,
        summonProgress:
          a.kind === 'titan_golem' && a.star >= 7 && a.summonTimer !== undefined
            ? Math.min(1, a.summonTimer / 0.98)
            : 0,
      });

      if (a.hp > 0 && (a.hp < a.maxHp || a.isBoss)) {
        const bw = a.isBoss ? 68 : 40;
        const bh = a.isBoss ? 6.5 : 5;
        const by = 336 + a.laneYOffset - 88 * a.actorScale - (a.isBoss ? 14 : 6);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(a.x - bw / 2 - 1, by - 1, bw + 2, bh + 2);
        ctx.fillStyle = a.isAlly ? '#38BDF8' : a.isBoss ? '#22D3EE' : '#F43F5E';
        ctx.fillRect(a.x - bw / 2, by, bw * Math.max(0, a.hp / a.maxHp), bh);
      }

      if (a.stunTimer > 0 && a.hp > 0) {
        ctx.fillStyle = '#38BDF8';
        ctx.font = 'bold 13px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡CHOÁNG', a.x, 336 + a.laneYOffset - 98 * a.actorScale);
      } else if (a.slowTimer > 0 && a.hp > 0) {
        ctx.fillStyle = '#BAE6FD';
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('❄CHẬM', a.x, 336 + a.laneYOffset - 98 * a.actorScale);
      }
    }

    // 8. Guardian Laser Beams
    for (const lb of this.lasers) {
      const alpha = 1 - lb.age / lb.life;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = lb.color;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(lb.x1, lb.y1);
      ctx.lineTo(lb.x2, lb.y2);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // 9. Projectiles
    for (const p of this.projectiles) {
      if (p.kind === 'mortar_shell' && p.targetX !== undefined) {
        // Subtle pulsing ground target indicator showing the 30m mortar blast zone
        const pulse = 0.55 + Math.sin(this.elapsed * 16) * 0.25;
        const visR = Math.min(82, (p.aoeRadius || 240) * 0.34);
        ctx.save();
        ctx.strokeStyle = `rgba(249, 115, 22, ${0.55 * pulse})`;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.ellipse(p.targetX, 336, visR, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.kind === 'mortar_shell') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        // Heavy glowing volcanic siege mortar shell
        const mg = ctx.createRadialGradient(0, 0, 2, -4, 0, 22);
        mg.addColorStop(0, '#FEF08A');
        mg.addColorStop(0.5, 'rgba(249, 115, 22, 0.72)');
        mg.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(-6, 0, 22, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        // Iron shell body
        ctx.fillStyle = '#292524';
        ctx.strokeStyle = '#090D16';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.roundRect(-12, -8, 22, 16, 6);
        ctx.fill();
        ctx.stroke();
        // Molten magma core stripe & glowing nose tip
        ctx.fillStyle = '#F97316';
        ctx.fillRect(-5, -5.5, 6, 11);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(6, -4.5, 4, 9);
      } else if (p.kind === 'dragon_fire') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        // Roaring crimson-gold Dragon Fire comet!
        const fireGrad = ctx.createRadialGradient(8, 0, 2, 0, 0, 32);
        fireGrad.addColorStop(0, '#FFFFFF');
        fireGrad.addColorStop(0.28, '#FEF08A');
        fireGrad.addColorStop(0.62, '#F97316');
        fireGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = fireGrad;
        ctx.beginPath();
        ctx.ellipse(-6, 0, 38, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        // Glowing crimson core cube (Minecraft flair!)
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-10, -10, 22, 20);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(-4, -5, 13, 10);
      } else if (p.kind === 'angel_wave') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        // Giant radiant rainbow-gold Angel Magic Crescent Wave!
        const waveGrad = ctx.createRadialGradient(10, 0, 4, 0, 0, 44);
        waveGrad.addColorStop(0, '#FFFFFF');
        waveGrad.addColorStop(0.32, '#FEF08A');
        waveGrad.addColorStop(0.6, '#4ADE80');
        waveGrad.addColorStop(0.84, 'rgba(244, 114, 182, 0.72)');
        waveGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = waveGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 44, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(-6, 0, 32, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-14, 0, 28, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
      } else if (p.kind === 'bullet_cute') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#ECFCCB';
        ctx.fillRect(-3, -2, 6, 3);
      } else if (p.kind === 'shuriken') {
        ctx.rotate(p.age * 24);
        ctx.fillStyle = '#CBD5E1';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
          ctx.lineTo(Math.cos(a + 0.45) * 4.5, Math.sin(a + 0.45) * 4.5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#22D3EE';
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'stick') {
        ctx.rotate(p.age * 16);
        ctx.fillStyle = '#92400E';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-13, -3, 26, 6);
        ctx.fillStyle = '#D97706';
        ctx.fillRect(-11, -2, 22, 2);
        ctx.strokeRect(-13, -3, 26, 6);
      } else if (p.kind === 'crossbow_bolt') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#475569';
        ctx.fillRect(-14, -2.5, 22, 5);
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.moveTo(6, -6);
        ctx.lineTo(16, 0);
        ctx.lineTo(6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else if (p.kind === 'golden_axe') {
        ctx.rotate(p.age * 19);
        // Handle
        ctx.fillStyle = '#78350F';
        ctx.fillRect(-3, -14, 6, 28);
        // Golden axe blade
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(2, -13);
        ctx.lineTo(15, -10);
        ctx.lineTo(15, 2);
        ctx.lineTo(2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FEF9C3';
        ctx.fillRect(5, -9, 7, 3);
      } else if (p.kind === 'air_kiss') {
        // Floating glowing pink heart!
        const pulse = 1 + Math.sin(p.age * 16) * 0.14;
        ctx.scale(pulse, pulse);
        ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EC4899';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.bezierCurveTo(-15, -1, -13, -13, -4, -10);
        ctx.bezierCurveTo(-1, -9, 0, -5, 0, -5);
        ctx.bezierCurveTo(0, -5, 1, -9, 4, -10);
        ctx.bezierCurveTo(13, -13, 15, -1, 0, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FCE7F3';
        ctx.fillRect(-6, -6, 3.5, 3.5);
      } else if (p.kind === 'minigun_bullet') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        // Triple blazing golden-orange Gatling tracer cluster!
        for (const oy of [-8, 0, 8]) {
          ctx.fillStyle = '#F97316';
          ctx.fillRect(-16, oy - 2.2, 24, 4.4);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(-4, oy - 1.8, 16, 3.6);
        }
      } else if (p.kind === 'fireball' || p.kind === 'fang') {
        ctx.fillStyle = p.kind === 'fang' ? '#A855F7' : '#F97316';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'potion' || p.kind === 'ice_block') {
        ctx.rotate(p.age * 10);
        ctx.fillStyle = p.kind === 'ice_block' ? '#38BDF8' : '#22C55E';
        const bs = p.kind === 'ice_block' ? 18 : 14;
        ctx.fillRect(-bs / 2, -bs / 2, bs, bs);
        if (p.kind === 'ice_block') {
          ctx.fillStyle = '#E0F2FE';
          ctx.fillRect(-bs / 2 + 2, -bs / 2 + 2, bs - 4, 4);
        }
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.strokeRect(-bs / 2, -bs / 2, bs, bs);
      } else if (p.kind === 'trident') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#2DD4BF';
        ctx.fillRect(-16, -2.5, 32, 5);
        ctx.fillStyle = '#A5F3FC';
        ctx.fillRect(10, -7, 8, 14);
      } else {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle =
          p.kind === 'stinger'
            ? '#FACC15'
            : p.kind === 'frost_arrow'
              ? '#7DD3FC'
              : p.kind === 'tidal_arrow'
                ? '#2DD4BF'
                : p.kind === 'poison_arrow'
                  ? '#4ADE80'
                  : p.isAlly
                    ? '#34D399'
                    : '#E2E8F0';
        ctx.fillRect(-10, -2, 20, 4);
      }
      ctx.restore();
    }

    // 10. Falling TNT Meteors
    for (const m of this.meteors) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.rot);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-16, -16, 32, 32);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(-16, -6, 32, 12);
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TNT', 0, 3);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.strokeRect(-16, -16, 32, 32);
      ctx.restore();
    }

    // 11. Tempest Wave
    for (const w of this.tempests) {
      ctx.save();
      const grad = ctx.createLinearGradient(w.x - 50, 0, w.x + 25, 0);
      grad.addColorStop(0, 'rgba(192, 132, 252, 0)');
      grad.addColorStop(0.7, 'rgba(192, 132, 252, 0.85)');
      grad.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w.x - 40, 175);
      ctx.quadraticCurveTo(w.x + 48, 260, w.x - 40, 345);
      ctx.lineTo(w.x - 65, 345);
      ctx.quadraticCurveTo(w.x + 12, 260, w.x - 65, 175);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 12. Slash Arcs, Rings, Lightnings, Particles, Popups
    for (const s of this.slashes) {
      const t = s.age / s.life;
      const lw = s.lineWidth ?? 10;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(s.dir, 1);
      ctx.globalAlpha = 1 - t;
      // Outer colored aura arc
      ctx.strokeStyle = s.color;
      ctx.lineWidth = lw * (1 - t * 0.55);
      ctx.beginPath();
      ctx.arc(-8, 0, s.radius + t * 18, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();
      // Secondary accent arc for 3★+
      if (s.secondaryColor) {
        ctx.strokeStyle = s.secondaryColor;
        ctx.lineWidth = lw * 0.58 * (1 - t * 0.6);
        ctx.beginPath();
        ctx.arc(-4, 0, s.radius * 0.86 + t * 14, -Math.PI * 0.44, Math.PI * 0.44);
        ctx.stroke();
      }
      // Crisp white glowing core blade arc
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2.5, lw * 0.34) * (1 - t);
      ctx.beginPath();
      ctx.arc(-8, 0, s.radius + t * 18, -Math.PI * 0.38, Math.PI * 0.38);
      ctx.stroke();
      // Cross-slash second crescent for 4★, 5★, 6★!
      if (s.doubleArc) {
        ctx.save();
        ctx.rotate(-0.48);
        ctx.strokeStyle = s.secondaryColor ?? '#FFFFFF';
        ctx.lineWidth = lw * 0.45 * (1 - t);
        ctx.beginPath();
        ctx.arc(-10, 0, s.radius * 1.08 + t * 22, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    for (const r of this.rings) {
      const t = r.age / r.life;
      const rad = r.maxR * (0.2 + 0.8 * (1 - Math.pow(1 - t, 3)));
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.lineWidth = 4.5 * (1 - t);
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, rad, rad * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const l of this.lightnings) {
      const t = l.age / l.life;
      const alpha = Math.max(0, 1 - t * t);
      const flicker = Math.sin(l.age * 70) > -0.35 ? 1 : 0.7;
      const isGold = l.color === 'gold';
      ctx.save();
      ctx.globalAlpha = alpha * flicker;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Wide outer halo (golden for Titan Golem transformation, cyan for player skill)
      ctx.strokeStyle = isGold ? 'rgba(250, 204, 21, 0.78)' : 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = (isGold ? 28 : 22) * (1 - t * 0.35);
      ctx.beginPath();
      l.points.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();

      // Secondary luminous glow
      ctx.strokeStyle = isGold ? '#FEF08A' : '#7DD3FC';
      ctx.lineWidth = (isGold ? 13 : 10) * (1 - t * 0.3);
      ctx.stroke();

      // Bright white electric core
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = (isGold ? 5.2 : 4.2) * (1 - t * 0.25);
      ctx.stroke();

      // Forked side branches
      for (const br of l.branches) {
        ctx.strokeStyle = isGold ? 'rgba(253, 224, 71, 0.9)' : 'rgba(125, 211, 252, 0.85)';
        ctx.lineWidth = (isGold ? 7 : 6) * (1 - t * 0.4);
        ctx.beginPath();
        br.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2 * (1 - t * 0.35);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Piercing colossal laser beams (Rùa Thủ thành 6★ magma & Rùa Siêu Pháo Thủ 7★ cyber)
    for (const lb of this.laserBeams) {
      const t = lb.age / lb.life;
      const alpha = Math.max(0, 1 - t * t);
      const thickness = 1 - t * 0.58;
      const isCyber = lb.theme === 'cyber';
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';

      // Wide outer sweeping plasma aura (visually engulfs enemies along the lane!)
      ctx.strokeStyle = isCyber ? 'rgba(37, 99, 235, 0.58)' : 'rgba(220, 38, 38, 0.62)';
      ctx.lineWidth = (isCyber ? 66 : 52) * thickness;
      ctx.beginPath();
      ctx.moveTo(lb.x1, lb.y + 8);
      ctx.lineTo(lb.x2, lb.y + 8);
      ctx.stroke();

      // Secondary intense glowing beam
      ctx.strokeStyle = isCyber ? '#22D3EE' : '#FB923C';
      ctx.lineWidth = (isCyber ? 34 : 26) * thickness;
      ctx.beginPath();
      ctx.moveTo(lb.x1, lb.y + 4);
      ctx.lineTo(lb.x2, lb.y + 4);
      ctx.stroke();

      // Inner bright core stream
      ctx.strokeStyle = isCyber ? '#BAE6FD' : '#FEF08A';
      ctx.lineWidth = (isCyber ? 16 : 12) * thickness;
      ctx.stroke();

      // Incandescent white center ray
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = (isCyber ? 7 : 5.2) * thickness;
      ctx.stroke();

      // Animated sliding vertical shockwave rings along the beam length
      const len = Math.max(60, lb.x2 - lb.x1);
      const ringCount = isCyber ? 5 : 4;
      for (let k = 0; k < ringCount; k++) {
        const p = (k / ringCount + t * 1.4) % 1;
        const rx = lb.x1 + p * len;
        ctx.strokeStyle = isCyber
          ? `rgba(103, 232, 249, ${(1 - t) * 0.9})`
          : `rgba(254, 240, 138, ${(1 - t) * 0.85})`;
        ctx.lineWidth = (isCyber ? 3.8 : 3) * thickness;
        ctx.beginPath();
        ctx.ellipse(rx, lb.y + 4, (isCyber ? 9 : 7) * thickness, (isCyber ? 34 : 26) * thickness, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Glowing muzzle blast flare orb
      const mr = (isCyber ? 36 : 28) * thickness;
      const mg = ctx.createRadialGradient(lb.x1, lb.y + 4, 2, lb.x1, lb.y + 4, mr);
      mg.addColorStop(0, '#FFFFFF');
      mg.addColorStop(0.42, isCyber ? '#67E8F9' : '#FEF08A');
      mg.addColorStop(1, isCyber ? 'rgba(37, 99, 235, 0)' : 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(lb.x1, lb.y + 4, mr, 0, Math.PI * 2);
      ctx.fill();

      // Base impact flare orb
      const br = (isCyber ? 44 : 34) * thickness;
      const bg = ctx.createRadialGradient(lb.x2 - 14, lb.y + 6, 2, lb.x2 - 14, lb.y + 6, br);
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(0.45, isCyber ? '#38BDF8' : '#FB923C');
      bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(lb.x2 - 14, lb.y + 6, br, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // 12a-2. Homing Anti-Air Interceptor Missiles (6★ & 7★ passive shooting down arrows & flyers!)
    for (const m of this.aaMissiles) {
      const isCyber = m.theme === 'cyber';
      ctx.save();
      // Crisp glowing smoke/energy exhaust trail
      if (m.trail.length > 1) {
        ctx.strokeStyle = isCyber ? 'rgba(34, 211, 238, 0.65)' : 'rgba(226, 232, 240, 0.65)';
        ctx.lineWidth = isCyber ? 4.2 : 3.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.trail[0].x, m.trail[0].y);
        for (let k = 1; k < m.trail.length; k++) ctx.lineTo(m.trail[k].x, m.trail[k].y);
        ctx.stroke();
      }
      ctx.translate(m.x, m.y);
      ctx.rotate(Math.atan2(m.vy, m.vx));
      // Missile body
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-4, -3.5);
      ctx.lineTo(-7, 0);
      ctx.lineTo(-4, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Warhead tip & thruster spark
      ctx.fillStyle = isCyber ? '#22D3EE' : '#EF4444';
      ctx.fillRect(3, -2.5, 5, 5);
      ctx.fillStyle = isCyber ? '#BAE6FD' : '#FEF08A';
      ctx.beginPath();
      ctx.arc(-8, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 12b. Pixelated Nuclear Explosion (Titan Golem 7★ Summon Slam!)
    for (const ex of this.pixelExplosions) {
      const t = ex.age / ex.life;
      const alpha = t < 0.68 ? 1 : Math.max(0, 1 - (t - 0.68) / 0.32);
      const grow = 0.55 + Math.min(1, t * 2.4) * 0.65;
      const s = ex.scale * grow;
      const lift = t * 28;
      ctx.save();
      ctx.translate(ex.x, ex.y);
      ctx.globalAlpha = alpha;

      // Ground billowing grey smoke clouds left & right
      ctx.fillStyle = '#A8A29E';
      ctx.strokeStyle = '#44403C';
      ctx.lineWidth = 2;
      for (const side of [-1, 1]) {
        const cx = side * (62 + t * 44) * ex.scale;
        ctx.beginPath();
        ctx.arc(cx, -14 * s, 26 * s, 0, Math.PI * 2);
        ctx.arc(cx * 0.72, -26 * s, 22 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      // Radiating fiery orange-yellow blast spikes (matching Row 4 Nuclear Explosion sheet!)
      const spikeAngles = [-2.55, -2.15, -1.78, -1.36, -0.98, -0.58];
      for (const ang of spikeAngles) {
        const len = (78 + (Math.abs(Math.sin(ang * 5)) * 28)) * s;
        ctx.save();
        ctx.translate(0, -34 * s);
        ctx.rotate(ang);
        ctx.fillStyle = '#EA580C';
        ctx.beginPath();
        ctx.moveTo(0, -8 * s);
        ctx.lineTo(len, 0);
        ctx.lineTo(0, 8 * s);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.moveTo(0, -4 * s);
        ctx.lineTo(len * 0.78, 0);
        ctx.lineTo(0, 4 * s);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Pixel-art voxel layered mushroom cloud squares (dark red -> orange -> yellow -> white core)
      const px = Math.max(4, Math.round(10 * s));
      const drawBlock = (gx: number, gy: number, gw: number, gh: number, col: string) => {
        ctx.fillStyle = col;
        ctx.fillRect(gx * px, gy * px - lift, gw * px, gh * px);
      };
      // Outer dark crimson rim
      drawBlock(-4, -9, 8, 5, '#7F1D1D');
      drawBlock(-6, -6, 12, 4, '#991B1B');
      drawBlock(-7, -3, 14, 3, '#B91C1C');
      // Blazing orange mid shell
      drawBlock(-3, -8, 6, 4, '#EA580C');
      drawBlock(-5, -5, 10, 4, '#F97316');
      drawBlock(-6, -2, 12, 2, '#EA580C');
      // Bright yellow inner fire
      drawBlock(-2, -7, 4, 4, '#FACC15');
      drawBlock(-4, -4, 8, 3, '#FDE047');
      drawBlock(-5, -2, 10, 2, '#FACC15');
      // Incandescent pure white core
      drawBlock(-2, -4, 4, 2, '#FFFFFF');
      drawBlock(-3, -3, 6, 2, '#FEF08A');

      // Dark rock chunks shooting outward
      ctx.fillStyle = '#3B322E';
      for (let k = 0; k < 8; k++) {
        const ang = -Math.PI + (k / 7) * Math.PI;
        const dist = (32 + t * 92) * ex.scale;
        const rx = Math.cos(ang) * dist;
        const ry = Math.sin(ang) * dist * 0.72 - 20 * s;
        ctx.fillRect(rx - 4, ry - 4, 8, 7);
      }
      ctx.restore();
    }

    for (const p of this.particles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    for (const f of this.popups) {
      const alpha = Math.max(0, 1 - f.age / f.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${Math.round(16 * f.scale)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 4;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    ctx.restore(); // end world transform

    if (this.screenFlash > 0.02) {
      ctx.fillStyle = `rgba(224, 242, 254, ${this.screenFlash * 0.4})`;
      ctx.fillRect(0, 0, logicalW, logicalH);
    }

    ctx.restore();
  }

  private renderSkyLayer(ctx: CanvasRenderingContext2D, logicalW: number, logicalH: number) {
    const t = performance.now() * 0.001;
    const reducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    drawBiomeSkyBackdrop({
      ctx,
      w: logicalW,
      h: logicalH,
      groundY: 312,
      t,
      stage: this.stage,
      cameraX: this.cameraX,
      reducedMotion,
    });
  }

  private renderBiomeMidground(ctx: CanvasRenderingContext2D) {
    const t = performance.now() * 0.001;
    drawBiomeMidgroundProps({
      ctx,
      worldWidth: this.worldWidth,
      groundY: 306,
      t,
      stage: this.stage,
    });
  }

  private drawFortress(ctx: CanvasRenderingContext2D, x: number, isAlly: boolean) {
    const t = performance.now() * 0.003;
    const box = (bx: number, by: number, bw: number, bh: number, fill: string, topHi?: string) => {
      ctx.fillStyle = fill;
      ctx.fillRect(bx, by, bw, bh);
      if (topHi) {
        ctx.fillStyle = topHi;
        ctx.fillRect(bx, by, bw, Math.max(4, Math.min(9, bh * 0.2)));
      }
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.8;
      ctx.strokeRect(bx, by, bw, bh);
    };

    let hpBarY = 104;

    if (isAlly) {
      // Classic bright Stone-Brick Ally Citadel with floating Sky Beacon
      box(x - 48, 196, 96, 134, '#64748B', '#94A3B8');
      for (const bx of [-44, -13, 18]) {
        box(x + bx, 175, 26, 22, '#64748B', '#94A3B8');
      }
      box(x + 12, 255, 26, 75, '#78350F', '#B45309');
      // Blue ally crest banner
      ctx.fillStyle = '#0EA5E9';
      ctx.fillRect(x - 32, 214, 18, 34);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 32, 214, 18, 34);

      const cy = 142 + Math.sin(t) * 5;
      ctx.save();
      ctx.translate(x, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#0EA5E9';
      ctx.fillRect(-14, -14, 28, 28);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(-14, -14, 28, 28);
      ctx.restore();
    } else {
      // 10 COMPLETELY UNIQUE Biome-Specific Enemy Bases!
      switch (this.stage.biome) {
        case 'PLAINS': {
          // Dark Cobblestone Zombie Watchtower with mossy vines & red banner
          box(x - 48, 198, 96, 132, '#475569', '#64748B');
          box(x - 36, 166, 72, 34, '#334155', '#475569');
          for (const bx of [-40, -11, 18]) box(x + bx, 148, 22, 18, '#334155', '#64748B');
          // Mossy patches
          ctx.fillStyle = '#4D7C0F';
          ctx.fillRect(x + 14, 200, 26, 18);
          ctx.fillRect(x - 44, 288, 22, 22);
          // Gate & red-black banner
          box(x - 38, 256, 26, 74, '#3B281B', '#5C402C');
          box(x + 10, 216, 16, 36, '#B91C1C', '#F87171');
          hpBarY = 122;
          break;
        }
        case 'CAVE': {
          // Abandoned Mineshaft Stone Fortress with timber beams & glowing ores
          box(x - 52, 192, 104, 138, '#334155', '#475569');
          box(x - 38, 164, 76, 30, '#44403C', '#57534E');
          // Glowing diamond/gold/redstone ore blocks embedded in wall
          ctx.fillStyle = '#22D3EE';
          ctx.fillRect(x + 22, 210, 12, 12);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x - 40, 216, 11, 11);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(x + 18, 286, 12, 12);
          // Dark timber mineshaft arch doorway
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(x - 32, 250, 44, 80);
          box(x - 38, 244, 10, 86, '#78350F', '#B45309');
          box(x + 8, 244, 10, 86, '#78350F', '#B45309');
          box(x - 44, 234, 68, 12, '#92400E', '#D97706');
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(x - 36, 262, 7, 9);
          ctx.fillRect(x + 10, 262, 7, 9);
          hpBarY = 138;
          break;
        }
        case 'SWAMP': {
          // Eerie Witch Citadel on Wooden Stilts with mossy roof & bubbling emerald light
          box(x - 36, 270, 14, 60, '#2B1F16', '#5C402C');
          box(x + 22, 270, 14, 60, '#2B1F16', '#5C402C');
          box(x - 52, 200, 104, 72, '#3F362E', '#574E45');
          // Steep mossy witch hat roof
          box(x - 62, 180, 124, 22, '#263C0E', '#4D7C0F');
          box(x - 44, 158, 88, 24, '#1A2E05', '#3F6212');
          box(x - 20, 136, 40, 24, '#1A2E05', '#365314');
          // Glowing lime cauldron windows & vines
          ctx.fillStyle = '#A3E635';
          ctx.fillRect(x - 28, 220, 18, 18);
          ctx.fillRect(x + 12, 220, 18, 18);
          ctx.fillStyle = '#4D7C0F';
          for (const vx of [-56, -42, 46, 54]) ctx.fillRect(x + vx, 202, 6, 30);
          hpBarY = 112;
          break;
        }
        case 'MUSHROOM': {
          // Giant Crimson-Purple Mushroom Keep on mycelium stone
          box(x - 30, 210, 60, 120, '#E2E8F0', '#FFFFFF');
          box(x - 16, 266, 32, 64, '#4A2B50', '#7D4F85');
          // Giant domed red mushroom cap roof!
          box(x - 64, 162, 128, 52, '#DC2626', '#F87171');
          box(x - 46, 138, 92, 26, '#B91C1C', '#FCA5A5');
          // Big white mushroom spots
          ctx.fillStyle = '#FEF2F2';
          ctx.fillRect(x - 48, 174, 22, 18);
          ctx.fillRect(x + 22, 170, 20, 16);
          ctx.fillRect(x - 10, 146, 20, 14);
          // Glowing purple spore windows
          ctx.fillStyle = '#E879F9';
          ctx.fillRect(x - 22, 228, 12, 14);
          ctx.fillRect(x + 10, 228, 12, 14);
          hpBarY = 114;
          break;
        }
        case 'FOREST': {
          // Towering Pillager Outpost Fortress with birch body, dark oak roof & banners
          box(x - 46, 276, 92, 54, '#64748B', '#94A3B8');
          box(x - 40, 202, 80, 76, '#D6C39A', '#FEF3C7');
          box(x - 48, 174, 14, 106, '#3B281B', '#5C402C');
          box(x + 34, 174, 14, 106, '#3B281B', '#5C402C');
          box(x - 56, 186, 112, 16, '#5C402C', '#78523A');
          // Steep dark oak pagoda roof
          box(x - 62, 164, 124, 22, '#3B281B', '#5C402C');
          box(x - 42, 142, 84, 22, '#2D1E14', '#4A3222');
          box(x - 22, 126, 44, 18, '#2D1E14', '#5C402C');
          // Door + glowing eyes + Pillager banners
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(x - 14, 286, 28, 44);
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(x - 22, 224, 12, 14);
          ctx.fillRect(x + 10, 224, 12, 14);
          for (const bx of [-44, 34]) {
            ctx.fillStyle = '#334155';
            ctx.fillRect(x + bx, 202, 10, 28);
            ctx.fillStyle = '#E2E8F0';
            ctx.fillRect(x + bx + 2, 206, 6, 6);
          }
          hpBarY = 104;
          break;
        }
        case 'DESERT': {
          // Stepped Sandstone Pyramid Temple with orange terracotta glyph
          box(x - 64, 250, 128, 80, '#D97706', '#FCD34D');
          box(x - 46, 198, 92, 54, '#EAB308', '#FEF08A');
          box(x - 28, 156, 56, 44, '#FACC15', '#FEF9C3');
          // Orange desert temple ankh glyph
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(x - 16, 210, 32, 10);
          ctx.fillRect(x - 9, 202, 18, 30);
          // Dark tomb doorway
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(x - 18, 268, 36, 62);
          // Corner fire braziers
          ctx.fillStyle = '#F97316';
          ctx.fillRect(x - 54, 238, 12, 12);
          ctx.fillRect(x + 42, 238, 12, 12);
          hpBarY = 132;
          break;
        }
        case 'BADLANDS': {
          // Striped Terracotta Mesa Gold-Mine Stronghold
          box(x - 56, 186, 112, 144, '#9A3412', '#FB923C');
          // Terracotta clay stripes
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x - 54, 210, 108, 14);
          ctx.fillStyle = '#FEF3C7';
          ctx.fillRect(x - 54, 236, 108, 10);
          ctx.fillStyle = '#7C2D12';
          ctx.fillRect(x - 54, 264, 108, 12);
          // Stepped flat mesa crown with exposed gold ore
          box(x - 40, 156, 80, 32, '#B45309', '#FDE68A');
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x - 26, 166, 14, 12);
          ctx.fillRect(x + 12, 168, 14, 12);
          // Dark-oak gold mine gate
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(x - 24, 262, 48, 68);
          box(x - 32, 254, 10, 76, '#451A03', '#78350F');
          box(x + 22, 254, 10, 76, '#451A03', '#78350F');
          box(x - 36, 246, 72, 12, '#78350F', '#D97706');
          hpBarY = 132;
          break;
        }
        case 'SNOW': {
          // Snow-Capped Alpine Citadel with blue-ice battlements & golden hearth
          box(x - 50, 198, 100, 132, '#64748B', '#F8FAFC');
          box(x - 54, 190, 108, 18, '#F8FAFC', '#FFFFFF');
          for (const bx of [-48, -14, 20]) {
            box(x + bx, 164, 28, 28, '#94A3B8', '#FFFFFF');
          }
          // Glowing frost-blue side windows & warm hearth door
          ctx.fillStyle = '#7DD3FC';
          ctx.fillRect(x - 34, 222, 14, 18);
          ctx.fillRect(x + 20, 222, 14, 18);
          box(x - 16, 262, 32, 68, '#78350F', '#B45309');
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(x - 8, 276, 16, 14);
          hpBarY = 136;
          break;
        }
        case 'ICE_CAVE': {
          // Faceted Glacial Ice Spire Palace
          box(x - 50, 206, 100, 124, '#0284C7', '#7DD3FC');
          box(x - 30, 150, 60, 180, '#0EA5E9', '#BAE6FD');
          box(x - 12, 122, 24, 30, '#38BDF8', '#ECFEFF');
          // Side ice turrets
          box(x - 58, 178, 22, 42, '#0369A1', '#7DD3FC');
          box(x + 36, 178, 22, 42, '#0369A1', '#7DD3FC');
          // Glowing cyan frost core door
          ctx.fillStyle = '#ECFEFF';
          ctx.fillRect(x - 14, 258, 28, 72);
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(x - 8, 266, 16, 56);
          hpBarY = 98;
          break;
        }
        case 'OCEAN': {
          // Majestic Prismarine Ocean Monument with golden Sea Lanterns!
          box(x - 62, 234, 124, 96, '#0F766E', '#2DD4BF');
          box(x - 42, 188, 84, 48, '#0D9488', '#5EEAD4');
          box(x - 20, 154, 40, 36, '#14B8A6', '#99F6E4');
          // Dark arched underwater pillars
          ctx.fillStyle = '#042F2E';
          for (const px of [-48, -16, 16, 38]) ctx.fillRect(x + px, 258, 14, 72);
          // Warm pulsing Sea Lantern windows
          const glowAlpha = 0.72 + Math.sin(t * 2) * 0.25;
          ctx.fillStyle = `rgba(254, 240, 138, ${glowAlpha.toFixed(2)})`;
          ctx.fillRect(x - 10, 166, 20, 16);
          ctx.fillRect(x - 28, 202, 14, 14);
          ctx.fillRect(x + 14, 202, 14, 14);
          hpBarY = 128;
          break;
        }
      }
    }

    // Direct Fortress HP Bar + Numeric Readout right above the base
    const hp = isAlly ? Math.ceil(this.allyBaseHp) : Math.ceil(this.enemyBaseHp);
    const maxHp = isAlly ? this.allyBaseMaxHp : this.enemyBaseMaxHp;
    const pct = Math.max(0, Math.min(1, hp / maxHp));
    const bw = 96;
    const barY = hpBarY;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x - bw / 2 - 2, barY - 2, bw + 4, 12);
    ctx.fillStyle = isAlly ? '#38BDF8' : '#F43F5E';
    ctx.fillRect(x - bw / 2, barY, bw * pct, 8);

    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3.5;
    const label = `${hp.toLocaleString()} / ${maxHp.toLocaleString()}`;
    ctx.strokeText(label, x, barY - 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, x, barY - 6);
  }

  private syncHud() {
    const cfg = this.getEffectiveMineralCfg();
    const boss = this.actors.find((a) => a.isBoss && a.hp > 0);
    const allyCount = this.actors.filter((a) => a.isAlly && a.hp > 0).length;
    const enemyCount = this.actors.filter((a) => !a.isAlly && a.hp > 0).length;

    this.callbacks.onHudUpdate({
      elapsed: this.elapsed,
      mineral: Math.floor(this.mineral),
      maxMineral: cfg.maxMineral,
      mineralTier: this.mineralTier,
      mineralUpgradeCost: cfg.upgradeCost,
      maxMineralTier: cfg.maxTier,
      allyBaseHp: Math.ceil(this.allyBaseHp),
      allyBaseMaxHp: this.allyBaseMaxHp,
      enemyBaseHp: Math.ceil(this.enemyBaseHp),
      enemyBaseMaxHp: this.enemyBaseMaxHp,
      unitCooldowns: { ...this.unitCooldowns },
      skillCooldowns: { ...this.skillCooldowns },
      kills: this.kills,
      goldEarned: this.goldEarned,
      speedMultiplier: this.speedMultiplier,
      allyCount,
      enemyCount,
      distanceLevel: this.distanceLevel,
      zoomedOut: this.zoomedOut,
      bossActive: Boolean(boss),
      bossName: boss?.name,
      bossHpRatio: boss ? boss.hp / boss.maxHp : undefined,
      buffDmgActive: this.buffDmgActive,
      buffAtkSpeedActive: this.buffAtkSpeedActive,
      lightningBuffBought: this.lightningBuffBought,
      freeLightningCharges: this.freeLightningCharges,
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.cleanupEvents();
  }
}
