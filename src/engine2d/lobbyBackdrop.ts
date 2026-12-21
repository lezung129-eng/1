import { StageDefinition } from '../types/game';

interface BackdropDrawOptions {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  stage: StageDefinition;
  reducedMotion: boolean;
}

interface SkyBackdropOptions {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  groundY: number;
  t: number;
  stage: StageDefinition;
  cameraX?: number;
  reducedMotion: boolean;
}

interface MidgroundPropsOptions {
  ctx: CanvasRenderingContext2D;
  worldWidth: number;
  groundY: number;
  t: number;
  stage: StageDefinition;
}

function drawVoxelBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  topBevel?: string,
  outline = '#0F172A',
  lineWidth = 2
) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (topBevel) {
    ctx.fillStyle = topBevel;
    ctx.fillRect(x, y, w, Math.max(3, Math.min(8, h * 0.25)));
  }
  ctx.strokeStyle = outline;
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(x, y, w, h);
}

/** Deterministic pseudo-random helper for stable scenery & particle seeds */
function hash(i: number, seed = 1): number {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function drawSkySunOrMoon(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  isNight: boolean,
  color: string,
  rim: string,
  raysColor: string,
  parallaxX = 0
) {
  const sx = w * 0.78 - parallaxX;
  const sy = h * 0.13;
  const size = Math.min(54, Math.max(38, h * 0.095));

  const pulse = 1 + Math.sin(t * 1.1) * 0.07;
  const grad = ctx.createRadialGradient(
    sx + size / 2,
    sy + size / 2,
    size * 0.2,
    sx + size / 2,
    sy + size / 2,
    size * 3.1 * pulse
  );
  grad.addColorStop(0, raysColor);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(sx - size * 3, sy - size * 3, size * 7, size * 7);

  ctx.fillStyle = color;
  ctx.fillRect(sx, sy, size, size);
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(sx, sy, size, size);

  if (isNight) {
    ctx.fillStyle = 'rgba(100,116,139,0.42)';
    ctx.fillRect(sx + size * 0.18, sy + size * 0.22, size * 0.22, size * 0.22);
    ctx.fillRect(sx + size * 0.56, sy + size * 0.54, size * 0.2, size * 0.2);
  }
}

function drawDriftingClouds(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  color: string,
  shadow: string,
  count = 6,
  speedMult = 1,
  parallaxX = 0
) {
  for (let i = 0; i < count; i++) {
    const cw = 82 + hash(i, 2) * 76;
    const ch = 16 + hash(i, 3) * 10;
    const speed = (10 + hash(i, 4) * 12) * speedMult;
    const span = w + 320;
    const cx = ((((hash(i, 5) * span + t * speed - parallaxX) % span) + span) % span) - 160;
    const cy = h * (0.08 + hash(i, 6) * 0.22);

    ctx.fillStyle = shadow;
    ctx.fillRect(cx + 4, cy + 5, cw, ch);
    ctx.fillRect(cx + cw * 0.22 + 4, cy - ch * 0.55 + 5, cw * 0.54, ch * 0.72);

    ctx.fillStyle = color;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.fillRect(cx + cw * 0.22, cy - ch * 0.55, cw * 0.54, ch * 0.72);
  }
}

function drawVoxelTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  trunkCol: string,
  leafCol: string,
  leafTopCol: string,
  style: 'oak' | 'pine' | 'willow' | 'mushroom' | 'cactus' | 'crystal' | 'coral' = 'oak',
  sway = 0
) {
  const s = scale;
  if (style === 'cactus') {
    drawVoxelBlock(ctx, x - 9 * s, baseY - 68 * s, 18 * s, 68 * s, '#15803D', '#22C55E');
    drawVoxelBlock(ctx, x - 21 * s, baseY - 50 * s, 12 * s, 12 * s, '#15803D');
    drawVoxelBlock(ctx, x - 21 * s, baseY - 64 * s, 10 * s, 14 * s, '#16A34A', '#4ADE80');
    drawVoxelBlock(ctx, x + 9 * s, baseY - 40 * s, 12 * s, 12 * s, '#15803D');
    drawVoxelBlock(ctx, x + 11 * s, baseY - 54 * s, 10 * s, 14 * s, '#16A34A', '#4ADE80');
    return;
  }
  if (style === 'mushroom') {
    drawVoxelBlock(ctx, x - 8 * s, baseY - 58 * s, 16 * s, 58 * s, '#E2E8F0', '#F8FAFC');
    drawVoxelBlock(ctx, x - 34 * s + sway, baseY - 92 * s, 68 * s, 36 * s, leafCol, leafTopCol);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 22 * s + sway, baseY - 82 * s, 12 * s, 10 * s);
    ctx.fillRect(x + 8 * s + sway, baseY - 74 * s, 10 * s, 10 * s);
    ctx.fillRect(x - 4 * s + sway, baseY - 68 * s, 8 * s, 7 * s);
    return;
  }
  if (style === 'crystal') {
    drawVoxelBlock(ctx, x - 14 * s, baseY - 76 * s, 28 * s, 76 * s, leafCol, leafTopCol);
    drawVoxelBlock(ctx, x - 25 * s, baseY - 44 * s, 14 * s, 44 * s, trunkCol, leafTopCol);
    drawVoxelBlock(ctx, x + 12 * s, baseY - 54 * s, 14 * s, 54 * s, trunkCol, leafTopCol);
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.fillRect(x - 9 * s, baseY - 68 * s, 5 * s, 48 * s);
    return;
  }
  if (style === 'coral') {
    drawVoxelBlock(ctx, x - 8 * s, baseY - 54 * s, 16 * s, 54 * s, leafCol, leafTopCol);
    drawVoxelBlock(ctx, x - 22 * s + sway, baseY - 40 * s, 14 * s, 24 * s, leafCol, leafTopCol);
    drawVoxelBlock(ctx, x + 8 * s - sway, baseY - 46 * s, 14 * s, 28 * s, leafCol, leafTopCol);
    return;
  }
  if (style === 'pine') {
    drawVoxelBlock(ctx, x - 8 * s, baseY - 38 * s, 16 * s, 38 * s, trunkCol);
    drawVoxelBlock(ctx, x - 34 * s + sway * 0.4, baseY - 60 * s, 68 * s, 24 * s, leafCol, leafTopCol);
    drawVoxelBlock(ctx, x - 26 * s + sway * 0.7, baseY - 82 * s, 52 * s, 24 * s, leafCol, leafTopCol);
    drawVoxelBlock(ctx, x - 16 * s + sway, baseY - 102 * s, 32 * s, 22 * s, leafCol, leafTopCol);
    return;
  }
  drawVoxelBlock(ctx, x - 9 * s, baseY - 58 * s, 18 * s, 58 * s, trunkCol);
  drawVoxelBlock(ctx, x - 32 * s + sway, baseY - 94 * s, 64 * s, 40 * s, leafCol, leafTopCol);
  drawVoxelBlock(ctx, x - 20 * s + sway * 1.1, baseY - 110 * s, 40 * s, 20 * s, leafCol, leafTopCol);
  if (style === 'willow') {
    ctx.fillStyle = leafCol;
    for (const vx of [-28, -16, 12, 24]) {
      const vineH = (26 + Math.abs(vx) * 0.5) * s;
      ctx.fillRect(x + vx * s + sway * 1.4, baseY - 54 * s, 6 * s, vineH);
    }
  }
}

/** Swaying Minecraft green sugarcane stalks (mía) */
function drawSugarcaneCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale = 1,
  sway = 0
) {
  const stalks = [
    { dx: -10, segs: 4 },
    { dx: 0, segs: 5 },
    { dx: 10, segs: 3 },
  ];
  for (const st of stalks) {
    for (let s = 0; s < st.segs; s++) {
      const bx = x + st.dx * scale + sway * (s * 0.45);
      const by = baseY - (s + 1) * 16 * scale;
      drawVoxelBlock(
        ctx,
        bx,
        by,
        7.5 * scale,
        16 * scale,
        s % 2 === 0 ? '#65A30D' : '#84CC16',
        '#BEF264',
        '#1A2E05',
        1.2
      );
    }
  }
}

