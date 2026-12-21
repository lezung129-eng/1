import {
  DistanceLevel,
  EnemyDefinition,
  EnemyId,
  OwnedCard,
  PeriodQuestDefinition,
  PlayerProgress,
  PlayerQuestState,
  QuestDefinition,
  Rarity,
  SkillDefinition,
  StageDefinition,
  StageMedal,
  StageWaveEntry,
  SummonCurrency,
  SummonTier,
  UnitDefinition,
  UnitId,
} from '../types/game';

/** Bản test phát triển: đặt giá xuất trận cố định 100 và luôn đảm bảo kho đủ mọi tướng 1★–7★. */
export const DEV_TEST_MODE = true;
export const DEV_TEST_DEPLOY_COST = 100;

export const RARITY_COLORS: Record<
  Rarity,
  { text: string; border: string; bg: string; label: string; stars: number }
> = {
  COMMON: { text: '#94A3B8', border: '#64748B', bg: '#334155', label: 'Thường', stars: 1 },
  RARE: { text: '#0284C7', border: '#0284C7', bg: '#0C4A6E', label: 'Hiếm', stars: 2 },
  EPIC: { text: '#9333EA', border: '#9333EA', bg: '#581C87', label: 'Sử Thi', stars: 3 },
  LEGENDARY: { text: '#D97706', border: '#D97706', bg: '#78350F', label: 'Huyền Thoại', stars: 5 },
};

export interface SummonPackDef {
  tier: SummonTier;
  title: string;
  starsLabel: string;
  minStar: number;
  maxStar: number;
  currency: SummonCurrency;
  cost: number;
  cardCount: number;
  /** Exact probability weights summing to 100 */
  starWeights: { star: number; weight: number }[];
  /** Distinct foil pack theme classes */
  packBg: string;
  packBorder: string;
  foilStripe: string;
  sealBg: string;
  footerBg: string;
  glowColor: string;
  badgeText?: string;
  /** 4 example portraits showing representative heroes in the star range */
  previewUnits: { unitId: UnitId; star: number }[];
}

export const SUMMON_BANNERS: SummonPackDef[] = [
  {
    tier: 'FREE_DAILY',
    title: 'GÓI NGÀY',
    starsLabel: '1–3★',
    minStar: 1,
    maxStar: 3,
    currency: 'FREE',
    cost: 0,
    cardCount: 1,
    starWeights: [
      { star: 1, weight: 50 },
      { star: 2, weight: 40 },
      { star: 3, weight: 10 },
    ],
    packBg: 'from-[#34D399] via-[#059669] to-[#064E3B]',
    packBorder: 'border-[#A7F3D0]',
    foilStripe: 'from-emerald-100/55 via-teal-200/20 to-transparent',
    sealBg: 'bg-[#022C22]',
    footerBg: 'bg-gradient-to-b from-emerald-500 to-emerald-700',
    glowColor: '#34D399',
    previewUnits: [
      { unitId: 'rua', star: 1 },
      { unitId: 'rua_sat', star: 2 },
      { unitId: 'rua_lon', star: 3 },
      { unitId: 'golem_lut', star: 3 },
    ],
  },
  {
    tier: 'KC_10',
    title: 'CƠ BẢN',
    starsLabel: '1–3★',
    minStar: 1,
    maxStar: 3,
    currency: 'DIAMOND',
    cost: 10,
    cardCount: 1,
    starWeights: [
      { star: 1, weight: 30 },
      { star: 2, weight: 50 },
      { star: 3, weight: 20 },
    ],
    packBg: 'from-[#38BDF8] via-[#0284C7] to-[#1E3A8A]',
    packBorder: 'border-[#BAE6FD]',
    foilStripe: 'from-sky-100/55 via-cyan-200/25 to-transparent',
    sealBg: 'bg-[#0C4A6E]',
    footerBg: 'bg-gradient-to-b from-sky-500 to-blue-700',
    glowColor: '#38BDF8',
    previewUnits: [
      { unitId: 'rua', star: 1 },
      { unitId: 'rua_sat', star: 2 },
      { unitId: 'rua_lon', star: 3 },
      { unitId: 'golem_lut', star: 3 },
    ],
  },
  {
    tier: 'KC_20',
    title: 'MỞ RỘNG',
    starsLabel: '1–5★',
    minStar: 1,
    maxStar: 5,
    currency: 'DIAMOND',
    cost: 20,
    cardCount: 1,
    starWeights: [
      { star: 5, weight: 8 },
      { star: 4, weight: 17 },
      { star: 3, weight: 35 },
      { star: 2, weight: 20 },
      { star: 1, weight: 20 },
    ],
    packBg: 'from-[#E879F9] via-[#9333EA] to-[#3B0764]',
    packBorder: 'border-[#F5D0FE]',
    foilStripe: 'from-fuchsia-100/55 via-violet-300/25 to-transparent',
    sealBg: 'bg-[#3B0764]',
    footerBg: 'bg-gradient-to-b from-fuchsia-500 to-purple-800',
    glowColor: '#E879F9',
    previewUnits: [
      { unitId: 'rua_lon', star: 3 },
      { unitId: 'rua_vang', star: 4 },
      { unitId: 'rua_luc_si', star: 5 },
      { unitId: 'golem_mecha', star: 5 },
    ],
  },
  {
    tier: 'KC_30',
    title: 'CAO CẤP',
    starsLabel: '3–5★',
    minStar: 3,
    maxStar: 5,
    currency: 'DIAMOND',
    cost: 30,
    cardCount: 1,
    starWeights: [
      { star: 5, weight: 15 },
      { star: 4, weight: 35 },
      { star: 3, weight: 50 },
    ],
    packBg: 'from-[#FB7185] via-[#E11D48] to-[#4C0519]',
    packBorder: 'border-[#FECDD3]',
    foilStripe: 'from-rose-100/55 via-amber-200/25 to-transparent',
    sealBg: 'bg-[#4C0519]',
    footerBg: 'bg-gradient-to-b from-rose-500 to-red-800',
    glowColor: '#FB7185',
    previewUnits: [
      { unitId: 'rua_lon', star: 3 },
      { unitId: 'golem_lanh_lan', star: 4 },
      { unitId: 'rua_luc_si', star: 5 },
      { unitId: 'golem_mecha', star: 5 },
    ],
  },
  {
    tier: 'KC_150_COMBO',
    title: 'GÓI x6',
    starsLabel: '3–5★',
    minStar: 3,
    maxStar: 5,
    currency: 'DIAMOND',
    cost: 150,
    cardCount: 6,
    starWeights: [
      { star: 5, weight: 15 },
      { star: 4, weight: 35 },
      { star: 3, weight: 50 },
    ],
    packBg: 'from-[#FDE047] via-[#F97316] to-[#7C2D12]',
    packBorder: 'border-[#FEF08A]',
    foilStripe: 'from-yellow-100/65 via-amber-200/30 to-transparent',
    sealBg: 'bg-[#431407]',
    footerBg: 'bg-gradient-to-b from-amber-400 to-orange-700',
    glowColor: '#FACC15',
    previewUnits: [
      { unitId: 'rua_vang', star: 4 },
      { unitId: 'golem_lanh_lan', star: 4 },
      { unitId: 'golem_mecha', star: 5 },
      { unitId: 'titan_golem', star: 6 },
    ],
  },
  {
    tier: 'NETHER_6STAR',
    title: 'ĐẶC BIỆT 6★',
    starsLabel: '6★',
    minStar: 6,
    maxStar: 6,
    currency: 'NETHERITE',
    cost: 150,
    cardCount: 1,
    starWeights: [{ star: 6, weight: 100 }],
    packBg: 'from-[#475569] via-[#5B21B6] to-[#0F172A]',
    packBorder: 'border-[#7DD3FC]',
    foilStripe: 'from-cyan-200/50 via-violet-300/30 to-transparent',
    sealBg: 'bg-[#090D16]',
    footerBg: 'bg-gradient-to-b from-violet-600 to-slate-900',
    glowColor: '#38BDF8',
    previewUnits: [
      { unitId: 'bom', star: 6 },
      { unitId: 'titan_golem', star: 6 },
      { unitId: 'bom', star: 6 },
      { unitId: 'titan_golem', star: 6 },
    ],
  },
];

export function getTodayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isDailyFreeSummonAvailable(lastFreeSummonDate?: string): boolean {
  return (lastFreeSummonDate || '') !== getTodayDateKey();
}

export function getMsUntilNextDay(now = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, next.getTime() - now.getTime());
}

/** Repeat purchase discount is strictly 10% off base cost and never stacks. */
export function getSummonRepeatCost(pack: SummonPackDef): number {
  if (pack.currency === 'FREE' || pack.cost <= 0) return 0;
  return Math.max(1, Math.round(pack.cost * 0.9));
}

export function rollSummonStar(pack: SummonPackDef): number {
  const total = pack.starWeights.reduce((acc, item) => acc + item.weight, 0);
  if (total <= 0) return pack.minStar;
  let r = Math.random() * total;
  for (const item of pack.starWeights) {
    r -= item.weight;
    if (r <= 0) return item.star;
  }
  return pack.starWeights[pack.starWeights.length - 1]?.star ?? pack.minStar;
}

