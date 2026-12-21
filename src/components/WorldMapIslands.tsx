import { Lock, Swords } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  drawBiomeDiorama,
  drawCircularArchipelagoRing,
  drawDeepPixelOcean,
  drawPvpArenaDiorama,
} from '../engine2d/worldMapRenderer';
import { BiomeId } from '../types/game';

/** Full-screen deep-blue pixel-textured ocean backdrop with gentle white wave crests */
export function VoxelOceanBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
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

    const draw = (now: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawDeepPixelOcean(ctx, w, h, (now - start) / 1000, reducedMotion);
      if (!reducedMotion) {
        raf = requestAnimationFrame(draw);
      }
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#083B6B]">
      <canvas ref={canvasRef} className="w-full h-full block" aria-hidden="true" />
    </div>
  );
}

/** Single large 3D beveled diorama island preview (used inside the 20-hex sub-stage view) */
export function VoxelIslandPreview({ biome }: { biome: BiomeId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    const start = performance.now();
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const draw = (now: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 220;
      const h = 164;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawBiomeDiorama(ctx, biome, w / 2, h / 2 + 12, 1.18, false, (now - start) / 1000, reducedMotion);
      if (!reducedMotion) {
        raf = requestAnimationFrame(draw);
      }
    };
    raf = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(raf);
  }, [biome]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block object-contain"
      aria-label={`Đảo ${biome}`}
    />
  );
}

export interface ArchipelagoStageItem {
  id: number;
  name: string;
  biome: BiomeId;
  unlocked: boolean;
  cleared: boolean;
  subCleared: number;
  isCurrent: boolean;
}

/** Logical coordinate system for the enlarged ~1.5x connected circular biome continent */
const RING_LOGICAL_W = 520;
const RING_LOGICAL_H = 420;
const RING_CX = 260;
const RING_CY = 196; // Shifted upward so bottom sectors 3 & 4 + nameplates stay cleanly inside frame
const RING_OUTER_R = 174;
const RING_INNER_R = 55;

/** Crisp nameplate anchor positions (in %) — zero overlap with center portal or viewport edges */
const SECTOR_NAMEPLATE_PCT = [
  { left: 50, top: 6 },     // Sector 0 (Top: Map 1 / 6)
  { left: 87, top: 38 },    // Sector 1 (Upper-Right: Map 2 / 7)
  { left: 76, top: 89 },    // Sector 2 (Lower-Right: Map 3 / 8) — pushed cleanly inside bottom edge
  { left: 24, top: 89 },    // Sector 3 (Lower-Left: Map 4 / 9) — pushed cleanly inside bottom edge
  { left: 13, top: 38 },    // Sector 4 (Upper-Left: Map 5 / 10)
];

function hitTestRing(clientX: number, clientY: number, rect: DOMRect): { type: 'portal' } | { type: 'sector'; idx: number } | null {
  const x = ((clientX - rect.left) / rect.width) * RING_LOGICAL_W;
  const y = ((clientY - rect.top) / rect.height) * RING_LOGICAL_H;
  const dx = x - RING_CX;
  const dy = y - RING_CY;
  const dist = Math.hypot(dx, dy);

  if (dist <= RING_INNER_R + 2) {
    return { type: 'portal' };
  }
  if (dist <= RING_OUTER_R + 12) {
    const step = (Math.PI * 2) / 5;
    const startOffset = -Math.PI / 2 - step / 2;
    let angle = Math.atan2(dy, dx) - startOffset;
    while (angle < 0) angle += Math.PI * 2;
    while (angle >= Math.PI * 2) angle -= Math.PI * 2;
    const idx = Math.floor(angle / step);
    if (idx >= 0 && idx < 5) {
      return { type: 'sector', idx };
    }
  }
  return null;
}

/**
 * Unified Circular 5-Sector Connected Continent matching the 7★ Dragon art style.
 * Center circular Obsidian ruin portal fits snugly in the middle hollow with zero glow when inactive.
 */
