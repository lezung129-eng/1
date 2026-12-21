import { ActorAnimState } from '../types/game';

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 2.5
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Polished pristine Minecraft iron block with crisp specular top highlight and cool silver bevel */
function drawPolishedIronBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = '#DCE3EB',
  hi = '#F8FAFC',
  shade = '#94A3B8',
  radius = 2.5,
  lineWidth = 2
) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lineWidth;
  rr(ctx, x, y, w, h, radius);
  ctx.fill();

  if (shade) {
    ctx.fillStyle = shade;
    const sh = Math.max(2.5, h * 0.23);
    ctx.fillRect(x + 1.2, y + h - sh, Math.max(2, w - 2.4), sh - 1);
  }
  if (hi) {
    ctx.fillStyle = hi;
    const hh = Math.max(2, Math.min(5, h * 0.24));
    ctx.fillRect(x + 1.2, y + 1.2, Math.max(2, w - 2.4), hh);
  }
  ctx.stroke();
}

/** Subtle forged iron rivet dot for crisp Minecraft Iron Golem surface detail */
function drawRivet(ctx: CanvasRenderingContext2D, x: number, y: number, r = 1.4) {
  ctx.fillStyle = '#64748B';
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(x - r, y - r, r, r);
}

/** Healthy lush green Minecraft vine cluster draping over intact iron armor */
function drawFreshVines(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  blocks: [number, number, number, number][]
) {
  ctx.save();
  for (const [bx, by, bw, bh] of blocks) {
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(x + bx, y + by, bw, bh);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(x + bx, y + by, bw, Math.max(1.5, bh * 0.36));
    ctx.fillStyle = '#166534';
    ctx.fillRect(x + bx, y + by + bh - Math.max(1.5, bh * 0.28), bw, Math.max(1.5, bh * 0.28));
  }
  ctx.restore();
}

/** Fresh upright blooming red Minecraft Poppy tucked on the intact Golem's shoulder */
function drawFreshPoppy(ctx: CanvasRenderingContext2D, x: number, y: number, sway: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway * 0.05);
  // Upright sturdy stem
  ctx.fillStyle = '#15803D';
  ctx.fillRect(-1.1, -12, 2.3, 13);
  // Two fresh green leaves
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(1.2, -6, 4, 2.3);
  ctx.fillRect(-4.6, -4.5, 3.6, 2.1);
  // Bright crimson poppy petals
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(-4.5, -17.5, 9, 6);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(-3.4, -18.6, 6.8, 4.8);
  ctx.fillStyle = '#FCA5A5';
  ctx.fillRect(-2.4, -18, 2.4, 1.8);
  // Dark center
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-1.4, -15.5, 2.8, 2.5);
  ctx.restore();
}

/**
 * 4★ Golem Lành lặn — Intact, Pristine Minecraft Iron Golem
 * Height = 4 blocks, strong upright posture, gleaming iron plates, healthy green vines & bright poppy.
 */