/* ==================== ALLY CHARACTERS ==================== */
export const UNIT_DEFINITIONS: Record<UnitId, UnitDefinition> = {
  rua: {
    id: 'rua',
    name: 'Rùa',
    role: 'Rùa 1 sao · Đỡ đòn',
    rarity: 'COMMON',
    maxStar: 1,
    isRanged: false,
    cost: 40,
    cooldown: 9,
    hp: 50,
    damage: 2,
    range: 30,
    speed: 40,
    attackRate: 1,
    aoeRadius: 0,
    knockback: 10,
    critChance: 0.05,
    accentColor: '#4ADE80',
    description:
      'Lấy ý tưởng từ Rùa Minecraft: mai xanh rêu bền bỉ tuyến đầu, xoay người gây sát thương đơn bằng 100% công.',
    stars: [
      {
        star: 1,
        starName: 'Rùa',
        appearance: 'Rùa Minecraft 1★',
        archetypeLabel: 'Đỡ đòn',
        deployCost: { base: 40, growth: 20 },
        atk: { base: 2, growth: 0.56 },
        hp: { base: 50, growth: 16 },
        special: 'Không',
        skillDesc: 'Cắn đơn mục tiêu bằng 100% công',
        attackType: 'Đơn mục tiêu',
        cooldownSec: 9,
        speed: 5,
        range: 1,
        atkSpeed: 1,
        attackIntervalSec: 1,
        maxLevel: 20,
        aoeUnits: 0,
        aoeRadiusPx: 0,
        sizeUnits: 1,
        visualScale: 0.94,
        knockback: 10,
      },
    ],
  },
  rua_sat: {
    id: 'rua_sat',
    name: 'Rùa Sắt',
    role: 'Rùa 2 sao · Tấn công',
    rarity: 'RARE',
    maxStar: 2,
    isRanged: false,
    cost: 90,
    cooldown: 18,
    hp: 190,
    damage: 11,
    range: 30,
    speed: 40,
    attackRate: 1,
    aoeRadius: 0,
    knockback: 14,
    critChance: 0.08,
    accentColor: '#94A3B8',
    description:
      'Rùa mai sắt cứng cáp chuyên tấn công đơn mục tiêu bằng đòn vẩy nước sắc bén gây 100% công.',
    stars: [
      {
        star: 2,
        starName: 'Rùa Sắt',
        appearance: 'Rùa mai sắt',
        archetypeLabel: 'Tấn công',
        deployCost: { base: 90, growth: 30 },
        atk: { base: 11, growth: 3.08 },
        hp: { base: 190, growth: 60.8 },
        special: 'Không',
        skillDesc: 'Cắn đơn mục tiêu bằng 100% công',
        attackType: 'Đơn mục tiêu',
        cooldownSec: 18,
        speed: 5,
        range: 1,
        atkSpeed: 1,
        attackIntervalSec: 1,
        maxLevel: 30,
        aoeUnits: 0,
        aoeRadiusPx: 0,
        sizeUnits: 1,
        visualScale: 0.96,
        knockback: 14,
      },
    ],
  },
  rua_lon: {
    id: 'rua_lon',
    name: 'Rùa lớn',
    role: 'Rùa 3 sao · Đỡ đòn',
    rarity: 'RARE',
    maxStar: 3,
    isRanged: false,
    cost: 210,
    cooldown: 42,
    hp: 520,
    damage: 55,
    range: 34,
    speed: 80,
    attackRate: 2,
    aoeRadius: 0,
    knockback: 18,
    critChance: 0.08,
    accentColor: '#10B981',
    description:
      'Rùa to mai cổ đại vững chắc tuyến đầu, xoay người hạng nặng gây 100% công đơn mục tiêu.',
    stars: [
      {
        star: 3,
        starName: 'Rùa lớn',
        appearance: 'Rùa to',
        archetypeLabel: 'Đỡ đòn',
        deployCost: { base: 210, growth: 40 },
        atk: { base: 55, growth: 15.4 },
        hp: { base: 520, growth: 166.4 },
        special: 'Không',
        skillDesc: 'Cắn đơn mục tiêu bằng 100% công',
        attackType: 'Đơn mục tiêu',
        cooldownSec: 42,
        speed: 10,
        range: 1,
        atkSpeed: 0.5,
        attackIntervalSec: 2,
        maxLevel: 40,
        aoeUnits: 0,
        aoeRadiusPx: 0,
        sizeUnits: 2,
        visualScale: 1.06,
        knockback: 18,
      },
    ],
  },
  rua_vang: {
    id: 'rua_vang',
    name: 'Rùa Vàng',
    role: 'Rùa 4 sao · Hỗ trợ',
    rarity: 'EPIC',
    maxStar: 4,
    isRanged: false,
    cost: 450,
    cooldown: 90,
    hp: 1250,
    damage: 290,
    range: 38,
    speed: 56,
    attackRate: 2,
    aoeRadius: 0,
    knockback: 22,
    critChance: 0.1,
    accentColor: '#FACC15',
    description:
      'Rùa vàng hoàng gia nạm ngọc: xuất trận cộng ngay 10% khoáng tối đa (không vượt quá 500), cắn đơn mục tiêu 100% công.',
    stars: [
      {
        star: 4,
        starName: 'Rùa Vàng',
        appearance: 'Rùa vàng',
        archetypeLabel: 'Hỗ trợ',
        deployCost: { base: 450, growth: 50 },
        atk: { base: 290, growth: 81.2 },
        hp: { base: 1250, growth: 400 },
        special: 'Xuất trận cộng 10% khoáng tối đa không vượt quá 500',
        skillDesc: 'Cắn đơn mục tiêu bằng 100% công',
        attackType: 'Đơn mục tiêu',
        cooldownSec: 90,
        speed: 7,
        range: 1,
        atkSpeed: 0.5,
        attackIntervalSec: 2,
        maxLevel: 50,
        aoeUnits: 0,
        aoeRadiusPx: 0,
        sizeUnits: 3,
        visualScale: 1.12,
        knockback: 22,
      },
    ],
  },
  rua_luc_si: {
    id: 'rua_luc_si',
    name: 'Rùa Lực Sĩ',
    role: 'Rùa 5 sao · Đỡ đòn',
    rarity: 'LEGENDARY',
    maxStar: 5,
    isRanged: false,
    cost: 910,
    cooldown: 182,
    hp: 4270,
    damage: 620,
    range: 56,
    speed: 80,
    attackRate: 3,
    aoeRadius: 40,
    knockback: 26,
    critChance: 0.1,
    accentColor: '#EF4444',
    description:
      'Rùa sumo lực sĩ tuyến đầu: nhảy dậm vào đội hình địch rồi nảy về gây 100% công phạm vi 5m, có 20% gây choáng.',
    stars: [
      {
        star: 5,
        starName: 'Rùa Lực Sĩ',
        appearance: 'Rùa sumo',
        archetypeLabel: 'Đỡ đòn',
        deployCost: { base: 910, growth: 60 },
        atk: { base: 620, growth: 173.6 },
        hp: { base: 4270, growth: 1366.4 },
        special: 'Đánh thường có 20% gây choáng phạm vi 5m',
        skillDesc: 'Nhảy vào đội hình địch xong nảy về bằng 100% công lên phạm vi 5m',
        attackType: 'Phạm vi 5m',
        cooldownSec: 182,
        speed: 10,
        range: 7,
        atkSpeed: 1 / 3,
        attackIntervalSec: 3,
        maxLevel: 60,
        aoeUnits: 5,
        aoeRadiusPx: 40,
        sizeUnits: 4,
        visualScale: 1.0,
        knockback: 26,
      },
    ],
  },
  rua_thu_thanh: {
    id: 'rua_thu_thanh',
    name: 'Rùa Thủ thành',
    role: 'Rùa 6 sao · Hỗ trợ',
    rarity: 'LEGENDARY',
    maxStar: 6,
    isRanged: true,
    cost: 1670,
    cooldown: 334,
    hp: 7090,
    damage: 930,
    range: 560,
    speed: 40,
    attackRate: 5,
    aoeRadius: 240,
    knockback: 22,
    critChance: 0.12,
    accentColor: '#F97316',
    description:
      'Cụ rùa nham thạch bắn đạn pháo cầu vồng phạm vi 30m (tầm 70m, hồi 5s). Chiêu phụ: tên lửa phòng không tự sinh bắn chặn đạn & quân bay địch theo tỉ lệ 40% (không cộng dồn).',
    stars: [
      {
        star: 6,
        starName: 'Rùa Thủ thành',
        appearance: 'Cụ rùa nham thạch lai pháo cối & phòng không',
        archetypeLabel: 'Hỗ trợ',
        deployCost: { base: 1670, growth: 70 },
        atk: { base: 930, growth: 260.4 },
        hp: { base: 7090, growth: 2268.8 },
        special: 'Chiêu phụ: Tên lửa phòng không tự sinh, tỉ lệ 40% đánh chặn đạn, quân bay & đòn đánh nhà chính (Không cộng dồn)',
        skillDesc: 'Pháo cối trên lưng bắn đạn pháo cầu vồng gây 100% công phạm vi 30m',
        attackType: 'Pháo cối 30m',
        cooldownSec: 334,
        speed: 5,
        range: 70,
        atkSpeed: 0.2,
        attackIntervalSec: 5,
        maxLevel: 70,
        aoeUnits: 30,
        aoeRadiusPx: 240,
        isRanged: true,
        sizeUnits: 5,
        visualScale: 1.08,
        knockback: 22,
      },
    ],
  },
  rua_sieu_phao_thu: {
    id: 'rua_sieu_phao_thu',
    name: 'Rùa Siêu Pháo Thủ',
    role: 'Rùa 7 sao · Hỗ trợ',
    rarity: 'LEGENDARY',
    maxStar: 7,
    isRanged: true,
    cost: 3980,
    cooldown: 796,
    hp: 24890,
    damage: 2455,
    range: 800,
    speed: 40,
    attackRate: 5,
    aoeRadius: 800,
    knockback: 28,
    critChance: 0.15,
    accentColor: '#22D3EE',
    description:
      'Rùa máy Mecha xanh dương mang siêu pháo góc cạnh bắn tia laser xuyên phá toàn bộ địch & nhà chính địch (5s/lần). Chiêu phụ: tên lửa phòng không tự sinh bắn chặn đạn & quân bay địch theo tỉ lệ 90% (không cộng dồn).',
    stars: [
      {
        star: 7,
        starName: 'Rùa Siêu Pháo Thủ',
        appearance: 'Rùa máy Mecha xanh dương siêu pháo góc cạnh',
        archetypeLabel: 'Hỗ trợ',
        deployCost: { base: 3980, growth: 80 },
        atk: { base: 2455, growth: 687.4 },
        hp: { base: 24890, growth: 7964.8 },
        special: 'Chiêu phụ: Tên lửa phòng không tự sinh, tỉ lệ 90% đánh chặn đạn, quân bay & đòn đánh nhà chính (Không cộng dồn)',
        skillDesc: 'Siêu pháo góc cạnh phía trước tụ lực 5s bắn laser xuyên toàn bộ phe địch và nhà chính địch bằng 100% công',
        attackType: 'Laser xuyên toàn tuyến',
        cooldownSec: 796,
        speed: 5,
        range: 100,
        atkSpeed: 0.2,
        attackIntervalSec: 5,
        maxLevel: 80,
        aoeUnits: 100,
        aoeRadiusPx: 800,
        isRanged: true,
        sizeUnits: 7,
        visualScale: 1.15,
        knockback: 28,
      },
    ],
  },
  golem_lut: {
    id: 'golem_lut',
    name: 'Golem Lứt',
    role: 'Golem 3 sao · Đỡ đòn',
    rarity: 'RARE',
    maxStar: 3,
    isRanged: false,
    cost: 410,
    cooldown: 82,
    hp: 310,
    damage: 62,
    range: 34,
    speed: 40,
    attackRate: 3,
    aoeRadius: 24,
    knockback: 28,
    critChance: 0.05,
    accentColor: '#94A3B8',
    description:
      'Golem sắt bị nứt (yếu) từ Minecraft: thân đá-sắt rạn vỡ phủ rêu xanh, đỡ đòn tuyến đầu và đập tay sắt gây sát thương phạm vi 3m.',
    stars: [
      {
        star: 3,
        starName: 'Golem Lứt',
        appearance: 'Golem sắt bị nứt (yếu) từ Minecraft',
        archetypeLabel: 'Đỡ đòn',
        deployCost: { base: 410, growth: 40 },
        atk: { base: 62, growth: 17.36 },
        hp: { base: 310, growth: 99.2 },
        special: 'Không',
        skillDesc: 'Bằng 100% công, sát thương phạm vi 3m',
        attackType: 'Phạm vi (3m)',
        cooldownSec: 82,
        speed: 5,
        range: 2,
        atkSpeed: 1 / 3,
        attackIntervalSec: 3,
        maxLevel: 40,
        aoeUnits: 0.375,
        aoeRadiusPx: 24,
        sizeUnits: 4,
        visualScale: 1.18,
        knockback: 28,
      },
    ],
  },
  golem_lanh_lan: {
    id: 'golem_lanh_lan',
    name: 'Golem Lành lặn',
    role: 'Golem 4 sao · Đỡ đòn',
    rarity: 'EPIC',
    maxStar: 4,
    isRanged: false,
    cost: 680,
    cooldown: 136,
    hp: 1736,
    damage: 217,
    range: 34,
    speed: 40,
    attackRate: 3,
    aoeRadius: 24,
    knockback: 34,
    critChance: 0.06,
    accentColor: '#CBD5E1',
    description:
      'Golem sắt lành lặn từ Minecraft: giáp sắt sáng bóng nguyên vẹn phủ dây leo xanh tươi, lá chắn bền bỉ tuyến đầu với đòn đập phạm vi 3m.',
    stars: [
      {
        star: 4,
        starName: 'Golem Lành lặn',
        appearance: 'Golem sắt lành lặn từ Minecraft',
        archetypeLabel: 'Đỡ đòn',
        deployCost: { base: 680, growth: 50 },
        atk: { base: 217, growth: 60.76 },
        hp: { base: 1736, growth: 555.52 },
        special: 'Không',
        skillDesc: 'Bằng 100% công, sát thương phạm vi 3m',
        attackType: 'Phạm vi (3m)',
        cooldownSec: 136,
        speed: 5,
        range: 2,
        atkSpeed: 1 / 3,
        attackIntervalSec: 3,
        maxLevel: 50,
        aoeUnits: 0.375,
        aoeRadiusPx: 24,
        sizeUnits: 4,
        visualScale: 1.2,
        knockback: 34,
      },
    ],
  },
  golem_mecha: {
    id: 'golem_mecha',
    name: 'Golem Mecha',
    role: 'Golem 5 sao · Đỡ đòn',
    rarity: 'LEGENDARY',
    maxStar: 5,
    isRanged: false,
    cost: 1210,
    cooldown: 242,
    hp: 5980,
    damage: 512,
    range: 42,
    speed: 80,
    attackRate: 3,
    aoeRadius: 32,
    knockback: 42,
    critChance: 0.08,
    accentColor: '#38BDF8',
    description:
      'Robot Mecha bọc thép hạng nặng với lõi năng lượng xanh và động cơ đẩy phản lực, càn lướt tuyến đầu với cú giậm thủy lực phạm vi 4m.',
    stars: [
      {
        star: 5,
        starName: 'Golem Mecha',
        appearance: 'Robot Mecha',
        archetypeLabel: 'Đỡ đòn',
        deployCost: { base: 1210, growth: 60 },
        atk: { base: 512, growth: 143.36 },
        hp: { base: 5980, growth: 1913.6 },
        special: 'Không',
        skillDesc: 'Bằng 100% công, sát thương phạm vi 4m',
        attackType: 'Phạm vi (4m)',
        cooldownSec: 242,
        speed: 10,
        range: 3,
        atkSpeed: 1 / 3,
        attackIntervalSec: 3,
        maxLevel: 60,
        aoeUnits: 0.5,
        aoeRadiusPx: 32,
        sizeUnits: 5,
        visualScale: 1.36,
        knockback: 42,
      },
    ],
  },
  bom: {
    id: 'bom',
    name: 'Bom',
    role: 'Chiến binh',
    rarity: 'LEGENDARY',
    maxStar: 7,
    isRanged: false,
    cost: 2930,
    cooldown: 586,
    hp: 15360,
    damage: 1576,
    range: 70,
    speed: 56,
    attackRate: 1.25,
    aoeRadius: 0,
    knockback: 92,
    critChance: 0.14,
    accentColor: '#38BDF8',
    description:
      'Chiến binh chủ lực bậc cao (6–7★): Bom Kỵ Bò cưỡi Ravager húc thẳng và đỉnh cao Bom Long Vương cưỡi Rồng Đỏ phun lửa!',
    stars: [
      {
        star: 6,
        starName: 'Bom Kỵ Bò',
        appearance: 'Cưỡi Ravager, giáp bò tím',
        archetypeLabel: 'Tấn công',
        deployCost: { base: 2930, growth: 70 },
        atk: { base: 1576, growth: 441.28 },
        hp: { base: 15360, growth: 4915.2 },
        special: 'Không',
        skillDesc: 'Bò lao vào húc',
        attackType: 'Tấn công đơn',
        cooldownSec: 586,
        speed: 8,
        range: 1,
        atkSpeed: 8,
        attackIntervalSec: 1.25,
        maxLevel: 70,
        aoeUnits: 0,
        sizeUnits: 6,
        visualScale: 1.52,
        knockback: 92,
      },
      {
        star: 7,
        starName: 'Bom Long Vương',
        appearance: 'Cưỡi rồng, giáp rồng đỏ',
        archetypeLabel: 'Phạm vi',
        deployCost: { base: 7324, growth: 80 },
        atk: { base: 5515, growth: 1544.2 },
        hp: { base: 61440, growth: 19660.8 },
        special: 'Không',
        skillDesc: 'Rồng phun lửa',
        attackType: 'Phạm vi (Lan)',
        cooldownSec: 1464.8,
        speed: 20,
        range: 3,
        atkSpeed: 5,
        attackIntervalSec: 2.0,
        maxLevel: 80,
        aoeUnits: 2,
        sizeUnits: 8,
        visualScale: 1.66,
        isRanged: true,
        projectileKind: 'dragon_fire',
        aoeRadiusPx: 140,
        knockback: 115,
      },
    ],
  },
  titan_golem: {
    id: 'titan_golem',
    name: 'Golem Titan Lava',
    role: 'Golem 7 sao · Đỡ đòn',
    rarity: 'LEGENDARY',
    maxStar: 7,
    cost: 4210,
    cooldown: 842,
    hp: 35880,
    damage: 3980,
    range: 42,
    speed: 120,
    attackRate: 6,
    aoeRadius: 40,
    knockback: 80,
    critChance: 0.05,
    accentColor: '#F97316',
    description:
      'Dòng Golem dung nham: 6 sao Golem Quỷ Lửa đỡ đòn thổi lửa 15m; 7 sao Golem Titan Lava giáng sét vàng, nổ sóng lửa 50% công toàn bản đồ & tỏa hơi nóng 5% máu tối đa.',
    stars: [
      {
        star: 6,
        starName: 'Golem Quỷ Lửa',
        appearance: 'Quỷ lửa rực cháy 6★',
        archetypeLabel: 'Đỡ đòn',
        deployCost: { base: 1980, growth: 60 },
        atk: { base: 1550, growth: 434 },
        hp: { base: 12630, growth: 4041.6 },
        special: 'Không',
        skillDesc: 'Thổi lửa bằng 100% công sang phe địch phạm vi 15m',
        attackType: 'Phạm vi (15m)',
        cooldownSec: 396,
        speed: 20,
        range: 3,
        atkSpeed: 1 / 4,
        attackIntervalSec: 4,
        maxLevel: 70,
        aoeUnits: 1.875,
        sizeUnits: 6,
        visualScale: 1.54,
        aoeRadiusPx: 120,
        knockback: 26,
      },
      {
        star: 7,
        starName: 'Golem Titan Lava',
        appearance: 'Titan lava uy lực 7★',
        archetypeLabel: 'Đỡ đòn',
        deployCost: { base: 4210, growth: 80 },
        atk: { base: 3980, growth: 1114.4 },
        hp: { base: 35880, growth: 11481.6 },
        special:
          'Xuất trận tạo 1 tia sét làm máu nhà chính giảm 5% máu hiện tại, đồng thời 1 vụ nổ lửa phát sóng xung kích gây sát thương lên tất cả quân địch và nhà chính bằng 50% công 1 lần. Bị động: Hơi nóng tỏa ra xung quanh gây sát thương bằng 5% máu tối đa cho tất cả kẻ địch phạm vi 5m, đồng thời gây mất máu bản thân bằng 1% máu tối đa mỗi 3s.',
        skillDesc: 'Bằng 100% công, có tỉ lệ đẩy lùi địch 10m, phạm vi sát thương 5m',
        attackType: 'Phạm vi (5m)',
        cooldownSec: 842,
        speed: 15,
        range: 3,
        atkSpeed: 1 / 6,
        attackIntervalSec: 6,
        maxLevel: 80,
        aoeUnits: 0.625,
        sizeUnits: 10,
        visualScale: 1.92,
        aoeRadiusPx: 40,
        knockback: 80,
      },
    ],
  },
};