/** Iconic Minecraft Pillager Outpost fortress ("pháo đài trụ sở bọn cướp dân làng") */
function drawPillagerOutpost(
  ctx: CanvasRenderingContext2D,
  cx: number,
  groundY: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);

  // Cobblestone foundation base
  drawVoxelBlock(ctx, -46, -42, 92, 42, '#64748B', '#94A3B8');
  drawVoxelBlock(ctx, -38, -22, 76, 22, '#475569');
  // Birch plank middle body
  drawVoxelBlock(ctx, -40, -104, 80, 62, '#D6C39A', '#E8D8B5');
  // Dark oak vertical corner logs
  for (const lx of [-46, 36]) {
    drawVoxelBlock(ctx, lx, -138, 12, 98, '#3B281B', '#5C402C');
  }
  // Upper dark oak lookout balcony & fence rails
  drawVoxelBlock(ctx, -56, -118, 112, 16, '#5C402C', '#78523A');
  for (let fx = -52; fx <= 48; fx += 14) {
    drawVoxelBlock(ctx, fx, -132, 6, 14, '#78523A', '#9A6C4A', '#0F172A', 1.2);
  }
  // Steep stepped dark oak pagoda roof
  drawVoxelBlock(ctx, -62, -150, 124, 18, '#3B281B', '#5C402C');
  drawVoxelBlock(ctx, -48, -168, 96, 18, '#2D1E14', '#4A3222');
  drawVoxelBlock(ctx, -30, -182, 60, 15, '#2D1E14', '#5C402C');

  // Dark arched entrance doorway & windows
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(-10, -32, 20, 32);
  ctx.fillRect(-26, -86, 14, 18);
  ctx.fillRect(12, -86, 14, 18);
  // Warm lookout lantern glow
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(-22, -74, 6, 6);
  ctx.fillRect(16, -74, 6, 6);

  // Two ominous Pillager Banners (gray/black/white)
  for (const bx of [-44, 34]) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(bx, -104, 10, 26);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(bx + 2, -100, 6, 5);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(bx + 2, -93, 6, 10);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bx, -104, 10, 26);
  }

  // Side wooden cage holding lookout vibe
  drawVoxelBlock(ctx, 56, -34, 28, 34, '#3B281B', '#5C402C');
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(60, -28, 20, 24);
  ctx.fillStyle = '#78523A';
  ctx.fillRect(66, -28, 3, 24);
  ctx.fillRect(73, -28, 3, 24);

  ctx.restore();
}

/** Wooden abandoned minecart on rails (used in Cave & Badlands gold mine!) */
function drawMinecart(ctx: CanvasRenderingContext2D, x: number, groundY: number, scale = 1, hasGold = false) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  // Rail line
  ctx.fillStyle = '#334155';
  ctx.fillRect(-38, -4, 76, 4);
  ctx.fillStyle = '#78350F';
  for (let rx = -34; rx <= 30; rx += 12) ctx.fillRect(rx, -2, 6, 3);

  // Cart wheels
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-16, -9, 8, 6);
  ctx.fillRect(8, -9, 8, 6);

  // Iron minecart tub
  drawVoxelBlock(ctx, -20, -26, 40, 18, '#64748B', '#CBD5E1');
  if (hasGold) {
    drawVoxelBlock(ctx, -15, -34, 14, 10, '#FACC15', '#FEF08A', '#0F172A', 1.4);
    drawVoxelBlock(ctx, -2, -32, 16, 8, '#EAB308', '#FEF9C3', '#0F172A', 1.4);
  }
  ctx.restore();
}

/** Majestic Minecraft Prismarine Sea Castle ("lâu đài biển") */
function drawOceanCastle(ctx: CanvasRenderingContext2D, cx: number, groundY: number, scale = 1, t = 0) {
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);

  const pulse = 0.72 + Math.sin(t * 2.5) * 0.22;

  // Outer stepped prismarine colonnade wings
  drawVoxelBlock(ctx, -148, -96, 296, 96, '#0F766E', '#2DD4BF');
  drawVoxelBlock(ctx, -162, -62, 40, 62, '#115E59', '#14B8A6');
  drawVoxelBlock(ctx, 122, -62, 40, 62, '#115E59', '#14B8A6');

  // Grand middle sanctuary tier
  drawVoxelBlock(ctx, -104, -142, 208, 48, '#0D9488', '#5EEAD4');
  // Upper citadel dome + twin prismarine turrets
  drawVoxelBlock(ctx, -64, -176, 128, 36, '#14B8A6', '#99F6E4');
  drawVoxelBlock(ctx, -26, -206, 52, 32, '#0F766E', '#5EEAD4');
  drawVoxelBlock(ctx, -10, -228, 20, 24, '#5EEAD4', '#CCFBF1');

  // Side turret spires
  for (const sx of [-138, 118]) {
    drawVoxelBlock(ctx, sx, -130, 20, 36, '#0D9488', '#5EEAD4');
    drawVoxelBlock(ctx, sx + 4, -148, 12, 18, '#5EEAD4', '#CCFBF1');
  }

  // Dark arched underwater pillars along base wing
  for (let px = -126; px <= 106; px += 46) {
    ctx.fillStyle = '#042F2E';
    ctx.fillRect(px, -68, 22, 68);
    ctx.fillStyle = '#2DD4BF';
    ctx.fillRect(px - 4, -74, 30, 8);
  }

  // Warm glowing golden Sea Lantern windows & crown beacon
  ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
  ctx.fillRect(-10, -196, 20, 18);
  ctx.fillRect(-46, -162, 16, 16);
  ctx.fillRect(30, -162, 16, 16);
  ctx.fillRect(-82, -124, 18, 16);
  ctx.fillRect(64, -124, 18, 16);
  ctx.fillRect(-150, -48, 14, 16);
  ctx.fillRect(136, -48, 14, 16);

  // Subtle bright cyan crest glow around pinnacle
  const glow = ctx.createRadialGradient(0, -214, 4, 0, -214, 64);
  glow.addColorStop(0, `rgba(153, 246, 228, ${(pulse * 0.45).toFixed(2)})`);
  glow.addColorStop(1, 'rgba(153, 246, 228, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-66, -280, 132, 132);

  ctx.restore();
}

/**
 * Shared Sky + Parallax Horizon + Signature Landmark Renderer
 * Used identically by BOTH MainLobby AND BattleEngine2D for 10/10 visual cohesion!
 */