export function drawChibiGolemLanhLan(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean,
  deathProgress = 0
) {
  ctx.save();

  // Steady upright heroic kinematics (no slouching)
  let bodyBob = Math.sin(time * 2.6) * 1.1;
  let bodyTilt = 0;
  let legL = 0;
  let legR = 0;
  let armBackRot = 0.06 + Math.sin(time * 2.2) * 0.04;
  let armFrontRot = 0.06 - Math.sin(time * 2.2) * 0.04;
  let headPitch = 0;
  let fallAngle = 0;
  let fallY = 0;

  if (state === 'WALK') {
    const stride = Math.sin(time * 5.6);
    legL = stride * 0.3;
    legR = -stride * 0.3;
    armBackRot = -stride * 0.34 + 0.04;
    armFrontRot = stride * 0.34 + 0.04;
    bodyBob = -Math.abs(Math.cos(time * 5.6)) * 2.2;
    bodyTilt = stride * 0.035;
  } else if (state === 'WINDUP' || state === 'STRIKE') {
    if (attackProgress < 0.42) {
      // Strong heroic windup: raises both pristine iron arms high
      const t = attackProgress / 0.42;
      const e = t * t * (3 - 2 * t);
      armBackRot = 0.06 - 2.4 * e;
      armFrontRot = 0.06 - 2.52 * e;
      bodyTilt = -0.14 * e;
      bodyBob = -3.4 * e;
      headPitch = -0.05 * e;
    } else if (attackProgress < 0.66) {
      // Crisp powerful double-arm slam
      const t = (attackProgress - 0.42) / 0.24;
      const e = Math.min(1, t * 1.18);
      armBackRot = -2.34 + 3.12 * e;
      armFrontRot = -2.46 + 3.26 * e;
      bodyTilt = -0.14 + 0.34 * e;
      bodyBob = -3.4 + 7.2 * e;
      headPitch = 0.1 * e;
    } else {
      // Disciplined sturdy recovery
      const t = (attackProgress - 0.66) / 0.34;
      const r = 1 - t;
      armBackRot = 0.06 + 0.72 * r;
      armFrontRot = 0.06 + 0.74 * r;
      bodyTilt = 0.2 * r;
      bodyBob = 3.8 * r;
      headPitch = 0.1 * r;
    }
  } else if (state === 'DYING') {
    const d = Math.max(0, Math.min(1, deathProgress));
    fallAngle = -1.32 * Math.pow(d, 1.3);
    fallY = 18 * Math.pow(d, 1.4);
    armFrontRot = 0.4 + d * 0.65;
    armBackRot = -0.25 - d * 0.45;
  }

  ctx.translate(0, fallY);
  ctx.rotate(fallAngle);

  // Subtle metallic glint sparkles orbiting healthy iron armor
  if (state !== 'DYING') {
    for (let i = 0; i < 2; i++) {
      const p = (time * 0.65 + i * 0.5) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.75;
      const gx = i === 0 ? -15 : 14;
      const gy = i === 0 ? -50 : -34;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(gx - 2.5, gy - 0.8, 5, 1.6);
      ctx.fillRect(gx - 0.8, gy - 2.5, 1.6, 5);
    }
  }

  // ===== 1. BACK ARM (solid forged iron) =====
  ctx.save();
  ctx.translate(16.5, -49 + bodyBob);
  ctx.rotate(armBackRot);
  drawPolishedIronBox(ctx, -6.2, -4, 13.5, 14.5, '#C4CFD9', '#E2E8F0', '#8592A3', 2.2, 1.9);
  drawPolishedIronBox(ctx, -5.8, 8.5, 12.6, 35, '#B8C4D0', '#E2E8F0', '#7B8794', 2.2, 1.9);
  // Crisp iron band cuff
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(-4.8, 28, 10.6, 3.2);
  drawPolishedIronBox(ctx, -6.2, 37, 13.5, 9.5, '#A9B6C4', '#CBD5E1', '#64748B', 2, 1.9);
  ctx.restore();

  // ===== 2. BACK LEG =====
  ctx.save();
  ctx.translate(7.5, -21);
  ctx.rotate(legR);
  drawPolishedIronBox(ctx, -6.8, 0, 13.6, 22, '#BFCBD6', '#E2E8F0', '#7B8794', 2.2, 1.9);
  drawRivet(ctx, 2, 16, 1.1);
  ctx.restore();

  // ===== 3. FRONT LEG (intact iron leg with tidy green vine) =====
  ctx.save();
  ctx.translate(-8, -21);
  ctx.rotate(legL);
  drawPolishedIronBox(ctx, -7.2, 0, 14.4, 22, '#D5DDE6', '#F8FAFC', '#8592A3', 2.2, 2);
  drawFreshVines(ctx, -6.5, 10, [
    [0, 0, 5.5, 4],
    [4, 2.5, 4.5, 3],
    [1.5, 4, 4, 3.5],
  ]);
  drawRivet(ctx, 3, 5, 1.2);
  ctx.restore();

  // ===== 4. PELVIS / WAIST (solid forged iron core) =====
  ctx.save();
  ctx.translate(0, -22 + bodyBob);
  ctx.rotate(bodyTilt);
  drawPolishedIronBox(ctx, -12.5, -8, 25, 10.5, '#C4CFD9', '#E2E8F0', '#7B8794', 2.2, 2);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(-3.5, -5.5, 7, 5);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(-2.5, -4.5, 5, 3);

  // ===== 5. BROAD CHEST / TORSO (pristine uncracked gleaming Iron Golem) =====
  drawPolishedIronBox(ctx, -21, -37, 42, 31, '#E2E8F0', '#FFFFFF', '#94A3B8', 3, 2.2);
  // Crisp Minecraft forged plate seam & subtle diagonal metallic sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.moveTo(-14, -35);
  ctx.lineTo(-4, -35);
  ctx.lineTo(-14, -12);
  ctx.lineTo(-19, -12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(100, 116, 139, 0.28)';
  ctx.fillRect(-19, -22, 38, 2.6);
  ctx.fillRect(-1.5, -35, 3, 27);

  // Sturdy iron chest emblem / reinforced plate rivets
  drawRivet(ctx, -15, -30, 1.3);
  drawRivet(ctx, 15, -30, 1.3);
  drawRivet(ctx, -15, -11, 1.3);
  drawRivet(ctx, 15, -11, 1.3);

  // Healthy lush green vines across right shoulder & waist corner
  drawFreshVines(ctx, -19.5, -36, [
    [0, 0, 13, 4.5],
    [2, 4.5, 8.5, 3.5],
    [0, 4.5, 3.5, 7],
    [10, 4, 4, 3],
  ]);
  drawFreshVines(ctx, 11, -13, [
    [0, 0, 8, 4.2],
    [3.5, 4.2, 4.5, 3],
  ]);

  // Upright fresh blooming red Minecraft poppy on shoulder
  drawFreshPoppy(ctx, -13.5, -37, Math.sin(time * 2.2));

  // ===== 6. HEAD (proud upright Iron Golem head, intact & gleaming) =====
  ctx.save();
  ctx.translate(3.5, -37);
  ctx.rotate(headPitch);
  // Sturdy iron neck block
  drawPolishedIronBox(ctx, -6.5, -4, 13, 6, '#94A3B8', '#CBD5E1', '#64748B', 1.5, 1.6);
  // Main head block
  drawPolishedIronBox(ctx, -11, -27, 22, 25, '#E5ECF3', '#FFFFFF', '#94A3B8', 2.8, 2.1);

  // Strong clean brow ridge
  ctx.fillStyle = '#B8C4D0';
  ctx.fillRect(-10, -18.5, 20, 3.8);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(-10, -15.2, 20, 1.6);

  // Small healthy vine tuft on top-left corner of head
  drawFreshVines(ctx, -10, -26.5, [
    [0, 0, 7, 3.8],
    [1, 3.8, 3.5, 2.8],
  ]);

  // Eyes (bright healthy resolute red-orange glow; blazing gold-red on attack)
  if (!blink) {
    const eyeCol = angry ? '#F97316' : '#DC2626';
    const coreCol = angry ? '#FEF08A' : '#FEE2E2';
    // Left eye
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-4.6, -14.5, 5.4, 4.4);
    ctx.fillStyle = eyeCol;
    ctx.fillRect(-3.7, -13.6, 3.6, 2.7);
    ctx.fillStyle = coreCol;
    ctx.fillRect(-2.7, -13.3, 1.7, 1.5);

    // Right eye
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(3.2, -14.5, 5.4, 4.4);
    ctx.fillStyle = eyeCol;
    ctx.fillRect(4.1, -13.6, 3.6, 2.7);
    ctx.fillStyle = coreCol;
    ctx.fillRect(5.1, -13.3, 1.7, 1.5);
  } else {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-4.6, -12.6, 5.4, 1.8);
    ctx.fillRect(3.2, -12.6, 5.4, 1.8);
  }

  // Iconic intact protruding Minecraft Iron Golem nose
  drawPolishedIronBox(ctx, 1, -11.8, 6.5, 11, '#DCE3EB', '#F8FAFC', '#8592A3', 1.6, 1.8);
  ctx.restore(); // end head

  ctx.restore(); // end torso/pelvis

  // ===== 7. FRONT ARM (massive pristine forged iron arm & reinforced fist) =====
  ctx.save();
  ctx.translate(-17.5, -49 + bodyBob);
  ctx.rotate(armFrontRot);
  // Broad sturdy shoulder pauldron
  drawPolishedIronBox(ctx, -9, -5.5, 18, 16.5, '#E2E8F0', '#FFFFFF', '#94A3B8', 2.8, 2.1);
  // Lush shoulder vine wrap
  drawFreshVines(ctx, -7.5, -5, [
    [0, 0, 10, 3.8],
    [1.5, 3.8, 5.5, 3.2],
  ]);
  drawRivet(ctx, 4.5, 5.5, 1.2);

  // Solid heavy uncracked forearm
  drawPolishedIronBox(ctx, -7.4, 10, 15.2, 35.5, '#D5DDE6', '#F8FAFC', '#8592A3', 2.5, 2.1);
  // Specular vertical sheen stripe
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fillRect(-5, 12, 3.2, 24);
  // Reinforced iron cuff
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(-6.2, 29, 12.8, 3.5);
  drawFreshVines(ctx, -7, 25, [
    [0, 0, 6.5, 3.5],
    [2, 3.5, 4, 2.4],
  ]);

  // Massive pristine iron fist block
  drawPolishedIronBox(ctx, -8.2, 38.5, 16.8, 11, '#BFCBD6', '#E2E8F0', '#64748B', 2.2, 2.1);
  ctx.fillStyle = '#475569';
  ctx.fillRect(-3.8, 43.8, 1.6, 4.6);
  ctx.fillRect(1.6, 43.8, 1.6, 4.6);
  ctx.restore();

  ctx.restore();
}
