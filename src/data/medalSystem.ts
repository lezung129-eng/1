import { StageMedal } from '../types/game';
import { getStageMedalKey } from './gameData';

export type MedalStatType =
  | 'mineral_rate'
  | 'mineral_cap'
  | 'tnt_cd'
  | 'tnt_dmg'
  | 'base_hp'
  | 'unit_ap'
  | 'unit_hp'
  | 'unit_cd'
  | 'gold_gain'
  | 'exp_gain'
  | 'unit_cost_red';

export interface MedalStatMeta {
  id: MedalStatType;
  label: string;
  shortLabel: string;
  isPercent: boolean;
  base: number;
  flatScale: number;
  suffix: string;
  capNote?: string;
}

export const MEDAL_STAT_ORDER: MedalStatType[] = [
  'mineral_rate',
  'mineral_cap',
  'tnt_cd',
  'tnt_dmg',
  'base_hp',
  'unit_ap',
  'unit_hp',
  'unit_cd',
  'gold_gain',
  'exp_gain',
  'unit_cost_red',
];

export const MEDAL_STAT_META: Record<MedalStatType, MedalStatMeta> = {
  mineral_rate: {
    id: 'mineral_rate',
    label: 'Tốc độ sản xuất khoáng',
    shortLabel: 'Tốc khoáng',
    isPercent: false,
    base: 1.0,
    flatScale: 1.0,
    suffix: '/s',
  },
  mineral_cap: {
    id: 'mineral_cap',
    label: 'Khoáng tối đa',
    shortLabel: 'Khoáng max',
    isPercent: false,
    base: 1.0,
    flatScale: 25,
    suffix: '',
  },
  tnt_cd: {
    id: 'tnt_cd',
    label: 'Tốc độ hồi TNT',
    shortLabel: 'Hồi TNT',
    isPercent: true,
    base: 1.0,
    flatScale: 1,
    suffix: '%',
    capNote: 'Tối thiểu 8s / 55% gốc',
  },
  tnt_dmg: {
    id: 'tnt_dmg',
    label: 'Dame TNT',
    shortLabel: 'Dame TNT',
    isPercent: false,
    base: 2.0,
    flatScale: 18,
    suffix: '',
  },
  base_hp: {
    id: 'base_hp',
    label: 'Máu nhà chính',
    shortLabel: 'Máu nhà',
    isPercent: false,
    base: 2.0,
    flatScale: 40,
    suffix: '',
  },
  unit_ap: {
    id: 'unit_ap',
    label: 'AP nhân vật',
    shortLabel: 'AP lính',
    isPercent: true,
    base: 1.5,
    flatScale: 1,
    suffix: '%',
  },
  unit_hp: {
    id: 'unit_hp',
    label: 'Máu nhân vật',
    shortLabel: 'Máu lính',
    isPercent: true,
    base: 1.5,
    flatScale: 1,
    suffix: '%',
  },
  unit_cd: {
    id: 'unit_cd',
    label: 'Tốc độ hồi nhân vật',
    shortLabel: 'Hồi lính',
    isPercent: true,
    base: 1.0,
    flatScale: 1,
    suffix: '%',
    capNote: 'Tối thiểu 55% gốc',
  },
  gold_gain: {
    id: 'gold_gain',
    label: 'Tăng vàng nhận được',
    shortLabel: 'Vàng nhận',
    isPercent: true,
    base: 2.0,
    flatScale: 1,
    suffix: '%',
  },
  exp_gain: {
    id: 'exp_gain',
    label: 'Tăng EXP người chơi',
    shortLabel: 'EXP nhận',
    isPercent: true,
    base: 2.0,
    flatScale: 1,
    suffix: '%',
  },
  unit_cost_red: {
    id: 'unit_cost_red',
    label: 'Giảm khoáng nhân vật',
    shortLabel: 'Giảm giá',
    isPercent: true,
    base: 0.5,
    flatScale: 1,
    suffix: '%',
    capNote: 'Tối đa 22%',
  },
};

export const CHAPTER_ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'] as const;

