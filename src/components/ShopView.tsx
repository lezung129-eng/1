import { Calendar, Check, Crown, Gift, Repeat, Sparkles, Star, X } from 'lucide-react';
import { useState } from 'react';
import { UNIT_DEFINITIONS } from '../data/gameData';
import {
  canClaimMonthlyDaily,
  FIRST_RECHARGE_PACK,
  formatVnd,
  getMonthlyCardDaysLeft,
  GOLD_EXCHANGE_OFFERS,
  MONTHLY_CARD_PACK,
  RechargePackDef,
  REGULAR_RECHARGE_PACKS,
  ShopState,
} from '../data/shopData';
import { PlayerProgress, UnitId } from '../types/game';
import { HeroAvatarTile } from './HeroAvatarTile';
import {
  MinecraftDiamondIcon,
  MinecraftGoldIcon,
  MinecraftNetheriteIcon,
} from './LobbyIcons';
import { SubViewShell } from './LobbySubViews';

type ShopTab = 'TOPUP' | 'EXCHANGE';

type PendingPurchase =
  | { kind: 'FIRST_RECHARGE' }
  | { kind: 'MONTHLY_CARD' }
  | { kind: 'REGULAR'; pack: RechargePackDef };

interface ShopViewProps {
  progress: PlayerProgress;
  shopState: ShopState;
  lastRewardCard: { unitId: UnitId; star: number } | null;
  onDismissRewardCard: () => void;
  onExchangeGold: (offerId: string) => boolean;
  onPurchaseFirstRecharge: () => boolean;
  onPurchaseRegularPack: (packId: string) => void;
  onPurchaseMonthlyCard: () => void;
  onClaimMonthlyDaily: () => void;
  onBack: () => void;
}

