import { BiomeId } from '../types/game';

/** Rounded rectangle path helper matching bomRenderer.ts (7★ Dragon art style) */
function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 3
) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.max(0, rad));
}

/**
 * Exact beveled block primitive from bomRenderer.ts (7★ Dragon style):
 * Solid mid fill + inset bottom shadow band + inset top specular highlight + crisp dark #0F172A outline.
 */
export function drawDetailBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  topHi?: string,
  bottomShade?: string,
  outline = '#0F172A',
  radius = 3.5,
  lineWidth = 2
) {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, radius);
  ctx.fill();

  if (bottomShade) {
    const sh = Math.max(3, Math.min(h * 0.3, 9));
    ctx.fillStyle = bottomShade;
    rr(ctx, x + 1, y + h - sh, Math.max(2, w - 2), sh, Math.max(1, radius - 1));
    ctx.fill();
  }

  if (topHi) {
    const hh = Math.max(2, Math.min(h * 0.28, 7));
    ctx.fillStyle = topHi;
    rr(ctx, x + 1.5, y + 1.5, Math.max(2, w - 3), hh, Math.max(1, radius - 1));
    ctx.fill();
  }

  ctx.strokeStyle = outline;
  ctx.lineWidth = lineWidth;
  rr(ctx, x, y, w, h, radius);
  ctx.stroke();
}

/** 3D stacked diorama platform slab with drop shadow, vertical cliff face, seams & overhanging top deck */
function drawSlab(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  depth: number,
  top: string,
  topHi: string,
  side: string,
  sideDark: string,
  r = 12,
  lineWidth = 2.2,
  shadow = true
) {
  const x = cx - w / 2;
  const y = cy - h / 2;

  if (shadow) {
    ctx.fillStyle = 'rgba(4, 24, 48, 0.32)';
    rr(ctx, x + 3, y + depth + 5, w, h, r);
    ctx.fill();
  }

  // Vertical cliff / slab side wall
  ctx.fillStyle = side;
  rr(ctx, x, y + h * 0.3, w, h * 0.7 + depth, r);
  ctx.fill();

  // Lower dark rim on cliff wall
  const rimH = Math.max(5, depth * 0.42);
  ctx.fillStyle = sideDark;
  rr(ctx, x + 1, y + h + depth - rimH, w - 2, rimH, Math.max(3, r - 2));
  ctx.fill();

  // Subtle vertical rock/earth strata seams
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.lineWidth = 1.6;
  const step = Math.max(18, w / 5);
  for (let sx = x + step; sx < x + w - 10; sx += step) {
    ctx.beginPath();
    ctx.moveTo(sx, y + h - 1);
    ctx.lineTo(sx, y + h + depth - 2);
    ctx.stroke();
  }

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lineWidth;
  rr(ctx, x, y + h * 0.3, w, h * 0.7 + depth, r);
  ctx.stroke();

  // Overhanging top deck surface
  drawDetailBox(ctx, x - 2, y, w + 4, h, top, topHi, side, '#0F172A', r, lineWidth);
}

/** Soft stepped white/aqua foam halo hugging the exact silhouette of a miniature island */
function drawIslandFoam(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  t: number,
  reducedMotion: boolean,
  tint = '#E0F2FE'
) {
  const pulse = reducedMotion ? 0 : Math.sin(t * 2.1) * 2.2;
  ctx.save();
  // Outer translucent aqua ripple
  ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
  rr(ctx, cx - w / 2 - 12 - pulse, cy - h / 2 - 6 - pulse * 0.5, w + 24 + pulse * 2, h + 28 + pulse, 22);
  ctx.fill();
  // Crisp inner white foam ring
  ctx.fillStyle = tint;
  ctx.globalAlpha = 0.62;
  rr(ctx, cx - w / 2 - 6, cy - h / 2 - 1, w + 12, h + 18, 17);
  ctx.fill();
  ctx.restore();
}

/** Detailed 7★-style rounded-bevel Oak / Willow / Birch tree */
function drawStylizedTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  opts?: { trunk?: string; trunkShade?: string; leaf?: string; leafHi?: string; leafShade?: string; vines?: boolean }
) {
  const trunk = opts?.trunk ?? '#854D0E';
  const trunkShade = opts?.trunkShade ?? '#451A03';
  const leaf = opts?.leaf ?? '#16A34A';
  const leafHi = opts?.leafHi ?? '#86EFAC';
  const leafShade = opts?.leafShade ?? '#14532D';

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow dot
  ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
  rr(ctx, -12, 8, 24, 7, 3.5);
  ctx.fill();

  // Trunk
  drawDetailBox(ctx, -5, -4, 10, 16, trunk, '#CA8A04', trunkShade, '#0F172A', 2.5, 1.8);

  // Layered lush canopy puffs (beveled 7★ blocks!)
  drawDetailBox(ctx, -16, -21, 32, 20, leaf, leafHi, leafShade, '#0F172A', 6, 2);
  drawDetailBox(ctx, -10, -30, 20, 14, leaf, '#BBF7D0', leafShade, '#0F172A', 5.5, 1.9);

  if (opts?.vines) {
    ctx.fillStyle = '#4D7C0F';
    rr(ctx, -13, -4, 3.5, 13, 1.5);
    ctx.fill();
    rr(ctx, 10, -5, 3.5, 15, 1.5);
    ctx.fill();
  }

  ctx.restore();
}

/** Detailed 7★-style tiered Spruce / Snowy Pine tree */
function drawStylizedPine(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  snow = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  rr(ctx, -11, 8, 22, 6, 3);
  ctx.fill();

  drawDetailBox(ctx, -4, 0, 8, 13, '#78350F', '#A16207', '#451A03', '#0F172A', 2, 1.6);

  const botTop = snow ? '#F1F5F9' : '#0F766E';
  const botHi = snow ? '#FFFFFF' : '#2DD4BF';
  const botShade = snow ? '#94A3B8' : '#115E59';

  drawDetailBox(ctx, -15, -10, 30, 13, botTop, botHi, botShade, '#0F172A', 4.5, 1.9);
  drawDetailBox(ctx, -11, -20, 22, 12, snow ? '#F8FAFC' : '#14B8A6', snow ? '#FFFFFF' : '#5EEAD4', snow ? '#CBD5E1' : '#0F766E', '#0F172A', 4, 1.9);
  drawDetailBox(ctx, -7, -29, 14, 11, snow ? '#FFFFFF' : '#2DD4BF', '#ECFEFF', snow ? '#CBD5E1' : '#0D9488', '#0F172A', 4, 1.8);

  ctx.restore();
}

/** Detailed 7★-style Giant Mushroom */
function drawStylizedMushroom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  cap = '#DC2626',
  capHi = '#FCA5A5',
  capShade = '#7F1D1D',
  spot = '#FEF2F2'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  rr(ctx, -10, 9, 20, 6, 3);
  ctx.fill();

  drawDetailBox(ctx, -5.5, -3, 11, 16, '#F5F0E6', '#FFFFFF', '#C8BEB0', '#0F172A', 3, 1.8);
  drawDetailBox(ctx, -17, -19, 34, 18, cap, capHi, capShade, '#0F172A', 7, 2.1);

  ctx.fillStyle = spot;
  rr(ctx, -11, -15, 7, 5, 2);
  ctx.fill();
  rr(ctx, 4, -13, 6, 4.5, 2);
  ctx.fill();
  rr(ctx, -3, -9, 5, 4, 1.8);
  ctx.fill();

  ctx.restore();
}