export function getMedalPowerContribution(medal: StageMedal): number {
  if (medal === 'gold') return 20;
  if (medal === 'iron') return 10;
  if (medal === 'bronze') return 5;
  return 0;
}

/** Step_Chapter(c) = 0.5 + 0.25 * (c - 1)  (I: 0.50 -> V: 1.50 -> X: 2.75) */
export function getChapterStep(chapter: number): number {
  return 0.5 + 0.25 * (chapter - 1);
}

export interface MedalRowConfig {
  index: number; // 0..39
  chapter: number; // 1..10
  rowInChapter: number; // 1..4
  stageRange: [number, number]; // global 1-indexed [start, end]
  mapId: number; // 1..10
  subStages: [number, number, number, number, number];
  statType: MedalStatType;
  kIndex: number; // 1..N occurrence of statType across all 40 rows
  buffValue: number; // flat rounded integer OR % value
  isPercent: boolean;
}

const CHAPTER_ROW_TYPES: MedalStatType[][] = [
  ['mineral_rate', 'mineral_cap', 'gold_gain', 'exp_gain'],       // I   (001-020)
  ['base_hp', 'unit_hp', 'unit_cost_red', 'gold_gain'],           // II  (021-040)
  ['tnt_dmg', 'tnt_cd', 'unit_ap', 'exp_gain'],                   // III (041-060)
  ['unit_cd', 'mineral_rate', 'unit_hp', 'gold_gain'],            // IV  (061-080)
  ['unit_ap', 'tnt_dmg', 'mineral_cap', 'exp_gain'],              // V   (081-100)
  ['unit_hp', 'base_hp', 'unit_cost_red', 'unit_cd'],             // VI  (101-120)
  ['gold_gain', 'exp_gain', 'mineral_rate', 'tnt_cd'],            // VII (121-140)
  ['tnt_dmg', 'unit_ap', 'mineral_cap', 'unit_cost_red'],         // VIII(141-160)
  ['unit_cd', 'tnt_cd', 'unit_ap', 'unit_hp'],                    // IX  (161-180)
  ['unit_ap', 'base_hp', 'unit_cost_red', 'gold_gain'],           // X   (181-200)
];

/** Exact 40-element configuration array across 10 Chapters I–X (200 stages). */
export const MEDAL_ROW_CONFIGS: MedalRowConfig[] = (() => {
  const counts: Record<MedalStatType, number> = {
    mineral_rate: 0,
    mineral_cap: 0,
    tnt_cd: 0,
    tnt_dmg: 0,
    base_hp: 0,
    unit_ap: 0,
    unit_hp: 0,
    unit_cd: 0,
    gold_gain: 0,
    exp_gain: 0,
    unit_cost_red: 0,
  };
  const rows: MedalRowConfig[] = [];
  for (let c = 1; c <= 10; c++) {
    const types = CHAPTER_ROW_TYPES[c - 1];
    const step = getChapterStep(c);
    for (let r = 1; r <= 4; r++) {
      const statType = types[r - 1];
      counts[statType] += 1;
      const kIndex = counts[statType];
      const meta = MEDAL_STAT_META[statType];
      const rawVal = meta.base + step * kIndex;
      const buffValue = meta.isPercent
        ? Math.round(rawVal * 100) / 100
        : Math.round(rawVal * meta.flatScale);
      const startGlobal = (c - 1) * 20 + (r - 1) * 5 + 1;
      const subBase = (r - 1) * 5;
      rows.push({
        index: rows.length,
        chapter: c,
        rowInChapter: r,
        stageRange: [startGlobal, startGlobal + 4],
        mapId: c,
        subStages: [subBase + 1, subBase + 2, subBase + 3, subBase + 4, subBase + 5],
        statType,
        kIndex,
        buffValue,
        isPercent: meta.isPercent,
      });
    }
  }
  return rows;
})();

export interface MedalRowEvaluation {
  config: MedalRowConfig;
  medals: [StageMedal, StageMedal, StageMedal, StageMedal, StageMedal];
  active: boolean; // false if ANY stage in row is 'none' (X)
  powerPct: number; // 0 if inactive, else 25..100
  effectiveValue: number;
}

