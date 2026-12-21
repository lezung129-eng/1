import { getTodayDateKey } from './gameData';

export interface GoldExchangeOffer {
  id: string;
  diamondsCost: number;
  goldAmount: number;
  bonusLabel?: string;
}

export interface RechargePackDef {
  id: string;
  name: string;
  priceVnd: number;
  baseDiamonds: number;
  gold: number;
  netherite: number;
  highlight?: boolean;
}

export interface ShopState {
  firstRechargeClaimed: boolean;
  purchasedDoublePackIds: string[];
  monthlyCardExpiresAt: string; // YYYY-MM-DD inclusive, or ''
  monthlyCardLastClaimDate: string; // YYYY-MM-DD, or ''
}

export const GOLD_EXCHANGE_OFFERS: GoldExchangeOffer[] = [
  { id: 'ex_10', diamondsCost: 10, goldAmount: 20_000 },
  { id: 'ex_20', diamondsCost: 20, goldAmount: 50_000, bonusLabel: '+25%' },
  { id: 'ex_50', diamondsCost: 50, goldAmount: 150_000, bonusLabel: '+50%' },
  { id: 'ex_100', diamondsCost: 100, goldAmount: 350_000, bonusLabel: '+75%' },
];

export const FIRST_RECHARGE_PACK = {
  id: 'first_recharge_5k',
  name: 'Gói Nạp Đầu',
  priceVnd: 5_000,
  diamonds: 30,
  gold: 50_000,
  cardStar: 3,
} as const;

export const REGULAR_RECHARGE_PACKS: RechargePackDef[] = [
  {
    id: 'pack_20k',
    name: 'Túi Khởi Hành',
    priceVnd: 20_000,
    baseDiamonds: 40,
    gold: 40_000,
    netherite: 0,
  },
  {
    id: 'pack_50k',
    name: 'Rương Chiến Binh',
    priceVnd: 50_000,
    baseDiamonds: 110,
    gold: 100_000,
    netherite: 0,
  },
  {
    id: 'pack_100k',
    name: 'Rương Chỉ Huy',
    priceVnd: 100_000,
    baseDiamonds: 230,
    gold: 200_000,
    netherite: 20,
    highlight: true,
  },
  {
    id: 'pack_200k',
    name: 'Kho Báu Kim Cương',
    priceVnd: 200_000,
    baseDiamonds: 480,
    gold: 450_000,
    netherite: 50,
  },
  {
    id: 'pack_500k',
    name: 'Kho Báu Hoàng Gia',
    priceVnd: 500_000,
    baseDiamonds: 1_250,
    gold: 1_200_000,
    netherite: 150,
    highlight: true,
  },
];

export const MONTHLY_CARD_PACK = {
  id: 'monthly_card_50k',
  name: 'Thẻ Tháng',
  priceVnd: 50_000,
  durationDays: 30,
  instantDiamonds: 60,
  dailyDiamonds: 10,
  dailyGold: 15_000,
  totalDiamonds: 360,
  totalGold: 450_000,
} as const;

const SHOP_STORAGE_KEY = 'blockdorado_shop_state_v1';

export const DEFAULT_SHOP_STATE: ShopState = {
  firstRechargeClaimed: false,
  purchasedDoublePackIds: [],
  monthlyCardExpiresAt: '',
  monthlyCardLastClaimDate: '',
};

function isDateKey(v: unknown): v is string {
  return typeof v === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(v);
}

export function loadShopState(): ShopState {
  try {
    const raw = localStorage.getItem(SHOP_STORAGE_KEY);
    if (!raw) return DEFAULT_SHOP_STATE;
    const parsed = JSON.parse(raw) as Partial<ShopState>;
    const validPackIds = new Set(REGULAR_RECHARGE_PACKS.map((p) => p.id));
    return {
      firstRechargeClaimed: Boolean(parsed.firstRechargeClaimed),
      purchasedDoublePackIds: Array.isArray(parsed.purchasedDoublePackIds)
        ? Array.from(new Set(parsed.purchasedDoublePackIds.filter((id) => validPackIds.has(id))))
        : [],
      monthlyCardExpiresAt: isDateKey(parsed.monthlyCardExpiresAt)
        ? parsed.monthlyCardExpiresAt
        : '',
      monthlyCardLastClaimDate: isDateKey(parsed.monthlyCardLastClaimDate)
        ? parsed.monthlyCardLastClaimDate
        : '',
    };
  } catch {
    return DEFAULT_SHOP_STATE;
  }
}

export function saveShopState(state: ShopState) {
  try {
    localStorage.setItem(SHOP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota
  }
}

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export function addDaysToDateKey(baseKey: string, days: number): string {
  const [y, m, d] = baseKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + days);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function getMonthlyCardDaysLeft(expiresAt: string, today = getTodayDateKey()): number {
  if (!isDateKey(expiresAt) || expiresAt < today) return 0;
  const [y1, m1, d1] = today.split('-').map(Number);
  const [y2, m2, d2] = expiresAt.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.max(0, Math.round((t2 - t1) / 86_400_000) + 1);
}

export function canClaimMonthlyDaily(state: ShopState, today = getTodayDateKey()): boolean {
  return getMonthlyCardDaysLeft(state.monthlyCardExpiresAt, today) > 0 && state.monthlyCardLastClaimDate !== today;
}