export function drawBiomeSkyBackdrop({
  ctx,
  w,
  h,
  groundY,
  t: rawTime,
  stage,
  cameraX = 0,
  reducedMotion,
}: SkyBackdropOptions) {
  const t = reducedMotion ? rawTime * 0.12 : rawTime;
  const biome = stage.biome;
  const pSlow = cameraX * 0.05;
  const pMid = cameraX * 0.1;

  // 1. Rich Sky / Cavern / Deep Sea Gradient
  const sky = ctx.createLinearGradient(0, 0, 0, groundY + 26);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // 2. Per-Biome Atmosphere & Hero Landmark Architecture
  if (biome === 'PLAINS') {
    drawSkySunOrMoon(ctx, w, h, t, false, '#FEF08A', '#F59E0B', 'rgba(254, 240, 138, 0.36)', pSlow * 0.5);
    drawDriftingClouds(ctx, w, h, t, 'rgba(255,255,255,0.92)', 'rgba(148,163,184,0.22)', 6, 1, pMid);

    // Distant blue-tinted Minecraft mountains & rolling green hills
    ctx.fillStyle = '#3B82C4';
    ctx.fillRect(-pSlow * 0.5, groundY - 145, w * 0.32, 150);
    ctx.fillRect(w * 0.05 - pSlow * 0.5, groundY - 188, w * 0.18, 46);
    ctx.fillRect(w * 0.68 - pSlow * 0.5, groundY - 160, w * 0.35, 165);
    ctx.fillRect(w * 0.76 - pSlow * 0.5, groundY - 202, w * 0.2, 46);

    // Cozy village house left + rotating wooden windmill right
    const hx = w * 0.13 - pMid;
    drawVoxelBlock(ctx, hx, groundY - 68, 74, 52, '#D6B07B', '#E5C67E');
    drawVoxelBlock(ctx, hx - 10, groundY - 88, 94, 24, '#78350F', '#92400E');
    drawVoxelBlock(ctx, hx + 27, groundY - 46, 20, 30, '#451A03');
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(hx + 8, groundY - 52, 12, 12);
    ctx.fillRect(hx + 54, groundY - 52, 12, 12);

    const wx = w * 0.85 - pMid;
    const wy = groundY - 112;
    drawVoxelBlock(ctx, wx - 16, wy, 32, 96, '#94A3B8', '#CBD5E1');
    ctx.save();
    ctx.translate(wx, wy + 16);
    ctx.rotate(t * 0.65);
    for (let k = 0; k < 4; k++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(-5, -52, 10, 44);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.strokeRect(-5, -52, 10, 44);
    }
    ctx.fillStyle = '#78350F';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();

    ctx.fillStyle = '#4CA635';
    ctx.fillRect(0, groundY - 40, w, 46);
  } else if (biome === 'CAVE') {
    // Deep underground Minecraft stone cavern wall with dirt pockets
    ctx.fillStyle = '#181E2B';
    ctx.fillRect(0, 0, w, groundY + 12);

    const tile = 44;
    const offset = Math.floor(pMid) % tile;
    for (let r = 0; r < Math.ceil((groundY + 10) / tile); r++) {
      for (let c = -1; c < Math.ceil(w / tile) + 2; c++) {
        const bx = c * tile - offset;
        const by = r * tile;
        const hVal = hash(r * 19 + c, 15);
        if (hVal < 0.22) {
          ctx.fillStyle = '#3B2C20'; // dirt vein inside cave!
          ctx.fillRect(bx, by, tile - 2, tile - 2);
        } else if (hVal > 0.72) {
          ctx.fillStyle = '#252F42'; // lighter stone brick
          ctx.fillRect(bx, by, tile - 2, tile - 2);
        }
      }
    }

    // Glowing Minecraft ores (Diamond, Gold, Emerald, Redstone, Iron)
    for (let i = 0; i < 22; i++) {
      const ox = ((hash(i, 21) * (w + 180) - pMid * 0.7) % (w + 180) + (w + 180)) % (w + 180) - 60;
      const oy = h * 0.2 + hash(i, 22) * (groundY - h * 0.24);
      const pulse = 0.55 + 0.45 * Math.sin(t * 2.2 + i);
      ctx.fillStyle = '#334155';
      ctx.fillRect(ox - 4, oy - 4, 24, 20);
      ctx.fillStyle =
        i % 4 === 0
          ? `rgba(34,211,238,${pulse})`
          : i % 4 === 1
            ? `rgba(250,204,21,${pulse})`
            : i % 4 === 2
              ? `rgba(52,211,153,${pulse})`
              : `rgba(248,113,113,${pulse})`;
      ctx.fillRect(ox, oy, 8, 8);
      ctx.fillRect(ox + 9, oy + 6, 7, 7);
    }

    // Wooden abandoned mineshaft archway corridor in the background
    for (const mx of [w * 0.22 - pMid * 0.8, w * 0.56 - pMid * 0.8, w * 0.88 - pMid * 0.8]) {
      drawVoxelBlock(ctx, mx - 46, groundY - 146, 16, 146, '#6B4423', '#925E31');
      drawVoxelBlock(ctx, mx + 30, groundY - 146, 16, 146, '#6B4423', '#925E31');
      drawVoxelBlock(ctx, mx - 54, groundY - 158, 108, 16, '#784E27', '#A66C36');
      // Fence braces
      ctx.fillStyle = '#52341A';
      ctx.fillRect(mx - 30, groundY - 142, 60, 6);
      // Warm torch glow
      const glow = 0.26 + 0.1 * Math.sin(t * 6 + mx);
      const tg = ctx.createRadialGradient(mx - 38, groundY - 96, 4, mx - 38, groundY - 96, 95);
      tg.addColorStop(0, `rgba(251, 191, 36, ${glow})`);
      tg.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = tg;
      ctx.fillRect(mx - 135, groundY - 190, 195, 195);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(mx - 42, groundY - 102, 8, 9);
    }

    // Jagged cavern stone ceiling & stalactites
    for (let i = 0; i < 16; i++) {
      const sx = i * (w / 14) - 10 - (pSlow % (w / 14));
      const sh = 36 + hash(i, 23) * 76;
      drawVoxelBlock(ctx, sx, 0, w / 12 + 8, sh * 0.52, '#0A0F1A', undefined, '#1E293B', 1);
      drawVoxelBlock(ctx, sx + 14, sh * 0.5, 28, sh * 0.52, '#1E293B', undefined, '#0F172A', 1.4);
    }
  } else if (biome === 'SWAMP') {
    // Darker moody dusk swamp sky with pale cratered moon
    drawSkySunOrMoon(ctx, w, h, t, true, '#CBD5E1', '#64748B', 'rgba(148, 163, 184, 0.2)', pSlow * 0.4);
    drawDriftingClouds(ctx, w, h, t, 'rgba(71,85,105,0.28)', 'rgba(15,23,42,0.32)', 6, 0.55, pMid);

    // Dark tangled bog tree silhouettes along horizon
    ctx.fillStyle = '#0B2421';
    for (let i = 0; i < 12; i++) {
      const tx = i * (w / 10) - pSlow * 0.8;
      const th = 90 + hash(i, 31) * 70;
      ctx.fillRect(tx - 16, groundY - th, 68, th);
    }

    // Murky dark-green bog water band + rolling eerie mist
    ctx.fillStyle = '#0F3D38';
    ctx.fillRect(0, groundY - 48, w, 54);
    ctx.fillStyle = 'rgba(167, 243, 208, 0.1)';
    const mx = Math.sin(t * 0.4) * 38;
    ctx.fillRect(-50 + mx, groundY - 34, w + 100, 26);

    // Iconic Witch Hut on wooden stilts
    const wx = w * 0.76 - pMid;
    drawVoxelBlock(ctx, wx + 8, groundY - 42, 10, 42, '#2B1F16');
    drawVoxelBlock(ctx, wx + 58, groundY - 42, 10, 42, '#2B1F16');
    drawVoxelBlock(ctx, wx, groundY - 86, 76, 46, '#3D352E', '#574E45');
    drawVoxelBlock(ctx, wx - 12, groundY - 106, 100, 22, '#263C0E', '#3F6212');
    ctx.fillStyle = '#A3E635';
    ctx.fillRect(wx + 28, groundY - 70, 18, 15);
  } else if (biome === 'MUSHROOM') {
    // Deep violet twilight sky with glowing lavender moon
    drawSkySunOrMoon(ctx, w, h, t, true, '#F5D0FE', '#A855F7', 'rgba(217, 70, 239, 0.28)', pSlow * 0.4);
    drawDriftingClouds(ctx, w, h, t, 'rgba(232,121,249,0.22)', 'rgba(59,7,100,0.34)', 6, 0.7, pMid);

    // Purple mycelium rolling hills
    ctx.fillStyle = '#4C1D5F';
    ctx.fillRect(-pSlow * 0.6, groundY - 122, w * 0.36, 128);
    ctx.fillRect(w * 0.62 - pSlow * 0.6, groundY - 138, w * 0.42, 142);
    ctx.fillStyle = '#6B3475';
    ctx.fillRect(0, groundY - 46, w, 50);

    // Distant giant mushrooms across horizon
    drawVoxelTree(ctx, w * 0.16 - pMid, groundY - 18, 0.9, '#E2E8F0', '#DC2626', '#F87171', 'mushroom', Math.sin(t * 0.8) * 1.2);
    drawVoxelTree(ctx, w * 0.45 - pSlow, groundY - 22, 0.72, '#E2E8F0', '#0891B2', '#67E8F9', 'mushroom');
    drawVoxelTree(ctx, w * 0.74 - pMid, groundY - 14, 1.05, '#E2E8F0', '#92400E', '#D97706', 'mushroom');
  } else if (biome === 'FOREST') {
    // Diagonal sunlit rays filtering through dense emerald canopy
    ctx.fillStyle = 'rgba(254, 249, 195, 0.13)';
    for (let i = 0; i < 4; i++) {
      const rx = w * (0.08 + i * 0.26) + Math.sin(t * 0.45 + i) * 12;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 88, 0);
      ctx.lineTo(rx - 42, groundY);
      ctx.lineTo(rx - 138, groundY);
      ctx.closePath();
      ctx.fill();
    }

    // Layered deep forest canopy backdrop
    ctx.fillStyle = '#124224';
    ctx.fillRect(0, groundY - 150, w, 154);
    ctx.fillStyle = '#166534';
    for (let i = 0; i < 10; i++) {
      const tx = i * (w / 8) - pSlow * 0.8;
      const th = 78 + hash(i, 41) * 72;
      ctx.fillRect(tx - 32, groundY - th, 96, th);
    }

    // Signature Minecraft Pillager Outpost fortress ("pháo đài trụ sở bọn cướp dân làng")!
    drawPillagerOutpost(ctx, w * 0.72 - pMid, groundY, Math.min(1.05, Math.max(0.76, h / 460)));

    // Distant tall spruce & birch silhouettes left
    drawVoxelTree(ctx, w * 0.18 - pMid, groundY, 0.92, '#5C3A21', '#15803D', '#4ADE80', 'pine');
  } else if (biome === 'DESERT') {
    // Warm sunlit desert sky & blazing square sun
    drawSkySunOrMoon(ctx, w, h, t, false, '#FEF08A', '#F97316', 'rgba(253, 224, 71, 0.44)', pSlow * 0.4);
    drawDriftingClouds(ctx, w, h, t, 'rgba(255,247,237,0.48)', 'rgba(217,119,6,0.16)', 4, 1.2, pMid);

    // Grand Minecraft Sandstone Pyramid / Desert Temple!
    const px = w * 0.24 - pMid * 0.8;
    ctx.fillStyle = '#C28A30';
    ctx.fillRect(px - 108, groundY - 92, 216, 96);
    ctx.fillRect(px - 74, groundY - 134, 148, 44);
    ctx.fillRect(px - 42, groundY - 168, 84, 36);
    // Orange terracotta desert temple glyph on front face
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(px - 18, groundY - 122, 36, 10);
    ctx.fillRect(px - 10, groundY - 132, 20, 30);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(px - 16, groundY - 42, 32, 42);

    // Secondary distant pyramid right
    const px2 = w * 0.8 - pSlow * 0.8;
    ctx.fillStyle = '#E5B95C';
    ctx.fillRect(px2 - 92, groundY - 106, 184, 110);
    ctx.fillRect(px2 - 60, groundY - 148, 120, 44);
    ctx.fillRect(px2 - 30, groundY - 180, 60, 34);

    // Soft layered desert dunes
    ctx.fillStyle = 'rgba(234, 179, 8, 0.5)';
    ctx.fillRect(0, groundY - 34, w, 38);
  } else if (biome === 'BADLANDS') {
    // Sunset terracotta sky
    drawSkySunOrMoon(ctx, w, h, t, false, '#FDBA74', '#EA580C', 'rgba(251, 146, 60, 0.36)', pSlow * 0.4);
    drawDriftingClouds(ctx, w, h, t, 'rgba(254,215,170,0.42)', 'rgba(154,52,18,0.22)', 5, 1.1, pMid);

    // Towering striped terracotta mesas
    const bands = ['#9A3412', '#C2410C', '#EA580C', '#FACC15', '#7C2D12', '#FEF3C7'];
    for (const mesa of [
      { x: -12 - pSlow * 0.6, mw: w * 0.32, mh: 185 },
      { x: w * 0.7 - pSlow * 0.6, mw: w * 0.34, mh: 205 },
    ]) {
      ctx.fillStyle = '#9A3412';
      ctx.fillRect(mesa.x, groundY - mesa.mh, mesa.mw, mesa.mh + 10);
      bands.forEach((col, bi) => {
        ctx.fillStyle = col;
        ctx.fillRect(mesa.x, groundY - mesa.mh + bi * 24 + 16, mesa.mw, 12);
      });
    }

    // Abandoned Badlands Gold Mine built right into the cliffside!
    const mx = w * 0.5 - pMid;
    drawVoxelBlock(ctx, mx - 76, groundY - 108, 152, 108, '#9A3412', '#EA580C');
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(mx - 28, groundY - 68, 56, 68);
    // Dark oak timber entrance frame + hanging lanterns
    drawVoxelBlock(ctx, mx - 36, groundY - 78, 12, 78, '#451A03', '#78350F');
    drawVoxelBlock(ctx, mx + 24, groundY - 78, 12, 78, '#451A03', '#78350F');
    drawVoxelBlock(ctx, mx - 42, groundY - 86, 84, 12, '#5C280B', '#92400E');
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(mx - 32, groundY - 58, 7, 8);
    ctx.fillRect(mx + 25, groundY - 58, 7, 8);
    // Exposed bright gold ore blocks in mesa rock!
    for (const gx of [-62, -52, 46, 56]) {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(mx + gx, groundY - 46 - (Math.abs(gx) % 3) * 14, 10, 10);
    }
    drawMinecart(ctx, mx, groundY, 0.85, true);
  } else if (biome === 'SNOW') {
    // Crisp frosty alpine sky
    drawSkySunOrMoon(ctx, w, h, t, false, '#F8FAFC', '#BAE6FD', 'rgba(224, 242, 254, 0.45)', pSlow * 0.4);
    drawDriftingClouds(ctx, w, h, t, 'rgba(255,255,255,0.88)', 'rgba(125,211,252,0.3)', 6, 0.85, pMid);

    // Towering snow-capped jagged alpine peaks
    for (const pk of [
      { x: -20 - pSlow * 0.5, mw: w * 0.34, mh: h * 0.42 },
      { x: w * 0.28 - pSlow * 0.5, mw: w * 0.42, mh: h * 0.34 },
      { x: w * 0.66 - pSlow * 0.5, mw: w * 0.38, mh: h * 0.45 },
    ]) {
      ctx.fillStyle = '#64748B';
      ctx.fillRect(pk.x, groundY - pk.mh, pk.mw, pk.mh + 10);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(pk.x, groundY - pk.mh, pk.mw, pk.mh * 0.44);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(pk.x + pk.mw * 0.16, groundY - pk.mh - 18, pk.mw * 0.68, 28);
    }
    // Cozy snow cabin / igloo silhouette
    const ix = w * 0.62 - pMid;
    drawVoxelBlock(ctx, ix - 36, groundY - 40, 72, 40, '#E2E8F0', '#FFFFFF');
    drawVoxelBlock(ctx, ix - 22, groundY - 54, 44, 16, '#F8FAFC', '#FFFFFF');
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(ix - 8, groundY - 24, 16, 16);
  } else if (biome === 'ICE_CAVE') {
    // Deep enclosed frozen ice cave interior!
    ctx.fillStyle = '#062C49';
    ctx.fillRect(0, 0, w, groundY + 14);

    // Faceted translucent blue-ice cavern back walls
    const iceWallGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    iceWallGrad.addColorStop(0, '#075985');
    iceWallGrad.addColorStop(0.55, '#0284C7');
    iceWallGrad.addColorStop(1, '#38BDF8');
    ctx.fillStyle = iceWallGrad;
    ctx.globalAlpha = 0.48;
    ctx.fillRect(0, 0, w, groundY);
    ctx.globalAlpha = 1;

    // Diagonal bright crystal glints across frozen walls
    ctx.fillStyle = 'rgba(224, 242, 254, 0.12)';
    for (let i = 0; i < 6; i++) {
      const rx = w * (0.05 + i * 0.2) - pSlow * 0.4;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 60, 0);
      ctx.lineTo(rx - 30, groundY);
      ctx.lineTo(rx - 86, groundY);
      ctx.closePath();
      ctx.fill();
    }

    // Giant crystalline ice pillars spanning floor to ceiling
    for (const px of [w * 0.18 - pMid * 0.8, w * 0.8 - pMid * 0.8]) {
      drawVoxelBlock(ctx, px - 28, 0, 56, groundY, '#0284C7', '#7DD3FC');
      ctx.fillStyle = 'rgba(240, 249, 255, 0.35)';
      ctx.fillRect(px - 18, 0, 12, groundY);
    }

    // Glacial ceiling & jagged translucent icicles
    for (let i = 0; i < 16; i++) {
      const sx = i * (w / 14) - 8 - (pSlow % (w / 14));
      const sh = 42 + hash(i, 61) * 78;
      ctx.fillStyle = '#075985';
      ctx.fillRect(sx, 0, w / 12 + 8, sh * 0.55);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(sx + 10, sh * 0.52, 20, sh * 0.55);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(sx + 14, sh * 0.55, 5, sh * 0.45);
    }
  } else if (biome === 'OCEAN') {
    // Rich deep underwater turquoise-to-abyssal rays!
    for (let i = 0; i < 6; i++) {
      const rx = w * (0.04 + i * 0.17) + Math.sin(t * 0.75 + i) * 18 - pSlow * 0.3;
      ctx.fillStyle = 'rgba(153, 246, 228, 0.16)';
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 74, 0);
      ctx.lineTo(rx - 30, groundY + 18);
      ctx.lineTo(rx - 104, groundY + 18);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle swimming fish silhouettes high in the water column
    ctx.fillStyle = 'rgba(14, 116, 144, 0.45)';
    for (let f = 0; f < 6; f++) {
      const fx = ((f * 190 + t * (22 + f * 4) - pMid * 0.5) % (w + 120) + (w + 120)) % (w + 120) - 60;
      const fy = h * (0.18 + (f % 3) * 0.11) + Math.sin(t * 2 + f) * 5;
      ctx.fillRect(fx, fy, 18, 8);
      ctx.fillRect(fx - 6, fy + 2, 6, 4);
    }

    // Majestic Prismarine Sea Castle ("lâu đài biển") spanning center horizon!
    const castleScale = Math.min(1.02, Math.max(0.68, h / 460));
    drawOceanCastle(ctx, w * 0.5 - pMid * 0.5, groundY, castleScale, t);
  }
}