export const ALL_UNIT_IDS: UnitId[] = Object.keys(UNIT_DEFINITIONS) as UnitId[];

/** Encode & decode star (1..7) + level (1..80) inside unitLevels without changing Firestore schema */
export function decodeUnitStarAndLevel(raw: number | undefined, maxStar = 7): { star: number; level: number } {
  if (!raw || raw <= 0) return { star: 1, level: 1 };
  if (raw < 1000) return { star: 1, level: Math.max(1, Math.min(80, Math.floor(raw))) };
  const star = Math.max(1, Math.min(maxStar, Math.floor(raw / 1000)));
  const level = Math.max(1, Math.min(80, raw % 1000 || 1));
  return { star, level };
}

export function encodeUnitStarAndLevel(star: number, level: number): number {
  return Math.max(1, star) * 1000 + Math.max(1, Math.min(80, level));
}

export function getUnitRarityForStar(star: number): Rarity {
  if (star >= 5) return 'LEGENDARY';
  if (star >= 3) return 'EPIC';
  if (star >= 2) return 'RARE';
  return 'COMMON';
}

function enemySpeedPx(rawSpeed: number): number {
  return Math.round(rawSpeed * 28);
}

function enemyRangePx(rawRange: number): number {
  return rawRange <= 1.5
    ? Math.max(46, Math.round(58 + (rawRange - 1) * 32))
    : Math.round(rawRange * 70);
}