export function VoxelArchipelagoMap({
  stages,
  ring1ClearedCount,
  portalActivated,
  viewingRing,
  onSelectStage,
  onToggleRing,
}: {
  stages: ArchipelagoStageItem[];
  ring1ClearedCount: number;
  portalActivated: boolean;
  viewingRing: 1 | 2;
  onSelectStage: (id: number) => void;
  onToggleRing: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [portalHovered, setPortalHovered] = useState(false);

  const hoverRef = useRef<{ hoveredIdx: number | null; portalHovered: boolean }>({
    hoveredIdx: null,
    portalHovered: false,
  });
  hoverRef.current = { hoveredIdx, portalHovered };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    const start = performance.now();
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const draw = (now: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = RING_LOGICAL_W * dpr;
      const th = RING_LOGICAL_H * dpr;
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, RING_LOGICAL_W, RING_LOGICAL_H);

      drawCircularArchipelagoRing(ctx, {
        cx: RING_CX,
        cy: RING_CY,
        outerR: RING_OUTER_R,
        innerR: RING_INNER_R,
        stages,
        hoveredIdx: hoverRef.current.hoveredIdx,
        portalHovered: hoverRef.current.portalHovered,
        portalActivated,
        ring1ClearedCount,
        t: (now - start) / 1000,
        reducedMotion,
      });

      if (!reducedMotion) {
        raf = requestAnimationFrame(draw);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [stages, portalActivated, ring1ClearedCount]);

  const isClickable =
    (portalHovered && portalActivated) ||
    (hoveredIdx !== null && Boolean(stages[hoveredIdx]?.unlocked));

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none overflow-visible">
      <div className="relative h-full max-h-full max-w-full aspect-[520/420]">
        <canvas
          ref={canvasRef}
          className={`w-full h-full block ${isClickable ? 'cursor-pointer' : 'cursor-default'}`}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const hit = hitTestRing(e.clientX, e.clientY, rect);
            if (hit?.type === 'portal') {
              setPortalHovered(true);
              setHoveredIdx(null);
            } else if (hit?.type === 'sector') {
              setPortalHovered(false);
              setHoveredIdx(hit.idx);
            } else {
              setPortalHovered(false);
              setHoveredIdx(null);
            }
          }}
          onPointerLeave={() => {
            setPortalHovered(false);
            setHoveredIdx(null);
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const hit = hitTestRing(e.clientX, e.clientY, rect);
            if (!hit) return;
            if (hit.type === 'portal') {
              if (portalActivated) onToggleRing();
            } else {
              const target = stages[hit.idx];
              if (target?.unlocked) onSelectStage(target.id);
            }
          }}
          aria-label="Bản đồ lục địa hình tròn"
          title={
            portalHovered
              ? portalActivated
                ? viewingRing === 1
                  ? 'Nhấn cổng giữa để vào Map 6–10'
                  : 'Nhấn cổng giữa để về Map 1–5'
                : `Hoàn thành 5/5 map đầu để kích hoạt cổng (${ring1ClearedCount}/5)`
              : undefined
          }
        />

        {/* Crisp Clickable Nameplates — positioned cleanly above/below sectors with zero clipping */}
        {stages.map((stage, idx) => {
          const pos = SECTOR_NAMEPLATE_PCT[idx];
          const isHov = hoveredIdx === idx && stage.unlocked;
          return (
            <button
              key={stage.id}
              type="button"
              disabled={!stage.unlocked}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => {
                if (stage.unlocked) onSelectStage(stage.id);
              }}
              style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-30 px-2 py-0.5 rounded-lg border-2 border-[#0F172A] shadow-[0_2.5px_0_#0F172A] font-display font-bold text-[9.5px] sm:text-[11px] whitespace-nowrap leading-tight transition-transform duration-150 focus-visible:outline-none ${
                stage.unlocked
                  ? isHov
                    ? 'bg-amber-200 text-[#3E2411] scale-105 cursor-pointer'
                    : 'bg-[#FAF0D7] text-[#3E2411] cursor-pointer hover:scale-105'
                  : 'bg-slate-700/95 text-slate-200 cursor-not-allowed'
              }`}
            >
              {stage.unlocked
                ? `${stage.id}. ${stage.name} · ${stage.subCleared}/20`
                : `${stage.id}. ?`}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Standalone Right-Side LARGE 7★-style PvP Colosseum Island matching main world island scale */
export function PvpVoxelIsland({
  accountLevel,
  unlocked,
  onClick,
}: {
  accountLevel: number;
  unlocked: boolean;
  onClick: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    const start = performance.now();
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const draw = (now: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 248;
      const h = 196;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawPvpArenaDiorama(ctx, w / 2, h / 2 + 12, 1.12, (now - start) / 1000, reducedMotion);
      if (!reducedMotion) {
        raf = requestAnimationFrame(draw);
      }
    };
    raf = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex flex-col items-center justify-center w-full focus-visible:outline-none cursor-pointer"
      title={unlocked ? 'Mở Đấu Trường PvP' : `Đạt Lv.10 để phá xích mở Đảo PvP (hiện tại Lv.${accountLevel})`}
    >
      <div className="relative w-full max-w-[238px] sm:max-w-[264px] aspect-[248/196] transition-transform duration-150 group-hover:scale-[1.04]">
        <canvas ref={canvasRef} className="w-full h-full block pointer-events-none" aria-hidden="true" />

        {/* Crossed swords crest over center pit */}
        <div className="pointer-events-none absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-b from-amber-400 to-rose-600 border-2 border-[#0F172A] shadow-[0_3px_0_#0F172A] flex items-center justify-center">
          <Swords className="w-6 h-6 sm:w-7 sm:h-7 text-white drop-shadow-[0_1.5px_0_#0F172A]" />
        </div>

        {/* Glowing Energy Chains when accountLevel < 10 */}
        {!unlocked && (
          <div className="chain-glow-anim pointer-events-none absolute inset-0">
            <svg viewBox="0 0 248 196" className="w-full h-full" aria-hidden="true">
              <path
                d="M18 34 L230 156"
                stroke="#C084FC"
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray="14 8"
              />
              <path
                d="M18 34 L230 156"
                stroke="#FEF08A"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="14 8"
              />
              <path
                d="M230 34 L18 156"
                stroke="#C084FC"
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray="14 8"
              />
              <path
                d="M230 34 L18 156"
                stroke="#FEF08A"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="14 8"
              />
              <rect
                x="14"
                y="90"
                width="220"
                height="11"
                rx="5"
                fill="#A855F7"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeDasharray="14 6"
              />
            </svg>
            <div className="absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-xl bg-gradient-to-b from-violet-500 to-purple-900 border-2 border-amber-200 shadow-lg flex items-center justify-center">
              <Lock className="w-5 h-5 text-amber-200" />
            </div>
          </div>
        )}
      </div>

      {/* Crisp minimal PvP Nameplate — strictly "Vùng đất PvP Online" as requested */}
      <div className="relative z-10 -mt-1 voxel-panel rounded-lg px-3.5 py-1.5 bg-slate-950/92 text-center">
        <div className="font-display font-bold text-xs sm:text-sm text-amber-300 leading-tight whitespace-nowrap">
          Vùng đất PvP Online
        </div>
      </div>
    </button>
  );
}

