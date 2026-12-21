import { ChibiPortrait } from './ChibiPortrait';
import { UNIT_DEFINITIONS } from '../data/gameData';
import { PlayerProgress, UnitId } from '../types/game';

export interface OwnedHeroAvatarOption {
  unitId: UnitId;
  rawLv: number;
  star: number;
  level: number;
  name: string;
}

export function getHeroSlotBg(star: number): string {
  if (star >= 7) return 'from-fuchsia-300 via-amber-200 to-cyan-200';
  if (star === 6) return 'from-purple-300 to-violet-500';
  if (star === 5) return 'from-cyan-200 to-sky-400';
  if (star === 4) return 'from-amber-200 to-yellow-400';
  return 'from-[#F5E6C8] to-[#D6B784]';
}

export function getOwnedHeroAvatarOptions(progress: PlayerProgress): OwnedHeroAvatarOption[] {
  const bestByUnit = new Map<UnitId, { rawLv: number; star: number; level: number }>();

  for (const card of progress.ownedCards) {
    const star = Math.max(1, Math.min(7, Math.floor(card.star || 1)));
    const level = Math.max(1, Math.floor(card.level || 1));
    const rawLv = star * 1000 + level;
    const prev = bestByUnit.get(card.unitId);
    if (!prev || rawLv > prev.rawLv) {
      bestByUnit.set(card.unitId, { rawLv, star, level });
    }
  }

  for (const id of [...progress.unlockedUnits, ...progress.squad]) {
    if (!bestByUnit.has(id)) {
      const rawLv = progress.unitLevels[id] || 1001;
      const star = Math.max(1, Math.min(7, Math.floor(rawLv / 1000) || 1));
      const level = Math.max(1, rawLv % 1000 || 1);
      bestByUnit.set(id, { rawLv, star, level });
    }
  }

  return Array.from(bestByUnit.entries())
    .filter(([unitId]) => Boolean(UNIT_DEFINITIONS[unitId]))
    .map(([unitId, info]) => ({
      unitId,
      rawLv: info.rawLv,
      star: info.star,
      level: info.level,
      name: UNIT_DEFINITIONS[unitId].name,
    }))
    .sort((a, b) => b.star - a.star || b.level - a.level);
}

export function resolveActiveHeroAvatar(
  progress: PlayerProgress,
  preferredUnitId?: UnitId | null
): OwnedHeroAvatarOption | null {
  const options = getOwnedHeroAvatarOptions(progress);
  if (options.length === 0) return null;
  if (preferredUnitId) {
    const matched = options.find((opt) => opt.unitId === preferredUnitId);
    if (matched) return matched;
  }
  const squadFirst = progress.squad[0];
  if (squadFirst) {
    const matched = options.find((opt) => opt.unitId === squadFirst);
    if (matched) return matched;
  }
  return options[0];
}

export function HeroAvatarTile({
  option,
  size = 44,
  showStar = true,
  className = '',
}: {
  option: OwnedHeroAvatarOption;
  size?: number;
  showStar?: boolean;
  className?: string;
}) {
  const baseScale =
    option.unitId === 'titan_golem'
      ? option.star >= 7
        ? 0.21
        : 0.25
      : option.unitId === 'rua_sieu_phao_thu'
        ? 0.19
      : option.unitId === 'rua_thu_thanh'
        ? 0.23
        : option.unitId === 'golem_mecha'
          ? 0.24
        : option.unitId === 'rua_luc_si'
          ? 0.26
          : option.unitId === 'golem_lut' || option.unitId === 'golem_lanh_lan'
            ? 0.27
          : option.unitId === 'rua_vang'
            ? 0.29
            : option.unitId === 'rua_lon'
              ? 0.33
            : option.unitId === 'rua' || option.unitId === 'rua_sat'
              ? 0.46
            : option.unitId === 'bom' && option.star >= 7
              ? 0.22
              : option.unitId === 'bom' && option.star === 6
                ? 0.26
                : 0.34;
  const portraitSize = Math.max(24, Math.round(size * 0.86));
  const scaled = Number((baseScale * (portraitSize / 32)).toFixed(3));
  const slotBg = getHeroSlotBg(option.star);

  return (
    <div
      style={{ width: `${size}px`, height: `${size}px` }}
      className={`relative rounded-xl border-2 border-[#0F172A] bg-gradient-to-b ${slotBg} flex items-end justify-center overflow-hidden shadow-md shrink-0 ${className}`}
    >
      {showStar && (
        <span
          className={`absolute top-0.5 left-1 z-10 text-[9px] leading-none font-mono-num font-bold ${
            option.star >= 6 ? 'text-slate-950' : 'text-amber-900'
          }`}
        >
          {option.star}★
        </span>
      )}
      <ChibiPortrait
        kind={option.unitId}
        size={portraitSize}
        scale={scaled}
        animate={false}
        tierLevel={option.rawLv}
      />
    </div>
  );
}
