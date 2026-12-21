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

/** Weathered iron block with top highlight, cool slate shade, and crisp voxel outline */
function drawIronBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = '#B6BEC8',
  hi = '#E2E8F0',
  shade = '#7B8794',
  radius = 2.5,
  lineWidth = 2
) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = lineWidth;
  rr(ctx, x, y, w, h, radius);
  ctx.fill();

  if (shade) {
    ctx.fillStyle = shade;
    const sh = Math.max(2.5, h * 0.25);
    ctx.fillRect(x + 1.2, y + h - sh, Math.max(2, w - 2.4), sh - 1);
  }
  if (hi) {
    ctx.fillStyle = hi;
    const hh = Math.max(2, Math.min(4.5, h * 0.22));
    ctx.fillRect(x + 1.2, y + 1.2, Math.max(2, w - 2.4), hh);
  }
  ctx.stroke();
}

/** Jagged dark fracture line mimicking Minecraft's low-HP cracked Iron Golem overlay */
function drawCrack(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  width = 1.9,
  color = '#1F2937'
) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  // Faint chipped highlight edge next to crack for depth
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.35)';
  ctx.lineWidth = width + 0.8;
  ctx.beginPath();
  ctx.moveTo(pts[0][0] + 0.8, pts[0][1] + 0.7);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0] + 0.8, pts[i][1] + 0.7);
  }
  ctx.stroke();

  // Deep dark crack interior
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.stroke();
  ctx.restore();
}

/** Pixelated creeping olive-green moss/vine cluster on weathered iron */
function drawMossCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  blocks: [number, number, number, number][]
) {
  ctx.save();
  for (const [bx, by, bw, bh] of blocks) {
    ctx.fillStyle = '#4D7C0F';
    ctx.fillRect(x + bx, y + by, bw, bh);
    ctx.fillStyle = '#84CC16';
    ctx.fillRect(x + bx, y + by, bw, Math.max(1.5, bh * 0.35));
    ctx.fillStyle = '#365314';
    ctx.fillRect(x + bx, y + by + bh - Math.max(1.5, bh * 0.3), bw, Math.max(1.5, bh * 0.3));
  }
  ctx.restore();
}

/** Small wilted Minecraft poppy tucked onto the cracked Golem's shoulder */
function drawWiltedPoppy(ctx: CanvasRenderingContext2D, x: number, y: number, sway: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.28 + sway * 0.08);
  // Stem
  ctx.fillStyle = '#3F6212';
  ctx.fillRect(-1, -10, 2.2, 11);
  // Leaf
  ctx.fillStyle = '#65A30D';
  ctx.fillRect(1, -5, 3.5, 2);
  // Slightly drooping poppy petals
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(-4, -14.5, 8, 5);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(-3, -15.5, 6, 4);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-1.3, -13.2, 2.6, 2.2);
  ctx.restore();
}

/**
 * 3★ Golem Lứt — Minecraft Cracked (Low-HP, Weakened) Iron Golem
 * Height = 4 blocks (larger than standard 2-block units, smaller than 6-block/10-block titans).
 */