/* ==================== 40 MINECRAFT MONSTERS ACROSS 10 BIOME MAPS (v2) ==================== */
export const ENEMY_DEFINITIONS: Record<EnemyId, EnemyDefinition> = {
  // === MAP 1: ĐỒNG BẰNG (hpMult 1.0, atkMult 1.0) ===
  zombie: {
    id: 'zombie',
    name: 'Zombie',
    role: 'Basic',
    mapId: 1,
    slot: 1,
    hp: 95,
    damage: 14,
    rawSpeed: 2.2,
    rawRange: 1.0,
    atkIntervalSec: 1.3,
    speed: enemySpeedPx(2.2),
    range: enemyRangePx(1.0),
    attackRate: 1.3,
    knockback: 16,
    goldReward: 12,
    rewardEnergy: 12,
    special: 'Không',
    tactic: 'Đi bộ đông, làm mồi cho người chơi tích tiền.',
    skillLabel: 'Cào cận chiến',
  },
  skeleton: {
    id: 'skeleton',
    name: 'Bộ xương',
    role: 'Ranged',
    mapId: 1,
    slot: 2,
    hp: 65,
    damage: 18,
    rawSpeed: 2.0,
    rawRange: 3.2,
    atkIntervalSec: 1.8,
    speed: enemySpeedPx(2.0),
    range: enemyRangePx(3.2),
    attackRate: 1.8,
    knockback: 10,
    goldReward: 16,
    rewardEnergy: 16,
    special: 'Không',
    tactic: 'Đứng sau bắn tên, buộc người chơi thả lính nhanh.',
    isRanged: true,
    projectileKind: 'arrow',
    skillLabel: 'Bắn tên xương',
  },
  spider: {
    id: 'spider',
    name: 'Nhện',
    role: 'Rusher',
    mapId: 1,
    slot: 3,
    hp: 55,
    damage: 16,
    rawSpeed: 4.2,
    rawRange: 1.0,
    atkIntervalSec: 1.0,
    speed: enemySpeedPx(4.2),
    range: enemyRangePx(1.0),
    attackRate: 1.0,
    knockback: 14,
    goldReward: 15,
    rewardEnergy: 15,
    special: 'Tốc chạy nhanh',
    tactic: 'Lao nhanh áp sát tuyến sau.',
    skillLabel: 'Lao cắn nhanh',
  },
  creeper: {
    id: 'creeper',
    name: 'Creeper',
    role: 'Bomber',
    mapId: 1,
    slot: 4,
    hp: 75,
    damage: 70,
    rawSpeed: 3.2,
    rawRange: 1.0,
    atkIntervalSec: 0.0,
    speed: enemySpeedPx(3.2),
    range: enemyRangePx(1.0),
    attackRate: 0.24,
    aoeRadius: 84,
    knockback: 78,
    goldReward: 22,
    rewardEnergy: 22,
    special: 'Tự nổ AoE (bán kính 1.2)',
    tactic: 'Hạ sớm trước khi nổ; Rùa giảm dame cực tốt.',
    isExploder: true,
    specialEffect: 'EXPLODE',
    skillLabel: 'Cảm tử nổ AoE (1.2 ô)',
  },

  // === MAP 2: HANG (hpMult 1.28, atkMult 1.22) ===
  silverfish: {
    id: 'silverfish',
    name: 'Silverfish',
    role: 'Rusher',
    mapId: 2,
    slot: 1,
    hp: 50,
    damage: 15,
    rawSpeed: 4.8,
    rawRange: 0.8,
    atkIntervalSec: 0.8,
    speed: enemySpeedPx(4.8),
    range: enemyRangePx(0.8),
    attackRate: 0.8,
    knockback: 10,
    goldReward: 14,
    rewardEnergy: 14,
    special: 'Đi bầy (gọi 2 con cùng lúc)',
    tactic: 'Lính cắn rỉa đông nhưng máu rất giấy.',
    scale: 0.8,
    swarmCount: 2,
    skillLabel: 'Đi bầy 2 con',
  },
  slime_medium: {
    id: 'slime_medium',
    name: 'Slime trung',
    role: 'Tank',
    mapId: 2,
    slot: 2,
    hp: 210,
    damage: 22,
    rawSpeed: 1.8,
    rawRange: 1.0,
    atkIntervalSec: 1.5,
    speed: enemySpeedPx(1.8),
    range: enemyRangePx(1.0),
    attackRate: 1.5,
    aoeRadius: 55,
    knockback: 28,
    goldReward: 24,
    rewardEnergy: 24,
    special: 'Chết tách thành 2 Slime nhỏ (35% HP)',
    tactic: 'Ép người chơi bắt đầu dùng đòn đánh lan.',
    scale: 1.05,
    splitInto: { kind: 'slime_small', count: 2, hpRatio: 0.35 },
    skillLabel: 'Tách 2 Slime nhỏ',
  },
  cave_spider: {
    id: 'cave_spider',
    name: 'Nhện hang',
    role: 'Rusher',
    mapId: 2,
    slot: 3,
    hp: 85,
    damage: 24,
    rawSpeed: 4.4,
    rawRange: 1.0,
    atkIntervalSec: 1.1,
    speed: enemySpeedPx(4.4),
    range: enemyRangePx(1.0),
    attackRate: 1.1,
    knockback: 16,
    goldReward: 22,
    rewardEnergy: 22,
    special: 'Gây độc rút 3% HP/s (3s)',
    tactic: 'Nguy hiểm hơn nhện thường nhờ độc.',
    scale: 0.9,
    specialEffect: 'POISON',
    poisonPctPerSec: 0.03,
    skillLabel: 'Độc rút 3% HP/s',
  },
  enderman: {
    id: 'enderman',
    name: 'Enderman',
    role: 'Special',
    mapId: 2,
    slot: 4,
    hp: 160,
    damage: 34,
    rawSpeed: 2.8,
    rawRange: 1.2,
    atkIntervalSec: 1.2,
    speed: enemySpeedPx(2.8),
    range: enemyRangePx(1.2),
    attackRate: 1.2,
    knockback: 40,
    goldReward: 35,
    rewardEnergy: 35,
    special: 'Dịch chuyển 1.5 ô qua tuyến đầu khi bị đánh',
    tactic: 'Tạo kịch tính vì nhảy thẳng vào hàng xạ thủ.',
    scale: 1.14,
    isBoss: true,
    teleportOnHit: true,
    skillLabel: 'Dịch chuyển 1.5 ô',
  },

  // === MAP 3: ĐẦM LẦY (hpMult 1.6, atkMult 1.48) ===
  baby_zombie: {
    id: 'baby_zombie',
    name: 'Zombie con',
    role: 'Rusher',
    mapId: 3,
    slot: 1,
    hp: 90,
    damage: 26,
    rawSpeed: 4.9,
    rawRange: 1.0,
    atkIntervalSec: 0.9,
    speed: enemySpeedPx(4.9),
    range: enemyRangePx(1.0),
    attackRate: 0.9,
    knockback: 14,
    goldReward: 24,
    rewardEnergy: 24,
    special: 'Khó bị bắn trúng (tầm hit nhỏ)',
    tactic: 'Áp lực liên tục lên tuyến trước.',
    scale: 0.72,
    dodgeRangedChance: 0.35,
    skillLabel: 'Tầm hit nhỏ né đạn',
  },
  bogged: {
    id: 'bogged',
    name: 'Bogged (Cung)',
    role: 'Ranged',
    mapId: 3,
    slot: 2,
    hp: 110,
    damage: 28,
    rawSpeed: 2.0,
    rawRange: 3.5,
    atkIntervalSec: 1.9,
    speed: enemySpeedPx(2.0),
    range: enemyRangePx(3.5),
    attackRate: 1.9,
    knockback: 14,
    goldReward: 28,
    rewardEnergy: 28,
    special: 'Tên độc: trừ 4% HP/s (3s)',
    tactic: 'Kéo máu tank rất rát nếu không có Allay giải.',
    isRanged: true,
    projectileKind: 'poison_arrow',
    specialEffect: 'POISON',
    poisonPctPerSec: 0.04,
    skillLabel: 'Tên độc 4% HP/s',
  },
  vex: {
    id: 'vex',
    name: 'Vex',
    role: 'Special',
    mapId: 3,
    slot: 3,
    hp: 95,
    damage: 30,
    rawSpeed: 4.2,
    rawRange: 1.2,
    atkIntervalSec: 1.1,
    speed: enemySpeedPx(4.2),
    range: enemyRangePx(1.2),
    attackRate: 1.1,
    knockback: 22,
    goldReward: 30,
    rewardEnergy: 30,
    special: 'Bay trên không (né đòn cận chiến đất)',
    tactic: 'Phải dùng Đậu đậu, Gà hoặc Ong để trị.',
    scale: 0.88,
    isFlying: true,
    skillLabel: 'Bay né cận chiến đất',
  },
  creaking: {
    id: 'creaking',
    name: 'Quái cây',
    role: 'Tank',
    mapId: 3,
    slot: 4,
    hp: 360,
    damage: 38,
    rawSpeed: 1.6,
    rawRange: 1.2,
    atkIntervalSec: 1.8,
    speed: enemySpeedPx(1.6),
    range: enemyRangePx(1.2),
    attackRate: 1.8,
    aoeRadius: 70,
    knockback: 54,
    goldReward: 38,
    rewardEnergy: 38,
    special: 'Hồi 2% HP/s + trói chân nhẹ 0.5s',
    tactic: 'Tường mềm có thể dọn bằng sát thương lửa/độc.',
    scale: 1.24,
    isBoss: true,
    regenPctPerSec: 0.02,
    specialEffect: 'HEAVY_SLAM',
    skillLabel: 'Hồi 2% HP/s + Trói 0.5s',
  },

  // === MAP 4: ĐẢO NẤM (hpMult 2.0, atkMult 1.78) ===
  phantom: {
    id: 'phantom',
    name: 'Phan tom',
    role: 'Special',
    mapId: 4,
    slot: 1,
    hp: 130,
    damage: 36,
    rawSpeed: 4.5,
    rawRange: 1.5,
    atkIntervalSec: 1.3,
    speed: enemySpeedPx(4.5),
    range: enemyRangePx(1.5),
    attackRate: 1.3,
    knockback: 26,
    goldReward: 36,
    rewardEnergy: 36,
    special: 'Bay cao + lao xuống chí mạng x1.5',
    tactic: 'Ép người chơi canh thời điểm thả lính.',
    isFlying: true,
    critChance: 0.35,
    skillLabel: 'Lao xuống chí mạng x1.5',
  },
  iron_zombie: {
    id: 'iron_zombie',
    name: 'Zombie sắt',
    role: 'Tank',
    mapId: 4,
    slot: 2,
    hp: 460,
    damage: 44,
    rawSpeed: 1.8,
    rawRange: 1.0,
    atkIntervalSec: 1.5,
    speed: enemySpeedPx(1.8),
    range: enemyRangePx(1.0),
    attackRate: 1.5,
    knockback: 32,
    goldReward: 42,
    rewardEnergy: 42,
    special: 'Giáp sắt: giảm 20% dame thường',
    tactic: 'Khởi đầu cho nhóm quái mặc giáp.',
    scale: 1.06,
    armorReduction: 0.2,
    armorType: 'PHYSICAL',
    skillLabel: 'Giáp sắt (-20% dame)',
  },
  iron_vex: {
    id: 'iron_vex',
    name: 'Vex Sắt',
    role: 'Special',
    mapId: 4,
    slot: 3,
    hp: 160,
    damage: 42,
    rawSpeed: 4.0,
    rawRange: 1.2,
    atkIntervalSec: 1.1,
    speed: enemySpeedPx(4.0),
    range: enemyRangePx(1.2),
    attackRate: 1.1,
    knockback: 28,
    goldReward: 40,
    rewardEnergy: 40,
    special: 'Bay + giáp giảm 15% dame',
    tactic: 'Nguy hiểm với đội hình chỉ có cận chiến.',
    scale: 0.94,
    isFlying: true,
    armorReduction: 0.15,
    armorType: 'ALL',
    skillLabel: 'Bay + Giáp (-15% dame)',
  },
  pillager: {
    id: 'pillager',
    name: 'Pillager',
    role: 'Ranged',
    mapId: 4,
    slot: 4,
    hp: 170,
    damage: 48,
    rawSpeed: 2.1,
    rawRange: 3.8,
    atkIntervalSec: 2.0,
    speed: enemySpeedPx(2.1),
    range: enemyRangePx(3.8),
    attackRate: 2.0,
    knockback: 30,
    goldReward: 45,
    rewardEnergy: 45,
    special: 'Nỏ xuyên nhẹ 2 mục tiêu',
    tactic: 'Dọn bầy lính rẻ (Đại soái 1★ / Dân làng) rất nhanh.',
    scale: 1.12,
    isRanged: true,
    isBoss: true,
    projectileKind: 'crossbow',
    pierceTargets: 2,
    skillLabel: 'Nỏ xuyên 2 mục tiêu',
  },

  // === MAP 5: RỪNG (hpMult 2.5, atkMult 2.12 · MỐC GIỮA GAME) ===
  evoker: {
    id: 'evoker',
    name: 'Evoker',
    role: 'Boss/Special',
    mapId: 5,
    slot: 1,
    hp: 520,
    damage: 62,
    rawSpeed: 1.9,
    rawRange: 4.0,
    atkIntervalSec: 2.6,
    speed: enemySpeedPx(1.9),
    range: enemyRangePx(4.0),
    attackRate: 2.6,
    aoeRadius: 84,
    knockback: 32,
    goldReward: 85,
    rewardEnergy: 85,
    special: 'Triệu hồi Vex + răng nanh AoE mặt đất',
    tactic: 'Mini-boss Map 5, cần sát thương tầm xa dồn nhanh.',
    isRanged: true,
    projectileKind: 'fang',
    skillLabel: 'Gọi Vex + Răng nanh AoE',
  },
  iron_baby_zombie: {
    id: 'iron_baby_zombie',
    name: 'Zombie con sắt',
    role: 'Rusher',
    mapId: 5,
    slot: 2,
    hp: 220,
    damage: 48,
    rawSpeed: 4.8,
    rawRange: 1.0,
    atkIntervalSec: 0.9,
    speed: enemySpeedPx(4.8),
    range: enemyRangePx(1.0),
    attackRate: 0.9,
    knockback: 22,
    goldReward: 40,
    rewardEnergy: 40,
    special: 'Giáp sắt + chạy rất nhanh',
    tactic: 'Dễ lọt lưới phá tuyến sau.',
    scale: 0.76,
    armorReduction: 0.2,
    armorType: 'PHYSICAL',
    skillLabel: 'Giáp sắt + Tốc kích',
  },
  vindicator: {
    id: 'vindicator',
    name: 'Vindicator',
    role: 'Bruiser',
    mapId: 5,
    slot: 3,
    hp: 420,
    damage: 68,
    rawSpeed: 2.8,
    rawRange: 1.2,
    atkIntervalSec: 1.2,
    speed: enemySpeedPx(2.8),
    range: enemyRangePx(1.2),
    attackRate: 1.2,
    knockback: 46,
    goldReward: 55,
    rewardEnergy: 55,
    special: 'Chém rìu chí mạng x1.5 + đẩy lùi nhẹ',
    tactic: 'Đánh đau hơn người, không để nó áp sát hàng bắn.',
    scale: 1.06,
    critChance: 0.35,
    skillLabel: 'Rìu chí mạng x1.5 + Đẩy lùi',
  },
  ravager: {
    id: 'ravager',
    name: 'Ravager',
    role: 'Boss/Tank',
    mapId: 5,
    slot: 4,
    hp: 1150,
    damage: 88,
    rawSpeed: 1.7,
    rawRange: 1.5,
    atkIntervalSec: 2.1,
    speed: enemySpeedPx(1.7),
    range: enemyRangePx(1.5),
    attackRate: 2.1,
    aoeRadius: 115,
    knockback: 98,
    goldReward: 140,
    rewardEnergy: 140,
    special: 'Lấy đà húc thẳng đẩy lùi toàn tuyến',
    tactic: 'Trùm Map 5 — giữ kịch tính, thắng nhận mid_relic.',
    scale: 1.42,
    isBoss: true,
    specialEffect: 'HEAVY_SLAM',
    skillLabel: 'Húc thẳng đẩy toàn tuyến',
  },

  // === MAP 6: SA MẠC (hpMult 3.0, atkMult 2.45) ===
  husk: {
    id: 'husk',
    name: 'Husk',
    role: 'Basic',
    mapId: 6,
    slot: 1,
    hp: 420,
    damage: 56,
    rawSpeed: 2.2,
    rawRange: 1.0,
    atkIntervalSec: 1.4,
    speed: enemySpeedPx(2.2),
    range: enemyRangePx(1.0),
    attackRate: 1.4,
    knockback: 28,
    goldReward: 48,
    rewardEnergy: 48,
    special: 'Đánh trúng giảm 20% tốc đánh (2s)',
    tactic: 'Làm đội hình chính diện đánh ì ạch hơn.',
    scale: 1.04,
    weakenAtkSpeedPct: 0.2,
    skillLabel: 'Giảm 20% tốc đánh (2s)',
  },
  baby_husk: {
    id: 'baby_husk',
    name: 'Husk con',
    role: 'Rusher',
    mapId: 6,
    slot: 2,
    hp: 230,
    damage: 52,
    rawSpeed: 4.9,
    rawRange: 1.0,
    atkIntervalSec: 0.9,
    speed: enemySpeedPx(4.9),
    range: enemyRangePx(1.0),
    attackRate: 0.9,
    knockback: 20,
    goldReward: 45,
    rewardEnergy: 45,
    special: 'Đánh trúng hút đói (giảm hồi năng lượng nhẹ)',
    tactic: 'Quấy rối kinh tế của người chơi.',
    scale: 0.74,
    drainEnergyOnHit: 6,
    skillLabel: 'Hút đói năng lượng',
  },
  witch: {
    id: 'witch',
    name: 'Phù thủy',
    role: 'Ranged',
    mapId: 6,
    slot: 3,
    hp: 340,
    damage: 64,
    rawSpeed: 2.0,
    rawRange: 3.6,
    atkIntervalSec: 2.2,
    speed: enemySpeedPx(2.0),
    range: enemyRangePx(3.6),
    attackRate: 2.2,
    aoeRadius: 96,
    knockback: 26,
    goldReward: 62,
    rewardEnergy: 62,
    special: 'Ném thuốc độc AoE + tự hồi 5% HP khi dưới 40%',
    tactic: 'Bắt buộc ưu tiên dứt điểm sớm.',
    isRanged: true,
    projectileKind: 'potion',
    specialEffect: 'POISON',
    poisonPctPerSec: 0.03,
    skillLabel: 'Thuốc độc AoE + Hồi máu',
  },
  diamond_zombie: {
    id: 'diamond_zombie',
    name: 'Zombie Kim cương',
    role: 'Tank',
    mapId: 6,
    slot: 4,
    hp: 920,
    damage: 76,
    rawSpeed: 1.8,
    rawRange: 1.0,
    atkIntervalSec: 1.5,
    speed: enemySpeedPx(1.8),
    range: enemyRangePx(1.0),
    attackRate: 1.5,
    aoeRadius: 72,
    knockback: 58,
    goldReward: 78,
    rewardEnergy: 78,
    special: 'Giáp KC: giảm 35% sát thương vật lý',
    tactic: 'Mạnh nhờ giáp, khắc chế tốt bằng độc/laser/AoE.',
    scale: 1.2,
    isBoss: true,
    armorReduction: 0.35,
    armorType: 'PHYSICAL',
    skillLabel: 'Giáp KC (-35% vật lý)',
  },

  // === MAP 7: ĐẤT MÀU (hpMult 3.6, atkMult 2.85) ===
  invis_spider: {
    id: 'invis_spider',
    name: 'Nhện tàng hình',
    role: 'Rusher',
    mapId: 7,
    slot: 1,
    hp: 260,
    damage: 78,
    rawSpeed: 4.6,
    rawRange: 1.0,
    atkIntervalSec: 1.0,
    speed: enemySpeedPx(4.6),
    range: enemyRangePx(1.0),
    attackRate: 1.0,
    knockback: 24,
    goldReward: 65,
    rewardEnergy: 65,
    special: 'Tàng hình đến khi cách 1.5 ô mới hiện hình',
    tactic: 'Tạo pha giật mình cực kịch tính cho tuyến sau.',
    specialEffect: 'INVIS',
    skillLabel: 'Tàng hình (<1.5 ô hiện)',
  },
  gold_skeleton: {
    id: 'gold_skeleton',
    name: 'Bộ xương Vàng',
    role: 'Ranged',
    mapId: 7,
    slot: 2,
    hp: 320,
    damage: 82,
    rawSpeed: 2.2,
    rawRange: 3.8,
    atkIntervalSec: 1.6,
    speed: enemySpeedPx(2.2),
    range: enemyRangePx(3.8),
    attackRate: 1.6,
    knockback: 38,
    goldReward: 68,
    rewardEnergy: 68,
    special: 'Tốc bắn nhanh + 20% đẩy lùi',
    tactic: 'Đẩy lùi liên tục Golem nếu đứng đông.',
    isRanged: true,
    projectileKind: 'arrow',
    skillLabel: 'Bắn nhanh + 20% đẩy lùi',
  },
  diamond_baby_zombie: {
    id: 'diamond_baby_zombie',
    name: 'Zombie con Kim cương',
    role: 'Rusher',
    mapId: 7,
    slot: 3,
    hp: 380,
    damage: 76,
    rawSpeed: 5.0,
    rawRange: 1.0,
    atkIntervalSec: 0.9,
    speed: enemySpeedPx(5.0),
    range: enemyRangePx(1.0),
    attackRate: 0.9,
    knockback: 28,
    goldReward: 70,
    rewardEnergy: 70,
    special: 'Giáp KC (giảm 30% dame) + siêu nhanh',
    tactic: 'Kiểm tra khả năng phản ứng thả lính.',
    scale: 0.78,
    armorReduction: 0.3,
    armorType: 'ALL',
    skillLabel: 'Giáp KC (-30%) + Siêu nhanh',
  },
  slime_giant: {
    id: 'slime_giant',
    name: 'Slime to',
    role: 'Tank',
    mapId: 7,
    slot: 4,
    hp: 1350,
    damage: 92,
    rawSpeed: 1.6,
    rawRange: 1.3,
    atkIntervalSec: 2.0,
    speed: enemySpeedPx(1.6),
    range: enemyRangePx(1.3),
    attackRate: 2.0,
    aoeRadius: 118,
    knockback: 92,
    goldReward: 110,
    rewardEnergy: 110,
    special: 'Chết tách thành 2 Slime trung -> 4 Slime nhỏ',
    tactic: 'Mỏ tiền lớn nhưng nếu thiếu AoE sẽ vỡ trận.',
    scale: 1.48,
    isBoss: true,
    splitInto: { kind: 'slime_medium', count: 2, hpRatio: 0.32 },
    specialEffect: 'HEAVY_SLAM',
    skillLabel: 'Tách 2 Trung -> 4 Nhỏ',
  },

  // === MAP 8: TUYẾT (hpMult 4.3, atkMult 3.3) ===
  frostbite: {
    id: 'frostbite',
    name: 'Frostbite',
    role: 'Bruiser',
    mapId: 8,
    slot: 1,
    hp: 620,
    damage: 88,
    rawSpeed: 2.4,
    rawRange: 1.2,
    atkIntervalSec: 1.4,
    speed: enemySpeedPx(2.4),
    range: enemyRangePx(1.2),
    attackRate: 1.4,
    knockback: 36,
    goldReward: 78,
    rewardEnergy: 78,
    special: 'Đánh trúng làm chậm 30% tốc chạy (2.5s)',
    tactic: 'Phối hợp cực rát với quái bắn xa.',
    scale: 1.06,
    specialEffect: 'FREEZE',
    slowOnHitPct: 0.3,
    skillLabel: 'Làm chậm 30% (2.5s)',
  },
  stray: {
    id: 'stray',
    name: 'Stray (Cung)',
    role: 'Ranged',
    mapId: 8,
    slot: 2,
    hp: 390,
    damage: 92,
    rawSpeed: 2.1,
    rawRange: 4.0,
    atkIntervalSec: 1.8,
    speed: enemySpeedPx(2.1),
    range: enemyRangePx(4.0),
    attackRate: 1.8,
    knockback: 26,
    goldReward: 80,
    rewardEnergy: 80,
    special: 'Tên băng: làm chậm 25% + xuyên nhẹ',
    tactic: 'Khắc chế tốt các con chạy nhanh như Sói.',
    isRanged: true,
    projectileKind: 'frost_arrow',
    specialEffect: 'FREEZE',
    slowOnHitPct: 0.25,
    pierceTargets: 2,
    skillLabel: 'Tên băng chậm 25% + Xuyên',
  },
  diamond_skeleton: {
    id: 'diamond_skeleton',
    name: 'Bộ xương Kim cương',
    role: 'Ranged',
    mapId: 8,
    slot: 3,
    hp: 480,
    damage: 102,
    rawSpeed: 2.1,
    rawRange: 3.9,
    atkIntervalSec: 1.7,
    speed: enemySpeedPx(2.1),
    range: enemyRangePx(3.9),
    attackRate: 1.7,
    aoeRadius: 48,
    knockback: 34,
    goldReward: 90,
    rewardEnergy: 90,
    special: 'Giáp KC giảm 35% dame + bắn chí mạng',
    tactic: 'Xạ thủ trâu bò hiếm có.',
    isRanged: true,
    projectileKind: 'arrow',
    armorReduction: 0.35,
    armorType: 'PHYSICAL',
    critChance: 0.3,
    skillLabel: 'Giáp KC (-35%) + Chí mạng',
  },
  netherite_zombie: {
    id: 'netherite_zombie',
    name: 'Zombie Nether',
    role: 'Tank',
    mapId: 8,
    slot: 4,
    hp: 1450,
    damage: 115,
    rawSpeed: 1.9,
    rawRange: 1.0,
    atkIntervalSec: 1.5,
    speed: enemySpeedPx(1.9),
    range: enemyRangePx(1.0),
    attackRate: 1.5,
    aoeRadius: 85,
    knockback: 72,
    goldReward: 120,
    rewardEnergy: 120,
    special: 'Đốt cháy DOT 4% HP/s + miễn làm chậm',
    tactic: 'Đẩy ngược lại tuyến Golem / Gấu bắc cực.',
    scale: 1.28,
    isBoss: true,
    specialEffect: 'BURN',
    burnPctPerSec: 0.04,
    immuneSlow: true,
    skillLabel: 'Đốt 4% HP/s + Miễn chậm',
  },

  // === MAP 9: HANG BĂNG (hpMult 5.1, atkMult 3.8) ===
  enderman_block: {
    id: 'enderman_block',
    name: 'Enderman Block',
    role: 'Special',
    mapId: 9,
    slot: 1,
    hp: 780,
    damage: 125,
    rawSpeed: 2.9,
    rawRange: 3.5,
    atkIntervalSec: 2.0,
    speed: enemySpeedPx(2.9),
    range: enemyRangePx(3.5),
    attackRate: 2.0,
    aoeRadius: 90,
    knockback: 60,
    goldReward: 115,
    rewardEnergy: 115,
    special: 'Dịch chuyển + ném khối đá AoE vào tuyến sau',
    tactic: 'Ép người chơi phải có Allay hồi máu / Rùa che.',
    scale: 1.18,
    isRanged: true,
    projectileKind: 'ice_block',
    teleportOnHit: true,
    specialEffect: 'HEAVY_SLAM',
    skillLabel: 'Dịch chuyển + Ném đá AoE',
  },
  charged_creeper: {
    id: 'charged_creeper',
    name: 'Creeper điện',
    role: 'Bomber',
    mapId: 9,
    slot: 2,
    hp: 420,
    damage: 290,
    rawSpeed: 3.6,
    rawRange: 1.2,
    atkIntervalSec: 0.0,
    speed: enemySpeedPx(3.6),
    range: enemyRangePx(1.2),
    attackRate: 0.24,
    aoeRadius: 145,
    knockback: 110,
    goldReward: 125,
    rewardEnergy: 125,
    special: 'Nổ siêu to + làm choáng 1.5s cả cụm',
    tactic: 'Cực kỳ kịch tính, Rùa 5★ là khắc tinh số 1.',
    scale: 1.12,
    isExploder: true,
    specialEffect: 'EXPLODE',
    skillLabel: 'Siêu nổ + Choáng 1.5s',
  },
  netherite_baby_zombie: {
    id: 'netherite_baby_zombie',
    name: 'Zombie con Nether',
    role: 'Rusher',
    mapId: 9,
    slot: 3,
    hp: 520,
    damage: 112,
    rawSpeed: 5.2,
    rawRange: 1.0,
    atkIntervalSec: 0.8,
    speed: enemySpeedPx(5.2),
    range: enemyRangePx(1.0),
    attackRate: 0.8,
    knockback: 36,
    goldReward: 105,
    rewardEnergy: 105,
    special: 'Chạy như gió + đốt cháy DOT 4% HP/s',
    tactic: 'Mối đe dọa thường trực cho tuyến sau.',
    scale: 0.8,
    specialEffect: 'BURN',
    burnPctPerSec: 0.04,
    skillLabel: 'Tốc gió + Đốt 4% HP/s',
  },
  guardian: {
    id: 'guardian',
    name: 'Guardian',
    role: 'Ranged/Tank',
    mapId: 9,
    slot: 4,
    hp: 1250,
    damage: 128,
    rawSpeed: 1.8,
    rawRange: 4.2,
    atkIntervalSec: 2.2,
    speed: enemySpeedPx(1.8),
    range: enemyRangePx(4.2),
    attackRate: 2.2,
    aoeRadius: 85,
    knockback: 60,
    goldReward: 135,
    rewardEnergy: 135,
    special: 'Tia Laser khóa mục tiêu (dame tăng dần 10%/s)',
    tactic: 'Dọn sạch Tank đứng ì nếu không ngắt chiêu/choáng.',
    scale: 1.32,
    isRanged: true,
    isBoss: true,
    isFlying: true,
    projectileKind: 'laser',
    specialEffect: 'SONIC_BEAM',
    skillLabel: 'Laser khóa (+10% dame/đòn)',
  },

  // === MAP 10: BIỂN (hpMult 6.0, atkMult 4.4 · MỐC CUỐI GAME) ===
  drowned: {
    id: 'drowned',
    name: 'Zombie đuối',
    role: 'Basic',
    mapId: 10,
    slot: 1,
    hp: 720,
    damage: 118,
    rawSpeed: 2.5,
    rawRange: 1.0,
    atkIntervalSec: 1.3,
    speed: enemySpeedPx(2.5),
    range: enemyRangePx(1.0),
    attackRate: 1.3,
    knockback: 40,
    goldReward: 95,
    rewardEnergy: 95,
    special: 'Tăng tốc độ 20% khi có sóng nước (môi trường)',
    tactic: 'Đàn đông mở đường cho boss.',
    scale: 1.08,
    skillLabel: 'Lướt sóng (+20% tốc)',
  },
  drowned_archer: {
    id: 'drowned_archer',
    name: 'Cung đuối',
    role: 'Ranged',
    mapId: 10,
    slot: 2,
    hp: 520,
    damage: 125,
    rawSpeed: 2.2,
    rawRange: 4.0,
    atkIntervalSec: 1.8,
    speed: enemySpeedPx(2.2),
    range: enemyRangePx(4.0),
    attackRate: 1.8,
    knockback: 42,
    goldReward: 105,
    rewardEnergy: 105,
    special: 'Bắn tên thủy triều đẩy lùi nhẹ',
    tactic: 'Giữ khoảng cách không cho lính cận chiến chạm boss.',
    isRanged: true,
    projectileKind: 'tidal_arrow',
    skillLabel: 'Tên thủy triều đẩy lùi',
  },
  drowned_trident: {
    id: 'drowned_trident',
    name: 'Drowned (Phi giáo)',
    role: 'Special',
    mapId: 10,
    slot: 3,
    hp: 920,
    damage: 150,
    rawSpeed: 2.4,
    rawRange: 3.8,
    atkIntervalSec: 1.9,
    speed: enemySpeedPx(2.4),
    range: enemyRangePx(3.8),
    attackRate: 1.9,
    aoeRadius: 68,
    knockback: 58,
    goldReward: 130,
    rewardEnergy: 130,
    special: 'Phi đinh ba xuyên 2 mục tiêu + sát thương cao',
    tactic: 'Cơn ác mộng tầm trung, rất đáng gờm.',
    scale: 1.14,
    isRanged: true,
    projectileKind: 'trident',
    pierceTargets: 2,
    skillLabel: 'Đinh ba xuyên 2 mục tiêu',
  },
  elder_guardian: {
    id: 'elder_guardian',
    name: 'Guardian to',
    role: 'Final Boss',
    mapId: 10,
    slot: 4,
    hp: 3600,
    damage: 210,
    rawSpeed: 1.5,
    rawRange: 4.6,
    atkIntervalSec: 2.4,
    speed: enemySpeedPx(1.5),
    range: enemyRangePx(4.6),
    attackRate: 2.4,
    aoeRadius: 130,
    knockback: 110,
    goldReward: 320,
    rewardEnergy: 320,
    special: 'Laser siêu cấp + Gọi sóng thần đẩy lùi toàn làn',
    tactic: 'Boss cuối Map 10 — thắng mở khóa ocean_treasure.',
    scale: 1.56,
    isRanged: true,
    isBoss: true,
    isFlying: true,
    projectileKind: 'laser',
    specialEffect: 'SONIC_BEAM',
    skillLabel: 'Siêu Laser + Sóng thần toàn làn',
  },
};