export function ShopView({
  progress,
  shopState,
  lastRewardCard,
  onDismissRewardCard,
  onExchangeGold,
  onPurchaseFirstRecharge,
  onPurchaseRegularPack,
  onPurchaseMonthlyCard,
  onClaimMonthlyDaily,
  onBack,
}: ShopViewProps) {
  const [tab, setTab] = useState<ShopTab>('TOPUP');
  const [pending, setPending] = useState<PendingPurchase | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const daysLeft = getMonthlyCardDaysLeft(shopState.monthlyCardExpiresAt);
  const canClaimDaily = canClaimMonthlyDaily(shopState);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2000);
  };

  const handleConfirmPurchase = () => {
    if (!pending) return;
    if (pending.kind === 'FIRST_RECHARGE') {
      const ok = onPurchaseFirstRecharge();
      if (ok) showToast('Đã nhận Gói Nạp Đầu!');
      else showToast('Kho thẻ đã đầy hoặc gói đã mua.');
    } else if (pending.kind === 'MONTHLY_CARD') {
      onPurchaseMonthlyCard();
      showToast('Đã kích hoạt Thẻ Tháng (+60 KC ngay)!');
    } else {
      const alreadyBought = shopState.purchasedDoublePackIds.includes(pending.pack.id);
      const totalKc = alreadyBought ? pending.pack.baseDiamonds : pending.pack.baseDiamonds * 2;
      onPurchaseRegularPack(pending.pack.id);
      showToast(`Đã nhận +${totalKc.toLocaleString()} KC & ${pending.pack.gold.toLocaleString()} Vàng!`);
    }
    setPending(null);
  };

  return (
    <SubViewShell
      title="Cửa Hàng"
      gold={progress.gold}
      diamonds={progress.diamonds}
      netheriteIngots={progress.netheriteIngots}
      onBack={onBack}
      footer={
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setTab('TOPUP')}
            className={`voxel-btn px-5 py-2 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer flex items-center gap-1.5 ${
              tab === 'TOPUP'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800/90 text-slate-200'
            }`}
          >
            <Crown className="w-4 h-4" />
            Gói Nạp
            {canClaimDaily && (
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-[#0F172A]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('EXCHANGE')}
            className={`voxel-btn px-5 py-2 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer flex items-center gap-1.5 ${
              tab === 'EXCHANGE'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-800/90 text-slate-200'
            }`}
          >
            <Repeat className="w-4 h-4" />
            Đổi Vàng
          </button>
        </div>
      }
    >
      {/* Inline toast feedback */}
      {toast && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 voxel-panel bg-emerald-600 text-white px-4 py-1.5 rounded-xl font-display font-bold text-xs shadow-xl pointer-events-none">
          {toast}
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-2">
        <div className="max-w-4xl mx-auto flex flex-col gap-3 pb-2">
          {tab === 'TOPUP' ? (
            <>
              {/* Row 1: First Recharge (5k) + Monthly Card (50k) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* 1. First Recharge 5.000đ */}
                <div className="voxel-panel relative overflow-hidden rounded-2xl p-3.5 bg-gradient-to-br from-rose-950/95 via-amber-950/95 to-slate-900/95 border-amber-400/90 flex flex-col justify-between gap-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-amber-500 border-2 border-[#0F172A] flex items-center justify-center shrink-0">
                        <Gift className="w-5 h-5 text-slate-950" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-sm text-amber-200 leading-tight">
                          {FIRST_RECHARGE_PACK.name}
                        </h3>
                        <span className="text-[10px] font-bold text-rose-300">
                          Chỉ mua 1 lần duy nhất
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-rose-600 border border-[#0F172A] text-[10px] font-mono-num font-bold text-white shrink-0">
                      HOT
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 bg-slate-950/70 border border-cyan-400/50 rounded-lg px-2 py-1">
                      <MinecraftDiamondIcon className="w-4 h-4" />
                      <span className="font-mono-num text-xs font-bold text-cyan-200">
                        +{FIRST_RECHARGE_PACK.diamonds} KC
                      </span>
                    </div>
                    <div className="flex items-center gap-1 bg-slate-950/70 border border-amber-400/50 rounded-lg px-2 py-1">
                      <MinecraftGoldIcon className="w-4 h-4" />
                      <span className="font-mono-num text-xs font-bold text-amber-200">
                        +{FIRST_RECHARGE_PACK.gold.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 bg-slate-950/70 border border-yellow-300/60 rounded-lg px-2 py-1">
                      <Star className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
                      <span className="font-mono-num text-xs font-bold text-yellow-200">
                        1 Thẻ {FIRST_RECHARGE_PACK.cardStar}★
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={shopState.firstRechargeClaimed}
                    onClick={() => setPending({ kind: 'FIRST_RECHARGE' })}
                    className={`voxel-btn w-full py-2 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 ${
                      shopState.firstRechargeClaimed
                        ? 'bg-slate-700 text-slate-300 cursor-not-allowed'
                        : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 cursor-pointer'
                    }`}
                  >
                    {shopState.firstRechargeClaimed ? (
                      <>
                        <Check className="w-4 h-4" />
                        Đã Mua
                      </>
                    ) : (
                      formatVnd(FIRST_RECHARGE_PACK.priceVnd)
                    )}
                  </button>
                </div>

                {/* 3. Monthly Card 50.000đ / 30 days */}
                <div className="voxel-panel relative overflow-hidden rounded-2xl p-3.5 bg-gradient-to-br from-indigo-950/95 via-sky-950/95 to-slate-900/95 border-cyan-400/90 flex flex-col justify-between gap-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-cyan-400 border-2 border-[#0F172A] flex items-center justify-center shrink-0">
                        <Calendar className="w-5 h-5 text-slate-950" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-sm text-cyan-200 leading-tight">
                          {MONTHLY_CARD_PACK.name} (30 ngày)
                        </h3>
                        <span className="text-[10px] font-bold text-sky-200/90">
                          Tổng {MONTHLY_CARD_PACK.totalDiamonds} KC + {MONTHLY_CARD_PACK.totalGold.toLocaleString()} Vàng
                        </span>
                      </div>
                    </div>
                    {daysLeft > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-600 border border-[#0F172A] text-[10px] font-mono-num font-bold text-white shrink-0">
                        Còn {daysLeft} ngày
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-slate-950/70 border border-cyan-400/40 rounded-lg px-2 py-1.5 flex items-center gap-1.5">
                      <MinecraftDiamondIcon className="w-4 h-4 shrink-0" />
                      <span className="font-semibold text-white">
                        Ngay: <strong className="text-cyan-300">+{MONTHLY_CARD_PACK.instantDiamonds} KC</strong>
                      </span>
                    </div>
                    <div className="bg-slate-950/70 border border-amber-400/40 rounded-lg px-2 py-1.5 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span className="font-semibold text-white truncate">
                        Mỗi ngày: <strong className="text-amber-300">{MONTHLY_CARD_PACK.dailyDiamonds} KC + 15k</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {daysLeft > 0 && (
                      <button
                        type="button"
                        disabled={!canClaimDaily}
                        onClick={() => {
                          onClaimMonthlyDaily();
                          showToast('Đã nhận quà Thẻ Tháng hôm nay!');
                        }}
                        className={`voxel-btn flex-1 py-2 rounded-xl font-display font-bold text-xs flex items-center justify-center gap-1 ${
                          canClaimDaily
                            ? 'bg-emerald-500 text-slate-950 cursor-pointer'
                            : 'bg-slate-700 text-slate-300 cursor-not-allowed'
                        }`}
                      >
                        {canClaimDaily ? 'Nhận Hôm Nay' : 'Đã Nhận'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPending({ kind: 'MONTHLY_CARD' })}
                      className={`voxel-btn py-2 rounded-xl bg-cyan-400 text-slate-950 font-display font-bold text-xs sm:text-sm cursor-pointer ${
                        daysLeft > 0 ? 'px-4' : 'w-full'
                      }`}
                    >
                      {daysLeft > 0
                        ? `Gia hạn · ${formatVnd(MONTHLY_CARD_PACK.priceVnd)}`
                        : formatVnd(MONTHLY_CARD_PACK.priceVnd)}
                    </button>
                  </div>
                </div>
              </div>

              {/* Row 2: 5 Regular Top-Up Packs (x2 base KC on first buy per pack) */}
              <div className="flex items-center justify-between px-0.5 pt-1">
                <h3 className="font-display font-bold text-xs sm:text-sm text-amber-300">
                  Gói Nạp Thường (Lần đầu mỗi gói x2 KC gốc)
                </h3>
                <span className="text-[10px] font-semibold text-slate-400">
                  Mô phỏng test
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {REGULAR_RECHARGE_PACKS.map((pack) => {
                  const hasDoubleBonus = !shopState.purchasedDoublePackIds.includes(pack.id);
                  const grantDiamonds = hasDoubleBonus ? pack.baseDiamonds * 2 : pack.baseDiamonds;

                  return (
                    <div
                      key={pack.id}
                      className={`voxel-panel relative rounded-2xl p-2.5 flex flex-col justify-between gap-2 bg-slate-900/95 ${
                        pack.highlight ? 'border-amber-400/80' : ''
                      }`}
                    >
                      {hasDoubleBonus && (
                        <span className="absolute -top-2 -right-1.5 z-10 px-1.5 py-0.5 rounded-md bg-rose-600 border-2 border-[#0F172A] text-[10px] font-mono-num font-bold text-white leading-none">
                          x2 KC
                        </span>
                      )}

                      <div className="flex flex-col items-center gap-1.5 pt-1">
                        <div className="w-10 h-10 rounded-xl bg-cyan-950/90 border-2 border-cyan-400/60 flex items-center justify-center">
                          <MinecraftDiamondIcon className="w-7 h-7" />
                        </div>

                        <div className="text-center">
                          <div className="font-mono-num text-sm font-bold text-cyan-200 leading-tight">
                            {grantDiamonds.toLocaleString()} KC
                          </div>
                          {hasDoubleBonus && (
                            <div className="text-[10px] font-mono-num text-slate-400 line-through leading-none">
                              {pack.baseDiamonds.toLocaleString()} KC
                            </div>
                          )}
                        </div>

                        <div className="w-full flex flex-col gap-1 text-[10px] font-mono-num font-bold">
                          <div className="flex items-center justify-center gap-1 bg-amber-950/60 rounded-md py-0.5 text-amber-200">
                            <MinecraftGoldIcon className="w-3.5 h-3.5" />
                            +{pack.gold.toLocaleString()}
                          </div>
                          {pack.netherite > 0 && (
                            <div className="flex items-center justify-center gap-1 bg-stone-800/80 rounded-md py-0.5 text-stone-200">
                              <MinecraftNetheriteIcon className="w-3.5 h-3.5" />
                              +{pack.netherite} Nether
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setPending({ kind: 'REGULAR', pack })}
                        className="voxel-btn w-full py-1.5 rounded-xl bg-amber-500 text-slate-950 font-mono-num font-bold text-xs cursor-pointer"
                      >
                        {formatVnd(pack.priceVnd)}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* EXCHANGE TAB: Diamonds -> Gold */
            <div className="flex flex-col gap-3">
              <div className="voxel-panel rounded-2xl p-3 bg-slate-900/90 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MinecraftDiamondIcon className="w-5 h-5" />
                  <span className="font-display font-bold text-xs sm:text-sm text-white">
                    Đổi Kim Cương sang Vàng
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-amber-300">
                  Mốc càng cao, thưởng càng lời
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {GOLD_EXCHANGE_OFFERS.map((offer) => {
                  const canAfford = progress.diamonds >= offer.diamondsCost;
                  return (
                    <div
                      key={offer.id}
                      className="voxel-panel relative rounded-2xl p-3.5 bg-slate-900/95 flex flex-col items-center justify-between gap-3"
                    >
                      {offer.bonusLabel && (
                        <span className="absolute -top-2 -right-1.5 px-2 py-0.5 rounded-md bg-emerald-500 border-2 border-[#0F172A] text-[10px] font-mono-num font-bold text-slate-950 leading-none">
                          {offer.bonusLabel}
                        </span>
                      )}

                      <div className="flex flex-col items-center gap-2 pt-1">
                        <div className="w-14 h-14 rounded-2xl bg-amber-950/90 border-2 border-amber-400/70 flex items-center justify-center">
                          <MinecraftGoldIcon className="w-10 h-10" />
                        </div>
                        <div className="text-center">
                          <div className="font-mono-num text-base font-bold text-amber-300 leading-tight">
                            {offer.goldAmount.toLocaleString()}
                          </div>
                          <div className="text-[10px] font-bold text-slate-300 uppercase">
                            Vàng
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          const ok = onExchangeGold(offer.id);
                          if (ok) {
                            showToast(`Đã đổi +${offer.goldAmount.toLocaleString()} Vàng!`);
                          }
                        }}
                        className={`voxel-btn w-full py-2 rounded-xl font-mono-num font-bold text-xs flex items-center justify-center gap-1.5 ${
                          canAfford
                            ? 'bg-cyan-500 text-slate-950 cursor-pointer'
                            : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <MinecraftDiamondIcon className="w-4 h-4" />
                        {offer.diamondsCost} KC
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal for Demo/Simulated Top-Up */}
      {pending && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="voxel-panel w-full max-w-sm rounded-2xl bg-slate-900 p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display font-bold text-base text-amber-300">
                Xác nhận gói nạp
              </h3>
              <button
                type="button"
                onClick={() => setPending(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-950/90 border-2 border-[#0F172A] p-3 text-xs text-slate-200 flex flex-col gap-1.5">
              {pending.kind === 'FIRST_RECHARGE' && (
                <>
                  <div className="font-bold text-white">
                    {FIRST_RECHARGE_PACK.name} — {formatVnd(FIRST_RECHARGE_PACK.priceVnd)}
                  </div>
                  <div>
                    Nhận: <strong className="text-cyan-300">+{FIRST_RECHARGE_PACK.diamonds} KC</strong>,{' '}
                    <strong className="text-amber-300">+{FIRST_RECHARGE_PACK.gold.toLocaleString()} Vàng</strong>,{' '}
                    <strong className="text-yellow-300">1 thẻ 3★ ngẫu nhiên</strong>
                  </div>
                </>
              )}
              {pending.kind === 'MONTHLY_CARD' && (
                <>
                  <div className="font-bold text-white">
                    {MONTHLY_CARD_PACK.name} (30 ngày) — {formatVnd(MONTHLY_CARD_PACK.priceVnd)}
                  </div>
                  <div>
                    Nhận ngay: <strong className="text-cyan-300">+{MONTHLY_CARD_PACK.instantDiamonds} KC</strong>
                  </div>
                  <div>
                    Mỗi ngày đăng nhập: <strong className="text-amber-300">10 KC + 15.000 Vàng</strong>
                  </div>
                </>
              )}
              {pending.kind === 'REGULAR' && (
                <>
                  <div className="font-bold text-white">
                    {pending.pack.name} — {formatVnd(pending.pack.priceVnd)}
                  </div>
                  <div>
                    Nhận:{' '}
                    <strong className="text-cyan-300">
                      +
                      {(
                        pending.pack.baseDiamonds *
                        (shopState.purchasedDoublePackIds.includes(pending.pack.id) ? 1 : 2)
                      ).toLocaleString()}{' '}
                      KC
                    </strong>
                    ,{' '}
                    <strong className="text-amber-300">
                      +{pending.pack.gold.toLocaleString()} Vàng
                    </strong>
                    {pending.pack.netherite > 0 && (
                      <>
                        , <strong className="text-stone-200">+{pending.pack.netherite} Nether</strong>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>

            <p className="text-[11px] text-amber-200/80 text-center">
              Mô phỏng thanh toán — chưa kết nối cổng nạp tiền thật.
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPending(null)}
                className="voxel-btn flex-1 py-2 rounded-xl bg-slate-700 text-xs font-bold text-white cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmPurchase}
                className="voxel-btn flex-1 py-2 rounded-xl bg-emerald-500 text-xs font-bold text-slate-950 cursor-pointer"
              >
                Nhận Thử
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Celebratory 3-star Card Reward Modal (First Recharge) */}
      {lastRewardCard && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="voxel-panel w-full max-w-xs rounded-2xl bg-slate-900 p-5 flex flex-col items-center gap-3 text-center">
            <h3 className="font-display font-bold text-base text-amber-300">
              Nhận Thẻ {lastRewardCard.star}★!
            </h3>
            <HeroAvatarTile
              option={{
                unitId: lastRewardCard.unitId,
                rawLv: lastRewardCard.star * 1000 + 1,
                star: lastRewardCard.star,
                level: 1,
                name: UNIT_DEFINITIONS[lastRewardCard.unitId]?.name ?? lastRewardCard.unitId,
              }}
              size={84}
              showStar
            />
            <div className="font-display font-bold text-sm text-white">
              {UNIT_DEFINITIONS[lastRewardCard.unitId]?.name ?? lastRewardCard.unitId}
            </div>
            <button
              type="button"
              onClick={onDismissRewardCard}
              className="voxel-btn w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-display font-bold text-xs cursor-pointer"
            >
              Tuyệt vời
            </button>
          </div>
        </div>
      )}
    </SubViewShell>
  );
}