/**
 * Shared World-Space Midground Scenery Props anchored directly along groundY.
 * Scrolls seamlessly with cameraX in Battle and frames heroes nicely in Lobby!
 */
export function drawBiomeMidgroundProps({
  ctx,
  worldWidth,
  groundY,
  t,
  stage,
}: MidgroundPropsOptions) {
  const b = stage.biome;
  const step = 165;

  for (let tx = 160; tx < worldWidth - 140; tx += step) {
    const idx = Math.floor(tx / step);
    const sway = Math.sin(t * 1.15 + idx) * 2.2;

    if (b === 'PLAINS') {
      drawVoxelTree(ctx, tx, groundY, idx % 2 === 0 ? 1.05 : 0.85, '#78350F', '#16A34A', '#4ADE80', 'oak', sway);
    } else if (b === 'CAVE') {
      // Exposed glowing ore boulder + parked minecart every few bays
      drawVoxelBlock(ctx, tx - 20, groundY - 46, 40, 46, '#475569', '#64748B');
      ctx.fillStyle = idx % 2 === 0 ? '#22D3EE' : '#FACC15';
      ctx.fillRect(tx - 10, groundY - 34, 9, 9);
      ctx.fillRect(tx + 4, groundY - 22, 8, 8);
      if (idx % 3 === 1) {
        drawMinecart(ctx, tx + 68, groundY, 0.9, true);
      }
    } else if (b === 'SWAMP') {
      drawVoxelTree(ctx, tx, groundY, idx % 2 === 0 ? 1.08 : 0.88, '#3B2F26', '#3F6212', '#65A30D', 'willow', sway);
    } else if (b === 'MUSHROOM') {
      if (idx % 3 === 0) {
        drawVoxelTree(ctx, tx, groundY, 1.18, '#E2E8F0', '#DC2626', '#F87171', 'mushroom', sway * 0.6);
      } else if (idx % 3 === 1) {
        drawVoxelTree(ctx, tx, groundY, 0.72, '#E2E8F0', '#92400E', '#D97706', 'mushroom');
      } else {
        drawVoxelTree(ctx, tx, groundY, 0.88, '#E2E8F0', '#0891B2', '#67E8F9', 'mushroom', sway * 0.5);
      }
    } else if (b === 'FOREST') {
      // Mix of big/small trees (oak, birch, pine) + green sugarcane ("mía")!
      if (idx % 3 === 0) {
        drawVoxelTree(ctx, tx, groundY, 1.16, '#5C3A21', '#15803D', '#4ADE80', 'oak', sway);
      } else if (idx % 3 === 1) {
        drawVoxelTree(ctx, tx, groundY, 0.96, '#78350F', '#166534', '#22C55E', 'pine', sway);
      } else {
        drawVoxelTree(ctx, tx, groundY, 0.86, '#E2E8F0', '#22C55E', '#86EFAC', 'oak', sway);
      }
      if (idx % 2 === 0) {
        drawSugarcaneCluster(ctx, tx + 62, groundY, 0.95, sway);
      }
    } else if (b === 'DESERT') {
      drawVoxelTree(ctx, tx, groundY, idx % 2 === 0 ? 1.0 : 0.82, '#15803D', '#15803D', '#22C55E', 'cactus');
    } else if (b === 'BADLANDS') {
      drawVoxelBlock(ctx, tx - 24, groundY - 64, 48, 64, '#C2410C', '#FB923C');
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(tx - 24, groundY - 40, 48, 10);
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(tx - 24, groundY - 22, 48, 10);
    } else if (b === 'SNOW') {
      drawVoxelTree(ctx, tx, groundY, idx % 2 === 0 ? 1.1 : 0.88, '#5C3A21', '#1E3A5F', '#F8FAFC', 'pine', sway);
    } else if (b === 'ICE_CAVE') {
      drawVoxelTree(ctx, tx, groundY, idx % 2 === 0 ? 1.12 : 0.86, '#0284C7', '#38BDF8', '#E0F2FE', 'crystal');
    } else if (b === 'OCEAN') {
      // Swaying green kelp forest + colorful coral reefs
      for (let seg = 0; seg < 4 + (idx % 3); seg++) {
        const kx = tx - 26 + Math.sin(t * 2.1 + idx + seg * 0.7) * (seg * 1.8);
        ctx.fillStyle = seg % 2 === 0 ? '#059669' : '#10B981';
        ctx.fillRect(kx, groundY - seg * 18 - 18, 10, 18);
      }
      if (idx % 2 === 0) {
        drawVoxelTree(ctx, tx + 24, groundY, 0.82, '#FB7185', '#F43F5E', '#FDA4AF', 'coral', sway * 0.7);
      } else {
        drawVoxelTree(ctx, tx + 24, groundY, 0.86, '#D97706', '#FACC15', '#FEF08A', 'coral', sway * 0.7);
      }
    }
  }
}