export const ALL_ENEMY_IDS: EnemyId[] = Object.keys(ENEMY_DEFINITIONS) as EnemyId[];

export const SKILL_DEFINITIONS: SkillDefinition[] = [
  {
    id: 'lightning',
    name: 'Thiên Lôi',
    hotkey: 'Q',
    cooldown: 0,
    manaCost: 0,
    color: '#38BDF8',
    description: 'Mỗi trận có sẵn 1 lượt miễn phí (không tốn khoáng). Giáng sét mạnh gây choáng 2s.',
  },
  {
    id: 'meteor',
    name: 'Phóng TNT',
    hotkey: 'W',
    cooldown: 14,
    manaCost: 70,
    color: '#F97316',
    description: 'Bắn 1 khối TNT từ nhà chính ra nổ tung nhóm quái phía trước.',
  },
  {
    id: 'heal',
    name: 'Lục Bảo Hộ',
    hotkey: 'E',
    cooldown: 13,
    manaCost: 55,
    color: '#10B981',
    description: 'Hồi máu toàn bộ đồng minh và tăng 45% tốc độ đánh trong 6 giây.',
  },
  {
    id: 'tempest',
    name: 'Bão Kiếm',
    hotkey: 'R',
    cooldown: 20,
    manaCost: 105,
    color: '#C084FC',
    description: 'Giải phóng sóng kiếm Ender khổng lồ càn quét toàn bộ đường.',
  },
];

/* ==================== 10 MINECRAFT BIOME MAPS (v2) ==================== */
export const STAGES: StageDefinition[] = [
  {
    id: 1,
    name: 'Đồng bằng',
    biome: 'PLAINS',
    hpMult: 1.0,
    atkMult: 1.0,
    themeNote: 'Khởi đầu nhẹ nhàng',
    subtitle: 'Khởi đầu nhẹ nhàng — Zombie, Bộ xương, Nhện và Creeper.',
    enemyBaseHp: 750,
    skyTop: '#1D9BF0',
    skyBottom: '#BAE6FD',
    groundTop: '#5BB33F',
    groundDirt: '#7C573B',
    pathColor: '#C9AA78',
    rewardGold: 180,
    rewardDiamonds: 25,
    enemyIds: ['zombie', 'skeleton', 'spider', 'creeper'],
    waves: [],
  },
  {
    id: 2,
    name: 'Hang',
    biome: 'CAVE',
    hpMult: 1.28,
    atkMult: 1.22,
    themeNote: 'Tăng tốc độ & tách slime',
    subtitle: 'Tăng tốc độ & tách slime — Silverfish, Slime trung, Nhện hang và Enderman.',
    enemyBaseHp: 1650,
    skyTop: '#0B1120',
    skyBottom: '#1E293B',
    groundTop: '#475569',
    groundDirt: '#1E293B',
    pathColor: '#64748B',
    rewardGold: 260,
    rewardDiamonds: 35,
    enemyIds: ['silverfish', 'slime_medium', 'cave_spider', 'enderman'],
    waves: [],
  },
  {
    id: 3,
    name: 'Đầm lầy',
    biome: 'SWAMP',
    hpMult: 1.6,
    atkMult: 1.48,
    themeNote: 'Bắt đầu có khống chế & bay',
    subtitle: 'Bắt đầu có khống chế & bay — Zombie con, Bogged, Vex và Quái cây.',
    enemyBaseHp: 3400,
    skyTop: '#081C1E',
    skyBottom: '#1C3B38',
    groundTop: '#2E3B1D',
    groundDirt: '#141210',
    pathColor: '#231F1D',
    rewardGold: 360,
    rewardDiamonds: 45,
    enemyIds: ['baby_zombie', 'bogged', 'vex', 'creaking'],
    waves: [],
  },
  {
    id: 4,
    name: 'Đảo nấm',
    biome: 'MUSHROOM',
    hpMult: 2.0,
    atkMult: 1.78,
    themeNote: 'Giáp sắt & đội hình cướp sơ cấp',
    subtitle: 'Giáp sắt & đội hình cướp sơ cấp — Phan tom, Zombie sắt, Vex Sắt và Pillager.',
    enemyBaseHp: 6800,
    skyTop: '#3B0F6E',
    skyBottom: '#7E22CE',
    groundTop: '#7D4F85',
    groundDirt: '#45284A',
    pathColor: '#9A69A1',
    rewardGold: 480,
    rewardDiamonds: 58,
    enemyIds: ['phantom', 'iron_zombie', 'iron_vex', 'pillager'],
    waves: [],
  },
  {
    id: 5,
    name: 'Rừng',
    biome: 'FOREST',
    hpMult: 2.5,
    atkMult: 2.12,
    themeNote: 'MỐC GIỮA GAME (Di vật cổ đại)',
    milestoneReward: 'mid_relic',
    subtitle: 'MỐC GIỮA GAME (Di vật cổ đại) — Evoker, Zombie con sắt, Vindicator và Ravager.',
    enemyBaseHp: 13000,
    skyTop: '#14532D',
    skyBottom: '#4ADE80',
    groundTop: '#368727',
    groundDirt: '#6B4423',
    pathColor: '#9C7A54',
    rewardGold: 640,
    rewardDiamonds: 72,
    enemyIds: ['evoker', 'iron_baby_zombie', 'vindicator', 'ravager'],
    waves: [],
  },
  {
    id: 6,
    name: 'Sa mạc',
    biome: 'DESERT',
    hpMult: 3.0,
    atkMult: 2.45,
    themeNote: 'Suy yếu & giáp kim cương đầu tiên',
    subtitle: 'Suy yếu & giáp kim cương đầu tiên — Husk, Husk con, Phù thủy và Zombie Kim cương.',
    enemyBaseHp: 24000,
    skyTop: '#D97706',
    skyBottom: '#FDE68A',
    groundTop: '#E5C67E',
    groundDirt: '#B88B4A',
    pathColor: '#D6A860',
    rewardGold: 840,
    rewardDiamonds: 90,
    enemyIds: ['husk', 'baby_husk', 'witch', 'diamond_zombie'],
    waves: [],
  },
  {
    id: 7,
    name: 'Đất màu',
    biome: 'BADLANDS',
    hpMult: 3.6,
    atkMult: 2.85,
    themeNote: 'Đánh lén & tách bầy cực lớn',
    subtitle: 'Đánh lén & tách bầy cực lớn — Nhện tàng hình, Xương Vàng, Z.Kim cương con và Slime to.',
    enemyBaseHp: 42000,
    skyTop: '#9A3412',
    skyBottom: '#FDBA74',
    groundTop: '#C25934',
    groundDirt: '#85341B',
    pathColor: '#D98245',
    rewardGold: 1100,
    rewardDiamonds: 110,
    enemyIds: ['invis_spider', 'gold_skeleton', 'diamond_baby_zombie', 'slime_giant'],
    waves: [],
  },
  {
    id: 8,
    name: 'Tuyết',
    biome: 'SNOW',
    hpMult: 4.3,
    atkMult: 3.3,
    themeNote: 'Làm chậm toàn diện & đốt Nether',
    subtitle: 'Làm chậm toàn diện & đốt Nether — Frostbite, Stray, Xương Kim cương và Zombie Nether.',
    enemyBaseHp: 72000,
    skyTop: '#0284C7',
    skyBottom: '#E0F2FE',
    groundTop: '#F1F5F9',
    groundDirt: '#64748B',
    pathColor: '#CBD5E1',
    rewardGold: 1450,
    rewardDiamonds: 135,
    enemyIds: ['frostbite', 'stray', 'diamond_skeleton', 'netherite_zombie'],
    waves: [],
  },
  {
    id: 9,
    name: 'Hang băng',
    biome: 'ICE_CAVE',
    hpMult: 5.1,
    atkMult: 3.8,
    themeNote: 'Áp lực cao trước thềm trùm cuối',
    subtitle: 'Áp lực cao trước thềm trùm cuối — Enderman Block, Creeper điện, Z.Nether con và Guardian.',
    enemyBaseHp: 120000,
    skyTop: '#082F49',
    skyBottom: '#38BDF8',
    groundTop: '#7DD3FC',
    groundDirt: '#0369A1',
    pathColor: '#BAE6FD',
    rewardGold: 1900,
    rewardDiamonds: 165,
    enemyIds: ['enderman_block', 'charged_creeper', 'netherite_baby_zombie', 'guardian'],
    waves: [],
  },
  {
    id: 10,
    name: 'Biển',
    biome: 'OCEAN',
    hpMult: 6.0,
    atkMult: 4.4,
    themeNote: 'MỐC CUỐI GAME (Kho báu cổ đại & Chiêu Cá)',
    milestoneReward: 'ocean_treasure',
    subtitle: 'MỐC CUỐI GAME (Kho báu cổ đại & Chiêu Cá) — Zombie đuối, Cung đuối, Drowned và Guardian to.',
    enemyBaseHp: 210000,
    skyTop: '#0A4D53',
    skyBottom: '#2DD4BF',
    groundTop: '#14B8A6',
    groundDirt: '#0F4C4C',
    pathColor: '#E5D3A3',
    rewardGold: 2600,
    rewardDiamonds: 220,
    enemyIds: ['drowned', 'drowned_archer', 'drowned_trident', 'elder_guardian'],
    waves: [],
  },
];