export interface AggregatedMedalBuffs {
  mineralRateFlat: number;
  mineralCapFlat: number;
  baseHpFlat: number;
  tntDmgFlat: number;
  tntCdRedPct: number; // clamped <= 45% (also enforce >= 8s in applyTntCdMedal)
  unitApPct: number;
  unitHpPct: number;
  unitCdRedPct: number; // clamped <= 45% (min 55% original CD)
  unitCdMult: number; // clamped >= 0.55
  goldGainPct: number;
  expGainPct: number;
  unitCostRedPct: number; // clamped <= 22%
  activatedRowsCount: number;
  pvpScale: number;
}

export function evaluateMedalRow(
  config: MedalRowConfig,
  stageMedals: Record<string, StageMedal> | undefined
): MedalRowEvaluation {
  const medals: [StageMedal, StageMedal, StageMedal, StageMedal, StageMedal] = [
    stageMedals?.[getStageMedalKey(config.mapId, config.subStages[0])] ?? 'none',
    stageMedals?.[getStageMedalKey(config.mapId, config.subStages[1])] ?? 'none',
    stageMedals?.[getStageMedalKey(config.mapId, config.subStages[2])] ?? 'none',
    stageMedals?.[getStageMedalKey(config.mapId, config.subStages[3])] ?? 'none',
    stageMedals?.[getStageMedalKey(config.mapId, config.subStages[4])] ?? 'none',
  ];

  // Strict rule: even 4 golds + 1 X ('none') => NOT activated (0%)
  const hasMissing = medals.some((m) => m === 'none');
  if (hasMissing) {
    return { config, medals, active: false, powerPct: 0, effectiveValue: 0 };
  }

  const powerPct = medals.reduce((sum, m) => sum + getMedalPowerContribution(m), 0);
  const ratio = powerPct / 100;
  const effectiveValue = config.isPercent
    ? Math.round(config.buffValue * ratio * 100) / 100
    : Math.round(config.buffValue * ratio);

  return { config, medals, active: true, powerPct, effectiveValue };
}

/**
 * Sum all 40 rows in exact order I->X and apply final safe clamps.
 * Pass `{ pvp: true }` to halve buffs (default `pvpScale = 0.5`) in PvP mode.
 */
export function computeMedalBuffs(
  stageMedals: Record<string, StageMedal> | undefined,
  options?: { pvp?: boolean; pvpScale?: number }
): AggregatedMedalBuffs {
  const pvpScale = options?.pvp ? (options.pvpScale ?? 0.5) : 1;

  let mineralRateFlat = 0;
  let mineralCapFlat = 0;
  let baseHpFlat = 0;
  let tntDmgFlat = 0;
  let rawTntCdPct = 0;
  let unitApPct = 0;
  let unitHpPct = 0;
  let rawUnitCdPct = 0;
  let goldGainPct = 0;
  let expGainPct = 0;
  let rawUnitCostRedPct = 0;
  let activatedRowsCount = 0;

  // Iterate strictly in order through the 40 rows
  for (let i = 0; i < MEDAL_ROW_CONFIGS.length; i++) {
    const ev = evaluateMedalRow(MEDAL_ROW_CONFIGS[i], stageMedals);
    if (!ev.active) continue;
    activatedRowsCount += 1;
    const v = ev.effectiveValue;
    switch (ev.config.statType) {
      case 'mineral_rate':
        mineralRateFlat += v;
        break;
      case 'mineral_cap':
        mineralCapFlat += v;
        break;
      case 'base_hp':
        baseHpFlat += v;
        break;
      case 'tnt_dmg':
        tntDmgFlat += v;
        break;
      case 'tnt_cd':
        rawTntCdPct += v;
        break;
      case 'unit_ap':
        unitApPct += v;
        break;
      case 'unit_hp':
        unitHpPct += v;
        break;
      case 'unit_cd':
        rawUnitCdPct += v;
        break;
      case 'gold_gain':
        goldGainPct += v;
        break;
      case 'exp_gain':
        expGainPct += v;
        break;
      case 'unit_cost_red':
        rawUnitCostRedPct += v;
        break;
    }
  }

  // Apply pvpScale and final safety clamps
  const scaledCostRed = Math.min(22, rawUnitCostRedPct * pvpScale);
  const scaledUnitCdPct = Math.min(45, rawUnitCdPct * pvpScale);
  const scaledTntCdPct = Math.min(45, rawTntCdPct * pvpScale);

  return {
    mineralRateFlat: Math.round(mineralRateFlat * pvpScale),
    mineralCapFlat: Math.round(mineralCapFlat * pvpScale),
    baseHpFlat: Math.round(baseHpFlat * pvpScale),
    tntDmgFlat: Math.round(tntDmgFlat * pvpScale),
    tntCdRedPct: Math.round(scaledTntCdPct * 100) / 100,
    unitApPct: Math.round(unitApPct * pvpScale * 100) / 100,
    unitHpPct: Math.round(unitHpPct * pvpScale * 100) / 100,
    unitCdRedPct: Math.round(scaledUnitCdPct * 100) / 100,
    unitCdMult: Math.max(0.55, 1 - scaledUnitCdPct / 100),
    goldGainPct: Math.round(goldGainPct * pvpScale * 100) / 100,
    expGainPct: Math.round(expGainPct * pvpScale * 100) / 100,
    unitCostRedPct: Math.round(scaledCostRed * 100) / 100,
    activatedRowsCount,
    pvpScale,
  };
}