function drawGroundPlateau(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  platTop: number,
  stage: Pick<StageDefinition, 'groundTop' | 'groundDirt' | 'pathColor'>
) {
  ctx.fillStyle = stage.groundDirt;
  ctx.fillRect(0, platTop + 22, w, h - platTop);

  const tile = 36;
  for (let row = 0; row < Math.ceil((h - platTop) / tile) + 1; row++) {
    for (let col = 0; col < Math.ceil(w / tile) + 1; col++) {
      const r = hash(row * 31 + col, 9);
      const bx = col * tile + (row % 2 === 0 ? 0 : tile * 0.5);
      const by = platTop + 24 + row * tile;
      if (r < 0.35) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
        ctx.fillRect(bx, by, tile - 4, tile - 4);
      } else if (r > 0.78) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fillRect(bx, by, tile - 6, tile - 6);
      }
    }
  }

  const botGrad = ctx.createLinearGradient(0, platTop + 20, 0, h);
  botGrad.addColorStop(0, 'rgba(15,23,42,0.08)');
  botGrad.addColorStop(1, 'rgba(15,23,42,0.58)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, platTop + 20, w, h - platTop);

  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(0, platTop, w, 24);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(0, platTop, w, 7);

  const pathX = w * 0.16;
  const pathW = w * 0.68;
  ctx.fillStyle = stage.pathColor;
  ctx.fillRect(pathX, platTop + 2, pathW, 13);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(pathX, platTop + 2, pathW, 4);

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, platTop - 2, w, 2.5);
  ctx.fillRect(0, platTop + 22, w, 2.5);

  for (let gx = 8; gx < w; gx += 30) {
    const drop = 5 + Math.floor(hash(gx, 14) * 9);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(gx, platTop + 22, 16, drop);
    ctx.fillStyle = 'rgba(15,23,42,0.35)';
    ctx.fillRect(gx, platTop + 22 + drop, 16, 2);
  }
}