/** Deep-blue pixel-textured ocean backdrop with gentle drifting white wave crests */
export function drawDeepPixelOcean(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  reducedMotion: boolean
) {
  // Rich deep-ocean gradient (high contrast so bright miniature islands pop!)
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0A4982');
  g.addColorStop(0.5, '#083B6B');
  g.addColorStop(1, '#06284A');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Crisp Minecraft-style subtle pixel tile texture
  const tile = 28;
  const cols = Math.ceil(w / tile) + 1;
  const rows = Math.ceil(h / tile) + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hash = ((c * 37 + r * 91) ^ (c * r * 13)) & 15;
      if (hash < 4) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.065)';
        ctx.fillRect(c * tile + 1, r * tile + 1, tile - 2, tile - 2);
      } else if (hash > 12) {
        ctx.fillStyle = 'rgba(2, 20, 42, 0.14)';
        ctx.fillRect(c * tile + 1, r * tile + 1, tile - 2, tile - 2);
      }
      // Subtle pixel brick edge glint
      if ((c + r) % 3 === 0) {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.045)';
        ctx.fillRect(c * tile + 3, r * tile + 3, 10, 2);
      }
    }
  }

  // Deep current horizontal swells
  const swellShift = reducedMotion ? 0 : Math.sin(t * 0.45) * 18;
  ctx.fillStyle = 'rgba(14, 116, 184, 0.18)';
  for (let i = 0; i < 7; i++) {
    const sy = ((i + 0.5) / 7) * h;
    const sx = ((i * 173 + swellShift) % (w + 180)) - 90;
    rr(ctx, sx, sy - 10, 150, 20, 6);
    ctx.fill();
  }

  // Gentle drifting crisp white pixel wave crests
  const waveCount = 26;
  for (let i = 0; i < waveCount; i++) {
    const seedX = (i * 197 + 41) % 1000;
    const seedY = (i * 313 + 73) % 1000;
    const drift = reducedMotion ? 0 : ((t * (8 + (i % 4) * 2.4)) + seedX) % 1000;
    const wx = (drift / 1000) * (w + 60) - 30;
    const wy = (seedY / 1000) * h;
    const len = 18 + (i % 3) * 10;
    const alpha = reducedMotion
      ? 0.28
      : 0.12 + Math.max(0, Math.sin(t * 1.4 + i * 0.9)) * 0.36;

    ctx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
    rr(ctx, wx, wy, len, 4, 2);
    ctx.fill();
    if (i % 2 === 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(3)})`;
      rr(ctx, wx + len * 0.25, wy + 4.5, len * 0.45, 2.5, 1);
      ctx.fill();
    }
  }

  // Subtle deep vignette focusing eyes on the glowing archipelago & PvP arena
  const vig = ctx.createRadialGradient(w * 0.42, h * 0.5, Math.min(w, h) * 0.22, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  vig.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
  vig.addColorStop(1, 'rgba(3, 18, 38, 0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

/** Draw a lush stacked 3D miniature island diorama in the exact 7★ Dragon beveled style */
export function drawBiomeDiorama(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  cx: number,
  cy: number,
  scale = 1,
  locked = false,
  t = 0,
  reducedMotion = false
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (locked) {
    ctx.filter = 'grayscale(0.78) brightness(0.68)';
  }

  // Water foam hugging the miniature island base
  drawIslandFoam(
    ctx,
    0,
    8,
    biome === 'CAVE' || biome === 'BADLANDS' ? 124 : 136,
    58,
    t,
    reducedMotion,
    biome === 'SWAMP' ? '#99F6E4' : '#E0F2FE'
  );

  switch (biome) {
    case 'PLAINS': {
      // Lower dirt cliff + emerald turf deck
      drawSlab(ctx, 0, 8, 128, 50, 18, '#65A30D', '#A3E635', '#92400E', '#451A03', 14);
      // Raised back terrace
      drawSlab(ctx, -18, -8, 72, 30, 10, '#84CC16', '#BEF264', '#78350F', '#451A03', 10, 2, false);
      // Cozy farm wheat plot
      drawDetailBox(ctx, -50, 4, 34, 20, '#EAB308', '#FEF08A', '#854D0E', '#0F172A', 4, 1.8);
      for (let rx = -45; rx <= -23; rx += 7) {
        ctx.fillStyle = '#CA8A04';
        ctx.fillRect(rx, 7, 3, 14);
      }
      // Sparkling blue village pond
      drawDetailBox(ctx, 20, 4, 32, 18, '#0EA5E9', '#BAE6FD', '#0369A1', '#0F172A', 5, 1.8);
      // Villager cottage with vibrant red roof
      drawDetailBox(ctx, -4, -18, 28, 19, '#FEF3C7', '#FFFFFF', '#D6D3D1', '#0F172A', 3.5, 2);
      drawDetailBox(ctx, -8, -28, 36, 12, '#DC2626', '#FCA5A5', '#7F1D1D', '#0F172A', 4, 2);
      drawDetailBox(ctx, 6, -8, 8, 9, '#78350F', '#B45309', '#451A03', '#0F172A', 1.5, 1.4);
      // Trees & flowers
      drawStylizedTree(ctx, -38, -16, 0.92);
      drawStylizedTree(ctx, 44, -6, 0.8);
      ctx.fillStyle = '#F43F5E';
      rr(ctx, -10, 18, 6, 6, 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      rr(ctx, 0, 21, 5, 5, 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      rr(ctx, 11, 18, 5, 5, 2);
      ctx.fill();
      break;
    }

    case 'CAVE': {
      drawSlab(ctx, 0, 8, 122, 52, 20, '#64748B', '#94A3B8', '#334155', '#0F172A', 12);
      drawSlab(ctx, 0, -10, 74, 32, 14, '#78716C', '#A8A29E', '#44403C', '#1C1917', 10, 2.1, false);
      // Arched mine opening
      drawDetailBox(ctx, -16, -12, 32, 20, '#0F172A', '#1E293B', undefined, '#0F172A', 5, 1.8);
      // Timber supports & glowing yellow lanterns
      drawDetailBox(ctx, -19, -14, 6, 22, '#92400E', '#D97706', '#451A03', '#0F172A', 1.5, 1.5);
      drawDetailBox(ctx, 13, -14, 6, 22, '#92400E', '#D97706', '#451A03', '#0F172A', 1.5, 1.5);
      drawDetailBox(ctx, -21, -18, 42, 6, '#B45309', '#F59E0B', '#78350F', '#0F172A', 2, 1.5);
      ctx.fillStyle = '#FEF08A';
      rr(ctx, -18.5, -6, 5, 6, 1.5);
      ctx.fill();
      rr(ctx, 13.5, -6, 5, 6, 1.5);
      ctx.fill();
      // Tracks
      ctx.fillStyle = '#334155';
      ctx.fillRect(-7, 6, 14, 18);
      ctx.fillStyle = '#B45309';
      for (let ry = 9; ry <= 20; ry += 5) ctx.fillRect(-6, ry, 12, 2.5);
      // Faceted diamond & amethyst crystal clusters
      drawDetailBox(ctx, -46, -2, 16, 18, '#06B6D4', '#CFFAFE', '#0E7490', '#0F172A', 4, 1.8);
      drawDetailBox(ctx, -37, 10, 14, 13, '#A855F7', '#F3E8FF', '#6B21A8', '#0F172A', 3.5, 1.7);
      drawDetailBox(ctx, 31, -8, 17, 20, '#C084FC', '#FAF5FF', '#6B21A8', '#0F172A', 4, 1.8);
      drawDetailBox(ctx, 28, 10, 14, 13, '#FACC15', '#FEF9C3', '#A16207', '#0F172A', 3.5, 1.7);
      break;
    }

    case 'SWAMP': {
      drawSlab(ctx, 0, 8, 128, 50, 17, '#4D7C0F', '#84CC16', '#3B2F1E', '#1E1B16', 14);
      // Murky emerald lagoon
      drawDetailBox(ctx, -48, 2, 58, 24, '#0F766E', '#2DD4BF', '#134E4A', '#0F172A', 7, 1.8);
      drawDetailBox(ctx, -39, 9, 14, 8, '#22C55E', '#86EFAC', '#166534', '#0F172A', 3, 1.2);
      drawDetailBox(ctx, -17, 13, 12, 7, '#4ADE80', '#BBF7D0', '#15803D', '#0F172A', 3, 1.2);
      // Witch stilt hut
      drawDetailBox(ctx, 18, 0, 5, 15, '#451A03', '#78350F', '#271102', '#0F172A', 1, 1.2);
      drawDetailBox(ctx, 38, 0, 5, 15, '#451A03', '#78350F', '#271102', '#0F172A', 1, 1.2);
      drawDetailBox(ctx, 13, -16, 35, 18, '#78350F', '#B45309', '#451A03', '#0F172A', 4, 1.9);
      drawDetailBox(ctx, 9, -26, 43, 12, '#334155', '#64748B', '#0F172A', '#0F172A', 4, 2);
      drawDetailBox(ctx, 26, -10, 9, 9, '#FDE047', '#FEF9C3', '#CA8A04', '#0F172A', 2, 1.2);
      // Mossy willow trees with hanging vines
      drawStylizedTree(ctx, -32, -14, 0.94, {
        trunk: '#5C3A21',
        leaf: '#3F6212',
        leafHi: '#84CC16',
        leafShade: '#1A2E05',
        vines: true,
      });
      // Fireflies
      const glow = reducedMotion ? 0.85 : 0.45 + Math.sin(t * 3.8) * 0.45;
      ctx.fillStyle = `rgba(254, 240, 138, ${glow.toFixed(2)})`;
      rr(ctx, -4, -18, 5, 5, 2.5);
      ctx.fill();
      rr(ctx, 4, 12, 4, 4, 2);
      ctx.fill();
      break;
    }

    case 'MUSHROOM': {
      drawSlab(ctx, 0, 8, 124, 52, 18, '#8B5E83', '#C4A1BF', '#4C3549', '#2B1B29', 14);
      drawSlab(ctx, 12, -8, 66, 28, 10, '#A87CA0', '#E9D5FF', '#5E3D59', '#311D2F', 10, 2, false);
      // Glowing cyan spring pool
      drawDetailBox(ctx, -44, 6, 30, 16, '#06B6D4', '#CFFAFE', '#0E7490', '#0F172A', 5, 1.7);
      // Trio of vibrant giant beveled mushrooms
      drawStylizedMushroom(ctx, 2, -12, 1.08, '#EF4444', '#FCA5A5', '#991B1B', '#FEF2F2');
      drawStylizedMushroom(ctx, 36, -6, 0.8, '#B45309', '#FCD34D', '#78350F', '#FEF3C7');
      drawStylizedMushroom(ctx, -34, -4, 0.72, '#0891B2', '#A5F3FC', '#155E75', '#ECFEFF');
      drawStylizedMushroom(ctx, 20, 14, 0.62, '#9333EA', '#E9D5FF', '#581C87', '#FAF5FF');
      break;
    }

    case 'FOREST': {
      drawSlab(ctx, 0, 8, 128, 52, 18, '#15803D', '#4ADE80', '#5C4033', '#2D1C14', 14);
      // Sparkling diagonal forest brook
      drawDetailBox(ctx, -10, -14, 20, 46, '#0EA5E9', '#BAE6FD', '#0369A1', '#0F172A', 6, 1.8);
      // Cute timber plank crossing
      drawDetailBox(ctx, -16, 4, 32, 9, '#B45309', '#F59E0B', '#78350F', '#0F172A', 2.5, 1.6);
      // Lush multi-species canopy
      drawStylizedPine(ctx, -38, -14, 0.94);
      drawStylizedTree(ctx, -34, 8, 0.82, { leaf: '#16A34A', leafHi: '#86EFAC', leafShade: '#14532D' });
      drawStylizedTree(ctx, 32, -12, 0.92, { trunk: '#E2E8F0', trunkShade: '#94A3B8', leaf: '#22C55E', leafHi: '#BBF7D0', leafShade: '#15803D' });
      drawStylizedPine(ctx, 40, 10, 0.82);
      break;
    }

    case 'DESERT': {
      drawSlab(ctx, 0, 8, 128, 50, 18, '#EAB308', '#FEF08A', '#B45309', '#78350F', 14);
      // Stepped beveled pyramid
      drawDetailBox(ctx, -36, -6, 54, 22, '#D97706', '#FCD34D', '#92400E', '#0F172A', 5, 2);
      drawDetailBox(ctx, -26, -18, 34, 15, '#EAB308', '#FEF08A', '#A16207', '#0F172A', 4.5, 1.9);
      drawDetailBox(ctx, -17, -28, 16, 12, '#FACC15', '#FFFFFF', '#CA8A04', '#0F172A', 4, 1.8);
      drawDetailBox(ctx, -14, 6, 10, 10, '#0F172A', '#334155', undefined, '#0F172A', 2, 1.4);
      // Oasis pool
      drawDetailBox(ctx, 22, 4, 30, 18, '#06B6D4', '#A5F3FC', '#0E7490', '#0F172A', 6, 1.8);
      // Blocky cactus
      drawDetailBox(ctx, -49, -6, 9, 25, '#16A34A', '#86EFAC', '#14532D', '#0F172A', 3, 1.6);
      drawDetailBox(ctx, -56, 2, 8, 9, '#16A34A', '#86EFAC', '#14532D', '#0F172A', 2.5, 1.5);
      drawDetailBox(ctx, -41, -1, 8, 9, '#16A34A', '#86EFAC', '#14532D', '#0F172A', 2.5, 1.5);
      break;
    }

    case 'BADLANDS': {
      drawSlab(ctx, 0, 8, 124, 50, 18, '#C2410C', '#FB923C', '#7C2D12', '#431407', 12);
      // Tall striped mesas
      drawDetailBox(ctx, -44, -26, 46, 34, '#9A3412', '#FDBA74', '#431407', '#0F172A', 6, 2);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-42, -12, 42, 6);
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(-42, -3, 42, 4.5);
      drawDetailBox(ctx, 8, -18, 42, 32, '#B45309', '#FDE68A', '#78350F', '#0F172A', 6, 2);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(10, -4, 38, 6);
      drawDetailBox(ctx, -20, 12, 16, 12, '#FACC15', '#FFFFFF', '#A16207', '#0F172A', 3.5, 1.7);
      break;
    }

    case 'SNOW': {
      drawSlab(ctx, 0, 8, 128, 50, 18, '#E2E8F0', '#FFFFFF', '#475569', '#1E293B', 14);
      // Cozy snow fort
      drawDetailBox(ctx, -20, -22, 40, 26, '#94A3B8', '#E2E8F0', '#475569', '#0F172A', 5, 2);
      drawDetailBox(ctx, -24, -30, 48, 11, '#F8FAFC', '#FFFFFF', '#BAE6FD', '#0F172A', 4.5, 2);
      drawDetailBox(ctx, -6, -8, 12, 12, '#FDE047', '#FFFFFF', '#CA8A04', '#0F172A', 2.5, 1.5);
      drawStylizedPine(ctx, -38, -2, 0.9, true);
      drawStylizedPine(ctx, 38, 0, 0.86, true);
      drawDetailBox(ctx, -16, 12, 32, 10, '#7DD3FC', '#E0F2FE', '#0284C7', '#0F172A', 4, 1.6);
      break;
    }

    case 'ICE_CAVE': {
      drawSlab(ctx, 0, 8, 122, 52, 19, '#0284C7', '#7DD3FC', '#1E3A8A', '#0F172A', 13);
      // Dramatic glacier crystal towers
      drawDetailBox(ctx, -15, -36, 30, 40, '#38BDF8', '#ECFEFF', '#0369A1', '#0F172A', 7, 2.2);
      drawDetailBox(ctx, -44, -20, 24, 30, '#7DD3FC', '#FFFFFF', '#0284C7', '#0F172A', 6, 2);
      drawDetailBox(ctx, 18, -22, 26, 32, '#67E8F9', '#ECFEFF', '#0891B2', '#0F172A', 6, 2);
      drawDetailBox(ctx, -10, 10, 26, 14, '#C4B5FD', '#FFFFFF', '#7C3AED', '#0F172A', 5, 1.8);
      break;
    }

    case 'OCEAN': {
      drawSlab(ctx, 0, 8, 128, 52, 18, '#14B8A6', '#99F6E4', '#0F766E', '#134E4A', 14);
      // Grand Prismarine Ocean Monument
      drawDetailBox(ctx, -32, -18, 64, 28, '#0D9488', '#5EEAD4', '#115E59', '#0F172A', 6, 2.1);
      drawDetailBox(ctx, -18, -32, 36, 18, '#5EEAD4', '#CCFBF1', '#0F766E', '#0F172A', 5, 2);
      drawDetailBox(ctx, -8, -10, 16, 14, '#FEF08A', '#FFFFFF', '#CA8A04', '#0F172A', 3.5, 1.8);
      // Coral clusters
      drawDetailBox(ctx, -48, 2, 16, 16, '#FB7185', '#FFE4E6', '#BE123C', '#0F172A', 5, 1.7);
      drawDetailBox(ctx, 33, 2, 16, 16, '#C084FC', '#F3E8FF', '#7E22CE', '#0F172A', 5, 1.7);
      drawDetailBox(ctx, 18, 12, 12, 10, '#FACC15', '#FEF9C3', '#A16207', '#0F172A', 4, 1.6);
      break;
    }
  }

  ctx.restore();
}

/**
 * Center Cracked Unactivated Minecraft Obsidian Portal Ruin.
 * STRICT RULE: ZERO glow, ZERO sparkles, ZERO animation when !activated.
 */
export function drawObsidianRuinPortal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  activated: boolean,
  t = 0,
  reducedMotion = false
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Subtle calm foam edge around the small ruin rock
  drawIslandFoam(ctx, 0, 12, 92, 38, t, !activated || reducedMotion, activated ? '#E9D5FF' : '#CBD5E1');

  // Dark rocky cobblestone foundation slab
  drawSlab(ctx, 0, 12, 88, 36, 15, '#57534E', '#78716C', '#334155', '#1E293B', 11, 2.2);

  // Subtle mossy patches on ruin floor
  ctx.fillStyle = '#4D7C0F';
  rr(ctx, -36, 0, 20, 10, 3);
  ctx.fill();
  ctx.fillStyle = '#65A30D';
  rr(ctx, 18, 8, 18, 10, 3);
  ctx.fill();

  // Inner archway: plain empty dark slate when locked, glowing animated violet-cyan portal ONLY when activated!
  if (activated) {
    const pg = ctx.createLinearGradient(-16, -40, 16, 8);
    pg.addColorStop(0, '#7E22CE');
    pg.addColorStop(0.5, '#C084FC');
    pg.addColorStop(1, '#22D3EE');
    ctx.fillStyle = pg;
    rr(ctx, -18, -36, 36, 48, 4);
    ctx.fill();

    // Animated swirl bands inside activated portal
    const bandShift = reducedMotion ? 0 : (t * 28) % 16;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    for (let y = -34 + bandShift; y < 8; y += 16) {
      rr(ctx, -14, y, 28, 5, 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#E9D5FF';
    ctx.lineWidth = 2;
    rr(ctx, -18, -36, 36, 48, 4);
    ctx.stroke();
  } else {
    // Plain recessed dark void — zero effects!
    ctx.fillStyle = '#1E293B';
    rr(ctx, -18, -36, 36, 48, 4);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    rr(ctx, -18, -36, 36, 48, 4);
    ctx.stroke();
  }

  // Obsidian palette (dark royal charcoal-purple beveled blocks matching 7★ style)
  const obFill = '#1F1830';
  const obHi = activated ? '#7E22CE' : '#43335C';
  const obShade = '#0B0814';

  // Left Obsidian Pillar (3 stacked blocks)
  drawDetailBox(ctx, -35, -36, 18, 17, obFill, obHi, obShade, '#0F172A', 3.5, 2.2);
  drawDetailBox(ctx, -35, -20, 18, 17, obFill, obHi, obShade, '#0F172A', 3.5, 2.2);
  drawDetailBox(ctx, -35, -4, 18, 17, obFill, obHi, obShade, '#0F172A', 3.5, 2.2);

  // Right Obsidian Pillar (top block cracked/chipped when locked!)
  if (activated) {
    drawDetailBox(ctx, 17, -36, 18, 17, obFill, obHi, obShade, '#0F172A', 3.5, 2.2);
  } else {
    drawDetailBox(ctx, 17, -32, 16, 13, '#261D3A', '#4B3A66', obShade, '#0F172A', 3, 2);
  }
  drawDetailBox(ctx, 17, -20, 18, 17, obFill, obHi, obShade, '#0F172A', 3.5, 2.2);
  drawDetailBox(ctx, 17, -4, 18, 17, obFill, obHi, obShade, '#0F172A', 3.5, 2.2);

  // Top Lintel (missing broken right corner when unactivated!)
  drawDetailBox(ctx, -35, -52, 19, 17, obFill, obHi, obShade, '#0F172A', 3.5, 2.2);
  drawDetailBox(ctx, -17, -52, 19, 17, obFill, obHi, obShade, '#0F172A', 3.5, 2.2);
  if (activated) {
    drawDetailBox(ctx, 1, -52, 19, 17, obFill, obHi, obShade, '#0F172A', 3.5, 2.2);
    drawDetailBox(ctx, 19, -52, 16, 17, obFill, obHi, obShade, '#0F172A', 3.5, 2.2);
  } else {
    drawDetailBox(ctx, 1, -50, 15, 14, '#241B38', '#44345E', obShade, '#0F172A', 3, 2);
  }

  // Sharp fractures & tiny crying-obsidian flecks (static!)
  ctx.strokeStyle = '#090710';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -52);
  ctx.lineTo(-6, -44);
  ctx.lineTo(-11, -37);
  ctx.moveTo(-28, -28);
  ctx.lineTo(-22, -21);
  ctx.moveTo(26, -16);
  ctx.lineTo(22, -8);
  ctx.stroke();

  // Subtle muted violet mineral flecks (NO glow)
  ctx.fillStyle = activated ? '#D8B4FE' : '#6D28D9';
  rr(ctx, -30, -45, 4, 4, 1);
  ctx.fill();
  rr(ctx, 24, -13, 4, 4, 1);
  ctx.fill();
  rr(ctx, -28, 2, 4, 3.5, 1);
  ctx.fill();

  // Scattered mossy rubble cubes beside base (the fallen broken corner!)
  drawDetailBox(ctx, 32, 6, 12, 10, '#241B38', '#4A3866', '#0B0814', '#0F172A', 2.5, 1.8);
  drawDetailBox(ctx, -45, 8, 11, 9, '#57534E', '#A8A29E', '#292524', '#0F172A', 2.5, 1.7);

  // Small moss clumps on lintel cracks
  drawDetailBox(ctx, -33, -55, 14, 7, '#4D7C0F', '#84CC16', '#365314', '#0F172A', 2.5, 1.3);
  drawDetailBox(ctx, 24, -1, 10, 6, '#65A30D', '#A3E635', '#3F6212', '#0F172A', 2, 1.2);

  ctx.restore();
}

/** Grand standalone Right-Side 7★-style PvP Colosseum Diorama Island matching the main world islands' scale */
export function drawPvpArenaDiorama(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  t = 0,
  reducedMotion = false
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // White/aqua shoreline foam halo
  drawIslandFoam(ctx, 0, 12, 174, 74, t, reducedMotion, '#E0F2FE');

  // Heavy stone-brick base cliff
  drawSlab(ctx, 0, 12, 168, 70, 26, '#D97706', '#FCD34D', '#475569', '#1E293B', 18, 2.6);

  // Sandstone colosseum upper terrace
  drawDetailBox(ctx, -74, -22, 148, 56, '#F59E0B', '#FEF3C7', '#B45309', '#0F172A', 12, 2.2);

  // Bold Red vs Blue battle ring pit
  drawDetailBox(ctx, -56, -14, 56, 40, '#DC2626', '#FCA5A5', '#7F1D1D', '#0F172A', 8, 2.1);
  drawDetailBox(ctx, 0, -14, 56, 40, '#2563EB', '#93C5FD', '#1E3A8A', '#0F172A', 8, 2.1);
  drawDetailBox(ctx, -18, -6, 36, 24, '#FACC15', '#FEF9C3', '#A16207', '#0F172A', 6, 2);

  // 4 chunky beveled guard towers with colored team banners
  const towers = [
    { x: -80, y: -44, banner: '#DC2626', bannerHi: '#FCA5A5' },
    { x: 52, y: -44, banner: '#2563EB', bannerHi: '#93C5FD' },
    { x: -80, y: 12, banner: '#DC2626', bannerHi: '#FCA5A5' },
    { x: 52, y: 12, banner: '#2563EB', bannerHi: '#93C5FD' },
  ];
  for (const tw of towers) {
    drawDetailBox(ctx, tw.x, tw.y, 28, 30, '#CBD5E1', '#FFFFFF', '#64748B', '#0F172A', 5, 2.2);
    drawDetailBox(ctx, tw.x - 2, tw.y - 6, 32, 9, '#E2E8F0', '#FFFFFF', '#94A3B8', '#0F172A', 3, 1.9);
    drawDetailBox(ctx, tw.x + 7, tw.y + 8, 14, 15, tw.banner, tw.bannerHi, '#0F172A', '#0F172A', 2.5, 1.6);
  }

  // Warm flickering torch braziers flanking the pit
  const flicker = reducedMotion ? 1 : 0.85 + Math.sin(t * 9) * 0.2;
  for (const bx of [-40, 40]) {
    drawDetailBox(ctx, bx - 4, -22, 8, 10, '#451A03', '#78350F', '#1C1917', '#0F172A', 2, 1.4);
    ctx.fillStyle = '#F97316';
    rr(ctx, bx - 5, -31 * flicker + 2, 10, 9, 3);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    rr(ctx, bx - 3, -29 * flicker + 2, 6, 5, 2);
    ctx.fill();
  }

  ctx.restore();
}

export interface RingStageRenderInfo {
  id: number;
  biome: BiomeId;
  unlocked: boolean;
  cleared: boolean;
  isCurrent: boolean;
}

/** Palette describing each wedge sector's ground, bevel highlight, skirt cliff, and texture accents */
function getSectorPalette(biome: BiomeId) {
  switch (biome) {
    case 'PLAINS':
      return { fill: '#65A30D', hi: '#A3E635', skirt: '#78350F', skirtDark: '#451A03', speck: '#84CC16' };
    case 'CAVE':
      return { fill: '#475569', hi: '#64748B', skirt: '#1E293B', skirtDark: '#0F172A', speck: '#5C4033' };
    case 'SWAMP':
      return { fill: '#2B241E', hi: '#3F4B26', skirt: '#14110E', skirtDark: '#090706', speck: '#134E4A' };
    case 'MUSHROOM':
      return { fill: '#7D4F85', hi: '#A875B0', skirt: '#4A2B50', skirtDark: '#2E1833', speck: '#9A69A1' };
    case 'FOREST':
      return { fill: '#166534', hi: '#22C55E', skirt: '#4E3422', skirtDark: '#2B1B11', speck: '#14532D' };
    case 'DESERT':
      return { fill: '#EAB308', hi: '#FEF08A', skirt: '#B45309', skirtDark: '#78350F', speck: '#D97706' };
    case 'BADLANDS':
      return { fill: '#C2410C', hi: '#FB923C', skirt: '#7C2D12', skirtDark: '#431407', speck: '#FACC15' };
    case 'SNOW':
      return { fill: '#E2E8F0', hi: '#FFFFFF', skirt: '#64748B', skirtDark: '#334155', speck: '#BAE6FD' };
    case 'ICE_CAVE':
      return { fill: '#0284C7', hi: '#7DD3FC', skirt: '#1E3A8A', skirtDark: '#0F172A', speck: '#38BDF8' };
    case 'OCEAN':
      return { fill: '#0D9488', hi: '#5EEAD4', skirt: '#115E59', skirtDark: '#042F2E', speck: '#14B8A6' };
  }
}

/** Miniature sugarcane cluster for Forest sector */
function drawMiniSugarcane(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (const [dx, segs] of [[-6, 3], [0, 4], [6, 3]] as const) {
    for (let s = 0; s < segs; s++) {
      drawDetailBox(ctx, dx - 2.5, -s * 7 - 7, 5, 7, s % 2 === 0 ? '#65A30D' : '#84CC16', '#BEF264', '#365314', '#0F172A', 1.2, 1.1);
    }
  }
  ctx.restore();
}

/** Miniature Pillager Outpost fortress for Forest sector */
function drawMiniPillagerOutpost(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Stone base
  drawDetailBox(ctx, -13, -10, 26, 12, '#64748B', '#94A3B8', '#334155', '#0F172A', 2.5, 1.6);
  // Birch tower core
  drawDetailBox(ctx, -11, -28, 22, 20, '#D6C39A', '#FEF3C7', '#A68E63', '#0F172A', 2.5, 1.6);
  // Dark oak corner logs
  drawDetailBox(ctx, -14, -30, 5, 22, '#3B281B', '#5C402C', '#1C110B', '#0F172A', 1.2, 1.2);
  drawDetailBox(ctx, 9, -30, 5, 22, '#3B281B', '#5C402C', '#1C110B', '#0F172A', 1.2, 1.2);
  // Balcony & steep dark oak roof
  drawDetailBox(ctx, -16, -34, 32, 6, '#5C402C', '#78523A', '#2D1E14', '#0F172A', 1.8, 1.4);
  drawDetailBox(ctx, -18, -41, 36, 8, '#3B281B', '#5C402C', '#1C110B', '#0F172A', 2.5, 1.6);
  drawDetailBox(ctx, -11, -47, 22, 8, '#2D1E14', '#5C402C', '#0F172A', '#0F172A', 2.5, 1.5);
  // Door & glowing lookout eyes
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(-3.5, -9, 7, 10);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(-6.5, -21, 3.5, 4);
  ctx.fillRect(3, -21, 3.5, 4);
  // Pillager banners
  ctx.fillStyle = '#334155';
  ctx.fillRect(-13.5, -24, 4, 10);
  ctx.fillRect(9.5, -24, 4, 10);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-12.5, -22, 2, 2.5);
  ctx.fillRect(10.5, -22, 2, 2.5);
  ctx.restore();
}

/** Miniature heroic biome landmark matching our exact 10 battle backdrops */
function drawSectorLandmark(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  x: number,
  y: number,
  t: number,
  reducedMotion: boolean
) {
  ctx.save();
  ctx.translate(x, y);

  switch (biome) {
    case 'PLAINS': {
      // Rolling hill + cozy village cottage + rotating wooden windmill + oak tree + wheat
      drawDetailBox(ctx, -38, 10, 26, 14, '#EAB308', '#FEF08A', '#854D0E', '#0F172A', 3, 1.5);
      // Village house
      drawDetailBox(ctx, -20, -10, 24, 17, '#FEF3C7', '#FFFFFF', '#D6D3D1', '#0F172A', 3, 1.7);
      drawDetailBox(ctx, -24, -19, 32, 10, '#DC2626', '#FCA5A5', '#7F1D1D', '#0F172A', 3, 1.7);
      drawDetailBox(ctx, -11, -2, 6, 8, '#78350F', '#B45309', '#451A03', '#0F172A', 1.2, 1.2);
      // Windmill tower right
      drawDetailBox(ctx, 14, -22, 14, 34, '#94A3B8', '#CBD5E1', '#475569', '#0F172A', 3, 1.7);
      ctx.save();
      ctx.translate(21, -16);
      ctx.rotate(reducedMotion ? 0.35 : t * 0.8);
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#FEF3C7';
        rr(ctx, -2.5, -20, 5, 17, 1.2);
        ctx.fill();
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
      ctx.fillStyle = '#78350F';
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
      drawStylizedTree(ctx, -34, -2, 0.72);
      break;
    }

    case 'CAVE': {
      // Dirt pocket ground + mineshaft arch + glowing ores + minecart
      drawDetailBox(ctx, -38, 10, 26, 14, '#5C4033', '#78523A', '#3B281B', '#0F172A', 3, 1.4);
      // Stone cliff arch backing
      drawDetailBox(ctx, -24, -20, 48, 30, '#64748B', '#94A3B8', '#334155', '#0F172A', 6, 1.9);
      drawDetailBox(ctx, -14, -12, 28, 22, '#0F172A', '#1E293B', undefined, '#0F172A', 4, 1.6);
      // Timber supports + warm torches
      drawDetailBox(ctx, -17, -14, 5, 24, '#92400E', '#D97706', '#451A03', '#0F172A', 1.2, 1.3);
      drawDetailBox(ctx, 12, -14, 5, 24, '#92400E', '#D97706', '#451A03', '#0F172A', 1.2, 1.3);
      drawDetailBox(ctx, -19, -18, 38, 5.5, '#B45309', '#F59E0B', '#78350F', '#0F172A', 1.5, 1.3);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-16, -8, 4, 5);
      ctx.fillRect(12, -8, 4, 5);
      // Minecart with gold nuggets
      drawDetailBox(ctx, -10, 7, 20, 11, '#64748B', '#CBD5E1', '#334155', '#0F172A', 2.5, 1.5);
      drawDetailBox(ctx, -6, 3, 12, 6, '#FACC15', '#FEF9C3', '#A16207', '#0F172A', 1.5, 1.2);
      // Glowing ore blocks (diamond, emerald, gold)
      drawDetailBox(ctx, -37, -10, 12, 12, '#06B6D4', '#CFFAFE', '#0E7490', '#0F172A', 3, 1.5);
      drawDetailBox(ctx, 25, -8, 12, 12, '#10B981', '#A7F3D0', '#047857', '#0F172A', 3, 1.5);
      drawDetailBox(ctx, 20, 9, 11, 10, '#FACC15', '#FEF9C3', '#A16207', '#0F172A', 2.5, 1.4);
      break;
    }

    case 'SWAMP': {
      // Dark bog pond with lilypads + witch stilt hut + gnarled willow tree
      drawDetailBox(ctx, -40, 4, 38, 18, '#0F766E', '#2DD4BF', '#042F2E', '#0F172A', 5, 1.6);
      drawDetailBox(ctx, -32, 10, 10, 6, '#22C55E', '#86EFAC', '#166534', '#0F172A', 2.5, 1.1);
      drawDetailBox(ctx, -15, 13, 8, 5, '#4ADE80', '#BBF7D0', '#15803D', '#0F172A', 2, 1.1);
      // Witch hut on stilts
      drawDetailBox(ctx, 8, 4, 4, 13, '#3B281B', '#5C402C', '#1C110B', '#0F172A', 1, 1.1);
      drawDetailBox(ctx, 26, 4, 4, 13, '#3B281B', '#5C402C', '#1C110B', '#0F172A', 1, 1.1);
      drawDetailBox(ctx, 3, -12, 32, 17, '#574E45', '#78716C', '#292524', '#0F172A', 3.5, 1.7);
      drawDetailBox(ctx, 0, -21, 38, 11, '#263C0E', '#4D7C0F', '#1A2E05', '#0F172A', 3.5, 1.7);
      ctx.fillStyle = '#A3E635';
      ctx.fillRect(15, -6, 8, 7);
      // Willow with hanging vines
      drawStylizedTree(ctx, -20, -6, 0.78, {
        trunk: '#3B2F26',
        trunkShade: '#1E1B16',
        leaf: '#3F6212',
        leafHi: '#65A30D',
        leafShade: '#1A2E05',
        vines: true,
      });
      const glow = reducedMotion ? 0.8 : 0.4 + Math.sin(t * 3.8) * 0.45;
      ctx.fillStyle = `rgba(217, 249, 157, ${glow.toFixed(2)})`;
      rr(ctx, -4, -14, 4.5, 4.5, 2);
      ctx.fill();
      rr(ctx, -28, 3, 4, 4, 2);
      ctx.fill();
      break;
    }

    case 'MUSHROOM': {
      // Purple mycelium ground pool + big & small red/brown/cyan mushrooms
      drawDetailBox(ctx, -34, 9, 24, 12, '#06B6D4', '#CFFAFE', '#0E7490', '#0F172A', 4, 1.5);
      drawStylizedMushroom(ctx, -6, -8, 0.96, '#EF4444', '#FCA5A5', '#991B1B', '#FEF2F2');
      drawStylizedMushroom(ctx, 22, -2, 0.74, '#D97706', '#FDE68A', '#78350F', '#FEF3C7');
      drawStylizedMushroom(ctx, -26, 2, 0.62, '#0891B2', '#A5F3FC', '#155E75', '#ECFEFF');
      drawStylizedMushroom(ctx, 10, 14, 0.52, '#C026D3', '#F5D0FE', '#701A75', '#FAF5FF');
      break;
    }

    case 'FOREST': {
      // Pillager Outpost fortress + big/small trees + swaying sugarcane (mía)!
      drawStylizedPine(ctx, -28, -2, 0.76);
      drawStylizedTree(ctx, -22, 14, 0.68, { trunk: '#E2E8F0', trunkShade: '#94A3B8', leaf: '#22C55E', leafHi: '#BBF7D0', leafShade: '#15803D' });
      drawMiniPillagerOutpost(ctx, 14, 14, 0.92);
      drawMiniSugarcane(ctx, -6, 22, 0.95);
      drawMiniSugarcane(ctx, 32, 20, 0.85);
      break;
    }

    case 'DESERT': {
      // Stepped sandstone pyramid + temple glyph + cactus + oasis
      drawDetailBox(ctx, -28, -4, 46, 18, '#D97706', '#FCD34D', '#92400E', '#0F172A', 4, 1.8);
      drawDetailBox(ctx, -20, -14, 30, 13, '#EAB308', '#FEF08A', '#A16207', '#0F172A', 3.5, 1.7);
      drawDetailBox(ctx, -12, -23, 14, 11, '#FACC15', '#FFFFFF', '#CA8A04', '#0F172A', 3, 1.6);
      ctx.fillStyle = '#EA580C';
      ctx.fillRect(-8, -10, 6, 8);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-9, 5, 8, 9);
      // Oasis & cactus
      drawDetailBox(ctx, 14, 8, 22, 13, '#06B6D4', '#A5F3FC', '#0E7490', '#0F172A', 4, 1.5);
      drawDetailBox(ctx, -37, -4, 7, 19, '#16A34A', '#86EFAC', '#14532D', '#0F172A', 2.5, 1.4);
      drawDetailBox(ctx, -43, 2, 6, 7, '#16A34A', '#86EFAC', '#14532D', '#0F172A', 2, 1.3);
      break;
    }

    case 'BADLANDS': {
      // Striped terracotta mesas + dark-oak gold mine opening + gold cart
      drawDetailBox(ctx, -34, -22, 30, 28, '#9A3412', '#FDBA74', '#431407', '#0F172A', 4.5, 1.8);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-32, -10, 26, 4.5);
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(-32, -2, 26, 4);
      // Gold mine cliff
      drawDetailBox(ctx, -4, -14, 38, 26, '#B45309', '#FDE68A', '#7C2D12', '#0F172A', 4.5, 1.8);
      drawDetailBox(ctx, 6, -4, 18, 16, '#0F172A', '#1E293B', undefined, '#0F172A', 3, 1.4);
      drawDetailBox(ctx, 4, -7, 22, 4, '#78350F', '#D97706', '#451A03', '#0F172A', 1.2, 1.2);
      // Gold cart
      drawDetailBox(ctx, 5, 11, 20, 10, '#64748B', '#CBD5E1', '#334155', '#0F172A', 2.5, 1.4);
      drawDetailBox(ctx, 9, 7, 12, 5.5, '#FACC15', '#FEF9C3', '#A16207', '#0F172A', 1.5, 1.1);
      break;
    }

    case 'SNOW': {
      // Snow peak + glowing igloo + snowy pines
      drawDetailBox(ctx, -26, -26, 34, 24, '#64748B', '#E0F2FE', '#334155', '#0F172A', 5, 1.8);
      drawDetailBox(ctx, -20, -32, 22, 10, '#FFFFFF', '#FFFFFF', '#BAE6FD', '#0F172A', 4, 1.6);
      // Igloo
      drawDetailBox(ctx, 2, -6, 26, 17, '#F8FAFC', '#FFFFFF', '#CBD5E1', '#0F172A', 7, 1.7);
      drawDetailBox(ctx, 11, 1, 8, 10, '#FDE047', '#FFFFFF', '#CA8A04', '#0F172A', 2.5, 1.2);
      drawStylizedPine(ctx, -26, 10, 0.72, true);
      drawStylizedPine(ctx, 28, 12, 0.68, true);
      break;
    }

    case 'ICE_CAVE': {
      // Towering translucent glacier crystal pillars
      drawDetailBox(ctx, -11, -30, 22, 36, '#38BDF8', '#ECFEFF', '#0369A1', '#0F172A', 5.5, 1.9);
      drawDetailBox(ctx, -32, -16, 19, 26, '#7DD3FC', '#FFFFFF', '#0284C7', '#0F172A', 5, 1.8);
      drawDetailBox(ctx, 14, -18, 20, 28, '#67E8F9', '#ECFEFF', '#0891B2', '#0F172A', 5, 1.8);
      drawDetailBox(ctx, -10, 11, 22, 11, '#BAE6FD', '#FFFFFF', '#0284C7', '#0F172A', 4, 1.5);
      break;
    }

    case 'OCEAN': {
      // Grand Prismarine Ocean Castle + kelp + corals
      drawDetailBox(ctx, -26, -12, 52, 22, '#0D9488', '#5EEAD4', '#115E59', '#0F172A', 5, 1.9);
      drawDetailBox(ctx, -15, -24, 30, 14, '#5EEAD4', '#CCFBF1', '#0F766E', '#0F172A', 4.5, 1.8);
      drawDetailBox(ctx, -6, -32, 12, 10, '#14B8A6', '#CCFBF1', '#0F766E', '#0F172A', 3, 1.5);
      drawDetailBox(ctx, -6, -6, 12, 10, '#FEF08A', '#FFFFFF', '#CA8A04', '#0F172A', 2.5, 1.4);
      // Corals & kelp
      drawDetailBox(ctx, -36, 4, 12, 13, '#FB7185', '#FFE4E6', '#BE123C', '#0F172A', 4, 1.5);
      drawDetailBox(ctx, 25, 4, 12, 13, '#FACC15', '#FEF9C3', '#A16207', '#0F172A', 4, 1.5);
      ctx.fillStyle = '#10B981';
      rr(ctx, -32, -10, 5, 16, 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

/**
 * Unified circular 5-sector connected biome continent with a snugly fitted circular Obsidian ruin portal.
 * STRICT RULE: ZERO glow, ZERO sparkles, ZERO animation on the central Obsidian portal when !portalActivated.
 */
export function drawCircularArchipelagoRing(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    outerR: number;
    innerR: number;
    stages: RingStageRenderInfo[];
    hoveredIdx: number | null;
    portalHovered: boolean;
    portalActivated: boolean;
    ring1ClearedCount: number;
    t: number;
    reducedMotion: boolean;
  }
) {
  const {
    cx,
    cy,
    outerR,
    innerR,
    stages,
    hoveredIdx,
    portalHovered,
    portalActivated,
    ring1ClearedCount,
    t,
    reducedMotion,
  } = opts;

  const sectorCount = 5;
  const step = (Math.PI * 2) / sectorCount;
  const startOffset = -Math.PI / 2 - step / 2; // Sector 0 centered squarely at top (-90°)
  const skirtDepth = 20;

  // 1. Calm pixel-styled sea foam halo hugging the full circular continent
  const foamPulse = reducedMotion ? 0 : Math.sin(t * 1.9) * 3;
  ctx.save();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + skirtDepth * 0.52, outerR + 18 + foamPulse, outerR + 16 + foamPulse, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(224, 242, 254, 0.58)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + skirtDepth * 0.48, outerR + 8 + foamPulse * 0.4, outerR + 7 + foamPulse * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft deep-water drop shadow beneath cliff skirt
  ctx.fillStyle = 'rgba(3, 18, 38, 0.45)';
  ctx.beginPath();
  ctx.arc(cx + 2, cy + skirtDepth + 8, outerR + 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Thick 3D vertical cliff skirt directly below each sector wedge
  for (let i = 0; i < sectorCount; i++) {
    const st = stages[i];
    if (!st) continue;
    const pal = getSectorPalette(st.biome);
    const a0 = startOffset + i * step;
    const a1 = a0 + step;

    ctx.save();
    if (!st.unlocked) ctx.filter = 'grayscale(0.82) brightness(0.62)';
    ctx.beginPath();
    ctx.arc(cx, cy + skirtDepth, outerR, a0, a1);
    ctx.lineTo(cx, cy + skirtDepth);
    ctx.closePath();
    ctx.fillStyle = pal.skirt;
    ctx.fill();

    // Darker bottom strata lip
    ctx.strokeStyle = pal.skirtDark;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy + skirtDepth - 2, outerR - 3, a0, a1);
    ctx.stroke();

    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy + skirtDepth, outerR, a0, a1);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Five seamlessly interlocking 72° pie-sector biome lands
  for (let i = 0; i < sectorCount; i++) {
    const st = stages[i];
    if (!st) continue;
    const pal = getSectorPalette(st.biome);
    const a0 = startOffset + i * step;
    const a1 = a0 + step;
    const midA = (a0 + a1) / 2;
    const isHov = st.unlocked && hoveredIdx === i;

    ctx.save();
    if (!st.unlocked) ctx.filter = 'grayscale(0.82) brightness(0.62)';

    // Exact wedge clip path from innerR to outerR
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, a0, a1);
    ctx.arc(cx, cy, innerR, a1, a0, true);
    ctx.closePath();
    ctx.fillStyle = pal.fill;
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Subtle bright inner-rim bevel highlight band (7★ Dragon style!)
    ctx.strokeStyle = pal.hi;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - 6, a0, a1);
    ctx.stroke();

    // Subtle Minecraft-style blocky turf patches across wedge
    const midR = (innerR + outerR) * 0.54;
    ctx.fillStyle = pal.speck;
    ctx.globalAlpha = 0.35;
    for (let p = 0; p < 5; p++) {
      const pa = a0 + step * (0.18 + p * 0.16);
      const pr = midR + ((p % 2) * 2 - 1) * 22;
      rr(ctx, cx + Math.cos(pa) * pr - 10, cy + Math.sin(pa) * pr - 8, 20, 16, 4);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Slight top hover brighten on unlocked hovered wedge
    if (isHov) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.13)';
      ctx.fillRect(cx - outerR, cy - outerR, outerR * 2, outerR * 2);
    }

    // Subtle inner shade hugging the circular portal ring edge
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR + 3, a0, a1);
    ctx.stroke();

    ctx.restore();

    // Crisp outer rim + radial seam lines separating the 5 connected lands
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, a0, a1);
    ctx.arc(cx, cy, innerR, a1, a0, true);
    ctx.closePath();
    ctx.stroke();

    // Highlight border for active current map or hovered unlocked sector
    if (st.isCurrent || isHov) {
      ctx.save();
      ctx.strokeStyle = st.isCurrent ? '#FDE047' : '#FFFFFF';
      ctx.lineWidth = st.isCurrent ? 4 : 3;
      if (st.isCurrent) ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, outerR - 2, a0 + 0.015, a1 - 0.015);
      ctx.arc(cx, cy, innerR + 2, a1 - 0.015, a0 + 0.015, true);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Subtle radial shadow seam guide
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a0) * innerR, cy + Math.sin(a0) * innerR);
    ctx.lineTo(cx + Math.cos(a0) * outerR, cy + Math.sin(a0) * outerR);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // 4. Non-clipped elevated 3D biome landmarks perched cleanly at each sector's centroid
    const lx = cx + Math.cos(midA) * ((innerR + outerR) * 0.53);
    const ly = cy + Math.sin(midA) * ((innerR + outerR) * 0.53);
    ctx.save();
    if (!st.unlocked) ctx.filter = 'grayscale(0.82) brightness(0.66)';
    ctx.translate(lx, ly + 4);
    ctx.scale(1.16, 1.16);
    drawSectorLandmark(ctx, st.biome, 0, 0, t, reducedMotion);
    ctx.restore();

    // Crisp locked padlock stamp directly on locked sectors
    if (!st.unlocked) {
      ctx.save();
      drawDetailBox(ctx, lx - 14, ly - 14, 28, 28, '#0F172A', '#334155', '#020617', '#FCD34D', 7, 2.2);
      // Shackle
      ctx.strokeStyle = '#FCD34D';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(lx, ly - 2, 5.5, Math.PI, 0);
      ctx.stroke();
      // Body
      ctx.fillStyle = '#FCD34D';
      rr(ctx, lx - 7, ly - 2, 14, 10, 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      rr(ctx, lx - 1.8, ly + 1.5, 3.6, 4, 1);
      ctx.fill();
      ctx.restore();
    }

    // Crisp emerald checkmark on cleared sectors
    if (st.cleared) {
      const bx = cx + Math.cos(midA) * (outerR - 18);
      const by = cy + Math.sin(midA) * (outerR - 18);
      ctx.save();
      drawDetailBox(ctx, bx - 10, by - 10, 20, 20, '#10B981', '#6EE7B7', '#047857', '#0F172A', 5.5, 2);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 4.5, by);
      ctx.lineTo(bx - 1, by + 3.5);
      ctx.lineTo(bx + 5, by - 3.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 5. Snugly fitted CIRCULAR Obsidian Ruin Portal filling the exact hollow center (0 -> innerR)!
  ctx.save();
  ctx.translate(cx, cy);
  if (portalActivated && portalHovered) {
    ctx.scale(1.04, 1.04);
  }

  // Outer carved Obsidian stone collar matching innerR seamlessly
  const ringSegments = 10;
  const segStep = (Math.PI * 2) / ringSegments;
  const rimInner = innerR - 13;

  // Base dark socket under ring stones
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(0, 0, innerR + 1.5, 0, Math.PI * 2);
  ctx.fill();

  for (let s = 0; s < ringSegments; s++) {
    const sa0 = s * segStep + 0.04;
    const sa1 = (s + 1) * segStep - 0.04;
    const chipped = !portalActivated && (s === 1 || s === 8);
    ctx.beginPath();
    ctx.arc(0, 0, innerR - (chipped ? 2.5 : 0.5), sa0, sa1);
    ctx.arc(0, 0, rimInner + (chipped ? 1 : 0), sa1, sa0, true);
    ctx.closePath();

    ctx.fillStyle = chipped ? '#261D3A' : '#1F1830';
    ctx.fill();
    ctx.strokeStyle = portalActivated ? '#C084FC' : '#3E2F57';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Subtle tiny moss clumps on cracked unactivated rim
    if (!portalActivated && (s === 3 || s === 6 || s === 9)) {
      const ma = (sa0 + sa1) * 0.5;
      ctx.fillStyle = s === 6 ? '#65A30D' : '#4D7C0F';
      rr(ctx, Math.cos(ma) * (innerR - 6) - 4, Math.sin(ma) * (innerR - 6) - 3, 8, 5, 2);
      ctx.fill();
    }
    // Static crying-obsidian muted flecks (NO glow when locked)
    if (!portalActivated && (s === 0 || s === 4)) {
      const fa = (sa0 + sa1) * 0.5;
      ctx.fillStyle = '#6D28D9';
      ctx.fillRect(Math.cos(fa) * (innerR - 7) - 1.5, Math.sin(fa) * (innerR - 7) - 1.5, 3, 3);
    }
  }

  // Cracks etched on unactivated rim
  if (!portalActivated) {
    ctx.strokeStyle = '#090710';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(innerR * 0.45, -innerR * 0.8);
    ctx.lineTo(innerR * 0.35, -innerR * 0.62);
    ctx.moveTo(-innerR * 0.72, innerR * 0.52);
    ctx.lineTo(-innerR * 0.55, innerR * 0.4);
    ctx.stroke();
  }

  // Circular inner core: plain dark unlit stone recess when inactive; glowing swirling violet-cyan vortex ONLY when activated!
  ctx.beginPath();
  ctx.arc(0, 0, rimInner, 0, Math.PI * 2);
  if (portalActivated) {
    const pg = ctx.createRadialGradient(0, 0, 2, 0, 0, rimInner);
    pg.addColorStop(0, '#ECFEFF');
    pg.addColorStop(0.42, '#C084FC');
    pg.addColorStop(1, '#581C87');
    ctx.fillStyle = pg;
    ctx.fill();

    // Animated swirl arcs
    ctx.save();
    ctx.clip();
    const spin = reducedMotion ? 0 : t * 1.4;
    ctx.rotate(spin);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 3.5;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(0, 0, rimInner * (0.36 + k * 0.2), k * 2.1, k * 2.1 + 1.8);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    // Plain flat dark stone void — ZERO glow, ZERO sparkles, ZERO animation
    ctx.fillStyle = '#1E293B';
    ctx.fill();
  }

  // Inner progress arc showing Ring 1 clear progress (static lime when locked, bright cyan when open)
  const ratio = Math.min(1, Math.max(0, ring1ClearedCount / 5));
  if (ratio > 0) {
    ctx.strokeStyle = portalActivated ? '#67E8F9' : '#84CC16';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, rimInner - 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
    ctx.stroke();
  }

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, rimInner, 0, Math.PI * 2);
  ctx.stroke();

  // Clean concise label centered inside the circular portal
  ctx.font = '700 13px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3.5;
  const centerText = portalActivated ? 'ĐỔI' : `${ring1ClearedCount}/5`;
  ctx.strokeText(centerText, 0, 1);
  ctx.fillStyle = portalActivated ? '#FFFFFF' : '#E2E8F0';
  ctx.fillText(centerText, 0, 1);

  ctx.restore();
}