export function applyTntCdMedal(baseCd: number, buffs: AggregatedMedalBuffs): number {
  const minByPct = baseCd * 0.55;
  const reduced = baseCd * (1 - buffs.tntCdRedPct / 100);
  return Math.max(baseCd < 8 ? minByPct : 8, minByPct, reduced);
}

export function applyUnitCdMedal(baseCd: number, buffs: AggregatedMedalBuffs): number {
  return Math.max(baseCd * 0.55, baseCd * buffs.unitCdMult);
}

export function applyUnitCostMedal(baseCost: number, buffs: AggregatedMedalBuffs): number {
  return Math.max(1, Math.round(baseCost * (1 - buffs.unitCostRedPct / 100)));
}

export function formatMedalStatValue(statType: MedalStatType, value: number): string {
  const meta = MEDAL_STAT_META[statType];
  if (meta.isPercent) {
    const clean = Number.isInteger(value) ? `${value}` : value.toFixed(1).replace(/\.0$/, '');
    if (statType === 'tnt_cd' || statType === 'unit_cd' || statType === 'unit_cost_red') {
      return `-${clean}%`;
    }
    return `+${clean}%`;
  }
  return `+${Math.round(value).toLocaleString()}${meta.suffix}`;
}

export function getMedalBuffSummaryValue(
  statType: MedalStatType,
  buffs: AggregatedMedalBuffs
): string {
  switch (statType) {
    case 'mineral_rate':
      return formatMedalStatValue(statType, buffs.mineralRateFlat);
    case 'mineral_cap':
      return formatMedalStatValue(statType, buffs.mineralCapFlat);
    case 'base_hp':
      return formatMedalStatValue(statType, buffs.baseHpFlat);
    case 'tnt_dmg':
      return formatMedalStatValue(statType, buffs.tntDmgFlat);
    case 'tnt_cd':
      return formatMedalStatValue(statType, buffs.tntCdRedPct);
    case 'unit_ap':
      return formatMedalStatValue(statType, buffs.unitApPct);
    case 'unit_hp':
      return formatMedalStatValue(statType, buffs.unitHpPct);
    case 'unit_cd':
      return formatMedalStatValue(statType, buffs.unitCdRedPct);
    case 'gold_gain':
      return formatMedalStatValue(statType, buffs.goldGainPct);
    case 'exp_gain':
      return formatMedalStatValue(statType, buffs.expGainPct);
    case 'unit_cost_red':
      return formatMedalStatValue(statType, buffs.unitCostRedPct);
  }
}