/* ==================== 200-STAGE DISTANCE, DEBUT & WAVE GENERATOR ==================== */

/**
 * Deterministic one-time distance distribution per map (1..10):
 * EXACTLY 2 short (2 = Gần), 4 long (3 = Xa), and 14 normal (1 = Bình thường).
 */
export const MAP_DISTANCE_TABLES: Record<number, DistanceLevel[]> = {
  1: [1, 2, 1, 3, 1, 1, 1, 3, 1, 1, 2, 1, 3, 1, 1, 1, 1, 1, 1, 3],
  2: [1, 1, 2, 1, 3, 1, 1, 1, 3, 1, 1, 2, 1, 3, 1, 1, 1, 1, 3, 1],
  3: [1, 1, 1, 2, 1, 3, 1, 1, 1, 3, 1, 1, 2, 1, 1, 3, 1, 1, 1, 3],
  4: [2, 1, 1, 1, 3, 1, 2, 1, 1, 1, 3, 1, 1, 3, 1, 1, 1, 1, 3, 1],
  5: [1, 1, 3, 1, 1, 2, 1, 1, 3, 1, 1, 1, 1, 2, 3, 1, 1, 1, 1, 3],
  6: [1, 2, 1, 1, 3, 1, 1, 1, 1, 3, 1, 2, 1, 3, 1, 1, 1, 3, 1, 1],
  7: [1, 1, 2, 3, 1, 1, 1, 3, 1, 1, 1, 1, 2, 1, 3, 1, 1, 1, 1, 3],
  8: [1, 3, 1, 1, 1, 2, 1, 3, 1, 1, 1, 1, 1, 3, 1, 2, 1, 1, 3, 1],
  9: [1, 1, 1, 3, 1, 1, 2, 1, 1, 3, 1, 1, 1, 2, 1, 3, 1, 1, 1, 3],
  10: [1, 2, 1, 1, 3, 1, 1, 1, 3, 1, 1, 1, 2, 1, 3, 1, 1, 1, 1, 3],
};

/**
 * Deterministic one-time enemy debut sub-stages per map (1..10):
 * - Slot 1 always debuts at sub-stage 1 (Row 1: 1–5)
 * - Slot 2 debuts in Row 2 (6–10)
 * - Slot 3 debuts in Row 3 (11–15), at least 2 sub-stages after Slot 2
 * - Slot 4 debuts in Row 4 (16–20), at least 2 sub-stages after Slot 3
 */
export const MAP_ENEMY_DEBUT_SUBSTAGE: Record<number, [number, number, number, number]> = {
  1: [1, 7, 12, 18],
  2: [1, 8, 13, 17],
  3: [1, 6, 11, 16],
  4: [1, 9, 14, 19],
  5: [1, 10, 12, 17],
  6: [1, 7, 13, 20],
  7: [1, 8, 11, 16],
  8: [1, 6, 14, 18],
  9: [1, 9, 12, 19],
  10: [1, 7, 15, 19],
};

export function getDefaultDistanceLevel(subStage: number, mapId = 1): DistanceLevel {
  const table = MAP_DISTANCE_TABLES[mapId] ?? MAP_DISTANCE_TABLES[1];
  const idx = Math.max(0, Math.min(19, Math.floor(subStage) - 1));
  return table[idx] ?? 1;
}

export function getDistanceLabel(level: DistanceLevel): string {
  if (level === 2) return 'Gần';
  if (level === 3) return 'Xa';
  return 'Thường';
}

export function getDebutEnemyForSubStage(mapId: number, subStage: number): EnemyId | null {
  const stage = STAGES.find((s) => s.id === mapId);
  if (!stage) return null;
  const debuts = MAP_ENEMY_DEBUT_SUBSTAGE[mapId] ?? [1, 7, 12, 18];
  const slotIdx = debuts.indexOf(subStage);
  if (slotIdx === -1) return null;
  return stage.enemyIds[slotIdx] ?? null;
}

/**
 * Returns the active enemy pool for (mapId, subStage), ordered weak -> strong:
 * - For maps 2..10, carries over the strongest enemy (slot 4) from the previous map right from stage 1.
 * - Unlocks map's slot 1..4 according to MAP_ENEMY_DEBUT_SUBSTAGE.
 * - Strictly caps at the 3 strongest unlocked types (fewer if <3 are unlocked yet).
 */
export function getAvailableEnemiesForSubStage(mapId: number, subStage: number): EnemyId[] {
  const stage = STAGES.find((s) => s.id === mapId) ?? STAGES[0];
  const debuts = MAP_ENEMY_DEBUT_SUBSTAGE[mapId] ?? [1, 7, 12, 18];
  const pool: EnemyId[] = [];

  if (mapId > 1) {
    const prevStage = STAGES.find((s) => s.id === mapId - 1);
    if (prevStage) {
      pool.push(prevStage.enemyIds[3]);
    }
  }

  for (let i = 0; i < 4; i++) {
    if (subStage >= debuts[i]) {
      pool.push(stage.enemyIds[i]);
    }
  }

  if (pool.length === 0) return [stage.enemyIds[0]];
  // Strictly keep at most the 3 strongest unlocked types
  return pool.slice(-3);
}

export function getMedalRank(medal: StageMedal | undefined): number {
  if (medal === 'gold') return 3;
  if (medal === 'iron') return 2;
  if (medal === 'bronze') return 1;
  return 0;
}

export function pickBestMedal(prev: StageMedal | undefined, next: StageMedal): StageMedal {
  if (!prev) return next;
  return getMedalRank(next) >= getMedalRank(prev) ? next : prev;
}

export function getStageMedalKey(mapId: number, subStage: number): string {
  return `${mapId}_${subStage}`;
}

export function getStageMedal(
  stageMedals: Record<string, StageMedal> | undefined,
  mapId: number,
  subStage: number
): StageMedal | undefined {
  if (!stageMedals) return undefined;
  return stageMedals[getStageMedalKey(mapId, subStage)];
}

export function generateDefaultSubStageWaves(
  enemyIds: [EnemyId, EnemyId, EnemyId, EnemyId],
  subStage: number,
  spawnIntervalScale = 1,
  mapId = 1
): StageWaveEntry[] {
  const pool = getAvailableEnemiesForSubStage(mapId, subStage);
  const weak = pool[0] ?? enemyIds[0];
  const mid = pool[1] ?? weak;
  const strong = pool[pool.length - 1] ?? weak;
  const debutEnemy = getDebutEnemyForSubStage(mapId, subStage);

  const pace = Math.max(0.45, Math.min(2.2, spawnIntervalScale));
  const density = 1 + Math.floor((subStage - 1) / 5); // 1..4 extra count

  const waves: StageWaveEntry[] = [
    { time: 1.4, enemyId: weak, count: 2 + Math.floor(subStage / 6), interval: 2.0 * pace },
    { time: 8.5 * pace, enemyId: mid, count: 2 + Math.floor(subStage / 7), interval: 2.1 * pace },
    { time: 16 * pace, enemyId: debutEnemy && pool.includes(debutEnemy) ? debutEnemy : weak, count: 2 + Math.floor(density * 0.7), interval: 1.8 * pace },
    { time: 25 * pace, enemyId: mid, count: 2 + density, interval: 1.55 * pace },
    { time: 34 * pace, enemyId: strong, count: subStage >= 18 ? 2 : 1, interval: 3.6 * pace },
    { time: 44 * pace, enemyId: pool.length >= 3 ? strong : mid, count: subStage >= 15 ? 2 : 1 + Math.floor(subStage / 8), interval: 2.6 * pace },
  ];

  return waves;
}

/* ==================== CAMPAIGN PROGRESSION HELPERS (10 MAPS x 20 STAGES) ==================== */
export function getMapClearedSubStage(clearedStages: number[], mapId: number): number {
  if (clearedStages.includes(mapId)) return 20;
  let maxSub = 0;
  for (const val of clearedStages) {
    if (val >= mapId * 1000 && val < (mapId + 1) * 1000) {
      maxSub = Math.max(maxSub, val - mapId * 1000);
    }
  }
  return Math.min(20, maxSub);
}

export function isSubStageUnlocked(
  progress: PlayerProgress,
  mapId: number,
  subStage: number
): boolean {
  if (mapId > progress.unlockedStage) return false;
  if (mapId < progress.unlockedStage) return true;
  const clearedSub = getMapClearedSubStage(progress.clearedStages, mapId);
  return subStage <= Math.min(20, clearedSub + 1);
}

export function applyStageVictoryProgress(
  prev: PlayerProgress,
  mapId: number,
  subStage: number
): { clearedStages: number[]; unlockedStage: number } {
  const prevSub = getMapClearedSubStage(prev.clearedStages, mapId);
  const nextSub = Math.max(prevSub, Math.min(20, subStage));

  // Filter out old marker for this mapId while preserving cleared Map IDs (1..10) & other maps' markers
  const nextCleared = prev.clearedStages.filter(
    (v) => !(v >= mapId * 1000 && v < (mapId + 1) * 1000)
  );
  nextCleared.push(mapId * 1000 + nextSub);

  let nextUnlockedMap = prev.unlockedStage;
  if (nextSub >= 20) {
    if (!nextCleared.includes(mapId)) {
      nextCleared.push(mapId);
    }
    nextUnlockedMap = Math.min(STAGES.length, Math.max(prev.unlockedStage, mapId + 1));
  }

  return {
    clearedStages: nextCleared.slice(0, 20),
    unlockedStage: nextUnlockedMap,
  };
}

/* ==================== NEW QUEST SYSTEM (0 NETHER, HARD-CAPPED) ==================== */
export const DAILY_QUEST_GOLD_CAP = 20000;
export const DAILY_QUEST_DIAMOND_CAP = 10;
export const WEEKLY_QUEST_GOLD_CAP = 80000;
export const WEEKLY_QUEST_DIAMOND_CAP = 50;

export function getCurrentWeekKey(now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return getTodayDateKey(d);
}

export function getMsUntilNextMonday(now = new Date()): number {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const daysToAdd = day === 0 ? 1 : 8 - day;
  d.setDate(d.getDate() + daysToAdd);
  return Math.max(0, d.getTime() - now.getTime());
}

export function createEmptyQuestState(now = new Date()): PlayerQuestState {
  return {
    dailyDate: getTodayDateKey(now),
    weeklyKey: getCurrentWeekKey(now),
    daily: {
      tntShots: 0,
      lightningShots: 0,
      pvpMatches: 0,
      dailyQuestsDone: 0,
      diamondsSpent: 0,
      goldSpent: 0,
    },
    weekly: {
      tntShots: 0,
      lightningShots: 0,
      pvpMatches: 0,
      dailyQuestsDone: 0,
      diamondsSpent: 0,
      goldSpent: 0,
    },
    claimedDaily: [],
    claimedWeekly: [],
    totalMatches: 0,
    claimedMatchStep: 0,
    claimedAccountLevel: 1,
  };
}

const EMPTY_PERIOD_STATS = () => ({
  tntShots: 0,
  lightningShots: 0,
  pvpMatches: 0,
  dailyQuestsDone: 0,
  diamondsSpent: 0,
  goldSpent: 0,
});

function sanitizePeriodStats(raw: Partial<PlayerQuestState['daily']> | undefined) {
  return {
    tntShots: Math.max(0, Math.floor(Number(raw?.tntShots) || 0)),
    lightningShots: Math.max(0, Math.floor(Number(raw?.lightningShots) || 0)),
    pvpMatches: Math.max(0, Math.floor(Number(raw?.pvpMatches) || 0)),
    dailyQuestsDone: Math.max(0, Math.floor(Number(raw?.dailyQuestsDone) || 0)),
    diamondsSpent: Math.max(0, Math.floor(Number(raw?.diamondsSpent) || 0)),
    goldSpent: Math.max(0, Math.floor(Number(raw?.goldSpent) || 0)),
  };
}

/** Automatically resets Daily at 00:00 and Weekly at Monday 00:00 local time. */
export function normalizeQuestState(
  raw: PlayerQuestState | undefined,
  now = new Date()
): PlayerQuestState {
  const todayKey = getTodayDateKey(now);
  const weekKey = getCurrentWeekKey(now);
  const base = raw ?? createEmptyQuestState(now);
  const sameDay = base.dailyDate === todayKey;
  const sameWeek = base.weeklyKey === weekKey;
  return {
    dailyDate: todayKey,
    weeklyKey: weekKey,
    daily: sameDay ? sanitizePeriodStats(base.daily) : EMPTY_PERIOD_STATS(),
    weekly: sameWeek ? sanitizePeriodStats(base.weekly) : EMPTY_PERIOD_STATS(),
    claimedDaily: sameDay && Array.isArray(base.claimedDaily) ? [...base.claimedDaily] : [],
    claimedWeekly: sameWeek && Array.isArray(base.claimedWeekly) ? [...base.claimedWeekly] : [],
    totalMatches: Math.max(0, Math.floor(Number(base.totalMatches) || 0)),
    claimedMatchStep: Math.max(0, Math.floor(Number(base.claimedMatchStep) || 0)),
    claimedAccountLevel: Math.max(1, Math.min(200, Math.floor(Number(base.claimedAccountLevel) || 1))),
  };
}