export function drawLobbyBiomeBackdrop({
  ctx,
  w,
  h,
  t: rawTime,
  stage,
  reducedMotion,
}: BackdropDrawOptions): { platTop: number } {
  const t = reducedMotion ? rawTime * 0.12 : rawTime;
  const biome = stage.biome;
  const platTop = h * 0.69;

  // 1. Unified Sky + Horizon + Hero Landmark
  drawBiomeSkyBackdrop({ ctx, w, h, groundY: platTop, t, stage, cameraX: 0, reducedMotion });

  // 2. Flanking Midground framing props on left & right edges (keeps center 5 heroes uncluttered!)
  if (biome === 'PLAINS') {
    drawVoxelTree(ctx, w * 0.05, platTop, 1.05, '#78350F', '#22C55E', '#4ADE80', 'oak', Math.sin(t * 1.1) * 2);
    drawVoxelTree(ctx, w * 0.94, platTop, 0.95, '#78350F', '#16A34A', '#4ADE80', 'oak', Math.cos(t * 1.1) * 2);
  } else if (biome === 'SWAMP') {
    drawVoxelTree(ctx, w * 0.08, platTop, 1.1, '#3B2F26', '#3F6212', '#65A30D', 'willow', Math.sin(t * 0.9) * 3);
    drawVoxelTree(ctx, w * 0.93, platTop, 0.9, '#3B2F26', '#365314', '#4D7C0F', 'willow', Math.cos(t * 0.8) * 3);
  } else if (biome === 'MUSHROOM') {
    drawVoxelTree(ctx, w * 0.09, platTop, 1.2, '#E2E8F0', '#DC2626', '#F87171', 'mushroom', Math.sin(t * 0.9) * 1.5);
    drawVoxelTree(ctx, w * 0.9, platTop, 1.1, '#E2E8F0', '#DC2626', '#EF4444', 'mushroom', Math.cos(t * 0.9) * 1.5);
  } else if (biome === 'FOREST') {
    drawVoxelTree(ctx, w * 0.06, platTop, 1.18, '#5C3A21', '#15803D', '#4ADE80', 'oak', Math.sin(t * 1.1) * 2.5);
    drawSugarcaneCluster(ctx, w * 0.14, platTop, 1.05, Math.sin(t * 1.2) * 2);
    drawVoxelTree(ctx, w * 0.92, platTop, 1.14, '#5C3A21', '#15803D', '#4ADE80', 'oak', Math.cos(t * 1.0) * 2.5);
  } else if (biome === 'DESERT' || biome === 'BADLANDS') {
    drawVoxelTree(ctx, w * 0.07, platTop, 1.0, '#15803D', '#15803D', '#22C55E', 'cactus');
    drawVoxelTree(ctx, w * 0.92, platTop, 1.05, '#15803D', '#15803D', '#22C55E', 'cactus');
  } else if (biome === 'SNOW') {
    drawVoxelTree(ctx, w * 0.07, platTop, 1.15, '#5C3A21', '#1E3A5F', '#F8FAFC', 'pine', Math.sin(t * 1.3) * 2);
    drawVoxelTree(ctx, w * 0.92, platTop, 1.05, '#5C3A21', '#1E3A5F', '#F8FAFC', 'pine', Math.cos(t * 1.2) * 2);
  } else if (biome === 'ICE_CAVE') {
    drawVoxelTree(ctx, w * 0.09, platTop, 1.2, '#0284C7', '#38BDF8', '#E0F2FE', 'crystal');
    drawVoxelTree(ctx, w * 0.91, platTop, 1.1, '#0284C7', '#7DD3FC', '#FFFFFF', 'crystal');
  } else if (biome === 'OCEAN') {
    for (let seg = 0; seg < 6; seg++) {
      const sway = Math.sin(t * 2.1 + seg * 0.7) * (seg * 1.8);
      ctx.fillStyle = seg % 2 === 0 ? '#059669' : '#10B981';
      ctx.fillRect(w * 0.03 + sway, platTop - seg * 18 - 18, 10, 18);
      ctx.fillRect(w * 0.96 - sway, platTop - seg * 18 - 18, 10, 18);
    }
    drawVoxelTree(ctx, w * 0.09, platTop, 1.0, '#FB7185', '#F43F5E', '#FDA4AF', 'coral', Math.sin(t * 1.4) * 2);
    drawVoxelTree(ctx, w * 0.91, platTop, 1.1, '#D97706', '#FACC15', '#FEF08A', 'coral', Math.cos(t * 1.3) * 2);
  }

  // 3. Full-width Ground Plateau where the 5 heroes stand center stage
  drawGroundPlateau(ctx, w, h, platTop, stage);

  // 4. Foreground Ambient Weather / Magic Particles tailored per biome
  const particleCount = reducedMotion ? 10 : 30;
  for (let i = 0; i < particleCount; i++) {
    const pxSeed = hash(i, 91);
    const pySeed = hash(i, 92);
    const spSeed = hash(i, 93);

    if (biome === 'SNOW' || biome === 'ICE_CAVE') {
      const x = ((pxSeed * w + t * (16 + spSeed * 18) + Math.sin(t * 1.6 + i) * 18) % (w + 40)) - 20;
      const y = (pySeed * h + t * (28 + spSeed * 36)) % platTop;
      const sz = biome === 'SNOW' ? 3.5 + (i % 3) * 1.6 : 3 + (i % 2) * 2;
      ctx.fillStyle = biome === 'SNOW' ? 'rgba(255,255,255,0.92)' : 'rgba(186,230,253,0.78)';
      ctx.fillRect(x, y, sz, sz);
    } else if (biome === 'OCEAN') {
      const x = pxSeed * w + Math.sin(t * 1.8 + i) * 12;
      const y = platTop - ((pySeed * platTop + t * (24 + spSeed * 26)) % (platTop + 10));
      const sz = 4 + (i % 3) * 2;
      ctx.strokeStyle = 'rgba(204,251,241,0.75)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, sz, sz);
    } else if (biome === 'SWAMP' || biome === 'MUSHROOM') {
      const x = pxSeed * w + Math.sin(t * (0.7 + spSeed) + i) * 28;
      const y = h * 0.25 + pySeed * (platTop - h * 0.28) + Math.cos(t * 1.1 + i) * 16;
      const alpha = 0.25 + 0.7 * Math.abs(Math.sin(t * 1.9 + i * 1.7));
      ctx.fillStyle = biome === 'SWAMP' ? `rgba(217,249,157,${alpha})` : `rgba(240,171,252,${alpha})`;
      ctx.fillRect(x, y, 5, 5);
    } else if (biome === 'CAVE') {
      const x = pxSeed * w + Math.sin(t * 1.4 + i) * 14;
      const y = platTop - ((pySeed * platTop + t * (18 + spSeed * 22)) % platTop);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251,191,36,0.78)' : 'rgba(56,189,248,0.65)';
      ctx.fillRect(x, y, 4, 4);
    } else if (biome === 'DESERT' || biome === 'BADLANDS') {
      const x = (pxSeed * w + t * (90 + spSeed * 75)) % (w + 40) - 20;
      const y = h * 0.18 + pySeed * (platTop - h * 0.2) + Math.sin(t * 2 + i) * 8;
      ctx.fillStyle = biome === 'DESERT' ? 'rgba(254,243,199,0.52)' : 'rgba(253,186,116,0.5)';
      ctx.fillRect(x, y, 10, 3);
    } else if (biome === 'FOREST') {
      const x = (pxSeed * w + t * (18 + spSeed * 16) + Math.sin(t * 1.4 + i) * 24) % (w + 30) - 15;
      const y = (pySeed * platTop + t * (18 + spSeed * 22)) % platTop;
      ctx.fillStyle = i % 2 === 0 ? '#4ADE80' : '#FACC15';
      ctx.fillRect(x, y, 5, 4);
    } else {
      const x = (pxSeed * w + t * (12 + spSeed * 14)) % (w + 20) - 10;
      const y = h * 0.2 + pySeed * (platTop - h * 0.2) + Math.sin(t * 1.2 + i) * 12;
      ctx.fillStyle = 'rgba(254,249,195,0.68)';
      ctx.fillRect(x, y, 4, 4);
    }
  }

  return { platTop };
}

/**
 * Dedicated Classic Scenic Plains Lobby Backdrop — intentionally richer & distinct from Battle Map 1!
 * Features warm golden-blue morning sky, sunbeams, snow-capped layered mountains, floating sky-islets
 * with cascading waterfalls, cozy cottage with drifting chimney smoke, flowerbeds & butterflies.
 */