export function drawChibiGolemLut(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean,
  deathProgress = 0
) {
  ctx.save();

  // Base locomotion & attack kinematics
  let bodyBob = Math.sin(time * 2.8) * 1.4;
  let bodyTilt = 0.05; // slightly weakened slouch forward
  let legL = 0;
  let legR = 0;
  let armBackRot = 0.14 + Math.sin(time * 2.4) * 0.05;
  let armFrontRot = 0.18 - Math.sin(time * 2.4) * 0.05;
  let headDroop = 0.08;
  let fallAngle = 0;
  let fallY = 0;

  if (state === 'WALK') {
    const stride = Math.sin(time * 6.5);
    legL = stride * 0.34;
    legR = -stride * 0.34;
    armBackRot = -stride * 0.36 + 0.12;
    armFrontRot = stride * 0.38 + 0.14;
    bodyBob = -Math.abs(Math.cos(time * 6.5)) * 2.4;
    bodyTilt = 0.07 + stride * 0.04;
    headDroop = 0.1 + Math.abs(stride) * 0.03;
  } else if (state === 'WINDUP' || state === 'STRIKE') {
    if (attackProgress < 0.44) {
      // Slow heavy windup: both huge cracked iron arms lift overhead
      const t = attackProgress / 0.44;
      const e = t * t * (3 - 2 * t);
      armBackRot = 0.14 - 2.35 * e;
      armFrontRot = 0.18 - 2.48 * e;
      bodyTilt = 0.05 - 0.16 * e;
      bodyBob = -3.2 * e;
      headDroop = -0.06 * e;
    } else if (attackProgress < 0.68) {
      // Violent downward slam / splash smash
      const t = (attackProgress - 0.44) / 0.24;
      const e = Math.min(1, t * 1.15);
      armBackRot = -2.21 + 3.05 * e;
      armFrontRot = -2.3 + 3.2 * e;
      bodyTilt = -0.11 + 0.34 * e;
      bodyBob = -3.2 + 7.2 * e;
      headDroop = 0.16 * e;
    } else {
      // Heavy fatigued recovery
      const t = (attackProgress - 0.68) / 0.32;
      const r = 1 - t;
      armBackRot = 0.14 + 0.7 * r;
      armFrontRot = 0.18 + 0.72 * r;
      bodyTilt = 0.05 + 0.18 * r;
      bodyBob = 4 * r;
      headDroop = 0.08 + 0.08 * r;
    }
  } else if (state === 'DYING') {
    const d = Math.max(0, Math.min(1, deathProgress));
    fallAngle = -1.35 * Math.pow(d, 1.3);
    fallY = 18 * Math.pow(d, 1.4);
    armFrontRot = 0.5 + d * 0.7;
    armBackRot = -0.3 - d * 0.5;
    headDroop = 0.25 * d;
  }

  ctx.translate(0, fallY);
  ctx.rotate(fallAngle);

  // Subtle floating dust/iron crumble particles hinting at weakness
  if (state !== 'DYING') {
    for (let i = 0; i < 3; i++) {
      const p = (time * 0.7 + i * 0.33) % 1;
      const px = -14 + i * 13 + Math.sin(time * 2 + i) * 3;
      const py = -44 + p * 42;
      ctx.fillStyle = `rgba(100, 116, 139, ${(1 - p) * 0.55})`;
      ctx.fillRect(px, py, 2.4, 2.4);
    }
  }

  // ===== 1. BACK ARM (slightly darker weathered iron) =====
  ctx.save();
  ctx.translate(16, -48 + bodyBob);
  ctx.rotate(armBackRot);
  // Shoulder cap
  drawIronBox(ctx, -6, -4, 13, 14, '#94A3B8', '#CBD5E1', '#64748B', 2, 1.9);
  // Long heavy forearm reaching near ground (classic Iron Golem silhouette)
  drawIronBox(ctx, -5.5, 8, 12, 34, '#8894A2', '#B6BEC8', '#52606D', 2, 1.9);
  // Heavy crack across back arm
  drawCrack(ctx, [
    [-4, 14],
    [1, 18],
    [-1, 24],
    [4, 29],
  ]);
  drawCrack(ctx, [
    [1, 18],
    [5, 16],
  ]);
  // Chipped iron knuckles
  drawIronBox(ctx, -6, 36, 13, 9, '#7B8794', '#94A3B8', '#475569', 1.8, 1.8);
  ctx.restore();

  // ===== 2. BACK LEG =====
  ctx.save();
  ctx.translate(7, -21);
  ctx.rotate(legR);
  drawIronBox(ctx, -6.5, 0, 13, 22, '#8B95A1', '#B6BEC8', '#52606D', 2, 1.9);
  drawCrack(ctx, [
    [-4, 6],
    [2, 10],
    [0, 16],
  ]);
  ctx.restore();

  // ===== 3. FRONT LEG (mossy left thigh & cracked knee) =====
  ctx.save();
  ctx.translate(-8, -21);
  ctx.rotate(legL);
  drawIronBox(ctx, -7, 0, 14, 22, '#AEB8C4', '#DCE3EB', '#64748B', 2, 2);
  drawCrack(ctx, [
    [4, 3],
    [-1, 8],
    [-4, 13],
    [1, 18],
  ]);
  drawMossCluster(ctx, -6.5, 11, [
    [0, 0, 5, 4],
    [4, 2, 4, 3],
    [1, 4, 4, 3],
  ]);
  ctx.restore();

  // ===== 4. PELVIS / WAIST (narrow battered iron core) =====
  ctx.save();
  ctx.translate(0, -22 + bodyBob);
  ctx.rotate(bodyTilt);
  drawIronBox(ctx, -12, -8, 24, 10, '#8894A2', '#B6BEC8', '#475569', 2, 2);
  // Small chipped notch
  ctx.fillStyle = '#334155';
  ctx.fillRect(6, -3, 5, 3);

  // ===== 5. BROAD CHEST / TORSO (Stage-3 Heavily Cracked Iron Golem) =====
  drawIronBox(ctx, -20, -36, 40, 30, '#CBD5E1', '#F1F5F9', '#8894A2', 3, 2.2);
  // Subtle recessed iron seam bands
  ctx.fillStyle = 'rgba(71, 85, 105, 0.35)';
  ctx.fillRect(-18, -21, 36, 2.5);
  ctx.fillRect(-1.5, -34, 3, 26);

  // Deep iconic Minecraft chest fractures (radiating from a central damaged cavity!)
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-3, -24, 6, 5); // hollow chipped hole in chest
  ctx.fillStyle = '#475569';
  ctx.fillRect(-1, -22, 3, 2);

  drawCrack(ctx, [
    [-2, -23],
    [-9, -28],
    [-14, -25],
    [-18, -31],
  ], 2.1);
  drawCrack(ctx, [
    [-1, -21],
    [-7, -15],
    [-15, -13],
  ], 1.9);
  drawCrack(ctx, [
    [2, -23],
    [8, -29],
    [15, -27],
    [18, -32],
  ], 2.1);
  drawCrack(ctx, [
    [2, -20],
    [9, -15],
    [6, -9],
    [13, -7],
  ], 1.9);
  drawCrack(ctx, [
    [0, -24],
    [2, -32],
    [-3, -35],
  ], 1.7);

  // Moss draping over upper-left shoulder & corner of chest
  drawMossCluster(ctx, -19, -35.5, [
    [0, 0, 12, 4.5],
    [2, 4.5, 8, 3.5],
    [0, 4.5, 3, 6],
    [9, 4, 4, 2.5],
  ]);
  drawMossCluster(ctx, 11, -12, [
    [0, 0, 7, 4],
    [3, 4, 5, 2.5],
  ]);

  // Tiny wilted red poppy resting on top-left shoulder
  drawWiltedPoppy(ctx, -13, -36, Math.sin(time * 2.5));

  // ===== 6. HEAD (slouched blocky Iron Golem head with big nose & cracked brow) =====
  ctx.save();
  ctx.translate(4, -36);
  ctx.rotate(headDroop);
  // Neck joint (weathered dark iron)
  drawIronBox(ctx, -6, -4, 12, 6, '#64748B', '#94A3B8', '#334155', 1.5, 1.6);
  // Main head block
  drawIronBox(ctx, -10.5, -26, 21, 24, '#CFD8E3', '#F1F5F9', '#8894A2', 2.5, 2.1);

  // Heavy brow ridge
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(-9.5, -18, 19, 3.5);
  ctx.fillStyle = '#475569';
  ctx.fillRect(-9.5, -15, 19, 1.8);

  // Forehead cracks
  drawCrack(ctx, [
    [-7, -25],
    [-3, -21],
    [-5, -17],
  ], 1.7);
  drawCrack(ctx, [
    [5, -25],
    [2, -20],
    [7, -16],
  ], 1.7);
  // Small moss tuft on corner of head
  drawMossCluster(ctx, -10, -25.5, [
    [0, 0, 6, 3.5],
    [1, 3.5, 3, 2.5],
  ]);

  // Eyes (weakened tired dim red-amber glow; brighter when attacking)
  if (!blink) {
    const eyeCol = angry ? '#EF4444' : '#B91C1C';
    const pupilCol = angry ? '#FEF08A' : '#FCA5A5';
    // Left eye socket
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-4.5, -14.2, 5.2, 4.2);
    ctx.fillStyle = eyeCol;
    ctx.fillRect(-3.6, -13.3, 3.4, 2.5);
    ctx.fillStyle = pupilCol;
    ctx.fillRect(-2.6, -13, 1.5, 1.4);

    // Right eye socket
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(3.2, -14.2, 5.2, 4.2);
    ctx.fillStyle = eyeCol;
    ctx.fillRect(4.1, -13.3, 3.4, 2.5);
    ctx.fillStyle = pupilCol;
    ctx.fillRect(5.1, -13, 1.5, 1.4);
  } else {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-4.5, -12.5, 5.2, 1.8);
    ctx.fillRect(3.2, -12.5, 5.2, 1.8);
  }

  // Iconic protruding blocky Villager/Iron Golem nose
  drawIronBox(ctx, 1, -11.5, 6.2, 10.5, '#C1CBD6', '#E2E8F0', '#7B8794', 1.5, 1.8);
  // Subtle crack on nose side
  drawCrack(ctx, [
    [2.5, -7],
    [5.8, -5.5],
  ], 1.2);
  ctx.restore(); // end head

  ctx.restore(); // end torso/pelvis

  // ===== 7. FRONT ARM (massive cracked iron fist with chipped corner & moss) =====
  ctx.save();
  ctx.translate(-17, -48 + bodyBob);
  ctx.rotate(armFrontRot);
  // Huge rounded-square shoulder plate
  drawIronBox(ctx, -8.5, -5, 17, 16, '#C8D2DE', '#F1F5F9', '#7B8794', 2.5, 2.1);
  // Vine wrapping shoulder
  drawMossCluster(ctx, -7, -4.5, [
    [0, 0, 9, 3.5],
    [1, 3.5, 5, 3],
  ]);
  // Long heavy forearm with dramatic fracture
  drawIronBox(ctx, -7, 10, 14.5, 35, '#B6BEC8', '#E2E8F0', '#64748B', 2.2, 2.1);
  // Missing chipped corner bite on forearm for authentic damaged silhouette
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(4.5, 21, 3.4, 5.2);

  drawCrack(ctx, [
    [-6, 15],
    [1, 20],
    [-2, 26],
    [5, 31],
  ], 2.0);
  drawCrack(ctx, [
    [1, 20],
    [6, 17],
  ], 1.6);
  drawCrack(ctx, [
    [-2, 26],
    [-6, 30],
  ], 1.5);

  // Moss strip lower arm
  drawMossCluster(ctx, -6.5, 29, [
    [0, 0, 6, 3.5],
    [2, 3.5, 4, 2.5],
  ]);

  // Heavy iron fist block
  drawIronBox(ctx, -7.8, 38, 16, 10.5, '#94A3B8', '#CBD5E1', '#475569', 2, 2.1);
  // Knuckle seams
  ctx.fillStyle = '#334155';
  ctx.fillRect(-3.5, 43, 1.5, 4.5);
  ctx.fillRect(1.5, 43, 1.5, 4.5);
  ctx.restore();

  ctx.restore();
}