/** Daily Quests (reset 00:00 local): TNT 10, Lightning 10, PvP 10 */
export const DAILY_QUESTS: PeriodQuestDefinition[] = [
  {
    id: 'd_tnt_10',
    difficulty: 'EASY',
    title: 'Bắn TNT 10 lần',
    description: 'Sử dụng kỹ năng mưa TNT 10 lần trong trận.',
    target: 10,
    statKey: 'tntShots',
    rewardGold: 5000,
    rewardDiamonds: 0,
  },
  {
    id: 'd_lightning_10',
    difficulty: 'MEDIUM',
    title: 'Bắn 10 tia sét',
    description: 'Triệu hồi tia sét 10 lần trong trận.',
    target: 10,
    statKey: 'lightningShots',
    rewardGold: 5000,
    rewardDiamonds: 0,
  },
  {
    id: 'd_pvp_10',
    difficulty: 'HARD',
    title: 'Chơi 10 ván PvP',
    description: 'Chế độ PvP sắp ra mắt.',
    target: 10,
    statKey: 'pvpMatches',
    rewardGold: 10000,
    rewardDiamonds: 1,
    comingSoon: true,
  },
];

/** Weekly Quests (reset Monday 00:00 local) */
export const WEEKLY_QUESTS: PeriodQuestDefinition[] = [
  {
    id: 'w_daily_7',
    difficulty: 'EASY',
    title: 'Hoàn thành 7 nhiệm vụ ngày',
    description: 'Nhận thưởng 7 nhiệm vụ ngày trong tuần.',
    target: 7,
    statKey: 'dailyQuestsDone',
    rewardGold: 50000,
    rewardDiamonds: 7,
  },
  {
    id: 'w_spend_kc_200',
    difficulty: 'MEDIUM',
    title: 'Tiêu 200 kim cương',
    description: 'Sử dụng tổng cộng 200 kim cương trong tuần.',
    target: 200,
    statKey: 'diamondsSpent',
    rewardGold: 100000,
    rewardDiamonds: 0,
  },
  {
    id: 'w_spend_gold_200k',
    difficulty: 'HARD',
    title: 'Tiêu 200.000 vàng',
    description: 'Sử dụng tổng cộng 200.000 vàng trong tuần.',
    target: 200000,
    statKey: 'goldSpent',
    rewardGold: 0,
    rewardDiamonds: 20,
  },
];

/** Lifetime Map Clear reward: Map m => (10,000 * m) Gold & (10 * m) Diamonds (0 Nether) */
export function getMapClearQuestReward(mapId: number): { gold: number; diamonds: number } {
  const m = Math.max(1, Math.min(10, Math.floor(mapId)));
  return {
    gold: 10000 * m,
    diamonds: 10 * m,
  };
}

/** Lifetime Account Level Up reward: +2 Diamonds per level, +5 Diamonds on multiples of 5 (Lv 5, 10, 15, ...) */
export function getLevelMilestoneReward(level: number): { gold: number; diamonds: number } {
  const lv = Math.max(2, Math.floor(level));
  return {
    gold: 0,
    diamonds: lv % 5 === 0 ? 5 : 2,
  };
}

/** Legacy helper kept so unused imports stay safe */
export function getMatchMilestoneReward(_stepNumber: number): { gold: number; diamonds: number } {
  return { gold: 0, diamonds: 0 };
}

/** Legacy exports kept empty to avoid stale summon/upgrade/ownership branches */
export const QUEST_CATEGORIES: { id: 'DAILY' | 'WEEKLY' | 'LIFETIME'; title: string; subtitle: string }[] = [
  { id: 'DAILY', title: 'Ngày', subtitle: 'Reset 00:00 mỗi ngày' },
  { id: 'WEEKLY', title: 'Tuần', subtitle: 'Reset Thứ 2 00:00' },
  { id: 'LIFETIME', title: 'Xuyên suốt', subtitle: 'Không reset' },
];
export const QUESTS: QuestDefinition[] = [];

export const DEFAULT_PROGRESS: PlayerProgress = {
  uid: 'guest',
  displayName: 'Chỉ Huy Khối Vuông',
  gold: 60000,
  diamonds: 500,
  netheriteIngots: 0,
  accountLevel: 1,
  accountExp: 0,
  unlockedStage: 10,
  clearedStages: [],
  squad: ['golem_lut', 'golem_lanh_lan', 'golem_mecha', 'bom', 'titan_golem'],
  squadCardIds: [
    'golem_lut_star_3',
    'golem_lanh_lan_star_4',
    'golem_mecha_star_5',
    'bom_star_7',
    'titan_golem_star_7',
  ],
  unlockedUnits: ['rua', 'rua_sat', 'rua_lon', 'rua_vang', 'rua_luc_si', 'rua_thu_thanh', 'rua_sieu_phao_thu', 'golem_lut', 'golem_lanh_lan', 'golem_mecha', 'bom', 'titan_golem'],
  ownedCards: [
    { uid: 'titan_golem_star_7', unitId: 'titan_golem', star: 7, level: 1, exp: 0, bonusMaxLevel: 0, locked: true },
    { uid: 'titan_golem_star_6', unitId: 'titan_golem', star: 6, level: 1, exp: 0, bonusMaxLevel: 0, locked: true },
    { uid: 'bom_star_7', unitId: 'bom', star: 7, level: 1, exp: 0, bonusMaxLevel: 0, locked: true },
    { uid: 'bom_star_6', unitId: 'bom', star: 6, level: 1, exp: 0, bonusMaxLevel: 0, locked: true },
    { uid: 'golem_mecha_star_5', unitId: 'golem_mecha', star: 5, level: 1, exp: 0, bonusMaxLevel: 0, locked: false },
    { uid: 'golem_lanh_lan_star_4', unitId: 'golem_lanh_lan', star: 4, level: 1, exp: 0, bonusMaxLevel: 0, locked: false },
    { uid: 'golem_lut_star_3', unitId: 'golem_lut', star: 3, level: 1, exp: 0, bonusMaxLevel: 0, locked: false },
    { uid: 'golem_lut_fodder_3a', unitId: 'golem_lut', star: 3, level: 1, exp: 0, bonusMaxLevel: 0, locked: false },
    { uid: 'golem_lut_fodder_3b', unitId: 'golem_lut', star: 3, level: 1, exp: 0, bonusMaxLevel: 0, locked: false },
    { uid: 'rua_sieu_phao_thu_star_7', unitId: 'rua_sieu_phao_thu', star: 7, level: 1, exp: 0, bonusMaxLevel: 0, locked: true },
    { uid: 'rua_thu_thanh_star_6', unitId: 'rua_thu_thanh', star: 6, level: 1, exp: 0, bonusMaxLevel: 0, locked: true },
    { uid: 'rua_luc_si_star_5', unitId: 'rua_luc_si', star: 5, level: 1, exp: 0, bonusMaxLevel: 0, locked: false },
    { uid: 'rua_vang_star_4', unitId: 'rua_vang', star: 4, level: 1, exp: 0, bonusMaxLevel: 0, locked: false },
    { uid: 'rua_lon_star_3', unitId: 'rua_lon', star: 3, level: 1, exp: 0, bonusMaxLevel: 0, locked: false },
    { uid: 'rua_sat_star_2', unitId: 'rua_sat', star: 2, level: 1, exp: 0, bonusMaxLevel: 0, locked: false },
    { uid: 'rua_star_1', unitId: 'rua', star: 1, level: 1, exp: 0, bonusMaxLevel: 0, locked: false },
  ],
  storageLevel: 71,
  unitLevels: { rua: 1001, rua_sat: 2001, rua_lon: 3001, rua_vang: 4001, rua_luc_si: 5001, rua_thu_thanh: 6001, rua_sieu_phao_thu: 7001, golem_lut: 3001, golem_lanh_lan: 4001, golem_mecha: 5001, bom: 7001, titan_golem: 7001 },
  baseLevel: 100,
  mineralLevel: 100,
  mineralCapLevel: 100,
  tntCooldownLevel: 100,
  tntDamageLevel: 100,
  lightningDamageLevel: 100,
  lightningCountLevel: 100,
  skillLevel: 100,
  stats: {
    totalKills: 0,
    totalWins: 0,
    totalSummons: 0,
    totalUpgrades: 0,
  },
  claimedQuests: [],
  settings: {
    soundEnabled: true,
    shakeEnabled: true,
    highParticles: true,
  },
  lastFreeSummonDate: '',
};

export function ensureAllHeroCards(existingCards: OwnedCard[]): OwnedCard[] {
  const result: OwnedCard[] = [...existingCards];
  const seenUids = new Set(result.map((c) => c.uid));
  for (const unitId of ALL_UNIT_IDS) {
    const def = UNIT_DEFINITIONS[unitId];
    if (!def) continue;
    for (const starDef of def.stars) {
      const hasStar = result.some((c) => c.unitId === unitId && c.star === starDef.star);
      if (hasStar) continue;
      let uid = `${unitId}_star_${starDef.star}`;
      let suffix = 1;
      while (seenUids.has(uid)) {
        uid = `${unitId}_star_${starDef.star}_${suffix++}`;
      }
      seenUids.add(uid);
      result.push({
        uid,
        unitId,
        star: starDef.star,
        level: 1,
        exp: 0,
        bonusMaxLevel: 0,
        locked: unitId === 'titan_golem' && starDef.star >= 6,
      });
    }
  }
  return result;
}

export function getCardStorageLimit(storageLevel: number): number {
  const safeLv = Math.max(1, Math.min(71, Math.floor(storageLevel || 1)));
  return 30 + (safeLv - 1) * 10;
}

export function getStorageUpgradeCost(storageLevel: number): number {
  return 5 * Math.max(1, Math.floor(storageLevel || 1));
}

export function getStandardUpgradeCost(level: number): number {
  return 1000 * Math.max(1, Math.floor(level || 1));
}

export function getMineralRate(mineralLevel: number): number {
  const lv = Math.max(1, Math.min(100, Math.floor(mineralLevel || 1)));
  return 5 + 3 * (lv - 1);
}

export function getMineralCap(mineralCapLevel: number): number {
  const lv = Math.max(1, Math.min(100, Math.floor(mineralCapLevel || 1)));
  return 300 + 150 * (lv - 1);
}

export function getTntCooldown(tntCooldownLevel: number): number {
  const lv = Math.max(1, Math.min(100, Math.floor(tntCooldownLevel || 1)));
  return Math.max(8, Number((30 - 1.2 * (lv - 1)).toFixed(1)));
}

export function getTntDamage(tntDamageLevel: number): number {
  const lv = Math.max(1, Math.min(100, Math.floor(tntDamageLevel || 1)));
  return 120 + 90 * (lv - 1);
}

export function getLightningBoltDamage(lightningDamageLevel: number): number {
  const lv = Math.max(1, Math.min(100, Math.floor(lightningDamageLevel || 1)));
  return 1000 + 495 * (lv - 1);
}

export function getLightningBoltCount(lightningCountLevel: number): number {
  const lv = Math.max(1, Math.min(100, Math.floor(lightningCountLevel || 1)));
  return 1 + Math.floor((lv - 1) / 3);
}

export function getCardUpgradeCost(star: number, level: number): number {
  return 65 + Math.max(1, star) * 55 + Math.max(1, level) * 22;
}

/* ==================== EXACT CARD SELL FORMULA ==================== */
// 5★ Lv.1 = 2,625 Gold, +125/level (5★ Lv.60 = 10,000 Gold), ~1.55x per star (4★ Lv.1 = 1,696 Gold)
const SELL_BASE_BY_STAR: Record<number, { base: number; step: number }> = {
  1: { base: 458, step: 22 },
  2: { base: 709, step: 34 },
  3: { base: 1096, step: 52 },
  4: { base: 1696, step: 81 },
  5: { base: 2625, step: 125 },
  6: { base: 4069, step: 194 },
  7: { base: 6307, step: 300 },
};

export function getCardSellValue(star: number, level: number): number {
  const s = Math.max(1, Math.min(7, Math.floor(star || 1)));
  const lv = Math.max(1, Math.floor(level || 1));
  const row = SELL_BASE_BY_STAR[s] ?? SELL_BASE_BY_STAR[1];
  return Math.round(row.base + (lv - 1) * row.step);
}

/* ==================== UNIFIED HERO EXP, FODDER UPGRADE & EVOLUTION ==================== */
export function getCardBaseMaxLevel(unitId: UnitId, star: number): number {
  const def = UNIT_DEFINITIONS[unitId];
  const s = Math.max(1, Math.min(7, Math.floor(star || 1)));
  const starDef =
    def?.stars.find((st) => st.star === s) ??
    def?.stars[Math.min(def.stars.length - 1, Math.max(0, s - 1))];
  return starDef?.maxLevel ?? 20 + (s - 1) * 10;
}

export function getCardEffectiveMaxLevel(card: {
  unitId: UnitId;
  star: number;
  bonusMaxLevel?: number;
}): number {
  const baseMax = getCardBaseMaxLevel(card.unitId, card.star);
  const bonus = Math.min(20, Math.max(0, Math.floor(card.bonusMaxLevel ?? 0)));
  return Math.min(80, baseMax + bonus);
}

/** Cumulative EXP required to reach `level` from Lv.1 (hidden increasing curve). */
export function getHeroTotalExpToLevel(level: number): number {
  const lv = Math.max(1, Math.floor(level || 1));
  if (lv <= 1) return 0;
  return Math.round(10.65 * Math.pow(lv - 1, 1.8));
}

export function getHeroExpToNext(level: number): number {
  const lv = Math.max(1, Math.floor(level || 1));
  return Math.max(10, getHeroTotalExpToLevel(lv + 1) - getHeroTotalExpToLevel(lv));
}

export function resolveHeroLevelFromExp(totalExp: number, maxLevel: number): {
  level: number;
  expIntoLevel: number;
  expToNext: number;
  percent: number;
} {
  let lv = 1;
  while (lv < maxLevel && totalExp >= getHeroTotalExpToLevel(lv + 1)) {
    lv += 1;
  }
  if (lv >= maxLevel) {
    return {
      level: maxLevel,
      expIntoLevel: 0,
      expToNext: getHeroExpToNext(maxLevel),
      percent: 100,
    };
  }
  const floorExp = getHeroTotalExpToLevel(lv);
  const nextNeed = getHeroExpToNext(lv);
  const into = Math.max(0, Math.floor(totalExp - floorExp));
  return {
    level: lv,
    expIntoLevel: into,
    expToNext: nextNeed,
    percent: Math.min(99, Math.round((into / nextNeed) * 100)),
  };
}