export function drawClassicPlainsLobbyBackdrop({
  ctx,
  w,
  h,
  t: rawTime,
  reducedMotion,
}: {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  reducedMotion: boolean;
}): { platTop: number } {
  const t = reducedMotion ? rawTime * 0.12 : rawTime;
  const platTop = h * 0.69;

  // 1. Vibrant morning sky gradient with warm horizon glow
  const sky = ctx.createLinearGradient(0, 0, 0, platTop + 20);
  sky.addColorStop(0, '#2575C7');
  sky.addColorStop(0.55, '#66B5F2');
  sky.addColorStop(1, '#DFF5FF');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft diagonal golden morning sunbeams from upper-right
  const sx = w * 0.8;
  const sy = h * 0.14;
  ctx.save();
  ctx.fillStyle = 'rgba(254, 249, 195, 0.11)';
  for (let i = 0; i < 4; i++) {
    const spread = i * 95 - 110 + Math.sin(t * 0.4 + i) * 10;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy + 10);
    ctx.lineTo(sx + 48, sy + 10);
    ctx.lineTo(w * 0.35 + spread + 90, platTop);
    ctx.lineTo(w * 0.35 + spread - 30, platTop);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Radiant sun & crisp drifting voxel clouds
  drawSkySunOrMoon(ctx, w, h, t, false, '#FEF08A', '#F59E0B', 'rgba(254, 240, 138, 0.44)', 0);
  drawDriftingClouds(ctx, w, h, t, 'rgba(255,255,255,0.95)', 'rgba(148,163,184,0.2)', 7, 0.9, 0);

  // 2. Two serene distant floating voxel sky-islets with tiny waterfalls
  const islets = [
    { x: w * 0.24, y: h * 0.22 + Math.sin(t * 0.85) * 4, s: 0.78 },
    { x: w * 0.64, y: h * 0.18 + Math.cos(t * 0.75) * 3.5, s: 0.62 },
  ];
  for (const isl of islets) {
    ctx.save();
    ctx.translate(isl.x, isl.y);
    ctx.scale(isl.s, isl.s);
    // Earthy tapered underside + grass deck
    drawVoxelBlock(ctx, -32, 8, 64, 18, '#78350F', '#92400E', '#0F172A', 1.4);
    drawVoxelBlock(ctx, -18, 24, 36, 12, '#5C280B', '#78350F', '#0F172A', 1.4);
    drawVoxelBlock(ctx, -38, -2, 76, 12, '#65A30D', '#A3E635', '#0F172A', 1.4);
    // Tiny tree on top
    drawVoxelBlock(ctx, -20, -18, 8, 16, '#78350F', undefined, '#0F172A', 1.2);
    drawVoxelBlock(ctx, -32, -32, 32, 16, '#22C55E', '#86EFAC', '#0F172A', 1.2);
    // Sparkling thin waterfall ribbon
    ctx.fillStyle = 'rgba(125, 211, 252, 0.78)';
    ctx.fillRect(10, 6, 7, 54);
    ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
    ctx.fillRect(12, 6 + ((t * 42) % 34), 3, 12);
    ctx.restore();
  }

  // 3. Distant snow-capped jagged alpine mountain range
  const farPeaks = [
    { x: -10, mw: w * 0.24, mh: h * 0.34 },
    { x: w * 0.16, mw: w * 0.28, mh: h * 0.42 },
    { x: w * 0.42, mw: w * 0.22, mh: h * 0.31 },
    { x: w * 0.62, mw: w * 0.26, mh: h * 0.44 },
    { x: w * 0.82, mw: w * 0.22, mh: h * 0.35 },
  ];
  for (const pk of farPeaks) {
    ctx.fillStyle = '#4E82B4';
    ctx.fillRect(pk.x, platTop - pk.mh, pk.mw, pk.mh + 12);
    // Stepped shaded facet
    ctx.fillStyle = '#3C6D9C';
    ctx.fillRect(pk.x + pk.mw * 0.56, platTop - pk.mh, pk.mw * 0.44, pk.mh + 12);
    // Snow caps
    ctx.fillStyle = '#F0F9FF';
    ctx.fillRect(pk.x + pk.mw * 0.14, platTop - pk.mh - 12, pk.mw * 0.72, 24);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(pk.x, platTop - pk.mh + 10, pk.mw * 0.88, 18);
  }

  // Soft misty atmospheric haze between mountains and lush hills
  const mist = ctx.createLinearGradient(0, platTop - 165, 0, platTop - 20);
  mist.addColorStop(0, 'rgba(224, 242, 254, 0)');
  mist.addColorStop(1, 'rgba(224, 242, 254, 0.45)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, platTop - 165, w, 145);

  // 4. Rolling emerald meadow hills (2 crisp stepped voxel layers)
  ctx.fillStyle = '#3A8E3E';
  ctx.fillRect(-10, platTop - 76, w * 0.38, 82);
  ctx.fillRect(w * 0.26, platTop - 52, w * 0.46, 58);
  ctx.fillRect(w * 0.64, platTop - 88, w * 0.38, 94);

  ctx.fillStyle = '#52B13A';
  ctx.fillRect(-10, platTop - 42, w + 20, 48);
  ctx.fillStyle = '#6ECB43';
  ctx.fillRect(-10, platTop - 42, w + 20, 8);

  // Sparkling serene brook winding across right meadow
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(w * 0.66, platTop - 32, w * 0.18, 14);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(w * 0.69 + Math.sin(t * 2.2) * 8, platTop - 29, 24, 4);

  // 5. Cozy terracotta-roofed village cottage (left) with drifting smoke puffs
  const hx = w * 0.14;
  drawVoxelBlock(ctx, hx, platTop - 62, 72, 46, '#FEF3C7', '#FFFFFF');
  drawVoxelBlock(ctx, hx - 8, platTop - 82, 88, 22, '#DC2626', '#FCA5A5');
  drawVoxelBlock(ctx, hx + 4, platTop - 94, 64, 14, '#B91C1C', '#EF4444');
  // Stone chimney + gentle drifting smoke squares
  drawVoxelBlock(ctx, hx + 50, platTop - 108, 14, 24, '#64748B', '#94A3B8');
  for (let s = 0; s < 3; s++) {
    const progress = (t * 0.42 + s * 0.33) % 1;
    const smX = hx + 54 + progress * 24 + Math.sin(t * 2 + s) * 4;
    const smY = platTop - 114 - progress * 44;
    const smSz = 7 + progress * 10;
    ctx.fillStyle = `rgba(255, 255, 255, ${((1 - progress) * 0.65).toFixed(2)})`;
    ctx.fillRect(smX, smY, smSz, smSz);
  }
  drawVoxelBlock(ctx, hx + 27, platTop - 42, 18, 26, '#78350F', '#A16207');
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(hx + 8, platTop - 46, 12, 12);
  ctx.fillRect(hx + 52, platTop - 46, 12, 12);

  // Charming wooden fence posts flanking edge
  ctx.fillStyle = '#A16207';
  for (let fx = 16; fx < w * 0.12; fx += 18) {
    ctx.fillRect(fx, platTop - 22, 6, 22);
    ctx.fillRect(fx, platTop - 15, 18, 4);
  }
  for (let fx = w * 0.84; fx < w - 16; fx += 18) {
    ctx.fillRect(fx, platTop - 22, 6, 22);
    ctx.fillRect(fx, platTop - 15, 18, 4);
  }

  // Lush oak trees framing left and right corners (keeps center 5 heroes totally clear!)
  drawVoxelTree(ctx, w * 0.04, platTop, 1.12, '#78350F', '#16A34A', '#4ADE80', 'oak', Math.sin(t * 1.1) * 2);
  drawVoxelTree(ctx, w * 0.91, platTop, 1.16, '#78350F', '#15803D', '#4ADE80', 'oak', Math.cos(t * 1.0) * 2);
  drawVoxelTree(ctx, w * 0.96, platTop, 0.84, '#E2E8F0', '#22C55E', '#86EFAC', 'oak', Math.sin(t * 1.2) * 1.5);

  // 6. Sunlit classic Plains Ground Plateau where the 5 heroes stand
  drawGroundPlateau(ctx, w, h, platTop, {
    groundTop: '#65A30D',
    groundDirt: '#7C4B27',
    pathColor: '#E5C67E',
  });

  // Bright meadow wildflowers along grass edge (poppies, dandelions, daisies!)
  const flowerCols = ['#F43F5E', '#FACC15', '#FFFFFF', '#38BDF8'];
  for (let i = 0; i < 18; i++) {
    const fx = hash(i, 77) * (w - 40) + 20;
    // Keep slightly clear of central stone walkway core
    if (fx > w * 0.2 && fx < w * 0.8 && i % 2 === 0) continue;
    ctx.fillStyle = '#15803D';
    ctx.fillRect(fx, platTop - 8, 3, 8);
    ctx.fillStyle = flowerCols[i % flowerCols.length];
    ctx.fillRect(fx - 2, platTop - 13, 7, 6);
  }

  // 7. Gentle sunlit pollen & colorful drifting butterflies
  const count = reducedMotion ? 8 : 24;
  for (let i = 0; i < count; i++) {
    const px = ((hash(i, 91) * w + t * (14 + hash(i, 93) * 16)) % (w + 30)) - 15;
    const py = h * 0.22 + hash(i, 92) * (platTop - h * 0.24) + Math.sin(t * 1.6 + i) * 14;
    if (i % 5 === 0) {
      // Tiny fluttering butterfly
      const wing = Math.abs(Math.sin(t * 10 + i)) * 3 + 2;
      ctx.fillStyle = i % 10 === 0 ? '#FEF08A' : '#93C5FD';
      ctx.fillRect(px - wing, py, wing, 4);
      ctx.fillRect(px + 1, py, wing, 4);
    } else {
      ctx.fillStyle = 'rgba(254, 249, 195, 0.72)';
      ctx.fillRect(px, py, 4, 4);
    }
  }

  return { platTop };
}

/**
 * Dedicated Golden Sunlit Victory Meadow 2D Backdrop — distinct from Lobby & Battle maps.
 * Designed specifically for mobile single-screen Victory Summary with radiant golden sky,
 * rotating sunbeams, lush rolling hills, sunflowers, and drifting celebratory confetti.
 */
export function drawVictoryMeadowBackdrop({
  ctx,
  w,
  h,
  t: rawTime,
  reducedMotion,
}: {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  reducedMotion: boolean;
}): { platTop: number } {
  const t = reducedMotion ? rawTime * 0.1 : rawTime;
  // Slightly higher plateau so feet + Lv + EXP bar sit cleanly above the 5 footer buttons on phone landscape!
  const platTop = Math.round(h * 0.64);

  // 1. Radiant sunlit sky blending azure zenith into warm golden horizon
  const sky = ctx.createLinearGradient(0, 0, 0, platTop + 20);
  sky.addColorStop(0, '#1D6EC2');
  sky.addColorStop(0.45, '#59B4EE');
  sky.addColorStop(0.82, '#FCE59B');
  sky.addColorStop(1, '#FEF3C7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // 2. Celebratory rotating golden sunbeams radiating from upper center
  const sunX = w * 0.5;
  const sunY = h * 0.18;
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(t * 0.08);
  const rayCount = 14;
  const maxR = Math.hypot(w, h) * 0.9;
  for (let i = 0; i < rayCount; i++) {
    const a0 = (i / rayCount) * Math.PI * 2;
    const a1 = a0 + (Math.PI / rayCount) * 0.72;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a0) * maxR, Math.sin(a0) * maxR);
    ctx.lineTo(Math.cos(a1) * maxR, Math.sin(a1) * maxR);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.22)' : 'rgba(255, 251, 235, 0.1)';
    ctx.fill();
  }
  ctx.restore();

  // Warm radiant halo behind center sun
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.min(w, h) * 0.45);
  halo.addColorStop(0, 'rgba(254, 249, 195, 0.65)');
  halo.addColorStop(0.45, 'rgba(253, 224, 71, 0.2)');
  halo.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, platTop + 20);

  // Crisp fluffy voxel clouds drifting across sky
  drawDriftingClouds(ctx, w, h, t, 'rgba(255,255,255,0.95)', 'rgba(217,119,6,0.12)', 6, 0.75, 0);

  // 3. Soft golden-blue distant voxel mountain silhouettes
  const farPeaks = [
    { x: -10, mw: w * 0.26, mh: h * 0.27 },
    { x: w * 0.2, mw: w * 0.22, mh: h * 0.21 },
    { x: w * 0.56, mw: w * 0.24, mh: h * 0.23 },
    { x: w * 0.76, mw: w * 0.26, mh: h * 0.29 },
  ];
  for (const pk of farPeaks) {
    ctx.fillStyle = '#5896B8';
    ctx.fillRect(pk.x, platTop - pk.mh, pk.mw, pk.mh + 10);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(pk.x + pk.mw * 0.18, platTop - pk.mh - 6, pk.mw * 0.64, 14);
  }

  // 4. Layered golden-green sunlit rolling meadow hills
  ctx.fillStyle = '#56A93B';
  ctx.fillRect(-10, platTop - 72, w * 0.36, 78);
  ctx.fillRect(w * 0.66, platTop - 80, w * 0.36, 86);

  ctx.fillStyle = '#74C83C';
  ctx.fillRect(-10, platTop - 42, w + 20, 48);
  ctx.fillStyle = '#A3E635';
  ctx.fillRect(-10, platTop - 42, w + 20, 7);

  // Side sunlit oak trees framing left/right corners (center stays completely open!)
  const treeScale = Math.min(1.02, Math.max(0.68, h / 420));
  drawVoxelTree(ctx, w * 0.05, platTop, treeScale * 1.05, '#78350F', '#16A34A', '#86EFAC', 'oak', Math.sin(t * 1.1) * 2);
  drawVoxelTree(ctx, w * 0.95, platTop, treeScale, '#78350F', '#15803D', '#4ADE80', 'oak', Math.cos(t * 1.0) * 2);

  // Cute wooden ranch fences tucked near edges
  ctx.fillStyle = '#B45309';
  for (let fx = 10; fx < w * 0.13; fx += 18) {
    ctx.fillRect(fx, platTop - 18, 5, 18);
    ctx.fillRect(fx, platTop - 12, 18, 3);
  }
  for (let fx = w * 0.87; fx < w - 10; fx += 18) {
    ctx.fillRect(fx, platTop - 18, 5, 18);
    ctx.fillRect(fx, platTop - 12, 18, 3);
  }

  // Sunlit grass plateau & golden sandy victory walkway where the 5 heroes celebrate
  drawGroundPlateau(ctx, w, h, platTop, {
    groundTop: '#65A30D',
    groundDirt: '#7C4B27',
    pathColor: '#F3D27A',
  });

  // Charming bright meadow flowers & mini sunflowers along ground rim
  const flowerCols = ['#FACC15', '#FB7185', '#FFFFFF', '#FDE047', '#38BDF8'];
  for (let i = 0; i < 20; i++) {
    const fx = hash(i, 53) * (w - 30) + 15;
    if (fx > w * 0.18 && fx < w * 0.82 && i % 2 === 0) continue;
    const isSunflower = i % 3 === 0;
    ctx.fillStyle = '#15803D';
    ctx.fillRect(fx, platTop - (isSunflower ? 14 : 9), 3, isSunflower ? 14 : 9);
    if (isSunflower) {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(fx - 4, platTop - 21, 11, 9);
      ctx.fillStyle = '#78350F';
      ctx.fillRect(fx - 1, platTop - 18, 5, 4);
    } else {
      ctx.fillStyle = flowerCols[i % flowerCols.length];
      ctx.fillRect(fx - 2, platTop - 13, 7, 6);
    }
  }

  // 5. Gentle celebratory golden confetti & sunlit pollen drifting down
  const confettiCols = ['#FACC15', '#FEF08A', '#FB7185', '#34D399', '#38BDF8', '#FFFFFF'];
  const count = reducedMotion ? 10 : 32;
  for (let i = 0; i < count; i++) {
    const seedX = hash(i, 81);
    const seedY = hash(i, 82);
    const speed = 18 + hash(i, 83) * 26;
    const cx = ((seedX * w + Math.sin(t * 1.8 + i) * 24) % (w + 20) + (w + 20)) % (w + 20) - 10;
    const cy = (seedY * h + t * speed) % (h * 0.92);
    const spin = Math.cos(t * 4.5 + i);
    const cw = Math.max(2, Math.abs(spin) * 6.5);
    const ch = i % 3 === 0 ? 5 : 4;
    ctx.fillStyle = confettiCols[i % confettiCols.length];
    ctx.globalAlpha = 0.85;
    ctx.fillRect(cx - cw / 2, cy, cw, ch);
  }
  ctx.globalAlpha = 1;

  return { platTop };
}