/** EXP granted when sacrificing a fodder card (calibrated: 4★ Lv.1 = 3,050 EXP). */
export function getFodderExpValue(card: { star: number; level: number }): number {
  const s = Math.max(1, Math.min(7, Math.floor(card.star || 1)));
  const lv = Math.max(1, Math.floor(card.level || 1));
  const starBase = 3050 * Math.pow(1.85, s - 4);
  const levelBonus = (lv - 1) * (42 * Math.pow(1.45, s - 4));
  return Math.round(starBase + levelBonus);
}

const FODDER_GOLD_CURVE_5STAR_4FOD = [0, 7700, 19800, 34500, 50800];

export function getHeroUpgradePreview(
  target: { unitId: UnitId; star: number; level: number; exp?: number; bonusMaxLevel?: number },
  fodderList: { unitId: UnitId; star: number; level: number }[]
) {
  const safeFodder = fodderList.slice(0, 4);
  const n = safeFodder.length;
  const curBonus = Math.min(20, Math.max(0, Math.floor(target.bonusMaxLevel ?? 0)));
  const baseMax = getCardBaseMaxLevel(target.unitId, target.star);
  const sameUnitCount = safeFodder.filter((f) => f.unitId === target.unitId).length;
  const newBonusMaxLevel = Math.min(20, curBonus + sameUnitCount * 5);
  const maxLevel = Math.min(80, baseMax + newBonusMaxLevel);

  const curTotalExp = getHeroTotalExpToLevel(target.level) + Math.max(0, Math.floor(target.exp ?? 0));
  const expGain = safeFodder.reduce((acc, f) => acc + getFodderExpValue(f), 0);
  const nextTotalExp = curTotalExp + expGain;
  const resolved = resolveHeroLevelFromExp(nextTotalExp, maxLevel);

  // Calibrated gold cost: 5★ Lv.1 + 1/2/3/4 × (4★ Lv.1)
  let goldCost = 0;
  if (n > 0) {
    const baseCurve = FODDER_GOLD_CURVE_5STAR_4FOD[n] ?? 50800;
    const avgFodStar = safeFodder.reduce((s, f) => s + f.star, 0) / n;
    const targetStarMult = Math.pow(1.42, target.star - 5);
    const fodderStarMult = avgFodStar === 4 ? 1 : Math.pow(1.22, avgFodStar - 4);
    const targetLvMult = 1 + Math.max(0, target.level - 1) * 0.012;
    goldCost = Math.round(baseCurve * targetStarMult * fodderStarMult * targetLvMult);
  }

  return {
    fodderCount: n,
    sameUnitCount,
    expGain,
    oldLevel: target.level,
    newLevel: resolved.level,
    newExp: resolved.expIntoLevel,
    newExpPercent: resolved.percent,
    levelsGained: Math.max(0, resolved.level - target.level),
    oldMaxLevel: Math.min(80, baseMax + curBonus),
    newMaxLevel: maxLevel,
    bonusCapAdded: newBonusMaxLevel - curBonus,
    newBonusMaxLevel,
    goldCost,
    reachedCap: resolved.level >= maxLevel,
  };
}

export function getCardEvolutionCost(star: number): number {
  const table = [0, 3500, 9000, 18500, 36000, 68000, 125000, 0];
  return table[Math.max(1, Math.min(7, Math.floor(star || 1)))] ?? 0;
}

/* ==================== EXACT CAMPAIGN PROGRESSION LAWS (MÀN 1..200) ==================== */
export function getGlobalStageNumber(mapId: number, subStage = 1): number {
  return Math.max(1, (Math.max(1, Math.floor(mapId)) - 1) * 20 + Math.max(1, Math.min(20, Math.floor(subStage))));
}

/** Exact linear law: Màn 19 = 1740, 20 = 1800, 21 = 1860, ..., 25 = 2100 (+60/stage). */
export function getStageGoldRewardByGlobal(globalStage: number): number {
  return 600 + Math.max(1, Math.floor(globalStage)) * 60;
}

/**
 * Exact enemy base HP law:
 * - Map 1 (1..19): 10 + (sub - 1) * 50  => Màn 1 = 10, Màn 18 = 860, Màn 19 = 910
 * - Map 1 (20 Boss): 1,910 (+1,000 spike)
 * - Map 2 (21..39): 4,020 + (sub - 1) * 200 => Màn 21 = 4,020 .. Màn 25 = 4,820
 * - Map 2 (40 Boss): 10,120 (+2,500 spike)
 * - Map 3+: smooth geometric escalation
 */
export function getEnemyBaseHpByGlobal(globalStage: number): number {
  const g = Math.max(1, Math.floor(globalStage));
  const mapId = Math.floor((g - 1) / 20) + 1;
  const sub = ((g - 1) % 20) + 1;

  if (mapId === 1) {
    if (sub === 20) return 1910;
    return 10 + (sub - 1) * 50;
  }
  if (mapId === 2) {
    if (sub === 20) return 4020 + 18 * 200 + 2500; // 10,120
    return 4020 + (sub - 1) * 200;
  }

  let start = 4020;
  let step = 200;
  let bossBonus = 2500;
  for (let m = 3; m <= mapId; m++) {
    start = Math.round(start * 2.15);
    step = Math.round(step * 1.9);
    bossBonus = Math.round(bossBonus * 2.1);
  }
  if (sub === 20) return start + 18 * step + bossBonus;
  return start + (sub - 1) * step;
}

/** Account EXP curve: ~42%–45% per stage clear around Lv.9–11 (Màn 19..25). */
export function getAccountExpToNext(level: number): number {
  return Math.round(80 + Math.max(1, Math.floor(level || 1)) * 14);
}

export function getStageAccountExp(globalStage: number): number {
  return Math.round(62 + Math.max(1, Math.floor(globalStage)) * 1.5);
}

/** Deployed Hero battle EXP: uses same hidden EXP curve (~65% Lv.4, ~58% Lv.6, ~15–18% Lv.24–25). */
export function getStageHeroExp(globalStage: number): number {
  return Math.round(12 + Math.max(1, Math.floor(globalStage)) * 1.15);
}

export function applyAccountExpGain(
  currentLevel: number,
  currentExp: number,
  gainedExp: number
): { accountLevel: number; accountExp: number; leveledUp: boolean } {
  let lv = Math.max(1, Math.floor(currentLevel || 1));
  let exp = Math.max(0, Math.floor(currentExp || 0)) + Math.max(0, Math.floor(gainedExp || 0));
  let leveledUp = false;
  while (lv < 200 && exp >= getAccountExpToNext(lv)) {
    exp -= getAccountExpToNext(lv);
    lv += 1;
    leveledUp = true;
  }
  return { accountLevel: lv, accountExp: exp, leveledUp };
}

export function getScaledUnitStats(id: UnitId, rawEncodedLevel: number) {
  const def = UNIT_DEFINITIONS[id];
  if (!def || !def.stars?.length) {
    const { star, level } = decodeUnitStarAndLevel(rawEncodedLevel, 7);
    return {
      id,
      name: id || 'Chưa đặt tên',
      role: 'Đang phát triển',
      rarity: getUnitRarityForStar(star),
      maxStar: 7,
      star,
      level,
      maxLevel: 20 + (star - 1) * 10,
      appearance: 'Đang thiết kế',
      skillDesc: 'Đang thiết kế',
      attackType: 'Tấn công đơn',
      special: 'Không',
      description: '',
      accentColor: '#94A3B8',
      cost: DEV_TEST_MODE ? DEV_TEST_DEPLOY_COST : 50,
      damage: 10,
      hp: 50,
      speed: 80,
      range: 70,
      attackRate: 1.0,
      cooldown: 4.0,
      cooldownSec: 10,
      aoeRadius: 0,
      knockback: 20,
      critChance: 0.1,
      isAnimal: false,
      isFlying: false,
      isRanged: false,
      isHealer: false,
      isBuffer: false,
    };
  }
  const { star, level } = decodeUnitStarAndLevel(rawEncodedLevel, def.maxStar);
  const starDef =
    def.stars.find((s) => s.star === star) ??
    def.stars[Math.min(def.stars.length - 1, Math.max(0, star - 1))];

  const isGolemUnit =
    id === 'titan_golem' ||
    id === 'golem_lut' ||
    id === 'golem_lanh_lan' ||
    id === 'golem_mecha' ||
    id === 'rua' ||
    id === 'rua_sat' ||
    id === 'rua_lon' ||
    id === 'rua_vang' ||
    id === 'rua_luc_si' ||
    id === 'rua_thu_thanh' ||
    id === 'rua_sieu_phao_thu';
  const costLv1 =
    DEV_TEST_MODE && !isGolemUnit ? DEV_TEST_DEPLOY_COST : starDef.deployCost.base;
  // Exact deploy cost rule: increases every 10 levels (11, 21, 31...) by the star's base maxLevel (e.g. 5★ -> +60 per step)
  const cost =
    DEV_TEST_MODE && !isGolemUnit
      ? DEV_TEST_DEPLOY_COST
      : Math.round(costLv1 + starDef.maxLevel * Math.floor((level - 1) / 10));
  // Exact ATK/HP scaling rule: base * (1 + 28% * (Lv - 1)) for ATK, base * (1 + 32% * (Lv - 1)) for HP
  const damage = Math.round(starDef.atk.base * (1 + 0.28 * (level - 1)));
  const hp = Math.round(starDef.hp.base * (1 + 0.32 * (level - 1)));
  // Standard map = 100m ≈ 800px (1m = 8px); exact-spec units run at speed * 8px/s (Rùa/Golem 3★/4★: 5m/s=40px/s, 5★: 10m/s=80px/s, 6★: 160px/s, 7★: 120px/s)
  const speedPx =
    isGolemUnit
      ? Math.round(starDef.speed * 8)
      : starDef.attackIntervalSec !== undefined
        ? Math.round(Math.min(117, Math.max(14, starDef.speed * 7)))
        : Math.round(starDef.speed * 28);
  const rangePx =
    id === 'titan_golem'
      ? 42
      : id === 'golem_lut' || id === 'golem_lanh_lan' || id === 'golem_mecha'
        ? Math.round(starDef.range * 8) + 18
        : id === 'rua' || id === 'rua_sat'
          ? Math.round(starDef.range * 8) + 22
          : id === 'rua_lon'
            ? Math.round(starDef.range * 8) + 26
            : id === 'rua_vang'
              ? Math.round(starDef.range * 8) + 30
              : id === 'rua_luc_si' || id === 'rua_thu_thanh' || id === 'rua_sieu_phao_thu'
                ? Math.round(starDef.range * 8)
        : starDef.attackIntervalSec !== undefined
          ? starDef.range <= 0
            ? 48
            : Math.round(starDef.range * 70)
          : starDef.range <= 1.5
            ? Math.round(58 + (starDef.range - 1) * 32)
            : Math.round(starDef.range * 70);
  const attackRate =
    starDef.attackIntervalSec !== undefined
      ? starDef.attackIntervalSec
      : Number(Math.max(0.38, 4.4 / starDef.atkSpeed).toFixed(2));
  // Exact cooldown rule: directly proportional to Lv.1 deploy cost (every 5 mineral = 1s cooldown), except Golem line (exact specified seconds)
  const cooldownSec =
    isGolemUnit ? starDef.cooldownSec : Number((costLv1 / 5).toFixed(1));
  const cooldown = cooldownSec;
  const aoeRadius =
    starDef.aoeRadiusPx !== undefined
      ? starDef.aoeRadiusPx
      : starDef.aoeUnits !== undefined
        ? starDef.aoeUnits * 70
        : starDef.attackType.includes('lan') ||
            starDef.attackType.includes('AoE') ||
            starDef.attackType.includes('Buff') ||
            starDef.attackType.includes('Hồi máu AoE') ||
            starDef.attackType.includes('toàn')
          ? starDef.range >= 2.5
            ? 110
            : 78
          : 0;

  return {
    ...def,
    name: starDef.starName ?? def.name,
    star,
    level,
    maxLevel: starDef.maxLevel,
    appearance: starDef.appearance,
    skillDesc: starDef.skillDesc,
    attackType: starDef.attackType,
    special: starDef.special,
    rarity: getUnitRarityForStar(star),
    cost,
    damage,
    hp,
    speed: speedPx,
    range: rangePx,
    attackRate,
    cooldown,
    cooldownSec,
    aoeRadius,
    knockback: starDef.knockback ?? def.knockback ?? 20,
    isRanged: starDef.isRanged ?? def.isRanged ?? false,
    projectileKind: starDef.projectileKind,
    healAlliesPctOnAttack: starDef.healAlliesPctOnAttack ?? 0,
    sizeUnits: starDef.sizeUnits ?? 2,
    aoeUnits: starDef.aoeUnits ?? 0,
    visualScale: starDef.visualScale ?? (star >= 7 ? 1.66 : star === 6 ? 1.52 : 1),
    archetypeLabel: starDef.archetypeLabel,
  };
}

export function getBaseMaxHp(baseLevel: number): number {
  const lv = Math.max(1, Math.min(100, Math.floor(baseLevel || 1)));
  return 500 + 250 * (lv - 1);
}

export function getSkillPowerMultiplier(skillLevel: number): number {
  return 1 + (skillLevel - 1) * 0.25;
}

export function getEconomyBaselineForMap(mapId: number) {
  if (mapId >= 8) return { energyPerSec: 15, maxEnergy: 1400, label: 'Cuối game (Map 8-10)' };
  if (mapId >= 4) return { energyPerSec: 10, maxEnergy: 600, label: 'Giữa game (Map 4-7)' };
  return { energyPerSec: 6, maxEnergy: 250, label: 'Đầu game (Map 1-3)' };
}

export function getMineralConfig(tier: number, mineralLevel: number, mapId = 1, mineralCapLevel?: number) {
  const econ = getEconomyBaselineForMap(mapId);
  const tierFactor = Math.pow(1.42, tier - 1);
  const baseRate = getMineralRate(mineralLevel);
  const baseCap = getMineralCap(mineralCapLevel ?? mineralLevel);
  const maxMineral = Math.round(baseCap * tierFactor);
  const regenPerSec = Number((baseRate * Math.pow(1.32, tier - 1)).toFixed(1));
  const upgradeCost = Math.round((econ.maxEnergy * 0.3) * Math.pow(1.38, tier - 1));
  return { maxMineral, regenPerSec, upgradeCost, maxTier: 8 };
}

export function calculateSquadPower(progress: PlayerProgress): number {
  let sum = progress.baseLevel * 120 + progress.skillLevel * 100;
  for (const id of progress.squad) {
    if (!UNIT_DEFINITIONS[id]) continue;
    const raw = progress.unitLevels[id] || 1001;
    const st = getScaledUnitStats(id, raw);
    sum += st.hp + st.damage * 4;
  }
  return Math.round(sum);
}
